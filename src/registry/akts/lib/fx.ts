import type * as React from "react";

/**
 * Writes the pointer position into CSS variables on the element:
 * --mx / --my (px inside the element) and, with tilt, --rx / --ry (degrees).
 * Motion styles in akts.css read these; nothing re-renders.
 */
export function trackPointer(e: React.PointerEvent<HTMLElement>, tilt = 0) {
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  const x = e.clientX - r.left, y = e.clientY - r.top;
  el.style.setProperty("--mx", `${x}px`);
  el.style.setProperty("--my", `${y}px`);
  if (tilt) {
    el.style.setProperty("--ry", `${((x / r.width) - 0.5) * tilt}deg`);
    el.style.setProperty("--rx", `${(0.5 - (y / r.height)) * tilt}deg`);
  }
}

export function resetPointer(e: React.PointerEvent<HTMLElement>) {
  const el = e.currentTarget;
  el.style.setProperty("--rx", "0deg");
  el.style.setProperty("--ry", "0deg");
}
