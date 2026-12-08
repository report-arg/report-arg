import {
  Bell,
  CheckCircle2,
  Clock,
  XCircle,
  MessageSquare,
  Building2,
  Users,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
} from "lucide-react";

function resolveClaimHref(notif, role) {
  if (!notif?.id_reclamo) return null;
  if (role === "institucion") return `/institucion/reclamos/${notif.id_reclamo}`;
  if (role === "admin") return `/admin/reclamos/${notif.id_reclamo}`;
  return `/ciudadano/reclamos/${notif.id_reclamo}`;
}

/**
 * Diccionario declarativo por tipo de notificación para el frontend.
 * Evita dispersar `switch` en campana, listado y futuros módulos.
 */
export const NOTIFICATION_UI_REGISTRY = Object.freeze({
  CLAIM_STATUS_CHANGED: {
    icon: Clock,
    iconClass: "text-[var(--home-primary)]",
    badgeColor: "info",
    label: "Estado de reclamo",
    actionLabel: "Ver reclamo",
    resolveHref: resolveClaimHref,
  },
  CLAIM_RESOLVED: {
    icon: CheckCircle2,
    iconClass: "text-emerald-500",
    badgeColor: "success",
    label: "Resuelto",
    actionLabel: "Ver reclamo",
    resolveHref: resolveClaimHref,
  },
  CLAIM_CANCELLED: {
    icon: XCircle,
    iconClass: "text-rose-500",
    badgeColor: "danger",
    label: "Cancelado",
    actionLabel: "Ver reclamo",
    resolveHref: resolveClaimHref,
  },
  CLAIM_UPDATE: {
    icon: MessageSquare,
    iconClass: "text-blue-500",
    badgeColor: "info",
    label: "Novedad",
    actionLabel: "Ver reclamo",
    resolveHref: resolveClaimHref,
  },
  CLAIM_REASSIGNED: {
    icon: Building2,
    iconClass: "text-amber-500",
    badgeColor: "warning",
    label: "Reasignado",
    actionLabel: "Ver reclamo",
    resolveHref: resolveClaimHref,
  },
  CLAIM_ASSIGNED: {
    icon: Building2,
    iconClass: "text-indigo-500",
    badgeColor: "primary",
    label: "Asignado",
    actionLabel: "Ver reclamo",
    resolveHref: resolveClaimHref,
  },
  CLAIM_REOPENED: {
    icon: Clock,
    iconClass: "text-amber-600",
    badgeColor: "warning",
    label: "Reabierto",
    actionLabel: "Ver reclamo",
    resolveHref: resolveClaimHref,
  },
  CLAIM_SUPPORT: {
    icon: Users,
    iconClass: "text-amber-500",
    badgeColor: "warning",
    label: "Apoyo vecinal",
    actionLabel: "Ver reclamo",
    resolveHref: resolveClaimHref,
  },
  INSTITUTION_REGISTERED: {
    icon: Building2,
    iconClass: "text-indigo-500",
    badgeColor: "primary",
    label: "Solicitud institucional",
    actionLabel: "Revisar solicitud",
    resolveHref: (notif, role) => {
      if (role === "admin") {
        return notif?.id_institucion
          ? `/admin/solicitudes?institucion=${notif.id_institucion}`
          : "/admin/solicitudes";
      }
      return "/institucion";
    },
  },
  INSTITUTION_VERIFIED: {
    icon: ShieldCheck,
    iconClass: "text-emerald-500",
    badgeColor: "success",
    label: "Institución verificada",
    actionLabel: "Ir al portal",
    resolveHref: (_notif, role) => (role === "admin" ? "/admin/institutions" : "/institucion"),
  },
  INSTITUTION_REJECTED: {
    icon: ShieldAlert,
    iconClass: "text-rose-500",
    badgeColor: "danger",
    label: "Solicitud rechazada",
    actionLabel: "Ver detalles",
    resolveHref: (_notif, role) => (role === "admin" ? "/admin/solicitudes" : "/institucion"),
  },
  GENERAL: {
    icon: Bell,
    iconClass: "text-[var(--home-primary)]",
    badgeColor: "neutral",
    label: "Aviso",
    actionLabel: "Ver detalle",
    resolveHref: (notif) => notif?.metadata?.targetPath || null,
  },
});

export const REVOKED_META = Object.freeze({
  icon: AlertTriangle,
  iconClass: "text-text-muted",
  badgeColor: "neutral",
  label: "Caducada",
});

export function getNotificationMeta(tipo) {
  return NOTIFICATION_UI_REGISTRY[tipo] || NOTIFICATION_UI_REGISTRY.GENERAL;
}

export function isNotificationRevoked(notif) {
  if (!notif) return false;
  return (
    notif.status === "REVOKED" ||
    Boolean(notif.is_stale) ||
    notif.recursoDisponible === false
  );
}

export function resolveNotificationHref(notif, role) {
  if (!notif || isNotificationRevoked(notif)) return null;
  if (notif.targetPath) return notif.targetPath;
  if (notif.metadata?.targetPath) return notif.metadata.targetPath;
  const meta = getNotificationMeta(notif.tipo);
  return meta.resolveHref(notif, role);
}

export function getNotificationDisplayDate(notif) {
  if (!notif) return null;
  if (isNotificationRevoked(notif)) {
    return notif.metadata?.firstCreatedAt || notif.fecha_creacion || notif.fecha;
  }
  return (
    notif.metadata?.lastRollupAt ||
    notif.fecha_modificacion ||
    notif.fecha_creacion ||
    notif.fecha
  );
}
