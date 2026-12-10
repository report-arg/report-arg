"use client";

import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import AppShell from "@/components/layout/AppShell";
import AppSidebar from "@/components/layout/AppSidebar";
import AppNavbar from "@/components/layout/AppNavbar";
import AppBottomNav from "@/components/layout/AppBottomNav";
import apiClient from "@/services/apiClient";
import { InstitucionContext } from "@/context/InstitucionContext";
import { useNotifications } from "@/context/NotificationContext";
import { Home, FileText, Megaphone, Bell, Search, Map, BarChart3, Building2 } from "lucide-react";

const STORAGE_KEY_PERFIL = "reportarg_inst_perfil";
const STORAGE_KEY_VERIF_TOAST_PREFIX = "reportarg_inst_verif_toast_";

const BASE_INSTITUCION_NAVIGATION = [
  { href: "/institucion",               label: "Inicio",         icon: Home,      requiresVerification: false },
  { href: "/institucion/explorar",      label: "Explorar",       icon: Search,    requiresVerification: false },
  { href: "/institucion/reclamos",      label: "Reclamos",       icon: FileText,  requiresVerification: true, operation: "reclamos" },
  { href: "/institucion/informes",      label: "Informes",       icon: BarChart3, requiresVerification: true, operation: "reclamos" },
  { href: "/institucion/comunicados",   label: "Comunicados",    icon: Megaphone, requiresVerification: true, operation: "comunicados" },
  { href: "/institucion/mapa",          label: "Mapa",           icon: Map,       requiresVerification: false },
  { href: "/institucion/notificaciones",label: "Notificaciones", shortLabel: "Alertas", icon: Bell, requiresVerification: false },
];

const RUTAS_BLOQUEADAS_SIN_VERIFICAR = [
  "/institucion/reclamos",
  "/institucion/informes",
  "/institucion/comunicados",
];

function leerPerfilCacheado() {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY_PERFIL);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function esPerfilOperativo(perfil) {
  if (!perfil) return false;
  const verificada =
    perfil.institucion_verificada === true ||
    Number(perfil.institucion_verificada) === 1;
  const ciudadActiva =
    perfil.residencia_activa !== false &&
    Number(perfil.residencia_activa ?? 1) !== 0;
  return verificada && ciudadActiva;
}

function yaMostroToastVerificacion(notifId) {
  if (typeof window === "undefined" || !notifId) return false;
  try {
    return localStorage.getItem(`${STORAGE_KEY_VERIF_TOAST_PREFIX}${notifId}`) === "1";
  } catch {
    return false;
  }
}

function registrarToastVerificacionMostrado(notifId) {
  if (typeof window === "undefined" || !notifId) return;
  try {
    localStorage.setItem(`${STORAGE_KEY_VERIF_TOAST_PREFIX}${notifId}`, "1");
  } catch {
    // Ignorar cuota o bloqueo de almacenamiento
  }
}

