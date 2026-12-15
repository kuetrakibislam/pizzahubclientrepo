"use client"

import { useEffect, useState } from "react"
import {
  CheckIcon,
  CreditCardIcon,
  ExternalLinkIcon,
  InfinityIcon,
  RefreshCwIcon,
  SparklesIcon,
  TriangleAlertIcon,
} from "lucide-react"

import { Alert, AlertDescription } from "@/components/ui/alert"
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
import { formatOrderTimestamp } from "@/lib/order"

type PaymentRecord = {
  id: string
  sessionId: string | null
  amount: number | null
  currency: string | null
  paymentStatus: string
  createdAt: string | null
  verifiedAt: string | null
}

type PaymentStatusResponse = {
  premium: boolean
  premiumActivatedAt: string | null
  payments: PaymentRecord[]
}

const BENEFITS = [
  "Create unlimited menu items",
  "Submit products for admin approval",
  "Manage your full catalogue from one dashboard",
  "One-time payment — no renewals or subscriptions",
]

function formatAmount(amount: number | null, currency: string | null) {
  if (amount === null) return "—"
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: (currency || "usd").toUpperCase(),
    maximumFractionDigits: 2,
  }).format(amount / 100)
}

export function PremiumPlan() {
  const [data, setData] = useState<PaymentStatusResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [starting, setStarting] = useState(false)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    let active = true

    async function load() {
      try {
        const response = await apiFetch<PaymentStatusResponse>(
          "/api/stripe/payment-status",
          { signal: controller.signal }
        )
        if (!active) return
        setData(response)
        setError(null)
      } catch (requestError) {
        if (!active || controller.signal.aborted) return
        setError(
          requestError instanceof Error
            ? requestError.message
            : "We couldn't load your Premium status."
        )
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

  async function startCheckout() {
    if (starting) return

    setStarting(true)
    setError(null)

    try {
      const session = await apiFetch<{ url: string }>(
        "/api/stripe/create-checkout-session",
        { method: "POST" }
      )

      if (!session.url) {
        throw new Error("Stripe did not return a checkout URL.")
      }

      window.location.assign(session.url)
    } catch (requestError) {
      if (
        requestError instanceof ApiError &&
        requestError.code === "ALREADY_PREMIUM"
      ) {
        setReloadKey((key) => key + 1)
      }

      const message =
        requestError instanceof Error
          ? requestError.message
          : "We couldn't start the checkout. Please try again."

      setError(message)
      toast.add({
        title: "Checkout not started",
        description: message,
        type: "error",
      })
      setStarting(false)
    }
  }

  if (loading) {
    return (
      <div className="mt-6 space-y-4" aria-busy="true">
        <span className="sr-only">Loading Premium status…</span>
        <Skeleton className="h-44 rounded-xl" />
        <Skeleton className="h-40 rounded-xl" />
      </div>
    )
  }

  if (error && !data) {
    return (
      <div className="mt-6 rounded-xl border border-dashed border-brand/25 bg-background/60 p-6">
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <TriangleAlertIcon className="size-5" />
            </span>
            <div>
              <p className="text-sm font-bold">Couldn&apos;t load Premium status</p>
              <p className="mt-0.5 text-sm text-muted-foreground">{error}</p>
            </div>
          </div>
          <Button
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
    )
  }

  const premium = data?.premium === true

  return (
    <div className="mt-6 space-y-5">
      <Card className="relative overflow-hidden border-brand/20 bg-[linear-gradient(130deg,rgba(124,29,20,0.06),rgba(232,134,30,0.1))]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-16 size-64 rounded-full bg-brand/10 blur-3xl"
        />
        <CardHeader className="relative">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex size-11 items-center justify-center rounded-xl bg-brand text-brand-foreground shadow-sm">
                <SparklesIcon className="size-5" />
              </span>
              <div>
                <CardTitle className="text-lg font-extrabold">
                  Vendor Premium
                </CardTitle>
                <CardDescription>
                  A one-time upgrade for your restaurant.
                </CardDescription>
              </div>
            </div>
            <Badge
              className={
                premium
                  ? "h-7 rounded-full bg-emerald-600 px-3 text-xs font-semibold text-white hover:bg-emerald-600"
                  : "h-7 rounded-full bg-amber-500 px-3 text-xs font-semibold text-white hover:bg-amber-500"
              }
            >
              {premium ? (
                <>
                  <CheckIcon className="size-3.5" /> Active
                </>
              ) : (
                "Not active"
              )}
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="relative space-y-4">
          <ul className="grid gap-2 sm:grid-cols-2">
            {BENEFITS.map((benefit) => (
              <li key={benefit} className="flex items-start gap-2 text-sm">
                <CheckIcon
                  className="mt-0.5 size-4 shrink-0 text-emerald-600"
                  aria-hidden="true"
                />
                {benefit}
              </li>
            ))}
          </ul>

          {premium ? (
            <div className="rounded-lg border border-emerald-600/25 bg-emerald-50 px-4 py-3 text-sm text-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200">
              <p className="flex items-center gap-2 font-semibold">
                <InfinityIcon className="size-4" />
                Premium is active on your account.
              </p>
              {data?.premiumActivatedAt ? (
                <p className="mt-1 text-xs opacity-80">
                  Activated {formatOrderTimestamp(data.premiumActivatedAt)}
                </p>
              ) : null}
            </div>
          ) : (
            <div className="flex flex-col gap-3 rounded-lg border border-brand/20 bg-background/70 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold">Unlock product creation</p>
                <p className="text-xs text-muted-foreground">
                  You&apos;ll be redirected to Stripe Checkout. The exact price is
                  shown there before you pay.
                </p>
              </div>
              <Button
                type="button"
                onClick={startCheckout}
                disabled={starting}
                className="h-10 shrink-0 rounded-lg bg-brand px-4 text-sm font-semibold text-brand-foreground hover:bg-brand/90"
              >
                {starting ? (
                  <>
                    <Spinner />
                    Opening Stripe…
                  </>
                ) : (
                  <>
                    <CreditCardIcon aria-hidden="true" />
                    Upgrade with Stripe
                    <ExternalLinkIcon aria-hidden="true" />
                  </>
                )}
              </Button>
            </div>
          )}

          {error ? (
            <Alert variant="destructive" className="bg-destructive/5">
              <TriangleAlertIcon />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : null}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base font-bold">Payment history</CardTitle>
          <CardDescription>
            Verified one-time payments for Vendor Premium.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {data?.payments.length ? (
            <div className="overflow-x-auto rounded-lg border border-border/70">
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead className="px-4">Date</TableHead>
                    <TableHead className="px-4">Amount</TableHead>
                    <TableHead className="px-4">Status</TableHead>
                    <TableHead className="px-4">Session</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.payments.map((payment) => (
                    <TableRow key={payment.id}>
                      <TableCell className="px-4 text-sm">
                        {formatOrderTimestamp(
                          payment.verifiedAt ?? payment.createdAt
                        )}
                      </TableCell>
                      <TableCell className="px-4 text-sm font-semibold tabular-nums">
                        {formatAmount(payment.amount, payment.currency)}
                      </TableCell>
                      <TableCell className="px-4">
                        <Badge className="h-6 rounded-full bg-emerald-600 px-2.5 text-xs font-semibold text-white hover:bg-emerald-600">
                          {payment.paymentStatus}
                        </Badge>
                      </TableCell>
                      <TableCell className="max-w-[16rem] truncate px-4 font-mono text-xs text-muted-foreground">
                        {payment.sessionId ?? "—"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              No payments yet. Your first verified payment will appear here.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
