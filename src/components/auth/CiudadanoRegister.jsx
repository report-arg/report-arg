'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { User, Mail, MapPin } from 'lucide-react';
import AuthSplitLayout from '@/components/auth/AuthSplitLayout';
import AuthPasswordFields from '@/components/auth/AuthPasswordFields';
import AuthLocationFields from '@/components/auth/AuthLocationFields';
import AuthTermsField from '@/components/auth/AuthTermsField';
import AuthErrorAlert from '@/components/auth/AuthErrorAlert';
import TermsModal from '@/components/auth/TermsModal';
import SocialButtons from '@/components/auth/SocialButtons';
import StepIndicator from '@/components/ui/StepIndicator';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { useLocalidades } from '@/hooks/useLocalidades';
import { FEATURE_FLAGS } from '@/utils/constants';
import { citizenRegisterSchema, citizenSocialSchema } from '@/utils/schemas';
import { useRegistroSocial } from '@/hooks/useRegistroSocial';
import { authService } from '@/services/authService';
import { getFriendlyAuthErrorMessage } from '@/utils/authErrorMessages';

const INITIAL_FORM = {
  nombre: '',
  apellido: '',
  email: '',
  password: '',
  confirmPassword: '',
  provincia: '',
  ciudad: '',
  zona: '',
  acceptTerms: false,
};

