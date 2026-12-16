"use client";

import React, { useState, useRef, useEffect, useId } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, Check, AlertCircle } from "lucide-react";
import { useFloatingMenu } from "@/hooks/useFloatingMenu";
import { cn } from "@/utils/cn";

/**
 * Componente Select desplegable estilizado y reutilizable para ReportARG.
 * Reemplaza el selector nativo del sistema operativo por un menú redondeado,
 * accesible y coherente con el sistema de diseño (Light/Dark mode).
 *
 * @param {Object} props
 * @param {string} [props.label] - Etiqueta superior opcional
 * @param {string|number} props.value - Valor seleccionado actual
 * @param {function} props.onChange - Callback cuando cambia el valor: (value) => void
 * @param {Array<string|number|{value: string|number, label: string}>} props.options - Lista de opciones
 * @param {string} [props.placeholder] - Texto por defecto cuando no hay valor seleccionado
 * @param {boolean} [props.disabled=false]
 * @param {'md'|'sm'} [props.size='md'] - Variante de tamaño ('md' para formularios, 'sm' para barras de filtros compactas)
 * @param {string} [props.className] - Clases para el botón trigger
 * @param {string} [props.containerClassName] - Clases para el contenedor exterior
 * @param {string} [props.id] - ID accesible opcional
 */
