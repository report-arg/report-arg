"use client";

import React, { useState, useRef, useEffect, useId } from "react";
import { createPortal } from "react-dom";
import { useFloatingMenu } from "@/hooks/useFloatingMenu";
import { ChevronDown, Check, Search, X, Loader2, AlertCircle } from "lucide-react";
import Badge from "./Badge";

/**
 * Componente Combobox con buscador accesible y estilizado para ReportARG.
 * Permite seleccionar o buscar opciones con filtrado rápido en vivo, soporte
 * para badges informativos (ej. Activa / Próximamente) y navegación por teclado.
 *
 * @param {Object} props
 * @param {string} [props.label] - Etiqueta superior
 * @param {string} props.value - Valor seleccionado
 * @param {function} props.onChange - Callback al seleccionar valor: (value, option) => void
 * @param {Array<{value: string, label: string, activa?: boolean, badgeText?: string}>} props.options - Lista de opciones
 * @param {string} [props.placeholder='Seleccionar...'] - Placeholder
 * @param {string} [props.searchPlaceholder='Buscar...'] - Placeholder del campo de búsqueda
 * @param {boolean} [props.disabled=false]
 * @param {boolean} [props.loading=false]
 * @param {string} [props.error] - Mensaje de error accesible
 * @param {string} [props.className] - Clases para el trigger
 * @param {string} [props.containerClassName] - Clases para el contenedor exterior
 * @param {string} [props.id] - ID accesible opcional
 */
