"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import AppShell from "@/components/layout/AppShell";
import AppSidebar from "@/components/layout/AppSidebar";
import AppNavbar from "@/components/layout/AppNavbar";
import AppBottomNav from "@/components/layout/AppBottomNav";
import apiClient from "@/services/apiClient";
import { InstitucionContext } from "@/context/InstitucionContext";
import { Home, FileText, Megaphone, Bell, Search, Map, BarChart3, Building2 } from "lucide-react";

const STORAGE_KEY_PERFIL = "reportarg_inst_perfil";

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

export default function InstitucionLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { data: session } = useSession();
  const router = useRouter();
  const pathname = usePathname();

  const [perfilInstitucion, setPerfilInstitucion] = useState(null);
  const [loadingPerfil, setLoadingPerfil] = useState(true);

  // Determinar sincrónicamente desde el primer render si la institución no está verificada
  const noVerificada = useMemo(() => {
    if (perfilInstitucion) {
      return (
        perfilInstitucion.institucion_verificada === false ||
        Number(perfilInstitucion.institucion_verificada) === 0
      );
    }
    if (session?.user?.institucionVerificada !== undefined && session?.user?.institucionVerificada !== null) {
      return (
        session.user.institucionVerificada === false ||
        Number(session.user.institucionVerificada) === 0
      );
    }
    return false;
  }, [perfilInstitucion, session]);

  const ciudadInactiva = useMemo(() => {
    if (!perfilInstitucion) return false;
    return perfilInstitucion.residencia_activa === false;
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

  const actualizarPerfilInstitucion = (nuevoPerfil) => {
    setPerfilInstitucion(nuevoPerfil);
    if (typeof window !== "undefined" && nuevoPerfil) {
      try {
        sessionStorage.setItem(STORAGE_KEY_PERFIL, JSON.stringify(nuevoPerfil));
      } catch {
        // Ignorar cuota de sessionStorage
      }
    }
  };

  useEffect(() => {
    let active = true;
    // Leer sessionStorage recién tras hidratar para evitar mismatch con SSR.
    const cacheado = leerPerfilCacheado();
    if (cacheado) {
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
        // Silencioso en layout
      })
      .finally(() => {
        if (active) setLoadingPerfil(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!pathname) return;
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

    if (loadingPerfil) return;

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
