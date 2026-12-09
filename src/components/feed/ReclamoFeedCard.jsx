"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { MapPin, Share2, Building2, Eye, Users, MessageSquare, ChevronDown, ChevronUp, Loader2, X, User } from "lucide-react";
import ReclamoStatusBadge from "@/components/reclamos/ReclamoStatusBadge";
import { OfficialCommIcon, getCategoryIcon } from "@/components/brand/icons";
import { tiempoRelativo, fechaExacta } from "@/utils/dateFormatters";
import BaseFeedCard from "./BaseFeedCard";

import { useSession } from "next-auth/react";
import apiClient from "@/services/apiClient";
import { toast } from "sonner";
import { useCiudadanoCiudad } from "@/context/CiudadanoCiudadContext";

function iniciales(nombre) {
  if (!nombre) return "C";
  return nombre.split(" ").slice(0, 2).map(w => w[0]).join("").toUpperCase();
}

async function compartirReclamo({ titulo, descripcion, id }) {
  const url = `${window.location.origin}/ciudadano/reclamos/${id}`;
  const text = descripcion ? descripcion.slice(0, 100) : titulo;

  if (navigator.share) {
    try { await navigator.share({ title: titulo, text, url }); } catch { /* cancelado */ }
    return;
  }

  try {
    await navigator.clipboard.writeText(url);
    toast.success("¡Enlace al reclamo copiado!");
  } catch {
    prompt("Copiá el enlace:", url);
  }
}

