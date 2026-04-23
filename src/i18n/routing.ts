import { defineRouting } from 'next-intl/routing';
import { createNavigation } from 'next-intl/navigation';

export const routing = defineRouting({
  locales: ['en', 'zh-CN', 'zh-TW'] as const,
  defaultLocale: 'zh-CN',
  localePrefix: 'always',
});

export type Locale = (typeof routing.locales)[number];

export function isSupportedLocale(candidate: unknown): candidate is Locale {
  return (
    typeof candidate === 'string' &&
    (routing.locales as readonly string[]).includes(candidate)
  );
}

export const { Link, redirect, usePathname, useRouter, getPathname } =
  createNavigation(routing);
