"use client"

import { useState } from "react"
import Link from "next/link"
import {
  ArrowUpDownIcon,
  BeefIcon,
  CircleDollarSignIcon,
  CroissantIcon,
  IceCreamConeIcon,
  LeafIcon,
  MapPinIcon,
  PizzaIcon,
  RefreshCwIcon,
  SearchIcon,
  SparklesIcon,
  TagIcon,
  XIcon,
} from "lucide-react"
import { cn } from "cn"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination"

import {
  CATEGORY_OPTIONS,
  MENU_PAGE_SIZE,
  PRICE_OPTIONS,
  SORT_OPTIONS,
  discountPercent,
  matchesPrice,
  type MenuFilters,
  type MenuItem,
  type MenuPriceFilter,
  type MenuSort,
} from "@/lib/menu"

import { MenuItemCard } from "./menu-item-card"

const categoryIcons = {
  Classic: PizzaIcon,
  Vegetarian: LeafIcon,
  "Meat Lovers": BeefIcon,
  Gourmet: SparklesIcon,
  Sides: CroissantIcon,
  Desserts: IceCreamConeIcon,
} as const

const categorySelectItems = [
  { value: "all", label: "All categories" },
  ...CATEGORY_OPTIONS.map((option) => ({
    value: option.value,
    label: option.label,
  })),
]

const sortSelectItems = SORT_OPTIONS.map((option) => ({
  value: option.value,
  label: option.label,
}))

const priceSelectItems = PRICE_OPTIONS.map((option) => ({
  value: option.value,
  label: option.label,
}))

function buildUrl(filters: MenuFilters) {
  const params = new URLSearchParams()
  if (filters.search.trim()) params.set("search", filters.search.trim())
  if (filters.category !== "all") params.set("category", filters.category)
  if (filters.location !== "all") params.set("location", filters.location)
  if (filters.price !== "all") params.set("price", filters.price)
  if (filters.sort !== "price-asc") params.set("sort", filters.sort)
  if (filters.page > 1) params.set("page", String(filters.page))
  if (filters.premium) params.set("premium", "1")
  const query = params.toString()
  return query ? `/menu?${query}` : "/menu"
}

function sortItems(items: MenuItem[], sort: MenuSort) {
  const sorted = [...items]
  switch (sort) {
    case "price-desc":
      return sorted.sort((a, b) => b.price - a.price)
    case "name-asc":
      return sorted.sort((a, b) => a.name.localeCompare(b.name))
    case "newest":
      return sorted.reverse()
    case "price-asc":
    default:
      return sorted.sort((a, b) => a.price - b.price)
  }
}

function matchesSearch(item: MenuItem, query: string) {
  const needle = query.trim().toLowerCase()
  if (!needle) return true
  return [item.name, item.description ?? "", item.category, ...item.tags]
    .join(" ")
    .toLowerCase()
    .includes(needle)
}

type MenuBrowserProps = {
  items: MenuItem[]
  error: string | null
  initialFilters: MenuFilters
}

