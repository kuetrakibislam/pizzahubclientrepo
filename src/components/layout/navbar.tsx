import Link from "next/link"

import { Button } from "@/components/ui/button"

import { LocationPicker } from "./location-picker"
import { MobileNav } from "./mobile-nav"
import { NavLinks } from "./nav-links"
import { PizzaMark } from "./pizza-mark"
import { SearchPopover } from "./search-popover"
import { ThemeMenu } from "./theme-menu"

export function Navbar() {
  return (
    <header className="sticky top-0 z-50 w-full">
      <div className="bg-cream/95 backdrop-blur supports-[backdrop-filter]:bg-cream/80">
        <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-2 px-4 sm:gap-3 sm:px-6 lg:h-[72px] lg:gap-4 lg:px-8">
          <Link
            href="/"
            aria-label="PizzaHub home"
            className="flex shrink-0 items-center gap-2"
          >
            <PizzaMark className="size-8 lg:size-9" />
            <span className="text-xl font-extrabold tracking-tight text-brand sm:text-2xl">
              PizzaHub
            </span>
          </Link>

          <div className="ml-2 hidden md:block lg:ml-4">
            <LocationPicker />
          </div>

          <NavLinks
            className="ml-1 hidden items-center gap-0.5 lg:flex"
            linkClassName="px-4 py-2"
          />

          <div className="ml-auto flex items-center gap-1 sm:gap-1.5">
            <SearchPopover />

            <div className="hidden sm:block">
              <ThemeMenu />
            </div>

            <Button
              variant="ghost"
              size="lg"
              className="ml-1 hidden h-10 rounded-full px-3.5 text-[0.95rem] font-semibold md:inline-flex"
              nativeButton={false}
              render={<Link href="/sign-in" />}
            >
              Sign In
            </Button>

            <Button
              size="lg"
              className="ml-1 hidden h-10 rounded-lg bg-brand px-5 text-sm font-semibold text-brand-foreground shadow-sm hover:bg-brand/90 sm:inline-flex"
              nativeButton={false}
              render={<Link href="/sign-up" />}
            >
              Sign Up
            </Button>

            <MobileNav />
          </div>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="h-0.5 w-full bg-gradient-to-r from-brand via-orange-600 to-amber-400"
      />
    </header>
  )
}
