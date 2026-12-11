export type DashboardRole = "customer" | "vendor" | "admin"

export type DashboardSection =
  | "overview"
  | "my-orders"
  | "profile-settings"
  | "my-menu-items"
  | "add-menu-item"
  | "customer-orders"
  | "subscriptions"
  | "manage-users"
  | "manage-menu-items"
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
    { value: "subscriptions", label: "Subscriptions" },
    { value: "profile-settings", label: "Profile Settings" },
  ],
  admin: [
    { value: "overview", label: "Overview" },
    { value: "manage-users", label: "Manage Users" },
    { value: "manage-menu-items", label: "Manage Menu Items" },
    { value: "transactions", label: "Transactions" },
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
    description: "Manage your account details and delivery preferences.",
    emptyTitle: "Profile settings are coming soon",
    emptyDescription:
      "You'll be able to update your name, email, password and profile picture here.",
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
    emptyTitle: "Menu item editor is coming soon",
    emptyDescription:
      "This is where you'll add photos, pricing, availability and details for a new dish.",
  },
  "customer-orders": {
    title: "Customer Orders",
    description: "Review and fulfil orders placed with your restaurant.",
    emptyTitle: "No customer orders yet",
    emptyDescription:
      "New orders from customers will appear here as soon as they come in.",
  },
  subscriptions: {
    title: "Subscriptions",
    description: "Manage your vendor plan, billing and renewal date.",
    emptyTitle: "No active subscription",
    emptyDescription:
      "Vendor subscription details and payment history will be shown here.",
  },
  "manage-users": {
    title: "Manage Users",
    description: "Review customer, vendor and admin accounts.",
    emptyTitle: "User management is coming soon",
    emptyDescription:
      "This workspace will let you search, verify and manage every PizzaHub account.",
  },
  "manage-menu-items": {
    title: "Manage Menu Items",
    description: "Approve, edit or remove menu items submitted by vendors.",
    emptyTitle: "No menu items to review",
    emptyDescription:
      "Submitted menu items will queue up here for approval before going live.",
  },
  transactions: {
    title: "Transactions",
    description: "Track payouts, subscription charges and platform fees.",
    emptyTitle: "No transactions yet",
    emptyDescription:
      "Payment and payout records will be listed here once transactions begin.",
  },
}

export function normalizeDashboardRole(
  role: string | null | undefined
): DashboardRole {
  return role === "vendor" || role === "admin" ? role : "customer"
}
