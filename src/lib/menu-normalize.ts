import type { MenuItem, MenuItemStatus } from "@/lib/menu"

export type RawMenuItem = Record<string, unknown>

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

function normalizeStatus(value: unknown): MenuItemStatus {
  const status = asString(value).toLowerCase()

  if (status.includes("reject")) return "rejected"
  if (status.includes("pending")) return "pending"
  return "approved"
}

/**
 * Converts a raw MongoDB menu item into the normalized shape shared by the
 * menu browser, the item details page and the vendor dashboard.
 */
export function normalizeMenuItem(raw: RawMenuItem, index: number): MenuItem {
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
    imageFileName: asString(raw.imageFileName) || null,
    images,
    prepTime: asString(raw.prepTime) || null,
    available: raw.available !== false,
    status: normalizeStatus(raw.status ?? raw.approvalStatus),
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
