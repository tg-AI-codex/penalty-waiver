import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import { AuthShell } from '@/components/auth/auth-shell';
import { RegisterForm } from './register-form';

export default async function RegisterPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('auth');

  return (
    <AuthShell
      title={t('registerTitle')}
      sub={t('registerSub')}
      footer={
        <div className="space-y-3">
          <p>
            {t('toLogin')}{' '}
            <Link href="/login" className="link-underline text-ink-900">
              {t('loginLink')}
            </Link>
          </p>
          <p className="text-xs leading-relaxed text-ink-400">
            {t('agreementLead')}{' '}
            <Link href="/terms" className="link-underline">
              {t('terms')}
            </Link>{' '}
            {t('and')}{' '}
            <Link href="/privacy" className="link-underline">
              {t('privacy')}
            </Link>
            .
          </p>
        </div>
      }
    >
      <RegisterForm />
    </AuthShell>
  );
}
