import { z } from 'zod';
import { FEATURE_FLAGS } from './constants';

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const cuitRegex = /^\d{2}-\d{8}-\d{1}$/;
const phoneRegex = /^[0-9+() -]{7,20}$/;
const cuitMultipliers = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2];

const isValidCuit = (value) => {
  if (!value || !cuitRegex.test(value.trim())) return false;
  const digits = value.replace(/\D/g, '');
  if (digits.length !== 11) return false;

  const checkDigit = Number(digits[10]);
  const sum = cuitMultipliers.reduce((acc, mult, i) => acc + Number(digits[i]) * mult, 0);
  let expected = 11 - (sum % 11);
  if (expected === 11) expected = 0;
  if (expected === 10) expected = 9;
  return checkDigit === expected;
};

const strongPasswordSchema = z
  .string()
  .min(1, 'La contraseña es requerida.')
  .min(8, 'La contraseña debe tener al menos 8 caracteres.')
  .regex(/[A-Z]/, 'La contraseña debe contener al menos una mayúscula.')
  .regex(/[0-9]/, 'La contraseña debe contener al menos un número.');

const zonaSchema = FEATURE_FLAGS.SHOW_ZONA_FIELD
  ? z.string().trim().min(1, 'La zona es requerida.')
  : z.string().trim().optional().or(z.literal(''));

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'El correo electrónico es requerido.')
    .email('Ingresá un correo válido.'),
  password: z
    .string()
    .min(1, 'La contraseña es requerida.'),
});

export const resetPasswordRequestSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'El correo electrónico es requerido.')
    .regex(emailRegex, 'Ingresá un correo válido.'),
});

export const resetPasswordConfirmSchema = z
  .object({
    password: strongPasswordSchema,
    confirmPassword: z.string().min(1, 'Confirmá tu contraseña.'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Las contraseñas no coinciden.',
    path: ['confirmPassword'],
  });

const citizenRegisterBase = z
  .object({
    nombre: z.string().trim().min(1, 'El nombre es requerido.').min(2, 'El nombre debe tener al menos 2 caracteres.'),
    apellido: z.string().trim().min(1, 'El apellido es requerido.').min(2, 'El apellido debe tener al menos 2 caracteres.'),
    email: z.string().trim().min(1, 'El correo electrónico es requerido.').regex(emailRegex, 'Ingresá un correo válido.'),
    password: strongPasswordSchema,
    confirmPassword: z.string().min(1, 'Confirmá tu contraseña.'),
    provincia: z.string().trim().min(1, 'La provincia es requerida.'),
    ciudad: z.string().trim().min(1, 'La ciudad es requerida.'),
    zona: zonaSchema,
    acceptTerms: z.any().refine((val) => val === true, {
      message: 'Debés aceptar los términos para continuar.',
    }),
  });

export const citizenRegisterSchema = citizenRegisterBase
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Las contraseñas no coinciden.',
    path: ['confirmPassword'],
  });

// Con Google o Facebook no hay contraseña
export const citizenSocialSchema = citizenRegisterBase.omit({ password: true, confirmPassword: true });

const institutionRegisterBase = z
  .object({
    contactName: z.string().trim().min(1, 'El nombre del responsable es requerido.').min(2, 'El nombre debe tener al menos 2 caracteres.'),
    email: z.string().trim().min(1, 'El correo electrónico institucional es requerido.').regex(emailRegex, 'Ingresá un correo válido.'),
    password: strongPasswordSchema,
    confirmPassword: z.string().min(1, 'Confirmá tu contraseña.'),
    institutionName: z.string().trim().min(1, 'El nombre o razón social es requerido.').min(2, 'El nombre o razón social es requerido.'),
    cuit: z.string().trim().min(1, 'El CUIT es requerido.').refine(isValidCuit, {
      message: 'Ingresá un CUIT válido (ej: 30-50000845-4).',
    }),
    institutionType: z.string().trim().min(1, 'Debés seleccionar un tipo de institución.'),
    phone: z.string().trim().min(1, 'El teléfono de contacto es requerido.').regex(phoneRegex, 'Ingresá un teléfono válido.'),
    provincia: z.string().trim().min(1, 'La provincia es requerida.'),
    ciudad: z.string().trim().min(1, 'La ciudad es requerida.'),
    zona: zonaSchema,
    address: z.string().trim().min(1, 'La dirección es requerida.').min(5, 'La dirección debe ser más detallada.'),
    termsAccepted: z.any().refine((val) => val === true, {
      message: 'Debés aceptar los términos para continuar.',
    }),
  });

export const institutionRegisterSchema = institutionRegisterBase
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Las contraseñas no coinciden.',
    path: ['confirmPassword'],
  });

// Con Google o Facebook no hay contraseña
export const institutionSocialSchema = institutionRegisterBase.omit({ password: true, confirmPassword: true });
