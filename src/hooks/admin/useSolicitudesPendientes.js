"use client";

import { useEffect, useState } from "react";
import apiClient from "@/services/apiClient";

/**
 * Cantidad de solicitudes pendientes para el admin: instituciones por verificar
 * más ciudades en espera de activación. Se recalcula al navegar y cuando otra
 * vista emite "admin:solicitudes-updated".
 */
export default function useSolicitudesPendientes(pathname) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let isMounted = true;

    const cargar = () => {
      Promise.allSettled([
        apiClient.get("/admin/instituciones/stats"),
        apiClient.get("/admin/ciudades/solicitudes-activacion?estado=pendiente&agrupado=1"),
      ]).then(([resInst, resCiudades]) => {
        if (!isMounted) return;
        const instituciones =
          resInst.status === "fulfilled" && resInst.value?.data?.ok ? Number(resInst.value.data.data?.pendientes || 0) : 0;
        const stats = resCiudades.status === "fulfilled" && resCiudades.value?.data?.ok ? resCiudades.value.data.stats : null;
        const ciudades = Number(stats?.ciudades_pendientes ?? stats?.pendientes ?? 0);
        setCount(instituciones + ciudades);
      });
    };

    cargar();
    window.addEventListener("admin:solicitudes-updated", cargar);
    return () => {
      isMounted = false;
      window.removeEventListener("admin:solicitudes-updated", cargar);
    };
  }, [pathname]);

  return count;
}
