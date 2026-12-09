"use client";

import { useMemo } from "react";
import { sanitizeRichText } from "@/utils/richText";

/**
 * Renderiza contenido enriquecido (negrita, cursiva, subrayado y enlaces)
 * de forma sanitizada y compatible con texto plano histórico.
 */
export default function RichTextContent({ html, className = "" }) {
  const sanitized = useMemo(() => sanitizeRichText(html || ""), [html]);
  if (!sanitized) return null;

  return (
    <div
      className={`whitespace-pre-line break-words [&_a]:text-primary-fg [&_a]:underline [&_a]:font-medium hover:[&_a]:opacity-80 [&_b]:font-bold [&_strong]:font-bold [&_i]:italic [&_em]:italic [&_u]:underline [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:my-1.5 [&_ol]:list-decimal [&_ol]:pl-5 [&_ol]:my-1.5 [&_li]:my-0.5 ${className}`}
      onClick={(e) => {
        if (e.target?.closest?.("a")) {
          e.stopPropagation();
        }
      }}
      dangerouslySetInnerHTML={{ __html: sanitized }}
    />
  );
}
