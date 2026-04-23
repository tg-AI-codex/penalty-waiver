import { useTranslations } from 'next-intl';
import { getTranslations } from 'next-intl/server';
import type { CitationStatus } from '@/db/schema';
import { STATUS_TONE } from '@/lib/citations/status';
import { cn } from '@/lib/cn';

const TONE_STYLES: Record<string, string> = {
  neutral: 'text-ink-600 before:bg-ink-400',
  in_progress: 'text-ink-800 before:bg-gold-500',
  won: 'text-success before:bg-success',
  lost: 'text-danger before:bg-danger',
  closed: 'text-ink-400 before:bg-ink-300',
};

interface StatusBadgeProps {
  status: CitationStatus;
  label: string;
  className?: string;
}

export function StatusBadge({ status, label, className }: StatusBadgeProps) {
  const tone = STATUS_TONE[status];
  return (
    <span
      className={cn(
        'relative inline-flex items-center gap-2 pl-3.5 text-xs font-medium uppercase tracking-[0.15em]',
        'before:absolute before:left-0 before:top-1/2 before:h-1.5 before:w-1.5 before:-translate-y-1/2',
        TONE_STYLES[tone],
        className,
      )}
    >
      {label}
    </span>
  );
}

/** Convenience for client components (translations via useTranslations). */
export function ClientStatusBadge({ status, className }: { status: CitationStatus; className?: string }) {
  const t = useTranslations('citation.status');
  return <StatusBadge status={status} label={t(status)} className={className} />;
}

/** Convenience for server components (async getTranslations). */
export async function ServerStatusBadge({
  status,
  className,
}: {
  status: CitationStatus;
  className?: string;
}) {
  const t = await getTranslations('citation.status');
  return <StatusBadge status={status} label={t(status)} className={className} />;
}
