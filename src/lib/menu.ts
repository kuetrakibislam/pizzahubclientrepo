export type MenuItemStatus = "approved" | "pending" | "rejected"

export type MenuItem = {
  id: string
  name: string
  category: string
  price: number
  originalPrice: number | null
  description: string | null
  imageUrl: string | null
  imageFileName: string | null
  images: string[]
  prepTime: string | null
  available: boolean
  status: MenuItemStatus
  vegetarian: boolean
  premium: boolean
  tags: string[]
  location: string | null
  vendorName: string | null
}

export type MenuSort = "price-asc" | "price-desc" | "name-asc" | "newest"

export type MenuPriceFilter = "all" | "under-10" | "10-20" | "20-30" | "over-30"

export type MenuFilters = {
  search: string
  category: string
  location: string
  price: MenuPriceFilter
  sort: MenuSort
  page: number
  premium: boolean
}

export const MENU_PAGE_SIZE = 12

export const CATEGORY_OPTIONS = [
  { value: "Classic", label: "Classic Pizzas" },
  { value: "Vegetarian", label: "Vegetarian Pizzas" },
  { value: "Meat Lovers", label: "Meat Lovers" },
  { value: "Gourmet", label: "Specialty / Gourmet" },
  { value: "Sides", label: "Sides & Appetizers" },
  { value: "Desserts", label: "Beverages & Desserts" },
] as const

export const SORT_OPTIONS: { value: MenuSort; label: string }[] = [
  { value: "price-asc", label: "Price: Low → High" },
  { value: "price-desc", label: "Price: High → Low" },
  { value: "name-asc", label: "Name: A → Z" },
  { value: "newest", label: "Newest" },
]

export const PRICE_OPTIONS: { value: MenuPriceFilter; label: string }[] = [
  { value: "all", label: "Any price" },
  { value: "under-10", label: "Under $10" },
  { value: "10-20", label: "$10 – $20" },
  { value: "20-30", label: "$20 – $30" },
  { value: "over-30", label: "Over $30" },
]

const CATEGORY_ALIASES: Record<string, string> = {
  classic: "Classic",
  "classic pizzas": "Classic",
  "classic-pizzas": "Classic",
  vegetarian: "Vegetarian",
  "vegetarian pizzas": "Vegetarian",
  "vegetarian-pizzas": "Vegetarian",
  "meat lovers": "Meat Lovers",
  "meat-lovers": "Meat Lovers",
  gourmet: "Gourmet",
  specialty: "Gourmet",
  "specialty / gourmet": "Gourmet",
  "specialty-gourmet": "Gourmet",
  "specialty / gourmet pizzas": "Gourmet",
  sides: "Sides",
  "sides & appetizers": "Sides",
  "sides-appetizers": "Sides",
  desserts: "Desserts",
  "beverages & desserts": "Desserts",
  "beverages-desserts": "Desserts",
}

export function normalizeCategory(value: string | null | undefined) {
  if (!value) return "all"
  const normalized = value.trim().toLowerCase()
  if (normalized === "all" || normalized === "all categories") return "all"
  return CATEGORY_ALIASES[normalized] ?? value.trim()
}

export function isMenuSort(value: string | null | undefined): value is MenuSort {
  return SORT_OPTIONS.some((option) => option.value === value)
}

export function isMenuPrice(
  value: string | null | undefined
): value is MenuPriceFilter {
  return PRICE_OPTIONS.some((option) => option.value === value)
}

/** Applies the price-range chip to a menu item price. */
export function matchesPrice(price: number, filter: MenuPriceFilter) {
  switch (filter) {
    case "under-10":
      return price < 10
    case "10-20":
      return price >= 10 && price < 20
    case "20-30":
      return price >= 20 && price < 30
    case "over-30":
      return price >= 30
    case "all":
    default:
      return true
  }
}

export function categoryLabel(value: string) {
  const match = CATEGORY_OPTIONS.find(
    (option) => option.value.toLowerCase() === value.toLowerCase()
  )
  return match?.label ?? value
}

export function formatPrice(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(Number.isFinite(value) ? value : 0)
}

export function discountPercent(item: Pick<MenuItem, "price" | "originalPrice">) {
  if (!item.originalPrice || item.originalPrice <= item.price) return null
  return Math.round(((item.originalPrice - item.price) / item.originalPrice) * 100)
}

