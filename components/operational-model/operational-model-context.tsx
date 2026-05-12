"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

const STORAGE_KEY = "sv_operational_model_focus";
const MAX_STORED_IDS = 48;
const MAX_STORED_LINES = 4;

export type OperationalScenarioFocus = {
  scenarioId: string;
  title: string;
  blastRadius: number;
  category: string;
  /** ISO timestamp when this lens was last written */
  updatedAt: string;
  /** Propagation scope for cross-module highlighting */
  propagationNodeIds?: string[];
  chainNodeIds?: string[];
  weaknessKeys?: string[];
  /** Short scenario context lines for preparedness / relationship panels */
  contextLines?: string[];
  operationalStrainIndex?: number;
};

export type OperationalFocusInput = Omit<OperationalScenarioFocus, "updatedAt">;

type OperationalModelContextValue = {
  /** True after client read of sessionStorage — safe to align pickers with stored lens */
  hydrated: boolean;
  focus: OperationalScenarioFocus | null;
  setOperationalFocus: (next: OperationalFocusInput) => void;
  clearOperationalFocus: () => void;
};

const OperationalModelContext = createContext<OperationalModelContextValue | null>(
  null,
);

function parseIdList(value: unknown, max: number): string[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const ids = value
    .filter((x): x is string => typeof x === "string")
    .slice(0, max)
    .sort((a, b) => a.localeCompare(b));
  return ids.length > 0 ? ids : undefined;
}

function parseStringList(value: unknown, max: number): string[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const lines = value
    .filter((x): x is string => typeof x === "string" && x.trim().length > 0)
    .map((s) => s.trim())
    .slice(0, max);
  return lines.length > 0 ? lines : undefined;
}

function readStoredFocus(): OperationalScenarioFocus | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as Partial<OperationalScenarioFocus>;
    if (
      typeof data.scenarioId === "string" &&
      typeof data.title === "string" &&
      typeof data.blastRadius === "number" &&
      typeof data.category === "string"
    ) {
      return {
        scenarioId: data.scenarioId,
        title: data.title,
        blastRadius: data.blastRadius,
        category: data.category,
        updatedAt: typeof data.updatedAt === "string" ? data.updatedAt : new Date().toISOString(),
        propagationNodeIds: parseIdList(data.propagationNodeIds, MAX_STORED_IDS),
        chainNodeIds: parseIdList(data.chainNodeIds, MAX_STORED_IDS),
        weaknessKeys: parseStringList(data.weaknessKeys, 12),
        contextLines: parseStringList(data.contextLines, MAX_STORED_LINES),
        operationalStrainIndex:
          typeof data.operationalStrainIndex === "number" ? data.operationalStrainIndex : undefined,
      };
    }
  } catch {
    /* ignore */
  }
  return null;
}

function writeStoredFocus(focus: OperationalScenarioFocus | null) {
  if (typeof window === "undefined") return;
  try {
    if (focus === null) {
      sessionStorage.removeItem(STORAGE_KEY);
    } else {
      const slim: OperationalScenarioFocus = {
        ...focus,
        propagationNodeIds: focus.propagationNodeIds?.slice(0, MAX_STORED_IDS),
        chainNodeIds: focus.chainNodeIds?.slice(0, MAX_STORED_IDS),
        contextLines: focus.contextLines?.slice(0, MAX_STORED_LINES),
        weaknessKeys: focus.weaknessKeys?.slice(0, 12),
      };
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(slim));
    }
  } catch {
    /* ignore quota / private mode */
  }
}

function sortedJoin(ids: readonly string[] | undefined): string {
  if (!ids?.length) return "";
  return [...ids].sort((a, b) => a.localeCompare(b)).join("|");
}

function focusFingerprint(f: OperationalScenarioFocus): string {
  return [
    f.scenarioId,
    f.title,
    f.blastRadius,
    f.category,
    sortedJoin(f.propagationNodeIds),
    sortedJoin(f.chainNodeIds),
    sortedJoin(f.weaknessKeys),
    (f.contextLines ?? []).join("¦"),
    f.operationalStrainIndex ?? "",
  ].join("~");
}

export function OperationalModelProvider({ children }: { children: ReactNode }) {
  const [focus, setFocusState] = useState<OperationalScenarioFocus | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setFocusState(readStoredFocus());
    setHydrated(true);
  }, []);

  const setOperationalFocus = useCallback((next: OperationalFocusInput) => {
    setFocusState((prev) => {
      const full: OperationalScenarioFocus = {
        ...next,
        updatedAt: new Date().toISOString(),
      };
      if (prev && focusFingerprint(prev) === focusFingerprint(full)) {
        return prev;
      }
      writeStoredFocus(full);
      return full;
    });
  }, []);

  const clearOperationalFocus = useCallback(() => {
    setFocusState(null);
    writeStoredFocus(null);
  }, []);

  const value = useMemo<OperationalModelContextValue>(
    () => ({
      hydrated,
      focus: hydrated ? focus : null,
      setOperationalFocus,
      clearOperationalFocus,
    }),
    [hydrated, focus, setOperationalFocus, clearOperationalFocus],
  );

  return (
    <OperationalModelContext.Provider value={value}>{children}</OperationalModelContext.Provider>
  );
}

export function useOperationalModel(): OperationalModelContextValue {
  const ctx = useContext(OperationalModelContext);
  if (!ctx) {
    throw new Error("useOperationalModel must be used within OperationalModelProvider");
  }
  return ctx;
}

/** Safe variant for optional use outside provider (returns null). */
export function useOperationalModelOptional(): OperationalModelContextValue | null {
  return useContext(OperationalModelContext);
}
