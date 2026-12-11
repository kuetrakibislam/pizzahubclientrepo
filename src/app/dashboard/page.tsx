import type { Metadata } from "next"
import { Suspense } from "react"

import { DashboardGate } from "@/components/dashboard/dashboard-gate"
import { DashboardSkeleton } from "@/components/dashboard/dashboard-skeleton"

export const metadata: Metadata = {
  title: "Dashboard | PizzaHub",
  description: "Manage your PizzaHub orders, menu items and account.",
  robots: { index: false, follow: false },
}

export default function DashboardPage() {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardGate />
    </Suspense>
  )
}
