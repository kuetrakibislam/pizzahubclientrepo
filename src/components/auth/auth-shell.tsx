import type { ReactNode } from "react"
import Link from "next/link"

import { HeroPizza } from "@/components/home/pizza-art"
import { PizzaMark } from "@/components/layout/pizza-mark"
import { ThemeMenu } from "@/components/layout/theme-menu"

type AuthShellProps = {
  brandTitle: ReactNode
  heading: string
  description: string
  children: ReactNode
}

/**
 * Split-screen frame shared by the sign-in and sign-up pages.
 */
export function AuthShell({
  brandTitle,
  heading,
  description,
  children,
}: AuthShellProps) {
  return (
    <main className="min-h-dvh bg-peach p-3 sm:p-4 lg:p-5">
      <div className="mx-auto grid min-h-[calc(100dvh-1.5rem)] w-full max-w-[1180px] overflow-hidden rounded-2xl bg-card shadow-[0_24px_60px_rgba(74,20,0,0.18)] sm:min-h-[calc(100dvh-2rem)] lg:min-h-[calc(100dvh-2.5rem)] lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1fr)]">
        <section className="relative flex min-h-64 flex-col overflow-hidden bg-[linear-gradient(135deg,#7c1d14_0%,#a52a18_32%,#d04a17_66%,#f0991f_100%)] px-6 py-6 text-white sm:px-10 sm:py-8 lg:min-h-0 lg:px-12 lg:py-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_78%_18%,rgba(255,196,94,0.35),transparent_55%)]"
          />

          <div className="relative flex items-center justify-between gap-3">
            <Link
              href="/"
              aria-label="PizzaHub home"
              className="inline-flex items-center gap-2"
            >
              <PizzaMark className="size-8 lg:size-9" />
              <span className="text-xl font-extrabold tracking-tight sm:text-2xl">
                PizzaHub
              </span>
            </Link>

            <ThemeMenu className="border-white/50 bg-white text-neutral-500 shadow-sm hover:bg-white hover:text-neutral-900" />
          </div>

          <div className="relative mt-10 max-w-sm sm:mt-14 lg:mt-24">
            <h1 className="text-[2.1rem] leading-[1.08] font-extrabold tracking-tight sm:text-[2.5rem] lg:text-[2.75rem]">
              {brandTitle}
            </h1>
            <p className="mt-3 text-sm text-white/85 sm:text-base">
              Fresh pizza from local shops.
            </p>
          </div>

          <HeroPizza className="pointer-events-none absolute -bottom-24 -left-20 hidden w-[22rem] opacity-95 drop-shadow-2xl lg:block" />
        </section>

        <section className="flex items-start justify-center bg-card px-5 py-8 sm:px-8 lg:px-12 lg:py-12">
          <div className="w-full max-w-[430px]">
            <h2 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-[2rem]">
              {heading}
            </h2>
            <p className="mt-2 text-sm text-muted-foreground sm:text-base">
              {description}
            </p>

            {children}
          </div>
        </section>
      </div>
    </main>
  )
}
