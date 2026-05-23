/**
 * SapphireIntro.tsx
 * Visual style: AuraBeat / deep-space cinematic (reference: NAhLIsk4FnY)
 * Palette    : near-black #050508, teal-cyan #00C8D4, ivory #E8E6E0, gold #C8A96E
 * Strict-mode React compatible. No external runtime deps beyond React itself.
 */

"use client";

import React, {
  useEffect, useRef, useState, useCallback, memo,
} from "react";
import styles from "../styles/SapphireIntro.module.css";

interface IntroLine {
  text: string;
  variant: "studio" | "connector" | "title" | "presents";
  delayMs: number;
  charIntervalMs: number;
  holdMs: number;
  shineSweep: boolean;
}

interface SapphireIntroProps {
  onComplete?: () => void;
  skipAfterMs?: number;
}

const INTRO_SEQUENCE: IntroLine[] = [
  { text: "SAPPHIRE PRODUCTIONS",          variant: "studio",   delayMs: 400, charIntervalMs: 72, holdMs: 900,  shineSweep: true  },
  { text: "AND HOLLYWOOD MOTiON PiCTURES", variant: "studio",   delayMs: 200, charIntervalMs: 58, holdMs: 900,  shineSweep: true  },
  { text: "PRESENTS",                      variant: "presents", delayMs: 300, charIntervalMs: 90, holdMs: 1100, shineSweep: false },
  { text: "KNOCKSSTUDiOS",                 variant: "title",    delayMs: 250, charIntervalMs: 55, holdMs: 2200, shineSweep: true  },
];

function useTypewriter(text: string, charIntervalMs: number, delayMs: number, active: boolean) {
  const [displayed, setDisplayed] = useState("");
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (!active) return;
    setDisplayed(""); setDone(false);
    let charIdx = 0;
    const startTimeout = setTimeout(() => {
      const charInterval = setInterval(() => {
        charIdx += 1;
        setDisplayed(text.slice(0, charIdx));
        if (charIdx >= text.length) { clearInterval(charInterval); setDone(true); }
      }, charIntervalMs);
    }, delayMs);
    return () => { clearTimeout(startTimeout); };
  }, [text, charIntervalMs, delayMs, active]);
  return { displayed, done };
}

interface LineProps { line: IntroLine; active: boolean; onDone: () => void; }

const IntroLineItem = memo(({ line, active, onDone }: LineProps) => {
  const { displayed, done } = useTypewriter(line.text, line.charIntervalMs, line.delayMs, active);
  const [shine, setShine] = useState(false);
  const calledRef = useRef(false);
  useEffect(() => {
    if (!done || calledRef.current) return;
    if (line.shineSweep) {
      const t1 = setTimeout(() => setShine(true), 80);
      const t2 = setTimeout(() => { calledRef.current = true; onDone(); }, line.holdMs + 80);
      return () => { clearTimeout(t1); clearTimeout(t2); };
    } else {
      const t = setTimeout(() => { calledRef.current = true; onDone(); }, line.holdMs);
      return () => clearTimeout(t);
    }
  }, [done, line.shineSweep, line.holdMs, onDone]);

  const lineClass = [
    styles.introLine,
    styles[`variant_${line.variant}`],
    active ? styles.active : "",
    shine ? styles.shineSweep : "",
  ].filter(Boolean).join(" ");

  return (
    <div className={lineClass} aria-label={line.text}>
      <span className={styles.lineInner}>
        {displayed}
        {active && !done && <span className={styles.cursor} aria-hidden="true" />}
      </span>
    </div>
  );
});
IntroLineItem.displayName = "IntroLineItem";

