"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import AppShell from "@/components/layout/AppShell";
import AppSidebar from "@/components/layout/AppSidebar";
import AppNavbar from "@/components/layout/AppNavbar";
import AppBottomNav from "@/components/layout/AppBottomNav";
import { CiudadanoCiudadProvider, useCiudadanoCiudad } from "@/context/CiudadanoCiudadContext";
import CiudadanoCiudadPanel from "@/components/ciudadano/CiudadanoCiudadPanel";
import { Home, Search, FileText, Map, Bell, Shield } from "lucide-react";

const BASE_CITIZEN_NAVIGATION = [
  { href: "/ciudadano",               label: "Inicio",         icon: Home },
  { href: "/ciudadano/explorar",      label: "Explorar",       icon: Search },
  { href: "/ciudadano/reclamos",      label: "Mis Reclamos",   icon: FileText, requiresActiveResidence: true },
  { href: "/ciudadano/mapa",          label: "Mapa",           icon: Map },
  { href: "/ciudadano/notificaciones",label: "Notificaciones", icon: Bell,     requiresActiveResidence: true },
];

function CiudadanoShellContent({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const { data: session } = useSession();
  const isAdmin = session?.user?.role === "admin";

  const {
    loading: loadingCiudad,
    ciudadResidencia,
    ciudadSeleccionada,
  } = useCiudadanoCiudad();

  const residenciaInactiva =
    !isAdmin &&
    (Boolean(ciudadResidencia && !ciudadResidencia.activa) ||
      session?.user?.ciudadActiva === false);
  const debeIrASolicitud = Boolean(!loadingCiudad && residenciaInactiva && !ciudadSeleccionada?.id);

  // Si su ciudad de residencia no está activa y aún no eligió una ciudad visitante, siempre redirigir a /solicitud-activacion
  useEffect(() => {
    if (debeIrASolicitud) {
      router.replace("/solicitud-activacion");
    }
  }, [debeIrASolicitud, router]);

  // Si navega como visitante sin residencia activa, bloquear Mis Reclamos, creación de reclamos y Notificaciones
  // (el detalle de un reclamo público /ciudadano/reclamos/[id] sí queda accesible en modo solo lectura)
  useEffect(() => {
    if (loadingCiudad || !residenciaInactiva || !pathname) return;
    if (
      pathname === "/ciudadano/reclamos" ||
      pathname === "/ciudadano/reclamos/nuevo" ||
      pathname.startsWith("/ciudadano/reclamos/nuevo/") ||
      pathname === "/ciudadano/notificaciones" ||
      pathname.startsWith("/ciudadano/notificaciones/")
    ) {
      router.replace("/ciudadano");
    }
  }, [loadingCiudad, residenciaInactiva, pathname, router]);

  const navigationItems = useMemo(
    () =>
      BASE_CITIZEN_NAVIGATION.map((item) => ({
        ...item,
        disabled: Boolean(residenciaInactiva && item.requiresActiveResidence),
        disabledReason: "Tu ciudad de residencia todavía no está activa",
      })),
    [residenciaInactiva]
  );

  const footerLinks = isAdmin
    ? [{ href: "/admin", label: "Volver al Panel Admin", icon: Shield }]
    : [];

  const sidebar = (
    <AppSidebar
      open={sidebarOpen}
      onClose={() => setSidebarOpen(false)}
      navigation={navigationItems}
      footerLinks={footerLinks}
      subtitle={isAdmin ? "VISTA COMUNITARIA (ADMIN)" : "EXPERIENCIA CIUDADANA"}
      logoHref="/ciudadano"
    />
  );

  const navbar = (
    <AppNavbar
      onMenuClick={() => setSidebarOpen(true)}
      showLocation={true}
      roleName={isAdmin ? "Administrador" : "Ciudadano"}
      profileLink={isAdmin ? "/admin/profile" : "/ciudadano/profile"}
      notificationsLink={residenciaInactiva ? null : "/ciudadano/notificaciones"}
    />
  );

  const bottomNav = (
    <AppBottomNav tabs={navigationItems} />
  );

  // Mantener siempre visible el AppShell (Sidebar + Navbar + BottomNav) y mostrar skeleton en el área de contenido
  // mientras se verifica el contexto territorial o se redirige a /solicitud-activacion
  const bloqueandoContenido = !isAdmin && (loadingCiudad || debeIrASolicitud);

  return (
    <AppShell sidebar={sidebar} navbar={navbar} bottomNav={bottomNav}>
      <CiudadanoCiudadPanel />
      {bloqueandoContenido ? (
        <div className="w-full space-y-6" aria-busy="true" aria-label="Preparando tu ciudad">
          <div className="space-y-2">
            <div className="h-7 w-48 rounded-lg bg-border-subtle/75 animate-pulse motion-reduce:animate-none" />
            <div className="h-4 w-72 rounded-md bg-border-subtle/60 animate-pulse motion-reduce:animate-none" />
          </div>
          <div className="h-11 w-full rounded-xl bg-surface border border-border-subtle animate-pulse motion-reduce:animate-none" />
          <div className="h-[280px] sm:h-[320px] w-full rounded-2xl bg-surface border border-border-subtle animate-pulse motion-reduce:animate-none" />
        </div>
      ) : (
        children
      )}
    </AppShell>
  );
}

export default function CiudadanoLayout({ children }) {
  return (
    <CiudadanoCiudadProvider>
      <CiudadanoShellContent>{children}</CiudadanoShellContent>
    </CiudadanoCiudadProvider>
  );
}
