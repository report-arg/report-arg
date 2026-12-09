"use client";

import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { cn } from "@/utils/cn";

/**
 * Modal base accesible y reutilizable para toda la aplicación ReportARG.
 * Soporta cierre con Escape, click fuera, focus trap básico y animación suave.
 *
 * @param {Object} props
 * @param {boolean} props.isOpen - Controla si el modal está visible
 * @param {Function} props.onClose - Callback al cerrar el modal
 * @param {string|React.ReactNode} [props.title] - Título del modal
 * @param {string|React.ReactNode} [props.description] - Subtítulo o descripción breve
 * @param {React.ReactNode} [props.icon] - Ícono a mostrar en el encabezado
 * @param {string} [props.iconBgClass] - Clases de fondo y color para el contenedor del ícono
 * @param {'sm'|'md'|'lg'|'xl'} [props.maxWidth='md'] - Ancho máximo del modal
 * @param {boolean} [props.showCloseButton=true] - Mostrar u ocultar la 'X' superior
 * @param {boolean} [props.closeOnBackdrop=true] - Cerrar al hacer click en el backdrop
 * @param {boolean} [props.closeOnEscape=true] - Cerrar con la tecla Escape
 * @param {React.ReactNode} props.children - Contenido del cuerpo del modal
 * @param {string} [props.className] - Clases adicionales para la tarjeta del modal
 */
export default function Modal({
  isOpen,
  onClose,
  title,
  description,
  icon,
  iconBgClass = "bg-primary-subtle text-primary-fg",
  maxWidth = "md",
  showCloseButton = true,
  closeOnBackdrop = true,
  closeOnEscape = true,
  children,
  className = "",
}) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const descriptionId = useId();

  // Cierre con Escape y bloqueo de scroll en el body
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (closeOnEscape && e.key === "Escape") {
        onClose?.();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const dialog = dialogRef.current;
    const previousFocus = document.activeElement;
    const focusWasOutside = !dialog?.contains(previousFocus);
    if (focusWasOutside) dialog?.focus();

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = originalOverflow;
      if (focusWasOutside) previousFocus?.focus?.();
    };
  }, [isOpen, closeOnEscape, onClose]);

  if (!isOpen) return null;

  const maxWidthClasses = {
    sm: "max-w-sm",
    md: "max-w-md",
    lg: "max-w-lg",
    xl: "max-w-xl",
  }[maxWidth] || "max-w-md";

  const modalContent = (
    <div
      className="fixed inset-0 z-[1100] flex items-center justify-center p-4 bg-overlay backdrop-blur-xs animate-in fade-in duration-150"
      onClick={closeOnBackdrop ? () => onClose?.() : undefined}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        aria-describedby={description ? descriptionId : undefined}
        tabIndex={-1}
        className={cn(
          "relative w-full max-h-[90vh] overflow-y-auto bg-surface-raised rounded-panel p-5 sm:p-6 shadow-floating border border-border animate-in zoom-in-95 duration-150 text-fg focus:outline-hidden",
          maxWidthClasses,
          className
        )}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Botón de cerrar 'X' */}
        {showCloseButton && (
          <button
            type="button"
            onClick={() => onClose?.()}
            className="absolute top-4 right-4 p-1.5 rounded-sm text-fg-muted hover:text-fg hover:bg-surface-hover transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-focus-ring"
            aria-label="Cerrar"
          >
            <X size={18} />
          </button>
        )}

        {/* Encabezado opcional */}
        {(title || icon) && (
          <div
            className={`flex gap-3.5 mb-4 ${
              description ? "items-start" : "items-center"
            }`}
          >
            {icon && (
              <div
                className={cn("w-10 h-10 rounded-control flex items-center justify-center shrink-0", iconBgClass)}
              >
                {icon}
              </div>
            )}
            <div className="min-w-0 flex-1 pr-6">
              {title && (
                <h2 id={titleId} className="text-heading text-fg m-0">
                  {title}
                </h2>
              )}
              {description && (
                <p id={descriptionId} className="text-body-sm text-fg-muted mt-1 mb-0">
                  {description}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Cuerpo del modal */}
        <div className="text-body-sm text-fg-secondary">{children}</div>
      </div>
    </div>
  );

  // Client-side portal si estamos en el navegador
  if (typeof document !== "undefined") {
    return createPortal(modalContent, document.body);
  }

  return modalContent;
}