export default function Combobox({
  label,
  value,
  onChange,
  options = [],
  placeholder = "Seleccionar...",
  searchPlaceholder = "Escribí para buscar...",
  disabled = false,
  loading = false,
  required = false,
  error,
  reserveErrorSpace = false,
  className = "",
  containerClassName = "",
  id: externalId,
}) {
  const generatedId = useId();
  const comboboxId = externalId || generatedId;
  const listboxId = `${comboboxId}-listbox`;

  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [highlightedIndex, setHighlightedIndex] = useState(-1);

  const containerRef = useRef(null);
  const triggerRef = useRef(null);
  const searchInputRef = useRef(null);
  const listRef = useRef(null);
  const panelRef = useRef(null);
  const menuStyle = useFloatingMenu(isOpen, triggerRef, { minWidth: 260 });

  // Normalizar opciones
  const normalizedOptions = options.map((opt) => {
    if (typeof opt === "object" && opt !== null) {
      return {
        value: opt.value !== undefined ? String(opt.value) : String(opt.id || opt.nombre),
        label: opt.label || opt.nombre || String(opt.value),
        activa: opt.activa,
        badgeText: opt.badgeText,
      };
    }
    return { value: String(opt), label: String(opt) };
  });

  const selectedOption = normalizedOptions.find(
    (opt) => String(opt.value).trim().toLowerCase() === String(value || "").trim().toLowerCase()
  );

  // Filtrado local según searchTerm
  const filteredOptions = normalizedOptions.filter((opt) => {
    if (!searchTerm.trim()) return true;
    return opt.label.toLowerCase().includes(searchTerm.trim().toLowerCase());
  });

  // Cerrar al hacer click fuera
  useEffect(() => {
    if (!isOpen) return;

    function handleClickOutside(e) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target) &&
        !panelRef.current?.contains(e.target)
      ) {
        setIsOpen(false);
        setSearchTerm("");
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
    };
  }, [isOpen]);

  // Enfocar el input de búsqueda al abrir
  useEffect(() => {
    if (isOpen) {
      setHighlightedIndex(-1);
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 50);
    }
  }, [isOpen]);

  // Manejo de teclado
  function handleKeyDown(e) {
    if (disabled) return;

    if (e.key === "Escape") {
      setIsOpen(false);
      setSearchTerm("");
      triggerRef.current?.focus();
      return;
    }

    if (!isOpen) {
      if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        setIsOpen(true);
      }
      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev + 1) % (filteredOptions.length || 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlightedIndex((prev) => (prev <= 0 ? filteredOptions.length - 1 : prev - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (highlightedIndex >= 0 && highlightedIndex < filteredOptions.length) {
        handleSelect(filteredOptions[highlightedIndex]);
      }
    } else if (e.key === "Tab") {
      setIsOpen(false);
      setSearchTerm("");
    }
  }

  // Scroll a la opción resaltada
  useEffect(() => {
    if (isOpen && highlightedIndex >= 0 && listRef.current) {
      const activeEl = listRef.current.children[highlightedIndex];
      if (activeEl) {
        activeEl.scrollIntoView({ block: "nearest" });
      }
    }
  }, [isOpen, highlightedIndex]);

  function handleSelect(option) {
    onChange?.(option.value, option);
    setIsOpen(false);
    setSearchTerm("");
    triggerRef.current?.focus();
  }

  return (
    <div
      ref={containerRef}
      className={`relative w-full ${containerClassName}`}
      onKeyDown={handleKeyDown}
    >
      {label && (
        <label
          id={`${comboboxId}-label`}
          htmlFor={comboboxId}
          className="block text-label text-fg mb-1.5"
        >
          {label}
          {required && <span className="text-danger ml-1">*</span>}
        </label>
      )}

      {/* Botón Trigger alineado con Input y Select */}
      <button
        ref={triggerRef}
        id={comboboxId}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        aria-labelledby={label ? `${comboboxId}-label ${comboboxId}` : undefined}
        aria-invalid={Boolean(error)}
        disabled={disabled}
        onClick={() => !disabled && setIsOpen((prev) => !prev)}
        className={`w-full min-h-10 rounded-control border bg-surface px-3 py-2 text-body-sm text-left transition-all flex items-center justify-between gap-2 shadow-2xs select-none ${
          disabled
            ? "border-border/50 text-fg-muted/60 bg-surface-sunken/50 cursor-not-allowed"
            : isOpen
            ? "border-primary ring-2 ring-primary/20 text-fg cursor-pointer"
            : error
            ? "border-danger text-fg cursor-pointer focus-visible:outline-none focus-visible:border-danger focus-visible:ring-2 focus-visible:ring-danger/20"
            : "border-border-input text-fg hover:border-fg-muted cursor-pointer focus-visible:outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20"
        } ${className}`}
      >
        <span className="truncate flex items-center gap-2">
          {selectedOption ? (
            <>
              <span className="truncate font-medium">{selectedOption.label}</span>
              {selectedOption.activa !== undefined && (
                <Badge
                  variant={selectedOption.activa ? "success" : "neutral"}
                  size="sm"
                >
                  {selectedOption.activa ? "Activa" : "Próximamente"}
                </Badge>
              )}
            </>
          ) : (
            <span className="text-fg-muted/80 font-normal">{placeholder}</span>
          )}
        </span>

        <ChevronDown
          size={16}
          className={`shrink-0 text-fg-muted transition-transform duration-200 ${
            isOpen ? "rotate-180 text-primary-fg" : ""
          }`}
          aria-hidden="true"
        />
      </button>

      {/* Menú Desplegable con Campo de Búsqueda */}
      {isOpen && menuStyle && createPortal(
        <div
          ref={panelRef}
          id={listboxId}
          role="listbox"
          aria-labelledby={label ? `${comboboxId}-label` : undefined}
          className="overflow-y-auto rounded-card border border-border bg-surface-raised p-2 shadow-floating animate-in fade-in-0 zoom-in-95 duration-100 flex flex-col gap-1.5"
          style={menuStyle}
        >
          {/* Input de Búsqueda Integrado */}
          <div className="relative flex items-center px-2 py-1 bg-surface-sunken/70 rounded-xl border border-border">
            <Search size={14} className="text-fg-muted shrink-0 mr-2" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={searchPlaceholder}
              className="w-full bg-transparent text-xs text-fg placeholder:text-fg-muted focus:outline-none"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                className="text-fg-muted hover:text-fg p-0.5"
              >
                <X size={12} />
              </button>
            )}
          </div>

          {/* Lista de Resultados */}
          <div ref={listRef} className="max-h-56 overflow-y-auto space-y-1 pr-0.5">
            {loading ? (
              <div className="p-4 text-center text-xs text-fg-muted flex items-center justify-center gap-2">
                <Loader2 size={14} className="animate-spin text-primary-fg" />
                <span>Cargando localidades…</span>
              </div>
            ) : filteredOptions.length === 0 ? (
              <div className="p-3 text-center text-xs text-fg-muted">
                {searchTerm
                  ? `No se encontraron localidades con "${searchTerm}"`
                  : "No hay localidades disponibles"}
              </div>
            ) : (
              filteredOptions.map((opt, idx) => {
                const isSelected =
                  String(opt.value).trim().toLowerCase() ===
                  String(value || "").trim().toLowerCase();
                const isHighlighted = idx === highlightedIndex;

                return (
                  <div
                    key={`${opt.value}-${idx}`}
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => handleSelect(opt)}
                    onMouseEnter={() => setHighlightedIndex(idx)}
                    className={`px-3 py-2 rounded-sm text-body-sm font-medium cursor-pointer transition-colors flex items-center justify-between gap-2 select-none ${
                      isSelected
                        ? "bg-primary-subtle text-primary-fg font-semibold"
                        : isHighlighted
                        ? "bg-surface-sunken text-fg"
                        : "text-fg-secondary hover:text-fg hover:bg-surface-sunken/60"
                    }`}
                  >
                    <span className="truncate">{opt.label}</span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {opt.activa !== undefined && (
                        <Badge
                          variant={opt.activa ? "success" : "neutral"}
                          size="sm"
                        >
                          {opt.activa ? "Activa" : "Próximamente"}
                        </Badge>
                      )}
                      {isSelected && (
                        <Check size={13} className="text-primary-fg" aria-hidden="true" />
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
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
