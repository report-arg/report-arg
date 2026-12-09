"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/utils/cn";

const ITEM = "flex-1 min-w-0 flex flex-col items-center gap-1 py-1.5 px-1 text-micro tracking-normal no-underline";

/**
 * Navegación inferior en mobile. Cada tab acepta `shortLabel` para que el texto
 * entre sin cortarse en pantallas angostas.
 */
export default function AppBottomNav({ tabs = [] }) {
  const pathname = usePathname() || "";
  const roots = tabs.map((t) => t.href);

  return (
    <nav aria-label="Navegación inferior" className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-surface border-t border-border pb-[env(safe-area-inset-bottom)]">
      <div className="flex items-stretch justify-around">
        {tabs.map(({ href, label, shortLabel, icon: Icon, disabled, disabledReason }) => {
          const text = <span className="truncate max-w-full">{shortLabel || label}</span>;
          if (disabled) {
            return (
              <span key={href} aria-disabled="true" title={disabledReason || "Pendiente de verificación"} className={cn(ITEM, "text-fg-disabled cursor-not-allowed")}>
                {Icon && <Icon size={20} aria-hidden="true" />}
                {text}
              </span>
            );
          }
          // Una tab raíz (/ciudadano) solo se activa en su propia ruta.
          const active = pathname === href || (pathname.startsWith(href + "/") && !roots.some((r) => r !== href && r.startsWith(href + "/")));
          return (
            <Link
              key={href}
              href={href}
              aria-label={shortLabel ? label : undefined}
              aria-current={active ? "page" : undefined}
              className={cn(ITEM, active ? "text-primary-fg" : "text-fg-muted hover:text-fg")}
            >
              {Icon && <Icon size={20} aria-hidden="true" />}
              {text}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
