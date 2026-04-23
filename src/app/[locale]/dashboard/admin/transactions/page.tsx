import { setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import { listOrdersForAdmin } from '@/lib/admin-queries';
import { formatPrice } from '@/lib/pricing';

export default async function AdminTransactions({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const rows = await listOrdersForAdmin();

  return (
    <div className="space-y-6">
      <h2 className="font-display text-xl text-ink-900">Transactions</h2>

      {rows.length === 0 ? (
        <p className="py-20 text-center text-sm italic text-ink-400">
          No transactions yet.
        </p>
      ) : (
        <table className="w-full border-t border-border text-left text-sm">
          <thead>
            <tr className="text-[0.7rem] uppercase tracking-[0.18em] text-ink-500">
              <Th>Created</Th>
              <Th>User</Th>
              <Th>Citation</Th>
              <Th>Amount</Th>
              <Th>Status</Th>
              <Th>Stripe session</Th>
              <Th />
            </tr>
          </thead>
          <tbody>
            {rows.map(({ order, userEmail, citationNumber }) => (
              <tr key={order.id} className="border-b border-border hover:bg-cream-100/60">
                <Td>
                  <span className="tabular-nums text-xs text-ink-500">
                    {order.createdAt.toLocaleString()}
                  </span>
                </Td>
                <Td>
                  <span className="text-ink-800">{userEmail}</span>
                </Td>
                <Td>{citationNumber ?? '—'}</Td>
                <Td>
                  <span className="tabular-nums">
                    {formatPrice(order.amountCents, order.currency)}
                  </span>
                </Td>
                <Td>
                  <span className={statusClass(order.status)}>{order.status}</span>
                </Td>
                <Td>
                  <span className="truncate text-[0.65rem] text-ink-400">
                    {order.stripeCheckoutSessionId ?? '—'}
                  </span>
                </Td>
                <Td>
                  <Link
                    href={`/dashboard/admin/citations/${order.citationId}` as `/${string}`}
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

function statusClass(status: string): string {
  switch (status) {
    case 'paid':
      return 'text-success';
    case 'refunded':
      return 'text-warning';
    case 'failed':
      return 'text-danger';
    default:
      return 'text-ink-500';
  }
}

function Th({ children }: { children?: React.ReactNode }) {
  return <th className="border-b border-border px-3 py-2 font-medium">{children}</th>;
}
function Td({ children }: { children?: React.ReactNode }) {
  return <td className="px-3 py-3 align-top">{children}</td>;
}
