"use client";

import { useMemo } from "react";

import {
  exposureKeysForScenarioCategory,
  type ExposureHighlightKey,
} from "@/lib/operational-model/scenario-focus";
import { cn } from "@/lib/utils/cn";

import { useOperationalModelOptional } from "@/components/operational-model/operational-model-context";

import type { OrganizationalExposureSnapshot } from "@/types/risk-graph";

type RiskExposureSnapshotProps = {
  exposure: OrganizationalExposureSnapshot;
};

function HighlightCell({
  active,
  highlight,
  children,
}: {
  active: boolean;
  highlight: boolean;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "rounded-[var(--radius-card)] transition-[box-shadow,background-color] duration-[var(--motion-duration-slow)] ease-[var(--motion-ease-out)]",
        active &&
          highlight &&
          "bg-[var(--muted)]/35 ring-1 ring-[var(--accent)]/[0.14] shadow-[var(--shadow-xs)]",
      )}
    >
      {children}
    </div>
  );
}

export function RiskExposureSnapshot({ exposure }: RiskExposureSnapshotProps) {
  const om = useOperationalModelOptional();
  const focus = om?.focus ?? null;
  const active = !!focus;
  const keys = useMemo(() => {
    if (!focus) return [];
    return [...exposureKeysForScenarioCategory(focus.category)];
  }, [focus]);

  const isOn = (k: ExposureHighlightKey) => keys.includes(k);

  return (
    <div className="grid gap-5 text-sm text-[var(--foreground-muted)] sm:grid-cols-2">
      <HighlightCell active={active} highlight={isOn("vendors")}>
        <div className="p-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--foreground-subtle)]">
            Vendors modeled
          </p>
          <p className="mt-2 text-base font-medium text-[var(--foreground)]">
            {exposure.vendorNodes}
            {exposure.highVendorConcentration ? " · elevated concentration signal" : ""}
          </p>
        </div>
      </HighlightCell>
      <HighlightCell active={active} highlight={isOn("systems")}>
        <div className="p-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--foreground-subtle)]">
            System archetypes
          </p>
          <p className="mt-2 text-base font-medium text-[var(--foreground)]">
            {exposure.criticalSystemArchetypes} critical · {exposure.supportingSystemArchetypes}{" "}
            supporting
          </p>
        </div>
      </HighlightCell>
      <HighlightCell active={active} highlight={isOn("privileged")}>
        <div className="p-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--foreground-subtle)]">
            Privileged access
          </p>
          <p className="mt-2 text-base font-medium capitalize text-[var(--foreground)]">
            {exposure.privilegedAccessRisk} signal
          </p>
        </div>
      </HighlightCell>
      <HighlightCell active={active} highlight={isOn("compliance")}>
        <div className="p-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--foreground-subtle)]">
            Compliance pressure
          </p>
          <p className="mt-2 text-base font-medium capitalize text-[var(--foreground)]">
            {exposure.compliancePressure} · {exposure.frameworkCount} framework
            {exposure.frameworkCount === 1 ? "" : "s"} tracked
          </p>
        </div>
      </HighlightCell>
    </div>
  );
}
