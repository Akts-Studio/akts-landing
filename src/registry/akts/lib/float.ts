import * as React from "react";

export type Side = "top" | "bottom";
export type Align = "start" | "center" | "end";

/**
 * Places a floating element next to its trigger with position: fixed, so no
 * parent's overflow can clip it. Flips to the other side when there is no room
 * and stays 8px inside the viewport.
 */
export function place(trigger: HTMLElement, el: HTMLElement, side: Side = "bottom", align: Align = "start", gap = 6) {
  const t = trigger.getBoundingClientRect();
  const m = 8, vw = window.innerWidth, vh = window.innerHeight;
  el.style.maxHeight = "";
  const c = el.getBoundingClientRect();
  const below = vh - t.bottom - gap - m, above = t.top - gap - m;
  let s = side;
  if (s === "bottom" && c.height > below && above > below) s = "top";
  else if (s === "top" && c.height > above && below > above) s = "bottom";
  const room = s === "bottom" ? below : above;
  const h = Math.min(c.height, room);
  if (c.height > room) el.style.maxHeight = `${Math.max(120, room)}px`;
  const top = s === "bottom" ? t.bottom + gap : t.top - gap - h;
  let left = align === "start" ? t.left : align === "end" ? t.right - c.width : t.left + t.width / 2 - c.width / 2;
  left = Math.min(Math.max(m, left), Math.max(m, vw - m - c.width));
  el.style.top = `${Math.max(m, top)}px`;
  el.style.left = `${left}px`;
  el.dataset.side = s;
  const ox = align === "start" ? "left" : align === "end" ? "right" : "center";
  el.style.transformOrigin = `${ox} ${s === "bottom" ? "top" : "bottom"}`;
}

/**
 * Keeps an open floating element placed while the page scrolls or resizes, puts it
 * in the browser's top layer where supported, and closes it on an outside press or Escape.
 */
export function useFloating(open: boolean, onClose: () => void, opts: { side?: Side; align?: Align; gap?: number; matchWidth?: boolean } = {}) {
  const trigger = React.useRef<HTMLElement | null>(null);
  const content = React.useRef<HTMLElement | null>(null);
  const close = React.useRef(onClose);
  close.current = onClose;
  React.useLayoutEffect(() => {
    const el = content.current, tr = trigger.current;
    if (!open || !el || !tr) return;
    try { (el as HTMLElement & { showPopover?: () => void }).showPopover?.(); } catch { /* already shown */ }
    if (opts.matchWidth) el.style.minWidth = `${tr.getBoundingClientRect().width}px`;
    const update = () => place(tr, el, opts.side, opts.align, opts.gap);
    update();
    const onDown = (e: PointerEvent) => { const n = e.target as Node; if (!el.contains(n) && !tr.contains(n)) close.current(); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { e.stopPropagation(); close.current(); tr.focus(); } };
    window.addEventListener("scroll", update, true);
    window.addEventListener("resize", update);
    document.addEventListener("pointerdown", onDown, true);
    document.addEventListener("keydown", onKey, true);
    return () => {
      window.removeEventListener("scroll", update, true);
      window.removeEventListener("resize", update);
      document.removeEventListener("pointerdown", onDown, true);
      document.removeEventListener("keydown", onKey, true);
    };
  }, [open, opts.side, opts.align, opts.gap, opts.matchWidth]);
  return { trigger, content };
}

/** Classes every floating panel needs: fixed, out of the flow, above the page. */
export const floatingBase = "fixed z-50 m-0 inset-auto overflow-auto overscroll-contain p-0 akts-float";
