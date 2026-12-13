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
import SocialButtons from '@/components/auth/SocialButtons';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { loginSchema } from '@/utils/schemas';
import { authService } from '@/services/authService';
import { clearSessionCache } from '@/services/apiClient';
import { getHomeByRole } from '@/utils/authRedirect';
import { getFriendlyAuthErrorMessage } from '@/utils/authErrorMessages';
import { iniciarConProveedor } from '@/utils/socialAuth';

const ERRORES_SOCIALES = {
  CuentaNoRegistrada: 'No tenés cuenta. Primero registrate.',
  CuentaYaRegistrada: 'Ya tenés una cuenta con ese correo. Iniciá sesión.',
};

function resolvePostLoginUrl(role, rawCallbackUrl) {
  const fallback = getHomeByRole(role);
  if (!rawCallbackUrl || !rawCallbackUrl.startsWith('/') || rawCallbackUrl.startsWith('//')) {
    return fallback;
  }
  if (
    rawCallbackUrl.startsWith('/profile') ||
    (role !== 'institucion' && rawCallbackUrl.startsWith('/solicitud-activacion'))
  ) {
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
      setServerError(ERRORES_SOCIALES[err] || 'No se pudo completar el inicio de sesión. Intentá nuevamente.');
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
      await iniciarConProveedor(provider, { callbackUrl: callbackUrl || '/ciudadano' });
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
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-primary-fg">
          Iniciar sesión
        </h2>
        <p className="text-sm text-fg-secondary mt-1.5">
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
                className="text-fg-muted hover:text-primary-fg transition-colors cursor-pointer p-0.5"
              >
                {showPassword ? <EyeOff size={16} aria-hidden /> : <Eye size={16} aria-hidden />}
              </button>
            }
            {...register('password')}
          />
          <div className="flex justify-end mt-1">
            <Link
              href="/reset-password"
              className="text-xs font-semibold text-primary-fg hover:text-primary-hover hover:underline"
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

      <p className="mt-6 text-center text-xs sm:text-sm text-fg-secondary">
        ¿No tenés cuenta?{' '}
        <Link href="/auth" className="text-primary-fg hover:text-primary-hover font-semibold hover:underline">
          Registrate
        </Link>
      </p>

      <SocialButtons
        titulo="O continuar con"
        onSelect={handleSocialLogin}
        loading={socialLoading}
        disabled={isSubmitting || isRedirecting}
      />
    </AuthSplitLayout>
  );
}
