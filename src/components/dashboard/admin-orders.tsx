"use client"

import { useEffect, useState } from "react"
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ClipboardListIcon,
  RefreshCwIcon,
  SearchIcon,
  TriangleAlertIcon,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Input } from "@/components/ui/input"
import {
  NativeSelect,
  NativeSelectOption,
} from "@/components/ui/native-select"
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

import { apiFetch } from "@/lib/api"
import { formatPrice } from "@/lib/menu"
import {
  formatDeliveryDate,
  normalizeVendorOrder,
  type VendorOrder,
} from "@/lib/order"

import { orderStatusMeta } from "./order-status"

type OrdersResponse = {
  orders: Record<string, unknown>[]
  total: number
  page: number
  limit: number
  totalPages: number
}

const STATUS_OPTIONS = [
  { value: "all", label: "All statuses" },
  { value: "pending", label: "Pending" },
  { value: "accepted", label: "Accepted" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
]

export function AdminOrders() {
  const [orders, setOrders] = useState<VendorOrder[]>([])
  const [total, setTotal] = useState(0)
  const [totalPages, setTotalPages] = useState(1)
  const [page, setPage] = useState(1)
  const [status, setStatus] = useState("all")
  const [query, setQuery] = useState("")
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    let active = true
    const timer = setTimeout(() => {
      async function load() {
        try {
          const params = new URLSearchParams({
            page: String(page),
            status,
            q: query.trim(),
          })
          const data = await apiFetch<OrdersResponse>(
            `/api/admin/orders?${params.toString()}`,
            { signal: controller.signal }
          )
          if (!active) return
          setOrders(
            (Array.isArray(data.orders) ? data.orders : []).map(
              normalizeVendorOrder
            )
          )
          setTotal(data.total ?? 0)
          setTotalPages(Math.max(1, data.totalPages ?? 1))
          setError(null)
        } catch (requestError) {
          if (!active || controller.signal.aborted) return
          setError(
            requestError instanceof Error
              ? requestError.message
              : "We couldn't load orders."
          )
        } finally {
          if (active) {
            setLoading(false)
            setRefreshing(false)
          }
        }
      }

      void load()
    }, 300)

    return () => {
      active = false
      controller.abort()
      clearTimeout(timer)
    }
  }, [page, status, query, reloadKey])

  function refresh() {
    setRefreshing(true)
    setReloadKey((key) => key + 1)
  }

  return (
    <div className="mt-6 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          <div className="relative w-full max-w-xs">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(event) => {
                setQuery(event.target.value)
                setPage(1)
              }}
              placeholder="Search order, customer or vendor…"
              aria-label="Search orders"
              className="h-9 rounded-lg pr-3 pl-9"
            />
          </div>
          <NativeSelect
            value={status}
            onChange={(event) => {
              setStatus(event.target.value)
              setPage(1)
            }}
            aria-label="Filter by order status"
            className="h-9 w-full rounded-lg sm:w-40"
          >
            {STATUS_OPTIONS.map((option) => (
              <NativeSelectOption key={option.value} value={option.value}>
                {option.label}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </div>
        <Button
          variant="outline"
          onClick={refresh}
          disabled={refreshing}
          className="h-9 rounded-lg px-3 text-sm font-semibold"
        >
          {refreshing ? <Spinner /> : <RefreshCwIcon />}
          Refresh
        </Button>
      </div>

      {loading ? (
        <div className="space-y-2" aria-busy="true">
          <span className="sr-only">Loading orders…</span>
          {[0, 1, 2, 3, 4].map((row) => (
            <Skeleton key={row} className="h-14 rounded-lg" />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-xl border border-dashed border-brand/25 bg-background/60 p-6">
          <div className="flex items-start gap-3">
            <TriangleAlertIcon className="mt-0.5 size-5 text-destructive" />
            <div>
              <p className="text-sm font-bold">Couldn&apos;t load orders</p>
              <p className="text-sm text-muted-foreground">{error}</p>
            </div>
          </div>
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-xl border border-dashed border-brand/25 bg-background/60 px-4 py-12">
          <Empty className="border-0">
            <EmptyMedia variant="icon" className="size-12 rounded-full bg-brand/10 text-brand">
              <ClipboardListIcon className="size-5" />
            </EmptyMedia>
            <EmptyHeader>
              <EmptyTitle>No orders found</EmptyTitle>
              <EmptyDescription>
                Try a different status or search term.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto rounded-xl border border-border/70 bg-cream">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="px-4">Order</TableHead>
                  <TableHead className="px-4">Customer</TableHead>
                  <TableHead className="px-4">Vendor</TableHead>
                  <TableHead className="px-4">Delivery</TableHead>
                  <TableHead className="px-4">Total</TableHead>
                  <TableHead className="px-4">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {orders.map((order) => {
                  const meta = orderStatusMeta[order.status]
                  return (
                    <TableRow key={order.id} className="hover:bg-peach/30">
                      <TableCell className="px-4 py-3">
                        <p className="text-sm font-semibold">
                          {order.quantity} × {order.itemName}
                        </p>
                        <p className="font-mono text-[0.7rem] text-muted-foreground">
                          #{order.id.slice(-6).toUpperCase()}
                        </p>
                      </TableCell>
                      <TableCell className="px-4 text-sm">
                        {order.customerName}
                      </TableCell>
                      <TableCell className="px-4 text-sm text-muted-foreground">
                        {order.vendorName ?? "—"}
                      </TableCell>
                      <TableCell className="px-4 text-sm whitespace-nowrap">
                        {formatDeliveryDate(order.deliveryDate)}
                      </TableCell>
                      <TableCell className="px-4 text-sm font-semibold tabular-nums">
                        {order.totalAmount !== null
                          ? formatPrice(order.totalAmount)
                          : "—"}
                      </TableCell>
                      <TableCell className="px-4">
                        <Badge
                          className={`h-6 rounded-full px-2.5 text-xs font-semibold ${meta.className}`}
                        >
                          {meta.label}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
            <span>
              {total} {total === 1 ? "order" : "orders"} · page {page} of{" "}
              {totalPages}
            </span>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setPage((value) => Math.max(1, value - 1))}
                disabled={page <= 1}
                className="h-8 rounded-lg"
              >
                <ChevronLeftIcon />
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  setPage((value) => Math.min(totalPages, value + 1))
                }
                disabled={page >= totalPages}
                className="h-8 rounded-lg"
              >
                Next
                <ChevronRightIcon />
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
