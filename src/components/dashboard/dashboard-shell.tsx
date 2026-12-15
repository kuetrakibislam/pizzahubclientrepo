"use client"

import { useState, type ReactNode } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  ChartColumnIcon,
  ChevronLeftIcon,
  ClipboardListIcon,
  LogOutIcon,
  MenuIcon,
  PizzaIcon,
  PlusIcon,
  ReceiptTextIcon,
  SparklesIcon,
  StoreIcon,
  UserCheckIcon,
  UserRoundIcon,
  UsersIcon,
  WalletIcon,
} from "lucide-react"
import { cn } from "cn"

import { PizzaMark } from "@/components/layout/pizza-mark"
import { ThemeMenu } from "@/components/layout/theme-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Spinner } from "@/components/ui/spinner"
import { signOut } from "@/lib/auth-client"

import { useDashboard, type DashboardUser } from "./dashboard-context"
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
  premium: SparklesIcon,
  "manage-users": UsersIcon,
  "manage-vendors": StoreIcon,
  "manage-customers": UserCheckIcon,
  "manage-menu-items": PizzaIcon,
  "manage-orders": ClipboardListIcon,
  transactions: WalletIcon,
}

function initials(name: string) {
  const value = name.trim()
  if (!value) return "PH"
  return value
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
}

