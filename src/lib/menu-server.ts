import type { MenuItem } from "@/lib/menu"

export type MenuFetchResult = {
  items: MenuItem[]
  error: string | null
}

type RawMenuItem = Record<string, unknown>

function asString(value: unknown) {
  return typeof value === "string" ? value.trim() : ""
}

function asNumber(value: unknown) {
  if (typeof value === "number") return value
  if (typeof value === "string") {
    const parsed = Number.parseFloat(value)
    return Number.isFinite(parsed) ? parsed : null
  }
  return null
}

function normalizeMenuItem(raw: RawMenuItem, index: number): MenuItem {
  const price = asNumber(raw.price) ?? 0
  const original = asNumber(raw.originalPrice)
  const tags = Array.isArray(raw.tags)
    ? raw.tags.filter((tag): tag is string => typeof tag === "string")
    : []
  const id = asString(raw._id) || asString(raw.id) || `menu-item-${index}`
  const gallery = Array.isArray(raw.images)
    ? raw.images
        .map((image) => asString(image))
        .filter((image): image is string => Boolean(image))
    : []
  const firstImage = asString(raw.imageUrl) || gallery[0] || ""
  const images = Array.from(
    new Set([firstImage, ...gallery].filter(Boolean))
  )

  return {
    id,
    name: asString(raw.name) || asString(raw.itemName) || "Untitled menu item",
    category: asString(raw.category) || "Menu",
    price,
    originalPrice: original !== null && original > price ? original : null,
    description: asString(raw.description) || null,
    imageUrl: firstImage || null,
    images,
    prepTime: asString(raw.prepTime) || null,
    available: raw.available !== false,
    vegetarian: raw.vegetarian === true,
    premium:
      raw.premium === true ||
      raw.isPremium === true ||
      raw.subscriptionPlan === "premium" ||
      raw.vendorPlan === "premium",
    tags,
    location: asString(raw.location) || null,
    vendorName:
      asString(raw.vendorName) ||
      asString(raw.businessName) ||
      asString(raw.restaurant) ||
      null,
  }
}

function serverBaseUrl() {
  return process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:5000"
}

export async function fetchMenuItems(): Promise<MenuFetchResult> {
  const baseUrl = serverBaseUrl()

  try {
    const response = await fetch(`${baseUrl}/menuitems`, {
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    })

    if (!response.ok) {
      return {
        items: [],
        error: `The menu service responded with status ${response.status}.`,
      }
    }

    const data: unknown = await response.json()

    if (!Array.isArray(data)) {
      return {
        items: [],
        error: "The menu service returned an unexpected response.",
      }
    }

    return {
      items: data
        .filter(
          (item): item is RawMenuItem =>
            Boolean(item) && typeof item === "object"
        )
        .map(normalizeMenuItem),
      error: null,
    }
  } catch {
    return {
      items: [],
      error:
        "We couldn't reach the menu service. Please check the connection and try again.",
    }
  }
}

export type MenuItemFetchResult = {
  item: MenuItem | null
  error: string | null
  notFound: boolean
}

const OBJECT_ID_PATTERN = /^[a-f\d]{24}$/i

export async function fetchMenuItem(
  id: string
): Promise<MenuItemFetchResult> {
  if (!OBJECT_ID_PATTERN.test(id)) {
    return { item: null, error: null, notFound: true }
  }

  try {
    const response = await fetch(`${serverBaseUrl()}/menuitems/${id}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    })

    if (response.status === 404) {
      return { item: null, error: null, notFound: true }
    }

    if (!response.ok) {
      return {
        item: null,
        error: `The menu service responded with status ${response.status}.`,
        notFound: false,
      }
    }

    const data: unknown = await response.json()

    if (!data || typeof data !== "object" || Array.isArray(data)) {
      return { item: null, error: null, notFound: true }
    }

    return {
      item: normalizeMenuItem(data as RawMenuItem, 0),
      error: null,
      notFound: false,
    }
  } catch {
    return {
      item: null,
      error:
        "We couldn't load this dish right now. Please check your connection and try again.",
      notFound: false,
    }
  }
}
