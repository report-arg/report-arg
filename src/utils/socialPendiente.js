// Solo servidor: guarda en una cookie cifrada la identidad de Google/Facebook
// mientras la persona completa sus datos. Los tokens nunca llegan al navegador.
import { cookies } from "next/headers";
import { encode, decode } from "next-auth/jwt";

const COOKIE = "reportarg_social_pendiente";
export const COOKIE_INTENCION = "reportarg_social_intent";
const DURACION_SEGUNDOS = 15 * 60;

// Clave distinta a la de la sesión para que esta cookie no sirva como sesión
const getSecret = () => `${process.env.NEXTAUTH_SECRET || "dev-secret"}:social-pendiente`;

export async function leerIntencionSocial() {
  const valor = (await cookies()).get(COOKIE_INTENCION)?.value;
  return valor === "citizen" || valor === "institution" ? valor : null;
}

export async function guardarSocialPendiente(identidad) {
  const valor = await encode({ token: identidad, secret: getSecret(), maxAge: DURACION_SEGUNDOS });
  (await cookies()).set(COOKIE, valor, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: DURACION_SEGUNDOS,
  });
}

export async function leerSocialPendiente() {
  const valor = (await cookies()).get(COOKIE)?.value;
  if (!valor) return null;
  try {
    return await decode({ token: valor, secret: getSecret() });
  } catch {
    return null;
  }
}

export async function borrarSocialPendiente() {
  (await cookies()).delete(COOKIE);
}
