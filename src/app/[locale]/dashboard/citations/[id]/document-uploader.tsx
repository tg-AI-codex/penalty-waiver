'use client';

import { useState, useTransition } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/routing';
import { uploadCitationDocument } from '@/lib/citations/actions';
import type { DocumentKind } from '@/db/schema';

const KINDS: DocumentKind[] = [
  'citation_photo',
  'evidence',
  'court_letter',
  'appeal_draft',
  'submitted_appeal',
  'other',
];

export function DocumentUploader({ citationId }: { citationId: string }) {
  const t = useTranslations('citation');
  const tKind = useTranslations('citation.documentKind');
  const router = useRouter();
  const [kind, setKind] = useState<DocumentKind>('evidence');
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function submit() {
    if (!file) return;
    setError(null);
    const fd = new FormData();
    fd.set('kind', kind);
    fd.set('file', file);

    startTransition(async () => {
      const result = await uploadCitationDocument(citationId, fd);
      if (!result.ok) {
        setError(result.error ?? 'Upload failed');
        return;
      }
      setFile(null);
      router.refresh();
    });
  }

  return (
    <div className="space-y-2 border-t border-border pt-4">
      <div className="flex flex-wrap items-center gap-2">
        <select
          value={kind}
          onChange={(e) => setKind(e.target.value as DocumentKind)}
          className="border border-border bg-transparent px-2 py-1.5 text-xs text-ink-700 focus:border-ink-900 focus:outline-none"
        >
          {KINDS.map((k) => (
            <option key={k} value={k}>
              {tKind(k)}
            </option>
          ))}
        </select>
        <label className="cursor-pointer border border-border px-3 py-1.5 text-xs text-ink-700 hover:border-ink-900">
          {t('uploadCta')}
          <input
            type="file"
            className="sr-only"
            accept="image/jpeg,image/png,image/webp,image/heic,application/pdf"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          />
        </label>
        {file && (
          <span className="text-xs text-ink-500">
            {file.name} · {Math.max(1, Math.round(file.size / 1024)).toLocaleString()} KB
          </span>
        )}
        <button
          type="button"
          onClick={submit}
          disabled={!file || pending}
          className="border border-ink-900 bg-ink-900 px-3 py-1.5 text-xs text-cream hover:bg-ink-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {pending ? '…' : t('actions.uploadDoc')}
        </button>
      </div>
      {error && <p className="text-xs text-danger">{error}</p>}
    </div>
  );
}
