import type {
  OperationalScenarioDefinition,
  ScenarioPlaybackAuthoringHints,
} from "@/types/scenario-framework";
import type { SimulationPlaybackPhaseId } from "@/types/simulation-playback";

const DEFAULT_PHASE_PRIORITY: readonly SimulationPlaybackPhaseId[] = [
  "origin",
  "expansion",
  "strain_accumulation",
  "dependency_escalation",
  "resilience_dampening",
  "blast_radius",
  "leadership_coordination",
  "recovery_stabilization",
];

export function buildPlaybackAuthoringHints(
  def: OperationalScenarioDefinition,
): ScenarioPlaybackAuthoringHints | undefined {
  const pb = def.playbackCompatibility;
  if (!pb) return undefined;
  return {
    phasePriority: pb.phasePriority.length > 0 ? [...pb.phasePriority] : [...DEFAULT_PHASE_PRIORITY],
    phaseCaptions: { ...(pb.phaseCaptions ?? {}) },
  };
}
