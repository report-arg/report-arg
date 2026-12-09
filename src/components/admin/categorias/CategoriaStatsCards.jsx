"use client";

import { Layers, CheckCircle2, PowerOff } from "lucide-react";
import { KpiCard } from "@/components/ui";

export default function CategoriaStatsCards({
  total = 0,
  activas = 0,
  inactivas = 0,
  loading = false,
  filtroEstado = "",
  onFiltroEstadoChange,
}) {
  const toggle = (estado) => onFiltroEstadoChange?.(filtroEstado === estado ? "" : estado);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <KpiCard label="Total categorías" value={total} helper="Clasificaciones del sistema" icon={<Layers size={16} />} loading={loading} />
      <KpiCard
        label="Activas"
        value={activas}
        helper="Disponibles para reportes"
        icon={<CheckCircle2 size={16} />}
        tone="success"
        loading={loading}
        selected={filtroEstado === "activo"}
        onSelect={() => toggle("activo")}
      />
      <KpiCard
        label="Inactivas"
        value={inactivas}
        helper="Dadas de baja lógica"
        icon={<PowerOff size={16} />}
        tone="warning"
        loading={loading}
        selected={filtroEstado === "inactivo"}
        onSelect={() => toggle("inactivo")}
      />
    </div>
  );
}
