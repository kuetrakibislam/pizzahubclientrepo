"use client"

import Link from "next/link"
import { RefreshCwIcon, TriangleAlertIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"

export default function MenuItemError({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-cream px-4 py-10">
      <Empty className="w-full max-w-xl border border-dashed border-brand/25 bg-background">
        <EmptyHeader>
          <EmptyMedia
            variant="icon"
            className="size-14 bg-destructive/10 text-destructive"
          >
            <TriangleAlertIcon className="size-7" aria-hidden="true" />
          </EmptyMedia>
          <EmptyTitle className="text-xl font-extrabold">
            Something went wrong
          </EmptyTitle>
          <EmptyDescription className="max-w-md">
            We hit an unexpected problem while loading this dish. Try again, or
            head back to the full menu.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button
            onClick={reset}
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
