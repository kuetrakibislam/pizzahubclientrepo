import type { MenuItem, MenuItemStatus } from "@/lib/menu"
import { normalizeMenuItem, type RawMenuItem } from "@/lib/menu-normalize"

export type ManagedMenuItem = MenuItem & {
  vendorId: string | null
  vendorName: string
  reviewedAt: string | null
}

export type ManagedMenuStatusFilter = MenuItemStatus | "all"

export const MENU_STATUS_FILTER_ITEMS: {
  value: ManagedMenuStatusFilter
  label: string
}[] = [
  { value: "all", label: "All statuses" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
]

export function isMenuStatusFilter(
  value: unknown
): value is ManagedMenuStatusFilter {
  return (
    value === "all" ||
    value === "pending" ||
    value === "approved" ||
    value === "rejected"
  )
}

/**
 * Converts a row from `GET /api/menuitems` into the shape the admin review
 * table renders. Legacy items without a vendor show as unassigned.
 */
export function normalizeManagedMenuItem(
  raw: RawMenuItem,
  index: number
): ManagedMenuItem {
  const base = normalizeMenuItem(raw, index)
  const vendorId =
    typeof raw.vendorId === "string" && raw.vendorId.trim()
      ? raw.vendorId.trim()
      : null
  const vendorName =
    typeof raw.vendorName === "string" && raw.vendorName.trim()
      ? raw.vendorName.trim()
      : "Unassigned"
  const reviewedAt =
    typeof raw.reviewedAt === "string" && raw.reviewedAt.trim()
      ? raw.reviewedAt.trim()
      : null

  return { ...base, vendorId, vendorName, reviewedAt }
}

/** Matches an item against the search box (dish name or vendor name). */
export function matchesMenuSearch(item: ManagedMenuItem, search: string) {
  const needle = search.trim().toLowerCase()

  if (!needle) return true

  return (
    item.name.toLowerCase().includes(needle) ||
    item.vendorName.toLowerCase().includes(needle) ||
    item.category.toLowerCase().includes(needle)
  )
}
