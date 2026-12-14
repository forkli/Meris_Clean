"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Sparkles, Stains, STAINS, Tiles } from "@/components/SurfaceArt";
import type { UsageStep } from "@/lib/usage";

const STEP_MS = 2200;
// Bezin izlediği yol; maske aynı yolu çizerek lekeleri siler (globals.css'teki usage-cloth ile aynı noktalar).
const WIPE_PATH = "M70 110H410L70 200H410L70 290H410";

export function UsageSteps({ steps }: { steps: UsageStep[] }) {
  const n = steps.length;
  // -1: başlamadı (kirli yüzey), 0..n-1: o adım oynuyor, n: bitti (temiz yüzey)
  const [phase, setPhase] = useState(-1);
  const root = useRef<HTMLDivElement>(null);
  const maskId = useId();

  // Bölüm ekrana girince bir kez oynar. Hareket azaltma açıksa doğrudan son hali gösterir.
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const t = setTimeout(() => setPhase(n), 0);
      return () => clearTimeout(t);
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        setPhase((p) => (p === -1 ? 0 : p));
        io.disconnect();
      },
      { threshold: 0.5 },
    );
    if (root.current) io.observe(root.current);
    return () => io.disconnect();
  }, [n]);

  useEffect(() => {
    if (phase < 0 || phase >= n) return;
    const t = setTimeout(() => setPhase(phase + 1), STEP_MS);
    return () => clearTimeout(t);
  }, [phase, n]);

  const idx = (k: UsageStep["kind"]) => steps.findIndex((s) => s.kind === k);
  const active = steps[phase]?.kind;
  const sprayed = phase >= idx("spray") && phase >= 0;
  const wiped = phase >= idx("wipe") && phase >= 0;

  return (
    <div className="usage" ref={root} style={{ ["--step" as string]: `${STEP_MS}ms` }}>
      <div className="usage-stage" data-active={active} data-spray={sprayed || undefined} data-wipe={wiped || undefined} data-done={phase >= n || undefined}>
        <svg viewBox="0 0 480 360" role="img" aria-label={steps.map((s) => s.text).join(", ")}>
          <defs>
            <mask id={maskId} maskUnits="userSpaceOnUse" x="0" y="0" width="480" height="360">
              <rect width="480" height="360" fill="#fff" />
              <path className="usage-erase" d={WIPE_PATH} pathLength={1} fill="none" stroke="#000" strokeWidth="120" strokeLinecap="round" strokeLinejoin="round" />
            </mask>
          </defs>
          <Tiles />
          <g mask={`url(#${maskId})`}>
            <Stains />
            <g className="usage-foam" fill="var(--liquid)">
              {STAINS.map((s, i) => (
                <circle key={s.x} cx={s.x} cy={s.y} r={s.r * 1.25} style={{ transitionDelay: `${300 + i * 140}ms` }} />
              ))}
            </g>
          </g>
          <g className="usage-sparkles"><Sparkles /></g>

          <g className="usage-nozzle" transform="translate(8 -22) scale(1.5)" fill="none" stroke="var(--petrol)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 20h50l16 12H70" />
            <path d="M32 20v22c0 6-8 8-8 18M62 32v10c0 6 8 8 8 18" />
            <path d="M50 32l-8 16" />
            <g className="usage-drops" fill="var(--liquid)" stroke="none">
              {[[70, 60, 5], [150, 96, 4], [110, 130, 6], [210, 70, 4], [180, 150, 5], [250, 120, 4]].map(([dx, dy, r], i) => (
                <circle key={i} cx="92" cy="32" r={r} style={{ ["--dx" as string]: `${dx}px`, ["--dy" as string]: `${dy}px`, animationDelay: `${i * 90}ms` }} />
              ))}
            </g>
          </g>

          <g className="usage-timer" transform="translate(410 36)">
            <circle r="22" fill="var(--glass)" stroke="var(--mist-2)" strokeWidth="2.4" />
            <circle className="usage-ring" r="22" fill="none" stroke="var(--liquid)" strokeWidth="4" strokeLinecap="round" pathLength={1} transform="rotate(-90)" />
            <path d="M0-10V0l7 5" fill="none" stroke="var(--petrol)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </g>

          <g className="usage-cloth">
            <rect x="-46" y="-30" width="92" height="60" rx="10" fill="var(--liquid)" />
            <path d="M-46 4c26-12 54 12 92 0" fill="none" stroke="var(--white)" strokeWidth="2.4" strokeLinecap="round" opacity="0.7" />
          </g>
        </svg>
      </div>

      <div>
        <ol className="usage-steps" role="list">
          {steps.map((s, i) => (
            <li key={s.kind}>
              <button type="button" aria-current={phase === i ? "step" : undefined} data-past={phase > i || undefined} onClick={() => setPhase(i)}>
                <span className="display" aria-hidden="true">{i + 1}</span>
                <span>{s.text}</span>
              </button>
            </li>
          ))}
        </ol>
        <button type="button" className="link usage-replay" onClick={() => setPhase(0)} style={{ visibility: phase < n ? "hidden" : undefined }}>
          Yeniden oynat
        </button>
      </div>
    </div>
  );
}
