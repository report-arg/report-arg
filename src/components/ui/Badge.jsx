"use client";

import { cn } from "@/utils/cn";

const SIZE_CLASSES = {
  sm: "text-micro tracking-normal px-2.5 py-0.5 gap-1.5",
  md: "text-caption px-3 py-1 gap-1.5",
  lg: "text-body-sm px-3.5 py-1.5 gap-2",
};

const VARIANT_CLASSES = {
  default: "bg-surface-sunken text-fg-secondary border-border",
  neutral: "bg-surface-sunken text-fg-muted border-border",
  primary: "bg-primary-subtle text-primary-fg border-info-border",
  success: "bg-success-subtle text-success border-success-border",
  danger: "bg-danger-subtle text-danger border-danger-border",
  warning: "bg-warning-subtle text-warning border-warning-border",
  info: "bg-info-subtle text-info border-info-border",
  outline: "bg-transparent text-fg-secondary border-border-strong",
};

/**
 * Etiqueta para estados, roles, categorías y visibilidad. Lee los tokens semánticos,
 * así que funciona igual en tema claro y oscuro.
 *
 * @param {Object} props
 * @param {'default'|'primary'|'success'|'danger'|'warning'|'info'|'neutral'|'outline'} [props.variant='default']
 * @param {'sm'|'md'|'lg'} [props.size='md']
 * @param {React.ReactNode} [props.icon] - Ícono opcional antes del texto
 * @param {boolean} [props.pill=true] - Bordes completamente redondeados o estándar
 */
export default function Badge({
  variant = "default",
  size = "md",
  icon,
  pill = true,
  children,
  className = "",
  ...rest
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center font-semibold select-none border whitespace-nowrap",
        pill ? "rounded-full" : "rounded-sm",
        SIZE_CLASSES[size] || SIZE_CLASSES.md,
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.default,
        className
      )}
      {...rest}
    >
      {icon && <span className="shrink-0 flex items-center justify-center">{icon}</span>}
      <span>{children}</span>
    </span>
  );
}
