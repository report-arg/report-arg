"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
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
  Users,
  Globe,
  Info,
} from "lucide-react";
import { toast } from "sonner";
import { authService } from "@/services/authService";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import Select from "@/components/ui/Select";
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
        ciudad?.nombre || "tu localidad"
      } no se encuentra habilitada para operar. Podés solicitar su activación para que el equipo administrador evalúe incorporarla junto a una institución principal.`,
  },
  ciudad_desactivada: {
    badge: "Ciudad inactiva",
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
      `Las operaciones en ${
        ciudad?.nombre || "esta localidad"
      } fueron pausadas administrativamente. Podés solicitar su reactivación para volver a operar.`,
  },
  solicitud_pendiente: {
    badge: "Solicitud en revisión",
    variant: "info",
    Icon: Clock,
    accentBar: "from-[#005CE6] via-[#1479FF] to-[#47A3FF]",
    iconBox: "bg-primary-subtle text-primary border-primary/25",
    getTitle: (ciudad) =>
      ciudad?.nombre
        ? `Tu solicitud para ${ciudad.nombre} está en revisión`
        : "Tu solicitud de activación está en revisión",
    getDescription: (ciudad) =>
      `Ya registramos tu solicitud para ${
        ciudad?.nombre || "tu localidad"
      }. Cuando la administración apruebe la activación, vas a poder ingresar y operar normalmente.`,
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
      "Podés revisar el motivo informado por la administración y volver a solicitar la activación cuando corresponda.",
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
      } ya cuenta con operación habilitada. Ingresá a la app para participar con normalidad.`,
  },
  sin_ciudad: {
    badge: "Estado territorial",
    variant: "primary",
    Icon: Info,
    accentBar: "from-[#005CE6] via-[#1479FF] to-[#47A3FF]",
    iconBox: "bg-primary-subtle text-primary border-primary/25",
    getTitle: () => "Estado de activación de ciudades",
    getDescription: () =>
      "Iniciá sesión con tu cuenta de ReportARG para consultar el estado de tu localidad y solicitar su activación.",
  },
};

