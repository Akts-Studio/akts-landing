import * as React from "react";
import { cn } from "@/registry/akts/lib/cn";
import type { Shape } from "@/registry/akts/lib/axes";
import { useMotionScale } from "@/registry/akts/lib/motion";

const tones = {
  solid: "border-0 bg-[var(--akts-primary)] text-[var(--akts-primary-fg)]",
  outline: "border border-[var(--akts-border)] bg-[var(--akts-bg)] text-[var(--akts-fg)] shadow-[0_4px_16px_rgb(0_0_0/0.08)]",
  glass: "border border-[var(--akts-hairline-hi)] bg-[color-mix(in_oklab,var(--akts-card)_80%,transparent)] text-[var(--akts-fg)] backdrop-blur-xl",
  liquid: "akts-liquid border border-transparent text-[var(--akts-fg)]",
} as const;
const radius: Record<Shape, string> = { square: "rounded-[4px]", rounded: "rounded-[8px]", pill: "rounded-full" };
type Side = "top" | "bottom" | "left" | "right";
const OPP: Record<Side, Side> = { top: "bottom", bottom: "top", left: "right", right: "left" };

/** Entrance styles. fade · scale: grows a little · slide: moves out from the trigger · spring: pops out with a bounce · blur: sharpens out of a blur */
export const tooltipMotions = ["scale", "fade", "slide", "spring", "blur"] as const;

export interface TooltipProps {
  content: React.ReactNode;
  children: React.ReactElement;
  /** Preferred side; it flips when there is no room. */
  side?: Side;
  tone?: keyof typeof tones;
  shape?: Shape;
  motion?: (typeof tooltipMotions)[number];
  /** A small pointer toward the trigger. */
  arrow?: boolean;
  /** ms before it shows; leaving hides it at once. */
  delay?: number;
  className?: string;
}

function placeTip(t: HTMLElement, el: HTMLElement, want: Side, gap: number) {
  const r = t.getBoundingClientRect(), c = el.getBoundingClientRect();
  const m = 8, vw = window.innerWidth, vh = window.innerHeight;
  const room: Record<Side, number> = { top: r.top, bottom: vh - r.bottom, left: r.left, right: vw - r.right };
  const need = (s: Side) => (s === "top" || s === "bottom" ? c.height : c.width) + gap + m;
  let s = want;
  if (room[s] < need(s) && room[OPP[s]] > room[s]) s = OPP[s];
  let top: number, left: number;
  if (s === "top" || s === "bottom") { top = s === "top" ? r.top - gap - c.height : r.bottom + gap; left = r.left + r.width / 2 - c.width / 2; }
  else { left = s === "left" ? r.left - gap - c.width : r.right + gap; top = r.top + r.height / 2 - c.height / 2; }
  left = Math.min(Math.max(m, left), Math.max(m, vw - m - c.width));
  top = Math.min(Math.max(m, top), Math.max(m, vh - m - c.height));
  el.style.left = `${left}px`;
  el.style.top = `${top}px`;
  el.dataset.side = s;
  el.style.setProperty("--arrow", s === "top" || s === "bottom" ? `${r.left + r.width / 2 - left}px` : `${r.top + r.height / 2 - top}px`);
}

/**
 * Tooltip that shows on hover and keyboard focus. It opens in the top layer, so no
 * box clips it, flips to the other side near the edge, and has five entrance styles.
 */
export function Tooltip({ content, children, side = "top", tone = "solid", shape = "rounded", motion = "scale", arrow = true, delay = 300, className }: TooltipProps) {
  const id = React.useId();
  const scale = useMotionScale();
  const tr = React.useRef<HTMLSpanElement>(null);
  const tip = React.useRef<HTMLSpanElement>(null);
  const [state, setState] = React.useState<"closed" | "open" | "closing">("closed");
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  const show = () => { clearTimeout(timer.current); timer.current = setTimeout(() => setState("open"), state === "closing" ? 0 : delay); };
  const hide = () => {
    clearTimeout(timer.current);
    setState((s) => (s === "closed" ? s : "closing"));
    timer.current = setTimeout(() => setState("closed"), 140 * scale);
  };
  React.useEffect(() => () => clearTimeout(timer.current), []);
  React.useLayoutEffect(() => {
    const el = tip.current, t = tr.current;
    if (state !== "open" || !el || !t) return;
    try { (el as HTMLElement & { showPopover?: () => void }).showPopover?.(); } catch { /* already shown */ }
    const update = () => placeTip(t, el, side, arrow ? 10 : 6);
    update();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") hide(); };
    window.addEventListener("scroll", update, true);
    window.addEventListener("resize", update);
    document.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("scroll", update, true); window.removeEventListener("resize", update); document.removeEventListener("keydown", onKey); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state, side, arrow]);
  return (
    <span ref={tr} className="inline-flex" onPointerEnter={show} onPointerLeave={hide} onFocus={show} onBlur={hide}>
      {React.cloneElement(children as React.ReactElement<Record<string, unknown>>, { "aria-describedby": id })}
      {state !== "closed" && (
        <span
          ref={tip}
          role="tooltip"
          id={id}
          popover="manual"
          data-state={state}
          data-motion={motion}
          data-side={side}
          className={cn("akts-tip pointer-events-none fixed inset-auto z-50 m-0 overflow-visible whitespace-nowrap px-2 py-1 text-xs font-medium", tones[tone], radius[shape], className)}
        >
          {content}
          {arrow && <span aria-hidden className="akts-tip-arrow" />}
        </span>
      )}
    </span>
  );
}
