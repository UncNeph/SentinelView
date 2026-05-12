"use client";

import { motion } from "framer-motion";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { PageIntro } from "@/components/layout/page-intro";
import { ProgressiveDisclosure } from "@/components/layout/progressive-disclosure";
import {
  useOperationalLensActive,
  useOperationalLensCatalogOptional,
} from "@/components/operational-model/operational-lens-catalog";
import { useOperationalModel } from "@/components/operational-model/operational-model-context";
import { usePresentationModeOptional } from "@/components/presentation/presentation-mode-context";
import { BlastRadiusViz } from "@/components/risk-viz/blast-radius-viz";
import { CascadeTimelineViz } from "@/components/risk-viz/cascade-timeline-viz";
import { DependencyOverviewViz } from "@/components/risk-viz/dependency-overview-viz";
import { GuidedStoryRail, type StoryStep } from "@/components/risk-viz/guided-story-rail";
import { OperationalRiskMapViz } from "@/components/risk-viz/operational-risk-map-viz";
import { PropagationFlowViz } from "@/components/risk-viz/propagation-flow-viz";
import { RemediationVizModule } from "@/components/risk-viz/remediation-viz-module";

import type { OperationalRiskVizPayload, ScenarioVizSnapshot } from "@/types/risk-viz";

const STEPS: StoryStep[] = [
  { id: "viz-dependencies", label: "Dependencies", hint: "How work connects" },
  { id: "viz-flow", label: "Propagation", hint: "How far stress travels" },
  { id: "viz-zones", label: "Risk map", hint: "Intensity by zone" },
  { id: "viz-scenarios", label: "Scenarios", hint: "Cascade & response" },
];

type OperationalRiskVizShellProps = {
  payload: OperationalRiskVizPayload;
  scenarios: readonly ScenarioVizSnapshot[];
};

