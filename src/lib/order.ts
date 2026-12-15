export type OrderStatus = "pending" | "accepted" | "completed" | "cancelled"

export type VendorOrder = {
  id: string
  itemId: string
  itemName: string
  productImage: string | null
  quantity: number
  unitPrice: number | null
  totalAmount: number | null
  customerName: string
  customerEmail: string | null
  vendorName: string | null
  deliveryDate: string
  deliveryAddress: string
  message: string
  status: OrderStatus
  createdAt: string | null
  completedAt: string | null
  cancelledAt: string | null
}

export type CustomerOrder = {
  id: string
  itemId: string
  itemName: string
  itemCategory: string
  itemImageUrl: string | null
  itemPrice: number | null
  quantity: number
  totalAmount: number | null
  vendorName: string
  deliveryDate: string
  deliveryAddress: string
  message: string
  status: OrderStatus
  createdAt: string | null
  decidedAt: string | null
  completedAt: string | null
  cancelledAt: string | null
}

type RawOrder = Record<string, unknown>

function asString(value: unknown) {
  return typeof value === "string" ? value.trim() : ""
}

function asNumber(value: unknown) {
  if (typeof value === "number" && Number.isFinite(value)) return value
  if (typeof value === "string") {
    const parsed = Number.parseFloat(value)
    if (Number.isFinite(parsed)) return parsed
  }
  return null
}

function normalizeStatus(value: unknown): OrderStatus {
  const status = asString(value).toLowerCase()

  if (status.includes("complete")) return "completed"
  // Older rows used "rejected"; the current workflow treats that as cancelled.
  if (status.includes("cancel") || status.includes("reject")) return "cancelled"
  if (status.includes("accept")) return "accepted"
  return "pending"
}

/**
 * Converts an order row from `GET /api/orders/vendor` into the shape the
 * dashboard renders. Missing relations (deleted dish or account) fall back to
 * readable placeholders so a single broken link cannot blank the queue.
 */
export function normalizeVendorOrder(
  raw: RawOrder,
  index: number
): VendorOrder {
  const quantityRaw = asNumber(raw.quantity)
  const quantity = quantityRaw && quantityRaw > 0 ? Math.floor(quantityRaw) : 1
  const unitPrice = asNumber(raw.unitPrice)

  return {
    id: asString(raw.id) || asString(raw._id) || `order-${index}`,
    itemId: asString(raw.itemId),
    itemName:
      asString(raw.productName) || asString(raw.itemName) || "Menu item removed",
    productImage:
      asString(raw.productImage) || asString(raw.itemImageUrl) || null,
    quantity,
    unitPrice,
    totalAmount:
      asNumber(raw.totalAmount) ??
      (unitPrice !== null ? Math.round(unitPrice * quantity * 100) / 100 : null),
    customerName: asString(raw.customerName) || "Customer",
    customerEmail: asString(raw.customerEmail) || null,
    vendorName: asString(raw.vendorName) || null,
    deliveryDate: asString(raw.deliveryDate),
    deliveryAddress: asString(raw.deliveryAddress) || "No address provided",
    message: asString(raw.message),
    status: normalizeStatus(raw.status),
    createdAt: asString(raw.createdAt) || null,
    completedAt: asString(raw.completedAt) || null,
    cancelledAt: asString(raw.cancelledAt) || null,
  }
}

/**
 * Converts an order row from `GET /api/orders/mine` into the shape the
 * customer's My Orders section renders.
 */
export function normalizeCustomerOrder(
  raw: RawOrder,
  index: number
): CustomerOrder {
  const quantityRaw = asNumber(raw.quantity)
  const quantity = quantityRaw && quantityRaw > 0 ? Math.floor(quantityRaw) : 1
  const itemPrice =
    asNumber(raw.unitPrice) ?? asNumber(raw.itemPrice)

  return {
    id: asString(raw.id) || asString(raw._id) || `order-${index}`,
    itemId: asString(raw.itemId),
    itemName:
      asString(raw.productName) || asString(raw.itemName) || "Menu item removed",
    itemCategory: asString(raw.itemCategory) || "Menu",
    itemImageUrl:
      asString(raw.productImage) || asString(raw.itemImageUrl) || null,
    itemPrice,
    quantity,
    totalAmount:
      asNumber(raw.totalAmount) ??
      (itemPrice !== null ? Math.round(itemPrice * quantity * 100) / 100 : null),
    vendorName: asString(raw.vendorName) || "PizzaHub vendor",
    deliveryDate: asString(raw.deliveryDate),
    deliveryAddress: asString(raw.deliveryAddress) || "No address provided",
    message: asString(raw.message),
    status: normalizeStatus(raw.status),
    createdAt: asString(raw.createdAt) || null,
    decidedAt: asString(raw.decidedAt) || null,
    completedAt: asString(raw.completedAt) || null,
    cancelledAt: asString(raw.cancelledAt) || null,
  }
}

/**
 * Formats an ISO `YYYY-MM-DD` delivery date as "12 Dec" without letting the
 * local timezone shift it to the previous day.
 */
export function formatDeliveryDate(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)

  if (!match) return value || "—"

  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))

  if (Number.isNaN(date.getTime())) return value

  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
  }).format(date)
}

/** Formats a full ISO timestamp (order placed/accepted/cancelled) for details. */
export function formatOrderTimestamp(value: string | null) {
  if (!value) return "—"

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return "—"

  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date)
}
