import { Skeleton } from "@/components/ui/skeleton"

function CardSkeleton() {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-xl bg-card shadow-sm ring-1 ring-foreground/10">
      <Skeleton className="aspect-[4/3] w-full rounded-none" />
      <div className="flex flex-1 flex-col gap-3 p-4">
        <Skeleton className="h-5 w-20 rounded-full" />
        <Skeleton className="h-5 w-4/5" />
        <div className="space-y-1.5">
          <Skeleton className="h-3.5 w-full" />
          <Skeleton className="h-3.5 w-3/4" />
        </div>
        <div className="flex gap-1.5 pt-1">
          <Skeleton className="h-5 w-16 rounded-full" />
          <Skeleton className="h-5 w-14 rounded-full" />
        </div>
        <div className="mt-auto flex items-center justify-between border-t border-border/70 pt-3">
          <Skeleton className="h-6 w-20" />
          <Skeleton className="h-5 w-16 rounded-full" />
        </div>
        <Skeleton className="h-10 w-full rounded-lg" />
      </div>
    </div>
  )
}

export function MenuSkeleton() {
  return (
    <div className="bg-cream" aria-busy="true">
      <span className="sr-only">Loading menu items…</span>

      <section className="relative overflow-hidden bg-[linear-gradient(105deg,#5c1712_0%,#8e2517_30%,#c2471a_62%,#e8861e_100%)]">
        <div className="relative mx-auto w-full max-w-7xl px-4 pt-5 pb-8 sm:px-6 sm:pt-7 lg:px-8">
          <Skeleton className="h-3.5 w-36 bg-white/25" />
          <Skeleton className="mt-4 h-9 w-56 bg-white/35 sm:h-11 sm:w-72" />
          <Skeleton className="mt-3 h-4 w-full max-w-xl bg-white/20" />

          <div className="mt-5 rounded-2xl bg-white p-2 shadow-[0_22px_50px_-24px_rgba(43,24,16,0.65)] sm:p-2.5">
            <div className="grid gap-2 sm:grid-cols-2 md:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)]">
              {Array.from({ length: 4 }).map((_, index) => (
                <Skeleton key={index} className="h-11 w-full rounded-lg" />
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="flex flex-wrap gap-2">
          {[72, 118, 142, 106, 152, 138, 158, 138].map((width, index) => (
            <Skeleton
              key={index}
              className="h-9 rounded-full"
              style={{ width }}
            />
          ))}
        </div>

        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <Skeleton className="h-4 w-44" />
          <Skeleton className="h-4 w-56" />
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, index) => (
            <CardSkeleton key={index} />
          ))}
        </div>
      </div>
    </div>
  )
}
