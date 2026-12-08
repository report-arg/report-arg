"use client";

import NotificationListView from "@/components/notifications/NotificationListView";
import { useCiudadanoCiudad } from "@/context/CiudadanoCiudadContext";

export default function NotificacionesCiudadanoPage() {
  const { esVisitante } = useCiudadanoCiudad();

  return (
    <NotificationListView
      title="Notificaciones"
      description="Avisos sobre cambios de estado en tus reclamos y actualizaciones institucionales"
      backLink={esVisitante ? "/ciudadano" : "/ciudadano/reclamos"}
      backLabel={esVisitante ? "Volver al inicio" : "Ir a Mis reclamos"}
    />
  );
}
