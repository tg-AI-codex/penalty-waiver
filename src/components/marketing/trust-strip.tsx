import { getTranslations } from 'next-intl/server';

export async function TrustStrip() {
  const t = await getTranslations('landing');
  const items = t.raw('trustStrip') as string[];

  return (
    <section
      aria-label={t('trustStripTitle')}
      className="border-y border-border bg-surface"
    >
      <div className="container-narrow py-8 md:py-7">
        <div className="flex flex-col gap-4 text-xs text-ink-500 md:flex-row md:items-center md:gap-10">
          <span className="shrink-0 font-medium uppercase tracking-[0.22em]">
            {t('trustStripTitle')}
          </span>
          <span className="hidden h-4 w-px bg-border md:block" />
          <ul className="flex flex-1 flex-wrap items-center gap-x-6 gap-y-2 text-ink-600 md:gap-x-8">
            {items.map((item) => (
              <li key={item} className="tabular-nums">
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
