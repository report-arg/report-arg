import { signIn } from "next-auth/react";

const COOKIE_INTENCION = "reportarg_social_intent";

/**
 * Inicia el flujo de Google/Facebook.
 * @param {'google'|'facebook'} provider
 * @param {Object} [options]
 * @param {'citizen'|'institution'} [options.registro] Sin valor, es un inicio de sesión
 * @param {string} [options.callbackUrl]
 */
export function iniciarConProveedor(provider, { registro, callbackUrl } = {}) {
  document.cookie = registro
    ? `${COOKIE_INTENCION}=${registro}; path=/; max-age=600; samesite=lax`
    : `${COOKIE_INTENCION}=; path=/; max-age=0; samesite=lax`;
  return signIn(provider, { callbackUrl });
}
