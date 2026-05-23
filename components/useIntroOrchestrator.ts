/**
 * useIntroOrchestrator.ts
 * Centralized RAF-based timing orchestrator for the Sapphire intro.
 * Drives all phases from a single clock — use alongside SapphireIntro.tsx
 * or as a standalone controller for the Unity/video pipeline.
 *
 * SEQUENCE TIMELINE (all ms from t=0):
 *   0      → 400   : Black hold + canvas fade-in
 *   400    → 1840  : "SAPPHIRE PRODUCTIONS" typewriter  (19 chars × 72ms)
 *   1840   → 2740  : Hold + shine sweep (900ms)
 *   2860   → 4740  : "AND HOLLYWOOD MOTiON PiCTURES"  (29 chars × 58ms)
 *   4740   → 5640  : Hold + shine sweep (900ms)
 *   5740   → 6470  : "PRESENTS"  (8 chars × 90ms)
 *   6470   → 7570  : Hold (1100ms)
 *   7820   → 8535  : "KNOCKSSTUDiOS"  (13 chars × 55ms)
 *   8535   → 10735 : Title hold + shine (2200ms)
 *  10735   → 11935 : Fade-out (1200ms)
 *  Total  ≈ 11.9s
 */

import { useEffect, useRef, useState, useCallback } from "react";

export type IntroPhase =
  | "blackhold" | "line0" | "line0_shine" | "line1" | "line1_shine"
  | "line2" | "line3" | "line3_shine" | "fadeout" | "done";

export interface OrchestratorState {
  phase: IntroPhase;
  elapsedMs: number;
  activeLineIdx: number;
  visibleLineIdxs: number[];
  shineLineIdx: number | null;
  exiting: boolean;
}

export const TIMING = {
  BLACK_HOLD: 400,
  LINE0_TW: 19 * 72, LINE0_HOLD: 900, LINE0_GAP: 220,
  LINE1_TW: 29 * 58, LINE1_HOLD: 900, LINE1_GAP: 200,
  LINE2_TW:  8 * 90, LINE2_HOLD: 1100, LINE2_GAP: 250,
  LINE3_TW: 13 * 55, LINE3_HOLD: 2200,
  FADE: 1200,
} as const;

export const CUE_TIMES = (() => {
  const T = TIMING;
  const l0s = T.BLACK_HOLD;
  const l0e = l0s + T.LINE0_TW;
  const l0d = l0e + T.LINE0_HOLD;
  const l1s = l0d + T.LINE0_GAP;
  const l1e = l1s + T.LINE1_TW;
  const l1d = l1e + T.LINE1_HOLD;
  const l2s = l1d + T.LINE1_GAP;
  const l2e = l2s + T.LINE2_TW;
  const l2d = l2e + T.LINE2_HOLD;
  const l3s = l2d + T.LINE2_GAP;
  const l3e = l3s + T.LINE3_TW;
  const l3d = l3e + T.LINE3_HOLD;
  return { l0s,l0e,l0d, l1s,l1e,l1d, l2s,l2e,l2d, l3s,l3e,l3d,
           fadeStart: l3d, totalMs: l3d + T.FADE };
})();

export function useIntroOrchestrator(onComplete?: () => void) {
  const [state, setState] = useState<OrchestratorState>({
    phase: "blackhold", elapsedMs: 0, activeLineIdx: -1,
    visibleLineIdxs: [], shineLineIdx: null, exiting: false,
  });
  const startRef = useRef<number | null>(null);
  const rafRef   = useRef<number>(0);
  const doneRef  = useRef(false);
  const cues     = CUE_TIMES;

  const finish = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    cancelAnimationFrame(rafRef.current);
    setState((s) => ({ ...s, exiting: true, phase: "fadeout" }));
    setTimeout(() => { setState((s) => ({ ...s, phase: "done" })); onComplete?.(); }, TIMING.FADE);
  }, [onComplete]);

  useEffect(() => {
    const tick = (now: number) => {
      if (!startRef.current) startRef.current = now;
      const e = now - startRef.current;
      if (e >= cues.totalMs) { finish(); return; }

      let phase: IntroPhase = "blackhold";
      let activeLineIdx = -1;
      const vis: number[] = [];
      let shine: number | null = null;

      if      (e >= cues.fadeStart) { phase = "fadeout"; }
      else if (e >= cues.l3s) { phase = e>=cues.l3e?"line3_shine":"line3"; activeLineIdx=3; vis.push(0,1,2,3); if(e>=cues.l3e) shine=3; }
      else if (e >= cues.l2s) { phase = "line2"; activeLineIdx=2; vis.push(0,1,2); }
      else if (e >= cues.l1s) { phase = e>=cues.l1e?"line1_shine":"line1"; activeLineIdx=1; vis.push(0,1); if(e>=cues.l1e) shine=1; }
      else if (e >= cues.l0s) { phase = e>=cues.l0e?"line0_shine":"line0"; activeLineIdx=0; vis.push(0); if(e>=cues.l0e) shine=0; }

      setState({ phase, elapsedMs: e, activeLineIdx, visibleLineIdxs: vis, shineLineIdx: shine, exiting: false });
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [cues, finish]);

  return { state, skip: finish };
}
