import Link from "next/link"

import { LocationPicker } from "./location-picker"
import { MobileNav } from "./mobile-nav"
import { NavAuth } from "./nav-auth"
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

            <NavAuth />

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
