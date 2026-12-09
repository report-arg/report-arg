"use client";

import { Building2, CheckCircle2, Clock, ShieldOff } from "lucide-react";

export default function InstitucionStatsCards({ stats = {}, loading = false }) {
  const inactivasRechazadas =
    Number(stats.rechazadas ?? 0) + Number(stats.suspendidas ?? 0);

  const cards = [
    {
      label: "TOTAL REGISTRADAS",
      value: stats.total ?? 0,
      sub: "Entidades públicas / servicios",
      icon: <Building2 size={20} className="text-primary-fg" />,
      bgIcon: "bg-primary/10 text-primary-fg border-primary/20",
    },
    {
      label: "VERIFICADAS ACTIVAS",
      value: stats.verificadas ?? 0,
      sub: "Operativas con respuesta activa",
      icon: <CheckCircle2 size={20} className="text-success" />,
      bgIcon: "bg-success-solid/10 text-success border-success/20",
    },
    {
      label: "SOLICITUDES PENDIENTES",
      value: stats.pendientes ?? 0,
      sub: "Requieren revisión administrativa",
      icon: <Clock size={20} className="text-warning" />,
      bgIcon: "bg-amber-500/10 text-warning border-warning/20",
    },
    {
      label: "RECHAZADAS / SUSPENDIDAS",
      value: inactivasRechazadas,
      sub: `${stats.rechazadas ?? 0} rechazadas · ${stats.suspendidas ?? 0} suspendidas`,
      icon: <ShieldOff size={20} className="text-danger" />,
      bgIcon: "bg-danger-solid/10 text-danger border-danger/20",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card, i) => (
        <div
          key={i}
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
