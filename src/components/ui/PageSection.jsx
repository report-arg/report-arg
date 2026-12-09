"use client";

import { cn } from "@/utils/cn";

/**
 * Encabezado y contenido de una página o sección. `level` 1 para el título de la
 * página (uno por vista) y 2 para secciones internas.
 *
 * @param {Object} props
 * @param {React.ReactNode} props.title
 * @param {React.ReactNode} [props.description]
 * @param {React.ReactNode} [props.eyebrow] - Rótulo breve sobre el título
 * @param {React.ReactNode} [props.actions] - Acciones a la derecha (pasan abajo en mobile)
 * @param {1|2} [props.level=2]
 */
export default function PageSection({ title, description, eyebrow, actions, level = 2, className = "", children }) {
  const Heading = level === 1 ? "h1" : "h2";
  return (
    <section className={cn("space-y-4", className)}>
      <header className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div className="min-w-0">
          {eyebrow && <p className="text-micro uppercase text-primary-fg m-0 mb-1">{eyebrow}</p>}
          <Heading className={cn("text-fg m-0", level === 1 ? "text-title" : "text-heading")}>{title}</Heading>
          {description && <p className="text-body-sm text-fg-muted mt-1 mb-0">{description}</p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2 shrink-0">{actions}</div>}
      </header>
      {children}
    </section>
  );
}
