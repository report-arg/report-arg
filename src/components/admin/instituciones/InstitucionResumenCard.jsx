"use client";

import { MapPin, Mail, Eye, Star } from "lucide-react";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import InstitucionAvatar from "./InstitucionAvatar";

/**
 * Tarjeta compacta y visualmente destacada para identificar claramente
 * sobre qué institución se va a realizar una acción administrativa (verificar, rechazar, etc.).
 */
export default function InstitucionResumenCard({
  institucion,
  onVerDetalle = null,
  variant = "neutral",
}) {
  if (!institucion) return null;

  const variantClasses =
    variant === "danger"
      ? "bg-rose-50/70 dark:bg-rose-950/20 border-rose-200 dark:border-rose-900/40"
      : "bg-surface-subtle border-border-subtle";

  const ubicacion = institucion.ciudad_nombre
    ? `${institucion.ciudad_nombre}${institucion.provincia ? `, ${institucion.provincia}` : ""}`
    : null;

  return (
    <div
      className={`p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left ${variantClasses}`}
    >
      <div className="flex items-center gap-3 min-w-0">
        <InstitucionAvatar
          foto={institucion.foto_perfil}
          nombre={institucion.nombre}
          size="md"
        />
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <p className="text-sm font-bold text-text-primary m-0 leading-snug break-words">
              {institucion.nombre}
            </p>
            {institucion.postula_principal && (
              <Badge variant="primary" size="sm" icon={<Star size={10} />}>
                Postula a principal
              </Badge>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] text-text-muted">
            {ubicacion && (
              <span className="inline-flex items-center gap-1">
                <MapPin size={11} className="shrink-0" />
                <span>{ubicacion}</span>
              </span>
            )}
            {institucion.email && (
              <span className="inline-flex items-center gap-1 break-all">
                <Mail size={11} className="shrink-0" />
                <span>{institucion.email}</span>
              </span>
            )}
          </div>
        </div>
      </div>

      {onVerDetalle && (
        <Button
          type="button"
          variant="outline"
          size="sm"
          leftIcon={<Eye size={13} />}
          onClick={() => onVerDetalle(institucion)}
          className="shrink-0 self-start sm:self-center"
        >
          Ver detalle
        </Button>
      )}
    </div>
  );
}