export default function ReclamoFeedCard({ item, priorityImage }) {
  const router = useRouter();
  const { data: session } = useSession();
  const { puedeOperarEnCiudadActual, esVisitante } = useCiudadanoCiudad();

  const esCiudadano = session?.user?.role === "ciudadano";
  const esInstitucion = session?.user?.role === "institucion";
  const esAutor = session?.user?.id && Number(session.user.id) === Number(item.id_usuario);
  const esTerminal = ["Resuelto", "Cancelado"].includes(item.estado);

  // Determinar si el reclamo está asignado a la institución autenticada
  const esAsignadoInstitucion = esInstitucion && (
    (session?.user?.id_institucion && (item.id_institucion || item.institucionId) && Number(session.user.id_institucion) === Number(item.id_institucion || item.institucionId)) ||
    (item.id_usuario_institucion && Number(session.user.id) === Number(item.id_usuario_institucion))
  );

  const detalleUrl = esInstitucion ? `/institucion/reclamos/${item.id}` : `/ciudadano/reclamos/${item.id}`;

  const tiempo = tiempoRelativo(item.fecha_creacion);
  const fechaLarga = fechaExacta(item.fecha_creacion);
  const CategoryIcon = getCategoryIcon(item.categoriaCodigo || item.categoriaNombre, item.categoriaNombre);

  const [isAfectado, setIsAfectado] = useState(item.isAfectado || false);
  const [afectados, setAfectados] = useState(item.afectadosCount || item.cantidad_afectados || 0);
  const [loadingAfectado, setLoadingAfectado] = useState(false);

  // Estado para desplegar actualizaciones directamente en la card del feed
  const [mostrarActualizaciones, setMostrarActualizaciones] = useState(false);
  const [actualizacionesList, setActualizacionesList] = useState([]);
  const [cargandoActualizaciones, setCargandoActualizaciones] = useState(false);
  const [errorActualizaciones, setErrorActualizaciones] = useState(false);

  async function handleToggleAfectado(e) {
    e.preventDefault();
    e.stopPropagation();

    if (!puedeOperarEnCiudadActual) {
      toast.info(
        esVisitante
          ? "Solo podés adherirte a reclamos de tu ciudad de residencia."
          : "Tu ciudad de residencia aún no se encuentra activa."
      );
      return;
    }

    if (loadingAfectado) return;
    setLoadingAfectado(true);

    const previousIsAfectado = isAfectado;
    const previousAfectados = afectados;

    const newValue = !isAfectado;
    setIsAfectado(newValue);
    setAfectados(prev => prev + (newValue ? 1 : -1));

    try {
      const res = await apiClient.post(`/reclamos/${item.id}/afectado`);
      const data = res.data;

      if (data.ok) {
        if (data.afectado !== newValue) {
          setIsAfectado(data.afectado);
          setAfectados(previousAfectados + (data.afectado ? 1 : -1));
        }
        toast.success(data.mensaje);
      } else {
        setIsAfectado(previousIsAfectado);
        setAfectados(previousAfectados);
        toast.error(data.mensaje || "Error al actualizar");
      }
    } catch (error) {
      setIsAfectado(previousIsAfectado);
      setAfectados(previousAfectados);
      console.error("Error en toggle afectado:", error);
      toast.error(error.response?.data?.mensaje || "Ocurrió un error");
    } finally {
      setLoadingAfectado(false);
    }
  }

  function handleToggleActualizaciones(e) {
    e.preventDefault();
    e.stopPropagation();

    const proximo = !mostrarActualizaciones;
    setMostrarActualizaciones(proximo);

    if (proximo && actualizacionesList.length === 0) {
      setCargandoActualizaciones(true);
      setErrorActualizaciones(false);
      apiClient.get(`/reclamos/${item.id}/actualizaciones`)
        .then(res => {
          if (res.data?.ok) {
            setActualizacionesList(res.data.data || []);
          } else {
            setErrorActualizaciones(true);
          }
        })
        .catch(() => setErrorActualizaciones(true))
        .finally(() => setCargandoActualizaciones(false));
    }
  }

  // Título del autor con indicador "(Vos)" si es propio, sin badges invasivos
  const authorDisplay = item.autorNombre
    ? (esAutor ? `${item.autorNombre} (Vos)` : item.autorNombre)
    : (esAutor ? "Vos" : "Ciudadano");

  const Subtitle = (
    <>
      <span title={fechaLarga}>{tiempo}</span>
      {item.direccion && (
        <>
          <span>·</span>
          <span className="inline-flex items-center gap-0.5 text-fg-secondary truncate max-w-[220px]" title={item.direccion}>
            <MapPin size={10} className="text-fg-muted shrink-0" />
            <span className="truncate">{item.direccion}</span>
          </span>
        </>
      )}
      {esAsignadoInstitucion && (
        <>
          <span>·</span>
          <span className="text-primary-fg font-semibold">Asignado a tu institución</span>
        </>
      )}
    </>
  );

  // Categoría limpia
  const Badges = item.categoriaNombre && (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-surface-sunken text-fg-secondary text-xs font-semibold border border-border">
      <CategoryIcon size={11} className="text-primary-fg shrink-0" />
      <span>{item.categoriaNombre}</span>
    </span>
  );

  // Cantidad de vecinos afectados en la jerarquía
  const ExtraContent = afectados > 0 && (
    <div className="flex items-center gap-1.5 text-xs font-medium text-warning mt-1 mb-0.5">
      <Users size={12} className="shrink-0" />
      <span>
        {afectados} vecino{afectados !== 1 ? "s" : ""} afectado{afectados !== 1 ? "s" : ""}
      </span>
    </div>
  );

  const actualizacionesCount = Number(item.actualizacionesCount || item.cantidad_actualizaciones || 0);

  // Texto de la acción principal según rol
  let actionLabel = "Ver reclamo";
  if (esInstitucion) {
    actionLabel = esAsignadoInstitucion ? "Gestionar reclamo" : "Ver detalle";
  }

  const Footer = (
    <div className="flex flex-wrap items-center justify-between w-full gap-2">
      <div className="flex flex-wrap items-center gap-1 sm:gap-2">
        <button
          type="button"
          onClick={() => router.push(detalleUrl)}
          className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold text-primary-fg hover:bg-primary-subtle transition-colors cursor-pointer"
        >
          <Eye size={14} />
          <span>{actionLabel}</span>
        </button>

        {/* Botón de actualizaciones: abre en la misma pantalla tipo comentarios */}
        {actualizacionesCount > 0 && (
          <button
            type="button"
            onClick={handleToggleActualizaciones}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all border cursor-pointer ${
              mostrarActualizaciones
                ? "bg-primary-subtle text-primary-fg border-primary/40 shadow-xs"
                : "text-fg-secondary hover:text-primary-fg hover:bg-surface-sunken border-border bg-surface"
            }`}
            title={mostrarActualizaciones ? "Ocultar actualizaciones" : "Ver actualizaciones del reclamo"}
          >
            <MessageSquare size={13} className="shrink-0" />
            <span>Actualizaciones ({actualizacionesCount})</span>
            {mostrarActualizaciones ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
          </button>
        )}

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            compartirReclamo({ titulo: item.titulo, descripcion: item.descripcion, id: item.id });
          }}
          className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-medium text-fg-secondary hover:bg-surface-sunken transition-colors cursor-pointer"
          title="Compartir publicación"
        >
          <Share2 size={13} />
          <span className="hidden sm:inline">Compartir</span>
        </button>
      </div>

      <div className="flex items-center gap-2 shrink-0 ml-auto">
        {/* Acción "A mí también me pasa" únicamente para ciudadanos que no son autores */}
        {esCiudadano && !esAutor && item.visibilidad !== "privado" && !esTerminal && (
          <button
            type="button"
            onClick={handleToggleAfectado}
            disabled={loadingAfectado || !puedeOperarEnCiudadActual}
            className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-semibold transition-all border ${
              !puedeOperarEnCiudadActual
                ? "opacity-60 cursor-not-allowed bg-surface-sunken border-border text-fg-muted"
                : isAfectado
                ? "bg-primary text-white border-primary shadow-xs hover:bg-[var(--color-brand-600)] cursor-pointer"
                : "bg-surface border-border text-fg-secondary hover:bg-surface-sunken hover:border-border cursor-pointer"
            }`}
            title={
              !puedeOperarEnCiudadActual
                ? "Solo podés adherirte a reclamos de tu ciudad de residencia activa"
                : isAfectado
                ? "Ya indicaste que te afecta"
                : "Indicar que a mí también me pasa"
            }
          >
            <Users size={13} className={isAfectado ? "text-white" : "text-fg-muted"} />
            <span>A mí también me pasa</span>
            {afectados > 0 && (
              <span
                className={`px-1.5 py-0.2 rounded-full text-xs font-bold ${
                  isAfectado ? "bg-white/20 text-white" : "bg-surface-sunken text-fg-muted"
                }`}
              >
                {afectados}
              </span>
            )}
          </button>
        )}

        <ReclamoStatusBadge estado={item.estado} />
      </div>
    </div>
  );

  // Panel desplegable de actualizaciones en la misma pantalla
  const ExpandedPanel = mostrarActualizaciones && (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between pb-1.5 border-b border-border/80">
        <span className="text-xs font-bold text-fg flex items-center gap-1.5">
          <MessageSquare size={13} className="text-primary-fg shrink-0" />
          <span>Actualizaciones del reclamo</span>
          <span className="text-xs font-normal text-fg-muted">({actualizacionesCount})</span>
        </span>
        <button
          type="button"
          onClick={() => setMostrarActualizaciones(false)}
          className="text-fg-muted hover:text-fg p-0.5 rounded-md hover:bg-surface transition-colors cursor-pointer"
          aria-label="Cerrar panel de actualizaciones"
        >
          <X size={13} />
        </button>
      </div>

      {cargandoActualizaciones ? (
        <div className="py-3.5 flex items-center justify-center gap-2 text-xs text-fg-muted">
          <Loader2 size={14} className="animate-spin text-primary-fg" />
          <span>Cargando actualizaciones…</span>
        </div>
      ) : errorActualizaciones ? (
        <p className="text-xs text-danger py-2 text-center">
          No se pudieron cargar las actualizaciones.
        </p>
      ) : actualizacionesList.length === 0 ? (
        <p className="text-xs text-fg-muted py-2 text-center">
          Aún no hay actualizaciones registradas para este reporte.
        </p>
      ) : (
        <div className="space-y-2">
          {actualizacionesList.map(act => {
            const esInst = act.tipo_autor === "institucion" || Boolean(act.institucionNombre);
            return (
              <div
                key={act.id}
                className="p-2.5 rounded-xl bg-surface border border-border shadow-2xs"
              >
                <div className="flex items-center justify-between gap-2 mb-1">
                  <div className="flex items-center gap-1.5 min-w-0">
                    {esInst ? (
                      <Building2 size={12} className="text-primary-fg shrink-0" />
                    ) : (
                      <User size={12} className="text-fg-muted shrink-0" />
                    )}
                    <span className="text-xs font-bold text-fg truncate">
                      {act.institucionNombre || act.autorNombre || (esInst ? "Institución" : "Ciudadano")}
                    </span>
                    {esInst && (
                      <span className="text-xs font-semibold text-primary-fg">
                        · Oficial
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-fg-muted shrink-0">
                    {tiempoRelativo(act.fecha_creacion)}
                  </span>
                </div>
                <p className="text-xs text-fg-secondary leading-relaxed whitespace-pre-line">
                  {act.texto}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );

  const HeaderActions = (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-surface-sunken text-fg-secondary border border-border text-xs font-semibold shrink-0">
      <OfficialCommIcon size={10} className="text-primary-fg shrink-0" />
      <span>Reclamo</span>
    </span>
  );

  return (
    <BaseFeedCard
      avatarSrc={item.autorFoto}
      avatarFallback={iniciales(item.autorNombre)}
      title={authorDisplay}
      subtitle={Subtitle}
      headerActions={HeaderActions}
      onClickBody={() => router.push(detalleUrl)}
      bodyTitle={item.titulo}
      bodyDescription={item.descripcion}
      badges={Badges}
      imageSrc={item.imagen}
      priorityImage={priorityImage}
      extraContent={ExtraContent}
      footer={Footer}
      expandedPanel={ExpandedPanel}
    />
  );
}
