import Link from "next/link"
import { cn } from "cn"

import { Button } from "@/components/ui/button"

import { PizzaWedge } from "./pizza-art"

const deals = [
  {
    title: "Premium Pick",
    restaurant: "Roma Pizzeria",
    price: 12,
    href: "/menu?deal=premium-pick",
    variant: "premium",
    className: "bg-[linear-gradient(135deg,#f6a01f_0%,#e46208_100%)]",
  },
  {
    title: "Veggie Week",
    restaurant: "Napoli House",
    price: 14,
    href: "/menu?deal=veggie-week",
    variant: "veggie",
    className: "bg-[linear-gradient(135deg,#58b84e_0%,#2f8f3c_100%)]",
  },
  {
    title: "Meat Feast",
    restaurant: "Smokey Slice",
    price: 16,
    href: "/menu?deal=meat-feast",
    variant: "meat",
    className: "bg-[linear-gradient(135deg,#a3341f_0%,#6f1d12_100%)]",
  },
  {
    title: "Gourmet Night",
    restaurant: "Bella Forno",
    price: 19,
    href: "/menu?deal=gourmet-night",
    variant: "gourmet",
    className: "bg-[linear-gradient(135deg,#6a3b22_0%,#432616_100%)]",
  },
] as const

export function DealCards() {
  return (
    <section className="bg-cream pb-16">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 className="sr-only">Today&apos;s pizza deals</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {deals.map((deal) => (
            <article
              key={deal.href}
              className={cn(
                "relative min-h-36 overflow-hidden rounded-xl p-4 text-white shadow-lg",
                deal.className
              )}
            >
              <div className="relative z-10 max-w-[72%]">
                <h3 className="text-lg font-bold">{deal.title}</h3>
                <p className="mt-1 text-sm text-white/85">
                  {deal.restaurant} · from ${deal.price}
                </p>
                <Button
                  size="sm"
                  className="mt-3 h-8 rounded-full bg-white px-4 text-xs font-bold text-neutral-900 hover:bg-white/90"
                  nativeButton={false}
                  render={<Link href={deal.href} />}
                >
                  Order now
                </Button>
              </div>

              <PizzaWedge
                variant={deal.variant}
                className="absolute -right-7 -bottom-11 size-32 drop-shadow-md"
              />
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
