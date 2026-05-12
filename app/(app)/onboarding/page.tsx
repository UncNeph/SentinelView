import type { Metadata } from "next";

import { OrganizationOnboardingForm } from "@/components/forms/onboarding/organization-onboarding-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export const metadata: Metadata = {
  title: "Onboarding",
};

export default function OnboardingPage() {
  return (
    <Card className="shadow-[var(--shadow-md)]">
      <CardHeader>
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--foreground-subtle)]">
          Setup
        </p>
        <CardTitle className="mt-2">Register your organization</CardTitle>
        <CardDescription>
          This creates your tenant workspace so scenarios, scoring, and exports stay
          tied to the organization you model — not to live monitoring of your
          environment. You can refine details later.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <OrganizationOnboardingForm />
      </CardContent>
    </Card>
  );
}
