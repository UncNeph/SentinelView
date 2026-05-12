/**
 * Public environment variables used in the browser, Route Handlers, and middleware.
 *
 * Supabase now offers `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (`sb_publishable_…`) in
 * addition to the legacy JWT `anon` key. Either works with @supabase/supabase-js.
 */
export function requirePublicEnv() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  if (!url || !anonKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or a public Supabase key. Set NEXT_PUBLIC_SUPABASE_ANON_KEY (legacy JWT) or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY (`sb_publishable_…`). See .env.example.",
    );
  }

  return {
    supabaseUrl: url,
    supabaseAnonKey: anonKey,
    appUrl: appUrl.replace(/\/$/, ""),
  } as const;
}

export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
  return Boolean(url && key);
}
