"use client";

import React from "react";

const VARIANT_CLASSES = {
  text: "h-4 rounded-md",
  circular: "rounded-full",
  rectangular: "rounded-none",
  rounded: "rounded-xl",
};

/**
 * Primitivo base de Skeleton Screen accesible y respetuoso con prefers-reduced-motion.
 */
export function Skeleton({
  variant = "rounded",
  className = "",
  width,
  height,
  style,
  ...props
}) {
  const variantCls = VARIANT_CLASSES[variant] || VARIANT_CLASSES.rounded;
  const inlineStyle = {
    ...(width !== undefined ? { width } : {}),
    ...(height !== undefined ? { height } : {}),
    ...style,
  };

  return (
    <div
      aria-hidden="true"
      style={Object.keys(inlineStyle).length > 0 ? inlineStyle : undefined}
      className={`bg-border-subtle/75 dark:bg-surface-elevated/80 animate-pulse motion-reduce:animate-none ${variantCls} ${className}`}
      {...props}
    />
  );
}

/**
 * Indicador sutil superior para actualizaciones en segundo plano (paginación/filtros)
 * sin destruir los datos previos visibles.
 */
export function FetchingBar({ active = false, className = "" }) {
  if (!active) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Actualizando resultados"
      className={`h-0.5 w-full overflow-hidden bg-primary/15 rounded-full ${className}`}
    >
      <div className="h-full w-1/3 bg-primary animate-[shimmer_1.2s_ease-in-out_infinite] motion-reduce:animate-none rounded-full" />
    </div>
  );
}

/**
 * Contenedor que mantiene visibles los datos previos con una transición sutil
 * mientras se recargan filtros o páginas.
 */
export function FetchingContainer({ isFetching = false, children, className = "" }) {
  return (
    <div className={`relative ${className}`}>
      {isFetching && (
        <div className="sticky top-0 z-20 mb-2">
          <FetchingBar active={true} />
        </div>
      )}
      <div
        aria-busy={isFetching || undefined}
        className={`transition-opacity duration-150 ${
          isFetching ? "opacity-60 pointer-events-none select-none" : "opacity-100"
        }`}
      >
        {children}
      </div>
    </div>
  );
}

export default Skeleton;
