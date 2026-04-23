'use client';

import { useState, useTransition } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/routing';
import { Field } from '@/components/ui/field';
import { Button } from '@/components/ui/button';
import { createCitation } from '@/lib/citations/actions';

export function NewCitationForm() {
  const t = useTranslations('citation');
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [pending, startTransition] = useTransition();

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const form = e.currentTarget;
    const fd = new FormData(form);

    // Replace stock file input entries with the actual File array.
    fd.delete('photos');
    for (const f of files) fd.append('photos', f);

    startTransition(async () => {
      const result = await createCitation(fd);
      if (!result.ok) {
        setError(result.error ?? 'Failed to create');
        return;
      }
      if (result.data?.id) {
        router.push(
          `/dashboard/citations/${result.data.id}` as `/dashboard/citations/${string}`,
        );
      } else {
        router.push('/dashboard');
      }
      router.refresh();
    });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-14">
      <Section title={t('sections.citation')}>
        <Field name="citationNumber" label={t('fields.citationNumber')} />
        <Field name="violationCode" label={t('fields.violationCode')} />
        <Field name="violationDescription" label={t('fields.violationDescription')} />
        <div className="grid gap-6 md:grid-cols-2">
          <Field type="date" name="violationDate" label={t('fields.violationDate')} />
          <Field name="violationTime" label={t('fields.violationTime')} placeholder="e.g. 14:30" />
        </div>
        <Field name="violationLocation" label={t('fields.violationLocation')} />
      </Section>

      <Section title={t('sections.officer')}>
        <div className="grid gap-6 md:grid-cols-2">
          <Field name="officerName" label={t('fields.officerName')} />
          <Field name="officerBadge" label={t('fields.officerBadge')} />
        </div>
        <Field name="agency" label={t('fields.agency')} />
      </Section>

      <Section title={t('sections.court')}>
        <Field name="courtName" label={t('fields.courtName')} />
        <Field name="courtAddress" label={t('fields.courtAddress')} />
      </Section>

      <Section title={t('sections.financial')}>
        <div className="grid gap-6 md:grid-cols-2">
          <Field
            name="fineAmount"
            label={t('fields.fineAmount')}
            placeholder="238.00"
            inputMode="decimal"
          />
          <Field type="date" name="dueDate" label={t('fields.dueDate')} />
        </div>
      </Section>

      <Section title={t('sections.vehicle')}>
        <div className="grid gap-6 md:grid-cols-2">
          <Field name="licensePlate" label={t('fields.licensePlate')} />
          <Field name="driverLicenseNumber" label={t('fields.driverLicenseNumber')} />
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <Field name="vehicleMake" label={t('fields.vehicleMake')} />
          <Field name="vehicleModel" label={t('fields.vehicleModel')} />
        </div>
      </Section>

      <Section title={t('sections.upload')}>
        <FileDropzone files={files} setFiles={setFiles} />
      </Section>

      <Section title={t('sections.notes')}>
        <label className="flex flex-col gap-2">
          <span className="text-xs font-medium uppercase tracking-[0.18em] text-ink-500">
            {t('fields.notes')}
          </span>
          <textarea
            name="notes"
            rows={5}
            className="border border-border bg-transparent p-3 text-sm leading-relaxed text-ink-900 placeholder:text-ink-300 transition-colors focus:border-ink-900 focus:outline-none focus:ring-0"
          />
        </label>
      </Section>

      {error && (
        <p className="border-l-2 border-danger bg-danger/5 px-3 py-2 text-xs text-danger">
          {error}
        </p>
      )}

      <div className="flex items-center gap-4 border-t border-border pt-8">
        <Button type="submit" variant="primary" size="lg" disabled={pending}>
          {pending ? '…' : t('actions.save')}
          <span aria-hidden>→</span>
        </Button>
      </div>
    </form>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <div className="rule-label mb-6">§ {title}</div>
      <div className="grid gap-6">{children}</div>
    </section>
  );
}

function FileDropzone({
  files,
  setFiles,
}: {
  files: File[];
  setFiles: (f: File[]) => void;
}) {
  const t = useTranslations('citation');
  return (
    <div className="space-y-3">
      <label className="flex cursor-pointer flex-col items-center justify-center gap-3 border border-dashed border-border bg-cream-100/50 px-8 py-10 text-center transition-colors hover:border-ink-400 hover:bg-cream-100">
        <span className="text-xs uppercase tracking-[0.18em] text-ink-500">
          {t('uploadCta')} · {t('uploadMultiple')}
        </span>
        <span className="text-xs text-ink-400">{t('uploadHint')}</span>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp,image/heic,application/pdf"
          multiple
          className="sr-only"
          onChange={(e) => {
            const picked = Array.from(e.target.files ?? []);
            setFiles([...files, ...picked]);
          }}
        />
      </label>
      {files.length > 0 && (
        <ul className="space-y-1.5 text-xs tabular-nums">
          {files.map((f, i) => (
            <li
              key={`${f.name}-${i}`}
              className="flex items-center justify-between border-b border-border py-2 text-ink-600"
            >
              <span className="truncate pr-3">{f.name}</span>
              <span className="shrink-0 text-ink-400">
                {Math.max(1, Math.round(f.size / 1024)).toLocaleString()} KB
              </span>
              <button
                type="button"
                onClick={() => setFiles(files.filter((_, j) => j !== i))}
                className="ml-3 shrink-0 text-ink-400 hover:text-danger"
                aria-label="Remove"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
