import * as React from "react";

/**
 * Reads the global motion knob (--akts-motion) so animations driven from JavaScript
 * follow the same speed as the CSS ones: 0 is off, 1 normal, 2 twice as slow.
 * Reduced motion always reads as 0.
 */
export function motionScale(el?: Element | null): number {
  if (typeof window === "undefined") return 1;
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return 0;
  const n = parseFloat(getComputedStyle(el ?? document.documentElement).getPropertyValue("--akts-motion"));
  return Number.isFinite(n) ? n : 1;
}

/** Pace of the newer components: normal matches the older ones, fast and slow sit either side. */
export type Tempo = "normal" | "fast" | "slow";
const TEMPO: Record<Tempo, number> = { normal: 0.7, fast: 0.45, slow: 1.1 };

/**
 * Scale for JavaScript timings in the newer components: the global motion knob times the
 * component's own tempo. Multiply a hand-written duration by this so it matches the CSS ones.
 */
export function tempoScale(tempo: Tempo = "normal", el?: Element | null): number {
  return motionScale(el) * (TEMPO[tempo] ?? TEMPO.normal);
}

/** The knob as React state; it updates when the page changes the speed. */
export function useMotionScale(): number {
  const [s, setS] = React.useState(1);
  React.useEffect(() => {
    const read = () => setS(motionScale());
    read();
    const mo = new MutationObserver(read);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["style", "class"] });
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    mq?.addEventListener?.("change", read);
    return () => { mo.disconnect(); mq?.removeEventListener?.("change", read); };
  }, []);
  return s;
}

export interface FrameLoop {
  /** Starts the loop again after it settled (frame returned false), if the element is on screen. */
  wake(): void;
  /** Stops for good and lets go of the observers. */
  stop(): void;
}

/**
 * A requestAnimationFrame loop that only runs while `el` is on screen and the tab is visible,
 * so an animation scrolled out of view or in a background tab costs nothing.
 * `frame` gets the frame time and the seconds since the last frame it ran (at most 0.1, so a
 * pause never shows up as a jump); returning false lets the loop rest until `wake()`, checking
 * again every half second.
 */
export function frameLoop(el: Element | null | undefined, frame: (now: number, dt: number) => boolean | void): FrameLoop {
  let raf = 0, onScreen = true, alive = true, resting = false, last = 0, nap: ReturnType<typeof setTimeout> | undefined;
  const visible = () => typeof document === "undefined" || !document.hidden;
  const run = (now: number) => {
    raf = 0;
    const dt = last ? Math.min(0.1, (now - last) / 1000) : 1 / 60;
    last = now;
    if (frame(now, dt) === false) {
      // Resting: look again twice a second, so a change to the motion setting still wakes it.
      resting = true; last = 0;
      nap = setTimeout(() => { resting = false; schedule(); }, 500);
      return;
    }
    schedule();
  };
  const schedule = () => { if (!raf && alive && !resting && onScreen && visible()) raf = requestAnimationFrame(run); };
  const pause = () => { if (raf) cancelAnimationFrame(raf); raf = 0; last = 0; };
  const io = el && typeof IntersectionObserver !== "undefined"
    ? new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; if (onScreen) schedule(); else pause(); }, { rootMargin: "100px" })
    : null;
  io?.observe(el!);
  const onVis = () => (visible() ? schedule() : pause());
  if (typeof document !== "undefined") document.addEventListener("visibilitychange", onVis);
  schedule();
  return {
    wake() { clearTimeout(nap); resting = false; schedule(); },
    stop() { alive = false; clearTimeout(nap); pause(); io?.disconnect(); if (typeof document !== "undefined") document.removeEventListener("visibilitychange", onVis); },
  };
}

/**
 * motionScale for a frame loop: reading computed style every frame forces a style pass,
 * so this reads it again at most every half second.
 */
export function cachedMotionScale(el?: Element | null): () => number {
  let value = motionScale(el), at = performance.now();
  return () => {
    const now = performance.now();
    if (now - at > 500) { value = motionScale(el); at = now; }
    return value;
  };
}
