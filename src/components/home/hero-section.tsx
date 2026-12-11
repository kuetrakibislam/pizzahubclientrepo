import Link from "next/link"
import { ArrowRightIcon, StarIcon } from "lucide-react"

import { Button } from "@/components/ui/button"

import { HeroPizza } from "./pizza-art"

export function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-[linear-gradient(105deg,#5c1712_0%,#8e2517_30%,#c2471a_62%,#e8861e_100%)] text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_82%_12%,rgba(255,190,94,0.3),transparent_55%)]"
      />

      <div className="relative mx-auto w-full max-w-7xl px-4 pt-10 pb-6 sm:px-6 sm:pt-14 lg:px-8 lg:pt-16 lg:pb-6">
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-6">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-semibold ring-1 ring-white/15 backdrop-blur-sm sm:text-sm">
              <StarIcon className="size-4 fill-amber-300 text-amber-300" />
              Rated #1 local pizza marketplace
            </span>

            <h1 className="mt-6 text-[2rem] leading-[1.06] font-extrabold tracking-tight sm:text-5xl xl:text-6xl">
              <span className="block">Hot &amp; Fresh Pizza</span>
              <span className="block">
                <span className="text-amber-200">Delivered</span> to Your
              </span>
              <span className="block">Door</span>
            </h1>

            <p className="mt-5 max-w-md text-base leading-relaxed text-white/85 sm:text-lg">
              Discover local pizza shops, browse hundreds of menu items and
              order in minutes — fresh from the oven on your chosen date.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button
                size="lg"
                className="h-11 w-full rounded-lg bg-[#f39a22] px-5 text-sm font-bold text-white shadow-sm hover:bg-[#e58c14] sm:w-auto sm:text-base"
                nativeButton={false}
                render={<Link href="/menu" />}
              >
                Explore Pizza Menu
                <ArrowRightIcon />
              </Button>

              <Button
                variant="outline"
                size="lg"
                className="h-11 w-full rounded-lg border-2 border-white/85 bg-transparent px-5 text-sm font-bold text-white hover:bg-white/10 hover:text-white sm:w-auto sm:text-base dark:border-white/85 dark:bg-transparent dark:hover:bg-white/10"
                nativeButton={false}
                render={<Link href="/vendors" />}
              >
                Become a Vendor
              </Button>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[330px] sm:max-w-[400px] lg:max-w-[480px] lg:justify-self-end">
            <HeroPizza className="drop-shadow-[0_32px_44px_rgba(74,20,0,0.32)]" />

            <div className="absolute top-4 -left-2 flex items-center gap-2 rounded-2xl bg-white px-3 py-2 text-neutral-900 shadow-xl sm:top-6 sm:-left-4 lg:top-8 lg:-left-8">
              <span aria-hidden="true" className="text-xl leading-none">
                🍕
              </span>
              <div>
                <p className="text-xs font-bold sm:text-sm">Fast delivery</p>
                <p className="text-[0.65rem] text-neutral-500 sm:text-xs">
                  On your chosen date
                </p>
              </div>
            </div>

            <div className="absolute bottom-0 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-white px-3.5 py-2 whitespace-nowrap text-neutral-900 shadow-xl sm:gap-2 sm:px-4">
              <StarIcon className="size-4 fill-amber-400 text-amber-400" />
              <span className="text-xs font-bold sm:text-sm">4.9</span>
              <span className="text-xs text-neutral-500 sm:text-sm">
                · 2,300+ happy customers
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
