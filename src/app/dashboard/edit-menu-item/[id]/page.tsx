import type { Metadata } from "next"
import { Suspense } from "react"
import { headers } from "next/headers"
import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import { ArrowLeftIcon, TriangleAlertIcon } from "lucide-react"

import { AddMenuItemForm } from "@/components/dashboard/add-menu-item-form"
import { normalizeDashboardRole } from "@/components/dashboard/nav"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { auth } from "@/lib/auth"
import { normalizeMenuItem, type RawMenuItem } from "@/lib/menu-normalize"
import type { MenuItem } from "@/lib/menu"

export const metadata: Metadata = {
  title: "Update Menu Item | PizzaHub",
  description: "Edit a dish on your PizzaHub restaurant menu.",
  robots: { index: false, follow: false },
}

const OBJECT_ID_PATTERN = /^[a-f\d]{24}$/i

function serverBaseUrl() {
  return process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:5000"
}

function EditMenuItemSkeleton() {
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

async function EditMenuItemGate({ id }: { id: string }) {
  if (!OBJECT_ID_PATTERN.test(id)) {
    notFound()
  }

  const requestHeaders = await headers()
  const session = await auth.api.getSession({ headers: requestHeaders })
  const signInCallback = `/dashboard/edit-menu-item/${id}`

  if (!session) {
    redirect(`/sign-in?callbackUrl=${encodeURIComponent(signInCallback)}`)
  }

  if (normalizeDashboardRole(session.user.role) === "customer") {
    redirect("/dashboard")
  }

  const tokenResult = await auth.api.getToken({ headers: requestHeaders })
  const token = tokenResult?.token

  if (!token) {
    redirect(`/sign-in?callbackUrl=${encodeURIComponent(signInCallback)}`)
  }

  let item: MenuItem | null = null
  let loadFailed = false
  let status: number | null = null
  let data: unknown = null

  try {
    const response = await fetch(`${serverBaseUrl()}/menuitems/${id}/edit`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    })

    status = response.status

    if (response.ok) {
      data = await response.json()
    }
  } catch {
    loadFailed = true
  }

  if (status === 401) {
    redirect(`/sign-in?callbackUrl=${encodeURIComponent(signInCallback)}`)
  }

  if (
    status === 403 ||
    status === 404 ||
    (status !== null &&
      status >= 200 &&
      status < 300 &&
      (!data || typeof data !== "object" || Array.isArray(data)))
  ) {
    notFound()
  }

  if (
    !loadFailed &&
    status !== null &&
    (status < 200 || status >= 300)
  ) {
    loadFailed = true
  }

  if (!loadFailed && data && typeof data === "object" && !Array.isArray(data)) {
    item = normalizeMenuItem(data as RawMenuItem, 0)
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
          Edit the details customers see for this dish. Only you — or an admin —
          can change it; the server re-checks ownership on every save.
        </p>

        {loadFailed || !item ? (
          <Alert variant="destructive" className="mt-6 bg-destructive/5">
            <TriangleAlertIcon />
            <AlertDescription>
              We couldn&apos;t load this menu item right now. Please check your
              connection and try again from My Menu Items.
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

export default async function EditMenuItemPage({
  params,
}: PageProps<"/dashboard/edit-menu-item/[id]">) {
  const { id } = await params

  return (
    <Suspense fallback={<EditMenuItemSkeleton />}>
      <EditMenuItemGate id={id} />
    </Suspense>
  )
}
