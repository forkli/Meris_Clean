"use client";

import { useRef, useState, type PointerEvent, type ReactNode } from "react";

/** Önce/sonra karşılaştırması: çizgi sürüklenir ya da ok tuşlarıyla kaydırılır. */
export function BeforeAfter({ before, after, label }: { before: ReactNode; after: ReactNode; label: string }) {
  const [pos, setPos] = useState(50);
  const box = useRef<HTMLDivElement>(null);

  function move(e: PointerEvent) {
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    setPos(Math.round(Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100))));
  }

  return (
    <div
      className="ba"
      ref={box}
      style={{ ["--pos" as string]: `${pos}%` }}
      onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); move(e); }}
      onPointerMove={(e) => { if (e.currentTarget.hasPointerCapture(e.pointerId)) move(e); }}
    >
      <div className="ba-layer">{after}</div>
      <div className="ba-layer ba-before">{before}</div>
      <span className="ba-tag ba-tag-before">Önce</span>
      <span className="ba-tag ba-tag-after">Sonra</span>
      <input type="range" className="sr-only" min={0} max={100} step={5} value={pos} aria-label={label} onChange={(e) => setPos(Number(e.target.value))} />
      <div className="ba-handle" aria-hidden="true"><span /></div>
    </div>
  );
}
