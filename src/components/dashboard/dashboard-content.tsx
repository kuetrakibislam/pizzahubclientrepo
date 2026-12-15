"use client"

import { AddMenuItemForm } from "./add-menu-item-form"
import { AdminCustomers } from "./admin-customers"
import { AdminOrders } from "./admin-orders"
import { AdminPayments } from "./admin-payments"
import { AdminVendors } from "./admin-vendors"
import { CustomerOrders } from "./customer-orders"
import { useDashboard } from "./dashboard-context"
import { DashboardOverview } from "./dashboard-overview"
import { ManageMenuItems } from "./manage-menu-items"
import { ManageUsers } from "./manage-users"
import { MyMenuItems } from "./my-menu-items"
import { MyOrders } from "./my-orders"
import { PremiumPlan } from "./premium-plan"
import { ProfileSettings } from "./profile-settings"

/**
 * Role-aware section content rendered inside the dashboard layout. The active
 * section is shared with the sidebar/header through DashboardProvider.
 */
export function DashboardContent() {
  const { role, user, active, setActive } = useDashboard()

  switch (active) {
    case "overview":
      return (
        <DashboardOverview
          role={role}
          userName={user.name}
          premium={user.premium}
        />
      )
    case "add-menu-item":
      return (
        <AddMenuItemForm onCreated={() => setActive("my-menu-items")} />
      )
    case "my-menu-items":
      return <MyMenuItems onAddItem={() => setActive("add-menu-item")} />
    case "my-orders":
      return <MyOrders />
    case "customer-orders":
      return <CustomerOrders />
    case "premium":
      return <PremiumPlan />
    case "profile-settings":
      return <ProfileSettings role={role} />
    case "manage-users":
      return <ManageUsers />
    case "manage-vendors":
      return <AdminVendors />
    case "manage-customers":
      return <AdminCustomers />
    case "manage-menu-items":
      return <ManageMenuItems />
    case "manage-orders":
      return <AdminOrders />
    case "transactions":
      return <AdminPayments />
    default:
      return null
  }
}
