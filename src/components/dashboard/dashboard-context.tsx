"use client"

import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react"
import { useSearchParams } from "next/navigation"

import {
  dashboardNav,
  type DashboardRole,
  type DashboardSection,
} from "./nav"

export type DashboardUser = {
  name: string
  email: string
  image: string | null
  premium: boolean
}

type DashboardContextValue = {
  role: DashboardRole
  user: DashboardUser
  active: DashboardSection
  setActive: (section: DashboardSection) => void
}

const DashboardContext = createContext<DashboardContextValue | null>(null)

export function DashboardProvider({
  role,
  user,
  children,
}: {
  role: DashboardRole
  user: DashboardUser
  children: ReactNode
}) {
  const searchParams = useSearchParams()
  const [active, setActive] = useState<DashboardSection>(() => {
    const requested = searchParams.get("section")
    const isAllowed = dashboardNav[role].some(
      (item) => item.value === requested
    )
    return isAllowed ? (requested as DashboardSection) : "overview"
  })

  return (
    <DashboardContext.Provider value={{ role, user, active, setActive }}>
      {children}
    </DashboardContext.Provider>
  )
}

export function useDashboard() {
  const context = useContext(DashboardContext)
  if (!context) {
    throw new Error("useDashboard must be used inside DashboardProvider")
  }
  return context
}
