"use client";

import { Globe2, CheckCircle2, PowerOff, AlertTriangle } from "lucide-react";

export default function CiudadStatsCards({ stats = {}, loading = false }) {
  const statCards = [
    {
      label: "TOTAL REGISTRADAS",
      value: stats.total ?? 0,
      sub: "Localidades en padrón operativo",
      icon: <Globe2 size={20} className="text-primary-fg" />,
      bgIcon: "bg-primary/10 text-primary-fg border-primary/20",
    },
    {
      label: "CIUDADES ACTIVAS",
      value: stats.activas ?? 0,
      sub: "Habilitadas para reclamos y comunicados",
      icon: <CheckCircle2 size={20} className="text-success" />,
      bgIcon: "bg-success-solid/10 text-success border-success/20",
    },
    {
      label: "CIUDADES INACTIVAS",
      value: stats.inactivas ?? 0,
      sub: "Sin operación activa habilitada",
      icon: <PowerOff size={20} className="text-warning" />,
      bgIcon: "bg-amber-500/10 text-warning border-warning/20",
    },
    {
      label: "SIN INSTITUCIÓN PRINCIPAL",
      value: stats.sin_principal ?? 0,
      sub: "Requieren designar responsable general",
      icon: <AlertTriangle size={20} className="text-danger" />,
      bgIcon: "bg-danger-solid/10 text-danger border-danger/20",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {statCards.map((card, idx) => (
        <div
          key={idx}
          className="bg-surface rounded-2xl border border-border p-5 flex items-center justify-between shadow-2xs"
        >
          <div className="space-y-1">
            <span className="text-xs font-bold text-fg-muted uppercase tracking-wider block">
              {card.label}
            </span>
            <div className="text-2xl sm:text-3xl font-extrabold text-fg tracking-tight">
              {loading ? (
                <span className="inline-block w-8 h-7 bg-surface-sunken animate-pulse rounded-md" />
              ) : (
                card.value
              )}
            </div>
            <p className="text-xs text-fg-muted m-0">{card.sub}</p>
          </div>
          <div
            className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border ${card.bgIcon}`}
          >
            {card.icon}
          </div>
        </div>
      ))}
    </div>
  );
}

