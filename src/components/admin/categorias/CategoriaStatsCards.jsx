"use client";

import { Layers, CheckCircle2, PowerOff } from "lucide-react";
import { Skeleton } from "@/components/ui";

export default function CategoriaStatsCards({
  total = 0,
  activas = 0,
  inactivas = 0,
  loading = false,
  filtroEstado = "",
  onFiltroEstadoChange,
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {/* Total */}
      <div className="p-4 sm:p-5 rounded-2xl bg-surface border border-border shadow-xs flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold text-fg-muted m-0">Total Categorías</p>
          <h3 className="text-2xl font-black text-fg mt-1 m-0">
            {loading ? <Skeleton variant="text" className="h-8 w-14 mt-1" /> : total}
          </h3>
          <p className="text-xs text-fg-secondary mt-1 m-0">Clasificaciones del sistema</p>
        </div>
        <div className="w-12 h-12 rounded-xl bg-primary/10 border border-primary/20 text-primary-fg flex items-center justify-center shrink-0">
          <Layers size={24} />
        </div>
      </div>

      {/* Activas */}
      <div
        onClick={() => onFiltroEstadoChange?.(filtroEstado === "activo" ? "" : "activo")}
        className={`p-4 sm:p-5 rounded-2xl bg-surface border shadow-xs flex items-center justify-between cursor-pointer transition-all hover:border-success-border ${
          filtroEstado === "activo" ? "border-success ring-2 ring-success/20" : "border-border"
        }`}
        title="Click para filtrar solo activas"
      >
        <div>
          <p className="text-xs font-semibold text-success m-0">Activas</p>
          <h3 className="text-2xl font-black text-success mt-1 m-0">
            {loading ? <Skeleton variant="text" className="h-8 w-14 mt-1" /> : activas}
          </h3>
          <p className="text-xs text-fg-secondary mt-1 m-0">Disponibles para reportes</p>
        </div>
        <div className="w-12 h-12 rounded-xl bg-success-subtle border border-success-border text-success flex items-center justify-center shrink-0">
          <CheckCircle2 size={24} />
        </div>
      </div>

      {/* Inactivas */}
      <div
        onClick={() => onFiltroEstadoChange?.(filtroEstado === "inactivo" ? "" : "inactivo")}
        className={`p-4 sm:p-5 rounded-2xl bg-surface border shadow-xs flex items-center justify-between cursor-pointer transition-all hover:border-warning-border ${
          filtroEstado === "inactivo" ? "border-warning ring-2 ring-warning/20" : "border-border"
        }`}
        title="Click para filtrar solo inactivas"
      >
        <div>
          <p className="text-xs font-semibold text-warning m-0">Inactivas</p>
          <h3 className="text-2xl font-black text-warning mt-1 m-0">
            {loading ? <Skeleton variant="text" className="h-8 w-14 mt-1" /> : inactivas}
          </h3>
          <p className="text-xs text-fg-secondary mt-1 m-0">Dadas de baja lógica</p>
        </div>
        <div className="w-12 h-12 rounded-xl bg-warning-subtle border border-warning-border text-warning flex items-center justify-center shrink-0">
          <PowerOff size={24} />
        </div>
      </div>
    </div>
  );
}
