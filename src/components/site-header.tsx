import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import { LocaleSwitcher } from './locale-switcher';
import { Wordmark } from './wordmark';
import { LogoutButton } from './logout-button';
import { currentUser } from '@/lib/auth';

export async function SiteHeader() {
  const tNav = await getTranslations('nav');
  const user = await currentUser();

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-surface/85 backdrop-blur-md">
      <div className="container-narrow flex h-16 items-center justify-between gap-6">
        <Link href="/" className="flex items-center gap-2 text-ink-900" aria-label="Home">
          <Wordmark />
        </Link>

        <nav
          className="hidden items-center gap-8 text-sm text-ink-500 md:flex"
          aria-label="Primary"
        >
          {!user && (
            <>
              <Link href="/#process" className="link-underline transition-colors hover:text-ink-800">
                {tNav('process')}
              </Link>
              <Link href="/#how" className="link-underline transition-colors hover:text-ink-800">
                {tNav('howItWorks')}
              </Link>
              <Link href="/#faq" className="link-underline transition-colors hover:text-ink-800">
                {tNav('faq')}
              </Link>
            </>
          )}
        </nav>

        <div className="flex items-center gap-5">
          <LocaleSwitcher />
          <div className="hidden h-5 w-px bg-border md:block" />
          {user ? (
            <>
              <Link
                href="/dashboard"
                className="hidden text-sm text-ink-700 transition-colors hover:text-ink-900 md:inline"
              >
                {tNav('dashboard')}
              </Link>
              <LogoutButton label={tNav('logout')} />
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="hidden text-sm text-ink-600 transition-colors hover:text-ink-900 md:inline"
              >
                {tNav('login')}
              </Link>
              <Link
                href="/register"
                className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap border border-ink-900 bg-ink-900 px-3 py-2 text-xs text-cream transition-all hover:bg-ink-700 md:px-4 md:text-sm"
              >
                <span className="md:hidden">{tNav('registerShort')}</span>
                <span className="hidden md:inline">{tNav('register')}</span>
                <span aria-hidden>→</span>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
