"use client";

import { CheckCircle2, XCircle } from "lucide-react";

/**
 * Banner unificado para reclamos en estado Cancelado.
 */
export function ReclamoCanceladoBanner({
  canceladoPorText,
  motivo = "",
  tiempoEnEstado = "",
}) {
  return (
    <div className="p-4 rounded-xl bg-danger-subtle border border-danger-border text-danger flex items-start gap-3">
      <XCircle size={20} className="text-danger shrink-0 mt-0.5" />
      <div className="text-xs space-y-1.5 flex-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-bold text-danger text-sm">Reclamo cancelado</p>
          {tiempoEnEstado && <span className="text-danger/80">{tiempoEnEstado}</span>}
        </div>
        {canceladoPorText && <p className="text-danger">{canceladoPorText}</p>}
        {motivo && (
          <div className="bg-surface/90 p-2.5 rounded-lg border border-danger-border text-danger mt-1 italic leading-relaxed">
            <span className="font-semibold not-italic text-xs block text-danger mb-0.5">
              Motivo:
            </span>
            &ldquo;{motivo}&rdquo;
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Banner unificado para reclamos en estado Resuelto.
 */
export function ReclamoResueltoBanner({
  titulo = "Reclamo resuelto",
  mensaje = "",
  tiempoEnEstado = "",
}) {
  return (
    <div className="mt-4 p-3.5 rounded-xl bg-success-subtle border border-success-border text-success flex items-start gap-2.5">
      <CheckCircle2 size={18} className="text-success shrink-0 mt-0.5" />
      <div className="text-xs flex-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-bold text-success">{titulo}</p>
          {tiempoEnEstado && <span className="text-success/80">{tiempoEnEstado}</span>}
        </div>
        {mensaje && (
          <p className="mt-0.5 text-success italic leading-relaxed">&ldquo;{mensaje}&rdquo;</p>
        )}
      </div>
    </div>
  );
}
