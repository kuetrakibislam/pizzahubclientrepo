"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import {
  ArrowRightIcon,
  ChartColumnIcon,
  RefreshCwIcon,
  TriangleAlertIcon,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"

import { ApiError, apiFetch } from "@/lib/api"
import { formatPrice } from "@/lib/menu"
import { formatDeliveryDate, normalizeVendorOrder } from "@/lib/order"

import type { DashboardRole } from "./nav"
import { orderStatusMeta } from "./order-status"

type StatsResponse = {
  role: DashboardRole
  premium?: boolean
  stats: Record<string, number | null | undefined>
  recentOrders?: Record<string, unknown>[]
}

type StatCard = {
  label: string
  value: string
  hint?: string
}

function formatCount(value: number | null | undefined) {
  return new Intl.NumberFormat("en-US").format(value ?? 0)
}

function formatMoney(value: number | null | undefined) {
  return formatPrice(value ?? 0)
}

/** Stripe stores amounts in the currency's smallest unit (cents). */
function formatCents(value: number | null | undefined) {
  return formatPrice((value ?? 0) / 100)
}

function buildCards(role: DashboardRole, response: StatsResponse): StatCard[] {
  const stats = response.stats

  if (role === "admin") {
    return [
      { label: "Total users", value: formatCount(stats.totalUsers) },
      { label: "Vendors", value: formatCount(stats.totalVendors) },
      { label: "Customers", value: formatCount(stats.totalCustomers) },
      { label: "Premium vendors", value: formatCount(stats.totalPremiumVendors) },
      { label: "Products", value: formatCount(stats.totalProducts) },
      { label: "Pending approval", value: formatCount(stats.pendingProducts) },
      { label: "Orders", value: formatCount(stats.totalOrders) },
      { label: "Premium revenue", value: formatCents(stats.premiumRevenue) },
    ]
  }

  if (role === "vendor") {
    return [
      { label: "Products", value: formatCount(stats.totalProducts) },
      { label: "Approved", value: formatCount(stats.approvedProducts) },
      { label: "Pending review", value: formatCount(stats.pendingProducts) },
      { label: "Orders", value: formatCount(stats.totalOrders) },
      { label: "Awaiting action", value: formatCount(stats.pendingOrders) },
      { label: "Completed", value: formatCount(stats.completedOrders) },
      { label: "Revenue", value: formatMoney(stats.revenue) },
    ]
  }

  return [
    { label: "Orders placed", value: formatCount(stats.totalOrders) },
    { label: "Pending", value: formatCount(stats.pendingOrders) },
    { label: "Accepted", value: formatCount(stats.acceptedOrders) },
    { label: "Completed", value: formatCount(stats.completedOrders) },
    { label: "Cancelled", value: formatCount(stats.cancelledOrders) },
    { label: "Total spent", value: formatMoney(stats.totalSpent) },
  ]
}

