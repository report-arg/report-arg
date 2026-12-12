"use client";

import Link from "next/link";
import { AlertTriangle, ArrowRight, ShieldAlert, MapPin, Building2 } from "lucide-react";

export default function DashboardAttentionBanner({
  requiereAtencion = false,
  hayPendientesInstituciones = false,
  hayPendientesCiudades = false,
  hayCiudadesSinPrincipal = false,
  hayReclamosSinAsignar = false,
  pendientesInstituciones = 0,
  pendientesCiudades = 0,
  ciudadesSinPrincipal = 0,
  reclamosSinAsignar = 0,
}) {
  const listaAlertas = [];

  if (hayPendientesInstituciones) {
    listaAlertas.push({
      texto: `${pendientesInstituciones} solicitud(es) de verificación institucional pendientes`,
      href: "/admin/solicitudes",
      accion: `Revisar solicitudes (${pendientesInstituciones})`,
      urgente: true,
      icono: Building2,
    });
  }

  if (hayCiudadesSinPrincipal) {
    listaAlertas.push({
      texto: `${ciudadesSinPrincipal} ciudad(es) activa(s) sin institución principal designada`,
      href: "/admin/ciudades",
      accion: `Configurar institución principal (${ciudadesSinPrincipal})`,
      urgente: true,
      icono: MapPin,
    });
  }

  if (hayReclamosSinAsignar) {
    listaAlertas.push({
      texto: `${reclamosSinAsignar} reclamo(s) sin institución responsable asignada`,
      href: "/admin/reclamos?institucion=sin_asignar",
      accion: `Asignar reclamos (${reclamosSinAsignar})`,
      urgente: true,
      icono: ShieldAlert,
    });
  }

  if (hayPendientesCiudades) {
    listaAlertas.push({
      texto: `${pendientesCiudades} solicitud(es) de activación de ciudad pendientes`,
      href: "/admin/solicitudes",
      accion: `Revisar ciudades (${pendientesCiudades})`,
      urgente: true,
      icono: MapPin,
    });
  }

  if (!requiereAtencion) return null;

  return (
    <div className="p-5 rounded-2xl border transition-all bg-amber-500/5 border-warning-border">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="p-2.5 rounded-xl shrink-0 mt-0.5 bg-amber-500 text-white">
            <AlertTriangle size={20} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-fg m-0">Requiere Atención Administrativa</h3>
              <span className="px-2 py-0.5 rounded text-xs font-bold uppercase bg-amber-500/20 text-warning">
                Pendientes detectados
              </span>
            </div>
            <p className="text-xs text-fg-secondary mt-1 m-0 leading-relaxed max-w-2xl">
              {`Se detectaron tareas administrativas pendientes de supervisión: ${listaAlertas
                .map((a) => a.texto)
                .join(" · ")}.`}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 lg:self-center shrink-0">
          {listaAlertas.map((alerta) => (
            <Link
              key={alerta.accion}
              href={alerta.href}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all no-underline shadow-2xs bg-amber-600 hover:bg-amber-700 text-white"
            >
              <span>{alerta.accion}</span>
              <ArrowRight size={13} />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
