"use client";

import { AlertTriangle } from "lucide-react";
import { Skeleton } from "@/components/ui";

export default function ReclamoStatsCards({
  stats = {},
  loading = false,
  filtroEstado = "",
  onFiltroEstadoChange,
  filtroAnomalia = false,
  onFiltroAnomaliaChange,
}) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
      {/* Total */}
      <div className="p-4 rounded-2xl bg-surface border border-border shadow-xs">
        <p className="text-xs font-semibold text-fg-muted m-0">Total Reclamos</p>
        <h3 className="text-2xl font-black text-fg mt-1 m-0">
          {loading ? <Skeleton variant="text" className="h-8 w-14 mt-1" /> : stats.total || 0}
        </h3>
        <p className="text-xs text-fg-secondary mt-1 m-0">Reportes registrados</p>
      </div>

      {/* Pendientes */}
      <div
        onClick={() => onFiltroEstadoChange?.(filtroEstado === "Pendiente" ? "" : "Pendiente")}
        className={`p-4 rounded-2xl bg-surface border shadow-xs cursor-pointer transition-all hover:border-warning-border ${
          filtroEstado === "Pendiente"
            ? "border-warning ring-2 ring-warning/20"
            : "border-border"
        }`}
        title="Click para filtrar Pendientes"
      >
        <p className="text-xs font-semibold text-warning m-0">Pendientes</p>
        <h3 className="text-2xl font-black text-warning mt-1 m-0">
          {loading ? <Skeleton variant="text" className="h-8 w-14 mt-1" /> : stats.pendientes || 0}
        </h3>
        <p className="text-xs text-fg-secondary mt-1 m-0">
          {Number(stats.pendienteMasAntiguoDias || 0) > 0
            ? `Más antiguo: hace ${stats.pendienteMasAntiguoDias}d`
            : "Sin iniciar gestión"}
        </p>
      </div>

      {/* En Proceso */}
      <div
        onClick={() => onFiltroEstadoChange?.(filtroEstado === "En proceso" ? "" : "En proceso")}
        className={`p-4 rounded-2xl bg-surface border shadow-xs cursor-pointer transition-all hover:border-info-border ${
          filtroEstado === "En proceso"
            ? "border-info ring-2 ring-info/20"
            : "border-border"
        }`}
        title="Click para filtrar En proceso"
      >
        <p className="text-xs font-semibold text-info m-0">En Proceso</p>
        <h3 className="text-2xl font-black text-info mt-1 m-0">
          {loading ? (
            <Skeleton variant="text" className="h-8 w-14 mt-1" />
          ) : (
            (stats.enProceso || 0) + (stats.enRevision || 0)
          )}
        </h3>
        <p className="text-xs text-fg-secondary mt-1 m-0">Con intervención activa</p>
      </div>

      {/* Resueltos */}
      <div
        onClick={() => onFiltroEstadoChange?.(filtroEstado === "Resuelto" ? "" : "Resuelto")}
        className={`p-4 rounded-2xl bg-surface border shadow-xs cursor-pointer transition-all hover:border-success-border ${
          filtroEstado === "Resuelto"
            ? "border-success ring-2 ring-success/20"
            : "border-border"
        }`}
        title="Click para filtrar Resueltos"
      >
        <p className="text-xs font-semibold text-success m-0">Resueltos</p>
        <h3 className="text-2xl font-black text-success mt-1 m-0">
          {loading ? <Skeleton variant="text" className="h-8 w-14 mt-1" /> : stats.resueltos || 0}
        </h3>
        <p className="text-xs text-fg-secondary mt-1 m-0">Completados con éxito</p>
      </div>

      {/* Sin asignar / Anomalías */}
      <div
        onClick={() => onFiltroAnomaliaChange?.(!filtroAnomalia)}
        className={`p-4 rounded-2xl bg-surface border shadow-xs cursor-pointer transition-all hover:border-danger-border col-span-2 sm:col-span-1 ${
          filtroAnomalia
            ? "border-danger ring-2 ring-danger/20"
            : "border-border"
        }`}
        title="Click para filtrar reclamos sin institución o con anomalías"
      >
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-semibold text-danger m-0">Sin Asignar</p>
          <AlertTriangle size={14} className="text-danger shrink-0" />
        </div>
        <h3 className="text-2xl font-black text-danger mt-1 m-0">
          {loading ? <Skeleton variant="text" className="h-8 w-14 mt-1" /> : stats.sinAsignar || 0}
        </h3>
        <p className="text-xs text-fg-secondary mt-1 m-0">Requieren reasignación</p>
      </div>
    </div>
  );
}
