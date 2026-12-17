"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, MessageSquare } from "lucide-react";
import { Badge, Button } from "@/components/ui";
import { formatearFecha } from "@/utils/dateFormatters";

/**
 * Bitácora compartida de actualizaciones de un reclamo.
 * Renderiza el listado cronológico con tarjetas diferenciadas por rol de autor
 * (Institución / Ciudadano) y expone un slot para el formulario o acción de carga.
 */
export default function ReclamoActualizacionesSection({
  actualizaciones = [],
  headerAction = null,
  emptyMessage = "No hay actualizaciones registradas todavía.",
  initialLimit = 3,
  titleAs: TitleTag = "h2",
  children,
}) {
  const [mostrarTodas, setMostrarTodas] = useState(false);

  const hasLimit = typeof initialLimit === "number" && actualizaciones.length > initialLimit;
  const visibles = hasLimit && !mostrarTodas
    ? actualizaciones.slice(0, initialLimit)
    : actualizaciones;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <MessageSquare size={15} className="text-primary-fg shrink-0" />
          <TitleTag className="text-sm font-bold text-fg">Actualizaciones</TitleTag>
          {actualizaciones.length > 0 && (
            <span className="text-xs font-semibold text-fg-muted">
              ({actualizaciones.length})
            </span>
          )}
        </div>
        {headerAction}
      </div>

      {actualizaciones.length === 0 ? (
        <p className="text-xs text-fg-muted italic py-1">{emptyMessage}</p>
      ) : (
        <div className="space-y-2.5">
          {visibles.map((act) => {
            const esInst = act.tipo_autor === "institucion";
            const autorTitulo = esInst
              ? act.institucionNombre || "Institución asignada"
              : act.autorNombre || "Ciudadano";

            return (
              <div
                key={act.id || act.id_actualizacion}
                className={`p-3 rounded-xl border text-xs ${
                  esInst
                    ? "bg-primary-subtle/25 border-primary/25 border-l-4 border-l-primary"
                    : "bg-surface-sunken/60 border-border"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-fg">{autorTitulo}</span>
                    <Badge variant={esInst ? "primary" : "neutral"} size="sm">
                      {esInst ? "Institución" : "Ciudadano"}
                    </Badge>
                  </div>
                  <span className="text-xs text-fg-muted">
                    {formatearFecha(act.fecha_creacion)}
                  </span>
                </div>
                <p className="text-fg-secondary leading-relaxed whitespace-pre-line">
                  {act.texto}
                </p>
              </div>
            );
          })}

          {hasLimit && (
            <div className="flex justify-center pt-1">
              <Button
                variant="ghost"
                size="sm"
                leftIcon={mostrarTodas ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                onClick={() => setMostrarTodas((prev) => !prev)}
              >
                {mostrarTodas
                  ? "Ver menos actualizaciones"
                  : `Ver más actualizaciones (${actualizaciones.length - initialLimit} restantes)`}
              </Button>
            </div>
          )}
        </div>
      )}

      {children}
    </div>
  );
}
