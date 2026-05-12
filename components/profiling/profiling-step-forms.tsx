"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";

import {
  submitOperationalProfilingStep,
  type ProfilingFormState,
} from "@/app/actions/profiling";
import {
  backupPostureCopy,
  complianceFrameworkLabels,
  compliancePressureCopy,
  geographicSpreadCopy,
  mfaCoverageCopy,
  privilegedAccessCopy,
  systemCriticalityCopy,
  vendorConcentrationCopy,
} from "@/lib/profiling/option-copy";
import { cn } from "@/lib/utils/cn";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

import type { Json } from "@/types/database";
import type {
  AssetCategorization,
  CompanyContext,
  ComplianceTargets,
  OperationalDependencies,
  ProfilingStepId,
  SecurityMaturity,
} from "@/types/operational-profile";
import { COMPLIANCE_FRAMEWORK_SLUGS } from "@/types/operational-profile";

export type OperationalProfilingDefaults = {
  company_context?: Json;
  security_maturity?: Json;
  operational_dependencies?: Json;
  compliance_selection?: Json;
  asset_categorization?: Json;
};

function SubmitRow({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[var(--border)] pt-6 sm:pt-8">
      <Button type="submit" disabled={pending}>
        {pending ? "Saving…" : label}
      </Button>
    </div>
  );
}

function FormError({ state }: { state: ProfilingFormState | undefined }) {
  if (!state || state.ok) return null;
  return (
    <p className="sv-alert sv-alert--error" role="alert">
      {state.message}
    </p>
  );
}

function RadioTileGroup<T extends string>({
  name,
  value,
  options,
  copy,
  required = true,
}: {
  name: string;
  value: T | "";
  options: readonly T[];
  copy: Record<T, { label: string; hint: string }>;
  required?: boolean;
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {options.map((opt, index) => (
        <label
          key={opt}
          className={cn(
            "flex cursor-pointer flex-col gap-0.5 rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-4 text-sm shadow-[var(--shadow-xs)] transition-[border-color,background-color,box-shadow] duration-[var(--motion-duration-base)] ease-[var(--motion-ease-out)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-muted)]/70",
            value === opt &&
              "border-[var(--accent)] bg-[var(--muted)]/50 shadow-[var(--shadow-sm)]",
          )}
        >
          <span className="flex items-start gap-3">
            <input
              type="radio"
              name={name}
              value={opt}
              defaultChecked={value === opt}
              className="mt-0.5 size-4 shrink-0 accent-[var(--accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
              required={required && index === 0}
            />
            <span className="min-w-0">
              <span className="font-semibold text-[var(--foreground)]">
                {copy[opt].label}
              </span>
              <span className="mt-1 block text-[0.8125rem] leading-relaxed text-[var(--foreground-muted)]">
                {copy[opt].hint}
              </span>
            </span>
          </span>
        </label>
      ))}
    </div>
  );
}

export function ProfilingStepForm({
  stepId,
  defaults,
}: {
  stepId: ProfilingStepId;
  defaults: OperationalProfilingDefaults;
}) {
  const [state, formAction] = useActionState(
    submitOperationalProfilingStep,
    undefined as ProfilingFormState | undefined,
  );

  const submitLabel =
    stepId === "key-systems" ? "Finish and open workspace" : "Save and continue";

  return (
    <form
      key={stepId}
      action={formAction}
      className="space-y-8 rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[var(--shadow-sm)] sm:space-y-10 sm:p-8 sm:shadow-[var(--shadow-md)]"
    >
      <input type="hidden" name="stepId" value={stepId} />

      {stepId === "company-context" ? (
        <CompanyContextFields
          defaults={coerceSection<CompanyContext>(defaults.company_context)}
        />
      ) : null}

      {stepId === "security-maturity" ? (
        <SecurityMaturityFields
          defaults={coerceSection<SecurityMaturity>(defaults.security_maturity)}
        />
      ) : null}

      {stepId === "operational-dependencies" ? (
        <OperationalDependenciesFields
          defaults={coerceSection<OperationalDependencies>(
            defaults.operational_dependencies,
          )}
        />
      ) : null}

      {stepId === "compliance-targets" ? (
        <ComplianceTargetsFields
          defaults={coerceSection<ComplianceTargets>(
            defaults.compliance_selection,
          )}
        />
      ) : null}

      {stepId === "key-systems" ? (
        <KeySystemsFields
          defaults={coerceSection<AssetCategorization>(
            defaults.asset_categorization,
          )}
        />
      ) : null}

      <FormError state={state} />
      <SubmitRow label={submitLabel} />
    </form>
  );
}

function hasKeys(obj: unknown): obj is Record<string, unknown> {
  return typeof obj === "object" && obj !== null && Object.keys(obj).length > 0;
}

