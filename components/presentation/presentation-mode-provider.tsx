"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type ReactNode } from "react";

import { PRESENTATION_MODE_COOKIE } from "@/lib/presentation-mode/constants";

import { PresentationModeContextProvider } from "@/components/presentation/presentation-mode-context";

import type { OrganizationRole } from "@/types/database";
import type { PresentationMode } from "@/types/presentation-mode";

function writePresentationModeCookie(mode: PresentationMode) {
  const maxAge = 60 * 60 * 24 * 365;
  document.cookie = `${PRESENTATION_MODE_COOKIE}=${mode}; Path=/; Max-Age=${maxAge}; SameSite=Lax`;
}

type PresentationModeProviderProps = {
  initialMode: PresentationMode;
  defaultFromRole: OrganizationRole | null;
  children: ReactNode;
};

export function PresentationModeProvider({
  initialMode,
  defaultFromRole,
  children,
}: PresentationModeProviderProps) {
  const router = useRouter();
  const [mode, setModeState] = useState<PresentationMode>(initialMode);

  useEffect(() => {
    setModeState(initialMode);
  }, [initialMode]);

  const setMode = useCallback(
    (next: PresentationMode) => {
      setModeState(next);
      writePresentationModeCookie(next);
      router.refresh();
    },
    [router],
  );

  const value = { mode, setMode, defaultFromRole };

  return (
    <PresentationModeContextProvider value={value}>{children}</PresentationModeContextProvider>
  );
}
