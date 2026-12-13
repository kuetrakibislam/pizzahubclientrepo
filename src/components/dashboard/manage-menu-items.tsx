"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import {
  PencilIcon,
  RefreshCwIcon,
  SearchIcon,
  StoreIcon,
  Trash2Icon,
  TriangleAlertIcon,
  UtensilsCrossedIcon,
} from "lucide-react"

import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import { Switch } from "@/components/ui/switch"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"

import { menuStatusMeta } from "@/components/dashboard/menu-status"
import { ApiError, apiFetch } from "@/lib/api"
import { CATEGORY_OPTIONS, formatPrice, type MenuItemStatus } from "@/lib/menu"
import {
  isMenuStatusFilter,
  matchesMenuSearch,
  MENU_STATUS_FILTER_ITEMS,
  normalizeManagedMenuItem,
  type ManagedMenuItem,
  type ManagedMenuStatusFilter,
} from "@/lib/manage-menu"

type RowAction = "approve" | "reject" | "availability" | "delete" | "save"

type BusyState = { id: string; action: RowAction } | null

type MenuItemDetailsPatch = {
  name: string
  category: string
  price: number
  originalPrice: number | null
  description: string | null
  prepTime: string | null
  available: boolean
  vegetarian: boolean
}

const MANAGED_CATEGORIES = CATEGORY_OPTIONS.map((option) => ({
  value: option.value,
  label: option.label,
}))

function categoryItems(extra: string[]) {
  const known = new Set<string>(MANAGED_CATEGORIES.map((option) => option.value))
  const extras = extra
    .filter((value) => value && !known.has(value))
    .map((value) => ({ value, label: value }))

  return [...MANAGED_CATEGORIES, ...extras]
}

function errorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback
}

function parsePrice(value: string) {
  const trimmed = value.trim()
  if (!trimmed) return Number.NaN
  const parsed = Number.parseFloat(trimmed.replace(",", "."))
  return Number.isFinite(parsed) ? parsed : Number.NaN
}

function StatusBadge({
  status,
  size = "md",
}: {
  status: MenuItemStatus
  size?: "sm" | "md"
}) {
  const meta = menuStatusMeta[status]

  return (
    <Badge
      className={
        size === "sm"
          ? `h-5 rounded-full px-2 text-[0.7rem] font-semibold ${meta.className}`
          : `h-6 rounded-full px-2.5 text-xs font-semibold ${meta.className}`
      }
    >
      {meta.label}
    </Badge>
  )
}

function ActionButtons({
  item,
  busy,
  onReview,
  onToggleAvailability,
  onEdit,
  onDelete,
}: {
  item: ManagedMenuItem
  busy: BusyState
  onReview: (item: ManagedMenuItem, status: "approved" | "rejected") => void
  onToggleAvailability: (item: ManagedMenuItem, available: boolean) => void
  onEdit: (item: ManagedMenuItem) => void
  onDelete: (item: ManagedMenuItem) => void
}) {
  const rowBusy = busy?.id === item.id
  const disabled = Boolean(busy)
  const approving = rowBusy && busy?.action === "approve"
  const rejecting = rowBusy && busy?.action === "reject"
  const toggling = rowBusy && busy?.action === "availability"
  const deleting = rowBusy && busy?.action === "delete"

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {item.status !== "approved" ? (
        <Button
          type="button"
          size="sm"
          disabled={disabled}
          onClick={() => onReview(item, "approved")}
          title={`Approve ${item.name}`}
          className="h-8 rounded-lg bg-emerald-600 px-3.5 text-sm font-semibold text-white hover:bg-emerald-700"
        >
          {approving ? <Spinner /> : null}
          Approve
        </Button>
      ) : null}

      {item.status === "pending" ? (
        <Button
          type="button"
          size="sm"
          disabled={disabled}
          onClick={() => onReview(item, "rejected")}
          title={`Reject ${item.name}`}
          className="h-8 rounded-lg bg-red-600 px-3.5 text-sm font-semibold text-white hover:bg-red-700"
        >
          {rejecting ? <Spinner /> : null}
          Reject
        </Button>
      ) : null}

      {item.status === "approved" ? (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={disabled}
          onClick={() => onToggleAvailability(item, !item.available)}
          title={
            item.available
              ? `Hide ${item.name} from the public menu`
              : `Show ${item.name} on the public menu`
          }
          className="h-8 rounded-lg px-2.5 text-sm font-semibold text-foreground hover:bg-brand/5 hover:text-brand"
        >
          {toggling ? <Spinner /> : null}
          {item.available ? "Set Inactive" : "Set Active"}
        </Button>
      ) : null}

      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        disabled={disabled}
        onClick={() => onEdit(item)}
        aria-label={`Edit ${item.name}`}
        title="Edit item"
        className="rounded-full text-muted-foreground hover:text-brand"
      >
        <PencilIcon aria-hidden="true" />
      </Button>

      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        disabled={disabled}
        onClick={() => onDelete(item)}
        aria-label={`Delete ${item.name}`}
        title="Delete item"
        className="rounded-full text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
      >
        {deleting ? <Spinner /> : <Trash2Icon aria-hidden="true" />}
      </Button>
    </div>
  )
}