function coerceSection<T extends Record<string, unknown>>(
  raw: Json | undefined,
): T | undefined {
  if (raw === null || raw === undefined) return undefined;
  if (typeof raw !== "object" || Array.isArray(raw)) return undefined;
  if (!hasKeys(raw)) return undefined;
  return raw as T;
}

function CompanyContextFields({
  defaults,
}: {
  defaults?: CompanyContext;
}) {
  const spreadKeys = Object.keys(geographicSpreadCopy) as Array<
    keyof typeof geographicSpreadCopy
  >;

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <Label htmlFor="primary_operations">
          How does your organization create value for customers?
        </Label>
        <Textarea
          id="primary_operations"
          name="primary_operations"
          required
          defaultValue={defaults?.primary_operations ?? ""}
          placeholder="Example: we deliver managed logistics for mid-market retailers in the Midwest…"
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="revenue_reliance_note">
          Revenue concentration (optional)
        </Label>
        <Textarea
          id="revenue_reliance_note"
          name="revenue_reliance_note"
          defaultValue={defaults?.revenue_reliance_note ?? ""}
          placeholder="Call out any single customer, channel, or geography that would materially hurt results if disrupted."
        />
      </div>
      <fieldset className="space-y-4 rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface-muted)]/35 p-4 sm:p-5">
        <legend className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--foreground-subtle)]">
          Geographic footprint
        </legend>
        <RadioTileGroup
          name="geographic_spread"
          value={defaults?.geographic_spread ?? ""}
          options={spreadKeys}
          copy={geographicSpreadCopy}
        />
      </fieldset>
    </div>
  );
}

function SecurityMaturityFields({
  defaults,
}: {
  defaults?: SecurityMaturity;
}) {
  const mfaKeys = Object.keys(mfaCoverageCopy) as Array<
    keyof typeof mfaCoverageCopy
  >;
  const backupKeys = Object.keys(backupPostureCopy) as Array<
    keyof typeof backupPostureCopy
  >;
  const privKeys = Object.keys(privilegedAccessCopy) as Array<
    keyof typeof privilegedAccessCopy
  >;

  return (
    <div className="space-y-10">
      <fieldset className="space-y-4 rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface-muted)]/35 p-4 sm:p-5">
        <legend className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--foreground-subtle)]">
          Multi-factor authentication (MFA) coverage
        </legend>
        <p className="text-[0.8125rem] leading-relaxed text-[var(--foreground-muted)]">
          Think about email, remote access, SaaS admin consoles, and production access.
        </p>
        <RadioTileGroup
          name="mfa_coverage"
          value={defaults?.mfa_coverage ?? ""}
          options={mfaKeys}
          copy={mfaCoverageCopy}
        />
      </fieldset>
      <fieldset className="space-y-4 rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface-muted)]/35 p-4 sm:p-5">
        <legend className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--foreground-subtle)]">
          Backup and recovery posture
        </legend>
        <RadioTileGroup
          name="backup_posture"
          value={defaults?.backup_posture ?? ""}
          options={backupKeys}
          copy={backupPostureCopy}
        />
      </fieldset>
      <fieldset className="space-y-4 rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface-muted)]/35 p-4 sm:p-5">
        <legend className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--foreground-subtle)]">
          Privileged access structure
        </legend>
        <RadioTileGroup
          name="privileged_access_model"
          value={defaults?.privileged_access_model ?? ""}
          options={privKeys}
          copy={privilegedAccessCopy}
        />
      </fieldset>
    </div>
  );
}

function OperationalDependenciesFields({
  defaults,
}: {
  defaults?: OperationalDependencies;
}) {
  const riskKeys = Object.keys(vendorConcentrationCopy) as Array<
    keyof typeof vendorConcentrationCopy
  >;

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <Label htmlFor="critical_vendors">
          Vendors and platforms you rely on
        </Label>
        <Textarea
          id="critical_vendors"
          name="critical_vendors"
          required
          defaultValue={defaults?.critical_vendors ?? ""}
          placeholder="Cloud provider, payroll, CRM, identity provider, payments, key SaaS…"
        />
      </div>
      <fieldset className="space-y-4 rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface-muted)]/35 p-4 sm:p-5">
        <legend className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--foreground-subtle)]">
          Vendor concentration risk
        </legend>
        <RadioTileGroup
          name="vendor_concentration_risk"
          value={defaults?.vendor_concentration_risk ?? ""}
          options={riskKeys}
          copy={vendorConcentrationCopy}
        />
      </fieldset>
      <div className="space-y-2">
        <Label htmlFor="operational_bottlenecks">
          Operational bottlenecks
        </Label>
        <Textarea
          id="operational_bottlenecks"
          name="operational_bottlenecks"
          required
          defaultValue={defaults?.operational_bottlenecks ?? ""}
          placeholder="Where does work pile up when systems degrade — approvals, finance close, support queues, manufacturing schedules?"
        />
      </div>
    </div>
  );
}

