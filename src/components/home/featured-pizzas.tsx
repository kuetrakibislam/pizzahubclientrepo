import Link from "next/link"
import { ArrowRightIcon, TriangleAlertIcon } from "lucide-react"

import { MenuItemCard } from "@/components/menu/menu-item-card"
import { PizzaMark } from "@/components/layout/pizza-mark"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { fetchFeaturedMenuItems } from "@/lib/menu-server"

function BrowseFullMenuButton({ className }: { className?: string }) {
  return (
    <Button
      nativeButton={false}
      render={<Link href="/menu" />}
      className={
        className ??
        "h-11 rounded-full bg-brand px-6 text-sm font-bold text-brand-foreground shadow-sm hover:bg-brand/90"
      }
    >
      Browse Full Menu
      <ArrowRightIcon data-icon="inline-end" aria-hidden="true" />
    </Button>
  )
}

export function FeaturedPizzasSkeleton() {
  return (
    <section className="bg-peach pt-12 pb-16 sm:pt-16 sm:pb-20" aria-busy="true">
      <span className="sr-only">Loading featured pizzas…</span>
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="flex flex-col items-center">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="mt-3 h-9 w-64 max-w-full" />
            <Skeleton className="mt-2 h-4 w-80 max-w-full" />
          </div>
          <Skeleton className="h-11 w-48 rounded-full" />
        </div>
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 sm:gap-5">
          {[0, 1, 2, 3].map((index) => (
            <div key={index} className="overflow-hidden rounded-xl">
              <Skeleton className="aspect-[4/3] w-full rounded-none" />
              <div className="space-y-2.5 bg-background p-4">
                <Skeleton className="h-5 w-16 rounded-full" />
                <Skeleton className="h-6 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-10 w-full rounded-lg" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export async function FeaturedPizzas() {
  const { items, error } = await fetchFeaturedMenuItems()

  return (
    <section className="bg-peach pt-12 pb-16 sm:pt-16 sm:pb-20">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center gap-5 text-center">
          <div className="min-w-0">
            <p className="text-[0.7rem] font-bold tracking-[0.2em] text-brand uppercase">
              Our menu
            </p>
            <h2 className="mt-1.5 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
              Featured Pizzas
            </h2>
            <p className="mx-auto mt-1.5 max-w-xl text-sm text-muted-foreground sm:text-base">
              Fresh picks from local kitchens — every dish here has been
              reviewed and approved by our team.
            </p>
          </div>
          <BrowseFullMenuButton className="h-11 w-full shrink-0 rounded-full bg-brand px-6 text-sm font-bold text-brand-foreground shadow-sm hover:bg-brand/90 sm:w-auto" />
        </div>

        {error ? (
          <div className="mt-8 flex flex-col items-center gap-3 rounded-xl border border-dashed border-brand/25 bg-background/60 px-4 py-12 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <TriangleAlertIcon className="size-5" aria-hidden="true" />
            </span>
            <p className="max-w-md text-sm text-muted-foreground">{error}</p>
            <BrowseFullMenuButton />
          </div>
        ) : items.length === 0 ? (
          <div className="mt-8 flex flex-col items-center gap-3 rounded-xl border border-dashed border-brand/25 bg-background/60 px-4 py-12 text-center">
            <PizzaMark className="size-12 opacity-70" />
            <p className="max-w-md text-sm text-muted-foreground">
              No featured pizzas yet — our kitchens are firing up the ovens.
              Browse the full menu in the meantime.
            </p>
            <BrowseFullMenuButton />
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
            {items.map((item) => (
              <MenuItemCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
