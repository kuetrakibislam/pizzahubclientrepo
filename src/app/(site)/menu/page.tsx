import type { Metadata } from "next"

import { MenuBrowser } from "@/components/menu/menu-browser"
import { fetchMenuItems } from "@/lib/menu-server"
import {
  isMenuPrice,
  isMenuSort,
  normalizeCategory,
  type MenuFilters,
} from "@/lib/menu"

export const metadata: Metadata = {
  title: "Browse Menu | PizzaHub",
  description:
    "Browse pizzas, sides and desserts from local pizza shops on PizzaHub.",
}

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value
}

function parsePage(value: string | undefined) {
  const page = Number.parseInt(value ?? "1", 10)
  return Number.isFinite(page) && page > 0 ? page : 1
}

export default async function MenuPage({ searchParams }: PageProps<"/menu">) {
  const [params, menu] = await Promise.all([searchParams, fetchMenuItems()])

  const sortParam = firstValue(params.sort)
  const priceParam = firstValue(params.price)
  const initialFilters: MenuFilters = {
    search: firstValue(params.search) ?? "",
    category: normalizeCategory(firstValue(params.category)),
    location: firstValue(params.location) ?? "all",
    price: isMenuPrice(priceParam) ? priceParam : "all",
    sort: isMenuSort(sortParam) ? sortParam : "price-asc",
    page: parsePage(firstValue(params.page)),
    premium:
      firstValue(params.premium) === "1" ||
      firstValue(params.premium) === "true",
  }

  return (
    <MenuBrowser
      items={menu.items}
      error={menu.error}
      initialFilters={initialFilters}
    />
  )
}
