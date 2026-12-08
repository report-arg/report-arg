import { Skeleton, ComunicadoGridSkeleton } from "@/components/ui";

export default function ComunicadosLoading() {
  return (
    <div className="inst-comunicados-page space-y-5" aria-busy="true" aria-label="Cargando comunicados">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <Skeleton variant="text" className="h-7 w-44" />
          <Skeleton variant="text" className="h-4 w-72 max-w-full" />
        </div>
        <Skeleton variant="rounded" className="h-10 w-44" />
      </div>
      <Skeleton variant="rounded" className="h-16 w-full rounded-2xl" />
      <ComunicadoGridSkeleton count={3} />
    </div>
  );
}
