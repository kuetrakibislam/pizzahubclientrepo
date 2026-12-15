"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import {
  CheckCheckIcon,
  CheckIcon,
  ClipboardListIcon,
  RefreshCwIcon,
  TriangleAlertIcon,
  XIcon,
} from "lucide-react"

import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { toast } from "@/components/ui/toast"

import { ApiError, apiFetch } from "@/lib/api"
import { formatPrice } from "@/lib/menu"
import {
  formatDeliveryDate,
  normalizeVendorOrder,
  type OrderStatus,
  type VendorOrder,
} from "@/lib/order"

import { orderStatusMeta } from "./order-status"

type DecisionStatus = Extract<OrderStatus, "accepted" | "cancelled" | "completed">

function errorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback
}

function OrderActions({
  order,
  busy,
  pendingStatus,
  onDecide,
}: {
  order: VendorOrder
  busy: boolean
  pendingStatus: DecisionStatus | null
  onDecide: (order: VendorOrder, status: DecisionStatus) => void
}) {
  if (order.status === "pending") {
    return (
      <div className="flex flex-wrap items-center gap-1.5">
        <Button
          size="sm"
          onClick={() => onDecide(order, "accepted")}
          disabled={busy}
          aria-label={`Accept ${order.customerName}'s order for ${order.itemName}`}
          className="h-8 rounded-lg bg-emerald-600 px-3 text-xs font-semibold text-white hover:bg-emerald-700"
        >
          {pendingStatus === "accepted" ? (
            <Spinner />
          ) : (
            <CheckIcon aria-hidden="true" />
          )}
          Accept
        </Button>
        <Button
          size="sm"
          onClick={() => onDecide(order, "cancelled")}
          disabled={busy}
          aria-label={`Cancel ${order.customerName}'s order for ${order.itemName}`}
          className="h-8 rounded-lg bg-red-600 px-3 text-xs font-semibold text-white hover:bg-red-700"
        >
          {pendingStatus === "cancelled" ? (
            <Spinner />
          ) : (
            <XIcon aria-hidden="true" />
          )}
          Cancel
        </Button>
      </div>
    )
  }

  if (order.status === "accepted") {
    return (
      <Button
        size="sm"
        onClick={() => onDecide(order, "completed")}
        disabled={busy}
        aria-label={`Mark ${order.customerName}'s order for ${order.itemName} as completed`}
        className="h-8 rounded-lg bg-sky-600 px-3 text-xs font-semibold text-white hover:bg-sky-700"
      >
        {pendingStatus === "completed" ? (
          <Spinner />
        ) : (
          <CheckCheckIcon aria-hidden="true" />
        )}
        Mark completed
      </Button>
    )
  }

  return (
    <span
      className="inline-block px-1 text-sm text-muted-foreground"
      aria-label="No action needed"
    >
      —
    </span>
  )
}

function OrdersSkeleton() {
  return (
    <div
      className="mt-6 overflow-hidden rounded-xl border border-border/70"
      aria-busy="true"
    >
      <span className="sr-only">Loading customer orders…</span>
      <div className="flex items-center gap-4 border-b border-border/70 px-4 py-3 sm:px-5">
        <Skeleton className="h-3.5 w-20" />
        <Skeleton className="h-3.5 w-24" />
        <Skeleton className="h-3.5 w-12" />
        <Skeleton className="h-3.5 w-24" />
        <Skeleton className="h-3.5 w-16" />
        <Skeleton className="ml-auto h-3.5 w-16" />
      </div>
      {[0, 1, 2, 3].map((row) => (
        <div
          key={row}
          className="flex items-center gap-4 border-b border-border/60 px-4 py-4 last:border-b-0 sm:px-5"
        >
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-4 w-12" />
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-6 w-20 rounded-full" />
          <Skeleton className="ml-auto h-8 w-28 rounded-lg" />
        </div>
      ))}
    </div>
  )
}

