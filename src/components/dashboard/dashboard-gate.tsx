"use client"

import { useEffect, useState, type ReactNode } from "react"
import { useRouter } from "next/navigation"

import { useSession } from "@/lib/auth-client"

import { DashboardProvider } from "./dashboard-context"
import { DashboardShell } from "./dashboard-shell"
import { DashboardSkeleton } from "./dashboard-skeleton"
import { normalizeDashboardRole } from "./nav"

/**
 * Better Auth now lives on the Express server, so the dashboard is gated on the
 * client with the shared session cookie. Every dashboard API still verifies the
 * Bearer JWT server-side — this gate is only for routing and UI.
 */
export function DashboardGate({ children }: { children: ReactNode }) {
  const router = useRouter()
  const { data, isPending, refetch } = useSession()
  const [sessionChecked, setSessionChecked] = useState(false)

  /**
   * Better Auth keeps one session store per tab, and the snapshot can be stale:
   * it may still say "signed out" from a check made before the user logged in.
   * Re-verify whenever the cached snapshot has no user so the redirect after
   * sign-in cannot bounce back to /sign-in and force a second submit.
   */
  useEffect(() => {
    if (data?.user) return

    let active = true

    refetch().finally(() => {
      if (active) setSessionChecked(true)
    })

    return () => {
      active = false
    }
  }, [data?.user, refetch])

  useEffect(() => {
    if (sessionChecked && !isPending && !data?.user) {
      router.replace("/sign-in?callbackUrl=/dashboard")
    }
  }, [data, isPending, router, sessionChecked])

  if (!data?.user) {
    return <DashboardSkeleton />
  }

  const user = data.user

  return (
    <DashboardProvider
      role={normalizeDashboardRole(user.role)}
      user={{
        name: user.name || "PizzaHub member",
        email: user.email || "",
        image: typeof user.image === "string" ? user.image : null,
        premium: user.premium === true,
      }}
    >
      <DashboardShell>{children}</DashboardShell>
    </DashboardProvider>
  )
}
