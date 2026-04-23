import { setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import { fetchAdminOverview } from '@/lib/admin-queries';
import { formatPrice } from '@/lib/pricing';
import { STATUS_ORDER } from '@/lib/citations/status';

export default async function AdminOverview({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const summary = await fetchAdminOverview();

  const statusMap = new Map(summary.citationsByStatus.map((r) => [r.status, r.count]));

  return (
    <div className="space-y-12">
      <section>
        <div className="grid gap-px bg-border md:grid-cols-4">
          <Stat label="Users" value={summary.totalUsers.toString()} />
          <Stat
            label="Appeals"
            value={summary.totalCitations.toString()}
          />
          <Stat
            label="Revenue · 30d"
            value={formatPrice(summary.revenueCentsLast30Days)}
            sub={`${summary.paidOrdersLast30Days} paid orders`}
          />
          <Stat
            label="Pending orders"
            value={summary.pendingOrders.toString()}
            sub="Not yet paid"
          />
        </div>
      </section>

      <section>
        <div className="rule-label mb-6">§ Appeals by status</div>
        <div className="grid gap-2 md:grid-cols-2 lg:grid-cols-3">
          {STATUS_ORDER.map((s) => {
            const n = Number(statusMap.get(s) ?? 0);
            return (
              <div
                key={s}
                className="flex items-center justify-between border border-border bg-surface px-4 py-3 text-sm"
              >
                <span className="text-ink-600">{s}</span>
                <span className="font-display text-lg tabular-nums text-ink-900">
                  {n}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      <section>
        <div className="rule-label mb-6">§ Recent signups</div>
        {summary.recentSignups.length === 0 ? (
          <p className="text-sm italic text-ink-400">No users yet.</p>
        ) : (
          <ul className="divide-y divide-border border-y border-border">
            {summary.recentSignups.map((u) => (
              <li key={u.id} className="flex items-center justify-between py-3 text-sm">
                <div>
                  <div className="text-ink-900">{u.fullName || u.email}</div>
                  <div className="text-xs text-ink-400">{u.email}</div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-xs tabular-nums text-ink-400">
                    {u.createdAt.toLocaleString()}
                  </span>
                  <Link
                    href={`/dashboard/admin/users` as `/${string}`}
                    className="link-underline text-xs text-ink-600"
                  >
                    View
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="bg-surface p-6">
      <div className="text-xs font-medium uppercase tracking-[0.18em] text-ink-500">
        {label}
      </div>
      <div className="mt-3 font-display text-3xl tabular-nums text-ink-900">{value}</div>
      {sub && <div className="mt-1 text-xs text-ink-400">{sub}</div>}
    </div>
  );
}