export function DashboardOverview({
  role,
  userName,
  premium,
}: {
  role: DashboardRole
  userName: string
  premium: boolean
}) {
  const [data, setData] = useState<StatsResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    let active = true

    async function load() {
      try {
        const response = await apiFetch<StatsResponse>("/api/dashboard/stats", {
          signal: controller.signal,
        })

        if (!active) return
        setData(response)
        setError(null)
      } catch (requestError) {
        if (!active || controller.signal.aborted) return

        const message =
          requestError instanceof ApiError
            ? requestError.message
            : "We couldn't load your dashboard statistics."

        setError(message)
      } finally {
        if (active) setLoading(false)
      }
    }

    void load()
    return () => {
      active = false
      controller.abort()
    }
  }, [reloadKey])

  const firstName = userName.split(" ")[0] || "there"

  return (
    <div className="mt-6 space-y-5">
      <Card className="relative overflow-hidden border-0 bg-[linear-gradient(120deg,#7c1d14_0%,#b1361c_58%,#e8861e_100%)] py-0 text-white shadow-[0_20px_50px_-30px_rgba(124,29,20,0.7)] ring-0">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 -right-10 size-56 rounded-full bg-white/10 blur-2xl"
        />
        <CardHeader className="relative gap-2 py-7">
          <CardTitle className="text-xl font-extrabold sm:text-2xl">
            Welcome back, {firstName}!
          </CardTitle>
          <CardDescription className="max-w-xl text-white/85">
            {role === "vendor"
              ? "Track orders, manage your menu and grow your shop with Vendor Premium."
              : role === "admin"
                ? "Keep the marketplace healthy: review vendors, approve products and follow every order."
                : "Browse the menu, place an order and follow it from the kitchen to your door."}
          </CardDescription>

          <div className="mt-2 flex flex-wrap gap-2">
            {role === "customer" ? (
              <Button
                nativeButton={false}
                render={<Link href="/menu" />}
                className="h-9 rounded-lg bg-white px-3.5 text-sm font-semibold text-brand hover:bg-white/90"
              >
                Browse the menu
                <ArrowRightIcon aria-hidden="true" />
              </Button>
            ) : null}
            {role === "vendor" && !premium ? (
              <Badge className="h-7 rounded-full bg-white/20 px-3 text-xs font-semibold text-white">
                Premium not active
              </Badge>
            ) : null}
            {role === "vendor" && premium ? (
              <Badge className="h-7 rounded-full bg-white/20 px-3 text-xs font-semibold text-white">
                Premium active
              </Badge>
            ) : null}
          </div>
        </CardHeader>
      </Card>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-busy="true">
          <span className="sr-only">Loading dashboard statistics…</span>
          {[0, 1, 2, 3, 4, 5].map((item) => (
            <Skeleton key={item} className="h-28 rounded-xl" />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-xl border border-dashed border-brand/25 bg-background/60 p-6">
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                <TriangleAlertIcon className="size-5" />
              </span>
              <div>
                <p className="text-sm font-bold">Couldn&apos;t load statistics</p>
                <p className="mt-0.5 text-sm text-muted-foreground">{error}</p>
              </div>
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setLoading(true)
                setReloadKey((key) => key + 1)
              }}
              className="h-9 rounded-lg px-4 text-sm font-semibold"
            >
              <RefreshCwIcon aria-hidden="true" />
              Try again
            </Button>
          </div>
        </div>
      ) : data ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {buildCards(role, data).map((card) => (
              <Card key={card.label} className="gap-1.5">
                <CardHeader className="gap-1.5">
                  <CardDescription className="text-xs font-semibold tracking-wide uppercase">
                    {card.label}
                  </CardDescription>
                  <CardTitle className="text-2xl font-extrabold tabular-nums">
                    {card.value}
                  </CardTitle>
                  {card.hint ? (
                    <p className="text-xs text-muted-foreground">{card.hint}</p>
                  ) : null}
                </CardHeader>
              </Card>
            ))}
          </div>

          {role === "customer" && data.recentOrders?.length ? (
            <Card>
              <CardHeader className="flex flex-row items-center justify-between gap-3">
                <div>
                  <CardTitle className="text-base font-bold">
                    Recent orders
                  </CardTitle>
                  <CardDescription>
                    Your latest activity, newest first.
                  </CardDescription>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  nativeButton={false}
                  render={<Link href="/dashboard?section=my-orders" />}
                  className="h-8 rounded-lg text-xs font-semibold text-brand hover:bg-brand/5 hover:text-brand"
                >
                  View all
                </Button>
              </CardHeader>
              <CardContent className="space-y-2">
                {data.recentOrders.slice(0, 4).map((raw, index) => {
                  const order = normalizeVendorOrder(raw, index)
                  const status = orderStatusMeta[order.status]
                  return (
                    <div
                      key={order.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border/60 px-3 py-2.5"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">
                          {order.quantity} × {order.itemName}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Delivery {formatDeliveryDate(order.deliveryDate)}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {order.totalAmount !== null ? (
                          <span className="text-sm font-semibold tabular-nums">
                            {formatPrice(order.totalAmount)}
                          </span>
                        ) : null}
                        <Badge
                          className={`h-6 rounded-full px-2.5 text-xs font-semibold ${status.className}`}
                        >
                          {status.label}
                        </Badge>
                      </div>
                    </div>
                  )
                })}
              </CardContent>
            </Card>
          ) : null}
        </>
      ) : null}

      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <ChartColumnIcon className="size-3.5" aria-hidden="true" />
        Totals are calculated live from MongoDB.
      </p>
    </div>
  )
}
