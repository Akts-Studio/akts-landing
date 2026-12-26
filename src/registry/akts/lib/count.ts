"use client";

import * as React from "react";
import { motionScale } from "@/registry/akts/lib/motion";

/** var(--akts-ease-out), cubic-bezier(0.22, 1, 0.36, 1), solved for x so JavaScript counts on the same curve as the CSS. */
export function easeOut(x: number): number {
  const x1 = 0.22, y1 = 1, x2 = 0.36, y2 = 1;
  const bx = (t: number) => 3 * (1 - t) * (1 - t) * t * x1 + 3 * (1 - t) * t * t * x2 + t * t * t;
  const by = (t: number) => 3 * (1 - t) * (1 - t) * t * y1 + 3 * (1 - t) * t * t * y2 + t * t * t;
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  let lo = 0, hi = 1, t = x;
  for (let i = 0; i < 20; i++) {
    t = (lo + hi) / 2;
    if (bx(t) < x) lo = t; else hi = t;
  }
  return by(t);
}

/** True from the moment the element is at least `threshold` in view; stays true after that. */
export function useInView(ref: React.RefObject<Element | null>, enabled = true, threshold = 0.3): boolean {
  const [seen, setSeen] = React.useState(!enabled);
  React.useEffect(() => {
    if (!enabled) { setSeen(true); return; }
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") { setSeen(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, enabled, threshold]);
  return seen;
}

/**
 * How far an opening count has come, from 0 to 1. It starts when `run` turns true and stays at 1
 * afterwards, so later changes to the numbers show at once. Off (always 1) when `enabled` is false,
 * with reduced motion, or with the page's motion knob at 0; the knob also slows it down.
 */
export function useCountUp(run: boolean, enabled = true, duration = 1100): number {
  const [p, setP] = React.useState(enabled ? 0 : 1);
  const done = React.useRef(!enabled);
  React.useEffect(() => {
    if (!enabled) { done.current = true; setP(1); return; }
    if (!run || done.current) return;
    const m = motionScale();
    if (!m) { done.current = true; setP(1); return; }
    let raf = 0, t0 = 0;
    const step = (t: number) => {
      if (!t0) t0 = t;
      const k = Math.min(1, (t - t0) / (duration * m));
      setP(easeOut(k));
      if (k < 1) raf = requestAnimationFrame(step);
      else done.current = true;
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [run, enabled, duration]);
  return p;
}

/** `value` part of the way there; whole numbers stay whole while they count. */
export function counted(value: number, p: number): number {
  if (p >= 1) return value;
  const v = value * p;
  return Number.isInteger(value) ? Math.round(v) : v;
}
