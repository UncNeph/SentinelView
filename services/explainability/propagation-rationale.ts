import { explainDependencyAmplifications } from "@/services/explainability/dependency-amplification";
import { explainPropagationResilience } from "@/services/explainability/resilience-interpretation";
import { normalizeOperationalText, uniqueStrings } from "@/services/explainability/text";

import type { PropagationExplainability } from "@/types/explainability";
import type { OperationalPropagationResult } from "@/types/operational-propagation";

export function explainPropagationFromResult(
  prop: OperationalPropagationResult,
): PropagationExplainability {
  const framing =
    "Strain in this view moves along modeled operational dependencies (delivery, access, impact links), not along threat graphs.";

  const rationaleLines = uniqueStrings(
    [
      normalizeOperationalText(prop.explanation.origin.summary),
      ...prop.explanation.whyPropagationWidened.map((s) => normalizeOperationalText(s)),
    ],
    8,
  );

  const amplificationLines = explainDependencyAmplifications(prop.explanation.amplification);

  const resilienceLines = explainPropagationResilience(prop.explanation.dampening);

  const blastJustification = normalizeOperationalText(prop.explanation.finalBlastRationale);

  return {
    framing,
    rationaleLines,
    amplificationLines,
    resilienceLines,
    blastJustification,
  };
}
