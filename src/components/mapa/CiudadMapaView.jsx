"use client";

import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { MapPin, X } from "lucide-react";
import apiClient from "@/services/apiClient";

import ReclamoStatusBadge from "@/components/reclamos/ReclamoStatusBadge";
import { Skeleton, ErrorStateBanner } from "@/components/ui";
import { CLAIM_STATUSES } from "@/utils/reclamoStatus";
import PageHeader from "@/components/layout/PageHeader";
import { useCiudadanoCiudad } from "@/context/CiudadanoCiudadContext";

const MapaReclamos = dynamic(
  () => import("./MapaReclamos"),
  { ssr: false, loading: () => <Skeleton variant="rectangular" className="h-[500px] w-full" /> }
);

const FILTROS = [
  { key: "", label: "Todos" },
  ...CLAIM_STATUSES.map(estado => ({ key: estado, label: estado }))
];

export default function CiudadMapaView() {
  const router = useRouter();
  const { ciudadSeleccionada } = useCiudadanoCiudad();
  const idCiudadConsulta = ciudadSeleccionada?.id || null;
  const [reclamos, setReclamos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filtro, setFiltro] = useState("");
  const [seleccionado, setSeleccionado] = useState(null);

  const cargarMapa = () => {
    setLoading(true);
    setError("");
    setSeleccionado(null);
    const query = idCiudadConsulta ? `?id_ciudad=${idCiudadConsulta}` : "";
    apiClient.get(`/reclamos/mapa${query}`)
      .then(r => r.data)
      .then(d => {
        if (d.ok) setReclamos(d.data || []);
        else setError("No se pudieron cargar los puntos del mapa.");
      })
      .catch(() => setError("No se pudieron cargar los puntos del mapa."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    cargarMapa();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idCiudadConsulta]);

  const visibles = filtro ? reclamos.filter(r => r.estado === filtro) : reclamos;

  return (
    <div className="w-full">
      {/* Header Unificado Mapa */}
      <PageHeader
        title="Mapa de la ciudad"
        description="Explorá geográficamente los reportes y reclamos activos en tu localidad."
      />

      <div className="flex flex-wrap gap-2 mb-5">
        {FILTROS.map(f => {
          const isActive = filtro === f.key;
          const count = f.key === "" ? reclamos.length : reclamos.filter(r => r.estado === f.key).length;
          return (
            <button
              key={f.key}
              onClick={() => setFiltro(f.key)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer ${
                isActive 
                  ? "bg-primary border-primary text-white shadow-xs" 
                  : "bg-surface border-border-subtle text-text-muted hover:border-primary"
              }`}
            >
              {f.label}
              <span className={`px-1.5 py-0.5 rounded-lg text-[10px] font-bold ${
                isActive ? "bg-white/20 text-white" : "bg-primary-subtle text-primary"
              }`}>
                {loading ? "—" : count}
              </span>
            </button>
          );
        })}
      </div>

      <div className={`grid gap-4 ${seleccionado ? "grid-cols-1 lg:grid-cols-[1fr_300px]" : "grid-cols-1"}`}>
        <div className="relative isolate z-0 rounded-xl overflow-hidden h-[500px] border border-border-subtle shadow-xs bg-surface">
          {loading ? (
            <Skeleton variant="rectangular" className="h-full w-full" />
          ) : error ? (
            <div className="h-full w-full flex items-center justify-center p-4">
              <ErrorStateBanner message={error} onRetry={cargarMapa} className="w-full max-w-md" />
            </div>
          ) : (
            <>
              <MapaReclamos reclamos={visibles} height="500px" onMarkerClick={setSeleccionado} />
              {visibles.length === 0 && (
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-surface/95 backdrop-blur-md border border-border-subtle rounded-xl px-4 py-2.5 flex items-center gap-2 text-sm font-semibold text-text-secondary shadow-md whitespace-nowrap z-[1000]">
                  <MapPin size={16} className="text-primary" />
                  No hay reclamos con ubicación para este filtro
                </div>
              )}
            </>
          )}
        </div>

        {seleccionado && (
          <div className="p-5 rounded-2xl bg-surface border border-border-subtle h-fit shadow-xs relative flex flex-col">
            <div className="flex justify-between items-start mb-3">
              <span className="text-[11px] font-bold text-text-muted tracking-wider">
                RECLAMO #{String(seleccionado.id).padStart(4, "0")}
              </span>
              <button
                onClick={() => setSeleccionado(null)}
                className="text-text-muted hover:text-red-500 transition-colors cursor-pointer p-1 -mr-2 -mt-2 rounded-full hover:bg-surface-subtle"
              >
                <X size={14} />
              </button>
            </div>
            <p className="font-bold text-[15px] text-text-primary mb-1 leading-snug">{seleccionado.titulo}</p>
            {seleccionado.categoriaNombre && (
              <p className="text-xs text-text-muted font-medium mb-4">{seleccionado.categoriaNombre}</p>
            )}
            
            {seleccionado.direccion && (
              <div className="flex items-start gap-2 text-xs text-text-secondary mb-5">
                <MapPin size={14} className="shrink-0 mt-0.5 text-text-muted" />
                <span className="leading-relaxed">{seleccionado.direccion}</span>
              </div>
            )}
            
            <div className="mt-auto pt-4 border-t border-border-subtle flex items-center justify-between">
              <ReclamoStatusBadge estado={seleccionado.estado} />
              <button
                onClick={() => router.push(`/ciudadano/reclamos/${seleccionado.id}`)}
                className="text-xs font-semibold text-primary hover:underline cursor-pointer"
              >
                Ver detalle &rarr;
              </button>
            </div>
          </div>
        )}
      </div>

      {!loading && reclamos.length > 0 && (
        <p className="text-xs font-semibold text-text-muted mt-4 text-right">
          {visibles.length} de {reclamos.length} reclamo{reclamos.length !== 1 ? "s" : ""} con ubicación registrada
        </p>
      )}
    </div>
  );
}
