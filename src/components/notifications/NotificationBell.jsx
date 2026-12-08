"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { Bell, CheckCheck, ArrowRight, Loader2 } from "lucide-react";
import { toast } from "sonner";
import apiClient from "@/services/apiClient";
import { tiempoRelativo } from "@/utils/dateFormatters";
import { useNotifications } from "@/context/NotificationContext";
import Badge from "@/components/ui/Badge";
import {
  getNotificationMeta,
  REVOKED_META,
  isNotificationRevoked,
  resolveNotificationHref,
  getNotificationDisplayDate,
} from "./notificationRegistry";

export default function NotificationBell({
  notificationsLink = "/ciudadano/notificaciones",
  className = "",
  buttonClassName = "home-icon-btn relative cursor-pointer",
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

  const [isOpen, setIsOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const dropdownRef = useRef(null);

  const resolvedRole =
    session?.user?.role ||
    (pathname?.startsWith("/admin")
      ? "admin"
      : pathname?.startsWith("/institucion")
      ? "institucion"
      : "ciudadano");

  useEffect(() => {
    if (isOpen) {
      refresh({ limite: 20 });
    }
  }, [isOpen, refresh]);

  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    }
    function handleKeyDown(e) {
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handleNotificationClick = async (n, e) => {
    if (e) e.stopPropagation();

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

    setIsOpen(false);
    router.push(href);
  };

  const handleMarcarTodasLeidas = async () => {
    if (actionLoading || unreadCount === 0) return;
    setActionLoading(true);
    try {
      await markAllAsRead();
    } catch (err) {
      console.error("Error al marcar todas leídas:", err);
    } finally {
      setActionLoading(false);
    }
  };

  const recentNotifs = notifs.slice(0, 8);

  return (
    <div ref={dropdownRef} className={`relative ${className}`}>
      <button
        type="button"
        className={buttonClassName}
        title="Notificaciones"
        aria-label="Abrir panel de notificaciones"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
      >
        <Bell size={18} />
        {unreadCount > 0 && (
          <span
            className="absolute -top-1 -right-1 flex items-center justify-center min-w-[17px] h-[17px] px-1 text-[10px] font-bold text-white bg-rose-600 rounded-full shadow-xs ring-2 ring-[var(--home-card)] animate-in fade-in zoom-in"
            aria-label={`${unreadCount} notificaciones no leídas`}
          >
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div
          className="absolute right-0 top-[calc(100%+8px)] w-[min(92vw,360px)] bg-[var(--home-card)] border border-[var(--home-border)] rounded-2xl shadow-xl z-[9999] overflow-hidden animate-in fade-in slide-in-from-top-2 duration-150"
          role="dialog"
          aria-label="Notificaciones recientes"
        >
          <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--home-border)] bg-[var(--home-bg)]">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-xs font-bold text-[var(--home-text)] tracking-tight">
                Notificaciones
              </span>
              {unreadCount > 0 && (
                <Badge variant="danger" size="sm">
                  {unreadCount} nuevas
                </Badge>
              )}
            </div>

            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarcarTodasLeidas}
                disabled={actionLoading}
                className="text-[11px] font-medium text-[var(--home-primary)] hover:underline inline-flex items-center gap-1 cursor-pointer disabled:opacity-50 shrink-0"
              >
                <CheckCheck size={13} />
                <span>Marcar todas</span>
              </button>
            )}
          </div>

          <div className="max-h-[360px] overflow-y-auto divide-y divide-[var(--home-border)]">
            {loading && recentNotifs.length === 0 ? (
              <div className="py-10 flex flex-col items-center justify-center text-[var(--home-muted)] gap-2">
                <Loader2 size={18} className="animate-spin text-[var(--home-primary)]" />
                <span className="text-xs">Cargando avisos...</span>
              </div>
            ) : recentNotifs.length === 0 ? (
              <div className="py-8 px-4 text-center">
                <Bell size={22} className="mx-auto text-[var(--home-muted)] mb-2 opacity-50" />
                <p className="text-xs font-semibold text-[var(--home-text)]">
                  No tenés notificaciones nuevas.
                </p>
                <p className="text-[11px] text-[var(--home-muted)] mt-0.5">
                  Te avisaremos sobre novedades importantes.
                </p>
              </div>
            ) : (
              recentNotifs.map((n) => {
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
                    onClick={(e) => handleNotificationClick(n, e)}
                    className={`p-3.5 flex gap-3 transition-colors text-left ${
                      revoked
                        ? "bg-[var(--home-bg)]/60 opacity-75 cursor-default"
                        : n.leida
                        ? "bg-[var(--home-card)] hover:bg-[var(--home-bg)] opacity-85 cursor-pointer"
                        : "bg-blue-50/40 dark:bg-blue-950/20 hover:bg-blue-50/70 dark:hover:bg-blue-950/30 font-medium cursor-pointer"
                    }`}
                  >
                    <div className="pt-0.5 shrink-0">
                      <IconComp size={16} className={`${meta.iconClass} shrink-0`} />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-1.5 mb-0.5">
                        <p className="text-xs font-semibold text-[var(--home-text)] truncate">
                          {n.titulo}
                        </p>
                        <div className="flex items-center gap-1 shrink-0">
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
                          {!n.leida && !revoked && (
                            <span className="w-2 h-2 rounded-full bg-[var(--home-primary)] shrink-0" />
                          )}
                        </div>
                      </div>

                      <p className="text-xs text-[var(--home-text)] leading-snug line-clamp-2 opacity-90">
                        {revoked ? "Este contenido ya no está disponible." : n.mensaje}
                      </p>

                      {!revoked && motivoRechazo && (
                        <p className="text-[11px] text-rose-600 dark:text-rose-400 mt-1 line-clamp-2">
                          Motivo: {motivoRechazo}
                        </p>
                      )}

                      <div className="flex items-center justify-between gap-2 mt-2 pt-1 border-t border-[var(--home-border)]/40 text-[10px] text-[var(--home-muted)]">
                        <span>{tiempoRelativo(displayDate) || n.tiempo || "Reciente"}</span>
                        {!revoked && href && (
                          <span className="text-[var(--home-primary)] font-semibold inline-flex items-center gap-0.5">
                            {meta.actionLabel || "Ver detalle"}
                            <ArrowRight size={10} />
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {notificationsLink && (
            <div className="p-2.5 bg-[var(--home-bg)] border-t border-[var(--home-border)] text-center">
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  router.push(notificationsLink);
                }}
                className="w-full py-1.5 px-3 rounded-lg text-xs font-semibold text-[var(--home-primary)] hover:bg-[var(--home-card)] transition-colors cursor-pointer text-center inline-flex items-center justify-center gap-1.5"
              >
                <span>Ver todas las notificaciones</span>
                <ArrowRight size={12} />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
