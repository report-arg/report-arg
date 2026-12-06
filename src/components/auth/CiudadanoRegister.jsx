'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { User, Mail, MapPin, AlertCircle } from 'lucide-react';
import AuthSplitLayout from '@/components/auth/AuthSplitLayout';
import AuthPasswordFields from '@/components/auth/AuthPasswordFields';
import AuthLocationFields from '@/components/auth/AuthLocationFields';
import TermsModal from '@/components/auth/TermsModal';
import StepIndicator from '@/components/ui/StepIndicator';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { useLocalidades } from '@/hooks/useLocalidades';
import { FEATURE_FLAGS } from '@/utils/constants';
import { citizenRegisterSchema } from '@/utils/schemas';
import { authService } from '@/services/authService';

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
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(citizenRegisterSchema),
    mode: 'onTouched',
    defaultValues: INITIAL_FORM,
  });

  const provinciaSeleccionada = watch('provincia');
  const ciudadSeleccionada = watch('ciudad');
  const { localidades, loading: loadingLocalidades } = useLocalidades(provinciaSeleccionada);

  const localidadElegidaObj = localidades.find(
    (l) => l.value.trim().toLowerCase() === String(ciudadSeleccionada || '').trim().toLowerCase()
  );

  const onSubmit = async (data) => {
    if (isRedirecting) return;
    setServerError('');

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
        error.response?.data?.error ||
          error.response?.data?.mensaje ||
          error.message ||
          'Ocurrió un error al registrar tu cuenta'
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
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-primary">
          Crear cuenta ciudadana
        </h2>
        <p className="text-sm text-text-secondary mt-1">
          Completá tus datos personales y tu localidad de residencia.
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
          {...register('email')}
        />

        <AuthPasswordFields register={register} errors={errors} />

        <AuthLocationFields
          provincia={provinciaSeleccionada}
          ciudad={ciudadSeleccionada}
          onProvinciaChange={(val) => {
            setValue('provincia', val, { shouldValidate: true, shouldDirty: true });
            setValue('ciudad', '', { shouldValidate: true });
          }}
          onCiudadChange={(val) =>
            setValue('ciudad', val, { shouldValidate: true, shouldDirty: true })
          }
          localidades={localidades}
          loadingLocalidades={loadingLocalidades}
          ciudadLabel="Ciudad de residencia"
          errors={errors}
        />

        {ciudadSeleccionada && localidadElegidaObj && localidadElegidaObj.activa === false && (
          <div className="mb-2 p-3 rounded-xl border border-amber-300 bg-amber-50 text-amber-900 text-xs leading-relaxed">
            <strong>{ciudadSeleccionada}</strong> aún no se encuentra activa en ReportARG. Podés registrarte con tu residencia real y luego <strong>solicitar su activación</strong> o explorar otra ciudad activa como visitante.
          </div>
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

        <div className="pt-1">
          <label className="flex items-start gap-2.5 cursor-pointer text-xs sm:text-sm text-text-secondary">
            <input
              type="checkbox"
              className="mt-0.5 h-4 w-4 rounded border-border-strong accent-primary cursor-pointer"
              {...register('acceptTerms')}
            />
            <span>
              Acepto los{' '}
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setTermsOpen(true);
                }}
                className="text-primary hover:text-primary-hover font-semibold underline underline-offset-2 cursor-pointer"
              >
                términos y condiciones
              </button>{' '}
              <span className="text-rose-500 font-bold">*</span>
            </span>
          </label>
          <div className="min-h-[18px] mt-1">
            {errors.acceptTerms && (
              <p className="text-[11px] font-medium text-rose-600 flex items-center gap-1 leading-tight">
                <AlertCircle size={12} className="shrink-0" />
                <span>{errors.acceptTerms.message}</span>
              </p>
            )}
          </div>
        </div>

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
          loading={isSubmitting || isRedirecting}
          loadingText={isRedirecting ? 'Redirigiendo...' : 'Registrando...'}
          className="py-3 text-sm mt-2"
        >
          Registrarme
        </Button>

        <div className="pt-3 space-y-2 text-center text-xs sm:text-sm text-text-secondary">
          <p>
            ¿Representás una organización?{' '}
            <Link href="/register/institution" className="text-primary hover:text-primary-hover font-semibold hover:underline">
              Registrate como institución
            </Link>
          </p>
          <p>
            ¿Ya tenés cuenta?{' '}
            <Link href="/login" className="text-primary hover:text-primary-hover font-semibold hover:underline">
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
