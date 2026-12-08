"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import apiClient from "@/services/apiClient";
import Link from "next/link";
import { Clock, AlertTriangle, Search, FileText, MapPin, Star, Tag, Megaphone, Plus } from "lucide-react";
import ReclamoTracking from "@/components/reclamos/ReclamoTracking";
import ReclamoStatusBadge from "@/components/reclamos/ReclamoStatusBadge";
import { tiempoRelativo } from "@/utils/dateFormatters";
import PageHeader from "@/components/layout/PageHeader";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { Skeleton, KpiGridSkeleton, ReclamoCardSkeleton } from "@/components/ui";
import EstadoCiudadSolicitudView from "@/components/ciudades/EstadoCiudadSolicitudView";
import { useInstitucionContext } from "@/context/InstitucionContext";

export default function InstitucionHome() {
  const router = useRouter();
  const { data: session } = useSession();
  const instCtx = useInstitucionContext();
  
  const [reclamos, setReclamos] = useState([]);
  const [comunicados, setComunicados] = useState([]);
  const [perfilLocal, setPerfilLocal] = useState(null);
  const [noVerificadaLocal, setNoVerificadaLocal] = useState(false);
  const [loadingBandeja, setLoadingBandeja] = useState(true);

  const perfilInstitucion = instCtx?.perfilInstitucion || perfilLocal;
  const noVerificada = instCtx ? instCtx.noVerificada : noVerificadaLocal;
  const ciudadInactiva = instCtx
    ? Boolean(instCtx.ciudadInactiva)
    : Boolean(perfilInstitucion && perfilInstitucion.residencia_activa === false);
  const bloqueada = noVerificada || ciudadInactiva;
  const puedeGestionarReclamos = instCtx
    ? instCtx.puedeGestionarReclamos !== false
    : perfilInstitucion?.puede_gestionar_reclamos !== false &&
      Number(perfilInstitucion?.puede_gestionar_reclamos ?? 1) === 1;
  const puedePublicarComunicados = instCtx
    ? instCtx.puedePublicarComunicados !== false
    : perfilInstitucion?.puede_publicar_comunicados !== false &&
      Number(perfilInstitucion?.puede_publicar_comunicados ?? 1) === 1;

  useEffect(() => {
    // Si ya sabemos por contexto que no está verificada o su ciudad está inactiva, no consultar recursos operativos
    if (instCtx && (instCtx.noVerificada || instCtx.ciudadInactiva)) {
      setLoadingBandeja(false);
      return;
    }
    if (instCtx && instCtx.loadingPerfil) {
      return;
    }

    async function fetchEstadoYBandeja() {
      try {
        let gestionarReclamos = puedeGestionarReclamos;
        let publicarComunicados = puedePublicarComunicados;

        if (!instCtx) {
          const meRes = await apiClient.get("/auth/me");
          const userPerfil = meRes.data?.data || meRes.data?.user || null;
          if (userPerfil) {
            setPerfilLocal(userPerfil);
            gestionarReclamos =
              userPerfil.puede_gestionar_reclamos !== false &&
              Number(userPerfil.puede_gestionar_reclamos ?? 1) === 1;
            publicarComunicados =
              userPerfil.puede_publicar_comunicados !== false &&
              Number(userPerfil.puede_publicar_comunicados ?? 1) === 1;
            if (
              userPerfil.institucion_verificada === false ||
              Number(userPerfil.institucion_verificada) === 0
            ) {
              setNoVerificadaLocal(true);
              return;
            }
          }
        }

        if (gestionarReclamos) {
          const res = await apiClient.get("/institucion/reclamos/bandeja?orderBy=atencion&limite=100");
          if (res.data.ok) {
            const payload = res.data.data;
            setReclamos(Array.isArray(payload) ? payload : payload?.rows || []);
          }
        } else if (publicarComunicados) {
          const resCom = await apiClient.get("/comunicados/mis-comunicados");
          if (resCom.data?.ok) {
            setComunicados(Array.isArray(resCom.data.data) ? resCom.data.data : []);
          }
        }
      } catch (err) {
        if (err.response?.status === 403 && err.response?.data?.codigo !== "OPERACION_NO_HABILITADA") {
          setNoVerificadaLocal(true);
        } else {
          console.error("Error al cargar inicio institucional", err);
        }
      } finally {
        setLoadingBandeja(false);
      }
    }
    fetchEstadoYBandeja();
  }, [
    instCtx,
    instCtx?.noVerificada,
    instCtx?.ciudadInactiva,
    instCtx?.loadingPerfil,
    puedeGestionarReclamos,
    puedePublicarComunicados,
  ]);

  const loading = instCtx ? instCtx.loadingPerfil || (!bloqueada && loadingBandeja) : loadingBandeja;

  if (loading && !perfilInstitucion) {
    return (
      <div className="w-full space-y-6" aria-busy="true" aria-label="Cargando inicio institucional">
        <div className="space-y-2">
          <Skeleton variant="text" className="h-7 w-56" />
          <Skeleton variant="text" className="h-4 w-80 max-w-full" />
        </div>
        <KpiGridSkeleton count={3} columnsClass="grid-cols-1 sm:grid-cols-3" />
        <ReclamoCardSkeleton count={3} />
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
        description={
          puedeGestionarReclamos
            ? "Estos son los reclamos que necesitan tu atención hoy."
            : "Publicá comunicados y avisos oficiales para los vecinos de tu ciudad."
        }
        action={
          puedePublicarComunicados ? (
            <Button
              variant="primary"
              size="md"
              leftIcon={<Plus size={16} />}
              onClick={() => router.push("/institucion/comunicados/nuevo")}
            >
              Crear comunicado
            </Button>
          ) : null
        }
      />

      {/* Alcance territorial y operaciones habilitadas (solo lectura) */}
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
              ) : puedeGestionarReclamos ? (
                <Badge variant="info" size="sm">
                  Institución Especializada
                </Badge>
              ) : (
                <Badge variant="info" size="sm" icon={<Megaphone size={11} />}>
                  Comunicados oficiales
                </Badge>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {puedeGestionarReclamos && (
                <Badge variant="outline" size="sm" icon={<FileText size={11} />}>
                  Reclamos
                </Badge>
              )}
              {puedePublicarComunicados && (
                <Badge variant="outline" size="sm" icon={<Megaphone size={11} />}>
                  Comunicados
                </Badge>
              )}
            </div>
          </div>

          {puedeGestionarReclamos && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-text-muted mr-1">
                <Tag size={12} />
                Alcance de categorías:
              </span>
              {Number(perfilInstitucion.es_principal) === 1 ? (
                <span className="text-xs text-text-secondary">
                  Cobertura general automática para todas las categorías sin institución especializada asignada.
                </span>
              ) : Array.isArray(perfilInstitucion.categorias) && perfilInstitucion.categorias.length > 0 ? (
                perfilInstitucion.categorias.map((cat) => (
                  <Badge key={cat.id} variant="outline" size="sm">
                    {cat.nombre}
                  </Badge>
                ))
              ) : (
                <span className="text-xs text-text-muted">
                  Sin categorías especializadas asignadas por la administración.
                </span>
              )}
            </div>
          )}
        </section>
      )}

      {!puedeGestionarReclamos ? (
        <section aria-label="Resumen de comunicados oficiales" className="space-y-6">
          <div className="bg-surface rounded-2xl border border-border-subtle p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-base font-bold text-text-primary m-0 flex items-center gap-2">
                <Megaphone size={18} className="text-primary" />
                Tus comunicados oficiales
              </h2>
              <p className="text-xs text-text-secondary m-0">
                {comunicados.length === 0
                  ? "Todavía no publicaste comunicados oficiales en tu ciudad."
                  : `Tenés ${comunicados.length} ${comunicados.length === 1 ? "comunicado publicado" : "comunicados publicados"} visibles para los vecinos.`}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <Button href="/institucion/comunicados" variant="outline" size="sm">
                Ver mis comunicados
              </Button>
              {puedePublicarComunicados && (
                <Button
                  href="/institucion/comunicados/nuevo"
                  variant="primary"
                  size="sm"
                  leftIcon={<Plus size={14} />}
                >
                  Publicar comunicado
                </Button>
              )}
            </div>
          </div>

          {comunicados.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-text-primary m-0">
                Últimos comunicados publicados
              </h3>
              {comunicados.slice(0, 5).map((com) => (
                <div
                  key={com.id || com.id_comunicado}
                  className="bg-surface rounded-xl p-4 border border-border-subtle shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0 space-y-1">
                    <p className="text-sm font-bold text-text-primary m-0 truncate">
                      {com.titulo}
                    </p>
                    <p className="text-xs text-text-muted m-0">
                      {com.categoriaNombre || com.categoria || "Comunicado oficial"}
                      {com.fecha_creacion ? ` · ${tiempoRelativo(com.fecha_creacion)}` : ""}
                    </p>
                  </div>
                  <Button href="/institucion/comunicados" variant="outline" size="sm" className="shrink-0">
                    Gestionar
                  </Button>
                </div>
              ))}
            </div>
          )}
        </section>
      ) : (
        <>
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
        </>
      )}

    </div>
  );
}
