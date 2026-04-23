'use client';

import { useState, useTransition } from 'react';
import { useRouter } from '@/i18n/routing';
import { adminMarkOrderRefunded } from '@/lib/admin-actions';

export function RefundButton({ orderId }: { orderId: string }) {
  const router = useRouter();
  const [err, setErr] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function onClick() {
    if (
      !window.confirm(
        'Mark this order as refunded? This also revokes the PDF unlock for the citation.',
      )
    ) {
      return;
    }
    setErr(null);
    startTransition(async () => {
      const result = await adminMarkOrderRefunded(orderId);
      if (!result.ok) {
        setErr(result.error ?? 'Refund failed');
        return;
      }
      router.refresh();
    });
  }

  return (
    <div>
      <button
        type="button"
        onClick={onClick}
        disabled={pending}
        className="border border-danger/60 px-3 py-1 text-[0.65rem] uppercase tracking-wider text-danger hover:bg-danger hover:text-cream disabled:opacity-60"
      >
        {pending ? '…' : 'Mark refunded'}
      </button>
      {err && <p className="mt-1 text-[0.65rem] text-danger">{err}</p>}
    </div>
  );
}
