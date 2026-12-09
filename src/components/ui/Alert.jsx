"use client";

import { AlertTriangle, CheckCircle2, Info, XCircle } from "lucide-react";
import { cn } from "@/utils/cn";

const TONES = {
  info: { classes: "bg-info-subtle border-info-border text-info", Icon: Info },
  success: { classes: "bg-success-subtle border-success-border text-success", Icon: CheckCircle2 },
  warning: { classes: "bg-warning-subtle border-warning-border text-warning", Icon: AlertTriangle },
  danger: { classes: "bg-danger-subtle border-danger-border text-danger", Icon: XCircle },
};

/**
 * Mensaje en línea con tono semántico. `danger` se anuncia como alerta;
 * el resto, como estado.
 *
 * @param {Object} props
 * @param {'info'|'success'|'warning'|'danger'} [props.tone='info']
 * @param {React.ReactNode} [props.title]
 * @param {React.ReactNode} [props.action] - Botón u otra acción a la derecha
 */
export default function Alert({ tone = "info", title, action, className = "", children }) {
  const { classes, Icon } = TONES[tone] || TONES.info;
  return (
    <div
      role={tone === "danger" ? "alert" : "status"}
      className={cn("flex flex-col sm:flex-row sm:items-center gap-3 p-4 rounded-card border", classes, className)}
    >
      <div className="flex items-start gap-3 flex-1 min-w-0">
        <Icon size={18} className="shrink-0 mt-0.5" aria-hidden="true" />
        <div className="min-w-0">
          {title && <p className="text-label text-fg m-0">{title}</p>}
          {children && <div className="text-body-sm text-fg-secondary mt-0.5">{children}</div>}
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
