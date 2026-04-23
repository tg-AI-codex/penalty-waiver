'use client';

import { useState, useTransition } from 'react';
import { useRouter } from '@/i18n/routing';
import { adminOverrideCitationStatus } from '@/lib/admin-actions';
import { STATUS_ORDER } from '@/lib/citations/status';
import type { CitationStatus } from '@/db/schema';

interface OverrideStatusFormProps {
  citationId: string;
  currentStatus: CitationStatus;
}

export function OverrideStatusForm({ citationId, currentStatus }: OverrideStatusFormProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const data = new FormData(e.currentTarget);
    const toStatus = String(data.get('status') ?? '') as CitationStatus;
    const note = String(data.get('note') ?? '');

    startTransition(async () => {
      const result = await adminOverrideCitationStatus(
        citationId,
        toStatus,
        note || undefined,
      );
      if (!result.ok) {
        setError(result.error ?? 'Override failed');
        return;
      }
      router.refresh();
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3 text-sm">
      <label className="block">
        <span className="text-[0.7rem] uppercase tracking-wider text-ink-500">
          Target status
        </span>
        <select
          name="status"
          defaultValue={currentStatus}
          className="mt-1 w-full border border-border bg-surface px-3 py-2"
          required
        >
          {STATUS_ORDER.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="text-[0.7rem] uppercase tracking-wider text-ink-500">
          Note (optional)
        </span>
        <input
          type="text"
          name="note"
          placeholder="Why this override"
          className="mt-1 w-full border border-border bg-surface px-3 py-2"
          maxLength={500}
        />
      </label>
      {error && (
        <p className="border-l-2 border-danger bg-danger/5 px-3 py-2 text-xs text-danger">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="w-full border border-ink-900 bg-ink-900 px-4 py-2 text-xs text-cream hover:bg-ink-700 disabled:opacity-60"
      >
        {pending ? '…' : 'Override status'}
      </button>
    </form>
  );
}
