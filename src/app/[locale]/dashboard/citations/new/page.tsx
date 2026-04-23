import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import { requireUser } from '@/lib/auth';
import { NewCitationForm } from './new-form';

export default async function NewCitationPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  await requireUser();

  const t = await getTranslations('citation');

  return (
    <div className="container-narrow py-16 md:py-20">
      <div className="border-b border-border pb-10">
        <Link href="/dashboard" className="link-underline text-xs uppercase tracking-[0.18em] text-ink-500">
          ← {t('actions.back')}
        </Link>
        <h1 className="mt-6 font-display text-display-lg font-normal leading-tight text-ink-900">
          {t('newTitle')}
        </h1>
        <p className="mt-3 max-w-xl font-serif-sc text-base leading-relaxed text-ink-500">
          {t('newSub')}
        </p>
      </div>

      <div className="mt-12">
        <NewCitationForm />
      </div>
    </div>
  );
}
