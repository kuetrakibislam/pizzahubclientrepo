"use client"

import Link from "next/link"

import { Button } from "@/components/ui/button"
import { useSession } from "@/lib/auth-client"

import { ProfileMenu } from "./profile-menu"

export function NavAuth() {
  const { data: session, isPending } = useSession()

  if (isPending) {
    return (
      <div
        aria-hidden="true"
        className="ml-1 hidden h-10 w-36 animate-pulse rounded-full bg-muted sm:block"
      />
    )
  }

  if (session?.user) {
    return (
      <ProfileMenu
        user={{
          name: session.user.name ?? "PizzaHub user",
          email: session.user.email ?? "",
          image: session.user.image,
          role: session.user.role,
        }}
      />
    )
  }

  return (
    <>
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
    </>
  )
}
