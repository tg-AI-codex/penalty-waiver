'use client';

import { useState, useTransition } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/routing';
import { changeCitationStatus } from '@/lib/citations/actions';
import { nextStatusOptions } from '@/lib/citations/status';
import type { CitationStatus } from '@/db/schema';

interface Props {
  citationId: string;
  current: CitationStatus;
}

export function StatusChanger({ citationId, current }: Props) {
  const t = useTranslations('citation');
  const tStatus = useTranslations('citation.status');
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const options = nextStatusOptions(current);
  if (options.length === 0) {
    return <span className="text-xs text-ink-400">{tStatus('closed')}</span>;
  }

  function applyChange(next: CitationStatus) {
    setError(null);
    startTransition(async () => {
      const result = await changeCitationStatus(citationId, next);
      if (!result.ok) {
        setError(result.error ?? 'Failed');
        return;
      }
      setOpen(false);
      router.refresh();
    });
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-1 border border-border bg-transparent px-3 py-1.5 text-xs uppercase tracking-[0.14em] text-ink-600 transition-colors hover:border-ink-900 hover:text-ink-900"
        disabled={pending}
      >
        {t('actions.changeStatus')}
        <span aria-hidden className="text-ink-400">▾</span>
      </button>
      {open && (
        <ul className="absolute right-0 top-full z-20 mt-2 w-60 border border-border bg-surface shadow-sm">
          {options.map((opt) => (
            <li key={opt}>
              <button
                type="button"
                onClick={() => applyChange(opt)}
                disabled={pending}
                className="w-full border-b border-border px-4 py-3 text-left text-sm text-ink-700 last:border-b-0 hover:bg-cream-100 disabled:opacity-50"
              >
                {tStatus(opt)}
              </button>
            </li>
          ))}
        </ul>
      )}
      {error && <p className="mt-2 text-xs text-danger">{error}</p>}
    </div>
  );
}
