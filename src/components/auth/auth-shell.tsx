import { getTranslations } from 'next-intl/server';

export async function AuthShell({
  title,
  sub,
  children,
  footer,
}: {
  title: string;
  sub: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  const tMeta = await getTranslations('meta');

  return (
    <div className="relative grid min-h-[calc(100vh-4rem)] md:grid-cols-2">
      {/* Editorial panel */}
      <aside className="relative hidden flex-col justify-between overflow-hidden border-r border-border bg-cream paper md:flex">
        <div className="px-16 pt-20">
          <div className="flex items-center gap-4 text-xs font-medium uppercase tracking-[0.22em] text-ink-500">
            <span className="inline-block h-px w-8 bg-ink-300" />
            {tMeta('tagline')}
          </div>
          <h2 className="mt-10 max-w-sm font-display text-display-md font-normal leading-[1.1] text-ink-900">
            申诉的每一字,
            <br />
            皆有法理根据。
          </h2>
          <p className="mt-6 max-w-md font-serif-sc text-[0.95rem] leading-[1.8] text-ink-600">
            本平台依照《加州车辆法典》(CVC) §§ 40902–40903 书面裁决程序,协助您按法院收案标准整理事实、证据与法律依据。
          </p>
        </div>

        <figure className="px-16 pb-20">
          <blockquote className="border-l-2 border-gold-500 pl-6 font-display text-lg italic leading-[1.6] text-ink-700">
            &ldquo;Due process is perhaps the most majestic concept in our whole constitutional system.&rdquo;
          </blockquote>
          <figcaption className="mt-4 text-xs uppercase tracking-[0.2em] text-ink-400">
            — Justice William O. Douglas
          </figcaption>
        </figure>
      </aside>

      {/* Form panel */}
      <section className="flex items-center justify-center bg-surface px-6 py-16 md:px-10 md:py-24">
        <div className="w-full max-w-sm">
          <div className="rule-label mb-6">§ {sub}</div>
          <h1 className="font-display text-display-md font-normal leading-tight text-ink-900">
            {title}
          </h1>
          <div className="mt-10">{children}</div>
          <div className="mt-8 text-sm text-ink-500">{footer}</div>
        </div>
      </section>
    </div>
  );
}
