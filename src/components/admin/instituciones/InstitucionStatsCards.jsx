"use client";

import { Building2, CheckCircle2, Clock, ShieldOff } from "lucide-react";
import { KpiCard } from "@/components/ui";

export default function InstitucionStatsCards({ stats = {}, loading = false }) {
  const rechazadas = Number(stats.rechazadas ?? 0);
  const suspendidas = Number(stats.suspendidas ?? 0);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <KpiCard label="Total registradas" value={stats.total ?? 0} helper="Entidades públicas / servicios" icon={<Building2 size={16} />} loading={loading} />
      <KpiCard label="Verificadas activas" value={stats.verificadas ?? 0} helper="Operativas con respuesta activa" icon={<CheckCircle2 size={16} />} tone="success" loading={loading} />
      <KpiCard label="Solicitudes pendientes" value={stats.pendientes ?? 0} helper="Requieren revisión administrativa" icon={<Clock size={16} />} tone="warning" loading={loading} />
      <KpiCard
        label="Rechazadas / suspendidas"
        value={rechazadas + suspendidas}
        helper={`${rechazadas} rechazadas · ${suspendidas} suspendidas`}
        icon={<ShieldOff size={16} />}
        tone="danger"
        loading={loading}
      />
    </div>
  );
}
