"use client";

import NotificationListView from "@/components/notifications/NotificationListView";

export default function NotificacionesAdminPage() {
  return (
    <NotificationListView
      title="Notificaciones"
      description="Solicitudes institucionales, supervisión de reclamos y avisos administrativos"
      backLink="/admin"
      backLabel="Volver al Dashboard"
    />
  );
}
