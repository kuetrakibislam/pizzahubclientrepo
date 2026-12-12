import type { ReactNode } from "react"
import Link from "next/link"
import {
  ArrowLeftIcon,
  CheckCircle2Icon,
  Clock3Icon,
  LeafIcon,
  MapPinIcon,
  SparklesIcon,
  StoreIcon,
  XCircleIcon,
} from "lucide-react"

import { Badge } from "@/components/ui/badge"

import {
  categoryLabel,
  formatPrice,
  type MenuItem,
} from "@/lib/menu"

import { MenuItemGallery } from "./menu-item-gallery"
import { MenuOrderForm } from "./menu-order-form"

type MenuItemDetailProps = {
  item: MenuItem
}

function MetaCell({
  icon,
  label,
  value,
}: {
  icon: ReactNode
  label: string
  value: string
}) {
  return (
    <div className="flex items-start gap-2.5 px-3.5 py-3">
      <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-peach text-brand">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-[0.7rem] font-semibold tracking-wide text-muted-foreground uppercase">
          {label}
        </p>
        <p className="mt-0.5 text-sm font-semibold break-words text-foreground">
          {value}
        </p>
      </div>
    </div>
  )
}

export function MenuItemDetail({ item }: MenuItemDetailProps) {
  return (
    <div className="bg-cream">
      <div className="mx-auto w-full max-w-7xl px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
        <nav aria-label="Breadcrumb" className="text-xs font-medium text-muted-foreground">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link href="/" className="transition-colors hover:text-brand">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link
                href="/menu"
                className="transition-colors hover:text-brand"
              >
                Browse Menu
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li
              aria-current="page"
              className="max-w-[14rem] truncate text-foreground sm:max-w-xs"
            >
              {item.name}
            </li>
          </ol>
        </nav>

        <Link
          href="/menu"
          className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-brand outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring/40"
        >
          <ArrowLeftIcon className="size-4" aria-hidden="true" />
          Back to menu
        </Link>

        <div className="mt-4 grid gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-8">
          <div className="lg:sticky lg:top-24 lg:self-start">
            <MenuItemGallery item={item} />
          </div>

          <div className="flex flex-col gap-5">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge className="rounded-full bg-brand px-3 py-1 text-[0.7rem] font-bold text-brand-foreground shadow-sm">
                  {categoryLabel(item.category)}
                </Badge>

                {item.premium ? (
                  <Badge className="gap-1 rounded-full bg-neutral-900 px-2.5 py-1 text-[0.7rem] font-bold text-white hover:bg-neutral-900">
                    <SparklesIcon aria-hidden="true" />
                    Premium
                  </Badge>
                ) : null}

                {item.vegetarian ? (
                  <Badge
                    variant="outline"
                    className="gap-1 rounded-full border-emerald-600/40 text-[0.7rem] font-semibold text-emerald-700 dark:text-emerald-400"
                  >
                    <LeafIcon aria-hidden="true" />
                    Vegetarian
                  </Badge>
                ) : null}

                <Badge
                  className={
                    item.available
                      ? "gap-1 rounded-full bg-emerald-600 px-2.5 py-1 text-[0.7rem] font-bold text-white hover:bg-emerald-600"
                      : "gap-1 rounded-full bg-muted px-2.5 py-1 text-[0.7rem] font-bold text-muted-foreground"
                  }
                >
                  {item.available ? (
                    <CheckCircle2Icon aria-hidden="true" />
                  ) : (
                    <XCircleIcon aria-hidden="true" />
                  )}
                  {item.available ? "Available" : "Sold out"}
                </Badge>
              </div>

              <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">
                {item.name}
              </h1>

              <div className="mt-2 flex flex-wrap items-baseline gap-2.5">
                <span className="text-3xl font-extrabold tracking-tight text-brand">
                  {formatPrice(item.price)}
                </span>
                {item.originalPrice ? (
                  <span className="text-base font-medium text-muted-foreground line-through">
                    {formatPrice(item.originalPrice)}
                  </span>
                ) : null}
              </div>

              <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
                {item.description ??
                  "Fresh from the kitchen, made to order with quality ingredients."}
              </p>

              {item.tags.length > 0 ? (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {item.tags.map((tag) => (
                    <Badge
                      key={tag}
                      variant="secondary"
                      className="rounded-full px-2.5 py-1 text-xs font-semibold"
                    >
                      {tag}
                    </Badge>
                  ))}
                </div>
              ) : null}
            </div>

            <div className="grid overflow-hidden rounded-xl bg-background ring-1 ring-foreground/10 sm:grid-cols-2">
              {item.prepTime ? (
                <MetaCell
                  icon={<Clock3Icon className="size-4" aria-hidden="true" />}
                  label="Prep time"
                  value={item.prepTime}
                />
              ) : null}

              {item.vendorName ? (
                <MetaCell
                  icon={<StoreIcon className="size-4" aria-hidden="true" />}
                  label="Sold by"
                  value={item.vendorName}
                />
              ) : null}

              {item.location ? (
                <MetaCell
                  icon={<MapPinIcon className="size-4" aria-hidden="true" />}
                  label="Location"
                  value={item.location}
                />
              ) : null}

              <MetaCell
                icon={
                  item.available ? (
                    <CheckCircle2Icon
                      className="size-4"
                      aria-hidden="true"
                    />
                  ) : (
                    <XCircleIcon className="size-4" aria-hidden="true" />
                  )
                }
                label="Availability"
                value={item.available ? "Available to order" : "Unavailable"}
              />
            </div>

            <MenuOrderForm item={item} />
          </div>
        </div>
      </div>
    </div>
  )
}
