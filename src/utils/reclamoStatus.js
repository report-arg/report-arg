// Fuente única de los colores de estado de reclamo.
// bg/text/border leen los tokens --estado-* (cambian con el tema);
// solid es el color fijo para marcadores de mapa y gráficos.
const estado = (label, cls, token, solid) => ({
  label,
  cls,
  token,
  bg: `var(--estado-${token}-bg)`,
  text: `var(--estado-${token}-fg)`,
  border: `color-mix(in srgb, var(--estado-${token}-fg) 30%, transparent)`,
  solid,
});

export const ESTADO_LABELS = {
  "Pendiente": estado("Pendiente", "pendiente", "pendiente", "#64748b"),
  "En revisión": estado("En revisión", "en_proceso", "revision", "#6366f1"),
  "En proceso": estado("En proceso", "en_proceso", "proceso", "#d97706"),
  "Resuelto": estado("Resuelto", "resuelto", "resuelto", "#16a34a"),
  "Cancelado": estado("Cancelado", "rechazado", "cancelado", "#dc2626"),
};

export const CLAIM_STATUSES = Object.keys(ESTADO_LABELS);

export const PASOS_PROGRESO = ["Pendiente", "En revisión", "En proceso", "Resuelto"];

export function getEstadoConfig(nombre) {
  return ESTADO_LABELS[nombre] || { ...ESTADO_LABELS.Pendiente, label: nombre || "Pendiente" };
}
