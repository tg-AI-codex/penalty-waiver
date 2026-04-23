'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useRouter, usePathname } from '@/i18n/routing';
import { routing } from '@/i18n/routing';
import { useTransition } from 'react';

const LOCALE_LABELS: Record<string, string> = {
  en: 'EN',
  'zh-CN': '简',
  'zh-TW': '繁',
};

export function LocaleSwitcher() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const t = useTranslations('common');
  const [, startTransition] = useTransition();

  return (
    <div
      className="flex items-center gap-0 font-sans text-xs tracking-wider"
      aria-label={t('language')}
    >
      {routing.locales.map((lc, i) => {
        const active = lc === locale;
        return (
          <span key={lc} className="flex items-center">
            {i > 0 && <span className="px-1.5 text-ink-200">·</span>}
            <button
              type="button"
              onClick={() => {
                startTransition(() => {
                  router.replace(pathname, { locale: lc });
                });
              }}
              className={
                active
                  ? 'font-medium text-ink-800'
                  : 'text-ink-400 transition-colors hover:text-ink-700'
              }
              aria-current={active ? 'true' : undefined}
            >
              {LOCALE_LABELS[lc]}
            </button>
          </span>
        );
      })}
    </div>
  );
}
