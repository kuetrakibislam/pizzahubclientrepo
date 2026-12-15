"use client"

import { Suspense, useEffect, useRef, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import {
  CheckCircle2Icon,
  CircleAlertIcon,
  ClockIcon,
  CreditCardIcon,
  RefreshCwIcon,
} from "lucide-react"

import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Spinner } from "@/components/ui/spinner"
import { ApiError, apiFetch } from "@/lib/api"
import { useSession } from "@/lib/auth-client"

type VerifyResponse = {
  verified: boolean
  premium: boolean
  alreadyVerified?: boolean
  pending?: boolean
  message: string
}

function PaymentSuccessContent() {
  const searchParams = useSearchParams()
  const sessionId = searchParams.get("session_id") ?? ""
  const { data: session, isPending: sessionPending } = useSession()

  const [state, setState] = useState<
    "idle" | "verifying" | "success" | "pending" | "error"
  >("idle")
  const [message, setMessage] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)
  const startedRef = useRef(false)

  useEffect(() => {
    if (sessionPending || !session?.user || !sessionId) return
    if (startedRef.current && attempt === 0) return
    startedRef.current = true

    const controller = new AbortController()
    let active = true

    async function verify() {
      setState("verifying")
      setMessage(null)

      try {
        const data = await apiFetch<VerifyResponse>(
          "/api/stripe/verify-payment",
          {
            method: "POST",
            body: JSON.stringify({ session_id: sessionId }),
            signal: controller.signal,
          }
        )

        if (!active) return

        if (data.verified && data.premium) {
          setState("success")
          setMessage(data.message)
        } else {
          setState("pending")
          setMessage(data.message)
        }
      } catch (requestError) {
        if (!active || controller.signal.aborted) return

        if (requestError instanceof ApiError && requestError.status === 409) {
          setState("pending")
          setMessage(requestError.message)
          return
        }

        setState("error")
        setMessage(
          requestError instanceof Error
            ? requestError.message
            : "We couldn't verify this payment."
        )
      }
    }

    void verify()
    return () => {
      active = false
      controller.abort()
    }
  }, [attempt, session?.user, sessionId, sessionPending])

  return (
    <div className="mx-auto w-full max-w-xl px-4 py-12 sm:py-16">
      <Card className="overflow-hidden">
        <CardHeader className="items-center text-center">
          <span
            className={
              state === "success"
                ? "flex size-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
                : state === "error"
                  ? "flex size-14 items-center justify-center rounded-full bg-destructive/10 text-destructive"
                  : "flex size-14 items-center justify-center rounded-full bg-brand/10 text-brand"
            }
          >
            {state === "success" ? (
              <CheckCircle2Icon className="size-7" />
            ) : state === "error" ? (
              <CircleAlertIcon className="size-7" />
            ) : state === "pending" ? (
              <ClockIcon className="size-7" />
            ) : (
              <CreditCardIcon className="size-7" />
            )}
          </span>

          <CardTitle className="text-2xl font-extrabold">
            {state === "success"
              ? "Premium activated"
              : state === "error"
                ? "Payment verification failed"
                : state === "pending"
                  ? "Payment still processing"
                  : "Verifying your payment"}
          </CardTitle>
          <CardDescription>
            {state === "success"
              ? "Your Vendor Premium is now active. You can start adding products right away."
              : state === "pending"
                ? "Stripe has not confirmed this payment as paid yet. Wait a moment and check again."
                : state === "error"
                  ? "We couldn't confirm the payment. No Premium was activated."
                  : "Please wait while we confirm the payment directly with Stripe."}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {!sessionId ? (
            <Alert variant="destructive" className="bg-destructive/5">
              <CircleAlertIcon />
              <AlertDescription>
                This page is missing the Stripe checkout session id. Start the
                upgrade again from your dashboard.
              </AlertDescription>
            </Alert>
          ) : null}

          {sessionPending ? (
            <p className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <Spinner /> Checking your session…
            </p>
          ) : !session?.user ? (
            <Alert>
              <CircleAlertIcon />
              <AlertDescription>
                Sign in with the vendor account that started this payment to
                finish activating Premium.
              </AlertDescription>
            </Alert>
          ) : null}

          {state === "verifying" ? (
            <p className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <Spinner /> Talking to Stripe…
            </p>
          ) : null}

          {message && state !== "success" ? (
            <Alert
              variant={state === "error" ? "destructive" : "default"}
              className={state === "error" ? "bg-destructive/5" : undefined}
            >
              {state === "error" ? <CircleAlertIcon /> : <ClockIcon />}
              <AlertDescription>{message}</AlertDescription>
            </Alert>
          ) : null}

          {state === "success" && message ? (
            <Alert className="border-emerald-600/30 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200">
              <CheckCircle2Icon />
              <AlertDescription>{message}</AlertDescription>
            </Alert>
          ) : null}

          <div className="flex flex-col gap-2 sm:flex-row">
            {state === "success" ? (
              <>
                <Button
                  render={<Link href="/dashboard?section=add-menu-item" />}
                  className="h-10 flex-1 rounded-lg bg-brand text-sm font-semibold text-brand-foreground hover:bg-brand/90"
                >
                  Add a product
                </Button>
                <Button
                  variant="outline"
                  render={<Link href="/dashboard" />}
                  className="h-10 flex-1 rounded-lg text-sm font-semibold"
                >
                  Back to dashboard
                </Button>
              </>
            ) : (
              <>
                <Button
                  type="button"
                  onClick={() => setAttempt((value) => value + 1)}
                  disabled={!sessionId || !session?.user || state === "verifying"}
                  className="h-10 flex-1 rounded-lg bg-brand text-sm font-semibold text-brand-foreground hover:bg-brand/90"
                >
                  {state === "verifying" ? (
                    <Spinner />
                  ) : (
                    <RefreshCwIcon aria-hidden="true" />
                  )}
                  Verify again
                </Button>
                <Button
                  variant="outline"
                  render={<Link href="/dashboard?section=premium" />}
                  className="h-10 flex-1 rounded-lg text-sm font-semibold"
                >
                  Go to Premium
                </Button>
              </>
            )}
          </div>

          {!session?.user && !sessionPending ? (
            <Button
              variant="outline"
              nativeButton={false}
              render={<Link href="/sign-in" />}
              className="h-10 w-full rounded-lg text-sm font-semibold"
            >
              Sign in to verify
            </Button>
          ) : null}
        </CardContent>
      </Card>
    </div>
  )
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<div className="py-16 text-center text-sm text-muted-foreground">Loading…</div>}>
      <PaymentSuccessContent />
    </Suspense>
  )
}
