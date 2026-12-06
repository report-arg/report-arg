"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import {
  MapPin,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  RefreshCw,
  ArrowRight,
  LogIn,
  Building2,
  ShieldCheck,
  Info,
} from "lucide-react";
import { toast } from "sonner";
import { authService } from "@/services/authService";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import InstitucionEstadoSolicitudView from "@/components/institucion/InstitucionEstadoSolicitudView";
import SolicitudActivacionForm from "@/components/ciudades/SolicitudActivacionForm";
import SolicitudActivacionHistorial from "@/components/ciudades/SolicitudActivacionHistorial";
import { formatearFecha } from "@/utils/dateFormatters";

const CONTEXTO_CONFIG = {
  ciudad_inactiva: {
    badge: "Ciudad no activa",
    variant: "warning",
    Icon: MapPin,
    accentBar: "from-amber-400 via-amber-500 to-amber-400",
    iconBox:
      "bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-800/60",
    getTitle: (ciudad) =>
      ciudad?.nombre
        ? `${ciudad.nombre} todavía no está activa en ReportARG`
        : "Tu localidad todavía no está activa en ReportARG",
    getDescription: (ciudad) =>
      `Actualmente ${
        ciudad?.nombre || "esta localidad"
      } no se encuentra habilitada para operar. Para iniciar la actividad comunitaria, el equipo administrador debe aprobar su activación y designar una institución principal.`,
  },
  ciudad_desactivada: {
    badge: "Ciudad pausada",
    variant: "warning",
    Icon: AlertTriangle,
    accentBar: "from-amber-500 via-orange-500 to-amber-500",
    iconBox:
      "bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-800/60",
    getTitle: (ciudad) =>
      ciudad?.nombre
        ? `${ciudad.nombre} se encuentra temporalmente inactiva`
        : "Esta ciudad se encuentra temporalmente inactiva",
    getDescription: (ciudad) =>
      `Las operaciones activas en ${
        ciudad?.nombre || "esta localidad"
      } fueron pausadas administrativamente. Podés solicitar su reactivación para que el equipo evalúe nuevamente los requisitos operativos.`,
  },
  solicitud_pendiente: {
    badge: "Solicitud en revisión",
    variant: "info",
    Icon: Clock,
    accentBar: "from-[#005CE6] via-[#1479FF] to-[#47A3FF]",
    iconBox:
      "bg-primary-subtle text-primary border-primary/25",
    getTitle: (ciudad) =>
      ciudad?.nombre
        ? `Tu solicitud para ${ciudad.nombre} está en revisión`
        : "Tu solicitud de activación está en revisión",
    getDescription: (ciudad) =>
      `Recibimos tu solicitud para ${
        ciudad?.nombre || "tu localidad"
      }. El equipo de ReportARG la revisará y, una vez habilitada la ciudad con su institución principal, vas a poder operar con normalidad.`,
  },
  solicitud_rechazada: {
    badge: "Solicitud rechazada",
    variant: "danger",
    Icon: XCircle,
    accentBar: "from-rose-500 via-rose-600 to-rose-500",
    iconBox:
      "bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-800/60",
    getTitle: (ciudad) =>
      ciudad?.nombre
        ? `La solicitud para ${ciudad.nombre} no fue aprobada`
        : "Tu solicitud de activación no fue aprobada",
    getDescription: () =>
      "El equipo administrador revisó la solicitud e informó el motivo de la decisión. Podés consultar las observaciones y enviar una nueva solicitud cuando corresponda.",
  },
  ciudad_activa: {
    badge: "Ciudad activa",
    variant: "success",
    Icon: CheckCircle2,
    accentBar: "from-emerald-500 via-emerald-600 to-emerald-500",
    iconBox:
      "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800/60",
    getTitle: (ciudad) =>
      ciudad?.nombre
        ? `¡${ciudad.nombre} ya está activa en ReportARG!`
        : "¡Tu localidad ya está activa en ReportARG!",
    getDescription: (ciudad) =>
      `${
        ciudad?.nombre || "Tu ciudad"
      } cuenta con operación habilitada. Ya podés ingresar a tu panel para participar y gestionar información local.`,
  },
  sin_ciudad: {
    badge: "Estado territorial",
    variant: "primary",
    Icon: Info,
    accentBar: "from-[#005CE6] via-[#1479FF] to-[#47A3FF]",
    iconBox: "bg-primary-subtle text-primary border-primary/25",
    getTitle: () => "Estado de activación de ciudades y solicitudes",
    getDescription: () =>
      "Iniciá sesión con tu cuenta de ReportARG para consultar el estado real de tu localidad o institución y enviar solicitudes de activación.",
  },
};

