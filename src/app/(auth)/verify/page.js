import VerifyEmail from '@/components/auth/VerifyEmail';

const pickParam = (value) => (Array.isArray(value) ? value[0] : value) || '';

export default async function VerifyPage({ searchParams }) {
  const params = (await searchParams) || {};

  return (
    <VerifyEmail
      initialEmail={pickParam(params.email)}
      initialType={pickParam(params.type)}
      initialCiudadActiva={pickParam(params.ciudadActiva) || '1'}
      initialCiudad={pickParam(params.ciudad)}
      initialProvincia={pickParam(params.provincia)}
    />
  );
}
