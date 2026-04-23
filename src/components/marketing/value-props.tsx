import { getTranslations } from 'next-intl/server';

type ValueKey = 'rigor' | 'bilingual' | 'traceable' | 'private';

const ORDER: ValueKey[] = ['rigor', 'bilingual', 'traceable', 'private'];

const ICONS: Record<ValueKey, React.ReactNode> = {
  rigor: <IconScales />,
  bilingual: <IconBilingual />,
  traceable: <IconTimeline />,
  private: <IconLock />,
};

export async function ValueProps() {
  const t = await getTranslations('landing');

  return (
    <section id="how" className="py-section">
      <div className="container-narrow">
        <div className="rule-label mb-10">§ {t('valueTitle')}</div>

        <div className="grid gap-x-10 gap-y-14 md:grid-cols-2">
          {ORDER.map((key) => (
            <article key={key} className="group">
              <div className="mb-5 text-ink-800 transition-colors group-hover:text-gold-600">
                {ICONS[key]}
              </div>
              <h3 className="font-display text-2xl font-normal leading-tight text-ink-900">
                {t(`values.${key}.title`)}
              </h3>
              <p className="mt-3 max-w-[32ch] font-serif-sc text-[0.975rem] leading-[1.75] text-ink-600">
                {t(`values.${key}.body`)}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function IconScales() {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden>
      <path d="M16 4 V28" stroke="currentColor" strokeWidth="1.2" />
      <path d="M6 10 H26" stroke="currentColor" strokeWidth="1.2" />
      <path d="M6 10 L2 20 A4 4 0 0 0 10 20 Z" stroke="currentColor" strokeWidth="1" fill="none" />
      <path d="M26 10 L22 20 A4 4 0 0 0 30 20 Z" stroke="currentColor" strokeWidth="1" fill="none" />
      <rect x="12" y="27" width="8" height="1.5" fill="currentColor" />
    </svg>
  );
}

function IconBilingual() {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden>
      <text x="3" y="16" fontFamily="Source Serif 4, Georgia, serif" fontSize="14" fill="currentColor">A</text>
      <text x="17" y="26" fontFamily="Noto Serif SC, serif" fontSize="14" fill="currentColor">文</text>
      <path d="M2 29 H30" stroke="currentColor" strokeWidth="0.8" />
    </svg>
  );
}

function IconTimeline() {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden>
      <line x1="4" y1="16" x2="28" y2="16" stroke="currentColor" strokeWidth="1" />
      <circle cx="7" cy="16" r="2.5" stroke="currentColor" strokeWidth="1" fill="oklch(98% 0.005 85)" />
      <circle cx="16" cy="16" r="2.5" stroke="currentColor" strokeWidth="1" fill="oklch(58% 0.12 75)" />
      <circle cx="25" cy="16" r="2.5" stroke="currentColor" strokeWidth="1" fill="oklch(98% 0.005 85)" />
      <line x1="7" y1="10" x2="7" y2="6" stroke="currentColor" strokeWidth="0.8" />
      <line x1="16" y1="10" x2="16" y2="4" stroke="currentColor" strokeWidth="0.8" />
      <line x1="25" y1="10" x2="25" y2="8" stroke="currentColor" strokeWidth="0.8" />
    </svg>
  );
}

function IconLock() {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden>
      <rect x="6" y="14" width="20" height="14" stroke="currentColor" strokeWidth="1" fill="none" />
      <path d="M10 14 V10 A6 6 0 0 1 22 10 V14" stroke="currentColor" strokeWidth="1" fill="none" />
      <circle cx="16" cy="21" r="1.6" fill="currentColor" />
      <line x1="16" y1="22.6" x2="16" y2="25" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}