export default function CiudadanoRegister() {
  const [serverError, setServerError] = useState('');
  const [termsOpen, setTermsOpen] = useState(false);
  const [isRedirecting, setIsRedirecting] = useState(false);
  const redirectTimerRef = useRef(null);
  const esSocialRef = useRef(false);
  const router = useRouter();

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) clearTimeout(redirectTimerRef.current);
    };
  }, []);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm({
    // El esquema depende de si el alta viene de Google/Facebook
    resolver: (values, context, options) =>
      zodResolver(esSocialRef.current ? citizenSocialSchema : citizenRegisterSchema)(values, context, options),
    mode: 'onTouched',
    defaultValues: INITIAL_FORM,
  });

  const {
    modoSocial,
    identidad,
    socialLoading,
    errorSocial,
    elegirProveedor,
    registrar,
    ingresar,
  } = useRegistroSocial('citizen', (datos) => {
    setValue('email', datos.email);
    setValue('nombre', datos.nombre || '');
    setValue('apellido', datos.apellido || '');
  });

  useEffect(() => {
    esSocialRef.current = modoSocial;
  }, [modoSocial]);

  const provinciaSeleccionada = watch('provincia');
  const ciudadSeleccionada = watch('ciudad');
  const {
    localidades,
    loading: loadingLocalidades,
    error: localidadesError,
    retry: retryLocalidades,
  } = useLocalidades(provinciaSeleccionada);

  const localidadElegidaObj = localidades.find(
    (l) => l.value.trim().toLowerCase() === String(ciudadSeleccionada || '').trim().toLowerCase()
  );

  const onSubmit = async (data) => {
    if (isRedirecting) return;
    setServerError('');

    if (modoSocial) {
      try {
        await registrar(data);
        setIsRedirecting(true);
        toast.success('Registro exitoso.');
        router.replace(await ingresar());
        router.refresh();
      } catch (error) {
        setIsRedirecting(false);
        setServerError(getFriendlyAuthErrorMessage(error, 'Ocurrió un error al registrar tu cuenta.'));
      }
      return;
    }

    try {
      const res = await authService.registerCitizen(data);
      const ciudadActivaParam = res?.ciudad_activa === false ? '0' : '1';

      if (res?.ciudad_activa === false) {
        toast.info(
          `Tu cuenta fue registrada con residencia en ${data.ciudad}, pero esa localidad aún no está activa. Verificá tu correo para solicitar su activación o continuar como visitante.`
        );
      } else {
        toast.success('Registro exitoso. Te enviamos un código de verificación.');
      }

      setIsRedirecting(true);
      redirectTimerRef.current = setTimeout(() => {
        const params = new URLSearchParams({
          email: data.email,
          type: 'citizen',
          ciudadActiva: ciudadActivaParam,
          ciudad: data.ciudad,
          provincia: data.provincia,
        });
        router.push(`/verify?${params.toString()}`);
      }, 1500);
    } catch (error) {
      setServerError(
        getFriendlyAuthErrorMessage(error, 'Ocurrió un error al registrar tu cuenta.')
      );
    }
  };

  return (
    <AuthSplitLayout
      title={
        <>
          Construyendo una
          <br />
          comunidad más
          <br />
          conectada
        </>
      }
      description="Registrate como ciudadano para reportar problemas en tu localidad y seguir el estado de cada reclamo."
      mobileSubtitle="Registro ciudadano"
      formClassName="login-form login-form-register"
    >
      <StepIndicator currentStep={2} />

      <div className="mb-6">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-primary-fg">
          Crear cuenta ciudadana
        </h2>
        <p className="text-sm text-fg-secondary mt-1">
          {identidad
            ? `Ya verificamos tu cuenta ${identidad.email}. Completá tu localidad de residencia para terminar.`
            : 'Completá tus datos personales y tu localidad de residencia.'}
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-1.5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5">
          <Input
            id="nombre"
            label="Nombre"
            required
            placeholder="Ej. Ana"
            leftIcon={<User size={16} />}
            error={errors.nombre?.message}
            reserveErrorSpace
            className="h-10"
            {...register('nombre')}
          />

          <Input
            id="apellido"
            label="Apellido"
            required
            placeholder="Ej. García"
            leftIcon={<User size={16} />}
            error={errors.apellido?.message}
            reserveErrorSpace
            className="h-10"
            {...register('apellido')}
          />
        </div>

        <Input
          id="email"
          type="email"
          label="Correo electrónico"
          required
          placeholder="ejemplo@correo.com"
          leftIcon={<Mail size={16} />}
          error={errors.email?.message}
          reserveErrorSpace
          className="h-10"
          readOnly={modoSocial}
          {...register('email')}
        />

        {!modoSocial && <AuthPasswordFields register={register} errors={errors} />}

        <AuthLocationFields
          provincia={provinciaSeleccionada}
          ciudad={ciudadSeleccionada}
          onProvinciaChange={(val) => {
            setValue('provincia', val, { shouldValidate: true, shouldDirty: true });
            setValue('ciudad', '', { shouldValidate: false, shouldDirty: false });
            clearErrors('ciudad');
          }}
          onCiudadChange={(val) =>
            setValue('ciudad', val, { shouldValidate: true, shouldDirty: true })
          }
          localidades={localidades}
          loadingLocalidades={loadingLocalidades}
          localidadesError={localidadesError}
          onRetryLocalidades={retryLocalidades}
          ciudadLabel="Ciudad de residencia"
          errors={errors}
        />

        {ciudadSeleccionada && localidadElegidaObj && localidadElegidaObj.activa === false && (
          <AuthErrorAlert variant="warning" className="mb-2">
            <p className="leading-relaxed font-normal">
              <strong>{ciudadSeleccionada}</strong> aún no se encuentra activa en ReportARG. Podés registrarte con tu residencia real y luego <strong>solicitar su activación</strong> o explorar otra ciudad activa como visitante.
            </p>
          </AuthErrorAlert>
        )}

        {FEATURE_FLAGS.SHOW_ZONA_FIELD && (
          <Input
            id="zona"
            label="Zona o barrio"
            required
            placeholder="Ej. Centro"
            leftIcon={<MapPin size={16} />}
            error={errors.zona?.message}
            reserveErrorSpace
            className="h-10"
            {...register('zona')}
          />
        )}

        <AuthTermsField
          registration={register('acceptTerms')}
          error={errors.acceptTerms?.message}
          onOpenTerms={() => setTermsOpen(true)}
        />

        <AuthErrorAlert message={serverError || errorSocial} />

        <Button
          type="submit"
          size="lg"
          fullWidth
          loading={isSubmitting || isRedirecting}
          loadingText={isRedirecting ? 'Redirigiendo...' : 'Registrando...'}
          className="py-3 text-sm mt-2"
        >
          Registrarme
        </Button>

        {!modoSocial && (
          <SocialButtons
            titulo="O registrate con"
            onSelect={elegirProveedor}
            loading={socialLoading}
            disabled={isSubmitting || isRedirecting}
          />
        )}

        <div className="pt-3 space-y-2 text-center text-xs sm:text-sm text-fg-secondary">
          <p>
            ¿Representás una organización?{' '}
            <Link href="/register/institution" className="text-primary-fg hover:text-primary-hover font-semibold hover:underline">
              Registrate como institución
            </Link>
          </p>
          <p>
            ¿Ya tenés cuenta?{' '}
            <Link href="/login" className="text-primary-fg hover:text-primary-hover font-semibold hover:underline">
              Iniciá sesión
            </Link>
          </p>
        </div>
      </form>

      <TermsModal
        isOpen={termsOpen}
        onClose={() => setTermsOpen(false)}
        onAccept={() => setValue('acceptTerms', true, { shouldValidate: true, shouldDirty: true })}
      />
    </AuthSplitLayout>
  );
}
