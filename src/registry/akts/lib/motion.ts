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
