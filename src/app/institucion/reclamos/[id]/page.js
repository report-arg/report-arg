"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft, Calendar, AlertTriangle, XCircle, Users, Clock, Plus
} from "lucide-react";
import apiClient from "@/services/apiClient";
import ConfirmModal from "@/components/ui/ConfirmModal";
import ImageViewer from "@/components/ui/ImageViewer";
import { Button, ReclamoDetailSkeleton, Textarea } from "@/components/ui";
import { formatearFecha } from "@/utils/dateFormatters";
import { toast } from "sonner";

import { PASOS_SECUENCIA } from "@/utils/claimTimelineUtils";

import ReclamoTimeline from "@/components/reclamos/ReclamoTimeline";
import ReclamoDetailHeader from "@/components/reclamos/ReclamoDetailHeader";
import ReclamoActualizacionesSection from "@/components/reclamos/ReclamoActualizacionesSection";
import ReclamoHistorialSection from "@/components/reclamos/ReclamoHistorialSection";
import {
  ReclamoCanceladoBanner,
  ReclamoResueltoBanner,
} from "@/components/reclamos/ReclamoEstadoBanners";
import { useReclamoNotificationSync } from "@/context/NotificationContext";

export default function InstitucionReclamoDetallePage() {
  const params = useParams();
  const router = useRouter();

  const [reclamo, setReclamo] = useState(null);
  const [historial, setHistorial] = useState([]);
  const [actualizaciones, setActualizaciones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [modalResolver, setModalResolver] = useState(false);
  const [modalCancelar, setModalCancelar] = useState(false);
  const [modalConfirmarEstado, setModalConfirmarEstado] = useState(null);
  const [saving, setSaving] = useState(false);

  const [motivoResolucion, setMotivoResolucion] = useState("");
  const [motivoCancelacion, setMotivoCancelacion] = useState("");
  const [nuevaActualizacion, setNuevaActualizacion] = useState("");
  const [mostrarFormActualizacion, setMostrarFormActualizacion] = useState(false);
  const [mostrarTooltipCancelar, setMostrarTooltipCancelar] = useState(false);
  const [modalFoto, setModalFoto] = useState(false);

  const fetchDetalle = useCallback(async ({ silent = false } = {}) => {
    if (!params.id) return;
    if (!silent) setLoading(true);
    try {
      const res = await apiClient.get(`/reclamos/${params.id}`);
      if (res.data?.ok) {
        setReclamo(res.data.data);
        setHistorial(res.data.data.historial || []);
        setActualizaciones(res.data.data.actualizaciones || []);
      } else if (!silent) {
        setError(res.data?.mensaje || "Error al cargar reclamo");
      }
    } catch (err) {
      if (!silent) {
        setError(err.response?.data?.mensaje || "Error al cargar reclamo");
      }
    } finally {
      if (!silent) setLoading(false);
    }
  }, [params.id]);

  useEffect(() => {
    fetchDetalle();
  }, [fetchDetalle]);

  useReclamoNotificationSync(params.id, () => {
    fetchDetalle({ silent: true });
  });

  async function ejecutarAvanzarEstado(nuevoEstado) {
    setSaving(true);
    try {
      const res = await apiClient.patch(`/institucion/reclamos/${params.id}/estado`, { nuevoEstado });
      if (res.data?.ok) {
        toast.success(`Estado actualizado a "${nuevoEstado}"`);
        setModalConfirmarEstado(null);
        fetchDetalle();
      } else {
        toast.error(res.data?.mensaje || "Error al actualizar estado");
      }
    } catch (err) {
      toast.error(err.response?.data?.mensaje || "Error al actualizar estado");
    } finally {
      setSaving(false);
    }
  }

  function handlePasoClick(pasoKey) {
    if (!reclamo) return;
    if (reclamo.estado === "Cancelado") {
      toast.error("El reclamo está cancelado y no admite cambios de estado.");
      return;
    }
    if (reclamo.estado === "Resuelto") {
      toast.info("El reclamo ya se encuentra resuelto.");
      return;
    }
    if (pasoKey === reclamo.estado) {
      toast.info(`El reclamo ya se encuentra en estado "${pasoKey}".`);
      return;
    }

    const currentStepIdx = PASOS_SECUENCIA.findIndex(p => p.key === reclamo.estado);
    const targetIdx = PASOS_SECUENCIA.findIndex(p => p.key === pasoKey);

    if (targetIdx < currentStepIdx) {
      toast.info(`La etapa "${pasoKey}" ya fue completada previamente.`);
      return;
    }

    if (targetIdx > currentStepIdx + 1) {
      const siguientePaso = PASOS_SECUENCIA[currentStepIdx + 1]?.label;
      toast.warning(`Debés avanzar en orden secuencial. Primero pasá el reclamo a "${siguientePaso}".`);
      return;
    }

    // Es el paso inmediato siguiente
    if (pasoKey === "En revisión") {
      setModalConfirmarEstado({
        nuevoEstado: "En revisión",
        titulo: "¿Comenzar la revisión del reclamo?",
        descripcion: "El reclamo saldrá de la bandeja de pendientes. El ciudadano autor recibirá una notificación interna y se habilitará la publicación de novedades en la bitácora institucional."
      });
    } else if (pasoKey === "En proceso") {
      setModalConfirmarEstado({
        nuevoEstado: "En proceso",
        titulo: "¿Iniciar trabajos operativos?",
        descripcion: "Se indicará que los equipos o cuadrillas están activamente interviniendo en la vía pública o sede. El autor será notificado del avance."
      });
    } else if (pasoKey === "Resuelto") {
      setModalResolver(true);
    }
  }

  async function handleResolver(e) {
    e.preventDefault();
    if (!motivoResolucion.trim()) return toast.error("El mensaje es obligatorio.");
    setSaving(true);
    try {
      const res = await apiClient.post(`/institucion/reclamos/${params.id}/resolver`, { mensaje: motivoResolucion });
      if (res.data?.ok) {
        toast.success("Reclamo resuelto exitosamente.");
        setModalResolver(false);
        fetchDetalle();
      } else {
        toast.error(res.data?.mensaje || "Error al resolver reclamo");
      }
    } catch (err) {
      toast.error(err.response?.data?.mensaje || "Error al resolver reclamo");
    } finally {
      setSaving(false);
    }
  }

  async function handleCancelar(e) {
    e.preventDefault();
    if (!motivoCancelacion.trim()) return toast.error("El motivo es obligatorio.");
    setSaving(true);
    try {
      const res = await apiClient.patch(`/institucion/reclamos/${params.id}/cancelar`, { motivo: motivoCancelacion });
      if (res.data?.ok) {
        toast.success("Reclamo cancelado exitosamente.");
        setModalCancelar(false);
        fetchDetalle();
      } else {
        toast.error(res.data?.mensaje || "Error al cancelar reclamo");
      }
    } catch (err) {
      toast.error(err.response?.data?.mensaje || "Error al cancelar reclamo");
    } finally {
      setSaving(false);
    }
  }

  async function handleAgregarActualizacion(e) {
    e.preventDefault();
    if (!nuevaActualizacion.trim()) return toast.error("El texto no puede estar vacío");
    setSaving(true);
    try {
      const res = await apiClient.post(`/reclamos/${params.id}/actualizaciones`, { texto: nuevaActualizacion });
      if (res.data?.ok) {
        toast.success("Actualización agregada");
        setNuevaActualizacion("");
        setMostrarFormActualizacion(false);
        fetchDetalle();
      } else {
        toast.error(res.data?.mensaje || "Error al agregar actualización");
      }
    } catch (err) {
      toast.error(err.response?.data?.mensaje || "Error al agregar actualización");
    } finally {
      setSaving(false);
    }
  }

  function handleCancelarActualizacion() {
    setNuevaActualizacion("");
    setMostrarFormActualizacion(false);
  }

  if (loading) return <ReclamoDetailSkeleton />;
  if (error) return (
    <div className="max-w-lg mx-auto my-10 p-6 rounded-2xl bg-danger-subtle border border-danger-border text-center text-danger">
      <AlertTriangle size={36} className="mx-auto mb-2 text-danger" />
      <h3 className="text-base font-bold mb-1">Error</h3>
      <p className="text-xs text-danger mb-4">{error}</p>
      <button onClick={() => router.back()} className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-danger-solid hover:bg-danger-solid">
        Volver
      </button>
    </div>
  );

  if (!reclamo) return null;

  const afectados = reclamo.afectadosCount || 0;
  const isTerminal = ['Resuelto', 'Cancelado'].includes(reclamo.estado);

  const ultimoEventoCancelacion = [...historial].reverse().find(h => h.tipo_evento === 'CANCELACION');
  const canceladoPorTipo = reclamo.cancelado_por_tipo || (ultimoEventoCancelacion?.autorRol === 'ciudadano' ? 'ciudadano' : ultimoEventoCancelacion?.autorRol === 'institucion' ? 'institución' : ultimoEventoCancelacion?.autorRol || 'institución');
  const canceladoPorNombre = ultimoEventoCancelacion?.autorNombre;
  const motivoCancelacionActual = reclamo.motivo_cancelacion || (ultimoEventoCancelacion?.detalle?.includes('Motivo:') ? ultimoEventoCancelacion.detalle.split(/Motivo:\s*/i)[1]?.trim() : null);

  return (
    <div className="w-full max-w-7xl mx-auto pb-12">
      {/* Botón Volver */}
      <div className="mb-3">
        <Button
          variant="ghost"
          size="sm"
          leftIcon={<ArrowLeft size={15} />}
          onClick={() => router.back()}
        >
          Volver a la bandeja
        </Button>
      </div>

      {/* Grid Principal: 2 columnas en desktop / 1 en mobile */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Columna Principal: Reclamo, Gestión, Seguimiento (Actualizaciones) */}
        <div className="lg:col-span-2 space-y-6">

          {/* 1. RECLAMO: INFORMACIÓN PRINCIPAL */}
          <div className="bg-surface rounded-2xl border border-border p-5 sm:p-6 shadow-xs">
            <ReclamoDetailHeader
              reclamo={reclamo}
              showAutor
              onOpenPhoto={() => setModalFoto(true)}
            />
          </div>

          {/* 2. GESTIÓN: SECUENCIA DE ESTADOS CON LÍNEA DE PROGRESO */}
          <div className="bg-surface rounded-2xl border border-border p-5 sm:p-6 shadow-xs">
            <div className="mb-5 pb-3 border-b border-border">
              <h2 className="text-base font-bold text-fg tracking-tight">
                Gestión del reclamo
              </h2>
              <p className="text-xs text-fg-muted mt-0.5">
                Seguimiento del proceso operativo y avance secuencial de estados.
              </p>
            </div>

            {/* Caso terminal: Cancelado */}
            {reclamo.estado === 'Cancelado' ? (
              <ReclamoCanceladoBanner
                canceladoPorText={
                  <>
                    Cancelado por: <strong className="capitalize">{canceladoPorTipo}</strong>
                    {canceladoPorNombre && (
                      <span className="font-medium text-danger"> ({canceladoPorNombre})</span>
                    )}
                  </>
                }
                motivo={motivoCancelacionActual}
              />
            ) : (
              <div>
                <ReclamoTimeline 
                  estadoActual={reclamo.estado}
                  variant="institution"
                  onStepClick={handlePasoClick}
                />

                {/* Banner de Resolución si aplica */}
                {reclamo.estado === 'Resuelto' && (
                  <ReclamoResueltoBanner
                    titulo="Reclamo resuelto"
                    mensaje={reclamo.mensaje_resolucion}
                  />
                )}

                {/* Acción secundaria discreta: Cancelar reclamo con (?) a la derecha */}
                {!isTerminal && (
                  <div className="mt-6 pt-3 border-t border-border flex items-center justify-end gap-2 text-xs">
                    {/* Botón Cancelar Reclamo */}
                    <button
                      type="button"
                      onClick={() => setModalCancelar(true)}
                      disabled={saving}
                      className="inline-flex items-center gap-1.5 text-xs text-fg-muted hover:text-danger transition-colors py-1 px-2.5 rounded-lg hover:bg-danger-subtle cursor-pointer border border-transparent hover:border-danger-border"
                      title="Cancelar reclamo con motivo justificado"
                    >
                      <XCircle size={13} />
                      <span>Cancelar reclamo</span>
                    </button>

                    {/* Botón de ayuda (?) con Popover/Tooltip accesible a la derecha */}
                    <div className="relative inline-flex items-center">
                      <button
                        type="button"
                        onClick={() => setMostrarTooltipCancelar(prev => !prev)}
                        onMouseEnter={() => setMostrarTooltipCancelar(true)}
                        onMouseLeave={() => setMostrarTooltipCancelar(false)}
                        onFocus={() => setMostrarTooltipCancelar(true)}
                        onBlur={() => setMostrarTooltipCancelar(false)}
                        aria-label="Ayuda sobre la cancelación de reclamos"
                        aria-expanded={mostrarTooltipCancelar}
                        className="w-5 h-5 rounded-full border border-border bg-surface-sunken text-fg-muted hover:text-fg hover:border-border flex items-center justify-center text-xs font-bold cursor-pointer transition-colors focus:outline-hidden focus:ring-2 focus:ring-primary/30"
                      >
                        ?
                      </button>

                      {/* Popover / Tooltip */}
                      {mostrarTooltipCancelar && (
                        <div
                          role="tooltip"
                          className="absolute bottom-full right-0 mb-2 w-[min(18rem,calc(100vw-3rem))] p-3 rounded-xl bg-surface border border-border shadow-lg text-xs text-fg-secondary leading-relaxed z-30 animate-in fade-in zoom-in-95 duration-150"
                        >
                          <p className="font-semibold text-fg mb-1">
                            Cancelación institucional
                          </p>
                          <p>
                            Permite a la institución cancelar el reclamo indicando un motivo obligatorio, aplicable ante reportes duplicados, fuera de jurisdicción o que no corresponden a gestión operativa.
                          </p>
                          <div className="absolute top-full right-2 w-2 h-2 bg-surface border-b border-r border-border rotate-45 -mt-1" />
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* 3. ACTUALIZACIONES & FORMULARIO INSTITUCIONAL */}
          <div className="bg-surface rounded-2xl border border-border p-5 sm:p-6 shadow-xs">
            <ReclamoActualizacionesSection
              actualizaciones={actualizaciones}
              initialLimit={3}
              titleAs="h3"
              emptyMessage="No hay actualizaciones registradas aún. Podés mantener informados a los ciudadanos agregando una novedad técnica."
              headerAction={
                ['En revisión', 'En proceso'].includes(reclamo.estado) && !mostrarFormActualizacion ? (
                  <Button
                    variant="outline"
                    size="sm"
                    leftIcon={<Plus size={13} />}
                    onClick={() => setMostrarFormActualizacion(true)}
                  >
                    Agregar actualización
                  </Button>
                ) : null
              }
            >
              {['En revisión', 'En proceso'].includes(reclamo.estado) ? (
                mostrarFormActualizacion ? (
                  <form onSubmit={handleAgregarActualizacion} className="mt-3 p-3.5 rounded-xl bg-surface-sunken/80 border border-border space-y-3">
                    <Textarea
                      label="Agregar actualización institucional"
                      value={nuevaActualizacion}
                      onChange={e => setNuevaActualizacion(e.target.value)}
                      placeholder="Informá sobre avances operativos (ej: cuadrilla asignada, inspección en curso)..."
                      rows={3}
                      required
                    />
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={handleCancelarActualizacion}
                        disabled={saving}
                      >
                        Cancelar
                      </Button>
                      <Button
                        type="submit"
                        variant="primary"
                        size="sm"
                        loading={saving}
                        loadingText="Publicando..."
                        disabled={!nuevaActualizacion.trim()}
                      >
                        Publicar actualización
                      </Button>
                    </div>
                  </form>
                ) : null
              ) : reclamo.estado === 'Pendiente' ? (
                <div className="mt-4 pt-3 border-t border-border text-xs text-fg-muted flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
                  <span>Para publicar actualizaciones, avanzá el reclamo a <strong>En revisión</strong>.</span>
                </div>
              ) : null}
            </ReclamoActualizacionesSection>
          </div>
        </div>

        {/* Columna Secundaria: Resumen Operativo e Historial */}
        <div className="space-y-6">

          {/* Resumen Operativo: Datos sin redundancia */}
          <div className="bg-surface rounded-2xl border border-border p-5 shadow-xs">
            <h3 className="text-xs font-bold text-fg-muted uppercase tracking-wider mb-3">
              Resumen Operativo
            </h3>

            <div className="space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-border text-xs">
                <span className="text-fg-muted flex items-center gap-1.5">
                  <Clock size={13} /> Tiempo en estado
                </span>
                <span className="font-semibold text-fg">
                  {reclamo.tiempo_en_estado || (reclamo.diasEnEstado === 0 ? "Menos de un día" : reclamo.diasEnEstado ? `${reclamo.diasEnEstado} días` : 'Menos de un día')}
                </span>
              </div>

              <div className="flex items-center justify-between pb-2 border-b border-border text-xs">
                <span className="text-fg-muted flex items-center gap-1.5">
                  <Users size={13} /> Apoyo vecinal
                </span>
                <span className="font-semibold text-fg">
                  {afectados} vecino{afectados === 1 ? '' : 's'}
                </span>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-fg-muted flex items-center gap-1.5">
                  <Calendar size={13} /> Fecha de creación
                </span>
                <span className="font-semibold text-fg">
                  {formatearFecha(reclamo.fecha_creacion)}
                </span>
              </div>
            </div>
          </div>

          {/* Historial */}
          <div className="bg-surface rounded-2xl border border-border p-5 shadow-xs sticky top-24">
            <ReclamoHistorialSection
              historial={historial}
              institucionNombre={reclamo.institucionNombre}
              initialLimit={3}
              scrollable
              titleAs="h3"
            />
          </div>
        </div>
      </div>

      {/* Modal Confirmar Avance de Estado */}
      <ConfirmModal
        isOpen={!!modalConfirmarEstado}
        onClose={() => !saving && setModalConfirmarEstado(null)}
        onConfirm={() => ejecutarAvanzarEstado(modalConfirmarEstado.nuevoEstado)}
        title={modalConfirmarEstado?.titulo || "Avanzar estado"}
        description={
          modalConfirmarEstado?.nuevoEstado ? (
            <>
              Avanzar reclamo al estado <strong className="text-fg">&quot;{modalConfirmarEstado.nuevoEstado}&quot;</strong>
            </>
          ) : undefined
        }
        variant="primary"
        confirmText={`Confirmar avance a "${modalConfirmarEstado?.nuevoEstado || ''}"`}
        cancelText="Cancelar"
        loading={saving}
        loadingText="Actualizando..."
      >
        <p className="text-xs text-fg-secondary leading-relaxed bg-surface-sunken p-3 rounded-xl border border-border">
          {modalConfirmarEstado?.descripcion}
        </p>
      </ConfirmModal>

      {/* Modal Resolver */}
      <ConfirmModal
        isOpen={modalResolver}
        onClose={() => !saving && setModalResolver(false)}
        onConfirm={handleResolver}
        title="Resolver Reclamo"
        description="Cierre oficial del caso ante la comunidad"
        variant="success"
        confirmText="Confirmar Resolución"
        cancelText="Cancelar"
        loading={saving}
        loadingText="Guardando..."
        confirmDisabled={!motivoResolucion.trim()}
      >
        <Textarea
          label="Mensaje de resolución"
          required
          helperText="Será público para los ciudadanos involucrados."
          value={motivoResolucion}
          onChange={e => setMotivoResolucion(e.target.value)}
          placeholder="Detalles del trabajo realizado..."
          rows={4}
        />
      </ConfirmModal>

      {/* Modal Cancelar */}
      <ConfirmModal
        isOpen={modalCancelar}
        onClose={() => !saving && setModalCancelar(false)}
        onConfirm={handleCancelar}
        title="Cancelar Reclamo"
        description="Cierre justificado del reclamo"
        variant="danger"
        confirmText="Confirmar Cancelación"
        cancelText="Volver"
        loading={saving}
        loadingText="Cancelando..."
        confirmDisabled={!motivoCancelacion.trim()}
      >
        <Textarea
          label="Motivo de la cancelación"
          required
          helperText="Indicá el motivo por el cual la institución cancela este reporte."
          value={motivoCancelacion}
          onChange={e => setMotivoCancelacion(e.target.value)}
          placeholder="Ej: Fuera de jurisdicción, reporte duplicado..."
          rows={4}
        />
      </ConfirmModal>

      {/* Visor de Foto Adjunta (Lightbox) */}
      <ImageViewer
        isOpen={modalFoto}
        onClose={() => setModalFoto(false)}
        src={reclamo.imagen}
        alt={reclamo.titulo || "Foto adjunta del reclamo"}
        titulo={reclamo.titulo ? `Evidencia fotográfica: ${reclamo.titulo}` : "Evidencia fotográfica"}
      />
    </div>
  );
}
