"use client";

import { X } from "lucide-react";
import { cn } from "@/utils/cn";
import Button from "./Button";

/**
 * Contenedor de filtros: en mobile apila los controles y en desktop los alinea.
 *
 * @param {Object} props
 * @param {string} [props.label='Filtros'] - Nombre accesible del grupo
 * @param {React.ReactNode} [props.actions] - Acciones extra (exportar, ordenar)
 * @param {Function} [props.onClear] - Si se pasa, muestra "Limpiar filtros"
 */
export default function FilterBar({ label = "Filtros", actions, onClear, className = "", children }) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn("flex flex-col lg:flex-row lg:items-end gap-3 p-3 sm:p-4 rounded-card bg-surface border border-border shadow-card", className)}
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:flex lg:flex-wrap gap-3 flex-1 min-w-0 [&>*]:lg:w-auto [&>*]:lg:min-w-44">
        {children}
      </div>
      {(onClear || actions) && (
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {onClear && (
            <Button variant="ghost" onClick={onClear} leftIcon={<X size={16} />}>
              Limpiar filtros
            </Button>
          )}
          {actions}
        </div>
      )}
    </div>
  );
}
