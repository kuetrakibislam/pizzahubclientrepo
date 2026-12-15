"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import { ArrowLeftIcon, TriangleAlertIcon } from "lucide-react"

import { AddMenuItemForm } from "@/components/dashboard/add-menu-item-form"
import { normalizeDashboardRole } from "@/components/dashboard/nav"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { ApiError, apiFetch } from "@/lib/api"
import { useSession } from "@/lib/auth-client"
import { normalizeMenuItem, type RawMenuItem } from "@/lib/menu-normalize"
import type { MenuItem } from "@/lib/menu"

const OBJECT_ID_PATTERN = /^[a-f\d]{24}$/i

function BackToMenuItemsButton() {
  return (
    <Button
      variant="ghost"
      size="sm"
      nativeButton={false}
      render={<Link href="/dashboard?section=my-menu-items" />}
      className="h-9 rounded-lg px-2 text-brand hover:bg-brand/5 hover:text-brand"
    >
      <ArrowLeftIcon aria-hidden="true" />
      Back to My Menu Items
    </Button>
  )
}

export default function EditMenuItemPage() {
  const router = useRouter()
  const params = useParams<{ id: string }>()
  const id = typeof params.id === "string" ? params.id : ""
  const invalidId = !OBJECT_ID_PATTERN.test(id)

  const { data: session, isPending: sessionPending } = useSession()
  const [item, setItem] = useState<MenuItem | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  const role = normalizeDashboardRole(session?.user?.role)
  const accountId = session?.user?.id ?? null

  useEffect(() => {
    if (sessionPending) return

    if (!accountId) {
      router.replace(
        `/sign-in?callbackUrl=${encodeURIComponent(
          `/dashboard/edit-menu-item/${id}`
        )}`
      )
      return
    }

    if (role === "customer") {
      router.replace("/dashboard")
    }
  }, [accountId, id, role, router, sessionPending])

  useEffect(() => {
    if (sessionPending || !accountId || role === "customer" || invalidId) return

    const controller = new AbortController()
    let active = true

    async function load() {
      try {
        const data = await apiFetch<RawMenuItem>(
          `/menuitems/${id}/edit`,
          { signal: controller.signal }
        )
        if (!active) return
        setItem(normalizeMenuItem(data, 0))
        setLoadError(null)
      } catch (requestError) {
        if (!active || controller.signal.aborted) return

        if (requestError instanceof ApiError && requestError.status === 401) {
          router.replace(
            `/sign-in?callbackUrl=${encodeURIComponent(
              `/dashboard/edit-menu-item/${id}`
            )}`
          )
          return
        }

        setLoadError(
          requestError instanceof Error
            ? requestError.message
            : "We couldn't load this menu item right now."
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
  }, [accountId, id, invalidId, role, router, sessionPending])

  if (sessionPending || (!invalidId && loading)) {
    return (
      <div className="min-h-dvh bg-cream" aria-busy="true">
        <span className="sr-only">Loading your menu item…</span>
        <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 lg:py-8">
          <Skeleton className="h-8 w-40" />
          <Skeleton className="mt-6 h-3 w-32" />
          <Skeleton className="mt-3 h-8 w-64 max-w-full" />
          <Skeleton className="mt-2 h-4 w-96 max-w-full" />
          <Skeleton className="mt-6 h-96 w-full rounded-xl" />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-dvh bg-cream">
      <div className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 lg:py-8">
        <BackToMenuItemsButton />

        <p className="mt-4 text-[0.7rem] font-bold tracking-[0.2em] text-brand uppercase">
          Vendor dashboard
        </p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
          Update Menu Item
        </h1>
        <p className="mt-1 text-sm text-muted-foreground sm:text-base">
          Edit the details customers see for this dish. Saving sends it back for
          admin approval before it goes live again.
        </p>

        {invalidId ? (
          <Alert variant="destructive" className="mt-6 bg-destructive/5">
            <TriangleAlertIcon />
            <AlertDescription>
              This menu item id is not valid.
            </AlertDescription>
            <div className="mt-3 flex">
              <BackToMenuItemsButton />
            </div>
          </Alert>
        ) : loadError || !item ? (
          <Alert variant="destructive" className="mt-6 bg-destructive/5">
            <TriangleAlertIcon />
            <AlertDescription>
              {loadError ??
                "We couldn't load this menu item right now. Please try again from My Menu Items."}
            </AlertDescription>
            <div className="mt-3 flex">
              <BackToMenuItemsButton />
            </div>
          </Alert>
        ) : (
          <AddMenuItemForm item={item} />
        )}
      </div>
    </div>
  )
}
