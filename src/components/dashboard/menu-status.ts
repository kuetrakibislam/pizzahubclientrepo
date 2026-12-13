import type { MenuItemStatus } from "@/lib/menu"

/**
 * One status → label/colour map shared by the vendor's My Menu Items table and
 * the admin review queue, so both sides can't disagree about an item.
 */
export const menuStatusMeta: Record<
  MenuItemStatus,
  { label: string; className: string }
> = {
  approved: {
    label: "Approved",
    className: "bg-emerald-600 text-white hover:bg-emerald-600",
  },
  pending: {
    label: "Pending",
    className: "bg-amber-500 text-white hover:bg-amber-500",
  },
  rejected: {
    label: "Rejected",
    className: "bg-red-600 text-white hover:bg-red-600",
  },
}
