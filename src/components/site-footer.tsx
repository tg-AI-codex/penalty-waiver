import { Children } from 'react';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/routing';

export async function SiteFooter() {
  const tFooter = await getTranslations('common.footer');
  const tMeta = await getTranslations('meta');
  const tNav = await getTranslations('nav');
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-border bg-cream-100">
      <div className="container-narrow grid gap-10 py-16 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <div className="font-display text-xl tracking-tight text-ink-900">
            {tMeta('siteName')}
          </div>
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-ink-500">
            {tMeta('description')}
          </p>
        </div>

        <FooterColumn title={tFooter('productSection')}>
          <Link href="/#process" className="link-underline">
            {tNav('process')}
          </Link>
          <Link href="/#how" className="link-underline">
            {tNav('howItWorks')}
          </Link>
          <Link href="/#faq" className="link-underline">
            {tNav('faq')}
          </Link>
        </FooterColumn>

        <FooterColumn title={tFooter('companySection')}>
          <Link href="/about" className="link-underline">
            {tFooter('about')}
          </Link>
          <Link href="/contact" className="link-underline">
            {tFooter('contact')}
          </Link>
        </FooterColumn>

        <FooterColumn title={tFooter('legalSection')}>
          <Link href="/terms" className="link-underline">
            {tFooter('terms')}
          </Link>
          <Link href="/privacy" className="link-underline">
            {tFooter('privacy')}
          </Link>
          <Link href="/disclaimer" className="link-underline">
            {tFooter('disclaimer')}
          </Link>
        </FooterColumn>
      </div>

      <div className="border-t border-border/60">
        <div className="container-narrow flex flex-col gap-2 py-6 text-xs text-ink-400 md:flex-row md:items-center md:justify-between">
          <span>© {year} {tMeta('siteName')}</span>
          <span className="italic">{tFooter('copyright')}</span>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="text-xs font-medium uppercase tracking-[0.18em] text-ink-500">
        {title}
      </div>
      <ul className="mt-4 space-y-2.5 text-sm text-ink-700">
        {Children.map(children, (child, i) => (
          <li key={i}>{child}</li>
        ))}
      </ul>
    </div>
  );
}
