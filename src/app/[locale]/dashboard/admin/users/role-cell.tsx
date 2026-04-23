'use client';

import { useState, useTransition } from 'react';
import { useRouter } from '@/i18n/routing';
import { adminSetUserRole } from '@/lib/admin-actions';
import type { UserRole } from '@/db/schema';

const ROLE_OPTIONS: UserRole[] = ['user', 'staff', 'admin'];

export function RoleCell({
  userId,
  current,
}: {
  userId: string;
  current: UserRole;
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function onChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const next = e.target.value as UserRole;
    if (next === current) return;
    if (!window.confirm(`Change role to "${next}"?`)) {
      e.target.value = current;
      return;
    }
    setError(null);
    startTransition(async () => {
      const result = await adminSetUserRole(userId, next);
      if (!result.ok) {
        setError(result.error ?? 'Failed');
        e.target.value = current;
        return;
      }
      router.refresh();
    });
  }

  return (
    <div>
      <select
        defaultValue={current}
        disabled={pending}
        onChange={onChange}
        className="border border-border bg-surface px-2 py-1 text-xs"
      >
        {ROLE_OPTIONS.map((r) => (
          <option key={r} value={r}>
            {r}
          </option>
        ))}
      </select>
      {error && <p className="mt-1 text-[0.65rem] text-danger">{error}</p>}
    </div>
  );
}
