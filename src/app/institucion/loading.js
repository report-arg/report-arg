import { Skeleton, TableSkeleton } from "@/components/ui";

export default function InstitucionLoading() {
  return (
    <div className="w-full space-y-6" aria-busy="true" aria-label="Cargando portal institucional">
      <div className="space-y-2">
        <Skeleton variant="text" className="h-7 w-56" />
        <Skeleton variant="text" className="h-4 w-80 max-w-full" />
      </div>
      <Skeleton variant="rounded" className="h-14 w-full rounded-2xl" />
      <TableSkeleton columns={5} rows={6} />
    </div>
  );
}
