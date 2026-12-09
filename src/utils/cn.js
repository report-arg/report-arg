import { clsx } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// tailwind-merge necesita conocer las utilidades propias de tokens.css para no
// confundir, por ejemplo, el tamaño text-caption con un color text-*.
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [{ text: ["display", "kpi", "title", "heading", "heading-sm", "body", "body-sm", "label", "caption", "micro"] }],
      shadow: [{ shadow: ["card", "raised", "floating"] }],
      z: [{ z: ["sticky", "sidebar", "dropdown", "overlay", "modal", "toast"] }],
      rounded: [{ rounded: ["control", "card", "panel"] }],
    },
  },
});

/** Combina clases condicionales y resuelve conflictos de Tailwind (la última gana). */
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export default cn;
