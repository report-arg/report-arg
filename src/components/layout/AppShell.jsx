"use client";

import { cloneElement, isValidElement, useEffect, useState } from "react";
import { cn } from "@/utils/cn";

const STORAGE_KEY = "reportarg_sidebar_collapsed";

/**
 * Shell único de los tres roles: sidebar colapsable en desktop (256px o 76px,
 * drawer completo en mobile), barra superior y contenido con ancho máximo de 1280px.
 * Cada rol arma su navegación en su layout.js y la pasa por estos espacios.
 */
export default function AppShell({ sidebar, navbar, bottomNav, children }) {
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    try {
      if (window.localStorage.getItem(STORAGE_KEY) === "true") {
        setCollapsed(true);
      }
    } catch {
      // localStorage puede no estar disponible en entornos restringidos
    }
  }, []);

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(STORAGE_KEY, String(next));
      } catch {
        // Ignorar error de almacenamiento
      }
      return next;
    });
  };

  const sidebarNode = isValidElement(sidebar)
    ? cloneElement(sidebar, {
        collapsed: sidebar.props.collapsed ?? collapsed,
        onToggleCollapse: sidebar.props.onToggleCollapse ?? toggleCollapsed,
      })
    : sidebar;

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-bg text-fg">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[1200] focus:px-4 focus:py-2 focus:rounded-control focus:bg-surface focus:text-fg focus:shadow-floating"
      >
        Saltar al contenido
      </a>
      {sidebarNode}
      <div
        className={cn(
          "flex flex-col min-h-screen min-w-0 transition-[padding] duration-[240ms]",
          collapsed ? "md:pl-[var(--sidebar-collapsed-width)]" : "md:pl-[var(--sidebar-width)]",
          bottomNav && "pb-20 md:pb-0"
        )}
      >
        {navbar}
        <main id="contenido" tabIndex={-1} className="flex-1 w-full max-w-[var(--container-max)] mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-8 focus:outline-hidden">
          {children}
        </main>
      </div>
      {bottomNav}
    </div>
  );
}
