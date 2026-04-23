import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import { requireUser } from '@/lib/auth';
import { getCitationWithDetails } from '@/lib/citations/actions';
import { ServerStatusBadge } from '@/components/ui/status-badge';
import { StatusChanger } from './status-changer';
import { DocumentUploader } from './document-uploader';
import { PaywallCard } from './paywall-card';
import { confirmCheckoutSession } from '@/lib/checkout-actions';
import { isCitationUnlocked } from '@/lib/orders';
import { formatPrice, PDF_UNLOCK } from '@/lib/pricing';
import { isStripeConfigured } from '@/lib/stripe';
import type { CitationStatus, DocumentKind } from '@/db/schema';

export default async function CitationDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string; id: string }>;
  searchParams: Promise<{ unlock?: string; session_id?: string }>;
}) {
  const { locale, id } = await params;
  const { unlock, session_id: sessionId } = await searchParams;
  setRequestLocale(locale);
  await requireUser();

  const result = await getCitationWithDetails(id);
  if (!result) notFound();

  const { citation, documents, history } = result;

  // If the user just returned from Stripe with a success redirect, verify
  // the session directly so we don't depend on the webhook arriving first.
  if (unlock === 'success' && sessionId) {
    await confirmCheckoutSession(sessionId, id);
  }
  const unlocked = await isCitationUnlocked(id);
  const stripeReady = isStripeConfigured();
  const initialBanner: 'success' | 'cancel' | undefined =
    unlock === 'success' ? 'success' : unlock === 'cancel' ? 'cancel' : undefined;
  const t = await getTranslations('citation');
  const tDocs = await getTranslations('citation.documents');
  const tKind = await getTranslations('citation.documentKind');
  const tStatus = await getTranslations('citation.status');
  const tTimeline = await getTranslations('citation.timeline');

  return (
    <div className="container-narrow py-16 md:py-20">
      <div className="flex flex-wrap items-end justify-between gap-6 border-b border-border pb-10">
        <div>
          <Link
            href="/dashboard"
            className="link-underline text-xs uppercase tracking-[0.18em] text-ink-500"
          >
            ← {t('actions.back')}
          </Link>
          <h1 className="mt-4 font-display text-display-lg font-normal leading-tight text-ink-900">
            {citation.citationNumber ?? t('newTitle')}
          </h1>
          <p className="mt-2 font-serif-sc text-base text-ink-500">
            {[citation.violationCode, citation.violationDescription]
              .filter(Boolean)
              .join(' · ') || '—'}
          </p>
        </div>
        <div className="flex flex-col items-start gap-3 md:items-end">
          <ServerStatusBadge status={citation.status} />
          <StatusChanger citationId={citation.id} current={citation.status} />
        </div>
      </div>

      {/* Two-column layout: facts on the left, timeline + documents on the right */}
      <div className="mt-12 grid gap-12 md:grid-cols-12">
        <section className="md:col-span-7 space-y-10">
          <FactBlock title={t('sections.citation')}>
            <Row label={t('fields.citationNumber')} value={citation.citationNumber} />
            <Row label={t('fields.violationCode')} value={citation.violationCode} />
            <Row label={t('fields.violationDescription')} value={citation.violationDescription} />
            <Row label={t('fields.violationDate')} value={citation.violationDate} />
            <Row label={t('fields.violationTime')} value={citation.violationTime} />
            <Row label={t('fields.violationLocation')} value={citation.violationLocation} />
          </FactBlock>
          <FactBlock title={t('sections.officer')}>
            <Row label={t('fields.officerName')} value={citation.officerName} />
            <Row label={t('fields.officerBadge')} value={citation.officerBadge} />
            <Row label={t('fields.agency')} value={citation.agency} />
          </FactBlock>
          <FactBlock title={t('sections.court')}>
            <Row label={t('fields.courtName')} value={citation.courtName} />
            <Row label={t('fields.courtAddress')} value={citation.courtAddress} />
          </FactBlock>
          <FactBlock title={t('sections.financial')}>
            <Row
              label={t('fields.fineAmount')}
              value={
                citation.fineAmount != null
                  ? `$${(citation.fineAmount / 100).toFixed(2)}`
                  : null
              }
            />
            <Row label={t('fields.dueDate')} value={citation.dueDate} />
          </FactBlock>
          <FactBlock title={t('sections.vehicle')}>
            <Row label={t('fields.licensePlate')} value={citation.licensePlate} />
            <Row label={t('fields.vehicleMake')} value={citation.vehicleMake} />
            <Row label={t('fields.vehicleModel')} value={citation.vehicleModel} />
            <Row label={t('fields.driverLicenseNumber')} value={citation.driverLicenseNumber} />
          </FactBlock>
          {citation.notes && (
            <FactBlock title={t('sections.notes')}>
              <p className="whitespace-pre-wrap font-serif-sc text-[0.95rem] leading-[1.8] text-ink-700">
                {citation.notes}
              </p>
            </FactBlock>
          )}
        </section>

        <aside className="md:col-span-5 space-y-10">
          {/* Paywall / PDF unlock */}
          <PaywallCard
            citationId={citation.id}
            unlocked={unlocked}
            stripeConfigured={stripeReady}
            priceFormatted={formatPrice(PDF_UNLOCK.amountCents, PDF_UNLOCK.currency)}
            initialBanner={initialBanner}
          />

          {/* Timeline */}
          <div>
            <div className="rule-label mb-6">§ {tTimeline('title')}</div>
            <ol className="border-l border-border pl-6">
              {history.length === 0 ? (
                <li className="text-sm text-ink-500">—</li>
              ) : (
                history.map((h) => (
                  <li key={h.id} className="relative pb-6 last:pb-0">
                    <span
                      aria-hidden
                      className="absolute -left-[1.9rem] top-[0.45rem] h-1.5 w-1.5 bg-gold-500"
                    />
                    <div className="flex items-baseline gap-3">
                      <div className="text-xs tabular-nums text-ink-400">
                        {new Date(h.changedAt).toLocaleString(locale, {
                          year: 'numeric',
                          month: '2-digit',
                          day: '2-digit',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </div>
                    </div>
                    <div className="mt-1 font-display text-sm text-ink-800">
                      {tStatus(h.toStatus as CitationStatus)}
                      {h.fromStatus && (
                        <span className="ml-2 text-xs text-ink-400">
                          ← {tStatus(h.fromStatus as CitationStatus)}
                        </span>
                      )}
                    </div>
                    {h.note && (
                      <div className="mt-1 text-xs text-ink-500">{h.note}</div>
                    )}
                  </li>
                ))
              )}
            </ol>
          </div>

          {/* Documents */}
          <div>
            <div className="rule-label mb-6">§ {tDocs('title')}</div>
            {documents.length === 0 ? (
              <p className="text-sm italic text-ink-400">{tDocs('empty')}</p>
            ) : (
              <ul className="space-y-3">
                {documents.map((d) => (
                  <li
                    key={d.id}
                    className="grid grid-cols-[1fr_auto] items-center gap-3 border-b border-border pb-3 text-sm"
                  >
                    <div className="min-w-0">
                      <div className="truncate text-ink-800">{d.originalName}</div>
                      <div className="text-xs uppercase tracking-wider text-ink-400">
                        {tKind(d.kind as DocumentKind)} ·{' '}
                        {tDocs('size', { kb: Math.max(1, Math.round(d.fileSize / 1024)) })}
                      </div>
                    </div>
                    <a
                      href={`/api/documents/${d.id}`}
                      className="link-underline text-xs text-ink-600"
                    >
                      {tDocs('download')}
                    </a>
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-5">
              <DocumentUploader citationId={citation.id} />
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

function FactBlock({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="rule-label mb-5">§ {title}</div>
      <dl className="divide-y divide-border border-t border-border">{children}</dl>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string | number | null | undefined }) {
  return (
    <div className="grid grid-cols-[12rem_1fr] items-baseline gap-4 py-3 md:grid-cols-[14rem_1fr]">
      <dt className="text-xs uppercase tracking-[0.16em] text-ink-400">{label}</dt>
      <dd className="text-sm text-ink-800">{value ?? <span className="text-ink-300">—</span>}</dd>
    </div>
  );
}
