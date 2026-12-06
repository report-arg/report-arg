'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { MailCheck, Mail, AlertCircle, RotateCw } from 'lucide-react';
import AuthSplitLayout from '@/components/auth/AuthSplitLayout';
import StepIndicator from '@/components/ui/StepIndicator';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { authService } from '@/services/authService';

const RESEND_COOLDOWN_SECONDS = 60;

export default function VerifyEmail({
  initialEmail = '',
  initialType = '',
  initialCiudadActiva = '1',
  initialCiudad = '',
  initialProvincia = '',
}) {
  const [code, setCode] = useState(['', '', '', '', '', '']);
  const [email, setEmail] = useState(initialEmail);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const inputsRef = useRef([]);
  const redirectTimerRef = useRef(null);
  const router = useRouter();

  const hasEmailParam = Boolean(initialEmail);
  const type = initialType;
  const ciudadActiva = initialCiudadActiva;
  const ciudadDeclarada = initialCiudad;
  const provinciaDeclarada = initialProvincia;

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) clearTimeout(redirectTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = setTimeout(() => setCooldown((prev) => prev - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const handleChange = (event, index) => {
    const digit = event.target.value.replace(/\D/g, '').slice(-1);
    const nextCode = [...code];
    nextCode[index] = digit;
    setCode(nextCode);
    if (error) setError('');

    if (digit && index < 5) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (event, index) => {
    if (event.key === 'Backspace' && !code[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    } else if (event.key === 'ArrowLeft' && index > 0) {
      inputsRef.current[index - 1]?.focus();
    } else if (event.key === 'ArrowRight' && index < 5) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handlePaste = (event) => {
    event.preventDefault();
    const pasted = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;

    const nextCode = ['', '', '', '', '', ''];
    for (let i = 0; i < pasted.length; i += 1) {
      nextCode[i] = pasted[i];
    }
    setCode(nextCode);
    if (error) setError('');

    const focusIndex = Math.min(pasted.length, 5);
    inputsRef.current[focusIndex]?.focus();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting || isRedirecting) return;
    setError('');

    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setError('Ingresá tu correo electrónico para verificar la cuenta.');
      return;
    }

    const finalCode = code.join('');
    if (finalCode.length < 6) {
      setError('Ingresá los 6 dígitos completos del código.');
      return;
    }

    setIsSubmitting(true);

    try {
      await authService.verifyEmail(cleanEmail, finalCode);

      setIsRedirecting(true);

      if (ciudadActiva === '0') {
        const destinoParams = new URLSearchParams();
        if (ciudadDeclarada) destinoParams.set('ciudad', ciudadDeclarada);
        if (provinciaDeclarada) destinoParams.set('provincia', provinciaDeclarada);
        const rutaActivacion = destinoParams.toString()
          ? `/solicitud-activacion?${destinoParams.toString()}`
          : '/solicitud-activacion';

        toast.success(
          '¡Cuenta verificada! Iniciá sesión para consultar el estado de tu ciudad y solicitar su activación.'
        );
        redirectTimerRef.current = setTimeout(() => {
          router.push(`/login?callbackUrl=${encodeURIComponent(rutaActivacion)}`);
        }, 1400);
        return;
      }

      toast.success('¡Cuenta verificada! Ya podés iniciar sesión.');
      redirectTimerRef.current = setTimeout(() => {
        router.push('/login');
      }, 1500);
    } catch (submitError) {
      setError(
        submitError.response?.data?.error ||
          submitError.response?.data?.mensaje ||
          submitError.message ||
          'El código ingresado no es válido.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResend = async () => {
    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setError('Ingresá tu correo electrónico para reenviar el código.');
      return;
    }
    if (isResending || cooldown > 0) return;

    setError('');
    setIsResending(true);

    try {
      await authService.resendVerificationCode(cleanEmail);
      toast.success('Te reenviamos un nuevo código de verificación.');
      setCooldown(RESEND_COOLDOWN_SECONDS);
    } catch (resendError) {
      setError(
        resendError.response?.data?.error ||
          resendError.response?.data?.mensaje ||
          resendError.message ||
          'No se pudo reenviar el código.'
      );
    } finally {
      setIsResending(false);
    }
  };

  const esInstitucion = type === 'institution';

  return (
    <AuthSplitLayout
      title={
        esInstitucion ? (
          <>
            Confirmá tu
            <br />
            correo institucional
          </>
        ) : (
          <>
            Un último paso
            <br />
            para activar tu cuenta
          </>
        )
      }
      description={
        esInstitucion
          ? 'Validá tu dirección de correo para enviar tu solicitud institucional a verificación administrativa.'
          : 'Confirmá tu dirección de correo para empezar a reportar problemas y seguir el estado de tu comunidad.'
      }
      mobileSubtitle="Verificación de cuenta"
      formClassName="login-form"
    >
      <StepIndicator currentStep={3} />

      <div className="text-center mb-6">
        <div className="w-12 h-12 rounded-2xl bg-primary-subtle text-primary border border-official-border flex items-center justify-center mx-auto mb-4">
          <MailCheck size={24} aria-hidden />
        </div>
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-primary">
          Verificá tu correo
        </h2>
        <p className="text-sm text-text-secondary mt-2 leading-relaxed">
          {hasEmailParam ? (
            <>
              Enviamos un código de 6 dígitos a{' '}
              <strong className="text-text-primary break-all">{email}</strong>.
            </>
          ) : (
            'Ingresá tu correo electrónico y el código de 6 dígitos que recibiste.'
          )}
        </p>
        {esInstitucion && (
          <p className="text-xs text-text-muted mt-1.5">
            Completá este paso para continuar con el alta institucional.
          </p>
        )}
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {!hasEmailParam && (
            <Input
              id="verify-email"
              type="email"
              label="Correo electrónico"
              required
              placeholder="ejemplo@correo.com"
              leftIcon={<Mail size={16} />}
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError('');
              }}
              className="h-10"
            />
          )}

          <div
            className="grid grid-cols-6 gap-2 sm:gap-2.5 max-w-[360px] mx-auto pt-2"
            onPaste={handlePaste}
          >
            {code.map((digit, index) => (
              <input
                key={index}
                ref={(el) => {
                  inputsRef.current[index] = el;
                }}
                type="text"
                inputMode="numeric"
                autoComplete={index === 0 ? 'one-time-code' : 'off'}
                aria-label={`Dígito ${index + 1} del código de verificación`}
                maxLength={1}
                value={digit}
                onChange={(event) => handleChange(event, index)}
                onKeyDown={(event) => handleKeyDown(event, index)}
                className={`w-full h-12 sm:h-14 text-center text-xl sm:text-2xl font-bold rounded-xl border-2 bg-surface text-primary transition-all focus:outline-none focus:ring-2 ${
                  error
                    ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                    : 'border-border-subtle hover:border-border-strong focus:border-primary focus:ring-primary/20'
                }`}
              />
            ))}
          </div>

          <div className="min-h-[20px] flex items-center justify-center">
            {error && (
              <p
                role="alert"
                className="text-xs font-medium text-rose-600 flex items-center gap-1.5 text-center"
              >
                <AlertCircle size={14} className="shrink-0" />
                <span>{error}</span>
              </p>
            )}
          </div>

          <Button
            type="submit"
            size="lg"
            fullWidth
            loading={isSubmitting || isRedirecting}
            loadingText={isRedirecting ? 'Redirigiendo...' : 'Verificando...'}
            className="py-3 text-sm"
          >
            Verificar cuenta
          </Button>

          <div className="pt-2 text-center space-y-2 text-xs sm:text-sm text-text-secondary">
            <p className="flex flex-wrap items-center justify-center gap-1.5">
              <span>¿No recibiste el código?</span>
              <button
                type="button"
                onClick={handleResend}
                disabled={isResending || cooldown > 0}
                className="inline-flex items-center gap-1 text-primary hover:text-primary-hover font-semibold hover:underline disabled:opacity-50 disabled:cursor-not-allowed disabled:no-underline cursor-pointer"
              >
                {isResending && <RotateCw size={13} className="animate-spin" aria-hidden />}
                {isResending
                  ? 'Reenviando...'
                  : cooldown > 0
                    ? `Reenviar en ${cooldown}s`
                    : 'Reenviar código'}
              </button>
            </p>
            <p>
              <Link href="/login" className="text-text-muted hover:text-primary font-medium hover:underline">
                Volver a iniciar sesión
              </Link>
            </p>
          </div>
        </form>
    </AuthSplitLayout>
  );
}
