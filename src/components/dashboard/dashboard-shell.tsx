"use client"

import { useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import {
  ChartColumnIcon,
  ClipboardListIcon,
  CreditCardIcon,
  MenuIcon,
  PizzaIcon,
  PlusIcon,
  ReceiptTextIcon,
  StoreIcon,
  UserRoundIcon,
  UsersIcon,
  WalletIcon,
} from "lucide-react"
import { cn } from "cn"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { PizzaMark } from "@/components/layout/pizza-mark"

import { AddMenuItemForm } from "./add-menu-item-form"
import { CustomerOrders } from "./customer-orders"
import { ManageMenuItems } from "./manage-menu-items"
import { ManageUsers } from "./manage-users"
import { MyMenuItems } from "./my-menu-items"
import { MyOrders } from "./my-orders"
import {
  dashboardNav,
  roleLabels,
  sectionCopy,
  type DashboardRole,
  type DashboardSection,
} from "./nav"

const sectionIcons: Record<DashboardSection, typeof ChartColumnIcon> = {
  overview: ChartColumnIcon,
  "my-orders": ReceiptTextIcon,
  "profile-settings": UserRoundIcon,
  "my-menu-items": PizzaIcon,
  "add-menu-item": PlusIcon,
  "customer-orders": ClipboardListIcon,
  subscriptions: CreditCardIcon,
  "manage-users": UsersIcon,
  "manage-menu-items": StoreIcon,
  transactions: WalletIcon,
}

const overviewStats: Record<
  DashboardRole,
  { label: string; value: string }[]
> = {
  customer: [
    { label: "Orders placed", value: "0" },
    { label: "Favourite shops", value: "0" },
    { label: "Saved addresses", value: "0" },
  ],
  vendor: [
    { label: "Menu items", value: "0" },
    { label: "Customer orders", value: "0" },
    { label: "Active plan", value: "None" },
  ],
  admin: [
    { label: "Total users", value: "0" },
    { label: "Menu items", value: "0" },
    { label: "Transactions", value: "0" },
  ],
}

function SidebarPanel({
  role,
  active,
  onSelect,
}: {
  role: DashboardRole
  active: DashboardSection
  onSelect: (section: DashboardSection) => void
}) {
  return (
    <div className="flex h-full flex-col px-4 py-6">
      <Link
        href="/"
        aria-label="PizzaHub home"
        className="flex items-center gap-2 px-2"
      >
        <PizzaMark className="size-8" />
        <span className="text-lg font-extrabold tracking-tight text-[#f0a63b]">
          PizzaHub
        </span>
      </Link>

      <nav aria-label="Dashboard sections" className="mt-10 flex flex-col gap-1">
        {dashboardNav[role].map((item) => {
          const isActive = item.value === active

          return (
            <button
              key={item.value}
              type="button"
              onClick={() => onSelect(item.value)}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "w-full rounded-lg px-3 py-2 text-left text-sm transition-colors",
                isActive
                  ? "bg-brand font-semibold text-brand-foreground shadow-sm"
                  : "font-medium text-[#d8ccc4] hover:bg-white/10 hover:text-white"
              )}
            >
              {item.label}
            </button>
          )
        })}
      </nav>
    </div>
  )
}

function OverviewContent({
  role,
  userName,
}: {
  role: DashboardRole
  userName: string
}) {
  const firstName = userName.split(" ")[0] || "there"

  return (
    <div className="mt-6 space-y-4">
      <Card className="bg-[linear-gradient(120deg,#7c1d14_0%,#b1361c_58%,#e8861e_100%)] py-0 text-white ring-0">
        <CardHeader className="gap-1.5 py-6">
          <CardTitle className="text-xl font-extrabold sm:text-2xl">
            Welcome back, {firstName}!
          </CardTitle>
          <CardDescription className="text-white/80">
            You&apos;re signed in as a {roleLabels[role].toLowerCase()}. Choose a
            section from the menu to get started.
          </CardDescription>
        </CardHeader>
      </Card>

      <div className="grid gap-4 sm:grid-cols-3">
        {overviewStats[role].map((stat) => (
          <Card key={stat.label}>
            <CardHeader className="gap-1">
              <CardDescription className="text-xs font-semibold tracking-wide uppercase">
                {stat.label}
              </CardDescription>
              <CardTitle className="text-3xl font-extrabold">
                {stat.value}
              </CardTitle>
            </CardHeader>
          </Card>
        ))}
      </div>

      <p className="text-xs text-muted-foreground">
        Live totals will appear here once dashboard data is connected.
      </p>
    </div>
  )
}

