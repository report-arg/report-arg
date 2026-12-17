"use client";

import { Calendar, Image as ImageIcon, MapPin, User } from "lucide-react";
import { StatusBadge } from "@/components/ui";
import ReclamoVisibilityBadge from "@/components/reclamos/ReclamoVisibilityBadge";
import { getCategoryIcon } from "@/components/brand/icons";
import { formatearFechaCorta } from "@/utils/dateFormatters";

/**
 * Cabecera e información principal compartida del detalle de un reclamo.
 * Mantiene la misma jerarquía visual (título, badges de estado/visibilidad,
 * metadatos esenciales, descripción y acceso a foto adjunta) en los portales
 * de Ciudadano e Institución, admitiendo acciones contextuales por slot.
 */
export default function ReclamoDetailHeader({
  reclamo,
  actions = null,
  showAutor = false,
  onOpenPhoto,
}) {
  if (!reclamo) return null;

  const CategoryIcon = getCategoryIcon(
    reclamo.categoriaCodigo || reclamo.categoriaNombre,
    reclamo.categoriaNombre
  );

  return (
    <div>
      {/* Fila superior: Título + acciones contextuales opcionales */}
      <div className="flex flex-wrap items-start justify-between gap-3 mb-2.5">
        <h1 className="text-xl sm:text-2xl font-bold text-fg tracking-tight leading-snug">
          {reclamo.titulo}
        </h1>
        {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
      </div>

      {/* Metadatos unificados */}
      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-2 text-xs text-fg-secondary mb-3.5 pb-3.5 border-b border-border">
        <StatusBadge status={reclamo.estado} size="sm" />
        <ReclamoVisibilityBadge visibilidad={reclamo.visibilidad} size="sm" />

        {reclamo.categoriaNombre && (
          <>
            <span className="text-border select-none hidden sm:inline">·</span>
            <span className="inline-flex items-center gap-1.5 font-medium text-fg">
              <CategoryIcon size={13} className="text-primary-fg shrink-0" />
              <span>{reclamo.categoriaNombre}</span>
            </span>
          </>
        )}

        {reclamo.direccion && (
          <>
            <span className="text-border select-none hidden sm:inline">·</span>
            <span className="inline-flex items-center gap-1 text-fg-muted">
              <MapPin size={13} className="shrink-0" />
              <span>{reclamo.direccion}</span>
            </span>
          </>
        )}

        {reclamo.fecha_creacion && (
          <>
            <span className="text-border select-none hidden sm:inline">·</span>
            <span className="inline-flex items-center gap-1 text-fg-muted">
              <Calendar size={13} className="shrink-0" />
              <span>{formatearFechaCorta(reclamo.fecha_creacion)}</span>
            </span>
          </>
        )}

        {reclamo.editado === 1 && (
          <span className="text-xs text-fg-muted italic">(editado)</span>
        )}

        {showAutor && (
          <>
            <span className="text-border select-none hidden sm:inline">·</span>
            <span className="inline-flex items-center gap-1 font-medium text-fg">
              <User size={13} className="text-fg-muted shrink-0" />
              <span>{reclamo.autorNombre || "Ciudadano"}</span>
            </span>
          </>
        )}
      </div>

      {/* Descripción */}
      <div className="text-sm text-fg-secondary leading-relaxed whitespace-pre-line">
        {reclamo.descripcion}
      </div>

      {/* Evidencia fotográfica */}
      {reclamo.imagen && onOpenPhoto && (
        <div className="mt-3.5">
          <button
            type="button"
            onClick={onOpenPhoto}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-primary-fg bg-primary-subtle hover:bg-primary-subtle/80 border border-primary/20 transition-colors cursor-pointer shadow-2xs"
          >
            <ImageIcon size={14} />
            <span>Ver foto adjunta</span>
          </button>
        </div>
      )}
    </div>
  );
}
