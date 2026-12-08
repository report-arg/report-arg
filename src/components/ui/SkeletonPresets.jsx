"use client";

import React from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
import { Skeleton } from "./Skeleton";
import Button from "./Button";

/**
 * Skeleton para grillas de tarjetas KPI (Admin Dashboard, Usuarios, Instituciones, Informes).
 */
export function KpiGridSkeleton({
  count = 4,
  columnsClass = "grid-cols-2 lg:grid-cols-4",
  className = "",
}) {
  return (
    <div className={`grid gap-3 sm:gap-4 ${columnsClass} ${className}`} aria-hidden="true">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="p-4 sm:p-5 rounded-2xl bg-surface border border-border-subtle shadow-xs space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <Skeleton variant="text" className="h-3.5 w-24" />
            <Skeleton variant="circular" className="w-5 h-5 shrink-0" />
          </div>
          <Skeleton variant="text" className="h-7 w-16" />
          <Skeleton variant="text" className="h-3 w-28" />
        </div>
      ))}
    </div>
  );
}

/**
 * Skeleton para tarjetas de reclamos en listados ciudadanos e inicio.
 */
export function ReclamoCardSkeleton({ count = 3, className = "space-y-3" }) {
  return (
    <div className={className} aria-hidden="true">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="p-4 rounded-2xl bg-surface border border-border-subtle shadow-xs space-y-3"
        >
          <div className="flex items-start justify-between gap-3">
            <Skeleton variant="text" className="h-5 w-2/3" />
            <Skeleton variant="rounded" className="h-6 w-20 rounded-full shrink-0" />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Skeleton variant="text" className="h-3 w-16" />
            <Skeleton variant="text" className="h-3 w-24" />
            <Skeleton variant="text" className="h-3 w-32" />
          </div>
          <Skeleton variant="rounded" className="h-2 w-full rounded-full" />
        </div>
      ))}
    </div>
  );
}

/**
 * Skeleton para tarjetas del Feed (Explorar / Comunicados).
 */
