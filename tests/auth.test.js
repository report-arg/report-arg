import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import {
  loginSchema,
  citizenRegisterSchema,
  institutionRegisterSchema,
  resetPasswordRequestSchema,
  resetPasswordConfirmSchema,
} from '@/utils/schemas';
import { getHomeByRole } from '@/utils/authRedirect';
import { getFriendlyAuthErrorMessage } from '@/utils/authErrorMessages';
import VerifyEmail from '@/components/auth/VerifyEmail';
import ResetPassword from '@/components/auth/ResetPassword';
import Login from '@/components/auth/Login';
import { authService } from '@/services/authService';
import { signIn } from 'next-auth/react';

const mockPush = jest.fn();
const mockReplace = jest.fn();
const mockRefresh = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
    replace: mockReplace,
    refresh: mockRefresh,
  }),
}));

jest.mock('next-auth/react', () => ({
  signIn: jest.fn(),
  getSession: jest.fn(),
}));

jest.mock('sonner', () => ({
  toast: {
    success: jest.fn(),
    error: jest.fn(),
    info: jest.fn(),
  },
}));

jest.mock('@/services/authService', () => ({
  authService: {
    verifyEmail: jest.fn(),
    resendVerificationCode: jest.fn(),
    requestPasswordReset: jest.fn(),
    resetPassword: jest.fn(),
  },
}));

