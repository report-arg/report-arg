"use client";

import {
  MapPin,
  Users,
  Building2,
  Star,
  CheckCircle,
  Clock,
  Power,
  User,
} from "lucide-react";
import Modal from "@/components/ui/Modal";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { tiempoRelativo } from "@/utils/dateFormatters";

/**
 * Modal de detalle para una ciudad agrupada en la bandeja de solicitudes de activación.
 * Muestra el desglose de demanda, las instituciones vinculadas (verificadas y pendientes)
 * y el listado de solicitantes ordenados por relevancia.
 */
export default function SolicitudActivacionDetalleModal({
  isOpen = false,
  onClose = () => {},
  ciudadGrupo = null,
  onActivarCiudad = null,
  onVerificarInstitucion = null,
}) {
  if (!ciudadGrupo) return null;

  const verificadas = Array.isArray(ciudadGrupo.instituciones_verificadas)
    ? ciudadGrupo.instituciones_verificadas
    : [];
  const pendientes = Array.isArray(ciudadGrupo.instituciones_pendientes)
    ? ciudadGrupo.instituciones_pendientes
    : [];
  const solicitantes = Array.isArray(ciudadGrupo.solicitantes)
    ? ciudadGrupo.solicitantes
    : [];
  const esPendiente = ciudadGrupo.estado === "pendiente";

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`${ciudadGrupo.nombre_ciudad}, ${ciudadGrupo.provincia}`}
      description={
        ciudadGrupo.tipo_solicitud === "reactivacion"
          ? "Detalle de demanda y estado institucional para la reactivación de esta localidad."
          : "Detalle de demanda y estado institucional para la activación de esta localidad."
      }
      icon={<MapPin size={20} />}
      maxWidth="lg"
    >
      <div className="space-y-5">
        {/* Resumen de demanda */}
        <div className="grid grid-cols-3 gap-2.5">
          <div className="p-3 rounded-xl bg-surface-subtle border border-border-subtle">
            <p className="text-[11px] font-semibold text-text-muted m-0">Solicitudes</p>
            <p className="text-lg font-extrabold text-text-primary m-0 mt-0.5">
              {ciudadGrupo.total_solicitudes}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-surface-subtle border border-border-subtle">
            <p className="text-[11px] font-semibold text-text-muted m-0">Ciudadanos</p>
            <p className="text-lg font-extrabold text-text-primary m-0 mt-0.5">
              {ciudadGrupo.ciudadanos_count}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-surface-subtle border border-border-subtle">
            <p className="text-[11px] font-semibold text-text-muted m-0">Instituciones</p>
            <p className="text-lg font-extrabold text-text-primary m-0 mt-0.5">
              {ciudadGrupo.instituciones_count}
            </p>
          </div>
        </div>

        {/* Instituciones registradas en la localidad */}
        <div className="space-y-2.5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-text-muted m-0 flex items-center gap-1.5">
            <Building2 size={13} className="text-primary" />
            Instituciones en {ciudadGrupo.nombre_ciudad}
          </h4>

          {verificadas.length === 0 && pendientes.length === 0 ? (
            <div className="p-3.5 rounded-xl bg-surface-subtle/70 border border-dashed border-border-subtle text-xs text-text-muted">
              Todavía no hay instituciones registradas en esta localidad. La ciudad quedará en espera hasta que se verifique una institución principal.
            </div>
          ) : (
            <div className="space-y-2">
              {verificadas.map((inst) => (
                <div
                  key={`ver-${inst.id}`}
                  className="p-3 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/50 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-bold text-text-primary truncate">
                        {inst.nombre}
                      </span>
                      <Badge variant="success" size="sm" icon={<CheckCircle size={11} />}>
                        Verificada
                      </Badge>
                      {inst.postula_principal && (
                        <Badge variant="primary" size="sm" icon={<Star size={11} />}>
                          Postula a principal
                        </Badge>
                      )}
                    </div>
                    {inst.email && (
                      <p className="text-[11px] text-text-muted m-0 truncate">{inst.email}</p>
                    )}
                  </div>
                </div>
              ))}

              {pendientes.map((inst) => (
                <div
                  key={`pend-${inst.id}`}
                  className="p-3 rounded-xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/50 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs font-bold text-text-primary truncate">
                        {inst.nombre}
                      </span>
                      <Badge variant="warning" size="sm" icon={<Clock size={11} />}>
                        Pendiente de verificar
                      </Badge>
                      {inst.postula_principal && (
                        <Badge variant="primary" size="sm" icon={<Star size={11} />}>
                          Postula a principal
                        </Badge>
                      )}
                    </div>
                    {inst.email && (
                      <p className="text-[11px] text-text-muted m-0 truncate">{inst.email}</p>
                    )}
                  </div>

                  {esPendiente && onVerificarInstitucion && (
                    <Button
                      variant="primary"
                      size="sm"
                      leftIcon={<CheckCircle size={13} />}
                      onClick={() => {
                        onClose();
                        onVerificarInstitucion(inst);
                      }}
                      className="shrink-0"
                    >
                      Verificar
                    </Button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Solicitantes registrados */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-text-muted m-0 flex items-center gap-1.5">
              <Users size={13} className="text-primary" />
              Personas y entidades que solicitaron ({solicitantes.length})
            </h4>
          </div>

          <div className="max-h-56 overflow-y-auto divide-y divide-border-subtle rounded-xl border border-border-subtle bg-surface">
            {solicitantes.map((sol) => {
              const esInst = sol.tipo_solicitante === "institucion";
              return (
                <div
                  key={sol.id_solicitud}
                  className="px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 text-xs"
                >
                  <div className="min-w-0 flex flex-wrap items-center gap-1.5">
                    <Badge
                      variant={esInst ? "info" : "neutral"}
                      size="sm"
                      icon={esInst ? <Building2 size={11} /> : <User size={11} />}
                    >
                      {esInst ? "Institución" : "Ciudadano"}
                    </Badge>
                    <span className="font-semibold text-text-primary truncate">
                      {sol.nombre}
                    </span>
                    {sol.postula_principal && (
                      <Badge variant="primary" size="sm" icon={<Star size={11} />}>
                        Postula a principal
                      </Badge>
                    )}
                  </div>
                  <span className="text-[11px] text-text-muted shrink-0">
                    {sol.fecha_creacion ? tiempoRelativo(sol.fecha_creacion) : "Reciente"}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Pie de acciones */}
        <div className="pt-3 border-t border-border-subtle flex flex-wrap items-center justify-end gap-2">
          <Button variant="outline" size="sm" onClick={onClose}>
            Cerrar
          </Button>
          {esPendiente && verificadas.length > 0 && onActivarCiudad && (
            <Button
              variant="success"
              size="sm"
              leftIcon={<Power size={14} />}
              onClick={() => {
                onClose();
                onActivarCiudad(ciudadGrupo);
              }}
            >
              Activar ciudad
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
}

