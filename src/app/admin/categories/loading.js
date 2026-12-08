import { Skeleton, KpiGridSkeleton, TableSkeleton } from "@/components/ui";

export default function AdminCategoriesLoading() {
  return (
    <div className="w-full space-y-6" aria-busy="true" aria-label="Cargando categorías">
      <div className="space-y-2">
        <Skeleton variant="text" className="h-7 w-52" />
        <Skeleton variant="text" className="h-4 w-80 max-w-full" />
      </div>
      <KpiGridSkeleton count={3} columnsClass="grid-cols-1 sm:grid-cols-3" />
      <TableSkeleton columns={5} rows={5} hasMobileCards={false} />
    </div>
  );
}
