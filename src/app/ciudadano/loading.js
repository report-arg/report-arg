import { Skeleton, ReclamoCardSkeleton } from "@/components/ui";

export default function CiudadanoLoading() {
  return (
    <div className="w-full space-y-6" aria-busy="true" aria-label="Cargando sección ciudadana">
      <div className="space-y-2">
        <Skeleton variant="text" className="h-7 w-52" />
        <Skeleton variant="text" className="h-4 w-80 max-w-full" />
      </div>
      <Skeleton variant="rounded" className="h-12 w-full rounded-2xl" />
      <ReclamoCardSkeleton count={3} />
    </div>
  );
}
