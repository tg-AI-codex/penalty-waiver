import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import { AuthShell } from '@/components/auth/auth-shell';
import { LoginForm } from './login-form';
import { DevLoginHint } from './dev-login-hint';

export default async function LoginPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('auth');

  return (
    <AuthShell
      title={t('loginTitle')}
      sub={t('loginSub')}
      footer={
        <p>
          {t('toRegister')}{' '}
          <Link href="/register" className="link-underline text-ink-900">
            {t('registerLink')}
          </Link>
        </p>
      }
    >
      <DevLoginHint />
      <LoginForm />
    </AuthShell>
  );
}
