"use client";

import { useState, useEffect, useMemo, Suspense } from "react";
import { useSession } from "next-auth/react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import Link from "next/link";
import { MapPin, ChevronRight, Building2, Eye, ShieldAlert, Filter, Globe, Home } from "lucide-react";
import apiClient from "@/services/apiClient";
import StatusBadge from "@/components/ui/StatusBadge";
import ReclamoProgress from "@/components/reclamos/ReclamoProgress";
import ReclamoFilters from "@/components/reclamos/ReclamoFilters";
import useCategorias from "@/hooks/useCategorias";
import EmptyState from "@/components/ui/EmptyState";
import Button from "@/components/ui/Button";
import { ReclamoCardSkeleton, FetchingContainer, ErrorStateBanner } from "@/components/ui";
import { getCategoryIcon, ReportProblemIcon } from "@/components/brand/icons";
import { tiempoRelativo, fechaExacta } from "@/utils/dateFormatters";
import PageHeader from "@/components/layout/PageHeader";
import { useCiudadanoCiudad } from "@/context/CiudadanoCiudadContext";

function getTextoTemporalCiudadano(r) {
  const fechaRef = r.fecha_ultimo_cambio_estado || r.fecha_creacion;
  const tiempo = tiempoRelativo(fechaRef);
  if (!tiempo) return "";
  if (r.estado === "Pendiente") return `Creado ${tiempo.toLowerCase()}`;
  if (r.estado === "Resuelto") return `Resuelto ${tiempo.toLowerCase()}`;
  if (r.estado === "Cancelado") return `Cancelado ${tiempo.toLowerCase()}`;
  return `${r.estado} desde ${tiempo.toLowerCase()}`;
}

