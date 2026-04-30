import { Skeleton } from "@/components/ui/skeleton";

export function HomeSectionsSkeleton() {
  return (
    <section className="bg-lavender-dim px-6 py-24">
      <div className="mx-auto max-w-7xl space-y-6">
        <Skeleton className="h-6 w-32 rounded-full" />
        <Skeleton className="h-12 w-full max-w-xl" />
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          <Skeleton className="h-56 w-full" />
          <Skeleton className="h-56 w-full" />
          <Skeleton className="h-56 w-full" />
          <Skeleton className="h-56 w-full" />
        </div>
      </div>
    </section>
  );
}
