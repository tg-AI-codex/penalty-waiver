import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/routing';

export async function CtaBlock() {
  const tLanding = await getTranslations('landing');

  return (
    <section className="bg-ink-900 py-section text-cream">
      <div className="container-narrow">
        <div className="grid gap-10 md:grid-cols-12 md:items-end">
          <div className="md:col-span-8">
            <div className="flex items-center gap-4 text-xs font-medium uppercase tracking-[0.22em] text-gold-500">
              <span className="inline-block h-px w-8 bg-gold-500/60" />
              {tLanding('eyebrow')}
            </div>
            <h2 className="mt-6 font-display text-display-xl font-normal leading-[1.05]">
              {tLanding('headline')
                .split('\n')
                .map((line, i) => (
                  <span key={i} className="block">
                    {line}
                  </span>
                ))}
            </h2>
          </div>
          <div className="md:col-span-4 md:text-right">
            <Link
              href="/register"
              className="group inline-flex items-center gap-2 border border-gold-500 bg-gold-500 px-6 py-3.5 text-sm font-medium text-ink-900 transition-colors hover:bg-gold-600 hover:border-gold-600"
            >
              {tLanding('ctaPrimary')}
              <span
                aria-hidden
                className="transition-transform duration-400 ease-out-expo group-hover:translate-x-1"
              >
                →
              </span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
