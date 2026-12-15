/**
 * @jest-environment node
 */
import fs from 'fs';
import path from 'path';
import { middleware } from '@/middleware';
import { getToken } from 'next-auth/jwt';
import { NextResponse } from 'next/server';

jest.mock('next-auth/jwt', () => ({
  getToken: jest.fn(),
}));

jest.mock('next-auth/react', () => ({
  getSession: jest.fn(),
  signOut: jest.fn().mockResolvedValue(undefined),
}));

describe('Seguridad y Manejo de Secretos (ADMIN-01 — Etapa 1)', () => {
  describe('1. Ausencia de secretos inseguros hardcodeados', () => {
    test('middleware.js no contiene cadenas de secretos inseguros ni fallbacks hardcodeados', () => {
      const middlewarePath = path.resolve(__dirname, '../src/middleware.js');
      const content = fs.readFileSync(middlewarePath, 'utf-8');

      expect(content).not.toContain('clave-secreta-desarrollo');
      expect(content).not.toMatch(/secret:\s*["'][^"']+["']/);
    });

    test('nextauth route.js no contiene claves de desarrollo hardcodeadas', () => {
      const routePath = path.resolve(__dirname, '../src/app/api/auth/[...nextauth]/route.js');
      const content = fs.readFileSync(routePath, 'utf-8');

      expect(content).not.toContain('clave-secreta-desarrollo');
      expect(content).not.toMatch(/secret:\s*["'][^"']+["']/);
    });
  });

  describe('2. Comportamiento seguro ante configuración ausente de NEXTAUTH_SECRET', () => {
    const originalEnv = process.env;

    beforeEach(() => {
      jest.clearAllMocks();
      process.env = { ...originalEnv };
    });

    afterAll(() => {
      process.env = originalEnv;
    });

    test('En entorno de producción, si NEXTAUTH_SECRET está ausente, el middleware deniega el acceso con 500', async () => {
      process.env.NODE_ENV = 'production';
      delete process.env.NEXTAUTH_SECRET;

      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      const req = {
        url: 'http://localhost:3000/admin/usuarios',
        nextUrl: { pathname: '/admin/usuarios' },
        headers: new Headers(),
      };

      const res = await middleware(req);

      expect(consoleErrorSpy).toHaveBeenCalledWith(
        expect.stringContaining('[SEGURIDAD CRÍTICA]')
      );
      expect(res.status).toBe(500);

      consoleErrorSpy.mockRestore();
    });

    test('Sin token de sesión, redirige al login con callbackUrl', async () => {
      process.env.NEXTAUTH_SECRET = 'secreto-de-prueba-seguro';
      getToken.mockResolvedValue(null);

      const req = {
        url: 'http://localhost:3000/admin/usuarios',
        nextUrl: { pathname: '/admin/usuarios' },
        headers: new Headers(),
      };

      const res = await middleware(req);

      expect(res.status).toBe(307); // NextResponse.redirect default
      expect(res.headers.get('location')).toContain('/login?callbackUrl=%2Fadmin%2Fusuarios');
    });

    test('Ciudadano intentando acceder a ruta /admin es redirigido a /ciudadano', async () => {
      process.env.NEXTAUTH_SECRET = 'secreto-de-prueba-seguro';
      getToken.mockResolvedValue({ role: 'ciudadano', id: '1' });

      const req = {
        url: 'http://localhost:3000/admin/usuarios',
        nextUrl: { pathname: '/admin/usuarios' },
        headers: new Headers(),
      };

      const res = await middleware(req);

      expect(res.status).toBe(307);
      expect(res.headers.get('location')).toBe('http://localhost:3000/ciudadano');
    });

    test('Institución intentando acceder al feed ciudadano es redirigida a /institucion', async () => {
      process.env.NEXTAUTH_SECRET = 'secreto-de-prueba-seguro';
      getToken.mockResolvedValue({ role: 'institucion', id: '2' });

      const req = {
        url: 'http://localhost:3000/ciudadano',
        nextUrl: { pathname: '/ciudadano' },
        headers: new Headers(),
      };

      const res = await middleware(req);

      expect(res.status).toBe(307);
      expect(res.headers.get('location')).toBe('http://localhost:3000/institucion');
    });

    test('Admin accediendo a ruta /admin es autorizado y continúa (NextResponse.next)', async () => {
      process.env.NEXTAUTH_SECRET = 'secreto-de-prueba-seguro';
      getToken.mockResolvedValue({ role: 'admin', id: '3' });

      const req = {
        url: 'http://localhost:3000/admin/usuarios',
        nextUrl: { pathname: '/admin/usuarios' },
        headers: new Headers(),
      };

      const res = await middleware(req);

      expect(res.status).toBe(200); // NextResponse.next()
    });

    test('Usuario autenticado entrando a /auth o /login es redirigido a su inicio según rol', async () => {
      process.env.NEXTAUTH_SECRET = 'secreto-de-prueba-seguro';
      getToken.mockResolvedValue({ role: 'admin', id: '3' });

      const req = {
        url: 'http://localhost:3000/auth',
        nextUrl: { pathname: '/auth', searchParams: new URLSearchParams() },
        headers: new Headers(),
      };

      const res = await middleware(req);

      expect(res.status).toBe(307);
      expect(res.headers.get('location')).toBe('http://localhost:3000/admin');
    });

    test('En /login con ?error=SessionExpired no redirige aunque exista cookie, evitando bucle infinito', async () => {
      process.env.NEXTAUTH_SECRET = 'secreto-de-prueba-seguro';
      getToken.mockResolvedValue({ role: 'ciudadano', id: '1' });

      const req = {
        url: 'http://localhost:3000/login?error=SessionExpired',
        nextUrl: { pathname: '/login', searchParams: new URLSearchParams('error=SessionExpired') },
        headers: new Headers(),
      };

      const res = await middleware(req);

      expect(res.status).toBe(200);
    });

    test('Si el token tiene RefreshAccessTokenError, middleware expulsa de ruta protegida con SessionExpired', async () => {
      process.env.NEXTAUTH_SECRET = 'secreto-valido-test';
      getToken.mockResolvedValueOnce({ role: 'ciudadano', error: 'RefreshAccessTokenError' });

      const req = {
        url: 'http://localhost:3000/ciudadano',
        nextUrl: { pathname: '/ciudadano', searchParams: new URLSearchParams() },
        headers: new Headers(),
      };

      const res = await middleware(req);
      expect(res.status).toBe(307);
      expect(res.headers.get('location')).toContain('/login?error=SessionExpired&callbackUrl=%2Fciudadano');
    });

    test('Si el token tiene RefreshAccessTokenError, middleware permite entrar a /login y /auth sin bucle', async () => {
      process.env.NEXTAUTH_SECRET = 'secreto-valido-test';
      getToken.mockResolvedValueOnce({ role: 'ciudadano', error: 'RefreshAccessTokenError' });

      const req = {
        url: 'http://localhost:3000/auth',
        nextUrl: { pathname: '/auth', searchParams: new URLSearchParams() },
        headers: new Headers(),
      };

      const res = await middleware(req);
      expect(res.status).toBe(200);
    });
  });

  describe('3. Coherencia ante revocación o expiración en cliente (apiClient)', () => {
    let originalWindow;
    let apiClient;

    beforeAll(() => {
      apiClient = require('@/services/apiClient').default;
    });

    beforeEach(() => {
      originalWindow = global.window;
    });

    afterEach(() => {
      global.window = originalWindow;
    });

    test('401 redirige a /login con SessionExpired si está en una ruta protegida', async () => {
      global.window = {
        location: {
          pathname: '/admin/usuarios',
          href: '',
        },
      };

      const error = {
        response: { status: 401, data: {} },
      };

      const { signOut } = require('next-auth/react');
      signOut.mockClear();

      const rejectionHandler = apiClient.interceptors.response.handlers[0].rejected;
      await expect(rejectionHandler(error)).rejects.toEqual(error);

      expect(signOut).toHaveBeenCalledWith({ redirect: false });
      expect(global.window.location.href).toContain('/login?error=SessionExpired');
    });

    test('403 con ROL_NO_AUTORIZADO mientras navega /admin redirige a /ciudadano', async () => {
      global.window = {
        location: {
          pathname: '/admin/solicitudes',
          href: '',
        },
      };

      const error = {
        response: {
          status: 403,
          data: {
            codigo: 'ROL_NO_AUTORIZADO',
            rolActual: 'ciudadano',
          },
        },
      };

      const rejectionHandler = apiClient.interceptors.response.handlers[0].rejected;
      await expect(rejectionHandler(error)).rejects.toEqual(error);

      expect(global.window.location.href).toBe('/ciudadano?motivo=rol_actualizado');
    });

    test('403 con ROL_NO_AUTORIZADO mientras navega /institucion redirige a /ciudadano', async () => {
      global.window = {
        location: {
          pathname: '/institucion/reclamos',
          href: '',
        },
      };

      const error = {
        response: {
          status: 403,
          data: {
            codigo: 'ROL_NO_AUTORIZADO',
            rolActual: 'ciudadano',
          },
        },
      };

      const rejectionHandler = apiClient.interceptors.response.handlers[0].rejected;
      await expect(rejectionHandler(error)).rejects.toEqual(error);

      expect(global.window.location.href).toBe('/ciudadano?motivo=rol_actualizado');
    });

    test('403 estándar sin ROL_NO_AUTORIZADO no altera la ubicación del usuario', async () => {
      global.window = {
        location: {
          pathname: '/ciudadano/reclamos/10',
          href: '',
        },
      };

      const error = {
        response: {
          status: 403,
          data: {
            error: 'No tenés permisos para ver este reclamo privado',
          },
        },
      };

      const rejectionHandler = apiClient.interceptors.response.handlers[0].rejected;
      await expect(rejectionHandler(error)).rejects.toEqual(error);

      expect(global.window.location.href).toBe('');
    });
  });

  describe('4. Cierre de sesión seguro (cerrarSesion)', () => {
    const { cerrarSesion } = require('@/utils/cerrarSesion');
    const { signOut } = require('next-auth/react');

    test('ignora eventos de React recibidos como primer argumento y redirige a /login', async () => {
      global.window = {
        location: { href: '/admin' },
        sessionStorage: {
          length: 1,
          key: () => 'reportarg_ciudad_contexto_1',
          removeItem: jest.fn(),
        },
      };

      await cerrarSesion({ type: 'click', preventDefault: jest.fn() });

      expect(signOut).toHaveBeenCalledWith({ redirect: false });
      expect(global.window.location.href).toBe('/login');
      expect(global.window.sessionStorage.removeItem).toHaveBeenCalledWith('reportarg_ciudad_contexto_1');
    });

    test('respeta rutas internas válidas y bloquea redirecciones externas', async () => {
      global.window = { location: { href: '/presentacion' } };
      await cerrarSesion('/');
      expect(global.window.location.href).toBe('/');

      await cerrarSesion('//evil.example.com');
      expect(global.window.location.href).toBe('/login');
    });
  });
});
