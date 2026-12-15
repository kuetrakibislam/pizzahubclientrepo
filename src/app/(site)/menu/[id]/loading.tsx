import { Skeleton } from "@/components/ui/skeleton"

export default function MenuItemLoading() {
  return (
    <div className="bg-cream" aria-busy="true">
      <span className="sr-only">Loading menu item details…</span>

      <div className="mx-auto w-full max-w-7xl px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
        <Skeleton className="h-3.5 w-52" />
        <Skeleton className="mt-3 h-4 w-32" />

        <div className="mt-4 grid gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-8">
          <Skeleton className="aspect-[4/3] w-full rounded-2xl" />

          <div className="flex flex-col gap-5">
            <div className="space-y-3">
              <div className="flex gap-2">
                <Skeleton className="h-6 w-20 rounded-full" />
                <Skeleton className="h-6 w-24 rounded-full" />
              </div>
              <Skeleton className="h-9 w-4/5" />
              <Skeleton className="h-8 w-36" />
              <div className="space-y-1.5">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
              </div>
            </div>

            <Skeleton className="h-24 w-full rounded-xl" />

            <div className="rounded-xl bg-card p-5 ring-1 ring-foreground/10">
              <Skeleton className="h-6 w-40" />
              <Skeleton className="mt-4 h-12 w-full rounded-lg" />
              <div className="mt-4 space-y-4">
                <Skeleton className="h-11 w-full rounded-lg" />
                <Skeleton className="h-11 w-full rounded-lg" />
                <Skeleton className="h-20 w-full rounded-lg" />
                <Skeleton className="h-11 w-full rounded-lg" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
