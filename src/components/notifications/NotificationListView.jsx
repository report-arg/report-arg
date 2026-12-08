"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { Bell, CheckCheck, ArrowRight, Loader2 } from "lucide-react";
import { toast } from "sonner";
import apiClient from "@/services/apiClient";
import EmptyState from "@/components/ui/EmptyState";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { tiempoRelativo } from "@/utils/dateFormatters";
import PageHeader from "@/components/layout/PageHeader";
import { useNotifications } from "@/context/NotificationContext";
import {
  getNotificationMeta,
  REVOKED_META,
  isNotificationRevoked,
  resolveNotificationHref,
  getNotificationDisplayDate,
} from "./notificationRegistry";

export default function NotificationListView({
  title = "Notificaciones",
  description = "Avisos sobre cambios de estado en tus reportes y actualizaciones institucionales",
  backLink = "/ciudadano/reclamos",
  backLabel = "Ir a Mis reclamos",
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session } = useSession();

  const {
    notifs,
    unreadCount,
    loading,
    refresh,
    markAsRead,
    markAllAsRead,
    markLocalAsRevoked,
  } = useNotifications();

  const [filtro, setFiltro] = useState("todas"); // 'todas' | 'no_leidas' | 'leidas'
  const [markingAll, setMarkingAll] = useState(false);

  const resolvedRole =
    session?.user?.role ||
    (pathname?.startsWith("/admin")
      ? "admin"
      : pathname?.startsWith("/institucion")
      ? "institucion"
      : "ciudadano");

  useEffect(() => {
    refresh({ limite: 50, filtro });
  }, [filtro, refresh]);

  const notificacionesFiltradas = useMemo(() => {
    if (filtro === "no_leidas") {
      return notifs.filter((n) => !n.leida && !isNotificationRevoked(n));
    }
    if (filtro === "leidas") {
      return notifs.filter((n) => n.leida);
    }
    return notifs;
  }, [notifs, filtro]);

  const handleNotificationClick = async (n) => {
    if (!n.leida) {
      markAsRead(n.id).catch((err) => console.error("Error al marcar leída:", err));
    }

    if (isNotificationRevoked(n)) {
      toast.info("Este contenido ya no está disponible");
      return;
    }

    const href = resolveNotificationHref(n, resolvedRole);
    if (!href) return;

    if (n.id_reclamo) {
      try {
        await apiClient.get(`/reclamos/${n.id_reclamo}`);
      } catch (err) {
        if (err?.response?.status === 404) {
          markLocalAsRevoked(n.id);
          toast.info("Este contenido ya no está disponible");
          return;
        }
      }
    }

    router.push(href);
  };

  const handleMarcarTodasLeidas = async () => {
    if (markingAll || unreadCount === 0) return;
    setMarkingAll(true);
    try {
      await markAllAsRead();
    } catch (err) {
      console.error("Error al marcar todas leídas:", err);
    } finally {
      setMarkingAll(false);
    }
  };

  return (
    <div className="w-full">
      <PageHeader
        title={title}
        description={description}
        action={
          unreadCount > 0 ? (
            <Button
              variant="outline"
              size="sm"
              onClick={handleMarcarTodasLeidas}
              loading={markingAll}
              leftIcon={<CheckCheck size={14} className="text-primary" />}
            >
              Marcar todas como leídas
            </Button>
          ) : null
        }
      />

      <div className="flex flex-wrap items-center gap-2 mb-5">
        <Button
          variant={filtro === "todas" ? "primary" : "outline"}
          size="sm"
          onClick={() => setFiltro("todas")}
        >
          Todas
        </Button>
        <Button
          variant={filtro === "no_leidas" ? "primary" : "outline"}
          size="sm"
          onClick={() => setFiltro("no_leidas")}
        >
          <span>No leídas</span>
          {unreadCount > 0 && (
            <span
              className={`ml-1.5 px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                filtro === "no_leidas"
                  ? "bg-white text-[var(--home-primary)]"
                  : "bg-rose-100 text-rose-600 dark:bg-rose-950 dark:text-rose-400"
              }`}
            >
              {unreadCount}
            </span>
          )}
        </Button>
        <Button
          variant={filtro === "leidas" ? "primary" : "outline"}
          size="sm"
          onClick={() => setFiltro("leidas")}
        >
          Leídas
        </Button>
      </div>

      {loading && notificacionesFiltradas.length === 0 ? (
        <div className="py-16 flex flex-col items-center justify-center text-[var(--home-muted)] gap-2">
          <Loader2 size={24} className="animate-spin text-[var(--home-primary)]" />
          <span className="text-xs">Cargando notificaciones...</span>
        </div>
      ) : notificacionesFiltradas.length === 0 ? (
        <EmptyState
          title={
            filtro === "no_leidas"
              ? "No tenés notificaciones pendientes"
              : "No hay notificaciones para mostrar"
          }
          description={
            filtro === "no_leidas"
              ? "Estás al día con todas las novedades."
              : "Te avisaremos cuando haya novedades relevantes en la plataforma."
          }
          actionLabel={backLabel}
          onAction={() => router.push(backLink)}
          icon={Bell}
        />
      ) : (
        <div className="space-y-3">
          {notificacionesFiltradas.map((n) => {
            const revoked = isNotificationRevoked(n);
            const meta = revoked ? REVOKED_META : getNotificationMeta(n.tipo);
            const IconComp = meta.icon;
            const rollupCount = Number(n.rollup?.count || 0);
            const motivoRechazo =
              n.tipo === "INSTITUTION_REJECTED"
                ? n.metadata?.motivo || n.metadata?.motivoRechazo
                : null;
            const displayDate = getNotificationDisplayDate(n);
            const href = resolveNotificationHref(n, resolvedRole);

            return (
              <div
                key={n.id}
                onClick={() => handleNotificationClick(n)}
                className={`p-4 rounded-xl border transition-all ${
                  revoked
                    ? "bg-[var(--home-bg)]/60 border-[var(--home-border)] opacity-75 cursor-default"
                    : n.leida
                    ? "bg-[var(--home-card)] border-[var(--home-border)] opacity-85 hover:opacity-100 cursor-pointer"
                    : "bg-blue-50/50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-900/50 shadow-xs cursor-pointer"
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="pt-0.5 shrink-0">
                    <IconComp size={18} className={`${meta.iconClass} shrink-0`} />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                      <div className="flex items-center gap-2 min-w-0">
                        <p className="text-xs font-bold text-[var(--home-text)] truncate">
                          {n.titulo}
                        </p>
                        {rollupCount > 1 && !revoked && (
                          <Badge variant="primary" size="sm">
                            +{rollupCount - 1}
                          </Badge>
                        )}
                        {revoked && (
                          <Badge variant="neutral" size="sm">
                            Caducada
                          </Badge>
                        )}
                      </div>
                      <span className="text-[11px] text-[var(--home-muted)] shrink-0">
                        {tiempoRelativo(displayDate) || n.tiempo || "Reciente"}
                      </span>
                    </div>

                    <p className="text-xs text-[var(--home-text)] leading-relaxed opacity-90">
                      {revoked ? "Este contenido ya no está disponible." : n.mensaje}
                    </p>

                    {!revoked && motivoRechazo && (
                      <div className="mt-2 px-3 py-2 rounded-lg bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50">
                        <p className="text-xs text-rose-700 dark:text-rose-300 m-0">
                          <span className="font-semibold">Motivo de rechazo:</span> {motivoRechazo}
                        </p>
                      </div>
                    )}

                    {!revoked && href && (
                      <div className="mt-3 pt-2 border-t border-[var(--home-border)]/60 flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold text-[var(--home-primary)] inline-flex items-center gap-1 hover:underline">
                          {meta.actionLabel || "Ver detalle"}
                          <ArrowRight size={12} />
                        </span>

                        {!n.leida && (
                          <Badge variant="primary" size="sm">
                            Nueva
                          </Badge>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
