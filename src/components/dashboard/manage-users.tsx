"use client"

import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import {
  RefreshCwIcon,
  SearchIcon,
  ShieldAlertIcon,
  TriangleAlertIcon,
  UserXIcon,
} from "lucide-react"

import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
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
import {
  isManagedRole,
  isRoleFilter,
  MANAGED_ROLE_OPTIONS,
  normalizeManagedUser,
  ROLE_FILTER_ITEMS,
  roleLabel,
  type ManagedUser,
  type ManagedUserRole,
  type ManagedUserRoleFilter,
} from "@/lib/users"

function errorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback
}

function RoleSelect({
  user,
  saving,
  onChange,
}: {
  user: ManagedUser
  saving: boolean
  onChange: (user: ManagedUser, role: ManagedUserRole) => void
}) {
  const disabled = saving || user.isSelf

  return (
    <div className="flex items-center gap-2">
      <Select
        items={MANAGED_ROLE_OPTIONS}
        value={user.role}
        disabled={disabled}
        onValueChange={(value) => {
          const next = String(value ?? "")
          if (isManagedRole(next) && next !== user.role) {
            onChange(user, next)
          }
        }}
      >
        <SelectTrigger
          aria-label={`Change role for ${user.name}`}
          title={
            user.isSelf
              ? "You can't change your own role"
              : `Change ${user.name}'s role`
          }
          className="w-[7.75rem] bg-background text-sm"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent align="start">
          {MANAGED_ROLE_OPTIONS.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {saving ? <Spinner className="size-3.5" /> : null}
    </div>
  )
}

function BlockButton({
  user,
  saving,
  onRequestBlock,
  onUnblock,
}: {
  user: ManagedUser
  saving: boolean
  onRequestBlock: (user: ManagedUser) => void
  onUnblock: (user: ManagedUser) => void
}) {
  const disabled = saving || user.isSelf
  const title = user.isSelf
    ? "You can't block your own account"
    : user.isBlocked
      ? `Unblock ${user.name}`
      : `Block ${user.name}`

  return (
    <Button
      type="button"
      size="sm"
      disabled={disabled}
      title={title}
      aria-label={title}
      onClick={() =>
        user.isBlocked ? onUnblock(user) : onRequestBlock(user)
      }
      className={
        user.isBlocked
          ? "h-8 rounded-lg bg-emerald-600 px-3.5 text-sm font-semibold text-white hover:bg-emerald-700"
          : "h-8 rounded-lg bg-red-600 px-3.5 text-sm font-semibold text-white hover:bg-red-700"
      }
    >
      {saving ? <Spinner /> : null}
      {user.isBlocked ? "Unblock" : "Block"}
    </Button>
  )
}

function UsersSkeleton() {
  return (
    <div
      className="mt-6 overflow-hidden rounded-xl border border-border/70"
      aria-busy="true"
    >
      <span className="sr-only">Loading users…</span>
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
          <Skeleton className="hidden h-4 w-44 sm:block" />
          <Skeleton className="ml-auto h-8 w-28 rounded-lg" />
          <Skeleton className="h-8 w-20 rounded-lg" />
        </div>
      ))}
    </div>
  )
}