export default function InstitucionLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { data: session, update } = useSession();
  const { notifs } = useNotifications();
  const router = useRouter();
  const pathname = usePathname();

  const [perfilInstitucion, setPerfilInstitucion] = useState(null);
  const [loadingPerfil, setLoadingPerfil] = useState(true);

  const shownVerifToastIdsRef = useRef(new Set());
  const refreshedForVerifIdsRef = useRef(new Set());
  const syncedSessionKeyRef = useRef(null);

  // Determinar si la institución no está verificada una vez confirmado el perfil actual
  const noVerificada = useMemo(() => {
    if (perfilInstitucion) {
      return (
        perfilInstitucion.institucion_verificada === false ||
        Number(perfilInstitucion.institucion_verificada) === 0
      );
    }
    if (loadingPerfil) {
      return false;
    }
    if (session?.user?.institucionVerificada !== undefined && session?.user?.institucionVerificada !== null) {
      return (
        session.user.institucionVerificada === false ||
        Number(session.user.institucionVerificada) === 0
      );
    }
    return false;
  }, [perfilInstitucion, loadingPerfil, session]);

  const ciudadInactiva = useMemo(() => {
    if (!perfilInstitucion) return false;
    return (
      perfilInstitucion.residencia_activa === false ||
      Number(perfilInstitucion.residencia_activa ?? 1) === 0
    );
  }, [perfilInstitucion]);

  const puedeGestionarReclamos = useMemo(() => {
    if (!perfilInstitucion) return true;
    if (Number(perfilInstitucion.es_principal) === 1) return true;
    if (perfilInstitucion.puede_gestionar_reclamos === undefined || perfilInstitucion.puede_gestionar_reclamos === null) {
      return true;
    }
    return Boolean(
      perfilInstitucion.puede_gestionar_reclamos === true ||
        Number(perfilInstitucion.puede_gestionar_reclamos) === 1
    );
  }, [perfilInstitucion]);

  const puedePublicarComunicados = useMemo(() => {
    if (!perfilInstitucion) return true;
    if (perfilInstitucion.puede_publicar_comunicados === undefined || perfilInstitucion.puede_publicar_comunicados === null) {
      return true;
    }
    return Boolean(
      perfilInstitucion.puede_publicar_comunicados === true ||
        Number(perfilInstitucion.puede_publicar_comunicados) === 1
    );
  }, [perfilInstitucion]);

  const bloqueadaOperativamente = noVerificada || ciudadInactiva;

  const motivoBloqueo = useMemo(() => {
    const status = perfilInstitucion?.institucion_status || session?.user?.institucionStatus;
    if (status === "rejected" || perfilInstitucion?.motivo_rechazo) {
      return "Solicitud rechazada — sin permisos operativos";
    }
    if (noVerificada) {
      return "Pendiente de verificación";
    }
    if (ciudadInactiva) {
      return "Ciudad operativa inactiva";
    }
    return "Sin permisos operativos";
  }, [perfilInstitucion, session, noVerificada, ciudadInactiva]);

  const actualizarPerfilInstitucion = useCallback((nuevoPerfil) => {
    setPerfilInstitucion(nuevoPerfil);
    if (typeof window !== "undefined" && nuevoPerfil) {
      try {
        sessionStorage.setItem(STORAGE_KEY_PERFIL, JSON.stringify(nuevoPerfil));
      } catch {
        // Ignorar cuota de sessionStorage
      }
    }
  }, []);

  const cargarPerfilActual = useCallback(async () => {
    const res = await apiClient.get("/auth/me");
    const perfil = res.data?.data || res.data?.user || null;
    if (perfil) {
      actualizarPerfilInstitucion(perfil);
    }
    return perfil;
  }, [actualizarPerfilInstitucion]);

  useEffect(() => {
    let active = true;
    // Leer sessionStorage recién tras hidratar para evitar mismatch con SSR.
    // Solo hidratar de inmediato si el perfil cacheado ya era operativo; si estaba pendiente,
    // esperamos /auth/me para no parpadear la vista de solicitud cuando el admin ya la verificó.
    const cacheado = leerPerfilCacheado();
    if (esPerfilOperativo(cacheado)) {
      setPerfilInstitucion(cacheado);
      setLoadingPerfil(false);
    }
    apiClient
      .get("/auth/me")
      .then((res) => {
        if (!active) return;
        const perfil = res.data?.data || res.data?.user || null;
        if (perfil) {
          actualizarPerfilInstitucion(perfil);
        }
      })
      .catch(() => {
        if (active && cacheado) {
          setPerfilInstitucion(cacheado);
        }
      })
      .finally(() => {
        if (active) setLoadingPerfil(false);
      });
    return () => {
      active = false;
    };
  }, [actualizarPerfilInstitucion]);

  // Mantener la sesión de cliente sincronizada si /auth/me refleja un cambio administrativo (ej. verificación aprobada)
  useEffect(() => {
    if (!perfilInstitucion || !session?.user || typeof update !== "function") return;
    const verificadaActual =
      perfilInstitucion.institucion_verificada === true ||
      Number(perfilInstitucion.institucion_verificada) === 1;
    const ciudadActivaActual =
      perfilInstitucion.residencia_activa !== false &&
      Number(perfilInstitucion.residencia_activa ?? 1) !== 0;
    const statusActual = perfilInstitucion.institucion_status || null;
    const verificadaSesion =
      session.user.institucionVerificada === true ||
      Number(session.user.institucionVerificada) === 1;

    const desincronizada =
      verificadaSesion !== verificadaActual ||
      (session.user.ciudadActiva !== undefined &&
        session.user.ciudadActiva !== null &&
        Boolean(session.user.ciudadActiva) !== ciudadActivaActual) ||
      (statusActual && session.user.institucionStatus !== statusActual);

    if (!desincronizada) return;

    const syncKey = `${verificadaActual ? 1 : 0}|${ciudadActivaActual ? 1 : 0}|${statusActual || ""}`;
    if (syncedSessionKeyRef.current === syncKey) return;
    syncedSessionKeyRef.current = syncKey;

    Promise.resolve(
      update({
        institucionVerificada: verificadaActual ? 1 : 0,
        institucionStatus: statusActual,
        ciudadActiva: ciudadActivaActual,
      })
    ).catch(() => {});
  }, [perfilInstitucion, session, update]);

  // Mostrar toast único de verificación exitosa al ingresar al inicio (sin marcar la notificación como leída)
  useEffect(() => {
    if (loadingPerfil || !Array.isArray(notifs) || notifs.length === 0) return;

    const notifVerificada = notifs.find(
      (n) => n && n.tipo === "INSTITUTION_VERIFIED" && !n.leida
    );
    if (!notifVerificada) return;

    const notifId = notifVerificada.id || notifVerificada.id_notificacion;
    if (!notifId) return;

    // Si la pantalla seguía en pendiente y llegó la verificación en vivo por SSE, refrescar perfil para entrar al inicio
    if (noVerificada && !refreshedForVerifIdsRef.current.has(notifId)) {
      refreshedForVerifIdsRef.current.add(notifId);
      cargarPerfilActual().catch(() => {});
      return;
    }

    if (!bloqueadaOperativamente && perfilInstitucion) {
      if (
        shownVerifToastIdsRef.current.has(notifId) ||
        yaMostroToastVerificacion(notifId)
      ) {
        return;
      }
      shownVerifToastIdsRef.current.add(notifId);
      registrarToastVerificacionMostrado(notifId);
      toast.success(
        "¡Tu institución fue verificada! Ya podés operar en tu panel.",
        { id: `inst-verified-${notifId}` }
      );
    }
  }, [
    loadingPerfil,
    notifs,
    noVerificada,
    bloqueadaOperativamente,
    perfilInstitucion,
    cargarPerfilActual,
  ]);

  useEffect(() => {
    if (!pathname || loadingPerfil) return;
    if (bloqueadaOperativamente) {
      if (!noVerificada && ciudadInactiva) {
        router.replace("/solicitud-activacion");
        return;
      }
      const intentaRutaRestringida = RUTAS_BLOQUEADAS_SIN_VERIFICAR.some(
        (ruta) => pathname === ruta || pathname.startsWith(`${ruta}/`)
      );
      if (intentaRutaRestringida) {
        router.replace("/institucion");
      }
      return;
    }

    if (
      !puedeGestionarReclamos &&
      (pathname === "/institucion/reclamos" ||
        pathname.startsWith("/institucion/reclamos/") ||
        pathname === "/institucion/informes" ||
        pathname.startsWith("/institucion/informes/"))
    ) {
      router.replace("/institucion");
      return;
    }

    if (
      !puedePublicarComunicados &&
      (pathname === "/institucion/comunicados" ||
        pathname.startsWith("/institucion/comunicados/"))
    ) {
      router.replace("/institucion");
    }
  }, [
    bloqueadaOperativamente,
    noVerificada,
    ciudadInactiva,
    loadingPerfil,
    puedeGestionarReclamos,
    puedePublicarComunicados,
    pathname,
    router,
  ]);

  const navigationItems = useMemo(
    () =>
      BASE_INSTITUCION_NAVIGATION.filter((item) => {
        if (item.operation === "reclamos" && !puedeGestionarReclamos) return false;
        if (item.operation === "comunicados" && !puedePublicarComunicados) return false;
        return true;
      }).map((item) => ({
        ...item,
        disabled: Boolean(bloqueadaOperativamente && item.requiresVerification),
        disabledReason: motivoBloqueo,
      })),
    [bloqueadaOperativamente, motivoBloqueo, puedeGestionarReclamos, puedePublicarComunicados]
  );

  const sidebar = (
    <AppSidebar
      open={sidebarOpen}
      onClose={() => setSidebarOpen(false)}
      navigation={navigationItems}
      subtitle="PORTAL INSTITUCIONAL"
      logoHref="/institucion"
      footerLinks={[{ href: "/institucion/profile", label: "Mi Institución", icon: Building2 }]}
    />
  );

  const navbar = (
    <AppNavbar
      onMenuClick={() => setSidebarOpen(true)}
      showLocation={true}
      roleName="Institución"
      profileLink="/institucion/profile"
      notificationsLink="/institucion/notificaciones"
    />
  );

  const bottomNavTabs = useMemo(() => {
    const tabs = [{ href: "/institucion", label: "Inicio", icon: Home }];
    if (puedeGestionarReclamos) {
      tabs.push(
        {
          href: "/institucion/reclamos",
          label: "Reclamos",
          icon: FileText,
          disabled: bloqueadaOperativamente,
          disabledReason: motivoBloqueo,
        },
        {
          href: "/institucion/informes",
          label: "Informes",
          icon: BarChart3,
          disabled: bloqueadaOperativamente,
          disabledReason: motivoBloqueo,
        }
      );
    } else if (puedePublicarComunicados) {
      tabs.push(
        { href: "/institucion/explorar", label: "Explorar", icon: Search },
        {
          href: "/institucion/comunicados",
          label: "Comunicados",
          icon: Megaphone,
          disabled: bloqueadaOperativamente,
          disabledReason: motivoBloqueo,
        }
      );
    }
    tabs.push({ href: "/institucion/notificaciones", label: "Alertas", icon: Bell });
    return tabs;
  }, [bloqueadaOperativamente, motivoBloqueo, puedeGestionarReclamos, puedePublicarComunicados]);

  const bottomNav = <AppBottomNav tabs={bottomNavTabs} />;

  const contextValue = useMemo(
    () => ({
      perfilInstitucion,
      noVerificada,
      ciudadInactiva,
      bloqueadaOperativamente,
      puedeGestionarReclamos,
      puedePublicarComunicados,
      loadingPerfil,
      actualizarPerfilInstitucion,
    }),
    [
      perfilInstitucion,
      noVerificada,
      ciudadInactiva,
      bloqueadaOperativamente,
      puedeGestionarReclamos,
      puedePublicarComunicados,
      loadingPerfil,
      actualizarPerfilInstitucion,
    ]
  );

  return (
    <InstitucionContext.Provider value={contextValue}>
      <AppShell sidebar={sidebar} navbar={navbar} bottomNav={bottomNav}>
        {children}
      </AppShell>
    </InstitucionContext.Provider>
  );
}
