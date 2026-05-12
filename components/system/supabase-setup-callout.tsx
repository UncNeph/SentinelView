export function SupabaseSetupCallout() {
  return (
    <div
      className="sv-alert border-[var(--border-strong)] bg-[var(--surface-muted)] text-[var(--foreground)]"
      role="status"
    >
      <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--foreground-subtle)]">
        Configuration
      </p>
      <p className="mt-2 text-[0.8125rem] leading-relaxed text-[var(--foreground-muted)]">
        Connect Supabase to enable authentication. Copy{" "}
        <code className="rounded bg-[var(--muted)] px-1.5 py-0.5 text-[0.75rem] text-[var(--foreground)]">
          .env.example
        </code>{" "}
        to{" "}
        <code className="rounded bg-[var(--muted)] px-1.5 py-0.5 text-[0.75rem] text-[var(--foreground)]">
          .env.local
        </code>{" "}
        and add your project URL and anon key, then restart the dev server.
      </p>
    </div>
  );
}
