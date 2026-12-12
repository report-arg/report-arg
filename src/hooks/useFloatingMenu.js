"use client";

import { useLayoutEffect, useState } from "react";

const MARGEN = 8;
const ALTO_MAXIMO = 320;
const ALTO_MINIMO_ABAJO = 200;

/**
 * Calcula la posición `fixed` de un menú desplegable anclado a un trigger.
 * Pensado para renderizarlo en un portal (document.body) y evitar el recorte
 * por `overflow` de modales o contenedores con scroll. Se abre hacia arriba
 * si abajo no hay espacio y se mantiene dentro del viewport (desktop y mobile).
 */
export function useFloatingMenu(isOpen, triggerRef, { minWidth = 0 } = {}) {
  const [style, setStyle] = useState(null);

  useLayoutEffect(() => {
    if (!isOpen) return undefined;

    const actualizar = () => {
      const trigger = triggerRef.current;
      if (!trigger) return;
      const rect = trigger.getBoundingClientRect();
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const abajo = vh - rect.bottom - MARGEN;
      const arriba = rect.top - MARGEN;
      const abrirArriba = abajo < ALTO_MINIMO_ABAJO && arriba > abajo;
      const width = Math.min(Math.max(rect.width, minWidth), vw - MARGEN * 2);
      const left = Math.max(MARGEN, Math.min(rect.left, vw - width - MARGEN));

      setStyle({
        position: "fixed",
        left,
        width,
        zIndex: 1200, // por encima de Modal (z-[1100])
        maxHeight: Math.max(120, Math.min(abrirArriba ? arriba : abajo, ALTO_MAXIMO)),
        ...(abrirArriba ? { bottom: vh - rect.top + 6 } : { top: rect.bottom + 6 }),
      });
    };

    actualizar();
    window.addEventListener("resize", actualizar);
    window.addEventListener("scroll", actualizar, true);
    return () => {
      window.removeEventListener("resize", actualizar);
      window.removeEventListener("scroll", actualizar, true);
    };
  }, [isOpen, triggerRef, minWidth]);

  return style;
}