export default function EstadoCiudadSolicitudView({
  initialCiudad = "",
  initialProvincia = "",
  embedded = false,
  onPerfilActualizado,
}) {
  const router = useRouter();
  const { data: session, status: sessionStatus } = useSession();

  const [estadoData, setEstadoData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorCarga, setErrorCarga] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [errorEnvio, setErrorEnvio] = useState("");

  // Estado del selector de ciudades activas (solo para ciudadanos)
  const [ciudadesActivas, setCiudadesActivas] = useState([]);
  const [ciudadVisitanteId, setCiudadVisitanteId] = useState("");
  const [entrandoVisitante, setEntrandoVisitante] = useState(false);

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

  // Cargar listado de ciudades activas únicamente cuando el usuario es ciudadano y puede explorar como visitante
  useEffect(() => {
    if (!estadoData?.puede_explorar_visitante || estadoData?.ciudad?.activa) {
      return;
    }
    let mounted = true;
    authService
      .getCiudadesActivas()
      .then((res) => {
        if (!mounted) return;
        const lista = res?.ok && Array.isArray(res.data) ? res.data : [];
        setCiudadesActivas(lista);
      })
      .catch(() => {
        if (mounted) setCiudadesActivas([]);
      });
    return () => {
      mounted = false;
    };
  }, [estadoData?.puede_explorar_visitante, estadoData?.ciudad?.activa]);

  const opcionesCiudadesActivas = useMemo(
    () =>
      ciudadesActivas.map((c) => ({
        value: String(c.id),
        label: `${c.nombre}, ${c.provincia}`,
      })),
    [ciudadesActivas]
  );

  const handleEnviarSolicitud = async (payload) => {
    setEnviando(true);
    setErrorEnvio("");
    try {
      const res = await authService.solicitarActivacionCiudad(payload);
      if (res?.ok) {
        toast.success(
          res.mensaje || "Tu solicitud de activación fue registrada correctamente."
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

  const handleEntrarComoVisitante = async () => {
    if (!ciudadVisitanteId || entrandoVisitante) return;
    setEntrandoVisitante(true);
    try {
      const res = await authService.cambiarContextoCiudad(Number(ciudadVisitanteId));
      if (res?.ok && res?.data?.ciudad_seleccionada) {
        const userId = session?.user?.id;
        if (typeof window !== "undefined" && userId) {
          window.sessionStorage.setItem(
            `reportarg_ciudad_contexto_${userId}`,
            String(res.data.ciudad_seleccionada.id)
          );
        }
        toast.success(
          `Ingresando a ${res.data.ciudad_seleccionada.nombre} en modo visitante`
        );
        router.push("/ciudadano");
      } else {
        toast.error(res?.mensaje || "No se pudo ingresar a la ciudad seleccionada.");
      }
    } catch (err) {
      toast.error(
        err.response?.data?.mensaje ||
          err.response?.data?.error ||
          "No se pudo seleccionar la ciudad para ingresar como visitante."
      );
    } finally {
      setEntrandoVisitante(false);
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
          Consultando el estado actual de tu localidad...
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
        <Button
          variant="primary"
          size="md"
          onClick={cargarEstado}
          leftIcon={<RefreshCw size={14} />}
        >
          Reintentar
        </Button>
      </div>
    );
  }

  const contexto = estadoData?.contexto || "sin_ciudad";
  const rol = estadoData?.rol || null;
  const autenticado = Boolean(estadoData?.autenticado);
  const esInstitucion = rol === "institucion";
  const esCiudadano = rol === "ciudadano";
  const esAdmin = rol === "admin";
  const ciudad = estadoData?.ciudad || null;
  const institucion = estadoData?.institucion || null;
  const solicitudActual = estadoData?.solicitud_actual || null;
  const historialSolicitudes = Array.isArray(estadoData?.historial_solicitudes)
    ? estadoData.historial_solicitudes
    : [];
  const puedeSolicitar = Boolean(estadoData?.puede_solicitar_activacion);
  const mostrarBloqueVisitante = Boolean(
    autenticado &&
      esCiudadano &&
      !esInstitucion &&
      estadoData?.puede_explorar_visitante &&
      ciudad &&
      !ciudad.activa
  );

  // Contexto institucional pendiente o rechazado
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
            <section className="rounded-2xl bg-surface border border-border-subtle shadow-xs p-5 sm:p-6 space-y-4">
              <div className="space-y-1">
                <h2 className="text-sm sm:text-base font-bold text-text-primary m-0 flex items-center gap-2">
                  <MapPin size={16} className="text-primary shrink-0" />
                  <span>
                    Estado de {ciudad.nombre}, {ciudad.provincia}
                  </span>
                </h2>
                <p className="text-xs sm:text-sm text-text-secondary m-0 leading-relaxed">
                  {solicitudActual?.estado === "pendiente"
                    ? `Tu solicitud de activación para ${ciudad.nombre} está en revisión administrativa.`
                    : `Además de verificar la cuenta institucional, ${ciudad.nombre} necesita estar activa para comenzar a operar.`}
                </p>
              </div>

              {solicitudActual?.estado === "pendiente" ? (
                <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-primary-subtle/60 border border-primary/20 text-xs text-text-secondary">
                  <Users size={15} className="text-primary shrink-0" />
                  <span>
                    <strong className="text-text-primary">
                      {Math.max(1, Number(ciudad.solicitudes_pendientes_localidad || 1))}
                    </strong>{" "}
                    {Number(ciudad.solicitudes_pendientes_localidad || 1) === 1
                      ? `solicitud registrada para activar ${ciudad.nombre}.`
                      : `solicitudes registradas para activar ${ciudad.nombre}.`}
                  </span>
                </div>
              ) : puedeSolicitar ? (
                <SolicitudActivacionForm
                  ciudadNombre={ciudad.nombre}
                  provincia={ciudad.provincia}
                  tipoSolicitud={ciudad.tipo_solicitud_sugerido || "activacion"}
                  esInstitucion={true}
                  solicitudesPendientesLocalidad={ciudad.solicitudes_pendientes_localidad}
                  onSubmitSolicitud={handleEnviarSolicitud}
                  enviando={enviando}
                  errorEnvio={errorEnvio}
                />
              ) : null}
            </section>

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

  const cantidadSolicitudesLocalidad = Number(ciudad?.solicitudes_pendientes_localidad || 0);

  return (
    <div className="space-y-5">
      {/* Tarjeta principal limpia y directa */}
      <section className="rounded-2xl bg-surface border border-border-subtle shadow-xs overflow-hidden">
        <div className={`h-1.5 w-full bg-gradient-to-r ${config.accentBar}`} />

        <div className="p-6 sm:p-8 space-y-5">
          <div className="flex items-start gap-4">
            <div
              className={`w-12 h-12 rounded-2xl border flex items-center justify-center shrink-0 ${config.iconBox}`}
            >
              <HeroIcon size={24} />
            </div>
            <div className="space-y-1.5 min-w-0 flex-1">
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

          {/* Estado cuando ya hay una solicitud pendiente */}
          {contexto === "solicitud_pendiente" && solicitudActual && (
            <div className="p-4 rounded-xl bg-primary-subtle/60 border border-primary/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2.5 text-text-secondary">
                <Users size={16} className="text-primary shrink-0" />
                <span>
                  <strong className="text-text-primary">
                    {Math.max(1, cantidadSolicitudesLocalidad)}
                  </strong>{" "}
                  {Math.max(1, cantidadSolicitudesLocalidad) === 1
                    ? `persona ya solicitó activar ${ciudad?.nombre || "esta ciudad"}.`
                    : `personas ya solicitaron activar ${ciudad?.nombre || "esta ciudad"}.`}
                </span>
              </div>
              {solicitudActual.fecha_creacion && (
                <span className="text-[11px] font-medium text-text-muted shrink-0">
                  Enviada el {formatearFecha(solicitudActual.fecha_creacion)}
                </span>
              )}
            </div>
          )}

          {/* Motivo de rechazo en solo lectura */}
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

          {/* Aviso breve para institución cuya ciudad está inactiva */}
          {esInstitucion && ciudad && !ciudad.activa && (
            <div className="p-3.5 rounded-xl bg-surface-subtle border border-border-subtle flex items-start gap-2.5 text-xs text-text-secondary">
              <Building2 size={16} className="text-primary shrink-0 mt-0.5" />
              <p className="m-0 leading-relaxed">
                Las cuentas institucionales operan exclusivamente en su localidad asignada. Cuando{" "}
                <strong className="text-text-primary">{ciudad.nombre}</strong> se encuentre activa,
                vas a poder ingresar automáticamente a tu panel institucional.
              </p>
            </div>
          )}

          {/* Acción principal: botón grande de solicitud de activación en 1 clic */}
          {puedeSolicitar && ciudad && (
            <div className="pt-1">
              <SolicitudActivacionForm
                ciudadNombre={ciudad.nombre}
                provincia={ciudad.provincia}
                tipoSolicitud={ciudad.tipo_solicitud_sugerido || "activacion"}
                esInstitucion={esInstitucion}
                solicitudesPendientesLocalidad={ciudad.solicitudes_pendientes_localidad}
                onSubmitSolicitud={handleEnviarSolicitud}
                enviando={enviando}
                errorEnvio={errorEnvio}
              />
            </div>
          )}

          {/* Acciones solo cuando corresponde (no autenticado, ciudad ya activa o admin) */}
          {!autenticado && (
            <div className="pt-2 border-t border-border-subtle flex flex-wrap items-center gap-2.5">
              <Button
                href={loginTargetUrl}
                variant="primary"
                size="md"
                leftIcon={<LogIn size={14} />}
              >
                Iniciar sesión para solicitar activación
              </Button>
              <Button href="/register/citizen" variant="outline" size="md">
                Crear cuenta
              </Button>
            </div>
          )}

          {autenticado && contexto === "ciudad_activa" && (
            <div className="pt-2 border-t border-border-subtle">
              <Button
                href={destinoPanel}
                variant="success"
                size="lg"
                fullWidth
                rightIcon={<ArrowRight size={16} />}
              >
                {esInstitucion ? "Ingresar al panel institucional" : "Ingresar a mi ciudad"}
              </Button>
            </div>
          )}

          {autenticado && esAdmin && contexto !== "ciudad_activa" && (
            <div className="pt-2 border-t border-border-subtle flex flex-wrap items-center gap-2.5">
              <Button href="/admin/ciudades" variant="primary" size="md">
                Ir a Gestión de Ciudades
              </Button>
              <Button href="/admin/solicitudes" variant="outline" size="md">
                Ver Bandeja de Solicitudes
              </Button>
            </div>
          )}
        </div>
      </section>

      {/* Apartado inferior: ingresar como visitante en una ciudad activa (SOLO ciudadanos) */}
      {mostrarBloqueVisitante && (
        <section
          aria-label="Ingresar como visitante"
          className="rounded-2xl bg-surface border border-border-subtle shadow-xs p-5 sm:p-6 space-y-4"
        >
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary-subtle text-primary border border-primary/20 flex items-center justify-center shrink-0">
              <Globe size={18} />
            </div>
            <div className="space-y-1">
              <h2 className="text-sm sm:text-base font-bold text-text-primary m-0">
                Ingresá a la app como visitante
              </h2>
              <p className="text-xs sm:text-sm text-text-secondary m-0 leading-relaxed">
                Mientras tu ciudad se activa, podés explorar cómo funciona ReportARG en alguna ciudad
                activa. Elegí una para ingresar en modo solo lectura:
              </p>
            </div>
          </div>

          {opcionesCiudadesActivas.length > 0 ? (
            <div className="flex flex-col sm:flex-row sm:items-end gap-3">
              <div className="flex-1">
                <Select
                  id="select-ciudad-visitante-activacion"
                  label="Ciudad activa disponible"
                  value={ciudadVisitanteId}
                  onChange={setCiudadVisitanteId}
                  options={opcionesCiudadesActivas}
                  placeholder="Elegí una ciudad activa..."
                />
              </div>
              <Button
                type="button"
                variant="secondary"
                size="md"
                disabled={!ciudadVisitanteId}
                loading={entrandoVisitante}
                loadingText="Ingresando..."
                onClick={handleEntrarComoVisitante}
                rightIcon={<ArrowRight size={14} />}
                className="sm:h-[42px]"
              >
                Ingresar como visitante
              </Button>
            </div>
          ) : (
            <p className="text-xs text-text-muted m-0">
              Por el momento no hay otras ciudades activas disponibles para explorar.
            </p>
          )}
        </section>
      )}

      {/* Historial de solicitudes previas (solo si existen rechazos previos) */}
      {historialSolicitudes.some((item) => item.estado === "rechazada") && (
        <SolicitudActivacionHistorial historial={historialSolicitudes} />
      )}
    </div>
  );
}
