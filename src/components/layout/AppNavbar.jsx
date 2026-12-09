"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { MapPin, ChevronDown, Settings, LogOut, Menu, Shield, Globe } from "lucide-react";
import apiClient from "@/services/apiClient";
import Image from "next/image";
import Link from "next/link";
import NotificationBell from "@/components/notifications/NotificationBell";
import { useCiudadanoCiudad } from "@/context/CiudadanoCiudadContext";
import ThemeToggle from "@/components/ui/ThemeToggle";
import { cerrarSesion } from "@/utils/cerrarSesion";
import { FEATURE_FLAGS } from "@/utils/constants";

const MENU_ITEM = "w-full flex items-center gap-2.5 min-h-10 px-3 rounded-sm text-body-sm text-fg-secondary hover:bg-surface-hover hover:text-fg cursor-pointer text-left";
const LOCATION = "items-center gap-1.5 min-h-8 max-w-[170px] sm:max-w-none px-3 rounded-full bg-white/10 border border-white/15 text-caption text-white";

export default function AppNavbar({
  onMenuClick = () => {},
  showMenuButton = true,
  showBrand = false,
  showLocation = true,
  showAdminShortcut = true,
  leftContent = null,
  rightContent = null,
  notificationsNode = null,
  roleName = "Usuario",
  profileLink = "/profile",
  notificationsLink = "/notificaciones",
}) {
  const router = useRouter();
  const { data: session } = useSession();
  const profileRef = useRef(null);

  const [perfil, setPerfil] = useState(null);
  const [profileOpen, setProfileOpen] = useState(false);

  useEffect(() => {
    if (!session?.user?.id) return;
    apiClient.get(`/auth/me`)
      .then(r => r.data)
      .then(d => { if (d.ok) setPerfil(d.data); })
      .catch(() => {});
  }, [
    session?.user?.id,
    session?.user?.name,
    session?.user?.email,
    session?.user?.foto,
  ]);

  useEffect(() => {
    function handleClick(e) {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const isAdmin = session?.user?.role === "admin";
  const isCiudadano = session?.user?.role === "ciudadano";
  const displayedRole = isAdmin ? "Administrador" : roleName;
  const { ciudadSeleccionada, ciudadResidencia, esVisitante, setModalAbierto } = useCiudadanoCiudad();

  const nombreMostrado = perfil?.nombre || session?.user?.name || displayedRole;
  const fotoUrl = perfil?.foto || session?.user?.foto || null;
  const iniciales = nombreMostrado
    .split(" ").map(n => n[0]).slice(0, 2).join("").toUpperCase();

  const ciudad = (isCiudadano || isAdmin) && ciudadSeleccionada?.nombre
    ? ciudadSeleccionada.nombre
    : (perfil?.ciudad_activa || perfil?.ciudad_declarada || ciudadResidencia?.nombre || null);
  const provincia = (isCiudadano || isAdmin) && ciudadSeleccionada?.provincia
    ? ciudadSeleccionada.provincia
    : (perfil?.provincia_activa || perfil?.provincia_declarada || ciudadResidencia?.provincia || null);
  const ubicacionTexto = ciudad
    ? `${ciudad}${provincia ? `, ${provincia}` : ""}`
    : (provincia || null);

  return (
    <header className="sticky top-0 z-[1020] w-full min-h-16 flex items-center justify-between gap-3 px-3.5 sm:px-6 py-2.5 bg-topbar-bg border-b border-topbar-border text-white">
      <div className="flex items-center gap-3 min-w-0 flex-1">
        {showMenuButton && (
          <button type="button" className="md:hidden p-1 -ml-1 rounded-sm text-slate-100 cursor-pointer shrink-0" onClick={onMenuClick} aria-label="Abrir menú">
            <Menu size={22} />
          </button>
        )}

        {leftContent ? (
          <div className="min-w-0 flex-1">{leftContent}</div>
        ) : showBrand ? (
          <Link href="/" className="inline-flex items-center shrink-0" aria-label="ReportARG, inicio">
            <Image src="/logo.png" alt="ReportARG" width={1920} height={1080} className="w-[125px] h-auto object-contain" loading="eager" />
          </Link>
        ) : null}
      </div>

      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {rightContent}

        {isAdmin && showAdminShortcut && (
          <button
            type="button"
            onClick={() => router.push("/admin")}
            className="inline-flex items-center gap-1.5 min-h-8 px-3 rounded-control text-caption font-bold text-white bg-primary hover:bg-primary-hover transition-colors cursor-pointer"
            title="Volver al Panel de Administración"
          >
            <Shield size={14} aria-hidden="true" />
            <span className="hidden sm:inline">Panel Admin</span>
          </button>
        )}

        {showLocation && ubicacionTexto && (
          (isCiudadano || isAdmin) ? (
            <button
              type="button"
              onClick={() => setModalAbierto(true)}
              className={`flex cursor-pointer hover:bg-white/15 transition-colors ${LOCATION}`}
              title={isAdmin ? "Cambiar ciudad activa para operar en la comunidad" : "Cambiar ciudad consultada o gestionar ciudades de interés"}
            >
              <MapPin size={14} className="shrink-0 text-accent-yellow" aria-hidden="true" />
              <span className="sm:hidden truncate">{ciudad || ubicacionTexto}</span>
              <span className="hidden sm:inline">{ubicacionTexto}</span>
              {esVisitante && (
                <span className="hidden sm:inline ml-1 px-1.5 py-0.5 rounded-sm bg-white/15 text-micro tracking-normal">Visitante</span>
              )}
              <ChevronDown size={12} className="opacity-80 shrink-0" aria-hidden="true" />
            </button>
          ) : (
            <div className={`hidden sm:flex ${LOCATION}`} title="Ubicación">
              <MapPin size={14} className="shrink-0 text-accent-yellow" aria-hidden="true" />
              <span className="truncate">{ubicacionTexto}</span>
            </div>
          )
        )}

        {notificationsNode || (notificationsLink && <NotificationBell notificationsLink={notificationsLink} />)}

        <div ref={profileRef} className="relative">
          <button
            type="button"
            onClick={() => setProfileOpen((prev) => !prev)}
            aria-expanded={profileOpen}
            aria-haspopup="menu"
            aria-label={`Menú de ${nombreMostrado}`}
            className="flex items-center gap-2 rounded-control p-1 cursor-pointer hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white"
          >
            <span className="hidden md:block text-right leading-tight">
              <span className="block text-caption font-semibold text-white">{nombreMostrado}</span>
              <span className="block text-micro tracking-normal text-nav-active-fg">{displayedRole}</span>
            </span>
            <span className="relative w-[34px] h-[34px] rounded-full overflow-hidden bg-primary text-white flex items-center justify-center text-caption font-bold shrink-0">
              {fotoUrl ? <Image src={fotoUrl} alt="" fill unoptimized className="object-cover" /> : iniciales}
            </span>
            <ChevronDown size={14} className={`text-slate-300 transition-transform ${profileOpen ? "rotate-180" : ""}`} aria-hidden="true" />
          </button>

          {profileOpen && (
            <div role="menu" className="absolute right-0 top-[calc(100%+8px)] w-64 max-w-[calc(100vw-1.5rem)] rounded-card bg-surface-raised border border-border shadow-floating text-fg overflow-hidden animate-in fade-in zoom-in-95 duration-150">
              <div className="px-4 py-3 border-b border-border">
                <p className="text-label m-0 truncate">{nombreMostrado}</p>
                <p className="text-caption text-fg-muted m-0 truncate">{session?.user?.email}</p>
              </div>
              <div className="p-1.5">
                {isAdmin && showAdminShortcut && (
                  <button role="menuitem" type="button" onClick={() => { setProfileOpen(false); router.push("/admin"); }} className={`${MENU_ITEM} text-primary-fg font-semibold`}>
                    <Shield size={16} aria-hidden="true" /> Panel de Administración
                  </button>
                )}
                {isAdmin && !showAdminShortcut && (
                  <button role="menuitem" type="button" onClick={() => { setProfileOpen(false); router.push("/ciudadano"); }} className={MENU_ITEM}>
                    <Globe size={16} className="text-primary-fg" aria-hidden="true" /> Ir a la Comunidad
                  </button>
                )}
                {profileLink && (
                  <button role="menuitem" type="button" onClick={() => { setProfileOpen(false); router.push(profileLink); }} className={MENU_ITEM}>
                    <Settings size={16} className="text-primary-fg" aria-hidden="true" /> Perfil
                  </button>
                )}
                {FEATURE_FLAGS.DARK_MODE && (
                  <div className="px-3 py-2">
                    <p className="text-micro uppercase text-fg-muted m-0 mb-1.5">Tema</p>
                    <ThemeToggle compact />
                  </div>
                )}
                <div className="my-1.5 border-t border-border" />
                <button role="menuitem" type="button" onClick={cerrarSesion} className={`${MENU_ITEM} text-danger hover:text-danger`}>
                  <LogOut size={16} aria-hidden="true" /> Cerrar sesión
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
