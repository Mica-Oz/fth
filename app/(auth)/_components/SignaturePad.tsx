"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { todayUS } from "./format";
import s from "./auth.module.css";

type Pt = { x: number; y: number };
export type Signature = { dataUrl: string; width: number; points: number } | null;

/**
 * Small dependency-free signature pad (pointer events → mouse, pen, touch).
 * Strokes are kept as points so the drawing survives resizes.
 * Reports a rough quality signal (width / point count) so callers can warn
 * about initials-only signatures — the most common IRS rejection reason.
 */
export default function SignaturePad({
  id,
  onChange,
  invalid,
  signerName,
  describedBy,
}: {
  id: string;
  onChange: (sig: Signature) => void;
  invalid?: boolean;
  signerName?: string;
  describedBy?: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const strokes = useRef<Pt[][]>([]);
  const drawing = useRef(false);
  const [active, setActive] = useState(false);
  const [empty, setEmpty] = useState(true);

  const redraw = useCallback(() => {
    const c = canvas.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const dpr = window.devicePixelRatio || 1;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.strokeStyle = "#0a1763";
    ctx.lineWidth = 2.2;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (const pts of strokes.current) {
      if (!pts.length) continue;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      if (pts.length === 1) ctx.lineTo(pts[0].x + 0.1, pts[0].y + 0.1);
      for (let i = 1; i < pts.length - 1; i++) {
        const mx = (pts[i].x + pts[i + 1].x) / 2;
        const my = (pts[i].y + pts[i + 1].y) / 2;
        ctx.quadraticCurveTo(pts[i].x, pts[i].y, mx, my);
      }
      if (pts.length > 1) ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
      ctx.stroke();
    }
  }, []);

  useEffect(() => {
    const c = canvas.current;
    if (!c) return;
    const fit = () => {
      const r = c.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      c.width = Math.round(r.width * dpr);
      c.height = Math.round(r.height * dpr);
      redraw();
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(c);
    return () => ro.disconnect();
  }, [redraw]);

  const pos = (e: React.PointerEvent): Pt => {
    const r = canvas.current!.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const report = () => {
    const all = strokes.current.flat();
    if (!all.length) return onChange(null);
    const xs = all.map((p) => p.x);
    onChange({ dataUrl: canvas.current!.toDataURL("image/png"), width: Math.max(...xs) - Math.min(...xs), points: all.length });
  };

  const clear = () => {
    strokes.current = [];
    redraw();
    setEmpty(true);
    onChange(null);
  };

  return (
    <div>
      <div className={`${s.sig} ${active ? s.sigActive : ""} ${invalid ? s.sigBad : ""}`}>
        {empty && <span className={s.sigPh}>Sign here with your mouse, trackpad or finger</span>}
        <span className={s.sigX} aria-hidden="true">×</span>
        <span className={s.sigLine} aria-hidden="true" />
        <div className={s.sigFoot} aria-hidden="true">
          <span>{signerName || "Signature of taxpayer"}</span>
          <span className="mono">{todayUS()}</span>
        </div>
        <canvas
          id={id}
          ref={canvas}
          role="img"
          aria-label={empty ? "Signature pad, empty" : "Signature pad, signed"}
          aria-describedby={describedBy}
          tabIndex={0}
          onPointerDown={(e) => {
            e.preventDefault();
            e.currentTarget.setPointerCapture(e.pointerId);
            drawing.current = true;
            setActive(true);
            strokes.current.push([pos(e)]);
            setEmpty(false);
            redraw();
          }}
          onPointerMove={(e) => {
            if (!drawing.current) return;
            const native = e.nativeEvent as PointerEvent;
            const evts = typeof native.getCoalescedEvents === "function" ? native.getCoalescedEvents() : [native];
            const r = canvas.current!.getBoundingClientRect();
            const cur = strokes.current[strokes.current.length - 1];
            for (const ev of evts) cur.push({ x: ev.clientX - r.left, y: ev.clientY - r.top });
            redraw();
          }}
          onPointerUp={() => {
            if (!drawing.current) return;
            drawing.current = false;
            setActive(false);
            report();
          }}
          onPointerCancel={() => {
            drawing.current = false;
            setActive(false);
            report();
          }}
        />
      </div>
      <div className={s.sigTools}>
        <span className="fine">Sign the way you sign paper documents — your full name, not initials.</span>
        <button type="button" className="btn btn-secondary btn-sm" onClick={clear} disabled={empty}>
          Clear
        </button>
      </div>
    </div>
  );
}
