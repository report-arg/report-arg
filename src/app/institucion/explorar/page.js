"use client";

import { Suspense } from "react";
import ExploreView from "@/components/explorar/ExploreView";
import { FeedCardSkeleton } from "@/components/ui";

export default function InstitucionExplorarPage() {
  return (
    <Suspense fallback={<FeedCardSkeleton count={3} withMedia={true} />}>
      <ExploreView />
    </Suspense>
  );
}
