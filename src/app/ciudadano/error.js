"use client";

import { useEffect } from "react";
import { ErrorStateBanner } from "@/components/ui";

export default function CiudadanoError({ error, reset }) {
  useEffect(() => {
    console.error("Error en segmento ciudadano:", error);
  }, [error]);

  return (
    <div className="w-full max-w-2xl mx-auto py-8">
      <ErrorStateBanner
        title="Ocurrió un problema inesperado"
        message="No pudimos mostrar esta sección correctamente. Podés intentar recargarla."
        onRetry={() => reset()}
      />
    </div>
  );
}
