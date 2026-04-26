import { Skeleton } from "@/components/ui/skeleton";

export function DiscoverPageSkeleton() {
  return (
    <main className="min-h-screen bg-surface px-6 pb-24 pt-32 lg:pt-36 xl:pt-48">
      <div className="mx-auto max-w-7xl space-y-10">
        <section className="rounded-3xl bg-surface-white p-8 md:p-12">
          <Skeleton className="mb-4 h-6 w-40 rounded-full" />
          <Skeleton className="mb-4 h-12 w-full max-w-2xl" />
          <Skeleton className="h-12 w-40 rounded-full" />
        </section>

        <section className="space-y-4">
          <Skeleton className="h-8 w-56" />
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-28 w-full" />
          </div>
        </section>

        <section className="space-y-4">
          <Skeleton className="h-8 w-48" />
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            <Skeleton className="h-64 w-full" />
            <Skeleton className="h-64 w-full" />
            <Skeleton className="h-64 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
        </section>
      </div>
    </main>
  );
}
