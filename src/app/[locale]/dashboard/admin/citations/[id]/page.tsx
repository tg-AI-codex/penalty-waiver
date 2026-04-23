import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/routing';
import { getCitationForAdmin } from '@/lib/admin-queries';
import { formatPrice } from '@/lib/pricing';
import { OverrideStatusForm } from './override-form';
import { RefundButton } from './refund-button';

export default async function AdminCitationDetail({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  setRequestLocale(locale);

  const result = await getCitationForAdmin(id);
  if (!result) notFound();
  const { citation, user, documents, history, orders } = result;

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-6">
        <div>
          <Link
            href={'/dashboard/admin/citations' as `/${string}`}
            className="link-underline text-xs uppercase tracking-[0.18em] text-ink-500"
          >
            ← Appeals
          </Link>
          <h2 className="mt-3 font-display text-2xl text-ink-900">
            {citation.citationNumber ?? 'Untitled citation'}
          </h2>
          <div className="mt-1 text-xs text-ink-400">
            Owner: {user.fullName || user.email}{' '}
            <span className="mx-1 text-ink-200">·</span>
            {user.email}
          </div>
        </div>
        <span className="border border-ink-300 bg-cream-100 px-3 py-1 text-xs uppercase tracking-wider text-ink-700">
          {citation.status}
        </span>
      </div>

      <div className="grid gap-10 md:grid-cols-12">
        <section className="md:col-span-7 space-y-8">
          <Block title="Citation">
            <Row k="Number" v={citation.citationNumber} />
            <Row k="Code" v={citation.violationCode} />
            <Row k="Description" v={citation.violationDescription} />
            <Row k="Date" v={citation.violationDate} />
            <Row k="Location" v={citation.violationLocation} />
          </Block>
          <Block title="Officer">
            <Row k="Name" v={citation.officerName} />
            <Row k="Badge" v={citation.officerBadge} />
            <Row k="Agency" v={citation.agency} />
          </Block>
          <Block title="Court">
            <Row k="Name" v={citation.courtName} />
            <Row k="Address" v={citation.courtAddress} />
          </Block>
          <Block title="Financial">
            <Row
              k="Fine"
              v={
                citation.fineAmount != null
                  ? `$${(citation.fineAmount / 100).toFixed(2)}`
                  : null
              }
            />
            <Row k="Due" v={citation.dueDate} />
          </Block>
          {citation.notes && (
            <Block title="Notes">
              <p className="whitespace-pre-wrap text-sm text-ink-700">
                {citation.notes}
              </p>
            </Block>
          )}

          <div>
            <div className="rule-label mb-4">§ Documents</div>
            {documents.length === 0 ? (
              <p className="text-sm italic text-ink-400">None</p>
            ) : (
              <ul className="divide-y divide-border border-y border-border">
                {documents.map((d) => (
                  <li key={d.id} className="flex items-center justify-between py-3 text-sm">
                    <div>
                      <div>{d.originalName}</div>
                      <div className="text-xs text-ink-400">
                        {d.kind} · {Math.round(d.fileSize / 1024)} KB
                      </div>
                    </div>
                    <a
                      href={`/api/documents/${d.id}`}
                      className="link-underline text-xs text-ink-600"
                    >
                      Download
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        <aside className="md:col-span-5 space-y-8">
          <div className="border border-border bg-cream-100/50 p-5">
            <div className="rule-label mb-4">§ Override status</div>
            <OverrideStatusForm
              citationId={citation.id}
              currentStatus={citation.status}
            />
          </div>

          <div>
            <div className="rule-label mb-4">§ Timeline</div>
            <ol className="border-l border-border pl-5">
              {history.length === 0 ? (
                <li className="text-sm text-ink-400">—</li>
              ) : (
                history.map((h) => (
                  <li key={h.id} className="relative pb-5 last:pb-0">
                    <span
                      aria-hidden
                      className="absolute -left-[1.65rem] top-[0.35rem] h-1.5 w-1.5 bg-gold-500"
                    />
                    <div className="text-[0.7rem] uppercase tracking-wider text-ink-400">
                      {h.changedAt.toLocaleString()}
                    </div>
                    <div className="text-sm text-ink-800">
                      {h.toStatus}
                      {h.fromStatus && (
                        <span className="ml-2 text-xs text-ink-400">
                          ← {h.fromStatus}
                        </span>
                      )}
                    </div>
                    {h.note && (
                      <div className="text-xs text-ink-500">{h.note}</div>
                    )}
                  </li>
                ))
              )}
            </ol>
          </div>

          <div>
            <div className="rule-label mb-4">§ Orders</div>
            {orders.length === 0 ? (
              <p className="text-sm italic text-ink-400">No orders yet.</p>
            ) : (
              <ul className="divide-y divide-border border-y border-border">
                {orders.map((o) => (
                  <li key={o.id} className="py-3 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="font-medium tabular-nums">
                        {formatPrice(o.amountCents, o.currency)}
                      </span>
                      <span className="text-xs uppercase tracking-wider text-ink-500">
                        {o.status}
                      </span>
                    </div>
                    <div className="mt-1 text-xs text-ink-400 tabular-nums">
                      {o.createdAt.toLocaleString()}
                    </div>
                    {o.stripeCheckoutSessionId && (
                      <div className="mt-1 truncate text-[0.65rem] text-ink-300">
                        {o.stripeCheckoutSessionId}
                      </div>
                    )}
                    {o.status === 'paid' && (
                      <div className="mt-2">
                        <RefundButton orderId={o.id} />
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="rule-label mb-4">§ {title}</div>
      <dl className="divide-y divide-border border-t border-border">{children}</dl>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string | number | null | undefined }) {
  return (
    <div className="grid grid-cols-[10rem_1fr] items-baseline gap-4 py-2 text-sm">
      <dt className="text-xs uppercase tracking-[0.16em] text-ink-400">{k}</dt>
      <dd className="text-ink-800">{v ?? <span className="text-ink-300">—</span>}</dd>
    </div>
  );
}