describe('Auth — Schemas Zod, Redirects y Componentes (Sprint 1)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('1. getHomeByRole', () => {
    test('resuelve la ruta principal para cada rol', () => {
      expect(getHomeByRole('admin')).toBe('/admin');
      expect(getHomeByRole('institucion')).toBe('/institucion');
      expect(getHomeByRole('ciudadano')).toBe('/ciudadano');
      expect(getHomeByRole(undefined)).toBe('/ciudadano');
    });
  });

  describe('2. Schemas de validación (schemas.js)', () => {
    test('loginSchema valida credenciales correctas y rechaza email inválido', () => {
      expect(
        loginSchema.safeParse({ email: 'ana@test.com', password: 'Password1' }).success
      ).toBe(true);
      expect(
        loginSchema.safeParse({ email: 'correo-invalido', password: 'Password1' }).success
      ).toBe(false);
      expect(
        loginSchema.safeParse({ email: 'ana@test.com', password: '' }).success
      ).toBe(false);
    });

    test('citizenRegisterSchema exige contraseña fuerte, coincidencia y términos', () => {
      const validPayload = {
        nombre: 'Ana',
        apellido: 'García',
        email: 'ana@test.com',
        password: 'Password1',
        confirmPassword: 'Password1',
        provincia: 'Buenos Aires',
        ciudad: 'La Plata',
        zona: '',
        acceptTerms: true,
      };
      expect(citizenRegisterSchema.safeParse(validPayload).success).toBe(true);

      expect(
        citizenRegisterSchema.safeParse({ ...validPayload, password: 'weak', confirmPassword: 'weak' }).success
      ).toBe(false);

      expect(
        citizenRegisterSchema.safeParse({ ...validPayload, confirmPassword: 'OtraPassword1' }).success
      ).toBe(false);

      expect(
        citizenRegisterSchema.safeParse({ ...validPayload, acceptTerms: false }).success
      ).toBe(false);
    });

    test('institutionRegisterSchema valida dígito verificador de CUIT (módulo 11)', () => {
      const validInstitution = {
        contactName: 'Juan Pérez',
        email: 'contacto@municipio.gob.ar',
        password: 'Password1',
        confirmPassword: 'Password1',
        institutionName: 'Municipalidad de Prueba',
        cuit: '30-50000845-4',
        institutionType: 'Municipalidad',
        phone: '343 555 1234',
        provincia: 'Entre Ríos',
        ciudad: 'Paraná',
        zona: '',
        address: 'Av. Alameda 123',
        termsAccepted: true,
      };
      expect(institutionRegisterSchema.safeParse(validInstitution).success).toBe(true);

      // Mismo formato pero dígito verificador inválido
      expect(
        institutionRegisterSchema.safeParse({ ...validInstitution, cuit: '30-50000845-9' }).success
      ).toBe(false);
    });

    test('resetPassword schemas validan solicitud y confirmación', () => {
      expect(resetPasswordRequestSchema.safeParse({ email: 'ana@test.com' }).success).toBe(true);
      expect(resetPasswordRequestSchema.safeParse({ email: 'mal' }).success).toBe(false);
      expect(
        resetPasswordConfirmSchema.safeParse({ password: 'Password1', confirmPassword: 'Password1' }).success
      ).toBe(true);
      expect(
        resetPasswordConfirmSchema.safeParse({ password: 'Password1', confirmPassword: 'Password2' }).success
      ).toBe(false);
    });
  });

  describe('3. Componente VerifyEmail', () => {
    test('renderiza el email recibido por prop sin flash y envía código pegado de 6 dígitos', async () => {
      authService.verifyEmail.mockResolvedValueOnce({ message: 'OK' });

      render(<VerifyEmail initialEmail="ana@test.com" initialType="citizen" />);

      expect(screen.getByText('ana@test.com')).toBeInTheDocument();
      expect(screen.queryByLabelText(/Correo electrónico/i)).not.toBeInTheDocument();

      const firstDigit = screen.getByLabelText('Dígito 1 del código de verificación');
      fireEvent.paste(firstDigit, {
        clipboardData: { getData: () => '123456' },
      });

      fireEvent.click(screen.getByRole('button', { name: /Verificar cuenta/i }));

      await waitFor(() => {
        expect(authService.verifyEmail).toHaveBeenCalledWith('ana@test.com', '123456');
      });
    });

    test('sin initialEmail muestra el campo de correo y activa cooldown al reenviar código', async () => {
      authService.resendVerificationCode.mockResolvedValueOnce({ message: 'OK' });

      render(<VerifyEmail />);

      const emailInput = screen.getByLabelText(/Correo electrónico/i);
      fireEvent.change(emailInput, { target: { value: 'vecino@test.com' } });
      fireEvent.click(screen.getByRole('button', { name: /Reenviar código/i }));

      await waitFor(() => {
        expect(authService.resendVerificationCode).toHaveBeenCalledWith('vecino@test.com');
      });

      expect(screen.getByRole('button', { name: /Reenviar en 60s/i })).toBeDisabled();
    });
  });

  describe('4. Componente ResetPassword', () => {
    test('con initialToken muestra el formulario de nueva contraseña directamente en el primer render', () => {
      render(<ResetPassword initialToken="jwt-reset-valido" />);

      expect(screen.getByText(/Elegí una nueva contraseña/i)).toBeInTheDocument();
      expect(screen.queryByText(/Recuperar contraseña/i)).not.toBeInTheDocument();
    });

    test('sin initialToken muestra enlace para verificar correo si el backend responde EMAIL_NO_VERIFICADO', async () => {
      authService.requestPasswordReset.mockRejectedValueOnce({
        response: {
          data: {
            codigo: 'EMAIL_NO_VERIFICADO',
            error: 'Debés verificar tu correo electrónico antes de restablecer tu contraseña.',
          },
        },
      });

      render(<ResetPassword />);

      fireEvent.change(screen.getByLabelText(/Correo electrónico/i), {
        target: { value: 'pendiente@test.com' },
      });
      fireEvent.click(screen.getByRole('button', { name: /Enviar enlace/i }));

      await waitFor(() => {
        expect(screen.getByRole('alert')).toHaveTextContent(/Debés verificar tu correo electrónico/i);
      });

      const verifyLink = screen.getByRole('link', { name: /Verificar mi correo ahora/i });
      expect(verifyLink).toHaveAttribute('href', '/verify?email=pendiente%40test.com');
    });
  });

  describe('5. Componente Login', () => {
    test('redirige a /verify y reenvía código si la cuenta no está verificada', async () => {
      signIn.mockResolvedValueOnce({
        ok: false,
        error: 'Debes verificar tu cuenta antes de iniciar sesión',
      });
      authService.resendVerificationCode.mockResolvedValueOnce({ message: 'OK' });

      render(<Login />);

      fireEvent.change(screen.getByLabelText(/Correo electrónico/i), {
        target: { value: 'sinverificar@test.com' },
      });
      fireEvent.change(screen.getByLabelText(/^Contraseña/i), {
        target: { value: 'Password1' },
      });
      fireEvent.click(screen.getByRole('button', { name: /^Ingresar$/i }));

      await waitFor(() => {
        expect(authService.resendVerificationCode).toHaveBeenCalledWith('sinverificar@test.com');
        expect(mockPush).toHaveBeenCalledWith('/verify?email=sinverificar%40test.com');
      });
    });

    test('muestra alerta accesible ante credenciales incorrectas', async () => {
      signIn.mockResolvedValueOnce({
        ok: false,
        error: 'CredentialsSignin',
      });

      render(<Login />);

      fireEvent.change(screen.getByLabelText(/Correo electrónico/i), {
        target: { value: 'ana@test.com' },
      });
      fireEvent.change(screen.getByLabelText(/^Contraseña/i), {
        target: { value: 'ClaveIncorrecta1' },
      });
      fireEvent.click(screen.getByRole('button', { name: /^Ingresar$/i }));

      await waitFor(() => {
        expect(screen.getByRole('alert')).toHaveTextContent(/Correo electrónico o contraseña incorrectos/i);
      });
    });
  });

  describe('6. Helper getFriendlyAuthErrorMessage', () => {
    test('traduce errores técnicos de red, JSON, NextAuth y HTTP a mensajes claros en español', () => {
      expect(getFriendlyAuthErrorMessage('CredentialsSignin')).toMatch(/incorrectos/i);
      expect(getFriendlyAuthErrorMessage('fetch failed')).toMatch(/conectarnos con el servidor/i);
      expect(getFriendlyAuthErrorMessage({ message: 'Network Error' })).toMatch(/conectarnos con el servidor/i);
      expect(getFriendlyAuthErrorMessage("Unexpected token '<', \"<html>\" is not valid JSON")).toMatch(/respuesta inesperada/i);
      expect(
        getFriendlyAuthErrorMessage({ message: 'Request failed with status code 503', response: { status: 503 } })
      ).toMatch(/no está disponible/i);
      expect(
        getFriendlyAuthErrorMessage({ response: { status: 429, data: {} } })
      ).toMatch(/demasiados intentos/i);
      expect(
        getFriendlyAuthErrorMessage({ response: { status: 400, data: { error: 'El email ya está registrado' } } })
      ).toBe('El email ya está registrado');
    });
  });
});

