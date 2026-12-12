import type { Metadata } from "next"
import { cache } from "react"
import Link from "next/link"
import { notFound } from "next/navigation"
import { RefreshCwIcon } from "lucide-react"

import { MenuItemDetail } from "@/components/menu/menu-item-detail"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { fetchMenuItem } from "@/lib/menu-server"

const getMenuItem = cache(fetchMenuItem)

export async function generateMetadata({
  params,
}: PageProps<"/menu/[id]">): Promise<Metadata> {
  const { id } = await params
  const { item } = await getMenuItem(id)

  if (!item) {
    return {
      title: "Menu item not found | PizzaHub",
      description: "This dish is no longer available on the PizzaHub menu.",
    }
  }

  return {
    title: `${item.name} | PizzaHub`,
    description:
      item.description ??
      `Order ${item.name} for delivery from a local PizzaHub kitchen.`,
  }
}

export default async function MenuItemPage({
  params,
}: PageProps<"/menu/[id]">) {
  const { id } = await params
  const { item, error, notFound: missing } = await getMenuItem(id)

  if (missing) {
    notFound()
  }

  if (error || !item) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-cream px-4 py-10">
        <Empty className="w-full max-w-xl border border-dashed border-brand/25 bg-background">
          <EmptyHeader>
            <EmptyMedia
              variant="icon"
              className="size-14 bg-brand/10 text-brand"
            >
              <RefreshCwIcon className="size-7" aria-hidden="true" />
            </EmptyMedia>
            <EmptyTitle className="text-xl font-extrabold">
              We couldn&apos;t load this dish
            </EmptyTitle>
            <EmptyDescription className="max-w-md">
              {error ??
                "The menu service returned an unexpected response. Please try again."}
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button
              nativeButton={false}
              render={<Link href={`/menu/${id}`} />}
              className="h-10 rounded-lg bg-brand px-5 text-sm font-bold text-brand-foreground hover:bg-brand/90"
            >
              <RefreshCwIcon aria-hidden="true" />
              Try again
            </Button>
            <Button
              variant="outline"
              nativeButton={false}
              render={<Link href="/menu" />}
              className="h-10 rounded-lg px-5 text-sm font-semibold"
            >
              Back to menu
            </Button>
          </EmptyContent>
        </Empty>
      </div>
    )
  }

  return <MenuItemDetail item={item} />
}