function ComplianceTargetsFields({
  defaults,
}: {
  defaults?: ComplianceTargets;
}) {
  const pressureKeys = Object.keys(compliancePressureCopy) as Array<
    keyof typeof compliancePressureCopy
  >;
  const selected = new Set(defaults?.frameworks ?? []);

  return (
    <div className="space-y-10">
      <fieldset className="space-y-4 rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface-muted)]/35 p-4 sm:p-5">
        <legend className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--foreground-subtle)]">
          Frameworks and obligations
        </legend>
        <p className="text-[0.8125rem] leading-relaxed text-[var(--foreground-muted)]">
          Select everything that shapes how leadership talks about risk. “None” is a
          valid answer if nothing formal applies yet.
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          {COMPLIANCE_FRAMEWORK_SLUGS.map((slug) => (
            <label
              key={slug}
              className="flex cursor-pointer items-start gap-3 rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface)] p-4 text-sm shadow-[var(--shadow-xs)] transition-[border-color,background-color,box-shadow] duration-[var(--motion-duration-base)] ease-[var(--motion-ease-out)] hover:border-[var(--border-strong)] has-[:checked]:border-[var(--accent)] has-[:checked]:bg-[var(--muted)]/40 has-[:checked]:shadow-[var(--shadow-sm)]"
            >
              <input
                type="checkbox"
                name="frameworks"
                value={slug}
                defaultChecked={selected.has(slug)}
                className="mt-0.5 size-4 shrink-0 accent-[var(--accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
              />
              <span className="font-medium text-[var(--foreground)]">
                {complianceFrameworkLabels[slug]}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset className="space-y-4 rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface-muted)]/35 p-4 sm:p-5">
        <legend className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--foreground-subtle)]">
          How heavy is compliance pressure day to day?
        </legend>
        <RadioTileGroup
          name="compliance_pressure"
          value={defaults?.compliance_pressure ?? ""}
          options={pressureKeys}
          copy={compliancePressureCopy}
        />
      </fieldset>
    </div>
  );
}

function CriticalityField({
  name,
  title,
  hint,
  value,
}: {
  name: keyof AssetCategorization;
  title: string;
  hint: string;
  value: AssetCategorization[typeof name] | undefined;
}) {
  const keys = Object.keys(systemCriticalityCopy) as Array<
    keyof typeof systemCriticalityCopy
  >;
  const v = (value ?? "") as keyof typeof systemCriticalityCopy | "";

  return (
    <fieldset className="space-y-4 rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface-muted)]/40 p-4 sm:p-5">
      <legend className="text-[0.8125rem] font-semibold leading-snug text-[var(--foreground)]">
        {title}
      </legend>
      <p className="text-[0.8125rem] leading-relaxed text-[var(--foreground-muted)]">
        {hint}
      </p>
      <RadioTileGroup
        name={name}
        value={v}
        options={keys}
        copy={systemCriticalityCopy}
      />
    </fieldset>
  );
}

function KeySystemsFields({
  defaults,
}: {
  defaults?: AssetCategorization;
}) {
  return (
    <div className="space-y-8">
      <p className="rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--surface-muted)]/35 px-4 py-3 text-[0.9375rem] leading-relaxed text-[var(--foreground-muted)] sm:px-5 sm:py-4">
        Rate each archetype by how disruptive a multi-day outage would be. This is
        directional — precise inventories come later.
      </p>
      <div className="grid gap-4 sm:gap-5 md:grid-cols-2">
        <CriticalityField
          name="erp"
          title="ERP / operating backbone"
          hint="Order-to-cash, inventory, manufacturing planning, or similar."
          value={defaults?.erp}
        />
        <CriticalityField
          name="identity_email"
          title="Identity & email"
          hint="Single sign-on, directory, and messaging the workforce depends on."
          value={defaults?.identity_email}
        />
        <CriticalityField
          name="customer_facing_apps"
          title="Customer-facing services"
          hint="Websites, portals, APIs, or apps customers touch directly."
          value={defaults?.customer_facing_apps}
        />
        <CriticalityField
          name="data_platform"
          title="Data & analytics"
          hint="Warehouses, BI, reporting pipelines leadership trusts for decisions."
          value={defaults?.data_platform}
        />
        <CriticalityField
          name="finance_systems"
          title="Finance & revenue operations"
          hint="Billing, AR/AP, payroll interfaces, and month-end close tooling."
          value={defaults?.finance_systems}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="notes">Additional context (optional)</Label>
        <Textarea
          id="notes"
          name="notes"
          defaultValue={defaults?.notes ?? ""}
          placeholder="Call out systems that do not fit the categories above but are still existential."
        />
      </div>
    </div>
  );
}
