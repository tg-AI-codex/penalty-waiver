import { setRequestLocale } from 'next-intl/server';
import { listUsersForAdmin } from '@/lib/admin-queries';
import { RoleCell } from './role-cell';

type SearchParams = Promise<{ q?: string }>;

export default async function AdminUsers({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: SearchParams;
}) {
  const { locale } = await params;
  const sp = await searchParams;
  setRequestLocale(locale);

  const rows = await listUsersForAdmin(sp.q?.trim() || undefined);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-display text-xl text-ink-900">Users</h2>
        <form className="flex gap-3" action="" method="get">
          <input
            type="search"
            name="q"
            defaultValue={sp.q ?? ''}
            placeholder="Search email or name"
            className="border border-border bg-surface px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="border border-ink-900 bg-ink-900 px-4 py-2 text-sm text-cream hover:bg-ink-700"
          >
            Apply
          </button>
        </form>
      </div>

      {rows.length === 0 ? (
        <p className="py-20 text-center text-sm italic text-ink-400">
          No users found.
        </p>
      ) : (
        <table className="w-full border-t border-border text-left text-sm">
          <thead>
            <tr className="text-[0.7rem] uppercase tracking-[0.18em] text-ink-500">
              <Th>User</Th>
              <Th>Role</Th>
              <Th>Appeals</Th>
              <Th>Language</Th>
              <Th>Joined</Th>
            </tr>
          </thead>
          <tbody>
            {rows.map((u) => (
              <tr key={u.id} className="border-b border-border hover:bg-cream-100/60">
                <Td>
                  <div>{u.fullName || u.email}</div>
                  <div className="text-xs text-ink-400">{u.email}</div>
                </Td>
                <Td>
                  <RoleCell userId={u.id} current={u.role} />
                </Td>
                <Td>
                  <span className="tabular-nums">{u.citationCount}</span>
                </Td>
                <Td>{u.preferredLanguage}</Td>
                <Td>
                  <span className="tabular-nums text-ink-500">
                    {u.createdAt.toLocaleDateString()}
                  </span>
                </Td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

function Th({ children }: { children?: React.ReactNode }) {
  return <th className="border-b border-border px-3 py-2 font-medium">{children}</th>;
}
function Td({ children }: { children?: React.ReactNode }) {
  return <td className="px-3 py-3 align-top">{children}</td>;
}
