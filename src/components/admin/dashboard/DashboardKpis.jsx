"use client";

import Link from "next/link";
import { FileText, Users, Building2, Clock, MapPin, AlertCircle } from "lucide-react";

export default function DashboardKpis({
  statsReclamos = {},
  statsUsuarios = {},
  statsInstituciones = {},
  statsCiudades = {},
  activosReclamos = 0,
}) {
  const hayPendientes = Number(statsInstituciones.pendientes || 0) > 0;
  const sinPrincipal = Number(statsCiudades.sinPrincipal || 0);
  const sinAsignar = Number(statsReclamos.sinAsignar || 0);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
      {/* Card 1: Pendientes de Aprobación */}
      <Link
        href="/admin/solicitudes"
        className={`group block p-4 sm:p-5 rounded-2xl border shadow-xs transition-all no-underline ${
          hayPendientes
            ? "bg-amber-500/5 border-warning-border hover:border-warning-border"
            : "bg-surface border-border hover:border-primary/40"
        }`}
      >
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold uppercase tracking-wider text-fg-muted">
            Pendientes Aprobación
          </span>
          <span
            className={`p-2 rounded-xl group-hover:scale-105 transition-transform ${
              hayPendientes
                ? "bg-amber-500/20 text-warning"
                : "bg-surface-sunken text-fg-muted"
            }`}
          >
            <Clock size={17} />
          </span>
        </div>
        <p
          className={`text-2xl sm:text-3xl font-extrabold m-0 tracking-tight ${
            hayPendientes ? "text-warning" : "text-fg"
          }`}
        >
          {Number(statsInstituciones.pendientes || 0).toLocaleString()}
        </p>
        <p className="text-xs text-fg-secondary mt-1.5 m-0 truncate">
          {hayPendientes ? (
            <span className="text-warning font-semibold">
              Requiere revisión administrativa
            </span>
          ) : (
            "Todas las solicitudes al día"
          )}
        </p>
      </Link>

      {/* Card 2: Cobertura de Ciudades */}
      <Link
        href="/admin/ciudades"
        className={`group block p-4 sm:p-5 rounded-2xl border shadow-xs transition-all no-underline ${
          sinPrincipal > 0
            ? "bg-danger-solid/5 border-danger-border hover:border-danger-border"
            : "bg-surface border-border hover:border-primary/40"
        }`}
      >
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold uppercase tracking-wider text-fg-muted">
            Ciudades Operativas
          </span>
          <span className="p-2 rounded-xl bg-success-solid/10 text-success group-hover:scale-105 transition-transform">
            <MapPin size={17} />
          </span>
        </div>
        <p className="text-2xl sm:text-3xl font-extrabold text-fg m-0 tracking-tight">
          {(statsCiudades.activas || 0).toLocaleString()}
        </p>
        <p className="text-xs text-fg-secondary mt-1.5 m-0 truncate">
          {sinPrincipal > 0 ? (
            <span className="text-danger font-semibold inline-flex items-center gap-1">
              <AlertCircle size={12} />
              {sinPrincipal} sin institución principal
            </span>
          ) : (
            `de ${(statsCiudades.total || 0).toLocaleString()} registradas`
          )}
        </p>
      </Link>

      {/* Card 3: Instituciones */}
      <Link
        href="/admin/institutions"
        className="group block p-4 sm:p-5 rounded-2xl bg-surface border border-border hover:border-primary/40 shadow-xs transition-all no-underline"
      >
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold uppercase tracking-wider text-fg-muted">
            Instituciones
          </span>
          <span className="p-2 rounded-xl bg-sky-500/10 text-info group-hover:scale-105 transition-transform">
            <Building2 size={17} />
          </span>
        </div>
        <p className="text-2xl sm:text-3xl font-extrabold text-fg m-0 tracking-tight">
          {(statsInstituciones.verificadas || 0).toLocaleString()}
        </p>
        <p className="text-xs text-fg-secondary mt-1.5 m-0 truncate">
          verificadas operativas
          {Number(statsInstituciones.suspendidas || 0) > 0 &&
            ` · ${statsInstituciones.suspendidas} suspendidas`}
        </p>
      </Link>

      {/* Card 4: Usuarios Activos */}
      <Link
        href="/admin/users"
        className="group block p-4 sm:p-5 rounded-2xl bg-surface border border-border hover:border-primary/40 shadow-xs transition-all no-underline"
      >
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold uppercase tracking-wider text-fg-muted">
            Usuarios Activos
          </span>
          <span className="p-2 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 group-hover:scale-105 transition-transform">
            <Users size={17} />
          </span>
        </div>
        <p className="text-2xl sm:text-3xl font-extrabold text-fg m-0 tracking-tight">
          {(statsUsuarios.activos || 0).toLocaleString()}
        </p>
        <p className="text-xs text-fg-secondary mt-1.5 m-0 truncate">
          de {(statsUsuarios.total || 0).toLocaleString()} registrados
          {Number(statsUsuarios.admins || 0) > 0 && ` (${statsUsuarios.admins} admins)`}
        </p>
      </Link>

      {/* Card 5: Reclamos Totales (Secundario Contextual) */}
      <Link
        href="/admin/reclamos"
        className="group block p-4 sm:p-5 rounded-2xl bg-surface border border-border hover:border-primary/40 shadow-xs transition-all no-underline"
      >
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold uppercase tracking-wider text-fg-muted">
            Reclamos Totales
          </span>
          <span className="p-2 rounded-xl bg-primary/10 text-primary-fg group-hover:scale-105 transition-transform">
            <FileText size={17} />
          </span>
        </div>
        <p className="text-2xl sm:text-3xl font-extrabold text-fg m-0 tracking-tight">
          {(statsReclamos.total || 0).toLocaleString()}
        </p>
        <p className="text-xs text-fg-secondary mt-1.5 m-0 truncate">
          {sinAsignar > 0 ? (
            <span className="text-warning font-semibold">
              ⚠️ {sinAsignar} sin asignar
            </span>
          ) : (
            `${statsReclamos.resueltos || 0} resueltos · ${activosReclamos} en gestión`
          )}
        </p>
      </Link>
    </div>
  );
}
