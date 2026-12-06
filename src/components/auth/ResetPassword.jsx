'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import {
  Mail,
  KeyRound,
  CheckCircle2,
  MailCheck,
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  RotateCw,
} from 'lucide-react';
import AuthSplitLayout from '@/components/auth/AuthSplitLayout';
import AuthPasswordFields from '@/components/auth/AuthPasswordFields';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import {
  resetPasswordRequestSchema,
  resetPasswordConfirmSchema,
} from '@/utils/schemas';
import { authService } from '@/services/authService';

const RESEND_COOLDOWN_SECONDS = 60;

export default function ResetPassword() {
  const [token, setToken] = useState('');
  const [sentEmail, setSentEmail] = useState('');
  const [changed, setChanged] = useState(false);
  const [serverError, setServerError] = useState('');
  const [unverifiedEmail, setUnverifiedEmail] = useState('');
  const [cooldown, setCooldown] = useState(0);
  const [isResending, setIsResending] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setToken(params.get('token') || '');
  }, []);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = setTimeout(() => setCooldown((prev) => prev - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const requestForm = useForm({
    resolver: zodResolver(resetPasswordRequestSchema),
    mode: 'onTouched',
    defaultValues: { email: '' },
  });

  const confirmForm = useForm({
    resolver: zodResolver(resetPasswordConfirmSchema),
    mode: 'onTouched',
    defaultValues: { password: '', confirmPassword: '' },
  });

  const onRequestSubmit = async ({ email }) => {
    setServerError('');
    setUnverifiedEmail('');
    const cleanEmail = email.trim();

    try {
      await authService.requestPasswordReset(cleanEmail);
      setSentEmail(cleanEmail);
      setCooldown(RESEND_COOLDOWN_SECONDS);
    } catch (err) {
      const code = err.response?.data?.codigo;
      const msg =
        err.response?.data?.error ||
        err.response?.data?.mensaje ||
        err.message ||
        'Ocurrió un error al enviar el enlace.';
      setServerError(msg);
      if (code === 'EMAIL_NO_VERIFICADO') {
        setUnverifiedEmail(cleanEmail);
      }
    }
  };

  const handleResendLink = async () => {
    if (!sentEmail || isResending || cooldown > 0) return;
    setIsResending(true);
    try {
      await authService.requestPasswordReset(sentEmail);
      toast.success('Te reenviamos el enlace de recuperación.');
      setCooldown(RESEND_COOLDOWN_SECONDS);
    } catch (err) {
      toast.error(err.response?.data?.error || 'No se pudo reenviar el enlace.');
    } finally {
      setIsResending(false);
    }
  };

  const onConfirmSubmit = async ({ password }) => {
    setServerError('');
    try {
      await authService.resetPassword(token, password);
      setChanged(true);
    } catch (err) {
      setServerError(
        err.response?.data?.error ||
          err.response?.data?.mensaje ||
          err.message ||
          'No se pudo restablecer la contraseña.'
      );
    }
  };

  return (
    <AuthSplitLayout
      title={
        token ? (
          <>
            Protegé el acceso
            <br />
            a tu cuenta
          </>
        ) : (
          <>
            Recuperá el acceso
            <br />
            a tu comunidad
          </>
        )
      }
      description="Restablecé tu contraseña de forma segura para continuar participando y siguiendo tus reportes en ReportARG."
      mobileSubtitle="Recuperación de contraseña"
      formClassName="login-form"
    >
      {/* Estado 1: Contraseña actualizada */}
      {token && changed ? (
        <div className="text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center mx-auto">
            <CheckCircle2 size={28} aria-hidden />
          </div>
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-text-primary">
              Contraseña actualizada
            </h2>
            <p className="text-sm text-text-secondary mt-2 leading-relaxed">
              Tu contraseña se guardó correctamente. Ya podés iniciar sesión con tu nueva clave.
            </p>
          </div>
          <div className="pt-2">
            <Button href="/login" size="lg" fullWidth rightIcon={<ArrowRight size={17} aria-hidden />} className="py-3 text-sm">
              Ir a iniciar sesión
            </Button>
          </div>
        </div>
      ) : token ? (
        /* Estado 2: Definir nueva contraseña */
        <div>
          <div className="mb-6">
            <div className="w-11 h-11 rounded-2xl bg-primary-subtle text-primary border border-official-border flex items-center justify-center mb-4">
              <KeyRound size={22} aria-hidden />
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-primary">
              Elegí una nueva contraseña
            </h2>
            <p className="text-sm text-text-secondary mt-1.5 leading-relaxed">
              Ingresá y confirmá tu nueva contraseña para recuperar el acceso.
            </p>
          </div>

          <form onSubmit={confirmForm.handleSubmit(onConfirmSubmit)} noValidate className="space-y-2">
            <AuthPasswordFields
              register={confirmForm.register}
              errors={confirmForm.formState.errors}
              columns={1}
              passwordLabel="Nueva contraseña"
            />

            {serverError && (
              <div
                role="alert"
                className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium flex items-start gap-2"
              >
                <AlertCircle size={15} className="shrink-0 mt-0.5" />
                <span>{serverError}</span>
              </div>
            )}

            <Button
              type="submit"
              size="lg"
              fullWidth
              loading={confirmForm.formState.isSubmitting}
              loadingText="Guardando..."
              className="py-3 text-sm mt-2"
            >
              Guardar nueva contraseña
            </Button>

            <div className="pt-3 text-center">
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-text-muted hover:text-primary font-medium hover:underline"
              >
                <ArrowLeft size={14} aria-hidden />
                <span>Volver al inicio de sesión</span>
              </Link>
            </div>
          </form>
        </div>
      ) : sentEmail ? (
        /* Estado 3: Enlace enviado */
        <div className="text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center mx-auto">
            <MailCheck size={28} aria-hidden />
          </div>
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-text-primary">
              Enlace enviado
            </h2>
            <p className="text-sm text-text-secondary mt-2 leading-relaxed">
              Te enviamos las instrucciones para restablecer tu acceso a{' '}
              <strong className="text-text-primary break-all">{sentEmail}</strong>. Revisá también tu carpeta de spam.
            </p>
          </div>

          <div className="pt-2 space-y-2.5">
            <Button
              type="button"
              variant="primary"
              size="lg"
              fullWidth
              disabled={isResending || cooldown > 0}
              onClick={handleResendLink}
              leftIcon={isResending ? <RotateCw size={15} className="animate-spin" /> : null}
              className="py-3 text-sm"
            >
              {isResending
                ? 'Reenviando...'
                : cooldown > 0
                  ? `Reenviar enlace en ${cooldown}s`
                  : 'Reenviar enlace'}
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="md"
              fullWidth
              onClick={() => {
                setSentEmail('');
                setCooldown(0);
              }}
            >
              Usar otro correo electrónico
            </Button>

            <div className="pt-1">
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-text-muted hover:text-primary font-medium hover:underline"
              >
                <ArrowLeft size={14} aria-hidden />
                <span>Volver al inicio de sesión</span>
              </Link>
            </div>
          </div>
        </div>
      ) : (
        /* Estado 4: Solicitar recuperación */
        <div>
          <div className="mb-6">
            <div className="w-11 h-11 rounded-2xl bg-primary-subtle text-primary border border-official-border flex items-center justify-center mb-4">
              <KeyRound size={22} aria-hidden />
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-primary">
              Recuperar contraseña
            </h2>
            <p className="text-sm text-text-secondary mt-1.5 leading-relaxed">
              Ingresá tu correo electrónico y te enviaremos un enlace para restablecer tu contraseña.
            </p>
          </div>

          <form onSubmit={requestForm.handleSubmit(onRequestSubmit)} noValidate className="space-y-2">
            <Input
              id="email"
              type="email"
              label="Correo electrónico"
              required
              placeholder="ejemplo@correo.com"
              leftIcon={<Mail size={16} />}
              error={requestForm.formState.errors.email?.message}
              reserveErrorSpace
              className="h-10"
              {...requestForm.register('email')}
            />

            {serverError && (
              <div
                role="alert"
                className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium space-y-2"
              >
                <div className="flex items-start gap-2">
                  <AlertCircle size={15} className="shrink-0 mt-0.5" />
                  <span>{serverError}</span>
                </div>
                {unverifiedEmail && (
                  <Link
                    href={`/verify?email=${encodeURIComponent(unverifiedEmail)}`}
                    className="inline-flex items-center gap-1 text-primary hover:text-primary-hover font-semibold underline underline-offset-2 pl-5"
                  >
                    <span>Verificar mi correo ahora</span>
                    <ArrowRight size={13} aria-hidden />
                  </Link>
                )}
              </div>
            )}

            <Button
              type="submit"
              size="lg"
              fullWidth
              loading={requestForm.formState.isSubmitting}
              loadingText="Enviando..."
              className="py-3 text-sm mt-2"
            >
              Enviar enlace
            </Button>

            <div className="pt-3 text-center">
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-text-muted hover:text-primary font-medium hover:underline"
              >
                <ArrowLeft size={14} aria-hidden />
                <span>Volver al inicio de sesión</span>
              </Link>
            </div>
          </form>
        </div>
      )}
    </AuthSplitLayout>
  );
}
