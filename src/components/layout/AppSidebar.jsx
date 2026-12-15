"use client";

import { useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { X, LogOut, Lock, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { PinReportArg } from "@/components/brand/icons";
import { cn } from "@/utils/cn";
import { cerrarSesion } from "@/utils/cerrarSesion";

const ITEM = "relative flex items-center gap-3 min-h-10 px-3 rounded-sm text-body-sm font-medium no-underline transition-colors";

/** Activo si coincide la ruta o es una subruta sin otro item más específico. */
function isItemActive(pathname, href, navigation) {
  if (pathname === href) return true;
  if (!pathname?.startsWith(href + "/")) return false;
  return !navigation.some((other) => other.href !== href && other.href.startsWith(href + "/"));
}

/**
 * Navegación lateral común a todos los roles (colapsable en desktop).
 *
 * @param {Object} props
 * @param {{ href: string, label: string, icon?: any, badge?: number, disabled?: boolean, disabledReason?: string }[]} props.navigation
 * @param {{ href: string, label: string, icon?: any }[]} [props.footerLinks]
 * @param {string} [props.subtitle] - Rótulo del rol bajo el logo
 * @param {React.ReactNode} [props.ctaNode] - Acción principal del rol
 * @param {boolean} [props.collapsed=false] - Contrae la barra a solo iconos en desktop
 * @param {() => void} [props.onToggleCollapse] - Alterna el estado colapsado en desktop
 */
export default function AppSidebar({
  open = false,
  onClose = () => {},
  navigation = [],
  footerLinks = [],
  logoHref = "/ciudadano",
  subtitle = "EXPERIENCIA CIUDADANA",
  ctaNode = null,
  collapsed = false,
  onToggleCollapse = null,
}) {
  const pathname = usePathname();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  return (
    <>
      <div
        className={cn(
          "fixed inset-0 z-[1060] bg-overlay backdrop-blur-xs transition-opacity duration-200 md:hidden",
          open ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        aria-label="Navegación principal"
        className={cn(
          "fixed inset-y-0 left-0 z-[1070] w-[min(85vw,var(--sidebar-width))] bg-nav-bg text-nav-fg border-r border-nav-hover dark:border-border flex flex-col transition-[transform,width] duration-[240ms] md:translate-x-0",
          collapsed ? "md:w-[var(--sidebar-collapsed-width)]" : "md:w-[var(--sidebar-width)]",
          open ? "translate-x-0 shadow-floating" : "-translate-x-full"
        )}
      >
        <div
          className={cn(
            "flex items-start justify-between gap-2 px-5 pt-5 pb-3",
            collapsed && "md:flex-col md:items-center md:px-2"
          )}
        >
          <Link
            href={logoHref}
            onClick={onClose}
            title="ReportARG"
            className={cn(
              "no-underline rounded-sm focus-visible:outline-2 focus-visible:outline-nav-active-fg",
              collapsed && "md:flex md:items-center md:justify-center"
            )}
          >
            <Image
              src="/logo.png"
              alt="ReportARG"
              width={1920}
              height={1080}
              className={cn("w-[125px] h-auto object-contain", collapsed && "md:hidden")}
              loading="eager"
            />
            {collapsed && (
              <PinReportArg
                size={26}
                className="hidden md:block text-nav-active-fg"
                title="ReportARG"
              />
            )}
            {subtitle && (
              <p className={cn("text-micro uppercase text-nav-fg-muted mt-1 mb-0", collapsed && "md:hidden")}>
                {subtitle}
              </p>
            )}
          </Link>

          <div className="flex items-center gap-1">
            {onToggleCollapse && (
              <button
                type="button"
                onClick={onToggleCollapse}
                aria-label={collapsed ? "Expandir barra lateral" : "Contraer barra lateral"}
                aria-expanded={!collapsed}
                title={collapsed ? "Expandir menú" : "Contraer menú"}
                className="hidden md:inline-flex items-center justify-center min-h-9 min-w-9 rounded-sm text-nav-fg-muted hover:text-nav-fg hover:bg-nav-hover focus-visible:outline-2 focus-visible:outline-nav-active-fg cursor-pointer"
              >
                {collapsed ? <PanelLeftOpen size={18} aria-hidden="true" /> : <PanelLeftClose size={18} aria-hidden="true" />}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar menú"
              className="md:hidden p-2 -mr-2 rounded-sm text-nav-fg-muted hover:text-nav-fg hover:bg-nav-hover cursor-pointer"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {ctaNode && <div className={cn("px-4 pt-2", collapsed && "md:hidden")}>{ctaNode}</div>}

        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
          {navigation.map(({ href, label, icon: Icon, badge, disabled, disabledReason }) => {
            if (disabled) {
              return (
                <span
                  key={href}
                  role="link"
                  aria-disabled="true"
                  title={disabledReason || "Pendiente de verificación"}
                  className={cn(
                    ITEM,
                    "text-nav-fg-muted opacity-50 cursor-not-allowed select-none",
                    collapsed && "md:justify-center md:px-0"
                  )}
                >
                  {Icon && <Icon size={18} aria-hidden="true" className="shrink-0" />}
                  <span className={cn("flex-1", collapsed && "md:hidden")}>{label}</span>
                  <Lock size={14} aria-hidden="true" className={cn(collapsed && "md:hidden")} />
                </span>
              );
            }
            const active = isItemActive(pathname, href, navigation);
            return (
              <Link
                key={href}
                href={href}
                onClick={onClose}
                title={collapsed ? label : undefined}
                aria-current={active ? "page" : undefined}
                className={cn(
                  ITEM,
                  "focus-visible:outline-2 focus-visible:outline-nav-active-fg",
                  collapsed && "md:justify-center md:px-0",
                  active ? "bg-nav-hover text-nav-active-fg font-semibold" : "text-nav-fg-muted hover:text-nav-fg hover:bg-nav-hover"
                )}
              >
                {Icon && <Icon size={18} aria-hidden="true" className="shrink-0" />}
                <span className={cn("flex-1 truncate", collapsed && "md:hidden")}>{label}</span>
                {badge > 0 && (
                  <>
                    <span
                      className={cn(
                        "min-w-5 px-1.5 py-0.5 rounded-full text-micro tracking-normal text-center bg-accent-yellow text-brand-950",
                        collapsed && "md:hidden"
                      )}
                    >
                      {badge}
                    </span>
                    {collapsed && (
                      <span
                        className="hidden md:block absolute top-2 right-3 size-2 rounded-full bg-accent-yellow"
                        aria-hidden="true"
                      />
                    )}
                  </>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="px-3 py-3 border-t border-nav-hover space-y-1">
          {footerLinks.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              onClick={onClose}
              title={collapsed ? label : undefined}
              className={cn(
                ITEM,
                "text-nav-fg-muted hover:text-nav-fg hover:bg-nav-hover",
                collapsed && "md:justify-center md:px-0"
              )}
            >
              {Icon && <Icon size={18} aria-hidden="true" className="shrink-0" />}
              <span className={cn("truncate", collapsed && "md:hidden")}>{label}</span>
            </Link>
          ))}
          <button
            type="button"
            onClick={() => cerrarSesion()}
            title={collapsed ? "Cerrar sesión" : undefined}
            className={cn(
              ITEM,
              "w-full text-nav-fg-muted hover:text-nav-fg hover:bg-nav-hover cursor-pointer",
              collapsed && "md:justify-center md:px-0"
            )}
          >
            <LogOut size={18} aria-hidden="true" className="shrink-0" />
            <span className={cn(collapsed && "md:hidden")}>Cerrar sesión</span>
          </button>
        </div>
      </aside>
    </>
  );
}
