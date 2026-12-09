"use client";

import { useState } from "react";
import { cn } from "@/utils/cn";

const SIZES = { sm: "w-8 h-8 text-micro", md: "w-10 h-10 text-caption", lg: "w-14 h-14 text-heading-sm" };

function getInitials(name = "") {
  return name.trim().split(/\s+/).slice(0, 2).map((word) => word[0]?.toUpperCase()).join("") || "?";
}

/**
 * Foto de perfil con iniciales de respaldo si no hay imagen o falla la carga.
 *
 * @param {Object} props
 * @param {string} props.name - Nombre de la persona o institución (también es el texto alternativo)
 * @param {string} [props.src]
 * @param {'sm'|'md'|'lg'} [props.size='md']
 */
export default function Avatar({ name, src, size = "md", className = "" }) {
  const [failed, setFailed] = useState(false);
  const classes = cn("rounded-full shrink-0 overflow-hidden inline-flex items-center justify-center", SIZES[size] || SIZES.md, className);

  if (src && !failed) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={name} onError={() => setFailed(true)} className={cn(classes, "object-cover")} />;
  }
  return (
    <span role="img" aria-label={name} className={cn(classes, "bg-primary-subtle text-primary-fg font-bold tracking-normal")}>
      {getInitials(name)}
    </span>
  );
}
