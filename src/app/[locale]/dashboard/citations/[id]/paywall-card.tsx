'use client';

import { useState, useTransition } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { createCheckoutForCitation } from '@/lib/checkout-actions';

interface PaywallCardProps {
  citationId: string;
  unlocked: boolean;
  stripeConfigured: boolean;
  priceFormatted: string;
  /** Show the success banner when arriving from Stripe `?unlock=success`. */
  initialBanner?: 'success' | 'cancel' | 'pending';
}

export function PaywallCard({
  citationId,
  unlocked,
  stripeConfigured,
  priceFormatted,
  initialBanner,
}: PaywallCardProps) {
  const t = useTranslations('citation.paywall');
  const locale = useLocale();
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function onUnlock() {
    setError(null);
    startTransition(async () => {
      const result = await createCheckoutForCitation(citationId, locale);
      if (!result.ok || !result.url) {
        setError(result.error ?? 'Checkout failed');
        return;
      }
      window.location.href = result.url;
    });
  }

  const pdfPreviewUrl = `/api/citations/${citationId}/pdf?preview=1`;
  const pdfCleanUrl = `/api/citations/${citationId}/pdf`;

  return (
    <div>
      <div className="rule-label mb-4">§ {t('title')}</div>

      {initialBanner === 'success' && !unlocked && (
        <Banner tone="pending">{t('processing')}</Banner>
      )}
      {initialBanner === 'success' && unlocked && (
        <Banner tone="success">{t('successBanner')}</Banner>
      )}
      {initialBanner === 'cancel' && (
        <Banner tone="cancel">{t('cancelBanner')}</Banner>
      )}

      <div className="border border-border bg-cream-100/40 p-6">
        <div className="flex items-center justify-between">
          <span className="text-[0.7rem] font-medium uppercase tracking-[0.2em] text-ink-500">
            {unlocked ? t('unlockedLabel') : t('lockedLabel')}
          </span>
          {unlocked ? (
            <span className="inline-block h-1.5 w-1.5 bg-success" aria-hidden />
          ) : (
            <span className="inline-block h-1.5 w-1.5 bg-gold-500" aria-hidden />
          )}
        </div>

        <p className="mt-4 font-serif-sc text-[0.95rem] leading-[1.75] text-ink-700">
          {unlocked ? t('descUnlocked') : t('descLocked')}
        </p>

        {!unlocked && !stripeConfigured && (
          <p className="mt-4 border-l-2 border-warning bg-warning/5 px-3 py-2 text-xs text-ink-600">
            {t('configMissing')}
          </p>
        )}

        {error && (
          <p className="mt-4 border-l-2 border-danger bg-danger/5 px-3 py-2 text-xs text-danger">
            {t('errorBanner', { reason: error })}
          </p>
        )}

        <div className="mt-6 flex flex-wrap gap-3">
          <a
            href={unlocked ? pdfCleanUrl : pdfPreviewUrl}
            target="_blank"
            rel="noopener"
            className="inline-flex items-center gap-2 border border-ink-900 px-4 py-2.5 text-xs text-ink-900 transition-colors hover:bg-ink-900 hover:text-cream"
          >
            {unlocked ? t('downloadCta') : t('previewCta')}
            <span aria-hidden>↗</span>
          </a>

          {!unlocked && (
            <button
              type="button"
              onClick={onUnlock}
              disabled={pending || !stripeConfigured}
              className="inline-flex items-center gap-2 border border-gold-500 bg-gold-500 px-4 py-2.5 text-xs font-medium text-ink-900 transition-colors hover:bg-gold-600 hover:border-gold-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {pending ? '…' : t('unlockCta', { price: priceFormatted })}
              <span aria-hidden>→</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function Banner({
  tone,
  children,
}: {
  tone: 'success' | 'cancel' | 'pending';
  children: React.ReactNode;
}) {
  const color =
    tone === 'success' ? 'border-success text-success' :
    tone === 'cancel'  ? 'border-warning text-warning' :
                         'border-ink-400 text-ink-500';
  return (
    <div
      className={`mb-5 border-l-2 ${color} bg-cream-100 px-4 py-3 text-sm`}
      role="status"
    >
      {children}
    </div>
  );
}
