"use client";

import { useId, useState } from "react";
import type { MixCase } from "@/lib/usage";

// viewBox 480 × 360; sıvı tabanı y=300. Kap başına iç hat ve dolum yüksekliği.
const VESSELS = {
  cup: { inner: "M176 70V284a16 16 0 0 0 16 16h96a16 16 0 0 0 16-16V70Z", outline: "M176 70V284a16 16 0 0 0 16 16h96a16 16 0 0 0 16-16V70", fill: 200 },
  bucket: { inner: "M130 120l28 180h164l28-180Z", outline: "M130 120l28 180h164l28-180", fill: 150 },
} as const;

/** Yüzeye göre sulandırma: bir satır seçilince kap o orana göre dolar. */
export function MixGuide({ cases }: { cases: MixCase[] }) {
  const [sel, setSel] = useState(0);
  const clipId = useId();
  const c = cases[sel];
  const v = VESSELS[c.vessel];
  const pure = c.share >= 1;
  const product = Math.max(10, Math.round(c.share * v.fill));

  return (
    <div className="usage">
      <div className="usage-stage">
        <svg viewBox="0 0 480 360" role="img" aria-label={`${c.where}: ${c.how}`}>
          <defs>
            <clipPath id={clipId}><path d={v.inner} /></clipPath>
          </defs>
          <g clipPath={`url(#${clipId})`}>
            <rect className="mix-layer" x="100" y="300" width="280" height="200" fill="var(--mist-2)" style={{ transform: `translateY(${pure ? 0 : -v.fill}px)` }} />
            <rect className="mix-layer" x="100" y="300" width="280" height="200" fill="var(--liquid)" style={{ transform: `translateY(${-product}px)` }} />
          </g>
          <g fill="none" stroke="var(--petrol)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d={v.outline} />
            {c.vessel === "cup" ? <path d="M176 100h14M176 150h10M176 200h14M176 250h10" /> : <path d="M130 120C150 24 330 24 350 120" />}
          </g>
        </svg>
        <p className="mix-legend">
          <span><i style={{ background: "var(--liquid)" }} />Ürün</span>
          {pure ? <span>Su eklenmez</span> : <span><i style={{ background: "var(--mist-2)" }} />Su</span>}
        </p>
      </div>

      <ul className="usage-steps mix-list" role="list">
        {cases.map((x, i) => (
          <li key={x.where}>
            <button type="button" aria-pressed={i === sel} onClick={() => setSel(i)}>
              <span className="mix-where">{x.where}</span>
              <span>{x.how}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
