// Kullanım animasyonunun ve önce/sonra örneğinin ortak çizimi: fayans yüzey ve üstündeki lekeler.
// viewBox 480 × 360; yüzey 40,70 → 440,330.

export const STAINS = [
  { x: 132, y: 138, r: 30 },
  { x: 296, y: 118, r: 22 },
  { x: 358, y: 226, r: 34 },
  { x: 176, y: 262, r: 24 },
  { x: 250, y: 196, r: 16 },
];

export function Tiles() {
  return (
    <g>
      <rect x="40" y="70" width="400" height="260" rx="2" fill="var(--white)" stroke="var(--mist-2)" strokeWidth="1.6" />
      <path d="M140 70v260M240 70v260M340 70v260M40 157h400M40 244h400" stroke="var(--mist)" strokeWidth="1.6" />
    </g>
  );
}

export function Stains() {
  return (
    <g fill="var(--ink-soft)">
      {STAINS.map((s) => (
        <g key={s.x} opacity="0.42">
          <ellipse cx={s.x} cy={s.y} rx={s.r} ry={s.r * 0.72} />
          <circle cx={s.x + s.r * 0.9} cy={s.y - s.r * 0.5} r={s.r * 0.28} />
          <circle cx={s.x - s.r * 0.8} cy={s.y + s.r * 0.62} r={s.r * 0.2} />
        </g>
      ))}
    </g>
  );
}

export function Sparkles() {
  return (
    <g stroke="var(--liquid)" strokeWidth="2.4" strokeLinecap="round" fill="none">
      <path d="M120 112v28M106 126h28" />
      <path d="M352 196v40M332 216h40" />
      <path d="M214 268v20M204 278h20" />
    </g>
  );
}

/** Fotoğraf yokken önce/sonra kaydırıcısını göstermek için örnek çizim. */
export function SurfaceArt({ dirty }: { dirty: boolean }) {
  return (
    <svg viewBox="30 60 420 280" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <Tiles />
      {dirty ? <Stains /> : <Sparkles />}
    </svg>
  );
}
