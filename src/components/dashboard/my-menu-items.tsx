"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  EyeIcon,
  PencilIcon,
  PlusIcon,
  RefreshCwIcon,
  Trash2Icon,
  TriangleAlertIcon,
} from "lucide-react"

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
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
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
import { toast } from "@/components/ui/toast"

import { ApiError, apiFetch } from "@/lib/api"
import { formatPrice, type MenuItem, type MenuItemStatus } from "@/lib/menu"
import { normalizeMenuItem } from "@/lib/menu-normalize"

const statusMeta: Record<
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

function errorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback
}

function ItemActions({
  item,
  busy,
  onToggle,
  onDelete,
}: {
  item: MenuItem
  busy: boolean
  onToggle: (item: MenuItem, available: boolean) => void
  onDelete: (item: MenuItem) => void
}) {
  return (
    <div className="flex items-center gap-1.5">
      <Button
        variant="ghost"
        size="icon-sm"
        nativeButton={false}
        render={<Link href={`/menu/${item.id}`} />}
        aria-label={`View ${item.name}`}
        title="View details"
        className="rounded-full text-muted-foreground hover:text-brand"
      >
        <EyeIcon aria-hidden="true" />
      </Button>

      <Button
        variant="ghost"
        size="icon-sm"
        nativeButton={false}
        render={<Link href={`/dashboard/edit-menu-item/${item.id}`} />}
        disabled={busy}
        aria-label={`Edit ${item.name}`}
        title="Edit item"
        className="rounded-full text-muted-foreground hover:text-brand"
      >
        <PencilIcon aria-hidden="true" />
      </Button>

      <Switch
        size="sm"
        checked={item.available}
        disabled={busy}
        onCheckedChange={(checked) => onToggle(item, checked)}
        aria-label={
          item.available
            ? `Hide ${item.name} from the menu`
            : `Make ${item.name} available`
        }
        title={item.available ? "Available" : "Unavailable"}
        className="data-checked:bg-emerald-600!"
      />

      <Button
        variant="ghost"
        size="icon-sm"
        onClick={() => onDelete(item)}
        aria-label={`Delete ${item.name}`}
        title="Delete item"
        className="rounded-full text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
      >
        {busy ? <Spinner /> : <Trash2Icon aria-hidden="true" />}
      </Button>
    </div>
  )
}

