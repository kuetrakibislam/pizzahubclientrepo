import Link from "next/link"
import {
  BeefIcon,
  CakeSliceIcon,
  ChefHatIcon,
  CroissantIcon,
  CupSodaIcon,
  LeafIcon,
  PizzaIcon,
} from "lucide-react"

import { Card, CardContent } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { fetchMenuCategories } from "@/lib/menu-server"

function categoryIcon(category: string) {
  const normalized = category.trim().toLowerCase()

  if (normalized.includes("veg")) return LeafIcon
  if (normalized.includes("meat") || normalized.includes("bbq")) return BeefIcon
  if (normalized.includes("gourmet") || normalized.includes("specialty")) {
    return ChefHatIcon
  }
  if (normalized.includes("dessert") || normalized.includes("sweet")) {
    return CakeSliceIcon
  }
  if (normalized.includes("drink") || normalized.includes("beverage")) {
    return CupSodaIcon
  }
  if (normalized.includes("side") || normalized.includes("appetiz")) {
    return CroissantIcon
  }

  return PizzaIcon
}

export function MenuCategoriesSkeleton() {
  return (
    <section className="bg-cream pt-12 pb-14 sm:pt-16 sm:pb-16" aria-busy="true">
      <span className="sr-only">Loading menu categories…</span>
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center">
          <Skeleton className="h-3 w-36" />
          <Skeleton className="mt-3 h-9 w-72 max-w-full" />
          <Skeleton className="mt-2 h-4 w-96 max-w-full" />
        </div>
        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6">
          {[0, 1, 2, 3, 4, 5].map((index) => (
            <Skeleton key={index} className="h-32 w-full rounded-xl" />
          ))}
        </div>
      </div>
    </section>
  )
}

export async function MenuCategories() {
  const { categories, error } = await fetchMenuCategories()

  if (error || categories.length === 0) {
    return null
  }

  return (
    <section className="bg-cream pt-12 pb-14 sm:pt-16 sm:pb-16">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-[0.7rem] font-bold tracking-[0.2em] text-brand uppercase">
            Browse by category
          </p>
          <h2 className="mt-1.5 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            Explore Our Categories
          </h2>
          <p className="mx-auto mt-1.5 max-w-xl text-sm text-muted-foreground sm:text-base">
            From classic pizzas to sides and desserts — pick a craving and
            we&apos;ll take you straight to the menu.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6">
          {categories.map(({ category, count }) => {
            const Icon = categoryIcon(category)

            return (
              <Link
                key={category}
                href={`/menu?category=${encodeURIComponent(category)}`}
                className="group block h-full rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                aria-label={`Browse ${category}`}
              >
                <Card className="h-full gap-0 border-0 py-0 shadow-sm ring-1 ring-foreground/10 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:shadow-lg group-hover:shadow-foreground/10">
                  <CardContent className="flex flex-col items-center gap-2 px-3 py-5 text-center">
                    <span className="flex size-12 items-center justify-center rounded-full bg-peach text-brand transition-colors duration-200 group-hover:bg-brand group-hover:text-brand-foreground">
                      <Icon className="size-6" aria-hidden="true" />
                    </span>
                    <span className="text-sm leading-tight font-bold text-foreground">
                      {category}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {count} {count === 1 ? "item" : "items"}
                    </span>
                  </CardContent>
                </Card>
              </Link>
            )
          })}
        </div>
      </div>
    </section>
  )
}
