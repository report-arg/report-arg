"use client";

import React, { forwardRef } from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";
import { cn } from "@/utils/cn";

// Alturas: sm 32px, md 40px, lg 44px (tokens --control-*).
const SIZE_CLASSES = {
  sm: "min-h-8 px-3 py-1 text-caption gap-1.5 rounded-sm",
  md: "min-h-10 px-4 py-2 text-label gap-2",
  lg: "min-h-11 px-5 py-2.5 text-label gap-2.5 font-bold",
  icon: "size-10 text-fg-muted hover:text-fg",
};

const VARIANT_CLASSES = {
  primary: "bg-primary text-on-primary hover:bg-primary-hover active:bg-primary-active shadow-card",
  secondary: "bg-surface text-fg border border-border hover:bg-surface-hover hover:border-border-strong",
  outline: "bg-transparent text-fg border border-border-strong hover:bg-surface-hover",
  ghost: "bg-transparent text-fg-secondary hover:text-fg hover:bg-surface-hover",
  danger: "bg-danger-solid text-white hover:brightness-110 active:brightness-95 shadow-card",
  "danger-soft": "bg-danger-subtle text-danger border border-danger-border hover:brightness-95 dark:hover:brightness-125",
  success: "bg-success-solid text-white hover:brightness-110 active:brightness-95 shadow-card",
  "success-soft": "bg-success-subtle text-success border border-success-border hover:brightness-95 dark:hover:brightness-125",
};

/**
 * Componente Button reutilizable de ReportARG.
 * Cumple con la jerarquía visual de BUTTON_HIERARCHY, accesibilidad por teclado,
 * estados de carga (`loading`), variantes semánticas y soporte de navegación vía `href`.
 *
 * @param {Object} props
 * @param {'primary'|'secondary'|'outline'|'ghost'|'danger'|'danger-soft'|'success'|'success-soft'} [props.variant='primary']
 * @param {'sm'|'md'|'lg'|'icon'} [props.size='md']
 * @param {boolean} [props.loading=false] - Muestra spinner y bloquea interacción
 * @param {string} [props.loadingText] - Texto a mostrar durante la carga
 * @param {boolean} [props.disabled=false]
 * @param {boolean} [props.fullWidth=false]
 * @param {string} [props.href] - Si se provee, renderiza un Next.js Link accesible
 * @param {React.ReactNode} [props.leftIcon] - Ícono a la izquierda del texto
 * @param {React.ReactNode} [props.rightIcon] - Ícono a la derecha del texto
 * @param {'button'|'submit'|'reset'} [props.type='button']
 * @param {React.ReactNode} props.children
 * @param {string} [props.className]
 */
const Button = forwardRef(function Button(
  {
    variant = "primary",
    size = "md",
    loading = false,
    loadingText,
    disabled = false,
    fullWidth = false,
    href,
    leftIcon,
    rightIcon,
    type = "button",
    children,
    className = "",
    ...rest
  },
  ref
) {
  const combinedClasses = cn(
    "inline-flex items-center justify-center font-semibold select-none transition-colors duration-150 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-focus-ring focus-visible:ring-offset-2 focus-visible:ring-offset-bg disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shrink-0 rounded-control",
    SIZE_CLASSES[size] || SIZE_CLASSES.md,
    VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary,
    fullWidth && "w-full",
    className
  );

  const content = (
    <>
      {loading ? (
        <Loader2 size={size === "sm" ? 14 : 16} className="animate-spin shrink-0" aria-hidden="true" />
      ) : (
        leftIcon && <span className="shrink-0 flex items-center">{leftIcon}</span>
      )}

      {loading && loadingText ? <span>{loadingText}</span> : children}

      {!loading && rightIcon && (
        <span className="shrink-0 flex items-center">{rightIcon}</span>
      )}
    </>
  );

  // Si tiene href, renderizamos como Link de Next.js
  if (href && !disabled && !loading) {
    return (
      <Link ref={ref} href={href} className={combinedClasses} {...rest}>
        {content}
      </Link>
    );
  }

  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={combinedClasses}
      {...rest}
    >
      {content}
    </button>
  );
});

export default Button;
