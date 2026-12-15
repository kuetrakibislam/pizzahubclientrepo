"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  ChartColumnIcon,
  LogOutIcon,
  MenuIcon,
  SettingsIcon,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { authClient, useSession } from "@/lib/auth-client"

import { LocationPicker } from "./location-picker"
import { NavLinks } from "./nav-links"
import { PizzaMark } from "./pizza-mark"
import { ProfileSummary, type ProfileUser } from "./profile-summary"
import { ThemeMenu } from "./theme-menu"

export function MobileNav() {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  const { data: session, isPending } = useSession()
  const close = () => setOpen(false)

  const profileUser: ProfileUser | null = session?.user
    ? {
        name: session.user.name ?? "PizzaHub user",
        email: session.user.email ?? "",
        image: session.user.image,
        role: session.user.role,
      }
    : null

  async function handleSignOut() {
    await authClient.signOut()
    setOpen(false)

    // A full document load clears the client router cache and every page
    // state preserved by Activity, so the next sign-in starts from scratch.
    if (pathname.startsWith("/dashboard")) {
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- intentional full reload, see above
      window.location.assign("/sign-in")
      return
    }

    window.location.reload()
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="rounded-full lg:hidden"
          />
        }
        aria-label="Open navigation menu"
      >
        <MenuIcon className="size-5" />
      </SheetTrigger>

      <SheetContent
        side="right"
        className="w-[min(88vw,22rem)] gap-0 bg-cream p-0"
      >
        <SheetHeader className="border-b border-brand/10 px-5 py-4">
          <SheetTitle className="flex items-center gap-2 text-brand">
            <PizzaMark className="size-7" />
            <span className="text-lg font-extrabold tracking-tight">
              PizzaHub
            </span>
          </SheetTitle>
        </SheetHeader>

        <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-5 py-5">
          <LocationPicker className="w-full" />

          <NavLinks
            className="flex flex-col gap-1"
            linkClassName="px-3 py-2.5 text-base hover:bg-brand/5"
            onNavigate={close}
          />

          {profileUser ? (
            <>
              <Separator className="bg-brand/10" />

              <div className="rounded-xl bg-background p-3 ring-1 ring-border/60">
                <ProfileSummary user={profileUser} />

                <div className="mt-3 flex flex-col gap-0.5">
                  <Link
                    href="/dashboard"
                    onClick={close}
                    className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors hover:bg-muted"
                  >
                    <ChartColumnIcon className="size-4 text-brand" />
                    Dashboard
                  </Link>
                  <Link
                    href="/dashboard?section=profile-settings"
                    onClick={close}
                    className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors hover:bg-muted"
                  >
                    <SettingsIcon className="size-4 text-muted-foreground" />
                    Profile Settings
                  </Link>
                </div>
              </div>
            </>
          ) : null}

          <Separator className="bg-brand/10" />

          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-muted-foreground">
              Theme
            </span>
            <ThemeMenu />
          </div>
        </div>

        <div className="mt-auto flex flex-col gap-2 border-t border-brand/10 p-5">
          {isPending ? (
            <div
              aria-hidden="true"
              className="h-10 w-full animate-pulse rounded-lg bg-muted"
            />
          ) : profileUser ? (
            <Button
              variant="outline"
              size="lg"
              onClick={handleSignOut}
              className="h-10 w-full justify-start rounded-lg border-destructive/30 text-destructive hover:bg-destructive/5 hover:text-destructive"
            >
              <LogOutIcon className="size-4" />
              Logout
            </Button>
          ) : (
            <>
              <Button
                variant="outline"
                size="lg"
                className="h-10 w-full rounded-lg font-semibold"
                nativeButton={false}
                render={<Link href="/sign-in" onClick={close} />}
              >
                Sign In
              </Button>
              <Button
                size="lg"
                className="h-10 w-full rounded-lg bg-brand font-semibold text-brand-foreground hover:bg-brand/90"
                nativeButton={false}
                render={<Link href="/sign-up" onClick={close} />}
              >
                Sign Up
              </Button>
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}
