import { getTranslations } from 'next-intl/server';

type Step = { num: string; title: string; body: string };

export async function ProcessSection() {
  const t = await getTranslations('landing');
  const steps = t.raw('steps') as Step[];

  return (
    <section id="process" className="border-t border-border bg-cream-100 py-section">
      <div className="container-narrow">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-4">
            <div className="rule-label mb-8">§ {t('processTitle')}</div>
            <h2 className="font-display text-display-lg font-normal leading-[1.05] text-ink-900">
              {t('processTitle')}
            </h2>
            <p className="mt-6 max-w-sm font-serif-sc text-base leading-[1.75] text-ink-600">
              {t('processSub')}
            </p>
          </div>

          <ol className="md:col-span-8">
            {steps.map((step, i) => (
              <li
                key={step.num}
                className="group relative grid grid-cols-[4rem_1fr] gap-8 border-t border-border py-10 first:border-t-0 first:pt-0 md:grid-cols-[6rem_1fr]"
              >
                <span
                  aria-hidden
                  className="roman-numeral font-display text-display-md leading-none text-ink-200 transition-colors duration-400 group-hover:text-gold-500"
                >
                  {step.num}
                </span>
                <div>
                  <h3 className="font-display text-xl font-normal text-ink-900 md:text-2xl">
                    {step.title}
                  </h3>
                  <p className="mt-3 max-w-[38ch] font-serif-sc text-base leading-[1.75] text-ink-600">
                    {step.body}
                  </p>
                </div>
                {i < steps.length - 1 && (
                  <span
                    aria-hidden
                    className="absolute bottom-0 left-0 h-px w-full bg-border"
                  />
                )}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