function EditMenuItemDialog({
  item,
  saving,
  onClose,
  onSave,
}: {
  item: ManagedMenuItem
  saving: boolean
  onClose: () => void
  onSave: (patch: MenuItemDetailsPatch) => Promise<string | null>
}) {
  const [name, setName] = useState(item.name)
  const [category, setCategory] = useState(item.category)
  const [price, setPrice] = useState(item.price ? item.price.toFixed(2) : "")
  const [originalPrice, setOriginalPrice] = useState(
    item.originalPrice != null ? item.originalPrice.toFixed(2) : ""
  )
  const [prepTime, setPrepTime] = useState(item.prepTime ?? "")
  const [description, setDescription] = useState(item.description ?? "")
  const [available, setAvailable] = useState(item.available)
  const [vegetarian, setVegetarian] = useState(item.vegetarian)
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const categories = categoryItems([item.category])
  const busy = saving || submitting

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (busy) return

    const nextName = name.trim()
    const parsedPrice = parsePrice(price)
    const parsedOriginalPrice = originalPrice.trim()
      ? parsePrice(originalPrice)
      : null

    if (!nextName) {
      setFormError("Please enter an item name.")
      return
    }

    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setFormError("Please enter a price greater than 0.")
      return
    }

    if (
      parsedOriginalPrice !== null &&
      (!Number.isFinite(parsedOriginalPrice) || parsedOriginalPrice <= parsedPrice)
    ) {
      setFormError("Original price must be higher than the price.")
      return
    }

    setFormError(null)
    setSubmitting(true)

    try {
      const error = await onSave({
        name: nextName,
        category: category.trim() || item.category,
        price: parsedPrice,
        originalPrice:
          parsedOriginalPrice !== null && Number.isFinite(parsedOriginalPrice)
            ? parsedOriginalPrice
            : null,
        description: description.trim() || null,
        prepTime: prepTime.trim() || null,
        available,
        vegetarian,
      })

      if (error) setFormError(error)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !busy) onClose()
      }}
    >
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Edit “{item.name}”</DialogTitle>
          <DialogDescription>
            {item.vendorName} · changes appear on the public menu right away
            {item.status === "approved" ? "" : " once the dish is approved"}.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-1.5">
            <Label htmlFor="admin-menu-name">Item name</Label>
            <Input
              id="admin-menu-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={120}
              required
              className="h-9"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-1.5">
              <Label htmlFor="admin-menu-category">Category</Label>
              <Select
                items={categories}
                value={category}
                onValueChange={(value) => setCategory(String(value ?? ""))}
              >
                <SelectTrigger
                  id="admin-menu-category"
                  className="w-full bg-background"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent align="start">
                  {categories.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="admin-menu-prep-time">Preparation time</Label>
              <Input
                id="admin-menu-prep-time"
                value={prepTime}
                onChange={(event) => setPrepTime(event.target.value)}
                placeholder="e.g. 20–25 mins"
                maxLength={60}
                className="h-9"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid gap-1.5">
              <Label htmlFor="admin-menu-price">Price (USD)</Label>
              <Input
                id="admin-menu-price"
                value={price}
                onChange={(event) => setPrice(event.target.value)}
                inputMode="decimal"
                placeholder="12.99"
                required
                className="h-9"
              />
            </div>

            <div className="grid gap-1.5">
              <Label htmlFor="admin-menu-original-price">
                Original price (optional)
              </Label>
              <Input
                id="admin-menu-original-price"
                value={originalPrice}
                onChange={(event) => setOriginalPrice(event.target.value)}
                inputMode="decimal"
                placeholder="15.99"
                className="h-9"
              />
            </div>
          </div>

          <div className="grid gap-1.5">
            <Label htmlFor="admin-menu-description">Description</Label>
            <Textarea
              id="admin-menu-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={3}
              maxLength={1000}
              placeholder="What customers see on the dish page"
            />
          </div>

          <div className="grid gap-3 rounded-lg border border-border/70 p-3 sm:grid-cols-2">
            <label className="flex items-center justify-between gap-3 text-sm font-medium">
              Available to order
              <Switch
                size="sm"
                checked={available}
                onCheckedChange={setAvailable}
                aria-label="Available to order"
                className="data-checked:bg-emerald-600!"
              />
            </label>
            <label className="flex items-center justify-between gap-3 text-sm font-medium">
              Vegetarian
              <Switch
                size="sm"
                checked={vegetarian}
                onCheckedChange={setVegetarian}
                aria-label="Vegetarian"
                className="data-checked:bg-emerald-600!"
              />
            </label>
          </div>

          {formError ? (
            <p role="alert" className="text-sm font-medium text-destructive">
              {formError}
            </p>
          ) : null}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={busy}
              className="h-9 rounded-lg"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={busy}
              className="h-9 rounded-lg bg-brand px-4 text-sm font-semibold text-brand-foreground hover:bg-brand/90"
            >
              {busy ? <Spinner /> : null}
              Save changes
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function ManageMenuSkeleton() {
  return (
    <div
      className="mt-6 overflow-hidden rounded-xl border border-border/70"
      aria-busy="true"
    >
      <span className="sr-only">Loading menu items…</span>
      <div className="flex flex-wrap items-center gap-3 border-b border-border/70 px-4 py-3.5 sm:px-5">
        <Skeleton className="h-8 w-full rounded-full sm:w-56" />
        <Skeleton className="h-8 w-28 rounded-full" />
      </div>
      {[0, 1, 2, 3, 4].map((row) => (
        <div
          key={row}
          className="flex items-center gap-4 border-b border-border/60 px-4 py-4 last:border-b-0 sm:px-5"
        >
          <Skeleton className="h-4 w-32" />
          <Skeleton className="hidden h-4 w-24 sm:block" />
          <Skeleton className="ml-auto h-6 w-20 rounded-full" />
          <Skeleton className="h-8 w-24 rounded-lg" />
        </div>
      ))}
    </div>
  )
}

export function ManageMenuItems() {
  const router = useRouter()

  const [items, setItems] = useState<ManagedMenuItem[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  const [query, setQuery] = useState("")
  const [statusFilter, setStatusFilter] =
    useState<ManagedMenuStatusFilter>("all")

  const [busy, setBusy] = useState<BusyState>(null)
  const [editTarget, setEditTarget] = useState<ManagedMenuItem | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<ManagedMenuItem | null>(
    null
  )

  useEffect(() => {
    const controller = new AbortController()
    let active = true

    async function load() {
      try {
        const data = await apiFetch<unknown>("/api/menuitems", {
          signal: controller.signal,
        })

        if (!Array.isArray(data)) {
          throw new Error("The menu service returned an unexpected response.")
        }

        if (!active) return

        setItems(
          data
            .filter(
              (item): item is Record<string, unknown> =>
                Boolean(item) &&
                typeof item === "object" &&
                !Array.isArray(item)
            )
            .map(normalizeManagedMenuItem)
        )
        setLoadError(null)
      } catch (error) {
        if (!active || controller.signal.aborted) return

        if (error instanceof ApiError && error.status === 401) {
          const callbackUrl = "/dashboard?section=manage-menu-items"
          router.push(
            `/sign-in?callbackUrl=${encodeURIComponent(callbackUrl)}`
          )
          return
        }

        setLoadError(
          error instanceof ApiError && error.code === "NETWORK_ERROR"
            ? "We couldn't reach the menu service. Please check the connection and try again."
            : errorMessage(
                error,
                "We couldn't load the menu items. Please try again."
              )
        )
      } finally {
        if (active) {
          setLoading(false)
          setRefreshing(false)
        }
      }
    }

    void load()

    return () => {
      active = false
      controller.abort()
    }
  }, [reloadKey, router])

  function reload() {
    setLoading(true)
    setRefreshing(false)
    setLoadError(null)
    setReloadKey((current) => current + 1)
  }

  function refresh() {
    setRefreshing(true)
    setLoadError(null)
    setReloadKey((current) => current + 1)
  }

  function handleAuthFailure(error: unknown) {
    if (error instanceof ApiError && error.status === 401) {
      const callbackUrl = "/dashboard?section=manage-menu-items"
      router.push(`/sign-in?callbackUrl=${encodeURIComponent(callbackUrl)}`)
      return true
    }

    return false
  }

  async function review(
    item: ManagedMenuItem,
    status: "approved" | "rejected"
  ) {
    if (busy) return

    setActionError(null)
    setBusy({ id: item.id, action: status === "approved" ? "approve" : "reject" })

    try {
      await apiFetch(`/api/menuitems/${item.id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      })

      setItems((current) =>
        current.map((entry) =>
          entry.id === item.id
            ? { ...entry, status, reviewedAt: new Date().toISOString() }
            : entry
        )
      )

      toast.add({
        title: status === "approved" ? "Item approved" : "Item rejected",
        description:
          status === "approved"
            ? `“${item.name}” is live on the public menu.`
            : `“${item.name}” is hidden from customers.`,
        type: "success",
      })
    } catch (error) {
      if (handleAuthFailure(error)) return

      if (error instanceof ApiError && error.status === 404) {
        setItems((current) => current.filter((entry) => entry.id !== item.id))
      }

      const message = errorMessage(
        error,
        "We couldn't update this item. Please try again."
      )
      setActionError(message)
      toast.add({
        title: "Status not updated",
        description: message,
        type: "error",
      })
    } finally {
      setBusy(null)
    }
  }

  async function toggleAvailability(
    item: ManagedMenuItem,
    available: boolean
  ) {
    if (busy) return

    setActionError(null)
    setBusy({ id: item.id, action: "availability" })

    try {
      await apiFetch(`/menuitems/${item.id}`, {
        method: "PATCH",
        body: JSON.stringify({ available }),
      })

      setItems((current) =>
        current.map((entry) =>
          entry.id === item.id ? { ...entry, available } : entry
        )
      )

      toast.add({
        title: available ? "Item is active" : "Item is inactive",
        description: available
          ? `“${item.name}” can be ordered again.`
          : `“${item.name}” stays on the menu but can't be ordered.`,
        type: "success",
      })
    } catch (error) {
      if (handleAuthFailure(error)) return

      if (error instanceof ApiError && error.status === 404) {
        setItems((current) => current.filter((entry) => entry.id !== item.id))
      }

      const message = errorMessage(
        error,
        "We couldn't update this item. Please try again."
      )
      setActionError(message)
      toast.add({
        title: "Item not updated",
        description: message,
        type: "error",
      })
    } finally {
      setBusy(null)
    }
  }

  async function saveDetails(
    item: ManagedMenuItem,
    patch: MenuItemDetailsPatch
  ): Promise<string | null> {
    if (busy) return "Another change is still saving."

    setActionError(null)
    setBusy({ id: item.id, action: "save" })

    try {
      await apiFetch(`/api/menuitems/${item.id}/details`, {
        method: "PATCH",
        body: JSON.stringify(patch),
      })

      setItems((current) =>
        current.map((entry) =>
          entry.id === item.id
            ? {
                ...entry,
                ...patch,
                originalPrice: patch.originalPrice,
                description: patch.description,
                prepTime: patch.prepTime,
              }
            : entry
        )
      )

      toast.add({
        title: "Item updated",
        description: `“${patch.name}” was saved.`,
        type: "success",
      })
      setEditTarget(null)
      return null
    } catch (error) {
      if (handleAuthFailure(error)) {
        return "Your session expired. Please sign in again."
      }

      if (error instanceof ApiError && error.status === 404) {
        setItems((current) => current.filter((entry) => entry.id !== item.id))
        setEditTarget(null)
      }

      const message = errorMessage(
        error,
        "We couldn't save this item. Please try again."
      )
      setActionError(message)
      return message
    } finally {
      setBusy(null)
    }
  }

  async function deleteItem() {
    if (!deleteTarget || busy) return

    setActionError(null)
    setBusy({ id: deleteTarget.id, action: "delete" })

    try {
      await apiFetch(`/menuitems/${deleteTarget.id}`, { method: "DELETE" })

      setItems((current) =>
        current.filter((entry) => entry.id !== deleteTarget.id)
      )

      toast.add({
        title: "Item deleted",
        description: `“${deleteTarget.name}” was removed from the menu.`,
        type: "success",
      })
      setDeleteTarget(null)
    } catch (error) {
      if (handleAuthFailure(error)) return

      if (error instanceof ApiError && error.status === 404) {
        setItems((current) =>
          current.filter((entry) => entry.id !== deleteTarget.id)
        )
        setDeleteTarget(null)
      }

      const message = errorMessage(
        error,
        "We couldn't delete this item. Please try again."
      )
      setActionError(message)
      toast.add({
        title: "Item not deleted",
        description: message,
        type: "error",
      })
    } finally {
      setBusy(null)
    }
  }

  if (loading) {
    return <ManageMenuSkeleton />
  }

  if (loadError) {
    return (
      <div className="mt-6 rounded-xl border border-dashed border-brand/25 bg-background/60 p-6">
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <TriangleAlertIcon className="size-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-bold">Couldn&apos;t load the menu</p>
              <p className="mt-0.5 text-sm text-muted-foreground">
                {loadError}
              </p>
            </div>
          </div>
          <Button
            type="button"
            onClick={reload}
            className="h-9 rounded-lg bg-brand px-4 text-sm font-semibold text-brand-foreground hover:bg-brand/90"
          >
            <RefreshCwIcon aria-hidden="true" />
            Try again
          </Button>
        </div>
      </div>
    )
  }

  const pendingCount = items.filter((item) => item.status === "pending").length
  const filtersActive = query.trim().length > 0 || statusFilter !== "all"
  const visible = items.filter(
    (item) =>
      (statusFilter === "all" || item.status === statusFilter) &&
      matchesMenuSearch(item, query)
  )

  return (
    <div className="mt-6">
      {actionError ? (
        <Alert variant="destructive" className="mb-3 bg-destructive/5">
          <TriangleAlertIcon />
          <AlertDescription>{actionError}</AlertDescription>
        </Alert>
      ) : null}

      <div className="overflow-hidden rounded-xl border border-border/70 bg-cream">
        <div className="flex flex-col gap-3 border-b border-border/70 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="flex flex-1 flex-wrap items-center gap-2">
            <div className="relative min-w-0 flex-1 sm:max-w-xs">
              <SearchIcon
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="item/vendor"
                aria-label="Search menu items by name, vendor or category"
                className="h-8 w-full rounded-full pl-9"
              />
            </div>

            <Select
              items={MENU_STATUS_FILTER_ITEMS}
              value={statusFilter}
              onValueChange={(value) => {
                const next = String(value ?? "all")
                if (isMenuStatusFilter(next)) setStatusFilter(next)
              }}
            >
              <SelectTrigger
                aria-label="Filter menu items by status"
                className="w-36 rounded-full bg-background px-3.5 text-sm font-medium"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent align="start">
                {MENU_STATUS_FILTER_ITEMS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {pendingCount > 0 ? (
              <Badge className="h-6 rounded-full bg-amber-500 px-2.5 text-xs font-semibold text-white hover:bg-amber-500">
                {pendingCount} pending
              </Badge>
            ) : null}
          </div>

          <div className="flex items-center justify-end gap-2">
            {refreshing ? (
              <Spinner
                className="size-4 text-muted-foreground"
                aria-label="Refreshing menu items"
              />
            ) : null}
            <Button
              type="button"
              variant="outline"
              onClick={refresh}
              disabled={refreshing}
              aria-label="Refresh menu items"
              className="h-8 rounded-full px-3.5 text-sm font-semibold"
            >
              <RefreshCwIcon aria-hidden="true" />
              Refresh
            </Button>
          </div>
        </div>

        {items.length === 0 ? (
          <div className="px-4 py-12">
            <Empty className="border-0">
              <EmptyMedia
                variant="icon"
                className="size-12 rounded-full bg-brand/10 text-brand"
              >
                <UtensilsCrossedIcon className="size-5" aria-hidden="true" />
              </EmptyMedia>
              <EmptyHeader>
                <EmptyTitle className="text-base font-semibold">
                  No menu items yet
                </EmptyTitle>
                <EmptyDescription>
                  Dishes vendors submit will queue up here for approval.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          </div>
        ) : visible.length === 0 ? (
          <div className="px-4 py-12">
            <Empty className="border-0">
              <EmptyMedia
                variant="icon"
                className="size-12 rounded-full bg-brand/10 text-brand"
              >
                <SearchIcon className="size-5" aria-hidden="true" />
              </EmptyMedia>
              <EmptyHeader>
                <EmptyTitle className="text-base font-semibold">
                  No dishes match
                </EmptyTitle>
                <EmptyDescription>
                  Try a different item, vendor or status filter.
                </EmptyDescription>
              </EmptyHeader>
              {filtersActive ? (
                <div className="mt-5 flex justify-center">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setQuery("")
                      setStatusFilter("all")
                    }}
                    className="h-9 rounded-lg px-4 text-sm font-semibold"
                  >
                    Clear filters
                  </Button>
                </div>
              ) : null}
            </Empty>
          </div>
        ) : (
          <>
            <ul className="divide-y divide-border/60 lg:hidden">
              {visible.map((item) => (
                <li key={item.id} className="space-y-2.5 px-4 py-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p
                        className="truncate text-[0.95rem] font-semibold text-foreground"
                        title={item.name}
                      >
                        {item.name}
                      </p>
                      <p
                        className="truncate text-xs text-muted-foreground"
                        title={item.vendorName}
                      >
                        {item.vendorName} · {item.category}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <StatusBadge status={item.status} size="sm" />
                      {item.status === "approved" && !item.available ? (
                        <span className="text-[0.7rem] font-medium text-muted-foreground">
                          Inactive
                        </span>
                      ) : null}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-foreground tabular-nums">
                      {formatPrice(item.price)}
                    </span>
                    <ActionButtons
                      item={item}
                      busy={busy}
                      onReview={review}
                      onToggleAvailability={toggleAvailability}
                      onEdit={setEditTarget}
                      onDelete={setDeleteTarget}
                    />
                  </div>
                </li>
              ))}
            </ul>

            <div className="hidden overflow-x-auto lg:block">
              <Table className="min-w-0 table-fixed">
                <TableHeader>
                  <TableRow className="border-b border-border/70 hover:bg-transparent">
                    <TableHead className="h-10 w-[28%] px-4 text-xs font-semibold text-muted-foreground sm:px-5">
                      Item
                    </TableHead>
                    <TableHead className="h-10 w-[20%] px-4 text-xs font-semibold text-muted-foreground sm:px-5">
                      Vendor
                    </TableHead>
                    <TableHead className="h-10 w-[18%] px-4 text-xs font-semibold text-muted-foreground sm:px-5">
                      Status
                    </TableHead>
                    <TableHead className="h-10 w-[34%] px-4 text-xs font-semibold text-muted-foreground sm:px-5">
                      Actions
                    </TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {visible.map((item) => (
                    <TableRow
                      key={item.id}
                      className="border-border/60 hover:bg-peach/30"
                    >
                      <TableCell className="px-4 py-2.5 sm:px-5">
                        <span
                          className="block truncate text-[0.95rem] font-medium text-foreground"
                          title={item.name}
                        >
                          {item.name}
                        </span>
                        <span className="block truncate text-xs text-muted-foreground">
                          {item.category} · {formatPrice(item.price)}
                        </span>
                      </TableCell>

                      <TableCell className="px-4 py-2.5 sm:px-5">
                        <span
                          className={
                            item.vendorId
                              ? "block truncate text-[0.95rem] text-foreground"
                              : "block truncate text-[0.95rem] text-muted-foreground italic"
                          }
                          title={item.vendorName}
                        >
                          {item.vendorName}
                        </span>
                      </TableCell>

                      <TableCell className="px-4 py-2.5 sm:px-5">
                        <span className="flex flex-col items-start gap-1">
                          <StatusBadge status={item.status} />
                          {item.status === "approved" && !item.available ? (
                            <span className="text-[0.7rem] font-medium text-muted-foreground">
                              Inactive
                            </span>
                          ) : null}
                        </span>
                      </TableCell>

                      <TableCell className="px-4 py-2.5 sm:px-5">
                        <ActionButtons
                          item={item}
                          busy={busy}
                          onReview={review}
                          onToggleAvailability={toggleAvailability}
                          onEdit={setEditTarget}
                          onDelete={setDeleteTarget}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </>
        )}
      </div>

      <p className="mt-3 flex items-start gap-2 text-xs text-muted-foreground">
        <StoreIcon className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
        Vendors publish dishes as pending. Only approved, active dishes appear on
        the public menu, and rejecting one hides it immediately.
      </p>

      {editTarget ? (
        <EditMenuItemDialog
          key={editTarget.id}
          item={editTarget}
          saving={busy?.id === editTarget.id && busy.action === "save"}
          onClose={() => {
            if (busy?.id === editTarget.id) return
            setEditTarget(null)
          }}
          onSave={(patch) => saveDetails(editTarget, patch)}
        />
      ) : null}

      <AlertDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open && !busy) setDeleteTarget(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogMedia className="bg-destructive/10 text-destructive">
              <Trash2Icon aria-hidden="true" />
            </AlertDialogMedia>
            <AlertDialogTitle>
              Delete “{deleteTarget?.name}”?
            </AlertDialogTitle>
            <AlertDialogDescription>
              This removes the dish from the vendor&apos;s menu and the public
              menu. It can&apos;t be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={Boolean(busy)}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={deleteItem}
              disabled={Boolean(busy)}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              {busy?.action === "delete" ? (
                <>
                  <Spinner />
                  Deleting…
                </>
              ) : (
                <>
                  <Trash2Icon aria-hidden="true" />
                  Delete item
                </>
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
