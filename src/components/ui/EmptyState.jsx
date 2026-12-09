"use client";

import React from "react";
import { PinReportArg, ReportProblemIcon } from "@/components/brand/icons";
import Button from "./Button";

/**
 * Estado vacío de una sección. Solo para "no hay datos": un error de API
 * se muestra con ErrorStateBanner, nunca con este componente.
 */
export default function EmptyState({
  title = "Por acá está todo tranquilo",
  description = "Todavía no hay publicaciones registradas en esta sección.",
  actionLabel = null,
  onAction = null,
  icon: CustomIcon = PinReportArg,
}) {
  const isReportar = actionLabel?.toLowerCase().includes("reportar");

  return (
    <div className="flex flex-col items-center justify-center p-8 my-4 text-center rounded-card bg-surface border border-border shadow-card">
      <div className="w-12 h-12 mb-3 rounded-full bg-primary-subtle text-primary-fg flex items-center justify-center">
        <CustomIcon size={24} />
      </div>
      <h4 className="text-heading-sm text-fg mb-1">{title}</h4>
      <p className="text-body-sm text-fg-muted max-w-sm mb-4">{description}</p>
      {actionLabel && onAction && (
        <Button onClick={onAction} leftIcon={isReportar ? <ReportProblemIcon size={16} /> : undefined}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
