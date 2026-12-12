'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import {
  User,
  Mail,
  Building2,
  IdCard,
  Phone,
  MapPin,
} from 'lucide-react';
import AuthSplitLayout from '@/components/auth/AuthSplitLayout';
import AuthPasswordFields from '@/components/auth/AuthPasswordFields';
import AuthLocationFields from '@/components/auth/AuthLocationFields';
import AuthTermsField from '@/components/auth/AuthTermsField';
import AuthErrorAlert from '@/components/auth/AuthErrorAlert';
import TermsModal from '@/components/auth/TermsModal';
import SocialButtons from '@/components/auth/SocialButtons';
import StepIndicator from '@/components/ui/StepIndicator';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Button from '@/components/ui/Button';
import { useLocalidades } from '@/hooks/useLocalidades';
import { FEATURE_FLAGS, INSTITUTION_TYPES } from '@/utils/constants';
import { institutionRegisterSchema, institutionSocialSchema } from '@/utils/schemas';
import { useRegistroSocial } from '@/hooks/useRegistroSocial';
import { authService } from '@/services/authService';
import { getFriendlyAuthErrorMessage } from '@/utils/authErrorMessages';

const INITIAL_FORM = {
  contactName: '',
  email: '',
  password: '',
  confirmPassword: '',
  institutionName: '',
  cuit: '',
  institutionType: '',
  phone: '',
  provincia: '',
  ciudad: '',
  zona: '',
  address: '',
  termsAccepted: false,
};

function formatCuit(value) {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  if (digits.length <= 2) return digits;
  if (digits.length <= 10) return `${digits.slice(0, 2)}-${digits.slice(2)}`;
  return `${digits.slice(0, 2)}-${digits.slice(2, 10)}-${digits.slice(10)}`;
}