export function CustomerOrders() {
  const router = useRouter()

  const [orders, setOrders] = useState<VendorOrder[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [actionError, setActionError] = useState<string | null>(null)
  const [decision, setDecision] = useState<{
    orderId: string
    status: DecisionStatus
  } | null>(null)
  const hasDataRef = useRef(false)

  useEffect(() => {
    const controller = new AbortController()
    let active = true

    async function load() {
      try {
        const data = await apiFetch<unknown>("/api/orders/vendor", {
          signal: controller.signal,
        })

        if (!Array.isArray(data)) {
          throw new Error("The order service returned an unexpected response.")
        }

        if (!active) return

        setOrders(
          data
            .filter(
              (order): order is Record<string, unknown> =>
                Boolean(order) &&
                typeof order === "object" &&
                !Array.isArray(order)
            )
            .map(normalizeVendorOrder)
        )
        hasDataRef.current = true
        setLoadError(null)
      } catch (error) {
        if (!active || controller.signal.aborted) return

        if (error instanceof ApiError && error.status === 401) {
          const callbackUrl = "/dashboard?section=customer-orders"
          router.push(
            `/sign-in?callbackUrl=${encodeURIComponent(callbackUrl)}`
          )
          return
        }

        const message =
          error instanceof ApiError && error.code === "NETWORK_ERROR"
            ? "We couldn't reach the order service. Please check the connection and try again."
            : errorMessage(
                error,
                "We couldn't load customer orders. Please try again."
              )

        if (hasDataRef.current) {
          setActionError(message)
          toast.add({
            title: "Couldn't refresh orders",
            description: message,
            type: "error",
          })
          return
        }

        setLoadError(message)
      } finally {
        if (active) {
          setLoading(false)
          setRefreshing(false)
        }
      }
    }

    void load()

    return () => {
      active = false
      controller.abort()
    }
  }, [reloadKey, router])

  function reload() {
    setLoading(true)
    setRefreshing(false)
    setLoadError(null)
    setReloadKey((current) => current + 1)
  }

  function refresh() {
    setRefreshing(true)
    setLoadError(null)
    setReloadKey((current) => current + 1)
  }

  function resync() {
    setReloadKey((current) => current + 1)
  }

  async function handleDecide(order: VendorOrder, status: DecisionStatus) {
    if (decision) return

    setActionError(null)
    setDecision({ orderId: order.id, status })

    try {
      await apiFetch(`/api/orders/${order.id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      })

      setOrders((current) =>
        current.map((entry) =>
          entry.id === order.id ? { ...entry, status } : entry
        )
      )

      const label =
        status === "accepted"
          ? "Order accepted"
          : status === "completed"
            ? "Order completed"
            : "Order cancelled"

      toast.add({
        title: label,
        description:
          status === "accepted"
            ? `${order.customerName}'s order for “${order.itemName}” was accepted.`
            : status === "completed"
              ? `${order.customerName}'s order for “${order.itemName}” was completed.`
              : `${order.customerName}'s order for “${order.itemName}” was cancelled.`,
        type: "success",
      })
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        const callbackUrl = "/dashboard?section=customer-orders"
        router.push(`/sign-in?callbackUrl=${encodeURIComponent(callbackUrl)}`)
        return
      }

      if (
        error instanceof ApiError &&
        (error.status === 404 ||
          error.code === "ORDER_ALREADY_DECIDED" ||
          error.code === "INVALID_STATUS_TRANSITION")
      ) {
        resync()
      }

      const message = errorMessage(
        error,
        "Could not update this order. Please try again."
      )

      setActionError(message)
      toast.add({
        title: "Order not updated",
        description: message,
        type: "error",
      })
    } finally {
      setDecision(null)
    }
  }

  if (loading) {
    return <OrdersSkeleton />
  }

  if (loadError) {
    return (
      <div className="mt-6 rounded-xl border border-dashed border-brand/25 bg-background/60 p-6">
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <TriangleAlertIcon className="size-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-bold">Couldn&apos;t load customer orders</p>
              <p className="mt-0.5 text-sm text-muted-foreground">
                {loadError}
              </p>
            </div>
          </div>
          <Button
            type="button"
            onClick={reload}
            className="h-9 rounded-lg bg-brand px-4 text-sm font-semibold text-brand-foreground hover:bg-brand/90"
          >
            <RefreshCwIcon aria-hidden="true" />
            Try again
          </Button>
        </div>
      </div>
    )
  }

  if (orders.length === 0) {
    return (
      <div className="mt-6 rounded-xl border border-dashed border-brand/25 bg-background/60 px-4 py-12">
        <Empty className="border-0">
          <EmptyMedia
            variant="icon"
            className="size-12 rounded-full bg-brand/10 text-brand"
          >
            <ClipboardListIcon className="size-5" aria-hidden="true" />
          </EmptyMedia>
          <EmptyHeader>
            <EmptyTitle className="text-base font-semibold">
              No customer orders yet
            </EmptyTitle>
            <EmptyDescription>
              New orders from customers will appear here as soon as they come in.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
        <div className="mt-5 flex justify-center">
          <Button
            type="button"
            variant="outline"
            onClick={refresh}
            disabled={refreshing}
            className="h-9 rounded-lg px-4 text-sm font-semibold"
          >
            {refreshing ? (
              <Spinner />
            ) : (
              <RefreshCwIcon aria-hidden="true" />
            )}
            Refresh
          </Button>
        </div>
      </div>
    )
  }

  const actionsBusy = Boolean(decision)
  const pendingCount = orders.filter(
    (order) => order.status === "pending"
  ).length

  return (
    <div className="mt-6">
      {actionError ? (
        <Alert variant="destructive" className="mb-3 bg-destructive/5">
          <TriangleAlertIcon />
          <AlertDescription>{actionError}</AlertDescription>
        </Alert>
      ) : null}

      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <span>
            {orders.length} {orders.length === 1 ? "order" : "orders"}
          </span>
          {pendingCount > 0 ? (
            <span className="inline-flex items-center rounded-full bg-amber-500/15 px-2.5 py-1 text-xs font-semibold text-amber-700 dark:text-amber-300">
              {pendingCount} awaiting decision
            </span>
          ) : null}
        </p>
        <Button
          type="button"
          variant="outline"
          onClick={refresh}
          disabled={refreshing}
          aria-label="Refresh customer orders"
          className="h-8 rounded-lg px-3 text-sm font-semibold"
        >
          {refreshing ? <Spinner /> : <RefreshCwIcon aria-hidden="true" />}
          Refresh
        </Button>
      </div>

      <div className="overflow-hidden rounded-xl border border-border/70 bg-cream">
        <ul className="divide-y divide-border/60 lg:hidden">
          {orders.map((order) => {
            const status = orderStatusMeta[order.status]
            const pendingStatus =
              decision?.orderId === order.id ? decision.status : null

            return (
              <li key={order.id} className="space-y-2.5 px-4 py-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p
                      className="truncate text-sm font-semibold text-foreground"
                      title={order.customerName}
                    >
                      {order.customerName}
                    </p>
                    <p
                      className="mt-0.5 truncate text-sm text-muted-foreground"
                      title={order.itemName}
                    >
                      {order.quantity} × {order.itemName}
                    </p>
                  </div>
                  <time
                    dateTime={order.deliveryDate}
                    className="shrink-0 text-xs font-medium text-muted-foreground"
                  >
                    {formatDeliveryDate(order.deliveryDate)}
                  </time>
                </div>

                <p
                  className="truncate text-xs text-muted-foreground"
                  title={order.deliveryAddress}
                >
                  {order.deliveryAddress}
                </p>

                {order.message ? (
                  <p className="truncate text-xs text-muted-foreground italic">
                    “{order.message}”
                  </p>
                ) : null}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                  <div className="flex items-center gap-2">
                    <Badge
                      className={`h-6 rounded-full px-2.5 text-xs font-semibold ${status.className}`}
                    >
                      {status.label}
                    </Badge>
                    {order.totalAmount !== null ? (
                      <span className="text-xs font-semibold text-foreground">
                        {formatPrice(order.totalAmount)}
                      </span>
                    ) : null}
                  </div>
                  <OrderActions
                    order={order}
                    busy={actionsBusy}
                    pendingStatus={pendingStatus}
                    onDecide={handleDecide}
                  />
                </div>
              </li>
            )
          })}
        </ul>

        <div className="hidden overflow-x-auto lg:block">
          <Table className="min-w-0 table-fixed">
            <TableHeader>
              <TableRow className="border-b border-border/70 hover:bg-transparent">
                <TableHead className="h-10 w-[15%] px-4 text-xs font-semibold text-muted-foreground sm:px-5">
                  Customer
                </TableHead>
                <TableHead className="h-10 w-[21%] px-4 text-xs font-semibold text-muted-foreground sm:px-5">
                  Item
                </TableHead>
                <TableHead className="h-10 w-[11%] px-4 text-xs font-semibold text-muted-foreground sm:px-5">
                  Delivery
                </TableHead>
                <TableHead className="h-10 w-[10%] px-4 text-xs font-semibold text-muted-foreground sm:px-5">
                  Total
                </TableHead>
                <TableHead className="h-10 w-[12%] px-4 text-xs font-semibold text-muted-foreground sm:px-5">
                  Status
                </TableHead>
                <TableHead className="h-10 w-[31%] px-4 text-xs font-semibold text-muted-foreground sm:px-5">
                  Action
                </TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {orders.map((order) => {
                const status = orderStatusMeta[order.status]
                const pendingStatus =
                  decision?.orderId === order.id ? decision.status : null

                return (
                  <TableRow
                    key={order.id}
                    className="border-border/60 hover:bg-peach/30"
                  >
                    <TableCell className="px-4 py-2.5 sm:px-5">
                      <span
                        className="block truncate text-[0.95rem] font-medium text-foreground"
                        title={order.customerName}
                      >
                        {order.customerName}
                      </span>
                    </TableCell>

                    <TableCell className="px-4 py-2.5 sm:px-5">
                      <span
                        className="block truncate text-[0.95rem] text-foreground"
                        title={order.itemName}
                      >
                        {order.quantity} × {order.itemName}
                      </span>
                      {order.message ? (
                        <span
                          className="block truncate text-xs text-muted-foreground italic"
                          title={order.message}
                        >
                          “{order.message}”
                        </span>
                      ) : null}
                    </TableCell>

                    <TableCell className="px-4 py-2.5 sm:px-5">
                      <time
                        dateTime={order.deliveryDate}
                        className="text-[0.95rem] whitespace-nowrap text-foreground tabular-nums"
                      >
                        {formatDeliveryDate(order.deliveryDate)}
                      </time>
                    </TableCell>

                    <TableCell className="px-4 py-2.5 text-[0.95rem] font-semibold whitespace-nowrap tabular-nums sm:px-5">
                      {order.totalAmount !== null
                        ? formatPrice(order.totalAmount)
                        : "—"}
                    </TableCell>

                    <TableCell className="px-4 py-2.5 sm:px-5">
                      <Badge
                        className={`h-6 rounded-full px-2.5 text-xs font-semibold ${status.className}`}
                      >
                        {status.label}
                      </Badge>
                    </TableCell>

                    <TableCell className="px-4 py-2.5 sm:px-5">
                      <OrderActions
                        order={order}
                        busy={actionsBusy}
                        pendingStatus={pendingStatus}
                        onDecide={handleDecide}
                      />
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  )
}
