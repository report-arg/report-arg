"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Globe2,
  MapPin,
  Clock,
  XCircle,
  Loader2,
  Inbox,
  Star,
  Building2,
  User,
  ExternalLink,
} from "lucide-react";
import { toast } from "sonner";
import apiClient from "@/services/apiClient";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import ConfirmModal from "@/components/ui/ConfirmModal";
import Textarea from "@/components/ui/Textarea";
import { tiempoRelativo } from "@/utils/dateFormatters";

export default function SolicitudesActivacionTab({ onStatsChange }) {
  const [solicitudes, setSolicitudes] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    pendientes: 0,
    aprobadas: 0,
    rechazadas: 0,
    postulantes_principal: 0,
  });
  const [filtroEstado, setFiltroEstado] = useState("pendiente");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [modalRechazar, setModalRechazar] = useState(null);
  const [motivoRechazo, setMotivoRechazo] = useState("");
  const [errorMotivo, setErrorMotivo] = useState("");
  const [procesando, setProcesando] = useState(false);

  const cargarSolicitudes = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await apiClient.get(
        `/admin/ciudades/solicitudes-activacion?estado=${encodeURIComponent(filtroEstado)}&limite=50`
      );
      if (res.data?.ok) {
        setSolicitudes(Array.isArray(res.data.data) ? res.data.data : []);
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
  }, [cargarSolicitudes]);

  const handleRechazar = async () => {
    if (!modalRechazar) return;
    if (!motivoRechazo.trim()) {
      setErrorMotivo("Ingresá el motivo del rechazo para informar al solicitante.");
      return;
    }
    setProcesando(true);
    setErrorMotivo("");
    try {
      const res = await apiClient.put(
        `/admin/ciudades/solicitudes-activacion/${modalRechazar.id}/rechazar`,
        { motivo: motivoRechazo.trim() }
      );
      if (res.data?.ok) {
        toast.success(res.data.mensaje || "Solicitud rechazada correctamente.");
        setModalRechazar(null);
        setMotivoRechazo("");
        await cargarSolicitudes();
      } else {
        setErrorMotivo(res.data?.mensaje || "No se pudo rechazar la solicitud.");
      }
    } catch (err) {
      setErrorMotivo(
        err.response?.data?.mensaje || "Error al rechazar la solicitud de activación."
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
            Solicitudes de Activación y Reactivación de Ciudades
          </h3>
          <Badge
            variant={
              filtroEstado === "pendiente"
                ? "warning"
                : filtroEstado === "aprobada"
                ? "success"
                : "danger"
            }
            size="sm"
          >
            {solicitudes.length}
          </Badge>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 bg-surface-subtle p-1 rounded-xl border border-border-subtle w-fit">
          {[
            { key: "pendiente", label: `Pendientes (${stats.pendientes ?? 0})` },
            { key: "aprobada", label: `Aprobadas (${stats.aprobadas ?? 0})` },
            { key: "rechazada", label: `Rechazadas (${stats.rechazadas ?? 0})` },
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
      ) : solicitudes.length === 0 ? (
        <div className="py-16 flex flex-col items-center justify-center text-center px-4 space-y-2.5">
          <div className="w-12 h-12 rounded-2xl bg-surface-subtle border border-border-subtle flex items-center justify-center text-text-muted">
            <Inbox size={24} />
          </div>
          <h4 className="text-sm font-bold text-text-primary m-0">
            No hay solicitudes de ciudades en este estado
          </h4>
          <p className="text-xs text-text-muted max-w-md m-0 leading-relaxed">
            Cuando vecinos o instituciones soliciten activar o reactivar una localidad, aparecerán
            aquí priorizando las postulaciones a institución principal.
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
                <th className="py-3 px-4">Localidad</th>
                <th className="py-3 px-4">Solicitante</th>
                <th className="py-3 px-4">Tipo</th>
                <th className="py-3 px-4">Fecha</th>
                <th className="py-3 px-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-subtle">
              {solicitudes.map((sol) => {
                const esInst = sol.tipo_solicitante === "institucion";
                const postulaPrincipal = Number(sol.postula_principal) === 1;

                return (
                  <tr key={sol.id} className="hover:bg-surface-subtle/50 transition-colors">
                    <td className="py-3.5 px-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5 font-bold text-text-primary">
                          <MapPin size={13} className="text-primary shrink-0" />
                          <span>
                            {sol.nombre_ciudad}, {sol.provincia}
                          </span>
                        </div>
                        {sol.comentario && (
                          <p className="text-[11px] text-text-muted m-0 max-w-xs line-clamp-2">
                            “{sol.comentario}”
                          </p>
                        )}
                        {sol.estado === "rechazada" && sol.motivo_rechazo && (
                          <p className="text-[11px] text-rose-600 dark:text-rose-400 m-0 max-w-xs">
                            Motivo: {sol.motivo_rechazo}
                          </p>
                        )}
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Badge
                            variant={esInst ? "info" : "neutral"}
                            size="sm"
                            icon={esInst ? <Building2 size={11} /> : <User size={11} />}
                          >
                            {esInst ? "Institución" : "Ciudadano"}
                          </Badge>
                          {postulaPrincipal && (
                            <Badge variant="primary" size="sm" icon={<Star size={11} />}>
                              Postula a principal
                            </Badge>
                          )}
                        </div>
                        <p className="font-semibold text-text-primary m-0">
                          {sol.solicitante_nombre || sol.solicitante_email}
                        </p>
                        <p className="text-[11px] text-text-muted m-0">{sol.solicitante_email}</p>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <Badge
                        variant={sol.tipo_solicitud === "reactivacion" ? "warning" : "default"}
                        size="sm"
                      >
                        {sol.tipo_solicitud === "reactivacion" ? "Reactivación" : "Activación"}
                      </Badge>
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="text-xs text-text-muted flex items-center gap-1">
                        <Clock size={12} className="shrink-0" />
                        {sol.fecha_creacion ? tiempoRelativo(sol.fecha_creacion) : "Reciente"}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        {sol.estado === "pendiente" && (
                          <>
                            <Button
                              href="/admin/ciudades"
                              variant="outline"
                              size="sm"
                              leftIcon={<ExternalLink size={13} />}
                            >
                              Gestionar ciudad
                            </Button>
                            <Button
                              variant="danger-soft"
                              size="sm"
                              leftIcon={<XCircle size={13} />}
                              onClick={() => {
                                setMotivoRechazo("");
                                setErrorMotivo("");
                                setModalRechazar(sol);
                              }}
                            >
                              Rechazar
                            </Button>
                          </>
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

      <ConfirmModal
        isOpen={Boolean(modalRechazar)}
        onClose={() => !procesando && setModalRechazar(null)}
        onConfirm={handleRechazar}
        title="Rechazar solicitud de activación"
        description={
          modalRechazar
            ? `Indicá el motivo por el cual no se puede aprobar por ahora la solicitud de ${modalRechazar.nombre_ciudad}, ${modalRechazar.provincia}. Este motivo será visible para el solicitante.`
            : ""
        }
        variant="danger"
        confirmText="Confirmar rechazo"
        cancelText="Cancelar"
        loading={procesando}
        loadingText="Rechazando..."
        confirmDisabled={!motivoRechazo.trim()}
      >
        <Textarea
          label="Motivo del rechazo"
          required
          placeholder="Ej. Todavía no contamos con una institución principal verificada en la localidad..."
          value={motivoRechazo}
          onChange={(e) => {
            setMotivoRechazo(e.target.value);
            if (errorMotivo) setErrorMotivo("");
          }}
          error={errorMotivo}
          maxLength={500}
          showCount
          rows={3}
          disabled={procesando}
        />
      </ConfirmModal>
    </div>
  );
}

