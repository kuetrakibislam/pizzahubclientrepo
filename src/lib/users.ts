export type ManagedUserRole = "customer" | "vendor" | "admin"

export type ManagedUser = {
  id: string
  name: string
  email: string
  role: ManagedUserRole
  isBlocked: boolean
  isSelf: boolean
}

export type ManagedUserRoleFilter = ManagedUserRole | "all"

export const MANAGED_ROLE_OPTIONS: {
  value: ManagedUserRole
  label: string
}[] = [
  { value: "customer", label: "Customer" },
  { value: "vendor", label: "Vendor" },
  { value: "admin", label: "Admin" },
]

export const ROLE_FILTER_ITEMS: { value: ManagedUserRoleFilter; label: string }[] =
  [{ value: "all", label: "All roles" }, ...MANAGED_ROLE_OPTIONS]

export function isManagedRole(value: unknown): value is ManagedUserRole {
  return value === "customer" || value === "vendor" || value === "admin"
}

export function isRoleFilter(value: unknown): value is ManagedUserRoleFilter {
  return value === "all" || isManagedRole(value)
}

export function roleLabel(role: ManagedUserRole) {
  return MANAGED_ROLE_OPTIONS.find((option) => option.value === role)?.label ??
    "Customer"
}

/**
 * Converts a row from `GET /api/users` into the shape the admin table renders.
 * Unknown roles fall back to `customer`, matching the API's own normalization.
 */
export function normalizeManagedUser(
  raw: Record<string, unknown>,
  index: number
): ManagedUser {
  const id = typeof raw.id === "string" ? raw.id.trim() : ""
  const name = typeof raw.name === "string" ? raw.name.trim() : ""
  const email = typeof raw.email === "string" ? raw.email.trim() : ""

  return {
    id: id || `user-${index}`,
    name: name || "Unnamed user",
    email,
    role: isManagedRole(raw.role) ? raw.role : "customer",
    isBlocked: raw.isBlocked === true,
    isSelf: raw.isSelf === true,
  }
}
