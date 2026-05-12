import "server-only";

import type { User } from "@supabase/supabase-js";

import { isSupabaseConfigured } from "@/lib/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";

import type { Organization, Profile } from "@/types/database";

export type SessionContext =
  | {
      configured: false;
      user: null;
      profile: null;
      organization: null;
    }
  | {
      configured: true;
      user: null;
      profile: null;
      organization: null;
    }
  | {
      configured: true;
      user: User;
      profile: Profile | null;
      organization: Organization | null;
    };

export async function getSessionContext(): Promise<SessionContext> {
  if (!isSupabaseConfigured()) {
    return {
      configured: false,
      user: null,
      profile: null,
      organization: null,
    };
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      configured: true,
      user: null,
      profile: null,
      organization: null,
    };
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError) {
    console.error("profiles lookup failed", profileError.message);
  }

  if (!profile?.organization_id) {
    return {
      configured: true,
      user,
      profile: profile ?? null,
      organization: null,
    };
  }

  const { data: organization, error: orgError } = await supabase
    .from("organizations")
    .select("*")
    .eq("id", profile.organization_id)
    .maybeSingle();

  if (orgError) {
    console.error("organizations lookup failed", orgError.message);
  }

  return {
    configured: true,
    user,
    profile,
    organization: organization ?? null,
  };
}
