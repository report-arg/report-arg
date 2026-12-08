"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Globe2,
  MapPin,
  Clock,
  Loader2,
  Inbox,
  Star,
  Building2,
  Users,
  Eye,
  Power,
  CheckCircle,
} from "lucide-react";
import { toast } from "sonner";
import apiClient from "@/services/apiClient";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import CiudadActivarModal from "./CiudadActivarModal";
import SolicitudActivacionDetalleModal from "./SolicitudActivacionDetalleModal";
import { tiempoRelativo } from "@/utils/dateFormatters";

export default function SolicitudesActivacionTab({
  refreshKey = 0,
  onStatsChange,
  onVerificarInstitucion,
  onCiudadActivada,
}) {
  const [ciudadesGrupo, setCiudadesGrupo] = useState([]);
  const [stats, setStats] = useState({
    ciudades_pendientes: 0,
    ciudades_aprobadas: 0,
    ciudades_listas: 0,
    solicitudes_pendientes: 0,
    postulantes_principal: 0,
  });
  const [filtroEstado, setFiltroEstado] = useState("pendiente");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Modales locales
  const [modalDetalle, setModalDetalle] = useState(null);
  const [modalActivar, setModalActivar] = useState(null);
  const [instPrincipalId, setInstPrincipalId] = useState("");
  const [procesando, setProcesando] = useState(false);

  const cargarSolicitudes = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await apiClient.get(
        `/admin/ciudades/solicitudes-activacion?estado=${encodeURIComponent(filtroEstado)}&agrupado=1`
      );
      if (res.data?.ok) {
        setCiudadesGrupo(Array.isArray(res.data.data) ? res.data.data : []);
        if (res.data.stats) {
          setStats(res.data.stats);
          onStatsChange?.(res.data.stats);
        }
      } else {
        setError(res.data?.mensaje || "No se pudieron cargar las solicitudes de activación.");
      }
    } catch (err) {
      setError(
        err.response?.data?.mensaje ||
          "Error al conectar con el servidor para consultar las solicitudes de ciudades."
      );
    } finally {
      setLoading(false);
    }
  }, [filtroEstado, onStatsChange]);

  useEffect(() => {
    cargarSolicitudes();
  }, [cargarSolicitudes, refreshKey]);

  const abrirModalActivar = (grupo) => {
    const elegibles = Array.isArray(grupo.instituciones_verificadas)
      ? grupo.instituciones_verificadas
      : [];
    const preferida =
      elegibles.find((i) => i.postula_principal) ||
      elegibles.find((i) => i.es_principal) ||
      elegibles[0];

    setInstPrincipalId(preferida ? String(preferida.id) : "");
    setModalActivar({
      id: grupo.id_ciudad,
      nombre: grupo.nombre_ciudad,
      provincia: grupo.provincia,
      instituciones_elegibles: elegibles,
    });
  };

  const handleConfirmarActivar = async () => {
    if (!modalActivar?.id || !instPrincipalId) return;
    setProcesando(true);
    try {
      const res = await apiClient.patch(`/admin/ciudades/${modalActivar.id}/estado`, {
        activa: true,
        id_institucion_principal: Number(instPrincipalId),
      });
      if (res.data?.ok) {
        toast.success(
          res.data.mensaje || `La ciudad ${modalActivar.nombre} fue activada correctamente.`
        );
        setModalActivar(null);
        setInstPrincipalId("");
        await cargarSolicitudes();
        onCiudadActivada?.();
        if (typeof window !== "undefined") {
          window.dispatchEvent(new Event("admin:solicitudes-updated"));
        }
      } else {
        toast.error(res.data?.mensaje || "No se pudo activar la ciudad.");
      }
    } catch (err) {
      toast.error(
        err.response?.data?.mensaje ||
          "No se pudo activar la ciudad. Verificá que cuente con una institución principal verificada."
      );
    } finally {
      setProcesando(false);
    }
  };

  return (
    <div className="bg-surface rounded-2xl border border-border-subtle shadow-xs overflow-hidden">
      <div className="p-4 sm:p-5 border-b border-border-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <h3 className="text-sm font-bold text-text-primary m-0">
            Solicitudes de Activación de Ciudades
          </h3>
          <Badge variant={filtroEstado === "pendiente" ? "warning" : "success"} size="sm">
            {ciudadesGrupo.length}{" "}
            {ciudadesGrupo.length === 1
              ? filtroEstado === "pendiente"
                ? "ciudad en espera"
                : "ciudad activada"
              : filtroEstado === "pendiente"
              ? "ciudades en espera"
              : "ciudades activadas"}
          </Badge>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 bg-surface-subtle p-1 rounded-xl border border-border-subtle w-fit">
          {[
            { key: "pendiente", label: `En espera (${stats.ciudades_pendientes ?? 0})` },
            { key: "aprobada", label: `Activadas (${stats.ciudades_aprobadas ?? 0})` },
          ].map((item) => (
            <Button
              key={item.key}
              type="button"
              size="sm"
              variant={filtroEstado === item.key ? "outline" : "ghost"}
              onClick={() => setFiltroEstado(item.key)}
              className={
                filtroEstado === item.key
                  ? "bg-surface text-primary font-bold shadow-2xs"
                  : "text-text-muted"
              }
            >
              {item.label}
            </Button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="py-16 flex flex-col items-center justify-center text-text-muted text-xs gap-2">
          <Loader2 size={24} className="animate-spin text-primary" />
          <span>Consultando solicitudes de activación territorial...</span>
        </div>
      ) : error ? (
        <div className="py-12 px-4 text-center space-y-3">
          <p className="text-xs text-rose-600 font-semibold m-0">{error}</p>
          <Button onClick={cargarSolicitudes} variant="outline" size="sm">
            Reintentar
          </Button>
        </div>
      ) : ciudadesGrupo.length === 0 ? (
        <div className="py-16 flex flex-col items-center justify-center text-center px-4 space-y-2.5">
          <div className="w-12 h-12 rounded-2xl bg-surface-subtle border border-border-subtle flex items-center justify-center text-text-muted">
            <Inbox size={24} />
          </div>
          <h4 className="text-sm font-bold text-text-primary m-0">
            {filtroEstado === "pendiente"
              ? "No hay ciudades en espera de activación"
              : "Todavía no hay ciudades activadas desde solicitudes"}
          </h4>
          <p className="text-xs text-text-muted max-w-md m-0 leading-relaxed">
            {filtroEstado === "pendiente"
              ? "Cuando vecinos o instituciones soliciten activar o reactivar una localidad, aparecerán agrupadas aquí priorizando las que ya cuentan con institución principal."
              : "Cuando actives una ciudad con solicitudes en espera, su historial aparecerá registrado en esta vista."}
          </p>
          <div className="pt-1">
            <Link href="/admin/ciudades">
              <Button variant="outline" size="sm" leftIcon={<Globe2 size={14} />}>
                Ir a Gestión de Ciudades
              </Button>
            </Link>
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-surface-subtle border-b border-border-subtle text-text-muted font-bold uppercase tracking-wider text-[11px]">
                <th className="py-3 px-4">Ciudad</th>
                <th className="py-3 px-4">Demanda</th>
                <th className="py-3 px-4">Preparación institucional</th>
                <th className="py-3 px-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {ciudadesGrupo.map((grupo) => {
                const esPendiente = grupo.estado === "pendiente";
                const instVerificadas = grupo.instituciones_verificadas || [];
                const instPendientes = grupo.instituciones_pendientes || [];
                const destacadaVerificada = instVerificadas[0] || null;
                const destacadaPendiente = instPendientes[0] || null;

                return (
                  <tr key={grupo.key} className="hover:bg-surface-subtle/50 transition-colors">
                    {/* Ciudad */}
                    <td className="py-3.5 px-4">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <MapPin size={13} className="text-primary shrink-0" />
                          <span className="font-bold text-text-primary">
                            {grupo.nombre_ciudad}, {grupo.provincia}
                          </span>
                          <Badge
                            variant={grupo.tipo_solicitud === "reactivacion" ? "warning" : "default"}
                            size="sm"
                          >
                            {grupo.tipo_solicitud === "reactivacion" ? "Reactivación" : "Activación"}
                          </Badge>
                        </div>
                        <span className="text-[11px] text-text-muted flex items-center gap-1">
                          <Clock size={11} className="shrink-0" />
                          Última solicitud:{" "}
                          {grupo.ultima_solicitud ? tiempoRelativo(grupo.ultima_solicitud) : "Reciente"}
                        </span>
                      </div>
                    </td>

                    {/* Demanda agrupada */}
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="space-y-1">
                        <p className="font-bold text-text-primary m-0 flex items-center gap-1.5">
                          <Users size={13} className="text-primary shrink-0" />
                          <span>
                            {grupo.total_solicitudes}{" "}
                            {grupo.total_solicitudes === 1 ? "solicitud" : "solicitudes"}
                          </span>
                        </p>
                        <p className="text-[11px] text-text-muted m-0">
                          {grupo.ciudadanos_count}{" "}
                          {grupo.ciudadanos_count === 1 ? "ciudadano" : "ciudadanos"} ·{" "}
                          {grupo.instituciones_count}{" "}
                          {grupo.instituciones_count === 1 ? "institución" : "instituciones"}
                        </p>
                      </div>
                    </td>

                    {/* Preparación institucional / Potencial de activación */}
                    <td className="py-3.5 px-4">
                      {!esPendiente ? (
                        <Badge variant="success" size="sm" icon={<CheckCircle size={11} />}>
                          Ciudad activada
                        </Badge>
                      ) : grupo.estado_preparacion === "lista_para_activar" && destacadaVerificada ? (
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <Badge variant="success" size="sm" icon={<CheckCircle size={11} />}>
                              Lista para activar
                            </Badge>
                            {destacadaVerificada.postula_principal && (
                              <Badge variant="primary" size="sm" icon={<Star size={11} />}>
                                Postula a principal
                              </Badge>
                            )}
                          </div>
                          <p className="text-[11px] text-text-secondary m-0 flex items-center gap-1">
                            <Building2 size={11} className="shrink-0 text-text-muted" />
                            <span className="font-semibold text-text-primary">
                              {destacadaVerificada.nombre}
                            </span>
                            {instVerificadas.length > 1 && (
                              <span className="text-text-muted">
                                (+{instVerificadas.length - 1} más)
                              </span>
                            )}
                          </p>
                        </div>
                      ) : grupo.estado_preparacion === "pendiente_verificacion" && destacadaPendiente ? (
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <Badge variant="warning" size="sm" icon={<Clock size={11} />}>
                              Falta verificar institución
                            </Badge>
                            {destacadaPendiente.postula_principal && (
                              <Badge variant="primary" size="sm" icon={<Star size={11} />}>
                                Postula a principal
                              </Badge>
                            )}
                          </div>
                          <p className="text-[11px] text-text-secondary m-0 flex items-center gap-1">
                            <Building2 size={11} className="shrink-0 text-text-muted" />
                            <span className="font-semibold text-text-primary">
                              {destacadaPendiente.nombre}
                            </span>
                            {instPendientes.length > 1 && (
                              <span className="text-text-muted">
                                (+{instPendientes.length - 1} más)
                              </span>
                            )}
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-1">
                          <Badge variant="neutral" size="sm">
                            En espera de institución
                          </Badge>
                          <p className="text-[11px] text-text-muted m-0">
                            Solo demanda vecinal por ahora
                          </p>
                        </div>
                      )}
                    </td>

                    {/* Acciones */}
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <Button
                          variant="outline"
                          size="sm"
                          leftIcon={<Eye size={13} />}
                          onClick={() => setModalDetalle(grupo)}
                        >
                          Detalle
                        </Button>

                        {esPendiente &&
                          grupo.estado_preparacion === "lista_para_activar" &&
                          grupo.id_ciudad && (
                            <Button
                              variant="success"
                              size="sm"
                              leftIcon={<Power size={13} />}
                              onClick={() => abrirModalActivar(grupo)}
                            >
                              Activar ciudad
                            </Button>
                          )}

                        {esPendiente &&
                          grupo.estado_preparacion === "pendiente_verificacion" &&
                          destacadaPendiente &&
                          onVerificarInstitucion && (
                            <Button
                              variant="primary"
                              size="sm"
                              leftIcon={<CheckCircle size={13} />}
                              onClick={() => onVerificarInstitucion(destacadaPendiente)}
                            >
                              Verificar institución
                            </Button>
                          )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal reutilizable para activar ciudad directamente */}
      <CiudadActivarModal
        isOpen={Boolean(modalActivar)}
        onClose={() => !procesando && setModalActivar(null)}
        onConfirm={handleConfirmarActivar}
        ciudad={modalActivar}
        instPrincipalSeleccionada={instPrincipalId}
        setInstPrincipalSeleccionada={setInstPrincipalId}
        loading={procesando}
        showSolicitudesLink={false}
      />

      {/* Modal de detalle de la ciudad agrupada */}
      <SolicitudActivacionDetalleModal
        isOpen={Boolean(modalDetalle)}
        onClose={() => setModalDetalle(null)}
        ciudadGrupo={modalDetalle}
        onActivarCiudad={abrirModalActivar}
        onVerificarInstitucion={onVerificarInstitucion}
      />
    </div>
  );
}