function SidebarPanel({
  role,
  active,
  collapsed,
  onSelect,
  onToggle,
  user,
  onSignOut,
  signingOut,
}: {
  role: DashboardRole
  active: DashboardSection
  collapsed: boolean
  onSelect: (section: DashboardSection) => void
  onToggle?: () => void
  user: DashboardUser
  onSignOut: () => void
  signingOut: boolean
}) {
  return (
    <div className="flex h-full min-h-0 flex-col px-3 py-4">
      <div
        className={cn(
          "flex items-center gap-2 px-1",
          collapsed ? "justify-center" : "justify-between"
        )}
      >
        <Link
          href="/"
          aria-label="PizzaHub home"
          className="flex items-center gap-2"
        >
          <PizzaMark className="size-8 shrink-0" />
          {!collapsed ? (
            <span className="text-lg font-extrabold tracking-tight text-white">
              PizzaHub
            </span>
          ) : null}
        </Link>

        {onToggle ? (
          <button
            type="button"
            onClick={onToggle}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="flex size-8 shrink-0 items-center justify-center rounded-lg text-white/70 transition-colors hover:bg-white/10 hover:text-white"
          >
            <ChevronLeftIcon
              className={cn("size-4 transition-transform", collapsed && "rotate-180")}
            />
          </button>
        ) : null}
      </div>

      <nav
        aria-label="Dashboard sections"
        className="mt-6 flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto"
      >
        {dashboardNav[role].map((item) => {
          const isActive = item.value === active
          const Icon = sectionIcons[item.value]

          return (
            <button
              key={item.value}
              type="button"
              onClick={() => onSelect(item.value)}
              aria-current={isActive ? "page" : undefined}
              title={collapsed ? item.label : undefined}
              className={cn(
                "group flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors",
                collapsed && "justify-center px-0",
                isActive
                  ? "bg-brand font-semibold text-brand-foreground shadow-sm"
                  : "font-medium text-[#d8ccc4] hover:bg-white/10 hover:text-white"
              )}
            >
              <Icon className="size-4 shrink-0" aria-hidden="true" />
              {!collapsed ? <span className="truncate">{item.label}</span> : null}
            </button>
          )
        })}
      </nav>

      <div
        className={cn(
          "mt-3 border-t border-white/10 pt-3",
          collapsed ? "flex flex-col items-center gap-2" : "space-y-2"
        )}
      >
        {collapsed ? (
          <Avatar size="sm" className="ring-2 ring-white/20">
            {user.image ? <AvatarImage src={user.image} alt={user.name} /> : null}
            <AvatarFallback className="bg-brand text-[0.65rem] font-bold text-white">
              {initials(user.name)}
            </AvatarFallback>
          </Avatar>
        ) : (
          <div className="flex items-center gap-2.5 rounded-lg bg-white/5 px-2.5 py-2">
            <Avatar size="sm" className="ring-1 ring-white/20">
              {user.image ? <AvatarImage src={user.image} alt={user.name} /> : null}
              <AvatarFallback className="bg-brand text-[0.65rem] font-bold text-white">
                {initials(user.name)}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-white">
                {user.name}
              </p>
              <p className="truncate text-[0.68rem] text-[#b9a89d]">
                {user.email}
              </p>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={onSignOut}
          disabled={signingOut}
          title="Sign out"
          className={cn(
            "flex items-center gap-2 rounded-lg text-sm font-medium text-[#d8ccc4] transition-colors hover:bg-white/10 hover:text-white disabled:opacity-60",
            collapsed ? "size-9 justify-center" : "w-full px-3 py-2"
          )}
        >
          {signingOut ? <Spinner /> : <LogOutIcon className="size-4" />}
          {!collapsed ? "Sign out" : null}
        </button>
      </div>
    </div>
  )
}

export function DashboardShell({ children }: { children: ReactNode }) {
  const { role, user, active, setActive } = useDashboard()
  const router = useRouter()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [collapsed, setCollapsed] = useState(false)
  const [signingOut, setSigningOut] = useState(false)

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

  async function handleSignOut() {
    if (signingOut) return
    setSigningOut(true)
    try {
      await signOut()
    } finally {
      router.replace("/")
      router.refresh()
    }
  }

  return (
    <div className="min-h-dvh bg-cream">
      <div className="mx-auto flex w-full max-w-[1600px] items-stretch">
        <aside
          className={cn(
            "sticky top-0 z-40 hidden h-dvh shrink-0 self-start bg-[#2f211a] shadow-[18px_0_40px_-32px_rgba(47,33,26,0.8)] transition-[width] duration-200 lg:block",
            collapsed ? "w-[5.25rem]" : "w-64"
          )}
        >
          <SidebarPanel
            role={role}
            active={active}
            collapsed={collapsed}
            onSelect={selectSection}
            onToggle={() => setCollapsed((value) => !value)}
            user={user}
            onSignOut={handleSignOut}
            signingOut={signingOut}
          />
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 border-b border-border/60 bg-cream/95 backdrop-blur">
            <div className="flex items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
              <div className="flex min-w-0 items-center gap-2">
                <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                  <SheetTrigger
                    render={
                      <Button
                        variant="outline"
                        size="icon"
                        className="rounded-full lg:hidden"
                      />
                    }
                    aria-label="Open dashboard menu"
                  >
                    <MenuIcon className="size-5" />
                  </SheetTrigger>

                  <SheetContent
                    side="left"
                    className="w-[min(88vw,18rem)] gap-0 border-none bg-[#2f211a] p-0 text-[#e8ded7]"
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
                      collapsed={false}
                      onSelect={selectSection}
                      user={user}
                      onSignOut={handleSignOut}
                      signingOut={signingOut}
                    />
                  </SheetContent>
                </Sheet>

                <div className="min-w-0">
                  <p className="hidden text-[0.68rem] font-bold tracking-[0.2em] text-brand uppercase sm:block">
                    {roleLabels[role]} dashboard
                  </p>
                  <h1 className="truncate text-lg font-extrabold tracking-tight text-foreground sm:text-xl">
                    {copy.title}
                  </h1>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <ThemeMenu className="hidden sm:flex" />

                <div className="hidden items-center gap-2 rounded-full border border-border/70 bg-background/60 py-1 pr-3 pl-1 md:flex">
                  <Avatar size="sm">
                    {user.image ? (
                      <AvatarImage src={user.image} alt={user.name} />
                    ) : null}
                    <AvatarFallback className="bg-brand/10 text-[0.65rem] font-bold text-brand">
                      {initials(user.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 max-w-40">
                    <p className="truncate text-xs font-semibold">{user.name}</p>
                    <p className="truncate text-[0.65rem] text-muted-foreground">
                      {user.email}
                    </p>
                  </div>
                </div>

                <Badge
                  variant="outline"
                  className="h-7 rounded-full border-brand/30 bg-brand/5 px-2.5 text-xs font-semibold text-brand"
                >
                  {roleLabels[role]}
                  {role === "vendor" && user.premium ? " · Premium" : ""}
                </Badge>
              </div>
            </div>
          </header>

          <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            <div className="mx-auto w-full max-w-6xl">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
                    {copy.title}
                  </h2>
                  <p className="mt-1 max-w-2xl text-sm text-muted-foreground sm:text-base">
                    {copy.description}
                  </p>
                </div>
                <div className="flex items-center gap-2 sm:hidden">
                  <ThemeMenu />
                </div>
              </div>

              {children}
            </div>
          </main>
        </div>
      </div>
    </div>
  )
}
