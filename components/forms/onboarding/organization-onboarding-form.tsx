"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";

import {
  createOrganizationAction,
  type OnboardingActionState,
} from "@/app/actions/onboarding";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" disabled={pending}>
      {pending ? "Continuing…" : "Continue to workspace"}
    </Button>
  );
}

export function OrganizationOnboardingForm() {
  const [state, formAction] = useActionState<
    OnboardingActionState | undefined,
    FormData
  >(createOrganizationAction, undefined);

  return (
    <form action={formAction} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="name">Organization name</Label>
        <Input id="name" name="name" required autoComplete="organization" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="industry">Industry (optional)</Label>
        <Input
          id="industry"
          name="industry"
          autoComplete="organization-title"
          placeholder="e.g. Professional services, manufacturing"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="employeeCount">Employee count (optional)</Label>
        <Input
          id="employeeCount"
          name="employeeCount"
          inputMode="numeric"
          pattern="[0-9]*"
          placeholder="e.g. 120"
        />
      </div>
      {state && !state.ok ? (
        <p className="sv-alert sv-alert--error" role="alert">
          {state.message}
        </p>
      ) : null}
      <SubmitButton />
    </form>
  );
}
