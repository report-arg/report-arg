"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Monitor, Moon, Sun } from "lucide-react";
import { FEATURE_FLAGS } from "@/utils/constants";
import { cn } from "@/utils/cn";

const OPTIONS = [
  { value: "light", label: "Claro", Icon: Sun },
  { value: "dark", label: "Oscuro", Icon: Moon },
  { value: "system", label: "Sistema", Icon: Monitor },
];

/**
 * Selector de tema Claro / Oscuro / Sistema. No se muestra mientras el modo
 * oscuro esté desactivado (NEXT_PUBLIC_ENABLE_DARK).
 *
 * @param {Object} props
 * @param {boolean} [props.compact=false] - Solo íconos (el nombre queda accesible)
 */
export default function ThemeToggle({ compact = false, className = "" }) {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // El tema guardado solo se conoce en el navegador: se evita un desfasaje de hidratación.
  useEffect(() => setMounted(true), []);

  if (!FEATURE_FLAGS.DARK_MODE) return null;

  return (
    <div role="radiogroup" aria-label="Tema" className={cn("inline-flex p-0.5 gap-0.5 rounded-control bg-surface-sunken border border-border", className)}>
      {OPTIONS.map(({ value, label, Icon }) => {
        const active = mounted && theme === value;
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={compact ? label : undefined}
            title={compact ? label : undefined}
            onClick={() => setTheme(value)}
            className={cn(
              "inline-flex items-center justify-center gap-1.5 min-h-8 px-2.5 rounded-sm text-caption cursor-pointer transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-focus-ring",
              active ? "bg-surface text-fg shadow-card" : "text-fg-muted hover:text-fg"
            )}
          >
            <Icon size={16} aria-hidden="true" />
            {!compact && label}
          </button>
        );
      })}
    </div>
  );
}
