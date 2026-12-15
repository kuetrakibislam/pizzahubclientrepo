import type { Metadata } from "next"
import { Suspense } from "react"

import { DashboardGate } from "@/components/dashboard/dashboard-gate"
import { DashboardSkeleton } from "@/components/dashboard/dashboard-skeleton"

export const metadata: Metadata = {
  title: "Dashboard | PizzaHub",
  description: "Manage your PizzaHub orders, menu items and account.",
  robots: { index: false, follow: false },
}

/**
 * Dashboard shell. It renders its own sidebar and header, so the public
 * navbar/footer never leak into dashboard routes.
 */
export default function DashboardLayout({
  children,
}: LayoutProps<"/dashboard">) {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardGate>{children}</DashboardGate>
    </Suspense>
  )
}
