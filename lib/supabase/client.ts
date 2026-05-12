import { createBrowserClient } from "@supabase/ssr";

import type { Database } from "@/types/database";

import { requirePublicEnv } from "@/lib/env";

export function createBrowserSupabaseClient() {
  const { supabaseUrl, supabaseAnonKey } = requirePublicEnv();
  return createBrowserClient<Database>(supabaseUrl, supabaseAnonKey);
}
