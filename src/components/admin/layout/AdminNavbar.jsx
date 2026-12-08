"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import {
  Search,
  Bell,
  X,
  Loader2,
  FileText,
  Tag,
  Users as UsersIcon,
  Building2,
  MapPin,
  ArrowRight,
} from "lucide-react";
import apiClient from "@/services/apiClient";
import useDebounce from "@/hooks/useDebounce";
import AppNavbar from "@/components/layout/AppNavbar";

const SECTION_TITLES = {
  "/admin": "Dashboard General",
  "/admin/solicitudes": "Solicitudes Administrativas",
  "/admin/institutions": "Gestión de Instituciones",
  "/admin/users": "Gestión de Usuarios",
  "/admin/users/new": "Nuevo Usuario",
  "/admin/reclamos": "Supervisión de Reclamos",
  "/admin/categories": "Administración de Categorías",
  "/admin/categories/crear": "Crear Categoría",
  "/admin/ciudades": "Administración Territorial",
};

/**
 * Barra superior del panel de administración.
 * Reutiliza AppNavbar para mantener identidad visual uniforme en toda la aplicación,
 * sumando el título contextual de sección, búsqueda global y notificaciones administrativas.
 */
export default function AdminNavbar({ onOpenSidebar = () => {} }) {
  const router = useRouter();
  const pathname = usePathname() || "/admin";

  // Búsqueda global
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedQuery = useDebounce(searchQuery, 250);
  const [searchResults, setSearchResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const searchRef = useRef(null);

  // Notificaciones administrativas
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifs, setNotifs] = useState([]);
  const [notifsLoading, setNotifsLoading] = useState(false);
  const notifRef = useRef(null);
  const noLeidas = notifs.filter((n) => !n.leida).length;

  const currentTitle =
    SECTION_TITLES[pathname] ||
    (pathname.startsWith("/admin/users/") ? "Detalle de Usuario" : "Panel de Administración");

  useEffect(() => {
    function handleClickOutside(e) {
      if (searchRef.current && !searchRef.current.contains(e.target)) setSearchOpen(false);
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const term = debouncedQuery.trim();
    if (!term) {
      setSearchResults([]);
      setSearchOpen(false);
      return;
    }

    let active = true;
    setSearchLoading(true);
    setSearchOpen(true);

    apiClient
      .get(`/admin/buscar?q=${encodeURIComponent(term)}`)
      .then((res) => {
        if (active && res.data?.ok) {
          setSearchResults(res.data.data || []);
        }
      })
      .catch(() => {
        if (active) setSearchResults([]);
      })
      .finally(() => {
        if (active) setSearchLoading(false);
      });

    return () => {
      active = false;
    };
  }, [debouncedQuery]);

  useEffect(() => {
    if (!notifOpen) return;
    let active = true;
    setNotifsLoading(true);
    apiClient
      .get("/admin/notificaciones")
      .then((res) => {
        if (active && res.data?.ok) setNotifs(res.data.data || []);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setNotifsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [notifOpen]);

  async function marcarLeida(id) {
    try {
      await apiClient.put(`/admin/notificaciones/${id}/leer`);
      setNotifs((prev) => prev.map((n) => (n.id === id ? { ...n, leida: true } : n)));
    } catch (err) {
      console.error("Error al marcar leída:", err);
    }
  }

  async function marcarTodasLeidas() {
    try {
      await apiClient.put("/admin/notificaciones/leer-todas");
      setNotifs((prev) => prev.map((n) => ({ ...n, leida: true })));
    } catch (err) {
      console.error("Error al marcar todas leídas:", err);
    }
  }

  const leftContent = (
    <div className="min-w-0 leading-tight">
      <p className="text-[10px] font-bold uppercase tracking-wider text-blue-300/80 m-0 hidden sm:block">
        Panel de Administración
      </p>
      <h2 className="text-sm font-bold text-white m-0 truncate">
        {currentTitle}
      </h2>
    </div>
  );

  const searchNode = (
    <div ref={searchRef} className="relative hidden md:block w-56 lg:w-72">
      <div className="relative flex items-center">
        <Search size={14} className="absolute left-3 text-slate-300 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onFocus={() => searchQuery.trim() && setSearchOpen(true)}
          placeholder="Buscar usuarios, reclamos, ciudades..."
          className="w-full text-xs py-2 pl-9 pr-7 rounded-xl bg-white/10 border border-white/15 focus:bg-white/15 focus:border-blue-400 text-white placeholder:text-slate-300 outline-hidden transition-all"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery("")}
            className="absolute right-2.5 text-slate-300 hover:text-white cursor-pointer"
            aria-label="Limpiar búsqueda"
          >
            <X size={13} />
          </button>
        )}
      </div>

      {searchOpen && (
        <div className="absolute top-full mt-2 left-0 right-0 bg-surface rounded-xl border border-border-subtle shadow-lg z-50 max-h-80 overflow-y-auto p-1.5">
          {searchLoading ? (
            <div className="flex items-center justify-center py-6 text-text-muted text-xs gap-2">
              <Loader2 size={15} className="animate-spin text-primary" />
              <span>Buscando...</span>
            </div>
          ) : searchResults.length === 0 ? (
            <p className="py-4 text-center text-xs text-text-muted m-0">
              No se encontraron resultados para &quot;{debouncedQuery}&quot;
            </p>
          ) : (
            <div className="space-y-1">
              {searchResults.map((item, idx) => {
                const iconMap = {
                  Usuario: UsersIcon,
                  Reporte: FileText,
                  Categoría: Tag,
                  Institución: Building2,
                  Ciudad: MapPin,
                };
                const ItemIcon = iconMap[item.tipo] || FileText;

                return (
                  <button
                    key={`${item.tipo}-${idx}`}
                    type="button"
                    onClick={() => {
                      setSearchOpen(false);
                      setSearchQuery("");
                      router.push(item.href || "/admin");
                    }}
                    className="w-full text-left p-2 rounded-lg hover:bg-surface-subtle transition-colors flex items-center justify-between gap-2 cursor-pointer group"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="p-1.5 rounded-md bg-surface-subtle text-text-muted group-hover:text-primary group-hover:bg-primary/10 transition-colors shrink-0">
                        <ItemIcon size={13} />
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-text-primary truncate m-0 group-hover:text-primary transition-colors">
                          {item.label}
                        </p>
                        <p className="text-[10px] text-text-muted truncate m-0">
                          {item.tipo} · {item.sub}
                        </p>
                      </div>
                    </div>
                    <ArrowRight size={12} className="text-text-muted opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );

  const notificationsNode = (
    <div ref={notifRef} className="relative">
      <button
        type="button"
        onClick={() => setNotifOpen((prev) => !prev)}
        className="p-2 rounded-xl text-slate-200 hover:text-white hover:bg-white/10 transition-colors cursor-pointer relative"
        aria-label="Notificaciones"
      >
        <Bell size={18} />
        {noLeidas > 0 && (
          <span className="absolute top-1 right-1 w-4 h-4 bg-rose-600 text-white text-[9px] font-bold rounded-full flex items-center justify-center ring-2 ring-[#1c324e]">
            {noLeidas > 9 ? "9+" : noLeidas}
          </span>
        )}
      </button>

      {notifOpen && (
        <div className="absolute right-0 top-full mt-2 w-80 sm:w-96 bg-surface rounded-2xl border border-border-subtle shadow-lg z-50 overflow-hidden">
          <div className="px-4 py-3 border-b border-border-subtle flex items-center justify-between">
            <div>
              <h3 className="text-xs font-bold text-text-primary m-0">Notificaciones</h3>
              <p className="text-[11px] text-text-muted m-0">
                {noLeidas > 0 ? `${noLeidas} sin leer` : "Todas leídas"}
              </p>
            </div>
            {noLeidas > 0 && (
              <button
                type="button"
                onClick={marcarTodasLeidas}
                className="text-[11px] font-semibold text-primary hover:underline cursor-pointer"
              >
                Marcar todas
              </button>
            )}
          </div>

          <div className="max-h-72 overflow-y-auto divide-y divide-border-subtle">
            {notifsLoading ? (
              <div className="py-8 text-center text-xs text-text-muted flex items-center justify-center gap-2">
                <Loader2 size={16} className="animate-spin text-primary" />
                <span>Cargando notificaciones...</span>
              </div>
            ) : notifs.length === 0 ? (
              <div className="py-8 text-center text-xs text-text-muted">
                No tenés notificaciones pendientes
              </div>
            ) : (
              notifs.slice(0, 8).map((n) => (
                <div
                  key={n.id}
                  onClick={() => !n.leida && marcarLeida(n.id)}
                  className={`p-3 text-xs transition-colors flex items-start gap-2.5 cursor-pointer ${
                    !n.leida ? "bg-primary/5 hover:bg-primary/10" : "hover:bg-surface-subtle opacity-80"
                  }`}
                >
                  <span className="p-1 rounded-md bg-primary/10 text-primary shrink-0 mt-0.5">
                    <Bell size={12} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-text-primary m-0 leading-snug">
                      {n.titulo || n.mensaje}
                    </p>
                    {n.titulo && (
                      <p className="text-[11px] text-text-muted m-0 mt-0.5 leading-snug">
                        {n.mensaje}
                      </p>
                    )}
                    <span className="text-[10px] text-text-muted mt-1 block">
                      {n.fecha_creacion ? new Date(n.fecha_creacion).toLocaleDateString("es-AR") : ""}
                    </span>
                  </div>
                  {!n.leida && (
                    <span className="w-2 h-2 rounded-full bg-primary shrink-0 mt-1.5" />
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <AppNavbar
      onMenuClick={onOpenSidebar}
      showLocation={false}
      showAdminShortcut={false}
      roleName="Administrador"
      profileLink="/profile"
      notificationsLink={null}
      leftContent={leftContent}
      rightContent={searchNode}
      notificationsNode={notificationsNode}
    />
  );
}
