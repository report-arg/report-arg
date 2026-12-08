import { Skeleton, KpiGridSkeleton, TableSkeleton } from "@/components/ui";

export default function AdminLoading() {
  return (
    <div className="w-full space-y-6" aria-busy="true" aria-label="Cargando panel de administración">
      <div className="space-y-2">
        <Skeleton variant="text" className="h-7 w-60" />
        <Skeleton variant="text" className="h-4 w-96 max-w-full" />
      </div>
      <KpiGridSkeleton count={4} />
      <TableSkeleton columns={5} rows={6} />
    </div>
  );
}
