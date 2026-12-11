"use client"

import { useState } from "react"
import Link from "next/link"
import { MenuIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"

import { LocationPicker } from "./location-picker"
import { NavLinks } from "./nav-links"
import { PizzaMark } from "./pizza-mark"
import { ThemeMenu } from "./theme-menu"

export function MobileNav() {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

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

          <Separator className="bg-brand/10" />

          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-muted-foreground">
              Theme
            </span>
            <ThemeMenu />
          </div>
        </div>

        <div className="mt-auto flex flex-col gap-2 border-t border-brand/10 p-5">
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
        </div>
      </SheetContent>
    </Sheet>
  )
}
