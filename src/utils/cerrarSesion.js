import { signOut } from "next-auth/react";

// Borra el contexto territorial y el perfil institucional guardados en la pestaña.
function limpiarContextoTemporalSesion() {
  if (typeof window === "undefined") return;
  try {
    const keys = [];
    for (let i = 0; i < window.sessionStorage.length; i += 1) {
      const k = window.sessionStorage.key(i);
      if (k && (k.startsWith("reportarg_ciudad_contexto_") || k === "reportarg_inst_perfil")) keys.push(k);
    }
    keys.forEach((k) => window.sessionStorage.removeItem(k));
  } catch {
    // sessionStorage puede no estar disponible (modo privado o permisos)
  }
}

/** Cierra la sesión desde cualquier rol y redirige al destino indicado. */
export async function cerrarSesion(destino = "/login") {
  // Al usarse directo en onClick={cerrarSesion}, React pasa un evento en lugar de string.
  const url = typeof destino === "string" && destino.startsWith("/") && !destino.startsWith("//")
    ? destino
    : "/login";
  limpiarContextoTemporalSesion();
  try {
    await signOut({ redirect: false });
  } finally {
    window.location.href = url;
  }
}
