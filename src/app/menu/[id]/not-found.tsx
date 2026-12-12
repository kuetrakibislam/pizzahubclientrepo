import Link from "next/link"
import { ArrowLeftIcon, PizzaIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"

export default function MenuItemNotFound() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-cream px-4 py-10">
      <Empty className="w-full max-w-xl border border-dashed border-brand/25 bg-background">
        <EmptyHeader>
          <EmptyMedia
            variant="icon"
            className="size-16 bg-peach text-brand"
          >
            <PizzaIcon className="size-8" aria-hidden="true" />
          </EmptyMedia>
          <EmptyTitle className="text-2xl font-extrabold">
            This dish is off the menu
          </EmptyTitle>
          <EmptyDescription className="max-w-md">
            The item may have been removed, rejected, or the link is incorrect.
            Browse the menu to find something else you&apos;ll love.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button
            nativeButton={false}
            render={<Link href="/menu" />}
            className="h-10 rounded-lg bg-brand px-5 text-sm font-bold text-brand-foreground hover:bg-brand/90"
          >
            <ArrowLeftIcon aria-hidden="true" />
            Browse menu
          </Button>
        </EmptyContent>
      </Empty>
    </div>
  )
}
