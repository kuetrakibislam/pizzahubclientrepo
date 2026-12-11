import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { auth } from "@/lib/auth"

import { DashboardShell } from "./dashboard-shell"
import { normalizeDashboardRole } from "./nav"

/**
 * Reads the signed-in user on the server and renders the role-aware dashboard.
 * Kept inside a Suspense boundary by the page so it can use request headers.
 */
export async function DashboardGate() {
  const requestHeaders = await headers()
  const session = await auth.api.getSession({ headers: requestHeaders })

  if (!session) {
    redirect("/sign-in")
  }

  return (
    <DashboardShell
      role={normalizeDashboardRole(session.user.role)}
      user={{ name: session.user.name, email: session.user.email }}
    />
  )
}
