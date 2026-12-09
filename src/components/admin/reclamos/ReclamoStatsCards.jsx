"use client";

import { AlertTriangle, CheckCircle2, Clock, FileText, Loader } from "lucide-react";
import { KpiCard } from "@/components/ui";

export default function ReclamoStatsCards({
  stats = {},
  loading = false,
  filtroEstado = "",
  onFiltroEstadoChange,
  filtroAnomalia = false,
  onFiltroAnomaliaChange,
}) {
  const toggleEstado = (estado) => onFiltroEstadoChange?.(filtroEstado === estado ? "" : estado);
  const antiguedad = Number(stats.pendienteMasAntiguoDias || 0);

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
      <KpiCard label="Total reclamos" value={stats.total || 0} helper="Reportes registrados" icon={<FileText size={16} />} tone="neutral" loading={loading} />
      <KpiCard
        label="Pendientes"
        value={stats.pendientes || 0}
        helper={antiguedad > 0 ? `Más antiguo: hace ${antiguedad} d` : "Sin iniciar gestión"}
        icon={<Clock size={16} />}
        tone="warning"
        loading={loading}
        selected={filtroEstado === "Pendiente"}
        onSelect={() => toggleEstado("Pendiente")}
      />
      <KpiCard
        label="En proceso"
        value={(stats.enProceso || 0) + (stats.enRevision || 0)}
        helper="Con intervención activa"
        icon={<Loader size={16} />}
        tone="primary"
        loading={loading}
        selected={filtroEstado === "En proceso"}
        onSelect={() => toggleEstado("En proceso")}
      />
      <KpiCard
        label="Resueltos"
        value={stats.resueltos || 0}
        helper="Completados con éxito"
        icon={<CheckCircle2 size={16} />}
        tone="success"
        loading={loading}
        selected={filtroEstado === "Resuelto"}
        onSelect={() => toggleEstado("Resuelto")}
      />
      <KpiCard
        label="Sin asignar"
        value={stats.sinAsignar || 0}
        helper="Requieren reasignación"
        icon={<AlertTriangle size={16} />}
        tone="danger"
        loading={loading}
        selected={filtroAnomalia}
        onSelect={() => onFiltroAnomaliaChange?.(!filtroAnomalia)}
        className="col-span-2 sm:col-span-1"
      />
    </div>
  );
}