function PasosActivacion({ contexto }) {
  const pasoSolicitudCompleta = [
    "solicitud_pendiente",
    "ciudad_activa",
  ].includes(contexto);
  const pasoCiudadActiva = contexto === "ciudad_activa";

  const pasos = [
    {
      label: "1. Registro de solicitud",
      done: pasoSolicitudCompleta,
      active: !pasoSolicitudCompleta && contexto !== "sin_ciudad",
    },
    {
      label: "2. Revisión administrativa",
      done: pasoCiudadActiva,
      active: contexto === "solicitud_pendiente",
    },
    {
      label: "3. Ciudad habilitada",
      done: pasoCiudadActiva,
      active: false,
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
      {pasos.map((paso) => (
        <div
          key={paso.label}
          className={`px-3.5 py-2.5 rounded-xl border text-xs font-semibold flex items-center gap-2 ${
            paso.done
              ? "bg-emerald-50/70 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-200"
              : paso.active
              ? "bg-primary-subtle border-primary/30 text-primary"
              : "bg-surface-subtle border-border-subtle text-text-muted"
          }`}
        >
          {paso.done ? (
            <CheckCircle2 size={14} className="shrink-0" />
          ) : (
            <Clock size={14} className="shrink-0" />
          )}
          <span className="truncate">{paso.label}</span>
        </div>
      ))}
    </div>
  );
}

export default function EstadoCiudadSolicitudView({
  initialCiudad = "",
  initialProvincia = "",
  embedded = false,
  onPerfilActualizado,
}) {
  const { status: sessionStatus } = useSession();

  const [estadoData, setEstadoData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorCarga, setErrorCarga] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [errorEnvio, setErrorEnvio] = useState("");

  const cargarEstado = useCallback(async () => {
    setLoading(true);
    setErrorCarga("");
    try {
      const res = await authService.getEstadoActivacionCiudad({
        ciudad: initialCiudad || undefined,
        provincia: initialProvincia || undefined,
      });
      if (res?.ok && res?.data) {
        setEstadoData(res.data);
      } else {
        setErrorCarga(
          res?.mensaje || "No se pudo consultar el estado actual de tu localidad."
        );
      }
    } catch (err) {
      setErrorCarga(
        err.response?.data?.mensaje ||
          err.response?.data?.error ||
          "No se pudo conectar con el servidor para consultar el estado."
      );
    } finally {
      setLoading(false);
    }
  }, [initialCiudad, initialProvincia]);

  useEffect(() => {
    if (sessionStatus === "loading") return;
    cargarEstado();
  }, [sessionStatus, cargarEstado]);

  const handleEnviarSolicitud = async (payload) => {
    setEnviando(true);
    setErrorEnvio("");
    try {
      const res = await authService.solicitarActivacionCiudad(payload);
      if (res?.ok) {
        toast.success(
          res.mensaje ||
            "Solicitud enviada correctamente. Quedó pendiente de revisión administrativa."
        );
        await cargarEstado();
      } else {
        setErrorEnvio(
          res?.mensaje || "No se pudo registrar la solicitud de activación."
        );
      }
    } catch (err) {
      setErrorEnvio(
        err.response?.data?.mensaje ||
          err.response?.data?.error ||
          "Ocurrió un error al enviar la solicitud. Intentá nuevamente."
      );
    } finally {
      setEnviando(false);
    }
  };

  if (loading) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-2xl bg-surface border border-border-subtle shadow-xs p-8 sm:p-10 flex flex-col items-center justify-center gap-3 text-center"
      >
        <div className="w-9 h-9 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        <p className="text-xs sm:text-sm font-medium text-text-secondary m-0">
          Consultando el estado actualizado de tu localidad y solicitudes...
        </p>
      </div>
    );
  }

  if (errorCarga) {
    return (
      <div
        role="alert"
        className="rounded-2xl bg-surface border border-rose-200 dark:border-rose-900/50 shadow-xs p-6 sm:p-8 text-center space-y-4"
      >
        <div className="w-12 h-12 rounded-2xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800/60 flex items-center justify-center mx-auto">
          <AlertTriangle size={22} />
        </div>
        <div className="space-y-1">
          <h1 className="text-base sm:text-lg font-bold text-text-primary m-0">
            No pudimos cargar el estado actual
          </h1>
          <p className="text-xs sm:text-sm text-text-secondary max-w-md mx-auto m-0">
            {errorCarga}
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          <Button
            variant="primary"
            size="md"
            onClick={cargarEstado}
            leftIcon={<RefreshCw size={14} />}
          >
            Reintentar
          </Button>
          {!embedded && (
            <Button href="/" variant="outline" size="md">
              Volver al inicio
            </Button>
          )}
        </div>
      </div>
    );
  }

  const contexto = estadoData?.contexto || "sin_ciudad";
  const rol = estadoData?.rol || null;
  const autenticado = Boolean(estadoData?.autenticado);
  const esInstitucion = rol === "institucion";
  const esAdmin = rol === "admin";
  const ciudad = estadoData?.ciudad || null;
  const institucion = estadoData?.institucion || null;
  const solicitudActual = estadoData?.solicitud_actual || null;
  const historialSolicitudes = Array.isArray(estadoData?.historial_solicitudes)
    ? estadoData.historial_solicitudes
    : [];
  const puedeSolicitar = Boolean(estadoData?.puede_solicitar_activacion);

  // Contexto institucional pendiente o rechazado: reutiliza la vista validada de institución
  const esContextoInstitucionPendienteORechazada =
    esInstitucion &&
    (contexto === "institucion_rechazada" || contexto === "institucion_pendiente");

  if (esContextoInstitucionPendienteORechazada && institucion) {
    const perfilInst = {
      ...institucion,
      institucion_verificada: institucion.verificada,
      institucion_status: institucion.status,
    };

    return (
      <div className="space-y-5">
        <InstitucionEstadoSolicitudView
          perfil={perfilInst}
          onPerfilActualizado={(nuevoPerfil) => {
            onPerfilActualizado?.(nuevoPerfil);
            cargarEstado();
          }}
        />

        {ciudad && !ciudad.activa && (
          <div className="max-w-3xl mx-auto space-y-4">
            {solicitudActual?.estado === "pendiente" ? (
              <div className="rounded-2xl bg-surface border border-primary/25 shadow-xs p-5 flex items-start gap-3">
                <Clock size={18} className="text-primary shrink-0 mt-0.5" />
                <div className="space-y-1 text-xs sm:text-sm">
                  <p className="font-bold text-text-primary m-0">
                    Solicitud de activación de {ciudad.nombre} en revisión
                  </p>
                  <p className="text-text-secondary m-0 leading-relaxed">
                    Tu solicitud para activar {ciudad.nombre}, {ciudad.provincia} fue enviada
                    {solicitudActual.fecha_creacion
                      ? ` el ${formatearFecha(solicitudActual.fecha_creacion)}`
                      : ""}
                    . Mientras la ciudad no sea habilitada, la cuenta no podrá operar.
                  </p>
                </div>
              </div>
            ) : puedeSolicitar ? (
              <SolicitudActivacionForm
                ciudadNombre={ciudad.nombre}
                provincia={ciudad.provincia}
                tipoSolicitud={ciudad.tipo_solicitud_sugerido || "activacion"}
                esInstitucion={true}
                onSubmitSolicitud={handleEnviarSolicitud}
                enviando={enviando}
                errorEnvio={errorEnvio}
              />
            ) : null}

            <SolicitudActivacionHistorial historial={historialSolicitudes} />
          </div>
        )}
      </div>
    );
  }

  const config = CONTEXTO_CONFIG[contexto] || CONTEXTO_CONFIG.sin_ciudad;
  const HeroIcon = config.Icon;

  const loginCallbackParams = new URLSearchParams();
  if (ciudad?.nombre) loginCallbackParams.set("ciudad", ciudad.nombre);
  if (ciudad?.provincia) loginCallbackParams.set("provincia", ciudad.provincia);
  const loginTargetUrl = `/login?callbackUrl=${encodeURIComponent(
    loginCallbackParams.toString()
      ? `/solicitud-activacion?${loginCallbackParams.toString()}`
      : "/solicitud-activacion"
  )}`;

  const destinoPanel = esAdmin
    ? "/admin/ciudades"
    : esInstitucion
    ? "/institucion"
    : "/ciudadano";

  return (
    <div className="space-y-5">
      {/* Tarjeta principal de estado territorial */}
      <section className="rounded-2xl bg-surface border border-border-subtle shadow-xs overflow-hidden">
        <div className={`h-1.5 w-full bg-gradient-to-r ${config.accentBar}`} />

        <div className="p-6 sm:p-8 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="flex items-start gap-4">
              <div
                className={`w-12 h-12 rounded-2xl border flex items-center justify-center shrink-0 ${config.iconBox}`}
              >
                <HeroIcon size={24} />
              </div>
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={config.variant} size="sm">
                    {config.badge}
                  </Badge>
                  {ciudad?.nombre && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-text-muted">
                      <MapPin size={12} className="text-primary shrink-0" />
                      {ciudad.nombre}
                      {ciudad.provincia ? `, ${ciudad.provincia}` : ""}
                    </span>
                  )}
                </div>

                <h1 className="text-lg sm:text-xl font-extrabold tracking-tight text-text-primary m-0">
                  {config.getTitle(ciudad)}
                </h1>
                <p className="text-xs sm:text-sm text-text-secondary m-0 leading-relaxed">
                  {config.getDescription(ciudad)}
                </p>
              </div>
            </div>

            <Button
              variant="ghost"
              size="sm"
              onClick={cargarEstado}
              leftIcon={<RefreshCw size={14} />}
              className="self-start"
            >
              Actualizar
            </Button>
          </div>

          {contexto !== "sin_ciudad" && <PasosActivacion contexto={contexto} />}

          {/* Detalle de solicitud pendiente */}
          {contexto === "solicitud_pendiente" && solicitudActual && (
            <div className="p-4 rounded-xl bg-surface-subtle border border-border-subtle grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-text-muted block">
                  Tipo de solicitud
                </span>
                <p className="font-semibold text-text-primary m-0 mt-0.5">
                  {solicitudActual.tipo_solicitud === "reactivacion"
                    ? "Reactivación de ciudad"
                    : "Activación de ciudad"}
                </p>
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-text-muted block">
                  Fecha de envío
                </span>
                <p className="font-semibold text-text-primary m-0 mt-0.5">
                  {solicitudActual.fecha_creacion
                    ? formatearFecha(solicitudActual.fecha_creacion)
                    : "Reciente"}
                </p>
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-text-muted block">
                  Interés registrado
                </span>
                <p className="font-semibold text-text-primary m-0 mt-0.5">
                  {Math.max(1, Number(ciudad?.solicitudes_pendientes_localidad || 1))}{" "}
                  {Number(ciudad?.solicitudes_pendientes_localidad || 1) === 1
                    ? "solicitud activa"
                    : "solicitudes activas"}
                </p>
              </div>
            </div>
          )}

          {/* Bloque de motivo de rechazo (estrictamente solo lectura) */}
          {contexto === "solicitud_rechazada" && solicitudActual?.motivo_rechazo && (
            <div
              role="region"
              aria-label="Motivo de rechazo"
              className="p-4 rounded-xl bg-rose-50/75 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800/60 space-y-1.5"
            >
              <span className="text-xs font-bold text-rose-700 dark:text-rose-300 block">
                Motivo informado por la administración:
              </span>
              <p className="text-xs sm:text-sm font-medium text-rose-950 dark:text-rose-100 m-0 leading-relaxed">
                “{solicitudActual.motivo_rechazo}”
              </p>
              {solicitudActual.fecha_resolucion && (
                <span className="text-[11px] text-rose-700/80 dark:text-rose-300/80 block">
                  Revisado el {formatearFecha(solicitudActual.fecha_resolucion)}
                </span>
              )}
            </div>
          )}

          {/* Nota informativa para cuentas institucionales */}
          {esInstitucion && ciudad && !ciudad.activa && (
            <div className="p-3.5 rounded-xl bg-primary-subtle/60 border border-primary/20 flex items-start gap-2.5 text-xs text-text-secondary">
              <Building2 size={16} className="text-primary shrink-0 mt-0.5" />
              <p className="m-0 leading-relaxed">
                Las cuentas institucionales operan exclusivamente dentro de su localidad asignada.
                Una vez que la administración active{" "}
                <strong className="text-text-primary">{ciudad.nombre}</strong>, podrás gestionar
                reclamos y comunicados oficiales desde tu panel institucional.
              </p>
            </div>
          )}

          {/* Acciones contextuales */}
          <div className="pt-3 border-t border-border-subtle flex flex-wrap items-center justify-between gap-3">
            {!autenticado ? (
              <div className="flex flex-wrap items-center gap-2.5">
                <Button
                  href={loginTargetUrl}
                  variant="primary"
                  size="md"
                  leftIcon={<LogIn size={14} />}
                >
                  Iniciar sesión para solicitar activación
                </Button>
                <Button href="/register/citizen" variant="outline" size="md">
                  Crear cuenta ciudadana
                </Button>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-2.5">
                {contexto === "ciudad_activa" ? (
                  <Button
                    href={destinoPanel}
                    variant="success"
                    size="md"
                    rightIcon={<ArrowRight size={14} />}
                  >
                    {esInstitucion
                      ? "Ir al panel institucional"
                      : esAdmin
                      ? "Ir a Gestión de Ciudades"
                      : "Ingresar a mi ciudad"}
                  </Button>
                ) : (
                  <Button
                    href={destinoPanel}
                    variant="secondary"
                    size="md"
                    rightIcon={<ArrowRight size={14} />}
                  >
                    {esInstitucion
                      ? "Volver al panel institucional"
                      : esAdmin
                      ? "Ir a Gestión de Ciudades"
                      : "Volver a mi inicio"}
                  </Button>
                )}

                {esAdmin && (
                  <Button
                    href="/admin/solicitudes"
                    variant="outline"
                    size="md"
                    leftIcon={<ShieldCheck size={14} />}
                  >
                    Ver bandeja de solicitudes
                  </Button>
                )}
              </div>
            )}

            {!embedded && (
              <Button href="/" variant="ghost" size="sm">
                Ir a la portada
              </Button>
            )}
          </div>
        </div>
      </section>

      {/* Formulario real de envío cuando corresponde */}
      {puedeSolicitar && ciudad && (
        <SolicitudActivacionForm
          ciudadNombre={ciudad.nombre}
          provincia={ciudad.provincia}
          tipoSolicitud={ciudad.tipo_solicitud_sugerido || "activacion"}
          esInstitucion={esInstitucion}
          onSubmitSolicitud={handleEnviarSolicitud}
          enviando={enviando}
          errorEnvio={errorEnvio}
        />
      )}

      {/* Historial inmutable de solicitudes previas (conserva rechazos anteriores) */}
      <SolicitudActivacionHistorial historial={historialSolicitudes} />
    </div>
  );
}