export function MenuBrowser({ items, error, initialFilters }: MenuBrowserProps) {
  const [filters, setFilters] = useState<MenuFilters>(initialFilters)

  const locations = Array.from(
    new Set(items.map((item) => item.location).filter((value): value is string => Boolean(value)))
  ).sort((a, b) => a.localeCompare(b))

  const locationSelectItems = [
    { value: "all", label: "All locations" },
    ...locations.map((location) => ({ value: location, label: location })),
  ]

  function updateFilters(partial: Partial<MenuFilters>) {
    const next: MenuFilters = {
      ...filters,
      ...partial,
      page: partial.page ?? 1,
    }
    setFilters(next)
    window.history.replaceState(null, "", buildUrl(next))
  }

  function clearFilters() {
    updateFilters({
      search: "",
      category: "all",
      location: "all",
      price: "all",
      sort: "price-asc",
      page: 1,
      premium: false,
    })
  }

  function goToPage(page: number) {
    updateFilters({ page })
    document.getElementById("menu-results")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    })
  }

  const filtered = items.filter((item) => {
    if (!matchesSearch(item, filters.search)) return false
    if (filters.category !== "all" && item.category !== filters.category) {
      return false
    }
    if (filters.location !== "all" && item.location !== filters.location) {
      return false
    }
    if (!matchesPrice(item.price, filters.price)) return false
    if (filters.premium && discountPercent(item) === null) return false
    return true
  })

  const sorted = sortItems(filtered, filters.sort)
  const total = sorted.length
  const totalPages = Math.max(1, Math.ceil(total / MENU_PAGE_SIZE))
  const currentPage = Math.min(filters.page, totalPages)
  const visibleItems = sorted.slice(
    (currentPage - 1) * MENU_PAGE_SIZE,
    currentPage * MENU_PAGE_SIZE
  )
  const rangeStart = total === 0 ? 0 : (currentPage - 1) * MENU_PAGE_SIZE + 1
  const rangeEnd = Math.min(currentPage * MENU_PAGE_SIZE, total)
  const hasActiveFilters =
    Boolean(filters.search.trim()) ||
    filters.category !== "all" ||
    filters.location !== "all" ||
    filters.price !== "all" ||
    filters.sort !== "price-asc" ||
    filters.premium ||
    filters.page > 1
  const sortedLabel =
    SORT_OPTIONS.find((option) => option.value === filters.sort)?.label ??
    SORT_OPTIONS[0].label

  return (
    <div className="bg-cream">
      <section className="relative overflow-hidden bg-[linear-gradient(105deg,#5c1712_0%,#8e2517_30%,#c2471a_62%,#e8861e_100%)] text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_84%_4%,rgba(255,190,94,0.32),transparent_55%)]"
        />

        <div className="relative mx-auto w-full max-w-7xl px-4 pt-5 pb-8 sm:px-6 sm:pt-7 lg:px-8">
          <nav aria-label="Breadcrumb" className="text-xs font-medium text-white/70">
            <ol className="flex items-center gap-1.5">
              <li>
                <Link href="/" className="transition-colors hover:text-white">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-white">
                Browse Menu
              </li>
            </ol>
          </nav>

          <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-[2.75rem]">
            Browse Menu
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/85 sm:text-base">
            Discover approved pizzas, sides and desserts from local pizza
            shops.
          </p>

          <div className="mt-5 rounded-2xl bg-white p-2 text-foreground shadow-[0_22px_50px_-24px_rgba(43,24,16,0.65)] ring-1 ring-black/5 sm:p-2.5">
            <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-[minmax(0,1.4fr)_repeat(4,minmax(0,1fr))]">
              <div className="relative flex h-11 items-center gap-2.5 rounded-lg border border-input bg-background px-3 focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/30">
                <SearchIcon
                  className="size-4 shrink-0 text-muted-foreground"
                  aria-hidden="true"
                />
                <label htmlFor="menu-search" className="sr-only">
                  Search menu items
                </label>
                <Input
                  id="menu-search"
                  type="search"
                  value={filters.search}
                  onChange={(event) =>
                    updateFilters({ search: event.target.value })
                  }
                  placeholder="Search by item name…"
                  className="h-full border-0 bg-transparent px-0 shadow-none focus-visible:ring-0 dark:bg-transparent [&::-webkit-search-cancel-button]:hidden"
                />
                {filters.search ? (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => updateFilters({ search: "" })}
                    className="rounded-full p-0.5 text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <XIcon className="size-3.5" aria-hidden="true" />
                  </button>
                ) : null}
              </div>

              <div className="flex h-11 items-center gap-2 rounded-lg border border-input bg-background pr-1 pl-3">
                <PizzaIcon
                  className="size-4 shrink-0 text-brand"
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1">
                  <label htmlFor="menu-category" className="sr-only">
                    Filter by category
                  </label>
                  <Select
                    items={categorySelectItems}
                    value={filters.category}
                    onValueChange={(value) =>
                      updateFilters({ category: String(value ?? "all") })
                    }
                  >
                    <SelectTrigger
                      id="menu-category"
                      className="h-9 w-full border-0 bg-transparent px-0 text-sm font-semibold shadow-none focus-visible:ring-0 dark:bg-transparent"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent align="start">
                      {categorySelectItems.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex h-11 items-center gap-2 rounded-lg border border-input bg-background pr-1 pl-3">
                <MapPinIcon
                  className="size-4 shrink-0 text-brand"
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1">
                  <label htmlFor="menu-location" className="sr-only">
                    Filter by location
                  </label>
                  <Select
                    items={locationSelectItems}
                    value={filters.location}
                    onValueChange={(value) =>
                      updateFilters({ location: String(value ?? "all") })
                    }
                  >
                    <SelectTrigger
                      id="menu-location"
                      className="h-9 w-full border-0 bg-transparent px-0 text-sm font-semibold shadow-none focus-visible:ring-0 dark:bg-transparent"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent align="start">
                      {locationSelectItems.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex h-11 items-center gap-2 rounded-lg border border-input bg-background pr-1 pl-3">
                <CircleDollarSignIcon
                  className="size-4 shrink-0 text-brand"
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1">
                  <label htmlFor="menu-price" className="sr-only">
                    Filter by price
                  </label>
                  <Select
                    items={priceSelectItems}
                    value={filters.price}
                    onValueChange={(value) =>
                      updateFilters({
                        price: (value as MenuPriceFilter | null) ?? "all",
                      })
                    }
                  >
                    <SelectTrigger
                      id="menu-price"
                      className="h-9 w-full border-0 bg-transparent px-0 text-sm font-semibold shadow-none focus-visible:ring-0 dark:bg-transparent"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent align="start">
                      {priceSelectItems.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex h-11 items-center gap-2 rounded-lg border border-input bg-background pr-1 pl-3">
                <ArrowUpDownIcon
                  className="size-4 shrink-0 text-brand"
                  aria-hidden="true"
                />
                <div className="min-w-0 flex-1">
                  <label htmlFor="menu-sort" className="sr-only">
                    Sort menu items
                  </label>
                  <Select
                    items={sortSelectItems}
                    value={filters.sort}
                    onValueChange={(value) =>
                      updateFilters({
                        sort: (value as MenuSort | null) ?? "price-asc",
                      })
                    }
                  >
                    <SelectTrigger
                      id="menu-sort"
                      className="h-9 w-full border-0 bg-transparent px-0 text-sm font-semibold shadow-none focus-visible:ring-0 dark:bg-transparent"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent align="end">
                      {sortSelectItems.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            aria-pressed={filters.category === "all" && !filters.premium}
            onClick={() =>
              updateFilters({ category: "all", premium: false })
            }
            className={cn(
              "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-4 text-xs font-semibold transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/40",
              filters.category === "all" && !filters.premium
                ? "border-transparent bg-brand text-brand-foreground shadow-sm"
                : "border-border bg-background text-foreground/80 hover:border-brand/40 hover:text-brand"
            )}
          >
            <PizzaIcon className="size-3.5" aria-hidden="true" />
            All
          </button>

          {CATEGORY_OPTIONS.map((option) => {
            const Icon = categoryIcons[option.value]
            const isActive =
              filters.category === option.value && !filters.premium

            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={isActive}
                onClick={() =>
                  updateFilters({
                    category: isActive ? "all" : option.value,
                    premium: false,
                  })
                }
                className={cn(
                  "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-4 text-xs font-semibold transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/40",
                  isActive
                    ? "border-transparent bg-brand text-brand-foreground shadow-sm"
                    : "border-border bg-background text-foreground/80 hover:border-brand/40 hover:text-brand"
                )}
              >
                <Icon className="size-3.5" aria-hidden="true" />
                {option.label}
              </button>
            )
          })}

          <button
            type="button"
            aria-pressed={filters.premium}
            onClick={() =>
              updateFilters({
                premium: !filters.premium,
                category: "all",
              })
            }
            className={cn(
              "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-4 text-xs font-semibold transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/40",
              filters.premium
                ? "border-transparent bg-neutral-900 text-white shadow-sm"
                : "border-neutral-900/20 bg-neutral-900 text-white/95 hover:bg-neutral-800"
            )}
          >
            <TagIcon className="size-3.5" aria-hidden="true" />
            Premium Deals
          </button>
        </div>

        <div
          id="menu-results"
          className="mt-6 flex flex-col gap-2 scroll-mt-24 sm:mt-7 sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="text-sm font-medium text-foreground/75">
            {error
              ? "Menu unavailable"
              : total === 0
                ? "Showing 0 items"
                : `Showing ${rangeStart}–${rangeEnd} of ${total} ${
                    total === 1 ? "item" : "items"
                  }`}
          </p>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
            <span className="text-foreground/70">
              Sorted by:{" "}
              <span className="font-semibold text-foreground">{sortedLabel}</span>
            </span>
            {hasActiveFilters ? (
              <>
                <span aria-hidden="true" className="text-muted-foreground">
                  ·
                </span>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="font-semibold text-brand underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Clear filters
                </button>
              </>
            ) : null}
          </div>
        </div>

        {error ? (
          <Empty className="mt-6 min-h-80 border border-dashed border-brand/25 bg-background">
            <EmptyHeader>
              <EmptyMedia variant="icon" className="size-14 bg-brand/10 text-brand">
                <RefreshCwIcon className="size-7" aria-hidden="true" />
              </EmptyMedia>
              <EmptyTitle className="text-xl font-extrabold">
                We couldn&apos;t load the menu
              </EmptyTitle>
              <EmptyDescription className="max-w-md">
                {error}
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button
                onClick={() => window.location.reload()}
                className="h-10 rounded-lg bg-brand px-5 text-sm font-bold text-brand-foreground hover:bg-brand/90"
              >
                <RefreshCwIcon aria-hidden="true" />
                Try again
              </Button>
            </EmptyContent>
          </Empty>
        ) : total === 0 ? (
          <Empty className="mt-6 min-h-80 border border-dashed border-brand/25 bg-background">
            <EmptyHeader>
              <EmptyMedia variant="default">
                <span className="flex size-14 items-center justify-center rounded-full bg-peach text-brand">
                  <PizzaIcon className="size-8" aria-hidden="true" />
                </span>
              </EmptyMedia>
              <EmptyTitle className="text-xl font-extrabold">
                No items found
              </EmptyTitle>
              <EmptyDescription className="max-w-md">
                Try a different name, category or location, or clear the
                filters to see every dish.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button
                onClick={clearFilters}
                className="h-10 rounded-lg bg-brand px-5 text-sm font-bold text-brand-foreground hover:bg-brand/90"
              >
                Clear all filters
              </Button>
            </EmptyContent>
          </Empty>
        ) : (
          <>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {visibleItems.map((item) => (
                <MenuItemCard key={item.id} item={item} />
              ))}
            </div>

            {totalPages > 1 ? (
              <Pagination className="mt-8">
                <PaginationContent className="gap-1">
                  <PaginationItem>
                    <PaginationPrevious
                      href={buildUrl({
                        ...filters,
                        page: Math.max(1, currentPage - 1),
                      })}
                      aria-disabled={currentPage === 1}
                      tabIndex={currentPage === 1 ? -1 : undefined}
                      className={cn(
                        "h-9 rounded-lg border border-border bg-background px-3",
                        currentPage === 1 && "pointer-events-none opacity-50"
                      )}
                      onClick={(event) => {
                        event.preventDefault()
                        if (currentPage > 1) goToPage(currentPage - 1)
                      }}
                    />
                  </PaginationItem>

                  {Array.from({ length: totalPages }, (_, index) => index + 1).map(
                    (page) => (
                      <PaginationItem key={page}>
                        <PaginationLink
                          href={buildUrl({ ...filters, page })}
                          isActive={page === currentPage}
                          onClick={(event) => {
                            event.preventDefault()
                            goToPage(page)
                          }}
                          className={cn(
                            "h-9 w-9 rounded-lg",
                            page === currentPage &&
                              "border-brand bg-brand text-brand-foreground hover:bg-brand/90 hover:text-brand-foreground"
                          )}
                        >
                          {page}
                        </PaginationLink>
                      </PaginationItem>
                    )
                  )}

                  <PaginationItem>
                    <PaginationNext
                      href={buildUrl({
                        ...filters,
                        page: Math.min(totalPages, currentPage + 1),
                      })}
                      aria-disabled={currentPage === totalPages}
                      tabIndex={currentPage === totalPages ? -1 : undefined}
                      className={cn(
                        "h-9 rounded-lg border border-border bg-background px-3",
                        currentPage === totalPages &&
                          "pointer-events-none opacity-50"
                      )}
                      onClick={(event) => {
                        event.preventDefault()
                        if (currentPage < totalPages) goToPage(currentPage + 1)
                      }}
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            ) : null}
          </>
        )}

        <p className="sr-only" aria-live="polite">
          {error
            ? error
            : `${total} ${total === 1 ? "item" : "items"} found. Showing page ${currentPage} of ${totalPages}.`}
        </p>
      </div>
    </div>
  )
}