export default function InstitucionRegister() {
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
    formState: { errors, isSubmitting, touchedFields },
  } = useForm({
    // El esquema depende de si el alta viene de Google/Facebook
    resolver: (values, context, options) =>
      zodResolver(esSocialRef.current ? institutionSocialSchema : institutionRegisterSchema)(values, context, options),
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
  } = useRegistroSocial('institution', (datos) => {
    setValue('email', datos.email);
    setValue('contactName', [datos.nombre, datos.apellido].filter(Boolean).join(' '));
  });

  useEffect(() => {
    esSocialRef.current = modoSocial;
  }, [modoSocial]);

  const provinciaSeleccionada = watch('provincia');
  const ciudadSeleccionada = watch('ciudad');
  const tipoSeleccionado = watch('institutionType');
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
        setServerError(getFriendlyAuthErrorMessage(error, 'Ocurrió un error en el registro.'));
      }
      return;
    }

    try {
      const res = await authService.registerInstitution(data);
      const ciudadActivaParam = res?.ciudad_activa === false ? '0' : '1';

      if (res?.ciudad_activa === false) {
        toast.info(
          `Tu institución fue registrada en ${data.ciudad}. Esa localidad aún no está activa; verificá tu correo para solicitar su activación.`
        );
      } else {
        toast.success('Registro exitoso. Te enviamos un código de verificación.');
      }

      setIsRedirecting(true);
      redirectTimerRef.current = setTimeout(() => {
        const params = new URLSearchParams({
          email: data.email,
          type: 'institution',
          ciudadActiva: ciudadActivaParam,
          ciudad: data.ciudad,
          provincia: data.provincia,
        });
        router.push(`/verify?${params.toString()}`);
      }, 1500);
    } catch (submitError) {
      setServerError(
        getFriendlyAuthErrorMessage(submitError, 'Ocurrió un error en el registro.')
      );
    }
  };

  return (
    <AuthSplitLayout
      title={
        <>
          Gestioná reclamos
          <br />
          de tu comunidad
        </>
      }
      description="Conectá tu municipio, ONG o entidad pública con los vecinos para gestionar reclamos y publicar comunicados oficiales."
      mobileSubtitle="Registro institucional"
      formClassName="login-form login-form-register"
    >
      <StepIndicator currentStep={2} />

      <div className="mb-6">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-primary-fg">
          Crear cuenta institucional
        </h2>
        <p className="text-sm text-fg-secondary mt-1">
          {identidad
            ? `Ya verificamos tu cuenta ${identidad.email}. Completá la información formal de tu institución para terminar.`
            : 'Completá los datos del responsable y la información formal de tu institución.'}
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-1.5">
        <Input
          id="contactName"
          label="Nombre completo del responsable"
          required
          placeholder="Ej. Juan Pérez"
          leftIcon={<User size={16} />}
          error={errors.contactName?.message}
          reserveErrorSpace
          className="h-10"
          {...register('contactName')}
        />

        <Input
          id="email"
          type="email"
          label="Correo electrónico institucional"
          required
          placeholder="institucion@dominio.gob.ar"
          leftIcon={<Mail size={16} />}
          error={errors.email?.message}
          reserveErrorSpace
          className="h-10"
          readOnly={modoSocial}
          {...register('email')}
        />

        {!modoSocial && <AuthPasswordFields register={register} errors={errors} />}

        <Input
          id="institutionName"
          label="Nombre o razón social"
          required
          placeholder="Ej. Hospital Municipal San Martín"
          leftIcon={<Building2 size={16} />}
          error={errors.institutionName?.message}
          reserveErrorSpace
          className="h-10"
          {...register('institutionName')}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5">
          <Input
            id="cuit"
            label="CUIT"
            required
            placeholder="30-50000845-4"
            leftIcon={<IdCard size={16} />}
            error={errors.cuit?.message}
            reserveErrorSpace
            className="h-10"
            {...register('cuit', {
              onChange: (e) => {
                const formatted = formatCuit(e.target.value);
                e.target.value = formatted;
                const digitCount = formatted.replace(/\D/g, '').length;
                setValue('cuit', formatted, {
                  shouldValidate: Boolean(touchedFields.cuit || errors.cuit || digitCount === 11),
                  shouldDirty: true,
                });
              },
            })}
          />

          <Select
            id="institutionType"
            label="Tipo de institución"
            required
            value={tipoSeleccionado}
            onChange={(val) =>
              setValue('institutionType', val, { shouldValidate: true, shouldDirty: true })
            }
            options={INSTITUTION_TYPES}
            placeholder="Seleccioná una opción"
            error={errors.institutionType?.message}
            reserveErrorSpace
            className="h-10 text-xs sm:text-sm"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5">
          <Input
            id="phone"
            label="Teléfono de contacto"
            required
            placeholder="343 555 1234"
            leftIcon={<Phone size={16} />}
            error={errors.phone?.message}
            reserveErrorSpace
            className="h-10"
            {...register('phone')}
          />

          <Input
            id="address"
            label="Dirección"
            required
            placeholder="Calle 123, número, barrio"
            leftIcon={<MapPin size={16} />}
            error={errors.address?.message}
            reserveErrorSpace
            className="h-10"
            {...register('address')}
          />
        </div>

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
          ciudadLabel="Ciudad de sede"
          errors={errors}
        />

        {ciudadSeleccionada && localidadElegidaObj && localidadElegidaObj.activa === false && (
          <AuthErrorAlert variant="warning" className="mb-2">
            <p className="leading-relaxed font-normal">
              <strong>{ciudadSeleccionada}</strong> aún no se encuentra activa en ReportARG. Podés completar el registro igualmente: tu solicitud quedará <strong>pendiente de verificación y activación administrativa</strong> antes de comenzar a operar.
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
          registration={register('termsAccepted')}
          error={errors.termsAccepted?.message}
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
            ¿Querés registrarte como ciudadano?{' '}
            <Link href="/register/citizen" className="text-primary-fg hover:text-primary-hover font-semibold hover:underline">
              Ir al registro ciudadano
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
        onAccept={() => setValue('termsAccepted', true, { shouldValidate: true, shouldDirty: true })}
      />
    </AuthSplitLayout>
  );
}
