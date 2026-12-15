"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import {
  Search,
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
  "/admin/notificaciones": "Notificaciones",
};

/**
 * Barra superior del panel de administración.
 * Reutiliza AppNavbar (y NotificationBell con SSE) para mantener identidad visual uniforme
 * en toda la aplicación, sumando el título contextual de sección y la búsqueda global.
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

  const currentTitle =
    SECTION_TITLES[pathname] ||
    (pathname.startsWith("/admin/users/") ? "Detalle de Usuario" : "Panel de Administración");

  useEffect(() => {
    function handleClickOutside(e) {
      if (searchRef.current && !searchRef.current.contains(e.target)) setSearchOpen(false);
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

  const leftContent = (
    <div className="min-w-0 leading-tight">
      <p className="text-micro uppercase text-nav-active-fg m-0 hidden lg:block truncate">
        Panel de Administración
      </p>
      <h2 className="text-label text-white m-0 truncate">
        {currentTitle}
      </h2>
    </div>
  );

  const searchNode = (
    <div ref={searchRef} className="relative hidden md:block w-40 lg:w-56 xl:w-72">
      <div className="relative flex items-center">
        <Search size={14} className="absolute left-3 text-fg-muted pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onFocus={() => searchQuery.trim() && setSearchOpen(true)}
          placeholder="Buscar usuarios, reclamos, ciudades..."
          aria-label="Buscar en el panel"
          className="w-full min-h-9 text-body-sm py-1.5 pl-9 pr-7 rounded-control bg-white/10 border border-white/15 focus:bg-white/15 focus:border-nav-active-fg text-white placeholder:text-fg-muted outline-hidden transition-colors"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery("")}
            className="absolute right-2.5 text-fg-muted hover:text-white cursor-pointer"
            aria-label="Limpiar búsqueda"
          >
            <X size={13} />
          </button>
        )}
      </div>

      {searchOpen && (
        <div className="absolute top-full mt-2 left-0 right-0 bg-surface-raised rounded-control border border-border shadow-floating z-dropdown max-h-80 overflow-y-auto p-1.5">
          {searchLoading ? (
            <div className="flex items-center justify-center py-6 text-fg-muted text-xs gap-2">
              <Loader2 size={15} className="animate-spin text-primary-fg" />
              <span>Buscando...</span>
            </div>
          ) : searchResults.length === 0 ? (
            <p className="py-4 text-center text-xs text-fg-muted m-0">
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
                    className="w-full text-left p-2 rounded-lg hover:bg-surface-sunken transition-colors flex items-center justify-between gap-2 cursor-pointer group"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="p-1.5 rounded-md bg-surface-sunken text-fg-muted group-hover:text-primary-fg group-hover:bg-primary/10 transition-colors shrink-0">
                        <ItemIcon size={13} />
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-fg truncate m-0 group-hover:text-primary-fg transition-colors">
                          {item.label}
                        </p>
                        <p className="text-micro tracking-normal font-medium text-fg-muted truncate m-0">
                          {item.tipo} · {item.sub}
                        </p>
                      </div>
                    </div>
                    <ArrowRight size={12} className="text-fg-muted opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                  </button>
                );
              })}
            </div>
          )}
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
      profileLink="/admin/profile"
      notificationsLink="/admin/notificaciones"
      leftContent={leftContent}
      rightContent={searchNode}
    />
  );
}
