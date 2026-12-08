"use client";

import { useEffect } from "react";
import { ErrorStateBanner } from "@/components/ui";

export default function InstitucionError({ error, reset }) {
  useEffect(() => {
    console.error("Error en portal institucional:", error);
  }, [error]);

  return (
    <div className="w-full max-w-2xl mx-auto py-8">
      <ErrorStateBanner
        title="No pudimos cargar esta vista institucional"
        message="Ocurrió un error inesperado al renderizar la sección. Intentá nuevamente."
        onRetry={() => reset()}
      />
    </div>
  );
}
