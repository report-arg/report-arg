"use client";

import { cn } from "@/utils/cn";

/**
 * Superficie base para agrupar contenido.
 *
 * @param {Object} props
 * @param {React.ReactNode} [props.title] - Título opcional del encabezado
 * @param {React.ReactNode} [props.description] - Texto bajo el título
 * @param {React.ReactNode} [props.action] - Acción a la derecha del encabezado
 * @param {boolean} [props.official=false] - Superficie de comunicado institucional
 * @param {boolean} [props.interactive=false] - Hover y foco para tarjetas clicables
 * @param {'none'|'sm'|'md'} [props.padding='md']
 * @param {string} [props.as='section'] - Etiqueta HTML a renderizar
 */
export default function Card({
  title,
  description,
  action,
  official = false,
  interactive = false,
  padding = "md",
  as: Tag = "section",
  className = "",
  children,
  ...rest
}) {
  return (
    <Tag
      className={cn(
        "rounded-card border shadow-card text-fg",
        official ? "bg-surface-official border-info-border" : "bg-surface border-border",
        { none: "", sm: "p-4", md: "p-4 sm:p-5" }[padding],
        interactive && "transition-colors hover:border-border-strong focus-within:ring-2 focus-within:ring-focus-ring",
        className
      )}
      {...rest}
    >
      {(title || action) && (
        <header className="flex items-start justify-between gap-3 mb-4">
          <div className="min-w-0">
            {title && <h3 className="text-heading-sm text-fg m-0">{title}</h3>}
            {description && <p className="text-body-sm text-fg-muted mt-0.5 mb-0">{description}</p>}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </header>
      )}
      {children}
    </Tag>
  );
}
