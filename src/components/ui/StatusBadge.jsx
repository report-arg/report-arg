"use client";

import { ESTADO_LABELS } from "@/utils/reclamoStatus";
import Badge from "./Badge";

// Estados que no son de reclamo (comunicados y cuentas)
const OTHER_VARIANTS = {
  "Publicado": "success",
  "Borrador": "neutral",
  "Archivado": "outline",
  "Activo": "success",
  "Inactivo": "danger",
};

/**
 * Badge de estado con punto indicador. Los estados de reclamo usan los tokens
 * --estado-* (misma fuente que el mapa y el dashboard); el resto, variantes de Badge.
 *
 * @param {Object} props
 * @param {string} props.status - 'Pendiente', 'Resuelto', 'Activo', etc.
 * @param {string} [props.label] - Texto a mostrar si difiere del estado
 * @param {boolean} [props.showDot=true]
 * @param {'sm'|'md'|'lg'} [props.size='sm']
 */
export default function StatusBadge({
  status,
  estado,
  label,
  showDot = true,
  size = "sm",
  className = "",
  style,
  ...rest
}) {
  const normalized = status || estado || "Pendiente";
  const reclamo = ESTADO_LABELS[normalized];

  return (
    <Badge
      variant={reclamo ? "default" : OTHER_VARIANTS[normalized] || "neutral"}
      size={size}
      className={className}
      style={reclamo ? { backgroundColor: reclamo.bg, color: reclamo.text, borderColor: reclamo.border, ...style } : style}
      icon={
        showDot ? <span className="w-1.5 h-1.5 rounded-full bg-current shrink-0" aria-hidden="true" /> : undefined
      }
      {...rest}
    >
      {label || normalized}
    </Badge>
  );
}
