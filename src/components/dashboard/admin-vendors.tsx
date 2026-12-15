"use client"

import { useEffect, useState } from "react"
import {
  RefreshCwIcon,
  SearchIcon,
  TriangleAlertIcon,
  UsersIcon,
} from "lucide-react"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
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
import { formatOrderTimestamp } from "@/lib/order"

type AdminVendor = {
  id: string
  name: string | null
  email: string | null
  image: string | null
  businessName: string | null
  premium: boolean
  isBlocked: boolean
  createdAt: string | null
  productCount: number
  approvedProducts: number
  pendingProducts: number
  orderCount: number
}

function initials(value: string | null) {
  const name = (value ?? "Vendor").trim()
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
}

export function AdminVendors() {
  const [vendors, setVendors] = useState<AdminVendor[]>([])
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
          const data = await apiFetch<AdminVendor[]>(
            `/api/admin/vendors?q=${encodeURIComponent(query.trim())}`,
            { signal: controller.signal }
          )
          if (!active) return
          setVendors(Array.isArray(data) ? data : [])
          setError(null)
        } catch (requestError) {
          if (!active || controller.signal.aborted) return
          setError(
            requestError instanceof Error
              ? requestError.message
              : "We couldn't load vendors."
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
  }, [query, reloadKey])

  function refresh() {
    setRefreshing(true)
    setReloadKey((key) => key + 1)
  }

  return (
    <div className="mt-6 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="relative w-full max-w-sm">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search vendors by name, email or business…"
            aria-label="Search vendors"
            className="h-9 rounded-lg pr-3 pl-9"
          />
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
          <span className="sr-only">Loading vendors…</span>
          {[0, 1, 2, 3].map((row) => (
            <Skeleton key={row} className="h-14 rounded-lg" />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-xl border border-dashed border-brand/25 bg-background/60 p-6">
          <div className="flex items-start gap-3">
            <TriangleAlertIcon className="mt-0.5 size-5 text-destructive" />
            <div>
              <p className="text-sm font-bold">Couldn&apos;t load vendors</p>
              <p className="text-sm text-muted-foreground">{error}</p>
            </div>
          </div>
        </div>
      ) : vendors.length === 0 ? (
        <div className="rounded-xl border border-dashed border-brand/25 bg-background/60 px-4 py-12">
          <Empty className="border-0">
            <EmptyMedia variant="icon" className="size-12 rounded-full bg-brand/10 text-brand">
              <UsersIcon className="size-5" />
            </EmptyMedia>
            <EmptyHeader>
              <EmptyTitle>No vendors found</EmptyTitle>
              <EmptyDescription>
                Try a different search term, or wait for vendors to sign up.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border/70 bg-cream">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="px-4">Vendor</TableHead>
                <TableHead className="px-4">Business</TableHead>
                <TableHead className="px-4">Premium</TableHead>
                <TableHead className="px-4">Products</TableHead>
                <TableHead className="px-4">Orders</TableHead>
                <TableHead className="px-4">Joined</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {vendors.map((vendor) => (
                <TableRow key={vendor.id} className="hover:bg-peach/30">
                  <TableCell className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <Avatar>
                        {vendor.image ? (
                          <AvatarImage src={vendor.image} alt={vendor.name ?? "Vendor"} />
                        ) : null}
                        <AvatarFallback className="text-xs font-bold">
                          {initials(vendor.name)}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">
                          {vendor.name ?? "Unnamed vendor"}
                          {vendor.isBlocked ? (
                            <Badge className="ml-2 h-5 rounded-full bg-red-600 px-2 text-[0.65rem] text-white hover:bg-red-600">
                              Blocked
                            </Badge>
                          ) : null}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {vendor.email ?? "—"}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="px-4 text-sm">
                    {vendor.businessName ?? "—"}
                  </TableCell>
                  <TableCell className="px-4">
                    <Badge
                      className={
                        vendor.premium
                          ? "h-6 rounded-full bg-emerald-600 px-2.5 text-xs text-white hover:bg-emerald-600"
                          : "h-6 rounded-full bg-zinc-400 px-2.5 text-xs text-white hover:bg-zinc-400"
                      }
                    >
                      {vendor.premium ? "Premium" : "Free"}
                    </Badge>
                  </TableCell>
                  <TableCell className="px-4 text-sm tabular-nums">
                    {vendor.productCount}
                    <span className="text-xs text-muted-foreground">
                      {" "}
                      ({vendor.approvedProducts} live, {vendor.pendingProducts} pending)
                    </span>
                  </TableCell>
                  <TableCell className="px-4 text-sm tabular-nums">
                    {vendor.orderCount}
                  </TableCell>
                  <TableCell className="px-4 text-xs whitespace-nowrap text-muted-foreground">
                    {formatOrderTimestamp(vendor.createdAt)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  )
}
