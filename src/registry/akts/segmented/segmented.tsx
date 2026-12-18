import * as React from "react";
import { cn } from "@/registry/akts/lib/cn";
import { shapes, type Shape } from "@/registry/akts/lib/axes";

type Opt<T extends string> = { value: T; label?: React.ReactNode };

export interface SegmentedProps<T extends string> extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  options: readonly (T | Opt<T>)[];
  value?: T;
  defaultValue?: T;
  onValueChange?: (v: T) => void;
  /** soft: a light track, the picked part in the card color · solid: the picked part in the main color · outline: a framed track */
  tone?: "soft" | "solid" | "outline" | "glass";
  /** slide: the marker glides to the pick · spring: it glides and overshoots a little · fade: it fades in place · none */
  motion?: "slide" | "spring" | "fade" | "none";
  shape?: Shape;
  size?: "sm" | "md" | "lg";
  /** Stretch to the full width, parts equal. */
  block?: boolean;
}

const track = { soft: "bg-[var(--akts-muted)]", solid: "bg-[var(--akts-muted)]", outline: "border border-[var(--akts-border)]", glass: "border border-[var(--akts-hairline-hi)] bg-[color-mix(in_oklab,var(--akts-card)_60%,transparent)] backdrop-blur-xl" };
const mark = { soft: "bg-[var(--akts-card)] shadow-[0_1px_3px_rgb(0_0_0/0.12)]", solid: "bg-[var(--akts-primary)]", outline: "bg-[var(--akts-muted)]", glass: "bg-[var(--akts-card)] shadow-[0_1px_3px_rgb(0_0_0/0.12)]" };
const sz = { sm: "h-8 text-[13px]", md: "h-9 text-sm", lg: "h-11 text-[15px]" };

/** A row of choices where exactly one is picked; the marker moves to the pick. Arrow keys move the pick. */
export function Segmented<T extends string>({ options, value, defaultValue, onValueChange, tone = "soft", motion = "slide", shape = "rounded", size = "md", block, className, ...props }: SegmentedProps<T>) {
  const opts = options.map((o) => (typeof o === "string" ? { value: o, label: o } : { label: o.value, ...o })) as { value: T; label: React.ReactNode }[];
  const [inner, setInner] = React.useState<T>(defaultValue ?? opts[0]?.value);
  const cur = value ?? inner;
  const wrap = React.useRef<HTMLDivElement>(null);
  const [ind, setInd] = React.useState<{ x: number; w: number } | null>(null);
  const pick = (v: T) => { setInner(v); onValueChange?.(v); };
  React.useLayoutEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const measure = () => { const b = el.querySelector<HTMLElement>(`[data-v="${CSS.escape(cur)}"]`); if (b) setInd({ x: b.offsetLeft, w: b.offsetWidth }); };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [cur, opts.length]);
  const key = (e: React.KeyboardEvent) => {
    const i = opts.findIndex((o) => o.value === cur);
    const d = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const n = opts[(i + d + opts.length) % opts.length].value;
    pick(n);
    wrap.current?.querySelector<HTMLElement>(`[data-v="${CSS.escape(n)}"]`)?.focus();
  };
  const inner_r = shape === "pill" ? "rounded-full" : shape === "square" ? "rounded-[calc(var(--akts-radius-square)*0.6)]" : "rounded-[calc(var(--akts-radius-rounded)*0.7)]";
  return (
    <div ref={wrap} role="radiogroup" onKeyDown={key} data-motion={motion} className={cn("akts-seg relative inline-flex p-1", block && "flex w-full", track[tone], shapes[shape], sz[size], className)} {...props}>
      {ind && <span aria-hidden className={cn("akts-seg-ind absolute inset-y-1 left-0", inner_r, mark[tone])} style={{ transform: `translateX(${ind.x}px)`, width: ind.w }} />}
      {opts.map((o) => {
        const on = o.value === cur;
        return (
          <button key={o.value} type="button" role="radio" aria-checked={on} tabIndex={on ? 0 : -1} data-v={o.value} data-on={on || undefined} onClick={() => pick(o.value)}
            className={cn("relative z-[1] inline-flex items-center justify-center gap-1.5 whitespace-nowrap px-3 font-medium outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-[var(--akts-ring)]", inner_r, block && "flex-1",
              on ? (tone === "solid" ? "text-[var(--akts-primary-fg)]" : "text-[var(--akts-fg)]") : "text-[var(--akts-muted-fg)] hover:text-[var(--akts-fg)]")}>
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
