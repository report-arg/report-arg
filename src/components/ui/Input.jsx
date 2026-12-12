"use client";

import React, { forwardRef, useId } from "react";
import { AlertCircle } from "lucide-react";
import { cn } from "@/utils/cn";

/**
 * Componente Input de formulario reutilizable para ReportARG.
 * Incluye label integrado, iconografía izquierda, elemento derecho (ej. botón de ver contraseña),
 * mensajes de ayuda y estados de error con accesibilidad (aria-invalid, aria-describedby).
 *
 * @param {Object} props
 * @param {string} [props.label] - Etiqueta superior del campo
 * @param {string} [props.error] - Mensaje de error para validación
 * @param {string} [props.helperText] - Texto de ayuda o instrucción inferior
 * @param {React.ReactNode} [props.leftIcon] - Ícono a la izquierda dentro del campo
 * @param {React.ReactNode} [props.rightElement] - Elemento a la derecha (botón, ícono, acción)
 * @param {boolean} [props.required=false]
 * @param {boolean} [props.requiredMark=false] - Solo muestra el asterisco rojo, sin validación nativa del navegador
 * @param {boolean} [props.disabled=false]
 * @param {string} [props.containerClassName]
 * @param {string} [props.className]
 */
const Input = forwardRef(function Input(
  {
    label,
    error,
    helperText,
    leftIcon,
    rightElement,
    required = false,
    requiredMark = false,
    disabled = false,
    reserveErrorSpace = false,
    id: externalId,
    type = "text",
    className = "",
    containerClassName = "",
    ...rest
  },
  ref
) {
  const generatedId = useId();
  const inputId = externalId || generatedId;
  const errorId = `${inputId}-error`;
  const helperId = `${inputId}-helper`;

  const hasError = Boolean(error);

  return (
    <div className={`w-full space-y-1.5 ${containerClassName}`}>
      {label && (
        <label
          htmlFor={inputId}
          className="block text-label text-fg"
        >
          {label}
          {(required || requiredMark) && <span className="text-danger ml-1">*</span>}
        </label>
      )}

      <div className="relative flex items-center">
        {leftIcon && (
          <div className="absolute left-3.5 flex items-center justify-center text-fg-muted pointer-events-none">
            {leftIcon}
          </div>
        )}

        <input
          ref={ref}
          id={inputId}
          type={type}
          disabled={disabled}
          required={required}
          aria-invalid={hasError}
          aria-describedby={
            hasError ? errorId : helperText ? helperId : undefined
          }
          className={cn(
            "w-full min-h-10 text-body-sm py-2 px-3 rounded-control border transition-colors bg-surface text-fg placeholder:text-placeholder disabled:opacity-50 disabled:cursor-not-allowed",
            leftIcon && "pl-10",
            rightElement && "pr-10",
            hasError
              ? "border-danger focus:border-danger focus:outline-hidden focus:ring-2 focus:ring-danger/20"
              : "border-border-input hover:border-fg-muted focus:outline-hidden focus:border-primary focus:ring-2 focus:ring-primary/20",
            className
          )}
          {...rest}
        />

        {rightElement && (
          <div className="absolute right-3 flex items-center justify-center">
            {rightElement}
          </div>
        )}
      </div>

      {reserveErrorSpace ? (
        <div className="min-h-[18px] mt-1">
          {hasError ? (
            <p
              id={errorId}
              className="text-caption text-danger flex items-center gap-1 leading-tight"
            >
              <AlertCircle size={12} className="shrink-0" />
              <span>{error}</span>
            </p>
          ) : helperText ? (
            <p id={helperId} className="text-caption text-fg-muted leading-tight">
              {helperText}
            </p>
          ) : null}
        </div>
      ) : hasError ? (
        <p
          id={errorId}
          className="text-caption text-danger flex items-center gap-1 mt-1"
        >
          <AlertCircle size={12} className="shrink-0" />
          <span>{error}</span>
        </p>
      ) : helperText ? (
        <p id={helperId} className="text-caption text-fg-muted mt-1">
          {helperText}
        </p>
      ) : null}
    </div>
  );
});

export default Input;
