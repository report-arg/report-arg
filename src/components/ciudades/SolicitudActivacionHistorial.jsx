"use client";

import { History, Clock, CheckCircle2, XCircle } from "lucide-react";
import Badge from "@/components/ui/Badge";
import { formatearFecha } from "@/utils/dateFormatters";

const ESTADO_BADGE = {
  pendiente: { label: "Pendiente", variant: "warning", Icon: Clock },
  aprobada: { label: "Aprobada", variant: "success", Icon: CheckCircle2 },
  rechazada: { label: "Rechazada", variant: "danger", Icon: XCircle },
};

export default function SolicitudActivacionHistorial({ historial = [] }) {
  if (!Array.isArray(historial) || historial.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="Historial de solicitudes"
      className="rounded-2xl bg-surface border border-border shadow-xs p-5 sm:p-6 space-y-3"
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-xs sm:text-sm font-bold text-fg m-0 flex items-center gap-2">
          <History size={15} className="text-primary-fg" />
          <span>Historial de tus solicitudes para esta localidad</span>
        </h3>
        <span className="text-xs font-semibold text-fg-muted">
          {historial.length} {historial.length === 1 ? "registro" : "registros"}
        </span>
      </div>

      <div className="divide-y divide-border">
        {historial.map((item) => {
          const cfg = ESTADO_BADGE[item.estado] || ESTADO_BADGE.pendiente;
          const StatusIcon = cfg.Icon;
          return (
            <div key={item.id || item.id_solicitud} className="py-3 first:pt-1 last:pb-0 space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={cfg.variant} size="sm" icon={<StatusIcon size={12} />}>
                    {cfg.label}
                  </Badge>
                  <span className="text-xs font-semibold text-fg">
                    {item.tipo_solicitud === "reactivacion"
                      ? "Solicitud de reactivación"
                      : "Solicitud de activación"}
                  </span>
                  {Number(item.postula_principal) === 1 && (
                    <Badge variant="primary" size="sm">
                      Postulación a principal
                    </Badge>
                  )}
                </div>
                {item.fecha_creacion && (
                  <span className="text-xs text-fg-muted">
                    {formatearFecha(item.fecha_creacion)}
                  </span>
                )}
              </div>

              {item.comentario && (
                <p className="text-xs text-fg-secondary m-0 leading-relaxed">
                  Tu mensaje: “{item.comentario}”
                </p>
              )}

              {item.estado === "rechazada" && item.motivo_rechazo && (
                <div className="p-2.5 rounded-xl bg-danger-subtle/70 border border-danger-border/80 text-xs text-danger">
                  <span className="font-bold text-danger">Motivo del rechazo: </span>
                  {item.motivo_rechazo}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

