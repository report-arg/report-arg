"use client";

import { Toaster as SonnerToaster } from "sonner";
import { useTheme } from "next-themes";

/** Notificaciones de sonner con el tema activo y los tokens de superficie y texto. */
export default function Toaster() {
  const { resolvedTheme } = useTheme();
  return (
    <SonnerToaster
      position="top-right"
      richColors
      closeButton
      theme={resolvedTheme === "dark" ? "dark" : "light"}
      toastOptions={{
        className: "font-sans text-body-sm rounded-control shadow-floating",
        style: { "--normal-bg": "var(--surface-raised)", "--normal-text": "var(--fg)", "--normal-border": "var(--border)" },
      }}
    />
  );
}
