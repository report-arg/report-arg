import axios from 'axios';
import { getSession, signOut } from 'next-auth/react';

const apiClient = axios.create({
  baseURL: `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'}/api`,
  timeout: 20000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Cache en memoria para evitar llamadas redundantes a /api/auth/session por cada petición
let cachedSession = null;
let lastSessionFetch = 0;
let pendingSessionPromise = null;
let isHandlingUnauthorized = false;
const SESSION_CACHE_TTL = 10000; // 10 segundos de vigencia en cliente

export function clearSessionCache() {
  cachedSession = null;
  lastSessionFetch = 0;
  pendingSessionPromise = null;
}

async function getAuthSession() {
  const now = Date.now();
  if (cachedSession && now - lastSessionFetch < SESSION_CACHE_TTL) {
    return cachedSession;
  }

  // Si ya hay una petición en curso a /api/auth/session, compartirla para evitar ráfagas simultáneas
  if (pendingSessionPromise) {
    return pendingSessionPromise;
  }

  pendingSessionPromise = getSession()
    .then((session) => {
      cachedSession = session;
      lastSessionFetch = Date.now();
      return session;
    })
    .catch((err) => {
      console.error('Error al resolver la sesión en apiClient:', err);
      return null;
    })
    .finally(() => {
      pendingSessionPromise = null;
    });

  return pendingSessionPromise;
}

apiClient.interceptors.request.use(
  async (config) => {
    // Inyectar el token de sesión de NextAuth si está disponible (lado del cliente)
    if (typeof window !== 'undefined') {
      const session = await getAuthSession();
      if (session?.error === 'RefreshAccessTokenError') {
        clearSessionCache();
      } else if (session?.accessToken) {
        config.headers.Authorization = `Bearer ${session.accessToken}`;
      }
    } else {
      console.warn('apiClient.js se está usando en el lado del servidor (SSR). getSession() no inyectará el token.');
    }
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error.response?.status;
    const errorCode = error.response?.data?.codigo;

    // 1. Sesión expirada, token inválido o usuario inhabilitado (401)
    if (status === 401) {
      clearSessionCache();
      if (typeof window !== 'undefined') {
        const currentPath = window.location.pathname;
        const isAuthRoute = currentPath.startsWith('/login') ||
                            currentPath.startsWith('/register') ||
                            currentPath.startsWith('/auth') ||
                            currentPath.startsWith('/verify') ||
                            currentPath.startsWith('/reset-password');
        if (!isAuthRoute && !isHandlingUnauthorized) {
          isHandlingUnauthorized = true;
          try {
            if (typeof signOut === 'function') {
              await Promise.race([
                signOut({ redirect: false }),
                new Promise((resolve) => setTimeout(resolve, 600)),
              ]);
            }
          } catch {
            // Si signOut falla por red, igual forzamos la redirección a /login
          } finally {
            window.location.href = `/login?error=SessionExpired&callbackUrl=${encodeURIComponent(currentPath)}`;
            isHandlingUnauthorized = false;
          }
        }
      }
    }

    // 2. Rol revocado o no coincidente con la BD (403 con ROL_NO_AUTORIZADO)
    if (status === 403 && errorCode === 'ROL_NO_AUTORIZADO') {
      clearSessionCache();
      if (typeof window !== 'undefined') {
        const currentPath = window.location.pathname;
        const rolActual = error.response?.data?.rolActual || 'ciudadano';
        const targetPath =
          rolActual === 'admin'
            ? '/admin'
            : rolActual === 'institucion'
              ? '/institucion'
              : '/ciudadano';

        // Si el usuario navegaba el panel de administración pero perdió su rol administrativo
        if (currentPath.startsWith('/admin') && rolActual !== 'admin') {
          console.warn(`[SEGURIDAD] Permisos administrativos revocados por la base de datos. Redirigiendo a ${targetPath}`);
          window.location.href = `${targetPath}?motivo=rol_actualizado`;
        } else if (currentPath.startsWith('/institucion') && rolActual !== 'institucion') {
          console.warn(`[SEGURIDAD] Rol institucional no autorizado por la base de datos. Redirigiendo a ${targetPath}`);
          window.location.href = `${targetPath}?motivo=rol_actualizado`;
        } else if (currentPath.startsWith('/ciudadano') && rolActual === 'institucion') {
          window.location.href = `${targetPath}?motivo=rol_actualizado`;
        }
      }
    }

    // 3. Institución no verificada o inhabilitada (403 con INSTITUCION_NO_VERIFICADA)
    if (status === 403 && errorCode === 'INSTITUCION_NO_VERIFICADA') {
      clearSessionCache();
    }

    return Promise.reject(error);
  }
);

export default apiClient;
