"use client";

import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { cn } from "@/utils/cn";

/**
 * Panel lateral (navegación mobile, filtros o detalle). Cierra con Escape y
 * con click en el fondo; bloquea el scroll mientras está abierto.
 *
 * @param {Object} props
 * @param {boolean} props.isOpen
 * @param {Function} props.onClose
 * @param {React.ReactNode} [props.title]
 * @param {'left'|'right'} [props.side='right']
 * @param {string} [props.className] - Clases del panel (por ejemplo, otro ancho)
 */
export default function Drawer({ isOpen, onClose, title, side = "right", className = "", children }) {
  const panelRef = useRef(null);
  const titleId = useId();

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => e.key === "Escape" && onClose?.();
    const previousFocus = document.activeElement;
    const originalOverflow = document.body.style.overflow;
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    panelRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = originalOverflow;
      previousFocus?.focus?.();
    };
  }, [isOpen, onClose]);

  if (!isOpen || typeof document === "undefined") return null;

  return createPortal(
    <div className="fixed inset-0 z-[1100] bg-overlay animate-in fade-in duration-150" onClick={() => onClose?.()}>
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className={cn(
          "absolute top-0 bottom-0 w-[min(88vw,var(--sidebar-width))] bg-surface-raised text-fg shadow-floating flex flex-col animate-in duration-[240ms] focus:outline-hidden",
          side === "left" ? "left-0 slide-in-from-left" : "right-0 slide-in-from-right",
          className
        )}
      >
        <div className="flex items-center justify-between gap-3 px-4 min-h-14 border-b border-border">
          {title && <h2 id={titleId} className="text-heading-sm m-0">{title}</h2>}
          <button
            type="button"
            onClick={() => onClose?.()}
            aria-label="Cerrar"
            className="ml-auto p-2 rounded-sm text-fg-muted hover:text-fg hover:bg-surface-hover cursor-pointer focus-visible:outline-2 focus-visible:outline-focus-ring"
          >
            <X size={18} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto">{children}</div>
      </div>
    </div>,
    document.body
  );
}
