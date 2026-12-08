"use client";

import { useState, useRef, useEffect } from "react";
import { HelpCircle } from "lucide-react";

/**
 * Botón discreto de ayuda ("?") con popover accesible al hacer clic o foco.
 * Funciona en desktop y mobile sin saturar la interfaz con textos explicativos largos.
 */
export default function HelpTooltip({
  content,
  ariaLabel = "Más información",
  align = "right",
  className = "",
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!open) return;

    const handleOutsideClick = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  if (!content) return null;

  const alignClasses =
    align === "left"
      ? "left-0"
      : align === "center"
      ? "left-1/2 -translate-x-1/2"
      : "right-0";

  return (
    <span
      ref={containerRef}
      className={`relative inline-flex items-center ${className}`}
      onClick={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen((prev) => !prev);
        }}
        aria-label={ariaLabel}
        aria-expanded={open}
        className="inline-flex items-center justify-center w-5 h-5 rounded-full text-text-muted hover:text-primary hover:bg-primary-subtle/70 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-primary transition-colors cursor-pointer"
      >
        <HelpCircle size={14} />
      </button>

      {open && (
        <div
          role="tooltip"
          className={`absolute top-full mt-1.5 z-50 w-64 max-w-[calc(100vw-3rem)] p-3 rounded-xl bg-surface border border-border-strong shadow-lg text-[11px] font-normal text-text-secondary leading-relaxed text-left ${alignClasses}`}
        >
          {content}
        </div>
      )}
    </span>
  );
}

