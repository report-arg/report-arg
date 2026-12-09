"use client";

import { Globe2, CheckCircle2, PowerOff, AlertTriangle } from "lucide-react";
import { KpiCard } from "@/components/ui";

export default function CiudadStatsCards({ stats = {}, loading = false }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <KpiCard label="Total registradas" value={stats.total ?? 0} helper="Localidades en padrón operativo" icon={<Globe2 size={16} />} loading={loading} />
      <KpiCard label="Ciudades activas" value={stats.activas ?? 0} helper="Habilitadas para reclamos y comunicados" icon={<CheckCircle2 size={16} />} tone="success" loading={loading} />
      <KpiCard label="Ciudades inactivas" value={stats.inactivas ?? 0} helper="Sin operación activa habilitada" icon={<PowerOff size={16} />} tone="warning" loading={loading} />
      <KpiCard label="Sin institución principal" value={stats.sin_principal ?? 0} helper="Requieren designar responsable general" icon={<AlertTriangle size={16} />} tone="danger" loading={loading} />
    </div>
  );
}
