"use client";

import { useCallback, useEffect, useState } from "react";

export type SimulationPlaybackControls = {
  stepIndex: number;
  frameCount: number;
  isPlaying: boolean;
  isFirst: boolean;
  isLast: boolean;
  setStepIndex: (i: number) => void;
  goPrev: () => void;
  goNext: () => void;
  goStart: () => void;
  goEnd: () => void;
  play: () => void;
  pause: () => void;
};

const DEFAULT_MS = 2600;

/**
 * Deterministic stepping — interval only advances the index; timeline content is pure data.
 */
export function useSimulationPlayback(
  frameCount: number,
  options?: { autoAdvanceMs?: number },
): SimulationPlaybackControls {
  const autoAdvanceMs = options?.autoAdvanceMs ?? DEFAULT_MS;
  const [stepIndex, setStepIndexState] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    setStepIndexState(0);
    setIsPlaying(false);
  }, [frameCount]);

  const setStepIndex = useCallback(
    (i: number) => {
      if (frameCount <= 0) return;
      const next = Math.min(frameCount - 1, Math.max(0, Math.floor(i)));
      setStepIndexState(next);
    },
    [frameCount],
  );

  useEffect(() => {
    if (!isPlaying || frameCount <= 1) return;
    const id = window.setInterval(() => {
      setStepIndexState((prev) => {
        if (prev >= frameCount - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, autoAdvanceMs);
    return () => window.clearInterval(id);
  }, [isPlaying, frameCount, autoAdvanceMs]);

  const goPrev = useCallback(() => {
    setStepIndexState((i) => Math.max(0, i - 1));
    setIsPlaying(false);
  }, []);

  const goNext = useCallback(() => {
    setStepIndexState((i) => Math.min(Math.max(0, frameCount - 1), i + 1));
  }, [frameCount]);

  const goStart = useCallback(() => {
    setStepIndexState(0);
    setIsPlaying(false);
  }, []);

  const goEnd = useCallback(() => {
    setStepIndexState(Math.max(0, frameCount - 1));
    setIsPlaying(false);
  }, [frameCount]);

  const play = useCallback(() => {
    if (frameCount <= 0) return;
    setStepIndexState((i) => (i >= frameCount - 1 ? 0 : i));
    setIsPlaying(true);
  }, [frameCount]);

  const pause = useCallback(() => setIsPlaying(false), []);

  const isFirst = stepIndex <= 0;
  const isLast = frameCount > 0 && stepIndex >= frameCount - 1;

  return {
    stepIndex,
    frameCount,
    isPlaying,
    isFirst,
    isLast,
    setStepIndex,
    goPrev,
    goNext,
    goStart,
    goEnd,
    play,
    pause,
  };
}
