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
 * @param {'primary'|'success'|'warning'|'danger'|'neutral'} [props.tone='primary'] - Tono semántico del ícono
 * @param {string} [props.iconBgClass] - Clases propias para el ícono (tienen prioridad sobre `tone`)
 * @param {React.ReactNode} [props.footer] - Acciones al pie, con la barra estándar de botones
 * @param {'sm'|'md'|'lg'|'xl'|'2xl'|'4xl'} [props.maxWidth='md'] - Ancho máximo del modal
 * @param {boolean} [props.showCloseButton=true] - Mostrar u ocultar la 'X' superior
 * @param {boolean} [props.closeOnBackdrop=true] - Cerrar al hacer click en el backdrop
 * @param {boolean} [props.closeOnEscape=true] - Cerrar con la tecla Escape
 * @param {React.ReactNode} props.children - Contenido del cuerpo del modal
 * @param {string} [props.className] - Clases adicionales para la tarjeta del modal
 */
const TONE_CLASSES = {
  primary: "bg-primary-subtle text-primary-fg",
  success: "bg-success-subtle text-success",
  warning: "bg-warning-subtle text-warning",
  danger: "bg-danger-subtle text-danger",
  neutral: "bg-surface-sunken text-fg-secondary",
};

const MAX_WIDTH_CLASSES = {
  sm: "max-w-sm",
  md: "max-w-md",
  lg: "max-w-lg",
  xl: "max-w-xl",
  "2xl": "max-w-2xl",
  "4xl": "max-w-4xl",
};

/** Barra de acciones al pie de un modal: apilada en mobile y alineada a la derecha en desktop. */
export function ModalFooter({ className = "", children }) {
  return (
    <div className={cn("flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5 pt-4 mt-4 border-t border-border", className)}>
      {children}
    </div>
  );
}

export default function Modal({
  isOpen,
  onClose,
  title,
  description,
  icon,
  tone = "primary",
  iconBgClass,
  footer,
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

  const maxWidthClasses = MAX_WIDTH_CLASSES[maxWidth] || MAX_WIDTH_CLASSES.md;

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
          "relative w-full max-h-[90dvh] flex flex-col overflow-hidden bg-surface-raised rounded-panel shadow-floating border border-border animate-in zoom-in-95 duration-150 text-fg focus:outline-hidden",
          maxWidthClasses,
          className
        )}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative flex-1 min-h-0 overflow-y-auto p-5 sm:p-6">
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
                  className={cn("w-10 h-10 rounded-control flex items-center justify-center shrink-0", iconBgClass || TONE_CLASSES[tone] || TONE_CLASSES.primary)}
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
        {/* Footer fijo fuera del área con scroll: los botones nunca quedan cortados */}
        {footer && (
          <ModalFooter className="shrink-0 mt-0 px-5 sm:px-6 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            {footer}
          </ModalFooter>
        )}
      </div>
    </div>
  );

  // Client-side portal si estamos en el navegador
  if (typeof document !== "undefined") {
    return createPortal(modalContent, document.body);
  }

  return modalContent;
}