export function ManageUsers() {
  const router = useRouter()

  const [users, setUsers] = useState<ManagedUser[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [actionError, setActionError] = useState<string | null>(null)

  const [query, setQuery] = useState("")
  const [search, setSearch] = useState("")
  const [roleFilter, setRoleFilter] = useState<ManagedUserRoleFilter>("all")

  const [savingRoleId, setSavingRoleId] = useState<string | null>(null)
  const [blockSavingId, setBlockSavingId] = useState<string | null>(null)
  const [blockTarget, setBlockTarget] = useState<ManagedUser | null>(null)

  const hasDataRef = useRef(false)

  // Debounce typing so each keystroke doesn't hit the API.
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(query.trim())
    }, 300)

    return () => clearTimeout(timer)
  }, [query])

  useEffect(() => {
    const controller = new AbortController()
    let active = true

    const params = new URLSearchParams()
    if (search) params.set("q", search)
    if (roleFilter !== "all") params.set("role", roleFilter)
    const queryString = params.toString()
    const path = `/api/users${queryString ? `?${queryString}` : ""}`

    async function load() {
      try {
        const data = await apiFetch<unknown>(path, {
          signal: controller.signal,
        })

        if (!Array.isArray(data)) {
          throw new Error("The user service returned an unexpected response.")
        }

        if (!active) return

        setUsers(
          data
            .filter(
              (user): user is Record<string, unknown> =>
                Boolean(user) &&
                typeof user === "object" &&
                !Array.isArray(user)
            )
            .map(normalizeManagedUser)
        )
        hasDataRef.current = true
        setLoadError(null)
      } catch (error) {
        if (!active || controller.signal.aborted) return

        if (error instanceof ApiError && error.status === 401) {
          const callbackUrl = "/dashboard?section=manage-users"
          router.push(
            `/sign-in?callbackUrl=${encodeURIComponent(callbackUrl)}`
          )
          return
        }

        const message =
          error instanceof ApiError && error.code === "NETWORK_ERROR"
            ? "We couldn't reach the user service. Please check the connection and try again."
            : errorMessage(
                error,
                "We couldn't load users. Please try again."
              )

        // A failed search/refresh keeps the current list on screen.
        if (hasDataRef.current) {
          setActionError(message)
          toast.add({
            title: "Couldn't refresh users",
            description: message,
            type: "error",
          })
          return
        }

        setLoadError(message)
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
  }, [search, roleFilter, reloadKey, router])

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

  function resync() {
    setReloadKey((current) => current + 1)
  }

  function redirectToSignIn() {
    const callbackUrl = "/dashboard?section=manage-users"
    router.push(`/sign-in?callbackUrl=${encodeURIComponent(callbackUrl)}`)
  }

  function handleSearchChange(value: string) {
    setQuery(value)
    setRefreshing(true)
  }

  function handleRoleFilterChange(value: ManagedUserRoleFilter) {
    setRefreshing(true)
    setRoleFilter(value)
  }

  function clearFilters() {
    setRefreshing(true)
    setQuery("")
    setSearch("")
    setRoleFilter("all")
  }

  async function updateRole(user: ManagedUser, role: ManagedUserRole) {
    if (savingRoleId || user.isSelf || user.role === role) return

    setSavingRoleId(user.id)
    setActionError(null)

    try {
      await apiFetch(`/api/users/${user.id}/role`, {
        method: "PATCH",
        body: JSON.stringify({ role }),
      })

      setUsers((current) =>
        current.map((entry) =>
          entry.id === user.id ? { ...entry, role } : entry
        )
      )

      // Under an active role filter the updated row may no longer belong to
      // the list, so re-fetch instead of leaving a stale row behind.
      if (roleFilter !== "all" && roleFilter !== role) {
        resync()
      }

      toast.add({
        title: "Role updated",
        description: `${user.name} is now a ${roleLabel(role).toLowerCase()}.`,
        type: "success",
      })
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        redirectToSignIn()
        return
      }

      if (
        error instanceof ApiError &&
        (error.status === 404 || error.status === 409)
      ) {
        resync()
      }

      const message = errorMessage(
        error,
        "We couldn't update this role. Please try again."
      )

      setActionError(message)
      toast.add({
        title: "Role not updated",
        description: message,
        type: "error",
      })
    } finally {
      setSavingRoleId(null)
    }
  }

  async function setBlocked(user: ManagedUser, blocked: boolean) {
    if (blockSavingId || user.isSelf) return

    setBlockSavingId(user.id)
    setActionError(null)

    try {
      await apiFetch(`/api/users/${user.id}/block`, {
        method: "PATCH",
        body: JSON.stringify({ blocked }),
      })

      setUsers((current) =>
        current.map((entry) =>
          entry.id === user.id ? { ...entry, isBlocked: blocked } : entry
        )
      )

      toast.add({
        title: blocked ? "User blocked" : "User unblocked",
        description: blocked
          ? `${user.name} has been signed out and can no longer sign in.`
          : `${user.name} can sign in and use PizzaHub again.`,
        type: "success",
      })
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        redirectToSignIn()
        return
      }

      if (
        error instanceof ApiError &&
        (error.status === 404 || error.status === 409)
      ) {
        resync()
      }

      const message = errorMessage(
        error,
        blocked
          ? "We couldn't block this user. Please try again."
          : "We couldn't unblock this user. Please try again."
      )

      setActionError(message)
      toast.add({
        title: blocked ? "User not blocked" : "User not unblocked",
        description: message,
        type: "error",
      })
    } finally {
      setBlockSavingId(null)
      setBlockTarget(null)
    }
  }

  if (loading) {
    return <UsersSkeleton />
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
              <p className="text-sm font-bold">Couldn&apos;t load users</p>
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

  const filtersActive = query.trim().length > 0 || roleFilter !== "all"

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
                onChange={(event) => handleSearchChange(event.target.value)}
                placeholder="name/email"
                aria-label="Search users by name or email"
                className="h-8 w-full rounded-full pl-9"
              />
            </div>

            <Select
              items={ROLE_FILTER_ITEMS}
              value={roleFilter}
              onValueChange={(value) => {
                const next = String(value ?? "all")
                if (isRoleFilter(next)) handleRoleFilterChange(next)
              }}
            >
              <SelectTrigger
                aria-label="Filter users by role"
                className="w-32 rounded-full bg-background px-3.5 text-sm font-medium"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent align="start">
                {ROLE_FILTER_ITEMS.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-end gap-2">
            {refreshing ? (
              <Spinner
                className="size-4 text-muted-foreground"
                aria-label="Refreshing users"
              />
            ) : null}
            <Button
              type="button"
              variant="outline"
              onClick={refresh}
              disabled={refreshing}
              aria-label="Refresh users"
              className="h-8 rounded-full px-3.5 text-sm font-semibold"
            >
              <RefreshCwIcon aria-hidden="true" />
              Refresh
            </Button>
          </div>
        </div>

        {users.length === 0 ? (
          <div className="px-4 py-12">
            <Empty className="border-0">
              <EmptyMedia
                variant="icon"
                className="size-12 rounded-full bg-brand/10 text-brand"
              >
                <UserXIcon className="size-5" aria-hidden="true" />
              </EmptyMedia>
              <EmptyHeader>
                <EmptyTitle className="text-base font-semibold">
                  {filtersActive ? "No users match" : "No users yet"}
                </EmptyTitle>
                <EmptyDescription>
                  {filtersActive
                    ? "Try a different name, email or role filter."
                    : "Customer, vendor and admin accounts will be listed here."}
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
            {filtersActive ? (
              <div className="mt-5 flex justify-center">
                <Button
                  type="button"
                  variant="outline"
                  onClick={clearFilters}
                  className="h-9 rounded-lg px-4 text-sm font-semibold"
                >
                  Clear filters
                </Button>
              </div>
            ) : null}
          </div>
        ) : (
          <>
            <ul className="divide-y divide-border/60 lg:hidden">
              {users.map((user) => (
                <li key={user.id} className="space-y-3 px-4 py-4">
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-1.5 text-sm font-semibold text-foreground">
                      <span className="truncate" title={user.name}>
                        {user.name}
                      </span>
                      {user.isSelf ? (
                        <span className="rounded-full border border-border px-1.5 py-0.5 text-[0.65rem] font-medium text-muted-foreground">
                          You
                        </span>
                      ) : null}
                    </p>
                    <p
                      className="truncate text-xs text-muted-foreground"
                      title={user.email}
                    >
                      {user.email || "No email on file"}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <RoleSelect
                      user={user}
                      saving={savingRoleId === user.id}
                      onChange={updateRole}
                    />
                    <BlockButton
                      user={user}
                      saving={blockSavingId === user.id}
                      onRequestBlock={setBlockTarget}
                      onUnblock={(target) => setBlocked(target, false)}
                    />
                  </div>
                </li>
              ))}
            </ul>

            <div className="hidden overflow-x-auto lg:block">
              <Table className="min-w-0 table-fixed">
                <TableHeader>
                  <TableRow className="border-b border-border/70 hover:bg-transparent">
                    <TableHead className="h-10 w-[30%] px-4 text-xs font-semibold text-muted-foreground sm:px-5">
                      Name
                    </TableHead>
                    <TableHead className="h-10 w-[32%] px-4 text-xs font-semibold text-muted-foreground sm:px-5">
                      Email
                    </TableHead>
                    <TableHead className="h-10 w-[20%] px-4 text-xs font-semibold text-muted-foreground sm:px-5">
                      Role
                    </TableHead>
                    <TableHead className="h-10 w-[18%] px-4 text-xs font-semibold text-muted-foreground sm:px-5">
                      Action
                    </TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {users.map((user) => (
                    <TableRow
                      key={user.id}
                      className="border-border/60 hover:bg-peach/30"
                    >
                      <TableCell className="px-4 py-2.5 sm:px-5">
                        <span className="flex min-w-0 items-center gap-1.5">
                          <span
                            className="block truncate text-[0.95rem] font-medium text-foreground"
                            title={user.name}
                          >
                            {user.name}
                          </span>
                          {user.isSelf ? (
                            <span className="shrink-0 rounded-full border border-border px-1.5 py-0.5 text-[0.65rem] font-medium text-muted-foreground">
                              You
                            </span>
                          ) : null}
                        </span>
                      </TableCell>

                      <TableCell className="px-4 py-2.5 sm:px-5">
                        <span
                          className="block truncate text-[0.95rem] text-muted-foreground"
                          title={user.email}
                        >
                          {user.email || "No email on file"}
                        </span>
                      </TableCell>

                      <TableCell className="px-4 py-2.5 sm:px-5">
                        <RoleSelect
                          user={user}
                          saving={savingRoleId === user.id}
                          onChange={updateRole}
                        />
                      </TableCell>

                      <TableCell className="px-4 py-2.5 sm:px-5">
                        <BlockButton
                          user={user}
                          saving={blockSavingId === user.id}
                          onRequestBlock={setBlockTarget}
                          onUnblock={(target) => setBlocked(target, false)}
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

      <p className="mt-3 text-xs text-muted-foreground">
        Blocking signs the user out immediately and prevents new sign-ins until
        they are unblocked. Roles take effect on the user&apos;s next request.
      </p>

      <AlertDialog
        open={Boolean(blockTarget)}
        onOpenChange={(open) => {
          if (!open && !blockSavingId) setBlockTarget(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogMedia>
              <ShieldAlertIcon aria-hidden="true" />
            </AlertDialogMedia>
            <AlertDialogTitle>Block this user?</AlertDialogTitle>
            <AlertDialogDescription>
              {blockTarget
                ? `${blockTarget.name}${
                    blockTarget.email ? ` (${blockTarget.email})` : ""
                  } will be signed out immediately and won't be able to sign in again until you unblock them.`
                : null}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setBlockTarget(null)}
              disabled={Boolean(blockSavingId)}
            >
              Keep access
            </Button>
            <AlertDialogAction
              onClick={() => {
                if (blockTarget) void setBlocked(blockTarget, true)
              }}
              disabled={Boolean(blockSavingId)}
              className="bg-red-600 text-white hover:bg-red-700"
            >
              {blockSavingId ? <Spinner /> : null}
              Block user
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
