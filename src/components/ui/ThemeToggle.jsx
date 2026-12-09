"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { cn } from "@/utils/cn";

/**
 * Botón sol/luna para alternar entre tema claro y oscuro. La elección se
 * guarda en el navegador (next-themes).
 *
 * @param {Object} props
 * @param {string} [props.className] - Por defecto, estilo de ícono de la barra superior
 */
export default function ThemeToggle({ className = "home-icon-btn" }) {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // El tema guardado solo se conoce en el navegador: se evita un desfasaje de hidratación.
  useEffect(() => setMounted(true), []);

  const oscuro = mounted && resolvedTheme === "dark";
  const label = oscuro ? "Cambiar a modo claro" : "Cambiar a modo oscuro";

  return (
    <button
      type="button"
      onClick={() => setTheme(oscuro ? "light" : "dark")}
      aria-label={label}
      title={label}
      className={cn("relative cursor-pointer focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-focus-ring", className)}
    >
      {oscuro ? <Sun size={20} aria-hidden="true" /> : <Moon size={20} aria-hidden="true" />}
    </button>
  );
}
