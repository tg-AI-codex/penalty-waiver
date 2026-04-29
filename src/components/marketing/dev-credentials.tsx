/**
 * Dev-only banner showing the seeded test account credentials.
 *
 * Rendered above the hero when `NODE_ENV === 'development'` so that during
 * local testing the account is visible without digging into seed output.
 * Automatically absent in production builds, so it won't ship publicly.
 */
export function DevCredentialsBanner() {
  if (process.env.NODE_ENV !== 'development') return null;

  const email = 'admin@demo.com';
  const password = 'Demo1234!';

  return (
    <aside
      role="note"
      aria-label="Test account credentials (development only)"
      className="border-b border-gold-500/40 bg-gold-50"
    >
      <div className="container-narrow flex flex-wrap items-center gap-x-6 gap-y-2 py-3 text-xs">
        <span className="inline-flex items-center gap-2 font-medium uppercase tracking-[0.18em] text-gold-700">
          <span
            aria-hidden
            className="inline-block h-1.5 w-1.5 bg-gold-600"
          />
          Test account · dev only
        </span>
        <Credential label="email" value={email} />
        <Credential label="password" value={password} />
        <span className="ml-auto text-ink-500">
          Admin role · sample citation pre-seeded
        </span>
      </div>
    </aside>
  );
}

function Credential({ label, value }: { label: string; value: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="uppercase tracking-[0.16em] text-ink-500">{label}</span>
      <code className="select-all border border-gold-500/30 bg-cream px-2 py-0.5 font-mono text-[0.7rem] tabular-nums text-ink-900">
        {value}
      </code>
    </span>
  );
}
