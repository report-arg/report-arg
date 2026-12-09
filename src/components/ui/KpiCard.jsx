"use client";

import Link from "next/link";
import { cn } from "@/utils/cn";
import Skeleton from "./Skeleton";

const TONE_CLASSES = {
  primary: "bg-primary-subtle text-primary-fg",
  success: "bg-success-subtle text-success",
  warning: "bg-warning-subtle text-warning",
  danger: "bg-danger-subtle text-danger",
  neutral: "bg-surface-sunken text-fg-muted",
};

/**
 * Tarjeta de indicador. Si recibe `onSelect` funciona como filtro (botón con
 * aria-pressed); con `href`, como enlace. Nunca un <div onClick>.
 *
 * @param {Object} props
 * @param {string} props.label
 * @param {React.ReactNode} [props.value]
 * @param {React.ReactNode} [props.helper] - Texto de contexto bajo la cifra
 * @param {React.ReactNode} [props.icon] - Ícono (elemento de lucide-react)
 * @param {'primary'|'success'|'warning'|'danger'|'neutral'} [props.tone='primary']
 * @param {boolean} [props.loading=false] - Muestra un skeleton en lugar de la cifra
 * @param {boolean} [props.selected=false]
 * @param {Function} [props.onSelect]
 * @param {string} [props.href]
 */
export default function KpiCard({
  label,
  value,
  helper,
  icon,
  tone = "primary",
  loading = false,
  selected = false,
  onSelect,
  href,
  className = "",
}) {
  const interactive = Boolean(onSelect || href);
  const classes = cn(
    "flex flex-col gap-2 p-4 sm:p-5 rounded-card bg-surface border border-border shadow-card text-left w-full",
    interactive && "cursor-pointer transition-colors hover:border-border-strong focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-focus-ring",
    selected && "border-primary ring-1 ring-primary bg-surface-selected",
    className
  );

  const content = (
    <>
      <span className="flex items-center justify-between gap-2">
        <span className="text-caption text-fg-muted">{label}</span>
        {icon && (
          <span className={cn("w-8 h-8 rounded-sm flex items-center justify-center shrink-0", TONE_CLASSES[tone])} aria-hidden="true">
            {icon}
          </span>
        )}
      </span>
      {loading ? (
        <Skeleton variant="text" className="h-7 w-16" />
      ) : (
        <span className="text-kpi text-fg tabular-nums">{value}</span>
      )}
      {helper && <span className="text-caption text-fg-muted">{helper}</span>}
    </>
  );

  if (href) {
    return <Link href={href} className={classes}>{content}</Link>;
  }
  if (onSelect) {
    return (
      <button type="button" onClick={onSelect} aria-pressed={selected} className={classes}>
        {content}
      </button>
    );
  }
  return <article className={classes}>{content}</article>;
}
