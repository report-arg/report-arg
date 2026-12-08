"use client";

import { useEffect } from "react";
import { ErrorStateBanner } from "@/components/ui";

export default function AdminError({ error, reset }) {
  useEffect(() => {
    console.error("Error en panel administrativo:", error);
  }, [error]);

  return (
    <div className="w-full max-w-2xl mx-auto py-8">
      <ErrorStateBanner
        title="Error en el panel administrativo"
        message="No se pudo completar la operación en esta vista. Intentá recargar la sección."
        onRetry={() => reset()}
      />
    </div>
  );
}