function SectionContent({
  role,
  section,
  userName,
  onSelect,
}: {
  role: DashboardRole
  section: DashboardSection
  userName: string
  onSelect: (section: DashboardSection) => void
}) {
  if (section === "overview") {
    return <OverviewContent role={role} userName={userName} />
  }

  if (section === "add-menu-item") {
    return <AddMenuItemForm />
  }

  if (section === "my-menu-items") {
    return <MyMenuItems onAddItem={() => onSelect("add-menu-item")} />
  }

  if (section === "my-orders") {
    return <MyOrders />
  }

  if (section === "customer-orders") {
    return <CustomerOrders />
  }

  if (section === "manage-users") {
    return <ManageUsers />
  }

  if (section === "manage-menu-items") {
    return <ManageMenuItems />
  }

  const copy = sectionCopy[section]
  const Icon = sectionIcons[section]

  return (
    <Card className="mt-6 items-center justify-center py-14">
      <Empty className="border-0">
        <EmptyMedia
          variant="icon"
          className="size-12 rounded-full bg-brand/10 text-brand"
        >
          <Icon className="size-5" />
        </EmptyMedia>
        <EmptyHeader>
          <EmptyTitle className="text-base font-semibold">
            {copy.emptyTitle}
          </EmptyTitle>
          <EmptyDescription>{copy.emptyDescription}</EmptyDescription>
        </EmptyHeader>
      </Empty>
    </Card>
  )
}

export function DashboardShell({
  role,
  user,
}: {
  role: DashboardRole
  user: { name: string; email: string }
}) {
  const searchParams = useSearchParams()
  const [active, setActive] = useState<DashboardSection>(() => {
    const requested = searchParams.get("section")
    const isAllowed = dashboardNav[role].some(
      (item) => item.value === requested
    )

    return isAllowed ? (requested as DashboardSection) : "overview"
  })
  const [mobileOpen, setMobileOpen] = useState(false)

  const copy = sectionCopy[active]

  function selectSection(section: DashboardSection) {
    setActive(section)
    setMobileOpen(false)

    const url = new URL(window.location.href)
    if (section === "overview") {
      url.searchParams.delete("section")
    } else {
      url.searchParams.set("section", section)
    }
    window.history.replaceState(null, "", url)
  }

  return (
    <div className="min-h-dvh bg-cream lg:py-4">
      <div className="mx-auto flex min-h-dvh w-full max-w-[1500px] items-stretch gap-6 lg:min-h-[calc(100dvh-2rem)] lg:px-4">
        <aside className="sticky top-4 hidden h-[calc(100dvh-2rem)] w-60 shrink-0 self-start lg:block xl:w-64">
          <div className="h-full rounded-xl bg-[#3a2a22] shadow-[0_18px_36px_rgba(58,42,34,0.25)]">
            <SidebarPanel
              role={role}
              active={active}
              onSelect={selectSection}
            />
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-border/60 bg-cream/95 px-4 py-3 backdrop-blur lg:hidden">
            <Link
              href="/"
              aria-label="PizzaHub home"
              className="flex items-center gap-2"
            >
              <PizzaMark className="size-7" />
              <span className="text-lg font-extrabold tracking-tight text-brand">
                PizzaHub
              </span>
            </Link>

            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger
                render={
                  <Button
                    variant="outline"
                    size="icon"
                    className="rounded-full"
                  />
                }
                aria-label="Open dashboard menu"
              >
                <MenuIcon className="size-5" />
              </SheetTrigger>

              <SheetContent
                side="left"
                className="w-[min(88vw,18rem)] gap-0 border-none bg-[#3a2a22] p-0 text-[#e8ded7]"
              >
                <SheetHeader className="sr-only">
                  <SheetTitle>Dashboard menu</SheetTitle>
                  <SheetDescription>
                    Choose which section of your dashboard to view.
                  </SheetDescription>
                </SheetHeader>

                <SidebarPanel
                  role={role}
                  active={active}
                  onSelect={selectSection}
                />
              </SheetContent>
            </Sheet>
          </header>

          <main className="flex-1 px-4 py-6 sm:px-6 lg:px-2 lg:py-8">
            <div className="mx-auto w-full max-w-5xl">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[0.7rem] font-bold tracking-[0.2em] text-brand uppercase">
                    {roleLabels[role]} dashboard
                  </p>
                  <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                    {copy.title}
                  </h1>
                  <p className="mt-1 text-sm text-muted-foreground sm:text-base">
                    {copy.description}
                  </p>
                </div>

                <Badge
                  variant="outline"
                  className="h-7 shrink-0 rounded-full border-brand/30 bg-brand/5 px-3 text-xs font-semibold text-brand"
                >
                  {roleLabels[role]}
                </Badge>
              </div>

              <SectionContent
                role={role}
                section={active}
                userName={user.name}
                onSelect={selectSection}
              />
            </div>
          </main>
        </div>
      </div>
    </div>
  )
}
