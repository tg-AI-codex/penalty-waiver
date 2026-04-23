'use client';

import { useTransition } from 'react';
import { useRouter } from '@/i18n/routing';
import { logoutAction } from '@/lib/auth-actions';

export function LogoutButton({ label }: { label: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function logout() {
    startTransition(async () => {
      await logoutAction();
      router.push('/');
      router.refresh();
    });
  }

  return (
    <button
      type="button"
      onClick={logout}
      disabled={pending}
      className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap border border-border bg-transparent px-3 py-2 text-xs text-ink-700 transition-colors hover:border-ink-900 hover:text-ink-900 md:px-4 md:text-sm"
    >
      {pending ? '…' : label}
    </button>
  );
}
