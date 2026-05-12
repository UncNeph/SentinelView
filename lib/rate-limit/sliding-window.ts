/**
 * In-process sliding-window counters (pilot / single-instance friendly).
 * Not distributed — each Node runtime holds its own view.
 */

type WindowSpec = {
  max: number;
  windowMs: number;
};

export type BurstWindowSpec = WindowSpec;

export type DualWindowSpec = {
  primary: WindowSpec;
  burst?: BurstWindowSpec;
};

const hits = new Map<string, number[]>();

function pruneOlder(timestamps: number[], cutoff: number): void {
  while (timestamps.length > 0 && timestamps[0]! < cutoff) {
    timestamps.shift();
  }
}

function maybePruneMap(): void {
  if (hits.size < 20_000 || Math.random() > 0.002) return;
  const now = Date.now();
  const staleCutoff = now - 24 * 60 * 60 * 1000;
  for (const [k, ts] of hits) {
    pruneOlder(ts, staleCutoff);
    if (ts.length === 0) hits.delete(k);
  }
}

function oldestRetryAfterSec(timestamps: number[], windowMs: number): number {
  if (timestamps.length === 0) return 1;
  const resetAt = timestamps[0]! + windowMs;
  return Math.max(1, Math.ceil((resetAt - Date.now()) / 1000));
}

function cloneWindowState(key: string, suffix: ":p" | ":b"): number[] {
  const fullKey = `${key}${suffix}`;
  const ts = hits.get(fullKey);
  return ts ? [...ts] : [];
}

/**
 * Inspect whether one hit would be allowed without recording it.
 */
export function peekSlidingWindows(
  keyBase: string,
  spec: DualWindowSpec,
): { ok: true } | { ok: false; retryAfterSec: number } {
  maybePruneMap();
  const now = Date.now();
  const primaryTs = cloneWindowState(keyBase, ":p");
  const pCutoff = now - spec.primary.windowMs;
  pruneOlder(primaryTs, pCutoff);
  if (primaryTs.length >= spec.primary.max) {
    return { ok: false, retryAfterSec: oldestRetryAfterSec(primaryTs, spec.primary.windowMs) };
  }
  if (spec.burst) {
    const burstTs = cloneWindowState(keyBase, ":b");
    const bCutoff = now - spec.burst.windowMs;
    pruneOlder(burstTs, bCutoff);
    if (burstTs.length >= spec.burst.max) {
      return { ok: false, retryAfterSec: oldestRetryAfterSec(burstTs, spec.burst.windowMs) };
    }
  }
  return { ok: true };
}

/**
 * Record one hit (call only after `peekSlidingWindows` returned ok for this key/spec).
 */
export function commitSlidingWindows(keyBase: string, spec: DualWindowSpec): void {
  maybePruneMap();
  const now = Date.now();
  const primaryKey = `${keyBase}:p`;
  const primaryTs = hits.get(primaryKey) ?? [];
  const pCutoff = now - spec.primary.windowMs;
  pruneOlder(primaryTs, pCutoff);
  primaryTs.push(now);
  hits.set(primaryKey, primaryTs);
  if (spec.burst) {
    const burstKey = `${keyBase}:b`;
    const burstTs = hits.get(burstKey) ?? [];
    const bCutoff = now - spec.burst.windowMs;
    pruneOlder(burstTs, bCutoff);
    burstTs.push(now);
    hits.set(burstKey, burstTs);
  }
}

/**
 * Returns whether the request may proceed; on success records one hit
 * against every satisfied window (primary + optional burst).
 */
export function tryConsumeSlidingWindows(
  keyBase: string,
  spec: DualWindowSpec,
): { ok: true } | { ok: false; retryAfterSec: number } {
  maybePruneMap();
  const peek = peekSlidingWindows(keyBase, spec);
  if (!peek.ok) return peek;
  commitSlidingWindows(keyBase, spec);
  return { ok: true };
}
