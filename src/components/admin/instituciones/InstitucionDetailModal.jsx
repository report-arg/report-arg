"use client";

import { useState, useEffect } from "react";
import {
  Building2,
  MapPin,
  Mail,
  Phone,
  Calendar,
  CheckCircle,
  XCircle,
  ShieldCheck,
  ShieldOff,
  Star,
  Tag,
  UserCheck,
  FileSpreadsheet,
  Check,
  Clock,
  User,
  Loader2,
  FileText,
  Megaphone,
} from "lucide-react";
import apiClient from "@/services/apiClient";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import InstitucionAvatar from "./InstitucionAvatar";
import { formatearFecha } from "@/utils/dateFormatters";
import { formatInstitutionType } from "@/utils/constants";

const ACCION_CONFIG = {
  VERIFICAR_INSTITUCION: { label: "Verificación Aprobada", variant: "success" },
  RECHAZAR_INSTITUCION: { label: "Solicitud Rechazada", variant: "danger" },
  SUSPENDER_INSTITUCION: { label: "Institución Suspendida", variant: "danger" },
  REHABILITAR_INSTITUCION: { label: "Institución Rehabilitada", variant: "success" },
  DESIGNAR_INSTITUCION_PRINCIPAL: { label: "Designada Principal", variant: "primary" },
  REENVIAR_SOLICITUD: { label: "Reintento de Solicitud", variant: "warning" },
  CONVERTIR_A_CIUDADANO: { label: "Conversión a Ciudadano", variant: "neutral" },
};