const CosmicBackground = memo(() => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);
  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas) return;
    const ctx = canvas.getContext("2d"); if (!ctx) return;
    const W = 960, H = 540;
    canvas.width = W; canvas.height = H;
    const STAR_COUNT = 320;
    const stars = Array.from({ length: STAR_COUNT }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      r: Math.random() * 1.4 + 0.2, opacity: Math.random() * 0.7 + 0.15,
      twinkleSpeed: Math.random() * 0.018 + 0.006, twinkleOffset: Math.random() * Math.PI * 2,
    }));
    const NEBULA = [
      { x: W*0.25, y: H*0.35, r: 180, color: "rgba(0,140,160,0.045)" },
      { x: W*0.72, y: H*0.55, r: 220, color: "rgba(10,60,120,0.04)"  },
      { x: W*0.50, y: H*0.15, r: 140, color: "rgba(60,0,120,0.03)"   },
      { x: W*0.85, y: H*0.20, r: 160, color: "rgba(0,100,140,0.035)" },
    ];
    let frame = 0;
    const render = () => {
      frame++;
      ctx.fillStyle = "#050508"; ctx.fillRect(0, 0, W, H);
      NEBULA.forEach(({ x, y, r, color }) => {
        const drift = Math.sin(frame * 0.003) * 6;
        const g = ctx.createRadialGradient(x+drift, y, 0, x+drift, y, r);
        g.addColorStop(0, color); g.addColorStop(1, "transparent");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x+drift, y, r, 0, Math.PI*2); ctx.fill();
      });
      stars.forEach((s) => {
        const t = Math.sin(frame * s.twinkleSpeed + s.twinkleOffset);
        ctx.globalAlpha = Math.max(0, Math.min(1, s.opacity + t * 0.25));
        ctx.fillStyle = "#d8eeff"; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI*2); ctx.fill();
      });
      ctx.globalAlpha = 1;
      const vg = ctx.createLinearGradient(0,0,0,H);
      vg.addColorStop(0,"rgba(5,5,8,0.72)"); vg.addColorStop(0.18,"rgba(5,5,8,0.12)");
      vg.addColorStop(0.82,"rgba(5,5,8,0.12)"); vg.addColorStop(1,"rgba(5,5,8,0.78)");
      ctx.fillStyle = vg; ctx.fillRect(0,0,W,H);
      const eg = ctx.createRadialGradient(W/2,H/2,H*0.3,W/2,H/2,H*0.85);
      eg.addColorStop(0,"transparent"); eg.addColorStop(1,"rgba(3,3,6,0.68)");
      ctx.fillStyle = eg; ctx.fillRect(0,0,W,H);
      const fP = (Math.sin(frame*0.0045)+1)/2;
      const fO = fP * 0.12;
      const fg = ctx.createLinearGradient(0,H*0.495,W,H*0.505);
      fg.addColorStop(0,"transparent"); fg.addColorStop(0.35,`rgba(0,200,212,${fO})`);
      fg.addColorStop(0.5,`rgba(180,240,255,${fO*1.8})`);
      fg.addColorStop(0.65,`rgba(0,200,212,${fO})`); fg.addColorStop(1,"transparent");
      ctx.fillStyle = fg; ctx.fillRect(0,H*0.48,W,H*0.04);
      rafRef.current = requestAnimationFrame(render);
    };
    rafRef.current = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);
  return <canvas ref={canvasRef} className={styles.bgCanvas} aria-hidden="true" />;
});
CosmicBackground.displayName = "CosmicBackground";

export default function SapphireIntro({ onComplete, skipAfterMs = 18000 }: SapphireIntroProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [visibleLines, setVisibleLines] = useState<number[]>([0]);
  const [exiting, setExiting] = useState(false);
  const [hidden, setHidden] = useState(false);

  const handleComplete = useCallback(() => {
    setExiting(true);
    setTimeout(() => { setHidden(true); onComplete?.(); }, 1200);
  }, [onComplete]);

  const advanceLine = useCallback((idx: number) => {
    const next = idx + 1;
    if (next < INTRO_SEQUENCE.length) {
      setActiveIdx(next);
      setVisibleLines((prev) => [...prev, next]);
    } else { handleComplete(); }
  }, [handleComplete]);

  useEffect(() => {
    const t = setTimeout(handleComplete, skipAfterMs);
    return () => clearTimeout(t);
  }, [handleComplete, skipAfterMs]);

  if (hidden) return null;
  return (
    <div className={[styles.introRoot, exiting ? styles.exit : ""].join(" ")} role="presentation" aria-live="polite">
      <CosmicBackground />
      <div className={styles.filmGrain} aria-hidden="true" />
      <div className={styles.chromaticAb} aria-hidden="true" />
      <div className={styles.stage}>
        {visibleLines.map((lineIdx) => (
          <IntroLineItem key={lineIdx} line={INTRO_SEQUENCE[lineIdx]}
            active={lineIdx === activeIdx} onDone={() => advanceLine(lineIdx)} />
        ))}
      </div>
      <button className={styles.skipBtn} onClick={handleComplete} aria-label="Skip intro">SKIP</button>
    </div>
  );
}
