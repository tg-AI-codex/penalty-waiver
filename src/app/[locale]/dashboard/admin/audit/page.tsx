import { setRequestLocale } from 'next-intl/server';
import { listAuditLog } from '@/lib/admin-queries';

export default async function AdminAudit({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const rows = await listAuditLog();

  return (
    <div className="space-y-6">
      <h2 className="font-display text-xl text-ink-900">Audit log</h2>

      {rows.length === 0 ? (
        <p className="py-20 text-center text-sm italic text-ink-400">
          No audit entries yet.
        </p>
      ) : (
        <table className="w-full border-t border-border text-left text-sm">
          <thead>
            <tr className="text-[0.7rem] uppercase tracking-[0.18em] text-ink-500">
              <Th>When</Th>
              <Th>Actor</Th>
              <Th>Action</Th>
              <Th>Target</Th>
              <Th>Details</Th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="border-b border-border align-top">
                <Td>
                  <span className="tabular-nums text-xs text-ink-500">
                    {r.createdAt.toLocaleString()}
                  </span>
                </Td>
                <Td>
                  <span className="text-ink-800">{r.actorEmail ?? '(system)'}</span>
                </Td>
                <Td>
                  <code className="rounded bg-cream-200 px-1.5 py-0.5 text-[0.7rem] text-ink-700">
                    {r.action}
                  </code>
                </Td>
                <Td>
                  <span className="text-ink-700">{r.targetType}</span>
                  {r.targetId && (
                    <span className="ml-1 text-[0.65rem] text-ink-400">
                      {r.targetId.slice(0, 8)}
                    </span>
                  )}
                </Td>
                <Td>
                  <pre className="max-w-sm whitespace-pre-wrap break-words text-[0.7rem] text-ink-500">
                    {r.details ?? '—'}
                  </pre>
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
