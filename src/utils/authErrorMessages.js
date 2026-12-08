/**
 * Traduce errores técnicos (Axios, Fetch, NextAuth, JSON, red o HTTP sin detalle)
 * a mensajes claros y consistentes en español rioplatense para el usuario final.
 */

const TECHNICAL_PATTERNS = [
  {
    pattern: /^(credentialssignin)$/i,
    message: 'Correo electrónico o contraseña incorrectos.',
  },
  {
    pattern: /^(accessdenied)$/i,
    message: 'No se autorizó el acceso a tu cuenta.',
  },
  {
    pattern: /^(configuration)$/i,
    message: 'Hay un inconveniente temporal en el servicio de acceso. Intentá nuevamente más tarde.',
  },
  {
    pattern: /(network error|failed to fetch|fetch failed|err_network|econnrefused|enotfound|load failed)/i,
    message: 'No pudimos conectarnos con el servidor. Revisá tu conexión e intentá nuevamente.',
  },
  {
    pattern: /(timeout|econnaborted|etimedout)/i,
    message: 'La solicitud tardó demasiado en responder. Intentá nuevamente.',
  },
  {
    pattern: /(unexpected token|is not valid json|unexpected end of json|json\.parse)/i,
    message: 'El servidor devolvió una respuesta inesperada. Intentá nuevamente en unos instantes.',
  },
];

function getMessageByStatus(status) {
  if (status === 429) {
    return 'Realizaste demasiados intentos. Esperá unos minutos antes de volver a intentar.';
  }
  if (status === 502 || status === 503 || status === 504) {
    return 'El servicio no está disponible en este momento. Intentá nuevamente en unos instantes.';
  }
  if (status >= 500) {
    return 'Ocurrió un error interno en el servidor. Intentá nuevamente más tarde.';
  }
  return null;
}

export function getFriendlyAuthErrorMessage(
  errorOrMessage,
  fallback = 'Ocurrió un error inesperado. Intentá nuevamente.'
) {
  const status = typeof errorOrMessage === 'object' ? errorOrMessage?.response?.status : null;

  // 1. Priorizar mensaje explícito devuelto por nuestra API
  const apiMessage =
    typeof errorOrMessage === 'object'
      ? errorOrMessage?.response?.data?.error || errorOrMessage?.response?.data?.mensaje
      : null;

  const rawText =
    typeof errorOrMessage === 'string'
      ? errorOrMessage.trim()
      : String(apiMessage || errorOrMessage?.message || '').trim();

  if (rawText) {
    for (const { pattern, message } of TECHNICAL_PATTERNS) {
      if (pattern.test(rawText)) {
        return message;
      }
    }

    if (/^request failed with status code \d+/i.test(rawText)) {
      return getMessageByStatus(status) || fallback;
    }

    return rawText;
  }

  return getMessageByStatus(status) || fallback;
}

