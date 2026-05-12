/**
 * Strategic planning workspace — deterministic what-if graph sensitivities and suite reruns.
 * Hypotheses are documented perturbations, not predictive forecasts or generative plans.
 */

import type { PreparedRiskSubcategoryId } from "@/types/prepared-risk-index";
import type { ScenarioTemplateId } from "@/types/simulation";

export type StrategicPlanningSchemaVersion = "1";

export type PlanningHypothesisKind =
  | "what_if"
  | "dependency_diversification"
  | "propagation_reduction"
  | "restructuring"
  | "resilience_investment"
  | "stabilization";

export type PlanningHypothesisId =
  | "planning_privileged_segmentation"
  | "planning_backup_validation"
  | "planning_vendor_concentration"
  | "planning_dependency_hub_relief"
  | "planning_control_investment"
  | "planning_workflow_deconcentration"
  | "planning_dependency_edge_relief";

export type PlanningHypothesisDefinition = {
  id: PlanningHypothesisId;
  kind: PlanningHypothesisKind;
  title: string;
  question: string;
  operationalIntent: string;
};

export type ModeledChangeLine = {
  aspect: string;
  detail: string;
};

export type PortfolioScoreDelta = {
  organizationalRiskIndex: { baseline: number; planned: number; delta: number };
  preparedRiskOverall: { baseline: number; planned: number; delta: number };
  /** Largest absolute raw-score moves among subcategories (max 6). */
  subcategoryMoves: readonly {
    id: PreparedRiskSubcategoryId;
    label: string;
    baselineRaw: number;
    plannedRaw: number;
    delta: number;
  }[];
};

export type ScenarioPlanningComparisonRow = {
  scenarioId: ScenarioTemplateId;
  title: string;
  baselineBlast: number | null;
  plannedBlast: number | null;
  blastDelta: number | null;
  baselineStrain: number | null;
  plannedStrain: number | null;
  strainDelta: number | null;
  baselineApplicable: boolean;
  plannedApplicable: boolean;
  explainLine: string;
};

export type RemediationPathwayComparison = {
  baselineTopTitles: readonly string[];
  plannedTopTitles: readonly string[];
  note: string;
};

export type PlanningWorkspaceHypothesisResult = {
  hypothesis: PlanningHypothesisDefinition;
  modeledChanges: readonly ModeledChangeLine[];
  portfolio: PortfolioScoreDelta;
  scenarioComparisons: readonly ScenarioPlanningComparisonRow[];
  remediationPathways: RemediationPathwayComparison;
};

export type StrategicPlanningWorkspace = {
  schemaVersion: StrategicPlanningSchemaVersion;
  generatedAt: string;
  organizationId: string;
  disclaimers: readonly string[];
  methodologyNote: string;
  baseline: {
    organizationalRiskIndex: number;
    preparedRiskOverall: number;
    privilegedAccessRisk: string;
    highVendorConcentration: boolean;
    dependencyHubCount: number;
    scenarioRunCount: number;
    meanBlastRadius: number | null;
    meanStrainIndex: number | null;
  };
  hypotheses: readonly PlanningWorkspaceHypothesisResult[];
};

export const PLANNING_HYPOTHESIS_CATALOG: readonly PlanningHypothesisDefinition[] = [
  {
    id: "planning_privileged_segmentation",
    kind: "what_if",
    title: "Privileged access segmentation",
    question: "What if privileged access was segmented (PAM-class posture)?",
    operationalIntent:
      "Models a documented posture shift on the privileged-access node and reduced exploitability — same templates, reruns.",
  },
  {
    id: "planning_backup_validation",
    kind: "stabilization",
    title: "Backup validation discipline",
    question: "What if backup validation frequency and evidence improved?",
    operationalIntent:
      "Raises modeled organizational resilience to reflect stronger restore evidence without inventing new assets.",
  },
  {
    id: "planning_vendor_concentration",
    kind: "dependency_diversification",
    title: "Vendor concentration easing",
    question: "What if vendor concentration decreased on the highest-blast vendors?",
    operationalIntent:
      "Applies bounded de-risk on the top modeled vendor nodes by blast signal — exploratory, not a forecast of spend outcomes.",
  },
  {
    id: "planning_dependency_hub_relief",
    kind: "dependency_diversification",
    title: "Dependency hub load relief",
    question: "What if inbound load on modeled hubs was partially relieved?",
    operationalIntent:
      "Reduces operational criticality on dependency hub nodes identified by the exposure engine.",
  },
  {
    id: "planning_control_investment",
    kind: "resilience_investment",
    title: "Control hardening investment",
    question: "What if control resilience signals improved across modeled controls?",
    operationalIntent:
      "Increments resilience scores on control nodes within capped bounds — investment proxy, not ROI prediction.",
  },
  {
    id: "planning_workflow_deconcentration",
    kind: "restructuring",
    title: "Workflow de-concentration",
    question: "What if operational workflows were less concentrated in criticality?",
    operationalIntent:
      "Scales workflow operational criticality down uniformly — restructuring sensitivity, not org design advice.",
  },
  {
    id: "planning_dependency_edge_relief",
    kind: "propagation_reduction",
    title: "Single dependency tie relief",
    question: "What if one modeled dependency edge into a hub was removed?",
    operationalIntent:
      "Removes one deterministic depends_on edge into the primary hub when safe — narrows graph for propagation sensitivity only.",
  },
];
