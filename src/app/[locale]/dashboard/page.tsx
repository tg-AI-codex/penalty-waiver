import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import { requireUser } from '@/lib/auth';
import { listUserCitations } from '@/lib/citations/actions';
import { ServerStatusBadge } from '@/components/ui/status-badge';

export default async function DashboardPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations('dashboard');
  const tCitation = await getTranslations('citation');

  const user = await requireUser();
  const citations = await listUserCitations();

  return (
    <div className="container-narrow py-16 md:py-20">
      <div className="flex flex-wrap items-end justify-between gap-6 border-b border-border pb-10">
        <div>
          <div className="rule-label mb-4">§ {t('greeting', { name: user.fullName })}</div>
          <h1 className="font-display text-display-lg font-normal leading-tight text-ink-900">
            {t('title')}
          </h1>
          <p className="mt-3 max-w-xl font-serif-sc text-base leading-relaxed text-ink-500">
            {t('sub')}
          </p>
        </div>
        <div className="flex items-center gap-3">
          {(user.role === 'staff' || user.role === 'admin') && (
            <Link
              href={'/dashboard/admin' as `/${string}`}
              className="inline-flex items-center gap-1.5 border border-border px-3 py-2 text-xs uppercase tracking-wider text-ink-700 transition-colors hover:border-ink-900 hover:text-ink-900"
            >
              Admin
              <span aria-hidden>↗</span>
            </Link>
          )}
          <Link
            href="/dashboard/citations/new"
            className="inline-flex items-center gap-2 border border-ink-900 bg-ink-900 px-5 py-3 text-sm text-cream transition-colors hover:bg-ink-700"
          >
            {t('newCitation')}
            <span aria-hidden>→</span>
          </Link>
        </div>
      </div>

      {citations.length === 0 ? (
        <EmptyState />
      ) : (
        <section className="mt-12">
          <div className="hidden md:grid md:grid-cols-[minmax(160px,_1fr)_minmax(240px,_2fr)_minmax(220px,_1.4fr)_auto_8rem] items-center gap-6 border-b border-border pb-3 text-[0.7rem] font-medium uppercase tracking-[0.18em] text-ink-400">
            <div>{t('columns.citationNumber')}</div>
            <div>{t('columns.violation')}</div>
            <div>{t('columns.court')}</div>
            <div>{t('columns.status')}</div>
            <div className="text-right">{t('columns.updated')}</div>
          </div>
          <ul>
            {citations.map((c) => (
              <li
                key={c.id}
                className="group grid grid-cols-1 gap-2 border-b border-border py-5 md:grid-cols-[minmax(160px,_1fr)_minmax(240px,_2fr)_minmax(220px,_1.4fr)_auto_8rem] md:items-center md:gap-6"
              >
                <Link
                  href={`/dashboard/citations/${c.id}` as `/dashboard/citations/${string}`}
                  className="font-display text-base text-ink-900 group-hover:text-gold-600"
                >
                  {c.citationNumber ?? (
                    <span className="italic text-ink-400">{t('untitled')}</span>
                  )}
                </Link>
                <div className="text-sm text-ink-600">
                  {[c.violationCode, c.violationDescription].filter(Boolean).join(' · ') ||
                    '—'}
                </div>
                <div className="text-sm text-ink-500">{c.courtName ?? '—'}</div>
                <ServerStatusBadge status={c.status} />
                <div className="text-right text-xs tabular-nums text-ink-400">
                  {formatDate(c.updatedAt, locale)}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Suppress unused-var warning on tCitation in tiny cases */}
      <span className="hidden">{tCitation('detailSub')}</span>
    </div>
  );
}

async function EmptyState() {
  const t = await getTranslations('dashboard.empty');
  return (
    <div className="mt-16 border border-dashed border-border bg-cream-100/60 px-10 py-20 text-center">
      <div className="mx-auto max-w-md">
        <h2 className="font-display text-2xl text-ink-900">{t('title')}</h2>
        <p className="mt-3 font-serif-sc text-base leading-relaxed text-ink-500">
          {t('body')}
        </p>
        <Link
          href="/dashboard/citations/new"
          className="mt-8 inline-flex items-center gap-2 bg-ink-900 px-5 py-3 text-sm text-cream transition-colors hover:bg-ink-700"
        >
          {t('cta')}
          <span aria-hidden>→</span>
        </Link>
      </div>
    </div>
  );
}

function formatDate(d: Date | string, locale: string) {
  const date = d instanceof Date ? d : new Date(d);
  return new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}
