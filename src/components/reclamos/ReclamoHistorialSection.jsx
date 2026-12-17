"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, History, UserCheck } from "lucide-react";
import { Button } from "@/components/ui";
import { formatearFecha } from "@/utils/dateFormatters";
import {
  getNombreEvento,
  getNodeStyle,
  renderContenidoEvento,
} from "@/utils/claimTimelineUtils";

/**
 * Historial de auditoría unificado del reclamo.
 * Utiliza `claimTimelineUtils` como única fuente de nombres, colores y formateo de eventos.
 */
export default function ReclamoHistorialSection({
  historial = [],
  institucionNombre,
  initialLimit = 3,
  scrollable = false,
  titleAs: TitleTag = "h2",
}) {
  const [mostrarTodo, setMostrarTodo] = useState(false);

  const hasMore = historial.length > initialLimit;
  const visibles = mostrarTodo ? historial : historial.slice(0, initialLimit);

  return (
    <div>
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <History size={15} className="text-primary-fg shrink-0" />
          <TitleTag className="text-sm font-bold text-fg">Historial</TitleTag>
        </div>
        {hasMore && (
          <Button
            variant="ghost"
            size="sm"
            rightIcon={mostrarTodo ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
            onClick={() => setMostrarTodo((prev) => !prev)}
          >
            {mostrarTodo ? "Ver menos" : `Ver todo (${historial.length})`}
          </Button>
        )}
      </div>

      {historial.length === 0 ? (
        <p className="text-xs text-fg-muted italic py-1">
          No hay registros en el historial todavía.
        </p>
      ) : (
        <div
          className={scrollable ? "max-h-[520px] overflow-y-auto pr-1.5 mt-2" : "mt-2"}
        >
          <div className="relative pl-4 py-1 space-y-3 border-l-2 border-border ml-2.5">
            {visibles.map((ev, index) => {
              const nodeStyle = getNodeStyle(ev.tipo_evento);
              return (
                <div key={ev.id || index} className="relative">
                  <div
                    className={`absolute -left-[22px] top-1 w-2.5 h-2.5 rounded-full ${nodeStyle.dot} border-2 border-surface`}
                  />
                  <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                    <span className={`text-xs font-bold ${nodeStyle.text}`}>
                      {getNombreEvento(ev.tipo_evento)}
                    </span>
                    <span className="text-xs text-fg-muted">
                      {formatearFecha(ev.fecha_creacion)}
                    </span>
                  </div>
                  {renderContenidoEvento(ev, institucionNombre)}
                  {ev.autorNombre && (
                    <p className="text-xs text-fg-muted mt-0.5 flex items-center gap-1">
                      <UserCheck size={11} className="shrink-0" />
                      <span>Por: {ev.autorNombre}</span>
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
