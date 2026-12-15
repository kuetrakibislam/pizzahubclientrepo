"use client"

import { useEffect, useState } from "react"
import {
  RefreshCwIcon,
  TriangleAlertIcon,
  WalletIcon,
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

type PaymentRecord = {
  id: string
  userId: string | null
  userName: string | null
  userEmail: string | null
  sessionId: string | null
  priceId: string | null
  amount: number | null
  currency: string | null
  paymentStatus: string
  createdAt: string | null
  verifiedAt: string | null
}

function formatAmount(amount: number | null, currency: string | null) {
  if (amount === null) return "—"
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: (currency || "usd").toUpperCase(),
    maximumFractionDigits: 2,
  }).format(amount / 100)
}

export function AdminPayments() {
  const [payments, setPayments] = useState<PaymentRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    let active = true

    async function load() {
      try {
        const data = await apiFetch<PaymentRecord[]>("/api/stripe/payments", {
          signal: controller.signal,
        })
        if (!active) return
        setPayments(Array.isArray(data) ? data : [])
        setError(null)
      } catch (requestError) {
        if (!active || controller.signal.aborted) return
        setError(
          requestError instanceof Error
            ? requestError.message
            : "We couldn't load payments."
        )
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
  }, [reloadKey])

  function refresh() {
    setRefreshing(true)
    setReloadKey((key) => key + 1)
  }

  return (
    <div className="mt-6 space-y-3">
      <div className="flex justify-end">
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
          <span className="sr-only">Loading payments…</span>
          {[0, 1, 2, 3].map((row) => (
            <Skeleton key={row} className="h-14 rounded-lg" />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-xl border border-dashed border-brand/25 bg-background/60 p-6">
          <div className="flex items-start gap-3">
            <TriangleAlertIcon className="mt-0.5 size-5 text-destructive" />
            <div>
              <p className="text-sm font-bold">Couldn&apos;t load payments</p>
              <p className="text-sm text-muted-foreground">{error}</p>
            </div>
          </div>
        </div>
      ) : payments.length === 0 ? (
        <div className="rounded-xl border border-dashed border-brand/25 bg-background/60 px-4 py-12">
          <Empty className="border-0">
            <EmptyMedia variant="icon" className="size-12 rounded-full bg-brand/10 text-brand">
              <WalletIcon className="size-5" />
            </EmptyMedia>
            <EmptyHeader>
              <EmptyTitle>No payments yet</EmptyTitle>
              <EmptyDescription>
                Verified Vendor Premium payments will be listed here.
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
                <TableHead className="px-4">Amount</TableHead>
                <TableHead className="px-4">Status</TableHead>
                <TableHead className="px-4">Verified</TableHead>
                <TableHead className="px-4">Session</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {payments.map((payment) => (
                <TableRow key={payment.id} className="hover:bg-peach/30">
                  <TableCell className="px-4 py-3">
                    <p className="text-sm font-semibold">
                      {payment.userName ?? "Vendor"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {payment.userEmail ?? payment.userId ?? "—"}
                    </p>
                  </TableCell>
                  <TableCell className="px-4 text-sm font-semibold tabular-nums">
                    {formatAmount(payment.amount, payment.currency)}
                  </TableCell>
                  <TableCell className="px-4">
                    <Badge className="h-6 rounded-full bg-emerald-600 px-2.5 text-xs font-semibold text-white hover:bg-emerald-600">
                      {payment.paymentStatus}
                    </Badge>
                  </TableCell>
                  <TableCell className="px-4 text-xs whitespace-nowrap text-muted-foreground">
                    {formatOrderTimestamp(
                      payment.verifiedAt ?? payment.createdAt
                    )}
                  </TableCell>
                  <TableCell className="max-w-[14rem] truncate px-4 font-mono text-[0.7rem] text-muted-foreground">
                    {payment.sessionId ?? "—"}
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