export default function Select({
  label,
  value,
  onChange,
  options = [],
  placeholder = "Seleccionar...",
  disabled = false,
  size = "md",
  required = false,
  error,
  reserveErrorSpace = false,
  className = "",
  containerClassName = "",
  id: externalId,
}) {
  const generatedId = useId();
  const selectId = externalId || generatedId;
  const listboxId = `${selectId}-listbox`;

  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const containerRef = useRef(null);
  const triggerRef = useRef(null);
  const listRef = useRef(null);
  const menuStyle = useFloatingMenu(isOpen, triggerRef);

  // Normalizar opciones a objetos { value, label }
  const normalizedOptions = options.map((opt) => {
    if (typeof opt === "object" && opt !== null) {
      return {
        value: opt.value !== undefined ? opt.value : opt.id,
        label: opt.label || opt.nombre || String(opt.value),
      };
    }
    return { value: opt, label: String(opt) };
  });

  // Encontrar opción seleccionada
  const selectedOption = normalizedOptions.find(
    (opt) => String(opt.value) === String(value)
  );

  // Cerrar al hacer clic fuera del contenedor
  useEffect(() => {
    if (!isOpen) return;

    function handleClickOutside(e) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target) &&
        !listRef.current?.contains(e.target)
      ) {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
    };
  }, [isOpen]);

  // Manejar navegación por teclado
  function handleKeyDown(e) {
    if (disabled) return;

    if (e.key === "Escape") {
      setIsOpen(false);
      triggerRef.current?.focus();
      return;
    }

    if (!isOpen) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        setIsOpen(true);
        const idx = normalizedOptions.findIndex((opt) => String(opt.value) === String(value));
        setHighlightedIndex(idx >= 0 ? idx : 0);
      }
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev + 1) % normalizedOptions.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightedIndex((prev) =>
        prev <= 0 ? normalizedOptions.length - 1 : prev - 1
      );
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (highlightedIndex >= 0 && highlightedIndex < normalizedOptions.length) {
        handleSelect(normalizedOptions[highlightedIndex].value);
      }
    } else if (e.key === "Tab") {
      setIsOpen(false);
    }
  }

  // Scroll automático a la opción resaltada
  useEffect(() => {
    if (isOpen && highlightedIndex >= 0 && listRef.current) {
      const activeEl = listRef.current.children[highlightedIndex];
      if (activeEl) {
        activeEl.scrollIntoView({ block: "nearest" });
      }
    }
  }, [isOpen, highlightedIndex]);

  function handleSelect(val) {
    onChange(val);
    setIsOpen(false);
    triggerRef.current?.focus();
  }

  const esCompacto = size === "sm";

  return (
    <div
      ref={containerRef}
      className={cn("relative w-full", containerClassName)}
      onKeyDown={handleKeyDown}
    >
      {label && (
        <label
          id={`${selectId}-label`}
          htmlFor={selectId}
          className={
            esCompacto
              ? "block text-xs font-semibold text-fg-muted mb-1"
              : "block text-label text-fg mb-1.5"
          }
        >
          {label}
          {required && <span className="text-danger ml-1">*</span>}
        </label>
      )}

      {/* Botón Trigger Desplegable */}
      <button
        ref={triggerRef}
        id={selectId}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        aria-invalid={Boolean(error)}
        aria-labelledby={label ? `${selectId}-label ${selectId}` : undefined}
        disabled={disabled}
        onClick={() => !disabled && setIsOpen((prev) => !prev)}
        onChange={(e) => {
          if (e?.target?.value !== undefined) {
            handleSelect(e.target.value);
          }
        }}
        className={cn(
          "w-full border bg-surface text-left transition-all flex items-center justify-between cursor-pointer select-none",
          esCompacto
            ? "h-9 rounded-xl px-3.5 gap-2.5 text-xs shadow-xs"
            : "min-h-10 rounded-control px-3 py-2 gap-2 text-body-sm shadow-2xs",
          disabled
            ? "border-border/50 text-fg-muted/50 cursor-not-allowed bg-surface-sunken/40"
            : isOpen
            ? "border-primary ring-2 ring-primary/20 text-fg focus:outline-hidden"
            : error
            ? "border-danger text-fg focus-visible:outline-hidden focus-visible:border-danger focus-visible:ring-2 focus-visible:ring-danger/20"
            : esCompacto
            ? "border-border text-fg-secondary hover:border-border-strong focus:outline-hidden focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
            : "border-border-input text-fg hover:border-fg-muted hover:bg-surface-sunken/30 focus-visible:outline-hidden focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20",
          className
        )}
      >
        <span
          className={cn(
            "truncate",
            esCompacto ? "font-semibold" : "font-medium",
            selectedOption ? "text-fg" : "text-fg-muted"
          )}
        >
          {selectedOption ? selectedOption.label : placeholder}
        </span>

        {/* Flechita estilizada que rota suavemente */}
        <ChevronDown
          size={14}
          className={`shrink-0 text-fg-muted transition-transform duration-200 ${
            isOpen ? "rotate-180 text-primary-fg" : ""
          }`}
          aria-hidden="true"
        />
      </button>

      {/* Menú Desplegable Flotante Redondeado */}
      {isOpen && menuStyle && createPortal(
        <div
          id={listboxId}
          role="listbox"
          ref={listRef}
          aria-labelledby={label ? `${selectId}-label` : undefined}
          style={menuStyle}
          className="overflow-y-auto rounded-card border border-border bg-surface-raised p-1 shadow-floating animate-in fade-in-0 zoom-in-95 duration-100"
        >
          {normalizedOptions.map((opt, idx) => {
            const isSelected = String(opt.value) === String(value);
            const isHighlighted = idx === highlightedIndex;

            return (
              <div
                key={`${opt.value}-${idx}`}
                role="option"
                aria-selected={isSelected}
                onClick={() => handleSelect(opt.value)}
                onMouseEnter={() => setHighlightedIndex(idx)}
                className={cn(
                  "rounded-sm cursor-pointer transition-colors flex items-center justify-between gap-2 select-none",
                  esCompacto ? "px-3 py-2 text-xs" : "px-3 py-2 text-body-sm",
                  isSelected
                    ? esCompacto
                      ? "bg-primary-subtle text-fg font-bold"
                      : "bg-primary-subtle text-primary-fg font-semibold"
                    : isHighlighted
                    ? "bg-surface-sunken text-fg font-medium"
                    : "font-medium text-fg-secondary hover:text-fg hover:bg-surface-sunken/60"
                )}
              >
                <span className="truncate">{opt.label}</span>
                {isSelected && (
                  <Check size={13} className="text-primary-fg shrink-0" aria-hidden="true" />
                )}
              </div>
            );
          })}
        </div>,
        document.body
      )}

      {reserveErrorSpace ? (
        <div className="min-h-[18px] mt-1">
          {error && (
            <p className="text-caption text-danger flex items-center gap-1 leading-tight">
              <AlertCircle size={12} className="shrink-0" />
              <span>{error}</span>
            </p>
          )}
        </div>
      ) : error ? (
        <p className="text-caption text-danger flex items-center gap-1 mt-1.5">
          <AlertCircle size={12} className="shrink-0" />
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  );
}
