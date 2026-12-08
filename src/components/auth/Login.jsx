'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { signIn } from 'next-auth/react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Mail, Lock, Eye, EyeOff, Clock } from 'lucide-react';
import AuthSplitLayout from '@/components/auth/AuthSplitLayout';
import AuthErrorAlert from '@/components/auth/AuthErrorAlert';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { loginSchema } from '@/utils/schemas';
import { authService } from '@/services/authService';
import { clearSessionCache } from '@/services/apiClient';
import { getHomeByRole } from '@/utils/authRedirect';
import { getFriendlyAuthErrorMessage } from '@/utils/authErrorMessages';

function resolvePostLoginUrl(role, rawCallbackUrl) {
  const fallback = getHomeByRole(role);
  if (!rawCallbackUrl || !rawCallbackUrl.startsWith('/') || rawCallbackUrl.startsWith('//')) {
    return fallback;
  }
  if (rawCallbackUrl.startsWith('/profile') || rawCallbackUrl.startsWith('/solicitud-activacion')) {
    return rawCallbackUrl;
  }
  if (role === 'admin' && (rawCallbackUrl.startsWith('/admin') || rawCallbackUrl.startsWith('/ciudadano'))) {
    return rawCallbackUrl;
  }
  if (role === 'institucion' && rawCallbackUrl.startsWith('/institucion')) {
    return rawCallbackUrl;
  }
  if (role === 'ciudadano' && rawCallbackUrl.startsWith('/ciudadano')) {
    return rawCallbackUrl;
  }
  return fallback;
}

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [socialLoading, setSocialLoading] = useState(null);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [sessionNotice, setSessionNotice] = useState('');
  const [callbackUrl, setCallbackUrl] = useState('');
  const redirectTimerRef = useRef(null);
  const router = useRouter();

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    mode: 'onTouched',
    defaultValues: {
      email: '',
      password: '',
    },
  });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const cb = params.get('callbackUrl') || '';
    const err = params.get('error') || '';
    setCallbackUrl(cb);

    if (err === 'SessionExpired') {
      clearSessionCache();
      setSessionNotice('Tu sesión expiró o fue cerrada. Volvé a iniciar sesión para continuar.');
    } else if (err) {
      setServerError('No se pudo completar el inicio de sesión. Intentá nuevamente.');
    }
  }, []);

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) clearTimeout(redirectTimerRef.current);
    };
  }, []);

  const onSubmit = async (data) => {
    if (isRedirecting) return;
    setServerError('');
    setSessionNotice('');

    try {
      const result = await signIn('credentials', {
        email: data.email,
        password: data.password,
        redirect: false,
      });

      if (!result || result.error || !result.ok) {
        if (
          typeof result?.error === 'string' &&
          (result.error.toLowerCase().includes('verificar tu cuenta') ||
            result.error.includes('EMAIL_NO_VERIFICADO'))
        ) {
          toast.info('Tu correo aún no está verificado. Te reenviamos un código de verificación.');
          try {
            await authService.resendVerificationCode(data.email);
          } catch {
            // Si ya había un código activo, igual redirigir a /verify
          }
          setIsRedirecting(true);
          router.push(`/verify?email=${encodeURIComponent(data.email)}`);
          return;
        }

        const message = getFriendlyAuthErrorMessage(
          result?.error,
          'Correo electrónico o contraseña incorrectos.'
        );
        setValue('password', '', { shouldValidate: false });
        setServerError(message);
        toast.error(message);
        return;
      }

      clearSessionCache();
      toast.success('Inicio de sesión exitoso');

      const { getSession } = await import('next-auth/react');
      const session = await getSession();
      const role = session?.user?.role || 'ciudadano';
      const ciudadInactivaAlIngresar =
        (role === 'ciudadano' || role === 'institucion') &&
        session?.user?.ciudadActiva === false;

      // Limpiar cualquier ciudad visitante previa en sessionStorage al iniciar sesión
      if (typeof window !== 'undefined') {
        try {
          const keys = [];
          for (let i = 0; i < window.sessionStorage.length; i += 1) {
            const k = window.sessionStorage.key(i);
            if (k && k.startsWith('reportarg_ciudad_contexto_')) keys.push(k);
          }
          keys.forEach((k) => window.sessionStorage.removeItem(k));
        } catch {
          // Ignorar errores de sessionStorage
        }
      }

      const targetUrl = ciudadInactivaAlIngresar
        ? (callbackUrl.startsWith('/solicitud-activacion') ? callbackUrl : '/solicitud-activacion')
        : resolvePostLoginUrl(role, callbackUrl);

      setIsRedirecting(true);
      redirectTimerRef.current = setTimeout(() => {
        router.replace(targetUrl);
        router.refresh();
      }, 600);
    } catch {
      setValue('password', '', { shouldValidate: false });
      const message = 'No se pudo iniciar sesión. Intentá nuevamente.';
      setServerError(message);
      toast.error(message);
    }
  };

  const handleSocialLogin = async (provider) => {
    try {
      setServerError('');
      setSocialLoading(provider);
      await signIn(provider, { callbackUrl: callbackUrl || '/ciudadano' });
    } catch {
      toast.error('No se pudo iniciar sesión con el proveedor seleccionado.');
      setSocialLoading(null);
    }
  };

  return (
    <AuthSplitLayout
      title={
        <>
          Impulsando la
          <br />
          Gestión Ciudadana
        </>
      }
      description="Una plataforma moderna para comunidades conectadas. Transparencia, eficiencia y participación en un solo lugar."
      mobileSubtitle="Tu conexión con la comunidad"
      formClassName="login-form"
    >
      <div className="mb-8">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-primary">
          Iniciar sesión
        </h2>
        <p className="text-sm text-text-secondary mt-1.5">
          Accedé a tu cuenta para continuar.
        </p>
      </div>

      <AuthErrorAlert
        variant="warning"
        icon={<Clock size={15} />}
        message={sessionNotice}
        className="mb-5 p-3.5"
      />

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-3">
        <Input
          id="email"
          type="email"
          label="Correo electrónico"
          required
          placeholder="ejemplo@correo.com"
          leftIcon={<Mail size={16} />}
          error={errors.email?.message}
          reserveErrorSpace
          className="h-11"
          {...register('email')}
        />

        <div>
          <Input
            id="password"
            type={showPassword ? 'text' : 'password'}
            label="Contraseña"
            required
            placeholder="••••••••"
            leftIcon={<Lock size={16} />}
            error={errors.password?.message}
            reserveErrorSpace
            className="h-11"
            rightElement={
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                className="text-text-muted hover:text-primary transition-colors cursor-pointer p-0.5"
              >
                {showPassword ? <EyeOff size={16} aria-hidden /> : <Eye size={16} aria-hidden />}
              </button>
            }
            {...register('password')}
          />
          <div className="flex justify-end mt-1">
            <Link
              href="/reset-password"
              className="text-xs font-semibold text-primary hover:text-primary-hover hover:underline"
            >
              ¿Olvidaste tu contraseña?
            </Link>
          </div>
        </div>

        <AuthErrorAlert message={serverError} className="p-3.5" />

        <div className="pt-2">
          <Button
            type="submit"
            size="lg"
            fullWidth
            loading={isSubmitting || isRedirecting}
            loadingText={isRedirecting ? 'Redirigiendo...' : 'Ingresando...'}
            className="h-11 text-sm"
          >
            Ingresar
          </Button>
        </div>
      </form>

      <p className="mt-6 text-center text-xs sm:text-sm text-text-secondary">
        ¿No tenés cuenta?{' '}
        <Link href="/auth" className="text-primary hover:text-primary-hover font-semibold hover:underline">
          Registrate
        </Link>
      </p>

      <div className="my-7 flex items-center gap-3 text-xs text-text-muted">
        <span className="h-px flex-1 bg-border-subtle" />
        <span>O continuar con</span>
        <span className="h-px flex-1 bg-border-subtle" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <button
          type="button"
          onClick={() => handleSocialLogin('google')}
          disabled={socialLoading !== null || isSubmitting || isRedirecting}
          className="h-11 px-4 rounded-xl border border-border-subtle bg-surface hover:bg-surface-subtle hover:border-border-strong text-text-primary text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2.5 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden>
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
          </svg>
          <span>{socialLoading === 'google' ? 'Conectando...' : 'Google'}</span>
        </button>

        <button
          type="button"
          onClick={() => handleSocialLogin('facebook')}
          disabled={socialLoading !== null || isSubmitting || isRedirecting}
          className="h-11 px-4 rounded-xl border border-border-subtle bg-surface hover:bg-surface-subtle hover:border-border-strong text-text-primary text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2.5 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <svg viewBox="0 0 24 24" fill="#1877F2" className="w-4 h-4 shrink-0" aria-hidden>
            <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
          </svg>
          <span>{socialLoading === 'facebook' ? 'Conectando...' : 'Facebook'}</span>
        </button>
      </div>
    </AuthSplitLayout>
  );
}
