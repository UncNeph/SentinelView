"use client";

import { createContext, useContext, type ReactNode } from "react";

import type { OrganizationRole } from "@/types/database";
import type { PresentationMode } from "@/types/presentation-mode";

export type PresentationModeContextValue = {
  mode: PresentationMode;
  setMode: (next: PresentationMode) => void;
  defaultFromRole: OrganizationRole | null;
};

const PresentationModeContext = createContext<PresentationModeContextValue | null>(null);

export function PresentationModeContextProvider({
  value,
  children,
}: {
  value: PresentationModeContextValue;
  children: ReactNode;
}) {
  return (
    <PresentationModeContext.Provider value={value}>
      {children}
    </PresentationModeContext.Provider>
  );
}

export function usePresentationMode(): PresentationModeContextValue {
  const ctx = useContext(PresentationModeContext);
  if (!ctx) {
    throw new Error("usePresentationMode must be used within PresentationModeProvider");
  }
  return ctx;
}

export function usePresentationModeOptional(): PresentationModeContextValue | null {
  return useContext(PresentationModeContext);
}