function MisReclamosContent() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const isAdmin = session?.user?.role === "admin";
  const {
    ciudadResidencia,
    ciudadSeleccionada,
    esVisitante,
    procesando,
    seleccionarCiudad,
  } = useCiudadanoCiudad();

  const [reclamos, setReclamos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reloadTick, setReloadTick] = useState(0);

  const [estado, setEstado] = useState(() => searchParams.get("estado") || "Todos");
  const [categoria, setCategoria] = useState(() => searchParams.get("categoria") || "Todas");
  const [orden, setOrden] = useState(() => searchParams.get("orden") || "recientes");
  const [error, setError] = useState("");
  const { categorias } = useCategorias("reclamo");

  useEffect(() => {
    const qs = new URLSearchParams();
    if (estado !== "Todos") qs.set("estado", estado);
    if (categoria !== "Todas") qs.set("categoria", categoria);
    if (orden !== "recientes") qs.set("orden", orden);
    const next = qs.toString();
    router.replace(next ? `${pathname}?${next}` : pathname, { scroll: false });
  }, [estado, categoria, orden, pathname, router]);

  const hayFiltrosActivos = useMemo(() => {
    return estado !== "Todos" || categoria !== "Todas" || orden !== "recientes";
  }, [estado, categoria, orden]);

  useEffect(() => {
    if (status === "loading" || !session?.user?.id) return;
    if (!isAdmin && esVisitante) {
      setLoading(false);
      return;
    }
    let vigente = true;
    setLoading(true);
    setError("");
    const params = {};
    if (estado !== "Todos") params.estado = estado;
    if (categoria !== "Todas") params.categoria = categoria;
    if (orden !== "recientes") params.orderBy = orden;
    apiClient.get('/reclamos/mis-reclamos', { params })
      .then(r => { if (!r.data.ok) throw new Error(r.data.mensaje); if (vigente) setReclamos(r.data.data || []); })
      .catch(err => { if (vigente) setError(err.response?.data?.mensaje || "No se pudieron cargar tus reclamos. Intentá nuevamente."); })
      .finally(() => { if (vigente) setLoading(false); });
    return () => { vigente = false; };
  }, [session, status, estado, categoria, orden, isAdmin, esVisitante, reloadTick]);

  if (!isAdmin && esVisitante) {
    return (
      <div className="w-full space-y-6">
        <PageHeader
          title="Mis reclamos"
          description="Tus reclamos personales pertenecen exclusivamente a tu ciudad de residencia."
        />

        <div className="max-w-xl mx-auto rounded-2xl bg-surface border border-border-subtle shadow-xs p-6 sm:p-8 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-primary-subtle text-primary border border-primary/20 flex items-center justify-center mx-auto">
            <Globe size={22} />
          </div>
          <div className="space-y-1.5">
            <h2 className="text-base sm:text-lg font-bold text-text-primary m-0">
              Estás explorando {ciudadSeleccionada?.nombre || "otra ciudad"} como visitante
            </h2>
            <p className="text-xs sm:text-sm text-text-secondary m-0 leading-relaxed">
              {ciudadResidencia?.activa && ciudadResidencia?.id
                ? `Para no mezclar información entre ciudades, volvé a ${ciudadResidencia.nombre} para consultar y gestionar tus reclamos.`
                : "Tu ciudad de residencia todavía no se encuentra activa en ReportARG. Cuando sea habilitada, vas a poder crear y seguir tus reclamos aquí."}
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-2.5 pt-1">
            {ciudadResidencia?.activa && ciudadResidencia?.id ? (
              <Button
                variant="primary"
                size="md"
                loading={procesando}
                leftIcon={<Home size={14} />}
                onClick={() => seleccionarCiudad(ciudadResidencia.id)}
              >
                Volver a {ciudadResidencia.nombre} para ver mis reclamos
              </Button>
            ) : (
              <Button href="/solicitud-activacion" variant="primary" size="md">
                Ver estado de mi ciudad
              </Button>
            )}
            <Button href="/ciudadano" variant="outline" size="md">
              Seguir explorando
            </Button>
          </div>
        </div>
      </div>
    );
  }

  function handleLimpiarFiltros() {
    setEstado("Todos");
    setCategoria("Todas");
    setOrden("recientes");
  }

  return (
    <div className="w-full">
      {/* Header Unificado Mis Reclamos */}
      <PageHeader
        title="Mis reclamos"
        description="Seguí el avance y las actualizaciones de tus reportes en la ciudad."
        action={
          <button
            type="button"
            onClick={() => router.push("/ciudadano/reclamos/nuevo")}
            className="btn-primary-report shrink-0 cursor-pointer"
          >
            <ReportProblemIcon size={16} />
            <span>Reportar un problema</span>
          </button>
        }
      />

      <ReclamoFilters
        estado={estado}
        categoria={categoria}
        categorias={categorias}
        onEstado={setEstado}
        onCategoria={setCategoria}
        orden={orden}
        onOrden={setOrden}
        onClear={handleLimpiarFiltros}
      />

      {error && (
        <div className="mb-4">
          <ErrorStateBanner
            message={error}
            onRetry={() => setReloadTick((t) => t + 1)}
          />
        </div>
      )}

      {loading && reclamos.length === 0 && (
        <ReclamoCardSkeleton count={3} />
      )}

      {!loading && !error && reclamos.length === 0 && (
        hayFiltrosActivos ? (
          <EmptyState
            icon={Filter}
            title="Sin resultados para los filtros seleccionados"
            description="No encontramos reclamos tuyos que coincidan con los filtros aplicados."
            actionLabel="Limpiar filtros"
            onAction={handleLimpiarFiltros}
          />
        ) : (
          <EmptyState
            title="Todavía no registraste ningún reclamo"
            description="Reportá los problemas que veas en tu ciudad para informar a las autoridades y darles seguimiento."
            actionLabel="Reportar un problema"
            onAction={() => router.push("/ciudadano/reclamos/nuevo")}
          />
        )
      )}

      {!error && reclamos.length > 0 && (
        <FetchingContainer isFetching={loading}>
          <div className="space-y-3">
          {reclamos.map(r => {
            const CategoryIcon = getCategoryIcon(r.categoriaCodigo || r.categoriaNombre, r.categoriaNombre);
            const fechaTooltip = fechaExacta(r.fecha_ultimo_cambio_estado || r.fecha_creacion);

            return (
              <Link
                key={r.id}
                href={`/ciudadano/reclamos/${r.id}`}
                className="block p-4 rounded-2xl bg-surface border border-border-subtle shadow-xs hover:border-primary/40 hover:shadow-sm transition-all duration-200 group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                {/* Fila Superior: Título + Estado Badge + Chevron */}
                <div className="flex items-start justify-between gap-3 mb-1.5">
                  <div className="min-w-0 flex-1">
                    <h2 className="text-base font-bold text-text-primary group-hover:text-primary transition-colors leading-snug line-clamp-2">
                      {r.titulo}
                    </h2>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <StatusBadge status={r.estado} size="sm" />
                    <ChevronRight
                      size={16}
                      className="text-text-muted group-hover:text-primary group-hover:translate-x-0.5 transition-all"
                    />
                  </div>
                </div>

                {/* Fila de Metadatos Limpia (Privado/Público, Categoría, Institución, Ubicación, Editado) */}
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-text-muted mb-3">
                  {/* Visibilidad */}
                  {r.visibilidad === "privado" ? (
                    <span className="inline-flex items-center gap-1 font-semibold text-rose-700 dark:text-rose-400">
                      <ShieldAlert size={12} className="shrink-0" />
                      <span>Privado</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-text-muted">
                      <Eye size={12} className="shrink-0" />
                      <span>Público</span>
                    </span>
                  )}

                  {r.categoriaNombre && (
                    <>
                      <span className="text-border-subtle select-none">·</span>
                      <span className="inline-flex items-center gap-1.5 font-medium text-text-primary">
                        <CategoryIcon size={13} className="text-primary shrink-0" />
                        <span>{r.categoriaNombre}</span>
                      </span>
                    </>
                  )}

                  {r.institucionNombre && (
                    <>
                      <span className="text-border-subtle select-none">·</span>
                      <span className="inline-flex items-center gap-1 text-text-secondary">
                        <Building2 size={12} className="shrink-0 text-text-muted" />
                        <span className="truncate max-w-[200px]">{r.institucionNombre}</span>
                      </span>
                    </>
                  )}

                  {r.direccion && (
                    <>
                      <span className="text-border-subtle select-none">·</span>
                      <span className="inline-flex items-center gap-1 text-text-muted">
                        <MapPin size={12} className="shrink-0" />
                        <span className="truncate max-w-[180px]">{r.direccion}</span>
                      </span>
                    </>
                  )}

                  {r.editado === 1 && (
                    <>
                      <span className="text-border-subtle select-none">·</span>
                      <span className="text-[11px] text-text-muted italic">
                        (editado)
                      </span>
                    </>
                  )}
                </div>

                {/* Barra de Progreso Compacta + Referencia Temporal Única */}
                <div className="pt-2.5 border-t border-border-subtle/70">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="w-full sm:max-w-xs">
                      <ReclamoProgress estado={r.estado} />
                    </div>

                    <div
                      className="text-xs text-text-muted font-medium sm:text-right shrink-0"
                      title={fechaTooltip}
                    >
                      {getTextoTemporalCiudadano(r)}
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
          </div>
        </FetchingContainer>
      )}
    </div>
  );
}

export default function MisReclamosPage() {
  return (
    <Suspense fallback={<ReclamoCardSkeleton count={3} />}>
      <MisReclamosContent />
    </Suspense>
  );
}
