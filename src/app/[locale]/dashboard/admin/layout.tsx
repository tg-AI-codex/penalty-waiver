import { redirect } from 'next/navigation';
import { Link } from '@/i18n/routing';
import { requireStaff } from '@/lib/auth';

export default async function AdminLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  try {
    await requireStaff();
  } catch {
    redirect(`/${locale}/dashboard`);
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-surface">
      <div className="border-b border-border bg-cream-100">
        <div className="container-narrow flex items-end justify-between gap-6 pt-10 pb-0">
          <div>
            <div className="rule-label mb-3">§ Operations</div>
            <h1 className="font-display text-display-md font-normal text-ink-900">
              Admin
            </h1>
          </div>
          <nav className="flex gap-1" aria-label="Admin navigation">
            <AdminTab href="/dashboard/admin">Overview</AdminTab>
            <AdminTab href="/dashboard/admin/citations">Appeals</AdminTab>
            <AdminTab href="/dashboard/admin/users">Users</AdminTab>
            <AdminTab href="/dashboard/admin/transactions">Transactions</AdminTab>
            <AdminTab href="/dashboard/admin/audit">Audit</AdminTab>
          </nav>
        </div>
      </div>
      <div className="container-narrow py-10">{children}</div>
    </div>
  );
}

function AdminTab({
  href,
  children,
}: {
  // Path is fully locale-scoped at render time; keep as string so we don't
  // need a giant route union for admin links.
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href as unknown as `/${string}`}
      className="relative px-4 py-3 text-sm text-ink-600 transition-colors hover:text-ink-900 aria-[current=page]:text-ink-900 aria-[current=page]:after:absolute aria-[current=page]:after:inset-x-4 aria-[current=page]:after:-bottom-px aria-[current=page]:after:h-0.5 aria-[current=page]:after:bg-ink-900"
    >
      {children}
    </Link>
  );
}