export function OperationalRiskVizShell({
  payload,
  scenarios,
}: OperationalRiskVizShellProps) {
  const presentationMode = usePresentationModeOptional()?.mode ?? "analyst";
  const isExecutiveAltitude =
    presentationMode === "executive" || presentationMode === "present";
  const { hydrated, focus, setOperationalFocus } = useOperationalModel();
  const { lens, highlightIds } = useOperationalLensActive();
  const lensCatalog = useOperationalLensCatalogOptional();
  const [activeId, setActiveId] = useState(STEPS[0]!.id);
  const [scenarioId, setScenarioId] = useState("");

  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});

  useEffect(() => {
    if (!hydrated || scenarios.length === 0) return;
    setScenarioId((curr) => {
      if (
        focus?.scenarioId &&
        scenarios.some((s) => s.scenarioId === focus.scenarioId)
      ) {
        if (curr === focus.scenarioId) return curr;
        return focus.scenarioId;
      }
      if (!curr) {
        return scenarios[0]!.scenarioId;
      }
      return curr;
    });
  }, [hydrated, scenarios, focus?.scenarioId]);

  const scenario = useMemo(() => {
    return scenarios.find((s) => s.scenarioId === scenarioId) ?? scenarios[0] ?? null;
  }, [scenarioId, scenarios]);

  const onScenarioSelect = useCallback(
    (id: string) => {
      setScenarioId(id);
      const next = scenarios.find((s) => s.scenarioId === id);
      if (next) {
        const entry = lensCatalog?.catalog[next.scenarioId] ?? null;
        setOperationalFocus({
          scenarioId: next.scenarioId,
          title: next.title,
          blastRadius: next.blastScore,
          category: next.category,
          propagationNodeIds: entry ? [...entry.propagationNodeIds] : undefined,
          chainNodeIds: entry ? [...entry.chainNodeIds] : undefined,
          weaknessKeys: entry ? [...entry.weaknessKeys] : undefined,
          contextLines: entry ? [...entry.contextLines] : undefined,
          operationalStrainIndex: entry?.operationalStrainIndex,
        });
      }
    },
    [scenarios, setOperationalFocus, lensCatalog?.catalog],
  );

  const modelContextLinked = Boolean(focus);

  const scenarioAligned = Boolean(
    scenario && focus && focus.scenarioId === scenario.scenarioId,
  );
  const scenarioLensNote =
    scenarioAligned && lens?.contextLines[0]
      ? lens.contextLines[0].length > 280
        ? `${lens.contextLines[0].slice(0, 277)}…`
        : lens.contextLines[0]
      : undefined;

  const hubSignal = useMemo(() => {
    if (payload.hubCount === 0) {
      return "No concentration hotspots detected in the dependency model.";
    }
    if (payload.hubCount <= 2) {
      return "A small set of elements carries shared operational load — worth knowing for sequencing fixes.";
    }
    return "Several elements consolidate inbound dependencies — cascades may fan in through these anchors.";
  }, [payload.hubCount]);

  const scrollTo = useCallback((id: string) => {
    setActiveId(id);
    const el = sectionRefs.current[id];
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  return (
    <div className="flex flex-col gap-12">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4 }}
      >
        <PageIntro eyebrow="Visualization" title="Operational structure & flow">
          <p>
            {isExecutiveAltitude
              ? "Same visualization engine — at this altitude the narrative emphasizes scenario outcomes and where intensity concentrates before you expand any chart."
              : "Guided walkthrough of dependencies, propagation, risk zones, and scenario outcomes. Use the rail to jump between layers while staying on one model."}
          </p>
        </PageIntro>
      </motion.div>

      {!isExecutiveAltitude ? (
        <GuidedStoryRail steps={STEPS} activeId={activeId} onSelect={scrollTo} />
      ) : null}

      <section
        id="viz-dependencies"
        ref={(el) => {
          sectionRefs.current["viz-dependencies"] = el;
        }}
        className="scroll-mt-28 rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-md)] sm:p-6"
      >
        <ProgressiveDisclosure
          title="Dependencies"
          badge="Step 1"
          summary={hubSignal}
          learnMoreLabel="Show dependency chart"
          showLessLabel="Hide dependency chart"
          defaultOpen={!isExecutiveAltitude}
          className="border-0 bg-transparent shadow-none"
        >
          <div className="pt-2">
            <DependencyOverviewViz
              edges={payload.dependencyEdges}
              hubs={payload.hubs}
              hubSignal={hubSignal}
              modelContextLinked={modelContextLinked}
              highlightHubIds={highlightIds}
            />
          </div>
        </ProgressiveDisclosure>
      </section>

      <section
        id="viz-flow"
        ref={(el) => {
          sectionRefs.current["viz-flow"] = el;
        }}
        className="scroll-mt-28 rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-md)] sm:p-6"
      >
        <ProgressiveDisclosure
          title="Propagation"
          badge="Step 2"
          summary={`Stress modeled across up to ${payload.maxPropagationHops} hops — open to see how far disruption can travel in aggregate.`}
          learnMoreLabel="Show propagation chart"
          showLessLabel="Hide propagation chart"
          defaultOpen={false}
          className="border-0 bg-transparent shadow-none"
        >
          <div className="pt-2">
            <PropagationFlowViz
              stages={payload.propagationStages}
              maxHops={payload.maxPropagationHops}
              modelContextLinked={modelContextLinked}
              scenarioLensNote={scenarioLensNote}
            />
          </div>
        </ProgressiveDisclosure>
      </section>

      <section
        id="viz-zones"
        ref={(el) => {
          sectionRefs.current["viz-zones"] = el;
        }}
        className="scroll-mt-28 rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-md)] sm:p-6"
      >
        <ProgressiveDisclosure
          title="Risk map"
          badge="Step 3"
          summary={`Organizational risk index ${payload.organizationalRiskIndex}/100 — zones show where intensity concentrates before you open the map.`}
          learnMoreLabel="Show risk map"
          showLessLabel="Hide risk map"
          defaultOpen={false}
          className="border-0 bg-transparent shadow-none"
        >
          <div className="pt-2">
            <OperationalRiskMapViz
              zones={payload.zones}
              riskIndex={payload.organizationalRiskIndex}
            />
          </div>
        </ProgressiveDisclosure>
      </section>

      <section
        id="viz-scenarios"
        ref={(el) => {
          sectionRefs.current["viz-scenarios"] = el;
        }}
        className="scroll-mt-28 space-y-6 rounded-[var(--radius-lg)] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-md)] sm:p-8"
      >
        <div className="flex flex-col gap-5 border-b border-[var(--border)] pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
              Scenario storytelling
            </h3>
            <p className="mt-2 max-w-xl text-[0.9375rem] leading-relaxed text-[var(--foreground-muted)]">
              Pick a deterministic run to see escalation, blast radius build-up, and
              remediation emphasis in one place.
            </p>
          </div>
          <label className="flex min-w-[220px] flex-col text-[11px] font-semibold uppercase tracking-[0.08em] text-[var(--foreground-subtle)]">
            Scenario
            <select
              value={scenario?.scenarioId ?? ""}
              onChange={(e) => onScenarioSelect(e.target.value)}
              className="mt-2 rounded-[var(--radius-card)] border border-[var(--border-strong)] bg-[var(--surface-muted)] px-3 py-2.5 text-sm font-medium text-[var(--foreground)] transition-[border-color,box-shadow] duration-[var(--motion-duration-base)] ease-[var(--motion-ease-out)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
            >
              {scenarios.map((s) => (
                <option key={s.scenarioId} value={s.scenarioId}>
                  {s.title}
                </option>
              ))}
            </select>
          </label>
        </div>

        {scenario ? (
          <motion.div
            key={scenario.scenarioId}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: "easeOut" }}
            className="space-y-6"
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[var(--foreground-subtle)]">
              {scenario.title} · <span className="capitalize">{scenario.category}</span>
            </p>
            <ProgressiveDisclosure
              title="Cascade timeline"
              badge="Visual"
              summary="Ring-by-ring escalation in time — optional depth once the scenario above is chosen."
              learnMoreLabel="Show cascade timeline"
              showLessLabel="Hide cascade timeline"
              defaultOpen={false}
              variant="muted"
            >
              <CascadeTimelineViz scenario={scenario} />
            </ProgressiveDisclosure>
            <ProgressiveDisclosure
              title="Blast radius"
              badge="Visual"
              summary="How modeled impact accumulates for this run — open for the full breakdown."
              learnMoreLabel="Show blast radius"
              showLessLabel="Hide blast radius"
              defaultOpen={false}
              variant="muted"
            >
              <BlastRadiusViz scenario={scenario} />
            </ProgressiveDisclosure>
            <ProgressiveDisclosure
              title="Remediation emphasis"
              badge="Actions"
              summary="What the model suggests prioritizing for this scenario — expand to see the full module."
              learnMoreLabel="Show remediation detail"
              showLessLabel="Hide remediation detail"
              defaultOpen={false}
            >
              <RemediationVizModule scenario={scenario} />
            </ProgressiveDisclosure>
          </motion.div>
        ) : (
          <p className="text-sm text-[var(--foreground-muted)]">
            Run simulations from the Simulations workspace to populate this view.
          </p>
        )}
      </section>
    </div>
  );
}
