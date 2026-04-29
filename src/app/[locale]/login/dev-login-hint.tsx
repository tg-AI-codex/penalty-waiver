'use client';

import { useState, useTransition } from 'react';
import { useRouter } from '@/i18n/routing';
import { loginAction } from '@/lib/auth-actions';

/**
 * Dev-only credential hint on the login page. Shows the seeded test
 * account and offers one-click sign-in. Hidden in production builds
 * via the NODE_ENV guard below — never ships publicly.
 */
export function DevLoginHint() {
  if (process.env.NODE_ENV !== 'development') return null;

  return <Inner />;
}

function Inner() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const email = 'admin@demo.com';
  const password = 'Demo1234!';

  function onQuickSignIn() {
    setError(null);
    startTransition(async () => {
      const result = await loginAction({ email, password });
      if (!result.ok) {
        setError(result.error ?? 'Sign-in failed');
        return;
      }
      router.push('/dashboard');
      router.refresh();
    });
  }

  return (
    <aside
      role="note"
      aria-label="Test account (development only)"
      className="mb-10 border border-gold-500/40 bg-gold-50 p-4 text-xs"
    >
      <div className="flex items-center gap-2 font-medium uppercase tracking-[0.18em] text-gold-700">
        <span aria-hidden className="inline-block h-1.5 w-1.5 bg-gold-600" />
        Test account · dev only
      </div>
      <dl className="mt-3 grid grid-cols-[5rem_1fr] items-baseline gap-y-1">
        <dt className="uppercase tracking-[0.16em] text-ink-500">email</dt>
        <dd>
          <code className="select-all font-mono text-[0.75rem] tabular-nums text-ink-900">
            {email}
          </code>
        </dd>
        <dt className="uppercase tracking-[0.16em] text-ink-500">password</dt>
        <dd>
          <code className="select-all font-mono text-[0.75rem] tabular-nums text-ink-900">
            {password}
          </code>
        </dd>
      </dl>
      <div className="mt-4 flex items-center gap-3">
        <button
          type="button"
          onClick={onQuickSignIn}
          disabled={pending}
          className="inline-flex items-center gap-1.5 border border-ink-900 bg-ink-900 px-3 py-1.5 text-[0.7rem] text-cream transition-colors hover:bg-ink-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? '…' : 'Sign in as demo admin'}
          <span aria-hidden>→</span>
        </button>
        <span className="text-ink-500">
          or copy the values above and sign in manually
        </span>
      </div>
      {error && (
        <p className="mt-3 border-l-2 border-danger bg-danger/5 px-3 py-1.5 text-[0.7rem] text-danger">
          {error}
        </p>
      )}
    </aside>
  );
}
