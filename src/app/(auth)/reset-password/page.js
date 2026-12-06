import ResetPassword from '@/components/auth/ResetPassword';

export default async function ResetPasswordPage({ searchParams }) {
  const params = (await searchParams) || {};
  const rawToken = Array.isArray(params.token) ? params.token[0] : params.token;

  return <ResetPassword initialToken={rawToken || ''} />;
}
