import Link from "next/link"
import {
  ArrowRightIcon,
  ClockIcon,
  SparklesIcon,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardTitle } from "@/components/ui/card"

import {
  categoryLabel,
  discountPercent,
  formatPrice,
  type MenuItem,
} from "@/lib/menu"

import { MenuItemArt } from "./menu-item-art"

type MenuItemCardProps = {
  item: MenuItem
}

export function MenuItemCard({ item }: MenuItemCardProps) {
  const discount = discountPercent(item)

  return (
    <Card className="group/card h-full gap-0 border-0 py-0 shadow-sm ring-1 ring-foreground/10 transition-shadow duration-200 hover:shadow-xl hover:shadow-foreground/10">
      <div className="relative aspect-[4/3] overflow-hidden bg-peach">
        <MenuItemArt
          name={item.name}
          category={item.category}
          imageUrl={item.imageUrl}
          className="transition-transform duration-500 group-hover/card:scale-[1.03]"
        />

        <Badge className="absolute top-3 left-3 rounded-full bg-brand px-2.5 py-1 text-[0.68rem] font-bold text-brand-foreground shadow-sm">
          {categoryLabel(item.category)}
        </Badge>

        {discount !== null ? (
          <Badge className="absolute top-3 right-3 rounded-full bg-neutral-900/90 px-2.5 py-1 text-[0.68rem] font-bold text-white shadow-sm">
            −{discount}%
          </Badge>
        ) : null}

        {item.premium ? (
          <Badge className="absolute right-3 bottom-3 gap-1 rounded-full bg-neutral-900/90 px-2.5 py-1 text-[0.68rem] font-bold text-white shadow-sm">
            <SparklesIcon aria-hidden="true" />
            Premium
          </Badge>
        ) : null}
      </div>

      <CardContent className="flex flex-1 flex-col gap-2.5 px-4 pt-4 pb-4">
        {item.prepTime ? (
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-border/80 px-2.5 py-1 text-[0.7rem] font-medium text-muted-foreground">
            <ClockIcon className="size-3" aria-hidden="true" />
            {item.prepTime}
          </span>
        ) : null}

        <CardTitle className="line-clamp-2 text-lg leading-snug font-extrabold tracking-tight">
          {item.name}
        </CardTitle>

        <p className="line-clamp-3 min-h-10 text-sm leading-relaxed text-muted-foreground">
          {item.description ?? "Fresh from the kitchen, made to order."}
        </p>

        {item.tags.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {item.tags.slice(0, 3).map((tag) => (
              <Badge
                key={tag}
                variant="secondary"
                className="rounded-full px-2.5 py-1 text-[0.68rem] font-semibold text-foreground/75"
              >
                {tag}
              </Badge>
            ))}
            {item.tags.length > 3 ? (
              <Badge
                variant="secondary"
                className="rounded-full px-2.5 py-1 text-[0.68rem] font-semibold text-muted-foreground"
              >
                +{item.tags.length - 3}
              </Badge>
            ) : null}
          </div>
        ) : null}

        <div className="mt-auto flex items-end justify-between gap-2 border-t border-border/70 pt-3">
          <p className="flex flex-wrap items-baseline gap-1.5">
            <span className="text-xl font-extrabold tracking-tight text-brand">
              {formatPrice(item.price)}
            </span>
            {item.originalPrice ? (
              <span className="text-xs font-medium text-muted-foreground line-through">
                {formatPrice(item.originalPrice)}
              </span>
            ) : null}
          </p>
          <Badge
            className={
              item.available
                ? "rounded-full bg-emerald-600 px-2.5 py-1 text-[0.68rem] font-bold text-white hover:bg-emerald-600"
                : "rounded-full bg-muted px-2.5 py-1 text-[0.68rem] font-bold text-muted-foreground"
            }
          >
            {item.available ? "Available" : "Sold out"}
          </Badge>
        </div>

        <Button
          nativeButton={false}
          render={<Link href={`/menu/${item.id}`} />}
          className="mt-1 h-10 w-full rounded-lg bg-brand text-sm font-bold text-brand-foreground shadow-sm hover:bg-brand/90"
        >
          View Details
          <ArrowRightIcon data-icon="inline-end" aria-hidden="true" />
        </Button>
      </CardContent>
    </Card>
  )
}
