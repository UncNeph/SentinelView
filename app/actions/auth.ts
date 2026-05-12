"use server";

import { redirect } from "next/navigation";

import { getFirstProfilingStepPath } from "@/lib/profiling/steps";
import { isSupabaseConfigured } from "@/lib/env";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function signInAction(formData: FormData) {
  if (!isSupabaseConfigured()) {
    redirect("/login?error=config");
  }

  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  if (!email || !password) {
    redirect("/login?error=missing");
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  if (error) {
    redirect("/login?error=auth");
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    redirect("/login?error=auth");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("organization_id")
    .eq("id", user.id)
    .maybeSingle();

  let destination = "/onboarding";
  if (profile?.organization_id) {
    const { data: op } = await supabase
      .from("organization_operational_profiles")
      .select("completed_at")
      .eq("organization_id", profile.organization_id)
      .maybeSingle();
    destination = op?.completed_at
      ? "/dashboard"
      : getFirstProfilingStepPath();
  }

  redirect(destination);
}

export async function signOutAction() {
  const supabase = await createServerSupabaseClient();
  await supabase.auth.signOut();
  redirect("/login");
}
