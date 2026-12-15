"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ClipboardListIcon,
  RefreshCwIcon,
  TriangleAlertIcon,
  XIcon,
} from "lucide-react"
import { cn } from "cn"

import { MenuItemArt } from "@/components/menu/menu-item-art"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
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
  formatOrderTimestamp,
  normalizeCustomerOrder,
  type CustomerOrder,
} from "@/lib/order"

import { orderStatusMeta } from "./order-status"

function errorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback
}

function ItemThumb({
  order,
  className,
}: {
  order: CustomerOrder
  className?: string
}) {
  return (
    <div
      className={cn(
        "inline-flex size-6 shrink-0 overflow-hidden rounded-md ring-1 ring-black/5",
        className
      )}
    >
      <MenuItemArt
        name={order.itemName}
        category={order.itemCategory}
        imageUrl={order.itemImageUrl}
      />
    </div>
  )
}

function StatusBadge({ order }: { order: CustomerOrder }) {
  const status = orderStatusMeta[order.status]

  return (
    <Badge
      className={`h-6 rounded-full px-2.5 text-xs font-semibold ${status.className}`}
    >
      {status.label}
    </Badge>
  )
}

function DetailsButton({
  order,
  onOpen,
}: {
  order: CustomerOrder
  onOpen: (order: CustomerOrder) => void
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      className="h-8 px-2 text-sm font-medium text-foreground"
      onClick={() => onOpen(order)}
      aria-label={`View details for your ${order.itemName} order`}
    >
      Details
    </Button>
  )
}

function CancelButton({
  order,
  onCancel,
}: {
  order: CustomerOrder
  onCancel: (order: CustomerOrder) => void
}) {
  return (
    <Button
      type="button"
      variant="outline"
      className="h-8 rounded-lg border-destructive/40 px-3 text-sm font-semibold text-destructive hover:bg-destructive/10 hover:text-destructive"
      onClick={() => onCancel(order)}
      aria-label={`Cancel your ${order.itemName} order`}
    >
      Cancel
    </Button>
  )
}

function OrderAction({
  order,
  onCancel,
  onOpen,
}: {
  order: CustomerOrder
  onCancel: (order: CustomerOrder) => void
  onOpen: (order: CustomerOrder) => void
}) {
  // Cancelling stops the moment a vendor accepts the order; accepted,
  // completed and cancelled orders only offer their details.
  return order.status === "pending" ? (
    <CancelButton order={order} onCancel={onCancel} />
  ) : (
    <DetailsButton order={order} onOpen={onOpen} />
  )
}

function OrdersSkeleton() {
  return (
    <div
      className="mt-6 overflow-hidden rounded-xl border border-border/70"
      aria-busy="true"
    >
      <span className="sr-only">Loading your orders…</span>
      <div className="flex items-center gap-4 border-b border-border/70 px-4 py-3 sm:px-5">
        <Skeleton className="h-3.5 w-24" />
        <Skeleton className="h-3.5 w-20" />
        <Skeleton className="h-3.5 w-12" />
        <Skeleton className="h-3.5 w-16" />
        <Skeleton className="ml-auto h-3.5 w-16" />
      </div>
      {[0, 1, 2].map((row) => (
        <div
          key={row}
          className="flex items-center gap-4 border-b border-border/60 px-4 py-4 last:border-b-0 sm:px-5"
        >
          <Skeleton className="h-6 w-36" />
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-4 w-12" />
          <Skeleton className="h-6 w-20 rounded-full" />
          <Skeleton className="ml-auto h-8 w-20 rounded-lg" />
        </div>
      ))}
    </div>
  )
}