export default function InstitucionDetailModal({
  isOpen = false,
  onClose,
  institucion,
  categoriasGlobales = [],
  onAprobar,
  onRechazar,
  onCambiarEstado,
  onDesignarPrincipal,
  onActualizarCategorias,
  onActualizarOperaciones,
  procesando = false,
}) {
  const [editandoCategorias, setEditandoCategorias] = useState(false);
  const [editandoOperaciones, setEditandoOperaciones] = useState(false);
  const [puedeGestionarReclamos, setPuedeGestionarReclamos] = useState(true);
  const [puedePublicarComunicados, setPuedePublicarComunicados] = useState(true);
  const [categoriasSeleccionadas, setCategoriasSeleccionadas] = useState([]);
  const [historialAuditoria, setHistorialAuditoria] = useState([]);
  const [loadingAuditoria, setLoadingAuditoria] = useState(false);

  useEffect(() => {
    if (institucion) {
      const idsActuales = Array.isArray(institucion.categorias)
        ? institucion.categorias.map((c) => Number(c.id_categoria ?? c.id))
        : [];
      setCategoriasSeleccionadas(idsActuales);
      setEditandoCategorias(false);
      setEditandoOperaciones(false);
      setPuedeGestionarReclamos(
        institucion.puede_gestionar_reclamos !== undefined
          ? Number(institucion.puede_gestionar_reclamos) === 1
          : true
      );
      setPuedePublicarComunicados(
        institucion.puede_publicar_comunicados !== undefined
          ? Number(institucion.puede_publicar_comunicados) === 1
          : true
      );
    }
  }, [institucion]);

  // Cargar historial de auditoría de la institución al abrir el modal
  useEffect(() => {
    if (isOpen && institucion?.id) {
      let isMounted = true;
      setLoadingAuditoria(true);
      apiClient
        .get(`/admin/auditoria/institucion/${institucion.id}`)
        .then((res) => {
          if (isMounted && res.data?.ok) {
            setHistorialAuditoria(Array.isArray(res.data.data) ? res.data.data : []);
          }
        })
        .catch(() => {
          if (isMounted) setHistorialAuditoria([]);
        })
        .finally(() => {
          if (isMounted) setLoadingAuditoria(false);
        });

      return () => {
        isMounted = false;
      };
    } else {
      setHistorialAuditoria([]);
    }
  }, [isOpen, institucion?.id]);

  if (!institucion) return null;

  const isVerificada = Number(institucion.verificada) === 1;
  const isActiva = Number(institucion.activo ?? 1) === 1;
  const isSuspendida = isVerificada && !isActiva;
  const isRechazada =
    !isVerificada &&
    (institucion.status === "rejected" || Boolean(institucion.motivo_rechazo));
  const isEsPrincipal = Number(institucion.es_principal) === 1;
  const tieneGestionReclamos =
    institucion.puede_gestionar_reclamos !== undefined
      ? Number(institucion.puede_gestionar_reclamos) === 1
      : true;
  const tienePublicarComunicados =
    institucion.puede_publicar_comunicados !== undefined
      ? Number(institucion.puede_publicar_comunicados) === 1
      : true;
  const categoriasReclamo = (Array.isArray(categoriasGlobales) ? categoriasGlobales : []).filter(
    (cat) => String(cat.tipo || "ambos").toLowerCase() !== "comunicado"
  );

  const toggleCategoria = (idCat) => {
    const idNum = Number(idCat);
    setCategoriasSeleccionadas((prev) =>
      prev.includes(idNum) ? prev.filter((id) => id !== idNum) : [...prev, idNum]
    );
  };

  const handleGuardarCategorias = async () => {
    if (!onActualizarCategorias) return;
    const res = await onActualizarCategorias(institucion, categoriasSeleccionadas);
    if (res?.ok) {
      setEditandoCategorias(false);
    }
  };

  const handleGuardarOperaciones = async () => {
    if (!onActualizarOperaciones || (!puedeGestionarReclamos && !puedePublicarComunicados)) return;
    const res = await onActualizarOperaciones(institucion, {
      puede_gestionar_reclamos: isEsPrincipal ? true : puedeGestionarReclamos,
      puede_publicar_comunicados: puedePublicarComunicados,
    });
    if (res?.ok) {
      setEditandoOperaciones(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Ficha de Entidad Institucional"
      description={`Detalles operativos, jurisdicción y estado de ${institucion.nombre}`}
      icon={<Building2 size={20} />}
      maxWidth="xl"
    >
      <div className="space-y-4">
        {/* Cabecera entidad */}
        <div className="p-4 rounded-xl bg-surface-subtle border border-border-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <InstitucionAvatar
              foto={institucion.foto_perfil}
              nombre={institucion.nombre}
              size="lg"
            />
            <div className="min-w-0">
              <h4 className="text-sm font-bold text-text-primary m-0 leading-snug break-words">
                {institucion.nombre}
              </h4>
              <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                <Badge variant="outline" size="sm" pill={false}>
                  {formatInstitutionType(institucion.tipo)}
                </Badge>

                {isEsPrincipal && (
                  <Badge
                    variant="primary"
                    size="sm"
                    icon={<Star size={11} className="fill-current" />}
                  >
                    Institución Principal
                  </Badge>
                )}

                {isSuspendida ? (
                  <Badge variant="danger" size="sm">
                    Suspendida
                  </Badge>
                ) : isVerificada ? (
                  <Badge variant="success" size="sm">
                    Verificada
                  </Badge>
                ) : isRechazada ? (
                  <Badge variant="danger" size="sm">
                    Rechazada
                  </Badge>
                ) : (
                  <Badge variant="warning" size="sm">
                    Pendiente
                  </Badge>
                )}
              </div>
            </div>
          </div>

          {isVerificada && isActiva && !isEsPrincipal && onDesignarPrincipal && (
            <Button
              onClick={() => onDesignarPrincipal(institucion)}
              variant="outline"
              size="sm"
              leftIcon={<Star size={13} />}
              disabled={procesando}
              title="Establecer como institución principal de la ciudad"
            >
              Designar Principal
            </Button>
          )}
        </div>

        {/* Motivo de rechazo si aplica */}
        {isRechazada && institucion.motivo_rechazo && (
          <div className="p-3.5 rounded-xl bg-rose-50/50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900/30 text-xs space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="font-bold text-rose-700 dark:text-rose-400">
                Motivo de rechazo registrado:
              </span>
              {institucion.fecha_rechazo && (
                <span className="text-[11px] text-rose-600/80 dark:text-rose-300/80">
                  Rechazada el {formatearFecha(institucion.fecha_rechazo)} (ventana de 7 días)
                </span>
              )}
            </div>
            <p className="text-rose-900 dark:text-rose-200 m-0 leading-relaxed">
              {institucion.motivo_rechazo}
            </p>
          </div>
        )}

        {/* Grilla de datos */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-surface border border-border-subtle">
            <span className="text-[10px] uppercase font-bold text-text-muted tracking-wider block mb-1">
              Ciudad / Jurisdicción
            </span>
            <p className="font-semibold text-text-primary m-0 flex items-center gap-1.5">
              <MapPin size={13} className="text-text-muted shrink-0" />
              {institucion.ciudad_nombre
                ? `${institucion.ciudad_nombre}${
                    institucion.provincia ? `, ${institucion.provincia}` : ""
                  }`
                : "Sin ciudad asignada"}
            </p>
          </div>

          <div className="p-3 rounded-xl bg-surface border border-border-subtle">
            <span className="text-[10px] uppercase font-bold text-text-muted tracking-wider block mb-1">
              Dirección Declarada
            </span>
            <p className="font-semibold text-text-primary m-0 leading-snug break-words">
              {institucion.direccion || "No especificada"}
            </p>
          </div>

          <div className="p-3 rounded-xl bg-surface border border-border-subtle">
            <span className="text-[10px] uppercase font-bold text-text-muted tracking-wider block mb-1">
              Email Institucional
            </span>
            <p className="font-semibold text-text-primary m-0 flex items-start gap-1.5 break-all leading-snug">
              <Mail size={13} className="text-text-muted shrink-0 mt-0.5" />
              <span>{institucion.email || "Sin email"}</span>
            </p>
          </div>

          <div className="p-3 rounded-xl bg-surface border border-border-subtle">
            <span className="text-[10px] uppercase font-bold text-text-muted tracking-wider block mb-1">
              Teléfono
            </span>
            <p className="font-semibold text-text-primary m-0 flex items-center gap-1.5 break-words">
              <Phone size={13} className="text-text-muted shrink-0" />
              <span>{institucion.telefono || "No especificado"}</span>
            </p>
          </div>

          <div className="p-3 rounded-xl bg-surface border border-border-subtle">
            <span className="text-[10px] uppercase font-bold text-text-muted tracking-wider block mb-1">
              CUIT / Identificación Fiscal
            </span>
            <p className="font-semibold text-text-primary m-0 flex items-center gap-1.5 break-words">
              <FileSpreadsheet size={13} className="text-text-muted shrink-0" />
              <span>{institucion.cuit || "No informado"}</span>
            </p>
          </div>

          <div className="p-3 rounded-xl bg-surface border border-border-subtle">
            <span className="text-[10px] uppercase font-bold text-text-muted tracking-wider block mb-1">
              Responsable / Contacto
            </span>
            <p className="font-semibold text-text-primary m-0 flex items-start gap-1.5 leading-snug break-words">
              <UserCheck size={13} className="text-text-muted shrink-0 mt-0.5" />
              <span>{institucion.nombre_contacto || "No informado"}</span>
            </p>
          </div>

          <div className="p-3 rounded-xl bg-surface border border-border-subtle sm:col-span-2">
            <span className="text-[10px] uppercase font-bold text-text-muted tracking-wider block mb-1">
              Trazabilidad de Registro
            </span>
            <p className="font-semibold text-text-primary m-0 flex flex-wrap items-center gap-1.5">
              <Calendar size={13} className="text-text-muted shrink-0" />
              <span>
                Registrada:{" "}
                {institucion.creado_en
                  ? formatearFecha(institucion.creado_en)
                  : "Fecha no disponible"}
              </span>
              {institucion.fecha_verificacion && (
                <span className="text-text-muted font-normal ml-1">
                  · Verificada el {formatearFecha(institucion.fecha_verificacion)}
                </span>
              )}
            </p>
          </div>
        </div>

        {/* Operaciones y Categorías: visibles únicamente una vez que la institución fue verificada */}
        {isVerificada && (
          <>
            {/* Sección de Operaciones Habilitadas */}
            <div className="p-3.5 rounded-xl bg-surface border border-border-subtle space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <FileText size={14} className="text-primary" />
                  <span className="text-xs font-bold text-text-primary">
                    Operaciones Habilitadas
                  </span>
                </div>

                {onActualizarOperaciones && !editandoOperaciones && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setEditandoOperaciones(true)}
                  >
                    Editar operaciones
                  </Button>
                )}
              </div>

              {!editandoOperaciones ? (
                <div className="flex flex-wrap gap-1.5">
                  {tieneGestionReclamos && (
                    <Badge variant="primary" size="sm" icon={<FileText size={11} />}>
                      Gestionar reclamos
                    </Badge>
                  )}
                  {tienePublicarComunicados && (
                    <Badge variant="info" size="sm" icon={<Megaphone size={11} />}>
                      Publicar comunicados
                    </Badge>
                  )}
                </div>
              ) : (
                <div className="space-y-3 pt-1">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <label className="flex items-center gap-2 p-2.5 rounded-xl border border-border-subtle bg-surface-subtle/60 text-xs cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isEsPrincipal ? true : puedeGestionarReclamos}
                        onChange={(e) => setPuedeGestionarReclamos(e.target.checked)}
                        disabled={procesando || isEsPrincipal}
                        className="h-4 w-4 rounded accent-primary"
                      />
                      <span className="font-semibold text-text-primary">
                        Gestionar reclamos{isEsPrincipal ? " (obligatorio)" : ""}
                      </span>
                    </label>

                    <label className="flex items-center gap-2 p-2.5 rounded-xl border border-border-subtle bg-surface-subtle/60 text-xs cursor-pointer">
                      <input
                        type="checkbox"
                        checked={puedePublicarComunicados}
                        onChange={(e) => setPuedePublicarComunicados(e.target.checked)}
                        disabled={procesando}
                        className="h-4 w-4 rounded accent-primary"
                      />
                      <span className="font-semibold text-text-primary">Publicar comunicados</span>
                    </label>
                  </div>

                  <div className="flex items-center justify-end gap-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setPuedeGestionarReclamos(tieneGestionReclamos);
                        setPuedePublicarComunicados(tienePublicarComunicados);
                        setEditandoOperaciones(false);
                      }}
                      disabled={procesando}
                    >
                      Cancelar
                    </Button>
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      onClick={handleGuardarOperaciones}
                      loading={procesando}
                      disabled={!puedeGestionarReclamos && !puedePublicarComunicados}
                    >
                      Guardar operaciones
                    </Button>
                  </div>
                </div>
              )}
            </div>

            {/* Sección de Categorías Operativas Autorizadas */}
            <div className="p-3.5 rounded-xl bg-surface border border-border-subtle space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <Tag size={14} className="text-primary" />
                  <span className="text-xs font-bold text-text-primary">
                    Categorías de Reclamos Asignadas
                  </span>
                </div>

                {!isEsPrincipal &&
                  tieneGestionReclamos &&
                  onActualizarCategorias &&
                  !editandoCategorias && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setEditandoCategorias(true)}
                    >
                      Configurar categorías
                    </Button>
                  )}
              </div>

              {isEsPrincipal ? (
                <p className="text-xs text-text-secondary m-0 leading-relaxed">
                  <strong>Cobertura general automática:</strong> como Institución Principal, gestiona por defecto todas las categorías de{" "}
                  <strong>{institucion.ciudad_nombre || "su ciudad"}</strong> que no tengan una institución especializada asignada.
                </p>
              ) : !tieneGestionReclamos ? (
                <p className="text-xs text-text-muted m-0 leading-relaxed">
                  Sin gestión de reclamos habilitada. Esta institución opera únicamente con publicación de comunicados oficiales.
                </p>
              ) : !editandoCategorias ? (
                <div className="flex flex-wrap gap-1.5">
                  {Array.isArray(institucion.categorias) &&
                  institucion.categorias.length > 0 ? (
                    institucion.categorias.map((cat) => (
                      <Badge
                        key={cat.id_categoria ?? cat.id}
                        variant="default"
                        size="sm"
                        pill={false}
                      >
                        {cat.nombre}
                      </Badge>
                    ))
                  ) : (
                    <p className="text-xs text-text-muted m-0">
                      Sin categorías específicas asignadas actualmente.
                    </p>
                  )}
                </div>
              ) : (
                <div className="space-y-3 pt-1">
                  <p className="text-[11px] text-text-muted m-0">
                    Seleccioná las categorías que gestiona directamente esta institución en{" "}
                    <strong>{institucion.ciudad_nombre || "su ciudad"}</strong>. Una categoría no
                    puede estar asignada simultáneamente a dos instituciones activas de la misma
                    ciudad.
                  </p>

                  <div className="flex flex-wrap gap-1.5 max-h-44 overflow-y-auto p-2 rounded-xl bg-surface-subtle border border-border-subtle">
                    {categoriasReclamo.map((cat) => {
                      const idCat = Number(cat.id_categoria ?? cat.id);
                      const seleccionada = categoriasSeleccionadas.includes(idCat);
                      return (
                        <Button
                          key={idCat}
                          type="button"
                          size="sm"
                          variant={seleccionada ? "primary" : "outline"}
                          onClick={() => toggleCategoria(idCat)}
                          leftIcon={seleccionada ? <Check size={12} /> : null}
                          className="text-xs"
                        >
                          {cat.nombre}
                        </Button>
                      );
                    })}
                  </div>

                  <div className="flex items-center justify-end gap-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        const idsActuales = Array.isArray(institucion.categorias)
                          ? institucion.categorias.map((c) => Number(c.id_categoria ?? c.id))
                          : [];
                        setCategoriasSeleccionadas(idsActuales);
                        setEditandoCategorias(false);
                      }}
                      disabled={procesando}
                    >
                      Cancelar
                    </Button>
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      onClick={handleGuardarCategorias}
                      loading={procesando}
                    >
                      Guardar categorías
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </>
        )}

        {/* Sección de Historial de Auditoría y Trazabilidad */}
        <div className="p-3.5 rounded-xl bg-surface border border-border-subtle space-y-2.5">
          <div className="flex items-center gap-1.5">
            <Clock size={14} className="text-primary" />
            <span className="text-xs font-bold text-text-primary">
              Historial de Auditoría y Decisiones Administrativas
            </span>
          </div>

          {loadingAuditoria ? (
            <p className="text-xs text-text-muted m-0 flex items-center gap-1.5 leading-4">
              <Loader2 size={13} className="animate-spin text-primary shrink-0" />
              <span>Consultando historial de auditoría...</span>
            </p>
          ) : historialAuditoria.length === 0 ? (
            <p className="text-xs text-text-muted italic m-0 leading-4">
              No se registran eventos administrativos previos para esta institución.
            </p>
          ) : (
            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {historialAuditoria.map((item) => {
                const conf = ACCION_CONFIG[item.accion] || {
                  label: item.accion,
                  variant: "outline",
                };
                return (
                  <div
                    key={item.id}
                    className="p-2.5 rounded-xl bg-surface-subtle border border-border-subtle text-xs space-y-1"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Badge variant={conf.variant} size="sm">
                          {conf.label}
                        </Badge>
                        <span className="text-[11px] text-text-secondary flex items-center gap-1">
                          <User size={11} className="text-text-muted" />
                          <span>Por:</span>
                          <strong className="text-text-primary">
                            {item.actor_nombre || item.actor_email || "Administrador"}
                          </strong>
                          {item.actor_email && item.actor_nombre !== item.actor_email && (
                            <span className="text-text-muted text-[10px]">
                              ({item.actor_email})
                            </span>
                          )}
                        </span>
                      </div>
                      <span className="text-[11px] text-text-muted whitespace-nowrap">
                        {formatearFecha(item.fecha_creacion)}
                      </span>
                    </div>

                    {item.motivo && (
                      <p className="text-xs text-text-primary bg-surface p-2 rounded-lg border border-border-subtle m-0 leading-relaxed">
                        <strong className="text-text-muted text-[10px] uppercase block tracking-wider">
                          Motivo registrado:
                        </strong>
                        {item.motivo}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Botones de acción */}
        <div className="pt-2 flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle">
          <div>
            {isVerificada && onCambiarEstado && (
              <Button
                onClick={() => onCambiarEstado(institucion)}
                variant={isActiva ? "danger-soft" : "success"}
                size="sm"
                leftIcon={isActiva ? <ShieldOff size={13} /> : <ShieldCheck size={13} />}
                disabled={procesando}
              >
                {isActiva ? "Suspender institución" : "Rehabilitar institución"}
              </Button>
            )}
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <Button onClick={onClose} variant="outline" size="sm">
              Cerrar
            </Button>

            {!isVerificada && onAprobar && (
              <Button
                onClick={() => onAprobar(institucion)}
                variant="success"
                size="sm"
                leftIcon={<CheckCircle size={13} />}
                disabled={procesando}
              >
                Verificar
              </Button>
            )}

            {!isVerificada && !isRechazada && onRechazar && (
              <Button
                onClick={() => onRechazar(institucion)}
                variant="danger-soft"
                size="sm"
                leftIcon={<XCircle size={13} />}
                disabled={procesando}
              >
                Rechazar
              </Button>
            )}
          </div>
        </div>
      </div>
    </Modal>
  );
}
