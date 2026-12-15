import type { OrderStatus } from "@/lib/order"

/**
 * Status labels and colours shared by the vendor queue and the customer's
 * order history so both sides of an order never disagree.
 */
export const orderStatusMeta: Record<
  OrderStatus,
  { label: string; className: string }
> = {
  pending: {
    label: "Pending",
    className: "bg-amber-500 text-white hover:bg-amber-500",
  },
  accepted: {
    label: "Accepted",
    className: "bg-emerald-600 text-white hover:bg-emerald-600",
  },
  completed: {
    label: "Completed",
    className: "bg-sky-600 text-white hover:bg-sky-600",
  },
  cancelled: {
    label: "Cancelled",
    className: "bg-zinc-500 text-white hover:bg-zinc-500",
  },
}
