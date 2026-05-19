"use server";

import { randomUUID } from "crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { isActionRateLimited } from "@/lib/rate-limit/action";
import { onboardingCreateLimits } from "@/lib/rate-limit/rules";
import { getFirstProfilingStepPath } from "@/lib/profiling/steps";
import { createServerSupabaseClient } from "@/lib/supabase/server";

const onboardingSchema = z.object({
  name: z.string().trim().min(1, "Organization name is required").max(200),
  industry: z.string().trim().max(120).optional(),
  employeeCount: z.number().int().positive().optional(),
});

function parseOptionalPositiveInt(
  raw: FormDataEntryValue | null,
): number | undefined {
  if (raw === null) return undefined;
  const s = String(raw).trim();
  if (s === "") return undefined;
  const n = Number(s);
  if (!Number.isFinite(n) || !Number.isInteger(n) || n <= 0) {
    return undefined;
  }
  return n;
}

export type OnboardingActionState =
  | { ok: true }
  | { ok: false; message: string };

export async function createOrganizationAction(
  _prev: OnboardingActionState | undefined,
  formData: FormData,
): Promise<OnboardingActionState> {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, message: "You need to sign in to continue." };
  }

  const parsed = onboardingSchema.safeParse({
    name: String(formData.get("name") ?? ""),
    industry: (() => {
      const v = String(formData.get("industry") ?? "").trim();
      return v === "" ? undefined : v;
    })(),
    employeeCount: parseOptionalPositiveInt(formData.get("employeeCount")),
  });

  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return { ok: false, message: first?.message ?? "Invalid input." };
  }

  const rl = isActionRateLimited({ userId: user.id }, onboardingCreateLimits);
  if (rl.limited) {
    return {
      ok: false,
      message: `Too many workspace creation attempts in a short period. Please wait about ${rl.retryAfterSec} seconds before trying again.`,
    };
  }

  const { name, industry, employeeCount } = parsed.data;

  const { data: profileRow } = await supabase
    .from("profiles")
    .select("id, organization_id")
    .eq("id", user.id)
    .maybeSingle();

  if (!profileRow) {
    const fullName =
      typeof user.user_metadata?.full_name === "string"
        ? user.user_metadata.full_name
        : null;
    const { error: profileInsertError } = await supabase.from("profiles").insert({
      id: user.id,
      role: "owner",
      full_name: fullName,
    });
    if (profileInsertError) {
      console.error(profileInsertError);
      return {
        ok: false,
        message:
          "Could not initialize your account profile. Try signing out and back in.",
      };
    }
  } else if (profileRow.organization_id) {
    const { data: linkedOrg } = await supabase
      .from("organizations")
      .select("id")
      .eq("id", profileRow.organization_id)
      .maybeSingle();
    if (linkedOrg) {
      revalidatePath("/", "layout");
      redirect(getFirstProfilingStepPath());
    }
    const { error: clearLinkError } = await supabase
      .from("profiles")
      .update({ organization_id: null })
      .eq("id", user.id);
    if (clearLinkError) {
      console.error(clearLinkError);
      return {
        ok: false,
        message:
          "Your profile has a stale workspace link. Contact support if this persists.",
      };
    }
  }

  const orgId = randomUUID();
  const { error: orgError } = await supabase.from("organizations").insert({
    id: orgId,
    name,
    industry: industry ?? null,
    employee_count: employeeCount ?? null,
    created_by: user.id,
  });

  if (orgError) {
    console.error(orgError);
    return {
      ok: false,
      message: "Could not create your organization. Check Supabase policies and try again.",
    };
  }

  const { error: profileError } = await supabase
    .from("profiles")
    .update({
      organization_id: orgId,
      role: "owner",
    })
    .eq("id", user.id);

  if (profileError) {
    console.error(profileError);
    const { error: rollbackError } = await supabase
      .from("organizations")
      .delete()
      .eq("id", orgId)
      .eq("created_by", user.id);
    if (rollbackError) {
      console.error(rollbackError);
    }
    return {
      ok: false,
      message:
        "Organization was created but your profile could not be linked. The draft workspace was removed — try again, or contact support if this persists.",
    };
  }

  revalidatePath("/", "layout");
  redirect(getFirstProfilingStepPath());
}