function DetailsRow({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  return (
    <>
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="min-w-0 break-words text-foreground">{children}</dd>
    </>
  )
}

export function MyOrders() {
  const router = useRouter()

  const [orders, setOrders] = useState<CustomerOrder[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [actionError, setActionError] = useState<string | null>(null)
  const [detailsTarget, setDetailsTarget] = useState<CustomerOrder | null>(null)
  const [cancelTarget, setCancelTarget] = useState<CustomerOrder | null>(null)
  const [cancelling, setCancelling] = useState(false)
  const hasDataRef = useRef(false)

  useEffect(() => {
    const controller = new AbortController()
    let active = true

    async function load() {
      try {
        const data = await apiFetch<unknown>("/api/orders/mine", {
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
            .map(normalizeCustomerOrder)
        )
        hasDataRef.current = true
        setLoadError(null)
      } catch (error) {
        if (!active || controller.signal.aborted) return

        if (error instanceof ApiError && error.status === 401) {
          const callbackUrl = "/dashboard?section=my-orders"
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
                "We couldn't load your orders. Please try again."
              )

        // A failed refresh keeps the last good list on screen and reports the
        // problem inline, so the customer doesn't lose their place.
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

  async function confirmCancel() {
    if (!cancelTarget || cancelling) return

    const target = cancelTarget
    setCancelling(true)
    setActionError(null)

    try {
      await apiFetch(`/api/orders/${target.id}/cancel`, { method: "PATCH" })

      setOrders((current) =>
        current.map((order) =>
          order.id === target.id
            ? {
                ...order,
                status: "cancelled",
                cancelledAt: new Date().toISOString(),
              }
            : order
        )
      )
      setCancelTarget(null)
      toast.add({
        title: "Order cancelled",
        description: `Your order for “${target.itemName}” was cancelled.`,
        type: "success",
      })
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        const callbackUrl = "/dashboard?section=my-orders"
        router.push(`/sign-in?callbackUrl=${encodeURIComponent(callbackUrl)}`)
        return
      }

      // The vendor accepted it in another tab, or the order is gone: refresh
      // so the row matches the server instead of offering a dead action.
      if (
        error instanceof ApiError &&
        (error.status === 404 || error.status === 409)
      ) {
        resync()
      }

      const message = errorMessage(
        error,
        "We couldn't cancel this order. Please try again."
      )

      setActionError(message)
      toast.add({
        title: "Order not cancelled",
        description: message,
        type: "error",
      })
    } finally {
      setCancelling(false)
      setCancelTarget(null)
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
              <p className="text-sm font-bold">Couldn&apos;t load your orders</p>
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
              No orders yet
            </EmptyTitle>
            <EmptyDescription>
              Once you place an order, its status and delivery details will
              appear here.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
        <div className="mt-5 flex justify-center">
          <Button
            nativeButton={false}
            render={<Link href="/menu" />}
            className="h-9 rounded-lg bg-brand px-4 text-sm font-semibold text-brand-foreground hover:bg-brand/90"
          >
            Browse the menu
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="mt-6">
      {actionError ? (
        <Alert variant="destructive" className="mb-3 bg-destructive/5">
          <TriangleAlertIcon />
          <AlertDescription>{actionError}</AlertDescription>
        </Alert>
      ) : null}

      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">
          {orders.length} {orders.length === 1 ? "order" : "orders"}
        </p>
        <Button
          type="button"
          variant="outline"
          onClick={refresh}
          disabled={refreshing}
          aria-label="Refresh your orders"
          className="h-8 rounded-lg px-3 text-sm font-semibold"
        >
          {refreshing ? <Spinner /> : <RefreshCwIcon aria-hidden="true" />}
          Refresh
        </Button>
      </div>

      <div className="overflow-hidden rounded-xl border border-border/70 bg-cream">
        <ul className="divide-y divide-border/60 lg:hidden">
          {orders.map((order) => (
            <li key={order.id} className="space-y-2.5 px-4 py-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <ItemThumb order={order} className="size-8" />
                  <div className="min-w-0">
                    <p
                      className="truncate text-sm font-semibold text-foreground"
                      title={order.itemName}
                    >
                      {order.quantity} × {order.itemName}
                    </p>
                    <p
                      className="mt-0.5 truncate text-xs text-muted-foreground"
                      title={order.vendorName}
                    >
                      {order.vendorName}
                    </p>
                  </div>
                </div>
                <time
                  dateTime={order.deliveryDate}
                  className="shrink-0 text-xs font-medium text-muted-foreground"
                >
                  {formatDeliveryDate(order.deliveryDate)}
                </time>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <StatusBadge order={order} />
                <OrderAction
                  order={order}
                  onCancel={setCancelTarget}
                  onOpen={setDetailsTarget}
                />
              </div>
            </li>
          ))}
        </ul>

        <div className="hidden overflow-x-auto lg:block">
          <Table className="min-w-0 table-fixed">
            <TableHeader>
              <TableRow className="border-b border-border/70 hover:bg-transparent">
                <TableHead className="h-10 w-[30%] px-4 text-xs font-semibold text-muted-foreground sm:px-5">
                  Item
                </TableHead>
                <TableHead className="h-10 w-[19%] px-4 text-xs font-semibold text-muted-foreground sm:px-5">
                  Vendor
                </TableHead>
                <TableHead className="h-10 w-[14%] px-4 text-xs font-semibold text-muted-foreground sm:px-5">
                  Delivery
                </TableHead>
                <TableHead className="h-10 w-[16%] px-4 text-xs font-semibold text-muted-foreground sm:px-5">
                  Status
                </TableHead>
                <TableHead className="h-10 w-[21%] px-4 text-xs font-semibold text-muted-foreground sm:px-5">
                  Action
                </TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {orders.map((order) => (
                <TableRow
                  key={order.id}
                  className="border-border/60 hover:bg-peach/30"
                >
                  <TableCell className="px-4 py-2.5 sm:px-5">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <ItemThumb order={order} />
                      <span
                        className="block truncate text-[0.95rem] font-medium text-foreground"
                        title={order.itemName}
                      >
                        {order.quantity} × {order.itemName}
                      </span>
                    </div>
                  </TableCell>

                  <TableCell className="px-4 py-2.5 sm:px-5">
                    <span
                      className="block truncate text-[0.95rem] text-muted-foreground"
                      title={order.vendorName}
                    >
                      {order.vendorName}
                    </span>
                  </TableCell>

                  <TableCell className="px-4 py-2.5 sm:px-5">
                    <time
                      dateTime={order.deliveryDate}
                      className="text-[0.95rem] whitespace-nowrap text-foreground tabular-nums"
                    >
                      {formatDeliveryDate(order.deliveryDate)}
                    </time>
                  </TableCell>

                  <TableCell className="px-4 py-2.5 sm:px-5">
                    <StatusBadge order={order} />
                  </TableCell>

                  <TableCell className="px-4 py-2.5 sm:px-5">
                    <OrderAction
                      order={order}
                      onCancel={setCancelTarget}
                      onOpen={setDetailsTarget}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>

      <Dialog
        open={Boolean(detailsTarget)}
        onOpenChange={(open) => {
          if (!open) setDetailsTarget(null)
        }}
      >
        <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-md">
          {detailsTarget ? (
            <>
              <DialogHeader>
                <div className="flex items-center gap-3">
                  <ItemThumb order={detailsTarget} className="size-11" />
                  <div className="min-w-0">
                    <DialogTitle className="truncate">
                      {detailsTarget.itemName}
                    </DialogTitle>
                    <DialogDescription className="truncate">
                      from {detailsTarget.vendorName}
                    </DialogDescription>
                  </div>
                </div>
              </DialogHeader>

              <dl className="grid grid-cols-[6.5rem_1fr] gap-x-3 gap-y-2 text-sm">
                <DetailsRow label="Status">
                  <StatusBadge order={detailsTarget} />
                </DetailsRow>
                <DetailsRow label="Delivery">
                  <time dateTime={detailsTarget.deliveryDate}>
                    {formatDeliveryDate(detailsTarget.deliveryDate)}
                  </time>
                </DetailsRow>
                <DetailsRow label="Address">
                  {detailsTarget.deliveryAddress}
                </DetailsRow>
                {detailsTarget.message ? (
                  <DetailsRow label="Note">
                    <span className="italic">“{detailsTarget.message}”</span>
                  </DetailsRow>
                ) : null}
                {detailsTarget.itemPrice !== null ? (
                  <DetailsRow label="Unit price">
                    {formatPrice(detailsTarget.itemPrice)}
                  </DetailsRow>
                ) : null}
                <DetailsRow label="Quantity">
                  {detailsTarget.quantity}
                </DetailsRow>
                {detailsTarget.totalAmount !== null ? (
                  <DetailsRow label="Total">
                    <span className="font-semibold">
                      {formatPrice(detailsTarget.totalAmount)}
                    </span>
                  </DetailsRow>
                ) : null}
                <DetailsRow label="Placed">
                  {formatOrderTimestamp(detailsTarget.createdAt)}
                </DetailsRow>
                {detailsTarget.completedAt ? (
                  <DetailsRow label="Completed">
                    {formatOrderTimestamp(detailsTarget.completedAt)}
                  </DetailsRow>
                ) : detailsTarget.cancelledAt ? (
                  <DetailsRow label="Cancelled">
                    {formatOrderTimestamp(detailsTarget.cancelledAt)}
                  </DetailsRow>
                ) : detailsTarget.status === "accepted" &&
                  detailsTarget.decidedAt ? (
                  <DetailsRow label="Accepted">
                    {formatOrderTimestamp(detailsTarget.decidedAt)}
                  </DetailsRow>
                ) : null}
              </dl>

              <DialogFooter>
                <DialogClose render={<Button variant="outline" />}>
                  Close
                </DialogClose>
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      <AlertDialog
        open={Boolean(cancelTarget)}
        onOpenChange={(open) => {
          if (!open && !cancelling) setCancelTarget(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel this order?</AlertDialogTitle>
            <AlertDialogDescription>
              {cancelTarget
                ? `Your order for “${cancelTarget.itemName}” on ${formatDeliveryDate(
                    cancelTarget.deliveryDate
                  )} will be cancelled. This can't be undone.`
                : null}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setCancelTarget(null)}
              disabled={cancelling}
            >
              Keep order
            </Button>
            <AlertDialogAction
              onClick={confirmCancel}
              disabled={cancelling}
              className="bg-red-600 text-white hover:bg-red-700"
            >
              {cancelling ? <Spinner /> : <XIcon aria-hidden="true" />}
              Cancel order
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <p className="mt-3 text-xs text-muted-foreground">
        Orders can only be cancelled while they are pending. Once a vendor
        accepts an order, preparing it is already underway.
      </p>
    </div>
  )
}
