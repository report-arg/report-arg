import { Skeleton, KpiGridSkeleton, TableSkeleton } from "@/components/ui";

export default function AdminCiudadesLoading() {
  return (
    <div className="w-full space-y-6" aria-busy="true" aria-label="Cargando ciudades">
      <div className="space-y-2">
        <Skeleton variant="text" className="h-7 w-52" />
        <Skeleton variant="text" className="h-4 w-80 max-w-full" />
      </div>
      <KpiGridSkeleton count={4} columnsClass="grid-cols-2 lg:grid-cols-4" />
      <TableSkeleton columns={5} rows={6} hasMobileCards={false} />
    </div>
  );
}
