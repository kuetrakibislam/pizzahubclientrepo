export type DashboardRole = "customer" | "vendor" | "admin"

export type DashboardSection =
  | "overview"
  | "my-orders"
  | "profile-settings"
  | "my-menu-items"
  | "add-menu-item"
  | "customer-orders"
  | "premium"
  | "manage-users"
  | "manage-vendors"
  | "manage-customers"
  | "manage-menu-items"
  | "manage-orders"
  | "transactions"

export type DashboardNavItem = {
  value: DashboardSection
  label: string
}

export const dashboardNav: Record<DashboardRole, DashboardNavItem[]> = {
  customer: [
    { value: "overview", label: "Overview" },
    { value: "my-orders", label: "My Orders" },
    { value: "profile-settings", label: "Profile Settings" },
  ],
  vendor: [
    { value: "overview", label: "Overview" },
    { value: "my-menu-items", label: "My Menu Items" },
    { value: "add-menu-item", label: "Add Menu Item" },
    { value: "customer-orders", label: "Customer Orders" },
    { value: "premium", label: "Vendor Premium" },
    { value: "profile-settings", label: "Profile Settings" },
  ],
  admin: [
    { value: "overview", label: "Overview" },
    { value: "manage-users", label: "Manage Users" },
    { value: "manage-vendors", label: "Manage Vendors" },
    { value: "manage-customers", label: "Manage Customers" },
    { value: "manage-menu-items", label: "Manage Menu Items" },
    { value: "manage-orders", label: "Manage Orders" },
    { value: "transactions", label: "Payments" },
  ],
}

export const roleLabels: Record<DashboardRole, string> = {
  customer: "Customer",
  vendor: "Vendor",
  admin: "Admin",
}

export const sectionCopy: Record<
  DashboardSection,
  { title: string; description: string; emptyTitle: string; emptyDescription: string }
> = {
  overview: {
    title: "Overview",
    description: "A quick look at your PizzaHub activity.",
    emptyTitle: "",
    emptyDescription: "",
  },
  "my-orders": {
    title: "My Orders",
    description: "Track your recent and upcoming pizza orders.",
    emptyTitle: "No orders yet",
    emptyDescription:
      "Once you place an order, its status and delivery details will appear here.",
  },
  "profile-settings": {
    title: "Profile Settings",
    description: "Manage your account details and profile picture.",
    emptyTitle: "",
    emptyDescription: "",
  },
  "my-menu-items": {
    title: "My Menu Items",
    description: "Manage the dishes your restaurant offers.",
    emptyTitle: "No menu items yet",
    emptyDescription:
      "Add your first dish to start showing it to hungry customers.",
  },
  "add-menu-item": {
    title: "Add Menu Item",
    description: "Create a new dish for your restaurant menu.",
    emptyTitle: "",
    emptyDescription: "",
  },
  "customer-orders": {
    title: "Customer Orders",
    description: "Review and fulfil orders placed with your restaurant.",
    emptyTitle: "No customer orders yet",
    emptyDescription:
      "New orders from customers will appear here as soon as they come in.",
  },
  premium: {
    title: "Vendor Premium",
    description: "Unlock unlimited product creation with a one-time upgrade.",
    emptyTitle: "",
    emptyDescription: "",
  },
  "manage-users": {
    title: "Manage Users",
    description: "Review customer, vendor and admin accounts.",
    emptyTitle: "No users found",
    emptyDescription: "Try a different search term or role filter.",
  },
  "manage-vendors": {
    title: "Manage Vendors",
    description: "Review vendor accounts, Premium status and catalogue size.",
    emptyTitle: "No vendors found",
    emptyDescription: "Vendors appear here once they create an account.",
  },
  "manage-customers": {
    title: "Manage Customers",
    description: "Review customer accounts and their order activity.",
    emptyTitle: "No customers found",
    emptyDescription: "Customers appear here once they create an account.",
  },
  "manage-menu-items": {
    title: "Manage Products",
    description: "Approve, edit or remove products submitted by vendors.",
    emptyTitle: "No products to review",
    emptyDescription:
      "Submitted products will queue up here for approval before going live.",
  },
  "manage-orders": {
    title: "Manage Orders",
    description: "Search every marketplace order and follow its status.",
    emptyTitle: "No orders found",
    emptyDescription: "Try a different status or search term.",
  },
  transactions: {
    title: "Payments",
    description: "Track Vendor Premium payments verified through Stripe.",
    emptyTitle: "No payments yet",
    emptyDescription:
      "Verified Vendor Premium payments will be listed here.",
  },
}

export function normalizeDashboardRole(
  role: string | null | undefined
): DashboardRole {
  return role === "vendor" || role === "admin" ? role : "customer"
}
