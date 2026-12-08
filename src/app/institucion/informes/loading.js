import { Skeleton, KpiGridSkeleton, ChartCardSkeleton } from "@/components/ui";

export default function InformesLoading() {
  return (
    <div className="w-full space-y-6" aria-busy="true" aria-label="Cargando informes">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <Skeleton variant="text" className="h-7 w-36" />
          <Skeleton variant="text" className="h-4 w-80 max-w-full" />
        </div>
        <Skeleton variant="rounded" className="h-10 w-40" />
      </div>
      <Skeleton variant="rounded" className="h-20 w-full rounded-xl" />
      <KpiGridSkeleton count={5} columnsClass="grid-cols-1 sm:grid-cols-2 xl:grid-cols-5" />
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <ChartCardSkeleton />
        <ChartCardSkeleton />
      </div>
    </div>
  );
}