export function FeedCardSkeleton({ count = 3, withMedia = false, className = "space-y-3.5" }) {
  return (
    <div className={className} aria-hidden="true">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="p-4 sm:p-5 rounded-2xl bg-surface border border-border-subtle shadow-xs space-y-3"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <Skeleton variant="circular" className="w-9 h-9 shrink-0" />
              <div className="space-y-1.5">
                <Skeleton variant="text" className="h-3.5 w-32" />
                <Skeleton variant="text" className="h-3 w-20" />
              </div>
            </div>
            <Skeleton variant="rounded" className="h-6 w-20 rounded-full shrink-0" />
          </div>
          <Skeleton variant="text" className="h-5 w-3/4" />
          <div className="space-y-1.5">
            <Skeleton variant="text" className="h-3.5 w-full" />
            <Skeleton variant="text" className="h-3.5 w-5/6" />
          </div>
          {withMedia && idx === 0 && (
            <Skeleton variant="rounded" className="h-44 w-full rounded-xl" />
          )}
          <div className="pt-2 border-t border-border-subtle flex items-center justify-between">
            <Skeleton variant="text" className="h-3.5 w-24" />
            <Skeleton variant="text" className="h-3.5 w-20" />
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Skeleton responsive para tablas administrativas e institucionales.
 * Replica filas de tabla en desktop y cards apiladas en mobile para CLS = 0.
 */
export function TableSkeleton({ columns = 5, rows = 6, hasMobileCards = true }) {
  return (
    <div
      className="bg-surface rounded-2xl border border-border-subtle shadow-xs overflow-hidden"
      aria-hidden="true"
    >
      {/* Vista Desktop */}
      <div className={hasMobileCards ? "hidden md:block" : "block"}>
        <div className="bg-surface-subtle border-b border-border-subtle px-4 py-3 grid gap-4" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
          {Array.from({ length: columns }).map((_, cIdx) => (
            <Skeleton key={cIdx} variant="text" className="h-3 w-20" />
          ))}
        </div>
        <div className="divide-y divide-border-subtle">
          {Array.from({ length: rows }).map((_, rIdx) => (
            <div
              key={rIdx}
              className="px-4 py-3.5 grid items-center gap-4"
              style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
            >
              {Array.from({ length: columns }).map((_, cIdx) => (
                <Skeleton
                  key={cIdx}
                  variant="text"
                  className={`h-4 ${cIdx === 0 ? "w-4/5" : cIdx === columns - 1 ? "w-16 ml-auto" : "w-3/4"}`}
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Vista Mobile */}
      {hasMobileCards && (
        <div className="md:hidden divide-y divide-border-subtle">
          {Array.from({ length: Math.min(rows, 4) }).map((_, idx) => (
            <div key={idx} className="p-4 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <Skeleton variant="text" className="h-4 w-2/3" />
                <Skeleton variant="rounded" className="h-5 w-16 rounded-full" />
              </div>
              <Skeleton variant="text" className="h-3 w-1/2" />
              <div className="flex items-center justify-between pt-1">
                <Skeleton variant="text" className="h-3 w-24" />
                <Skeleton variant="rounded" className="h-7 w-20" />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * Skeleton para vista de detalle de reclamo (Ciudadano e Institución).
 */
export function ReclamoDetailSkeleton() {
  return (
    <div className="w-full max-w-4xl mx-auto pb-8 space-y-3" aria-hidden="true">
      <Skeleton variant="rounded" className="h-8 w-36" />
      <div className="bg-surface rounded-2xl border border-border-subtle shadow-xs divide-y divide-border-subtle overflow-hidden">
        <div className="p-5 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <Skeleton variant="text" className="h-7 w-3/4" />
            <Skeleton variant="rounded" className="h-6 w-24 rounded-full" />
          </div>
          <div className="flex flex-wrap gap-3">
            <Skeleton variant="text" className="h-3.5 w-24" />
            <Skeleton variant="text" className="h-3.5 w-32" />
            <Skeleton variant="text" className="h-3.5 w-28" />
          </div>
          <div className="space-y-2 pt-2">
            <Skeleton variant="text" className="h-4 w-full" />
            <Skeleton variant="text" className="h-4 w-11/12" />
            <Skeleton variant="text" className="h-4 w-2/3" />
          </div>
        </div>
        <div className="p-5 space-y-3">
          <Skeleton variant="text" className="h-4 w-36" />
          <Skeleton variant="rounded" className="h-3 w-full rounded-full" />
        </div>
        <div className="p-5 space-y-3">
          <Skeleton variant="text" className="h-4 w-44" />
          <div className="space-y-2.5">
            <Skeleton variant="rounded" className="h-12 w-full" />
            <Skeleton variant="rounded" className="h-12 w-full" />
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Skeleton para lista de notificaciones.
 */
export function NotificationListSkeleton({ count = 5 }) {
  return (
    <div className="space-y-3" aria-hidden="true">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="p-4 rounded-xl bg-surface border border-border-subtle flex items-start gap-3"
        >
          <Skeleton variant="circular" className="w-9 h-9 shrink-0" />
          <div className="flex-1 space-y-2">
            <Skeleton variant="text" className="h-4 w-3/4" />
            <Skeleton variant="text" className="h-3 w-1/2" />
          </div>
          <Skeleton variant="text" className="h-3 w-14 shrink-0" />
        </div>
      ))}
    </div>
  );
}

/**
 * Skeleton para tarjetas de gráfico (Dashboard Admin / Informes).
 */
export function ChartCardSkeleton({ heightClass = "h-72", className = "" }) {
  return (
    <div
      className={`rounded-2xl bg-surface border border-border-subtle p-5 sm:p-6 shadow-xs flex flex-col justify-between ${heightClass} ${className}`}
      aria-hidden="true"
    >
      <div className="space-y-1.5">
        <Skeleton variant="text" className="h-4 w-44" />
        <Skeleton variant="text" className="h-3 w-64" />
      </div>
      <div className="flex items-end gap-2 h-40 pt-4">
        <Skeleton variant="rounded" className="flex-1 h-20" />
        <Skeleton variant="rounded" className="flex-1 h-32" />
        <Skeleton variant="rounded" className="flex-1 h-24" />
        <Skeleton variant="rounded" className="flex-1 h-36" />
        <Skeleton variant="rounded" className="flex-1 h-28" />
        <Skeleton variant="rounded" className="flex-1 h-16" />
      </div>
    </div>
  );
}

/**
 * Skeleton para formularios y pantallas de perfil / edición.
 */
export function FormCardSkeleton({ fields = 5, className = "" }) {
  return (
    <div
      className={`rounded-2xl bg-surface border border-border-subtle p-5 sm:p-6 shadow-xs space-y-5 ${className}`}
      aria-hidden="true"
    >
      <div className="flex items-center gap-4 pb-4 border-b border-border-subtle">
        <Skeleton variant="circular" className="w-16 h-16 shrink-0" />
        <div className="space-y-2 flex-1">
          <Skeleton variant="text" className="h-5 w-44" />
          <Skeleton variant="text" className="h-3.5 w-32" />
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {Array.from({ length: fields }).map((_, idx) => (
          <div key={idx} className="space-y-1.5">
            <Skeleton variant="text" className="h-3 w-24" />
            <Skeleton variant="rounded" className="h-10 w-full" />
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Skeleton para grilla de comunicados institucionales (.inst-comunicados-list).
 * Replica exactamente la geometría de las cards en /institucion/comunicados.
 */
export function ComunicadoGridSkeleton({ count = 3 }) {
  return (
    <div className="inst-comunicados-list" aria-hidden="true">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="inst-com-card flex flex-col justify-between space-y-3">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <Skeleton variant="rounded" className="h-5 w-20 rounded-full" />
                <Skeleton variant="rounded" className="h-5 w-24 rounded-full" />
              </div>
              <div className="flex items-center gap-1.5">
                <Skeleton variant="rounded" className="h-6 w-6" />
                <Skeleton variant="rounded" className="h-6 w-6" />
              </div>
            </div>
            <div className="space-y-1.5">
              <Skeleton variant="text" className="h-5 w-5/6" />
              <Skeleton variant="text" className="h-5 w-2/3" />
            </div>
            <Skeleton variant="rounded" className="h-40 w-full rounded-lg" />
            <div className="space-y-1.5">
              <Skeleton variant="text" className="h-3.5 w-full" />
              <Skeleton variant="text" className="h-3.5 w-4/5" />
            </div>
          </div>
          <div className="pt-3 border-t border-border-subtle flex items-center justify-between">
            <Skeleton variant="text" className="h-3.5 w-20" />
            <Skeleton variant="text" className="h-3.5 w-12" />
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Banner de error recuperable para reemplazar fallos silenciosos.
 */
export function ErrorStateBanner({
  title = "No pudimos cargar esta sección",
  message = "Ocurrió un problema al consultar los datos. Intentá nuevamente.",
  onRetry,
  className = "",
}) {
  return (
    <div
      role="alert"
      className={`p-4 sm:p-5 rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${className}`}
    >
      <div className="flex items-start gap-3">
        <AlertCircle size={18} className="text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
        <div>
          <p className="text-xs sm:text-sm font-bold text-rose-900 dark:text-rose-200 m-0">
            {title}
          </p>
          <p className="text-xs text-rose-700 dark:text-rose-300 mt-0.5 m-0">
            {message}
          </p>
        </div>
      </div>
      {typeof onRetry === "function" && (
        <Button
          variant="outline"
          size="sm"
          onClick={onRetry}
          leftIcon={<RefreshCw size={13} />}
          className="shrink-0 border-rose-300 dark:border-rose-800 text-rose-800 dark:text-rose-200 hover:bg-rose-100/70 dark:hover:bg-rose-900/40"
        >
          Reintentar
        </Button>
      )}
    </div>
  );
}
