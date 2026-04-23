import { setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import { listCitationsForAdmin } from '@/lib/admin-queries';
import { STATUS_ORDER } from '@/lib/citations/status';
import type { CitationStatus } from '@/db/schema';

type SearchParams = Promise<{ status?: string; q?: string }>;

export default async function AdminCitations({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: SearchParams;
}) {
  const { locale } = await params;
  const sp = await searchParams;
  setRequestLocale(locale);

  const status =
    sp.status && STATUS_ORDER.includes(sp.status as CitationStatus)
      ? (sp.status as CitationStatus)
      : 'all';
  const search = sp.q?.trim() || undefined;

  const rows = await listCitationsForAdmin({ status, search });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-display text-xl text-ink-900">Appeals</h2>
        <form className="flex gap-3" action="" method="get">
          <select
            name="status"
            defaultValue={sp.status ?? 'all'}
            className="border border-border bg-surface px-3 py-2 text-sm"
          >
            <option value="all">All statuses</option>
            {STATUS_ORDER.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <input
            type="search"
            name="q"
            defaultValue={sp.q ?? ''}
            placeholder="Email, name, citation #, code"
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
          No appeals match your filters.
        </p>
      ) : (
        <table className="w-full border-t border-border text-left text-sm">
          <thead>
            <tr className="text-[0.7rem] uppercase tracking-[0.18em] text-ink-500">
              <Th>Citation</Th>
              <Th>User</Th>
              <Th>Code</Th>
              <Th>Fine</Th>
              <Th>Status</Th>
              <Th>Updated</Th>
              <Th />
            </tr>
          </thead>
          <tbody>
            {rows.map(({ citation, userEmail, userFullName }) => (
              <tr
                key={citation.id}
                className="border-b border-border hover:bg-cream-100/60"
              >
                <Td>{citation.citationNumber ?? '—'}</Td>
                <Td>
                  <div>{userFullName || userEmail}</div>
                  <div className="text-xs text-ink-400">{userEmail}</div>
                </Td>
                <Td>{citation.violationCode ?? '—'}</Td>
                <Td>
                  {citation.fineAmount != null
                    ? `$${(citation.fineAmount / 100).toFixed(2)}`
                    : '—'}
                </Td>
                <Td>
                  <span className="text-xs tabular-nums text-ink-700">
                    {citation.status}
                  </span>
                </Td>
                <Td>
                  <span className="tabular-nums text-ink-500">
                    {citation.updatedAt.toLocaleDateString()}
                  </span>
                </Td>
                <Td>
                  <Link
                    href={`/dashboard/admin/citations/${citation.id}` as `/${string}`}
                    className="link-underline text-xs text-ink-600"
                  >
                    Open
                  </Link>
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
