"use client";

import { useRef } from "react";
import { cn } from "@/utils/cn";

/** Props para el panel asociado a la pestaña activa. */
export function getTabPanelProps(idBase, value) {
  return { id: `${idBase}-panel-${value}`, role: "tabpanel", "aria-labelledby": `${idBase}-tab-${value}`, tabIndex: 0 };
}

/**
 * Pestañas accesibles (role tablist) con navegación por flechas, Inicio y Fin.
 *
 * @param {Object} props
 * @param {string} props.idBase - Prefijo para los ids de pestañas y paneles
 * @param {{ value: string, label: React.ReactNode, count?: number }[]} props.tabs
 * @param {string} props.value - Pestaña activa
 * @param {Function} props.onChange - Recibe el value elegido
 * @param {string} [props.label] - Nombre accesible del grupo
 */
export default function Tabs({ idBase, tabs, value, onChange, label, className = "" }) {
  const refs = useRef([]);

  const handleKeyDown = (e, index) => {
    const last = tabs.length - 1;
    const next = { ArrowRight: index === last ? 0 : index + 1, ArrowLeft: index === 0 ? last : index - 1, Home: 0, End: last }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    refs.current[next]?.focus();
    onChange(tabs[next].value);
  };

  return (
    <div role="tablist" aria-label={label} className={cn("flex gap-1 overflow-x-auto border-b border-border", className)}>
      {tabs.map((tab, i) => {
        const active = tab.value === value;
        return (
          <button
            key={tab.value}
            ref={(el) => (refs.current[i] = el)}
            id={`${idBase}-tab-${tab.value}`}
            type="button"
            role="tab"
            aria-selected={active}
            aria-controls={`${idBase}-panel-${tab.value}`}
            tabIndex={active ? 0 : -1}
            onClick={() => onChange(tab.value)}
            onKeyDown={(e) => handleKeyDown(e, i)}
            className={cn(
              "inline-flex items-center gap-2 min-h-10 px-3 -mb-px border-b-2 text-label whitespace-nowrap cursor-pointer transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-focus-ring rounded-t-sm",
              active ? "border-primary text-primary-fg" : "border-transparent text-fg-muted hover:text-fg"
            )}
          >
            {tab.label}
            {typeof tab.count === "number" && (
              <span className={cn("text-micro tracking-normal px-1.5 rounded-full", active ? "bg-primary-subtle" : "bg-surface-sunken")}>
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
