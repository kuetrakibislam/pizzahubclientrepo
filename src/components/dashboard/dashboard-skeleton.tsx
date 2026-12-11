import { Skeleton } from "@/components/ui/skeleton"

export function DashboardSkeleton() {
  return (
    <div className="min-h-dvh bg-cream lg:py-4">
      <div className="mx-auto flex min-h-dvh w-full max-w-[1500px] gap-6 lg:min-h-[calc(100dvh-2rem)] lg:px-4">
        <aside className="hidden w-60 shrink-0 self-start rounded-xl bg-[#3a2a22] p-4 py-6 lg:block xl:w-64">
          <div className="flex items-center gap-2 px-2">
            <Skeleton className="size-8 rounded-full bg-white/20" />
            <Skeleton className="h-5 w-24 bg-white/20" />
          </div>
          <div className="mt-10 space-y-2">
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton key={index} className="h-8 w-full bg-white/10" />
            ))}
          </div>
        </aside>

        <div className="flex-1 px-4 py-8 sm:px-6 lg:px-2">
          <Skeleton className="h-3 w-28" />
          <Skeleton className="mt-3 h-8 w-56" />
          <Skeleton className="mt-2 h-4 w-80 max-w-full" />
          <Skeleton className="mt-6 h-28 w-full rounded-xl" />
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <Skeleton key={index} className="h-24 rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
