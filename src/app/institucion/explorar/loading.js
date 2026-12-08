import { Skeleton, FeedCardSkeleton } from "@/components/ui";

export default function InstitucionExplorarLoading() {
  return (
    <div className="w-full space-y-4" aria-busy="true" aria-label="Cargando explorador">
      <div className="space-y-2">
        <Skeleton variant="text" className="h-7 w-48" />
        <Skeleton variant="text" className="h-4 w-80 max-w-full" />
      </div>
      <Skeleton variant="rounded" className="h-11 w-full rounded-2xl" />
      <FeedCardSkeleton count={3} withMedia={true} />
    </div>
  );
}