export function MyMenuItems({ onAddItem }: { onAddItem: () => void }) {
  const router = useRouter()

  const [items, setItems] = useState<MenuItem[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [actionError, setActionError] = useState<string | null>(null)
  const [pendingId, setPendingId] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<MenuItem | null>(null)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    let active = true

    async function load() {
      try {
        const data = await apiFetch<unknown>("/menuitems/mine", {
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
            .map(normalizeMenuItem)
        )
        setLoadError(null)
      } catch (error) {
        if (!active || controller.signal.aborted) return

        if (error instanceof ApiError && error.status === 401) {
          const callbackUrl = "/dashboard?section=my-menu-items"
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
                "We couldn't load your menu items. Please try again."
              )
        )
      } finally {
        if (active) setLoading(false)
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
    setLoadError(null)
    setReloadKey((current) => current + 1)
  }

  function handleAuthFailure(error: unknown) {
    if (error instanceof ApiError && error.status === 401) {
      const callbackUrl = "/dashboard?section=my-menu-items"
      router.push(`/sign-in?callbackUrl=${encodeURIComponent(callbackUrl)}`)
      return true
    }

    return false
  }

  async function handleAvailability(item: MenuItem, available: boolean) {
    if (pendingId) return

    setActionError(null)
    setPendingId(item.id)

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
        title: available ? "Item is available" : "Item hidden",
        description: available
          ? `“${item.name}” can be ordered again.`
          : `“${item.name}” no longer appears as available.`,
        type: "success",
      })
    } catch (error) {
      if (handleAuthFailure(error)) return

      if (error instanceof ApiError && error.status === 404) {
        setItems((current) =>
          current.filter((entry) => entry.id !== item.id)
        )
      }

      const message = errorMessage(
        error,
        "Could not update this item. Please try again."
      )
      setActionError(message)
      toast.add({
        title: "Item not updated",
        description: message,
        type: "error",
      })
    } finally {
      setPendingId(null)
    }
  }

  async function handleDelete() {
    if (!deleteTarget || deleting) return

    setActionError(null)
    setDeleting(true)

    try {
      await apiFetch(`/menuitems/${deleteTarget.id}`, { method: "DELETE" })

      setItems((current) =>
        current.filter((entry) => entry.id !== deleteTarget.id)
      )
      toast.add({
        title: "Item deleted",
        description: `“${deleteTarget.name}” was removed from your menu.`,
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
        "Could not delete this item. Please try again."
      )
      setActionError(message)
      toast.add({
        title: "Item not deleted",
        description: message,
        type: "error",
      })
    } finally {
      setDeleting(false)
    }
  }

  if (loading) {
    return (
      <div
        className="mt-6 overflow-hidden rounded-xl border border-border/70"
        aria-busy="true"
      >
        <span className="sr-only">Loading your menu items…</span>
        <div className="space-y-0">
          <div className="flex items-center gap-4 border-b border-border/70 px-4 py-3 sm:px-5">
            <Skeleton className="h-3.5 w-12" />
            <Skeleton className="h-3.5 w-12" />
            <Skeleton className="h-3.5 w-14" />
            <Skeleton className="h-3.5 w-16" />
          </div>
          {[0, 1, 2, 3].map((row) => (
            <div
              key={row}
              className="flex items-center gap-4 border-b border-border/60 px-4 py-4 last:border-b-0 sm:px-5"
            >
              <Skeleton className="h-4 w-36 max-w-[40%]" />
              <Skeleton className="h-4 w-14" />
              <Skeleton className="h-6 w-20 rounded-full" />
              <Skeleton className="ml-auto h-6 w-20" />
            </div>
          ))}
        </div>
      </div>
    )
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
              <p className="text-sm font-bold">Couldn&apos;t load your menu</p>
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

  if (items.length === 0) {
    return (
      <div className="mt-6 rounded-xl border border-dashed border-brand/25 bg-background/60 px-4 py-12">
        <Empty className="border-0">
          <EmptyMedia
            variant="icon"
            className="size-12 rounded-full bg-brand/10 text-brand"
          >
            <PlusIcon className="size-5" aria-hidden="true" />
          </EmptyMedia>
          <EmptyHeader>
            <EmptyTitle className="text-base font-semibold">
              No menu items yet
            </EmptyTitle>
            <EmptyDescription>
              Add your first dish to start showing it to hungry customers.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button
              type="button"
              onClick={onAddItem}
              className="h-10 rounded-lg bg-brand px-4 text-sm font-semibold text-brand-foreground shadow-sm hover:bg-brand/90"
            >
              <PlusIcon aria-hidden="true" />
              Add Menu Item
            </Button>
          </EmptyContent>
        </Empty>
      </div>
    )
  }

  return (
    <div className="mt-6">
      {actionError ? (
        <Alert variant="destructive" className="mb-3 bg-destructive/5">
          <TriangleAlertIcon />
          <AlertDescription>{actionError}</AlertDescription>
        </Alert>
      ) : null}

      <div className="overflow-hidden rounded-xl border border-border/70 bg-cream">
        <ul className="divide-y divide-border/60 sm:hidden">
          {items.map((item) => {
            const status = statusMeta[item.status]
            const busy = pendingId === item.id

            return (
              <li
                key={item.id}
                className="flex items-center justify-between gap-3 px-4 py-3"
              >
                <div className="min-w-0">
                  <p
                    className="truncate text-[0.95rem] font-medium text-foreground"
                    title={item.name}
                  >
                    {item.name}
                  </p>
                  <div className="mt-1 flex items-center gap-2">
                    <span className="text-sm font-semibold text-foreground tabular-nums">
                      {formatPrice(item.price)}
                    </span>
                    <Badge
                      className={`h-5 rounded-full px-2 text-[0.7rem] font-semibold ${status.className}`}
                    >
                      {status.label}
                    </Badge>
                  </div>
                </div>

                <ItemActions
                  item={item}
                  busy={busy}
                  onToggle={handleAvailability}
                  onDelete={setDeleteTarget}
                />
              </li>
            )
          })}
        </ul>

        <div className="hidden overflow-x-auto sm:block">
          <Table className="min-w-0 table-fixed">
            <TableHeader>
              <TableRow className="border-b border-border/70 hover:bg-transparent">
                <TableHead className="h-10 w-[30%] px-4 text-xs font-semibold text-muted-foreground sm:px-5">
                  Item
                </TableHead>
                <TableHead className="h-10 w-[22%] px-4 text-xs font-semibold text-muted-foreground sm:px-5">
                  Price
                </TableHead>
                <TableHead className="h-10 w-[28%] px-4 text-xs font-semibold text-muted-foreground sm:px-5">
                  Status
                </TableHead>
                <TableHead className="h-10 w-[20%] px-4 text-xs font-semibold text-muted-foreground sm:px-5">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {items.map((item) => {
                const status = statusMeta[item.status]
                const busy = pendingId === item.id

                return (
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
                    </TableCell>

                    <TableCell className="px-4 py-2.5 text-[0.95rem] font-semibold text-foreground tabular-nums sm:px-5">
                      {formatPrice(item.price)}
                    </TableCell>

                    <TableCell className="px-4 py-2.5 sm:px-5">
                      <Badge
                        className={`h-6 rounded-full px-2.5 text-xs font-semibold ${status.className}`}
                      >
                        {status.label}
                      </Badge>
                    </TableCell>

                    <TableCell className="px-4 py-2.5 sm:px-5">
                      <ItemActions
                        item={item}
                        busy={busy}
                        onToggle={handleAvailability}
                        onDelete={setDeleteTarget}
                      />
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>
      </div>

      <AlertDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open && !deleting) setDeleteTarget(null)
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
              This removes the dish from your menu and the public menu. It
              can&apos;t be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={deleting}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              {deleting ? (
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
