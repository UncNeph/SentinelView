import type { SimulationRunResult, WeaknessSignal } from "@/types/simulation";

export function mergeWeaknessSignalsAcrossRuns(
  runs: readonly SimulationRunResult[],
): WeaknessSignal[] {
  const map = new Map<string, WeaknessSignal>();
  for (const run of runs) {
    for (const w of run.weaknesses) {
      const prev = map.get(w.key);
      if (!prev || w.severity > prev.severity) {
        map.set(w.key, w);
      }
    }
  }
  return [...map.values()].sort((a, b) => b.severity - a.severity || a.key.localeCompare(b.key));
}
