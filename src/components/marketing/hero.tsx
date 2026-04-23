import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/routing';

export async function Hero() {
  const t = await getTranslations('landing');

  return (
    <section className="relative overflow-hidden bg-cream paper">
      <div className="container-narrow relative pt-24 pb-28 md:pt-32 md:pb-36">
        <div className="grid gap-12 md:grid-cols-12 md:gap-14 lg:gap-20">
          {/* Left — editorial column */}
          <div className="md:col-span-8">
            <div className="flex items-center gap-4 text-xs font-medium uppercase tracking-[0.22em] text-ink-500 animate-fade-in">
              <span className="inline-block h-px w-8 bg-ink-300" />
              {t('eyebrow')}
            </div>

            <h1 className="mt-8 font-display text-display-2xl font-normal text-ink-900 animate-fade-rise">
              {t('headline').split('\n').map((line, i) => (
                <span key={i} className="block">
                  {line}
                </span>
              ))}
            </h1>

            <p
              className="mt-10 max-w-[36rem] font-serif-sc text-lg leading-[1.7] text-ink-600 animate-fade-rise"
              style={{ animationDelay: '120ms' }}
            >
              {t('sub')}
            </p>

            <div
              className="mt-12 flex flex-wrap items-center gap-x-6 gap-y-4 animate-fade-rise"
              style={{ animationDelay: '240ms' }}
            >
              <Link
                href="/register"
                className="group inline-flex items-center gap-2 bg-ink-900 px-6 py-3.5 text-sm text-cream transition-all hover:bg-ink-700"
              >
                {t('ctaPrimary')}
                <span
                  aria-hidden
                  className="transition-transform duration-400 ease-out-expo group-hover:translate-x-1"
                >
                  →
                </span>
              </Link>
              <Link
                href="/#process"
                className="link-underline text-sm text-ink-700 hover:text-ink-900"
              >
                {t('ctaSecondary')} ↓
              </Link>
            </div>
          </div>

          {/* Right — documentary sidebar */}
          <aside className="md:col-span-4">
            <div
              className="sticky top-24 border-l border-border pl-6 animate-fade-in"
              style={{ animationDelay: '360ms' }}
            >
              <CaseSlip />
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}

/**
 * A stylized mock of a case record, rendered as typography.
 * Reinforces the "professional, document-first" feel without a photographic image.
 */
function CaseSlip() {
  return (
    <figure
      role="img"
      aria-label="Illustrative case record"
      className="select-none"
    >
      <div className="text-[0.65rem] font-medium uppercase tracking-[0.2em] text-ink-400">
        Superior Court of California
      </div>
      <div className="mt-1 text-[0.65rem] uppercase tracking-[0.2em] text-ink-400">
        County of Santa Clara
      </div>

      <div className="mt-6 flex items-baseline justify-between border-b border-border pb-2">
        <span className="text-[0.65rem] uppercase tracking-[0.18em] text-ink-400">
          Matter
        </span>
        <span className="font-display text-xs tabular-nums text-ink-700">
          No. TR-20260418-001
        </span>
      </div>

      <dl className="mt-4 space-y-3 text-[0.78rem] tabular-nums">
        <Row k="Citation" v="CA‑22A17346" />
        <Row k="Code" v="VC § 22350" />
        <Row k="Issued" v="2026‑03‑14" />
        <Row k="Respondent" v="Zhang, Wei" />
        <Row k="Plea" v="Not guilty" />
      </dl>

      <div className="mt-6 border-t border-border pt-4">
        <div className="rule-label text-[0.6rem]">Filing</div>
        <div className="mt-2 font-display text-[0.95rem] leading-snug text-ink-800">
          Declaration contesting citation
          <br />
          pursuant to CVC § 40902
        </div>
      </div>

      <div className="mt-6 flex items-center gap-3 text-[0.65rem] uppercase tracking-[0.18em] text-gold-600">
        <span className="inline-block h-1.5 w-1.5 bg-gold-500" />
        Dismissed — 2026‑04‑02
      </div>
    </figure>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <dt className="text-[0.65rem] uppercase tracking-[0.18em] text-ink-400">{k}</dt>
      <dd className="text-ink-800">{v}</dd>
    </div>
  );
}
