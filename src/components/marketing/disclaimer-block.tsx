import { getTranslations } from 'next-intl/server';

export async function DisclaimerBlock() {
  const t = await getTranslations('landing');

  return (
    <section className="border-t border-border bg-cream-100 py-20">
      <div className="container-prose">
        <div className="rule-label mb-6">§ {t('disclaimerTitle')}</div>
        <p className="font-serif-sc text-[0.95rem] leading-[1.8] text-ink-500">
          {t('disclaimer')}
        </p>
      </div>
    </section>
  );
}
