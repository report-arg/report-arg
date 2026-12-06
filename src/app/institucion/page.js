"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import apiClient from "@/services/apiClient";
import Link from "next/link";
import { Clock, AlertTriangle, Search, FileText, MapPin, Star, Tag } from "lucide-react";
import ReclamoTracking from "@/components/reclamos/ReclamoTracking";
import ReclamoStatusBadge from "@/components/reclamos/ReclamoStatusBadge";
import { tiempoRelativo } from "@/utils/dateFormatters";
import PageHeader from "@/components/layout/PageHeader";
import Badge from "@/components/ui/Badge";
import EstadoCiudadSolicitudView from "@/components/ciudades/EstadoCiudadSolicitudView";
import { useInstitucionContext } from "@/context/InstitucionContext";

export default function InstitucionHome() {
  const router = useRouter();
  const { data: session } = useSession();
  const instCtx = useInstitucionContext();
  
  const [reclamos, setReclamos] = useState([]);
  const [perfilLocal, setPerfilLocal] = useState(null);
  const [noVerificadaLocal, setNoVerificadaLocal] = useState(false);
  const [loadingBandeja, setLoadingBandeja] = useState(true);

  const perfilInstitucion = instCtx?.perfilInstitucion || perfilLocal;
  const noVerificada = instCtx ? instCtx.noVerificada : noVerificadaLocal;
  const ciudadInactiva = instCtx
    ? Boolean(instCtx.ciudadInactiva)
    : Boolean(perfilInstitucion && perfilInstitucion.residencia_activa === false);
  const bloqueada = noVerificada || ciudadInactiva;

  useEffect(() => {
    // Si ya sabemos por contexto que no está verificada o su ciudad está inactiva, no llamar a /institucion/reclamos/bandeja
    if (instCtx && (instCtx.noVerificada || instCtx.ciudadInactiva)) {
      setLoadingBandeja(false);
      return;
    }
    if (instCtx && instCtx.loadingPerfil) {
      return;
    }

    async function fetchEstadoYBandeja() {
      try {
        if (!instCtx) {
          const meRes = await apiClient.get("/auth/me");
          const userPerfil = meRes.data?.data || meRes.data?.user || null;
          if (userPerfil) {
            setPerfilLocal(userPerfil);
            if (
              userPerfil.institucion_verificada === false ||
              Number(userPerfil.institucion_verificada) === 0
            ) {
              setNoVerificadaLocal(true);
              return;
            }
          }
        }

        const res = await apiClient.get("/institucion/reclamos/bandeja?orderBy=atencion&limite=100");
        if (res.data.ok) {
          const payload = res.data.data;
          setReclamos(Array.isArray(payload) ? payload : payload?.rows || []);
        }
      } catch (err) {
        if (err.response?.status === 403) {
          setNoVerificadaLocal(true);
        } else {
          console.error("Error al cargar bandeja", err);
        }
      } finally {
        setLoadingBandeja(false);
      }
    }
    fetchEstadoYBandeja();
  }, [instCtx, instCtx?.noVerificada, instCtx?.ciudadInactiva, instCtx?.loadingPerfil]);

  const loading = instCtx ? instCtx.loadingPerfil || (!bloqueada && loadingBandeja) : loadingBandeja;

  if (loading && !perfilInstitucion) {
    return (
      <div className="p-6 md:p-10 max-w-5xl mx-auto flex justify-center items-center h-64">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (bloqueada) {
    return (
      <div className="max-w-3xl mx-auto py-4">
        <EstadoCiudadSolicitudView
          embedded={true}
          onPerfilActualizado={(nuevoPerfil) => {
            if (nuevoPerfil) {
              if (instCtx?.actualizarPerfilInstitucion) {
                instCtx.actualizarPerfilInstitucion(nuevoPerfil);
              } else {
                setPerfilLocal(nuevoPerfil);
              }
            }
          }}
        />
      </div>
    );
  }

  // Agrupamiento lógico
  const pendientes = reclamos.filter(r => r.estado === "Pendiente");
  const enRevision = reclamos.filter(r => r.estado === "En revisión");
  const enProceso = reclamos.filter(r => r.estado === "En proceso");
  
  // Reclamos activos que requieren atención de la institución (no resueltos ni cancelados)
  // Ya vienen ordenados por prioridad de atención (demorados, afectados, tiempo sin resolver)
  const activos = reclamos.filter(r => r.estado !== "Resuelto" && r.estado !== "Cancelado");
  const reclamosAtencion = activos.slice(0, 5);

  return (
    <div className="w-full">
      {/* 1. Encabezado Unificado */}
      <PageHeader
        title={`Hola, ${session?.user?.name || "Institución"}`}
        description="Estos son los reclamos que necesitan tu atención hoy."
        action={
          <button
            onClick={() => router.push("/institucion/comunicados/nuevo")}
            className="btn-primary-report shrink-0 cursor-pointer"
          >
            <FileText size={16} />
            <span>Crear comunicado</span>
          </button>
        }
      />

      {/* Alcance territorial y categorías asignadas (solo lectura) */}
      {perfilInstitucion && (
        <section
          aria-label="Alcance operativo institucional"
          className="mb-6 p-4 rounded-2xl bg-surface border border-border-subtle shadow-2xs flex flex-col gap-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-bold text-text-primary">
                <MapPin size={14} className="text-primary shrink-0" />
                {perfilInstitucion.ciudad_activa || perfilInstitucion.ciudad || "Jurisdicción asignada"}
                {perfilInstitucion.provincia_activa || perfilInstitucion.provincia
                  ? `, ${perfilInstitucion.provincia_activa || perfilInstitucion.provincia}`
                  : ""}
              </span>
              {Number(perfilInstitucion.es_principal) === 1 ? (
                <Badge variant="primary" size="sm" icon={<Star size={11} />}>
                  Institución Principal
                </Badge>
              ) : (
                <Badge variant="info" size="sm">
                  Institución Especializada
                </Badge>
              )}
            </div>
            <span className="text-[11px] text-text-muted">
              Gestión de reclamos y comunicados oficiales
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-text-muted mr-1">
              <Tag size={12} />
              Categorías autorizadas:
            </span>
            {Array.isArray(perfilInstitucion.categorias) && perfilInstitucion.categorias.length > 0 ? (
              perfilInstitucion.categorias.map((cat) => (
                <Badge key={cat.id} variant="outline" size="sm">
                  {cat.nombre}
                </Badge>
              ))
            ) : Number(perfilInstitucion.es_principal) === 1 ? (
              <span className="text-xs text-text-secondary">
                Cobertura general de respaldo para categorías sin institución especializada.
              </span>
            ) : (
              <span className="text-xs text-text-muted">
                Sin categorías especializadas asignadas por la administración.
              </span>
            )}
          </div>
        </section>
      )}

      {/* 2. Resumen operativo rápido (3 métricas clave) */}
      <section aria-label="Resumen operativo" className="mb-8">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          <Link
            href="/institucion/reclamos?estado=Pendiente"
            className="p-4 rounded-xl bg-surface border border-border-subtle hover:border-rose-500/40 shadow-xs hover:shadow-sm transition-all group cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-text-muted">Pendientes</span>
              <AlertTriangle size={16} className="text-rose-500" />
            </div>
            <p className="text-2xl font-bold text-text-primary mt-2 mb-0 group-hover:text-rose-600 transition-colors">
              {pendientes.length}
            </p>
          </Link>

          <Link
            href="/institucion/reclamos?estado=En%20revisi%C3%B3n"
            className="p-4 rounded-xl bg-surface border border-border-subtle hover:border-amber-500/40 shadow-xs hover:shadow-sm transition-all group cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-text-muted">En revisión</span>
              <Search size={16} className="text-amber-500" />
            </div>
            <p className="text-2xl font-bold text-text-primary mt-2 mb-0 group-hover:text-amber-600 transition-colors">
              {enRevision.length}
            </p>
          </Link>

          <Link
            href="/institucion/reclamos?estado=En%20proceso"
            className="p-4 rounded-xl bg-surface border border-border-subtle hover:border-blue-500/40 shadow-xs hover:shadow-sm transition-all group cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-text-muted">En proceso</span>
              <Clock size={16} className="text-blue-500" />
            </div>
            <p className="text-2xl font-bold text-text-primary mt-2 mb-0 group-hover:text-blue-600 transition-colors">
              {enProceso.length}
            </p>
          </Link>
        </div>
      </section>

      {/* Sección principal: Necesitan atención */}
      <div className="mb-10">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-lg font-bold text-text-primary flex items-center gap-2">
            Necesitan atención
            {reclamosAtencion.length > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 text-xs font-bold">
                {reclamosAtencion.length}
              </span>
            )}
          </h2>
          <Link href="/institucion/reclamos" className="text-sm font-semibold text-primary hover:underline">
            Ver todos &rarr;
          </Link>
        </div>
        <p className="text-sm text-text-secondary mb-6">
          Reclamos demorados, con mayor impacto o pendientes de revisión.
        </p>

        {reclamosAtencion.length === 0 ? (
          <div className="py-12 border-2 border-dashed border-border-subtle rounded-xl flex flex-col items-center justify-center text-center">
            <h3 className="text-sm font-bold text-text-primary mb-1">Sin reclamos que requieran atención</h3>
            <p className="text-sm text-text-secondary">
              No hay reclamos activos en este momento.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {reclamosAtencion.map(reclamo => {
              const tiempo = tiempoRelativo(reclamo.fecha_creacion);
              return (
                <div key={reclamo.id} className="bg-surface rounded-xl p-4 sm:p-5 border border-border-subtle hover:border-primary/40 transition-colors shadow-xs flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-text-muted bg-surface-subtle px-2 py-1 rounded-md">
                        {reclamo.categoriaNombre}
                      </span>
                      <ReclamoTracking reclamo={reclamo} advertir />
                      <ReclamoStatusBadge estado={reclamo.estado} />
                    </div>
                    
                    <h3 className="text-sm sm:text-base font-bold text-text-primary truncate mb-1">
                      {reclamo.titulo}
                    </h3>
                    
                    <div className="flex items-center gap-3 text-xs font-medium text-text-secondary flex-wrap">
                      <span className="truncate max-w-[200px]">{reclamo.direccion}</span>
                      <span className="w-1 h-1 rounded-full bg-border-subtle"></span>
                      <span>Recibido {tiempo.toLowerCase()}</span>
                      {reclamo.afectadosCount > 0 && (
                        <>
                          <span className="w-1 h-1 rounded-full bg-border-subtle"></span>
                          <span className="text-primary font-semibold">
                            {reclamo.afectadosCount} vecino{reclamo.afectadosCount !== 1 ? 's' : ''} afectado{reclamo.afectadosCount !== 1 ? 's' : ''}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                  
                  <div className="shrink-0 mt-3 sm:mt-0">
                    <Link
                      href={`/institucion/reclamos/${reclamo.id}`}
                      className="inline-flex items-center justify-center w-full sm:w-auto px-4 py-2 bg-surface-subtle hover:bg-[var(--color-brand-50)] text-primary text-xs font-bold rounded-lg transition-colors border border-border-subtle hover:border-[var(--color-brand-200)]"
                    >
                      Gestionar reclamo
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
}
