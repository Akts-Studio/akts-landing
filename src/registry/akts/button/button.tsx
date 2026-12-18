"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/registry/akts/lib/cn";
import { pressable, shapes, sizes, tones } from "@/registry/akts/lib/axes";

const buttonVariants = cva(
  cn("relative isolate inline-flex select-none items-center justify-center whitespace-nowrap font-medium font-[family-name:var(--akts-font-sans)] [&_svg]:size-[1.1em] [&_svg]:shrink-0", pressable),
  {
    variants: {
      tone: tones,
      shape: shapes,
      size: { ...sizes, icon: "size-10 p-0" },
    },
    defaultVariants: { tone: "solid", shape: "rounded", size: "md" },
  },
);

/**
 * Motion styles. Each one is a single prop; they all respect the tone, shape and size axes
 * and turn off under prefers-reduced-motion (see tokens.css, .akts-fx-*).
 */
export const effects = [
  "none",     // plain press scale
  "shine",    // a light band sweeps across on hover
  "beam",     // a light travels around the border
  "spotlight",// a soft light follows the cursor
  "magnetic", // the button leans toward the cursor
  "fill",     // the inverse color fills up from the bottom
  "arrow",    // an arrow slides in, the label makes room
  "lift",     // raised 3D key that sinks when pressed
  "shimmer",  // the label itself shimmers
  "glow",     // a soft halo breathes on hover
] as const;
export type Effect = (typeof effects)[number];

/**
 * Press ripples. They work with any effect.
 * wave: a filled circle grows from the press point while held and fades on release ·
 * ring: an outline ring spreads out · double: two rings, one after the other, like a drop in water
 */
export const ripples = ["none", "wave", "ring", "double"] as const;
export type Ripple = (typeof ripples)[number];

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  /** Render as the child element (e.g. a Next.js Link) instead of a <button>. */
  asChild?: boolean;
  /** Shows a spinner, keeps the width, blocks clicks. */
  loading?: boolean;
  /** Motion style, see `effects`. */
  /** "ripple" is still accepted from older code and acts like ripple="wave". */
  effect?: Effect | "ripple";
  /** Ripple on press, see `ripples`. Works with any effect. */
  ripple?: Ripple;
}

const Arrow = () => (
  <svg viewBox="0 0 16 16" fill="none" aria-hidden className="akts-fx-arrow-icon">
    <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, tone, shape, size, asChild = false, loading = false, effect = "none", ripple, disabled, children, onPointerMove, onPointerLeave, onPointerDown, onPointerUp, onPointerCancel, onKeyDown, onKeyUp, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    const kind: Ripple = asChild ? "none" : ripple && ripple !== "none" ? ripple : effect === "ripple" ? "wave" : "none";
    const fx = (effect !== "none" || kind !== "none") && !asChild;
    const [waves, setWaves] = React.useState<{ id: number; x: number; y: number; s: number; out?: boolean }[]>([]);
    const seq = React.useRef(0);
    const add = (el: HTMLElement, x: number, y: number) => {
      const r = el.getBoundingClientRect();
      const id = ++seq.current;
      const s = Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y)) * 2;
      setWaves((l) => [...l.slice(-4), { id, x, y, s, out: kind !== "wave" }]);
      // a fallback, in case the end event never comes (a hidden tab, an old engine)
      if (kind !== "wave") window.setTimeout(() => drop(id), 3000);
    };
    const release = () =>
      setWaves((l) => {
        if (!l.some((w) => !w.out)) return l;
        const ids = l.filter((w) => !w.out).map((w) => w.id);
        window.setTimeout(() => setWaves((n) => n.filter((w) => !ids.includes(w.id))), 3000);
        return l.map((w) => ({ ...w, out: true }));
      });
    const drop = (id: number) => setWaves((l) => l.filter((w) => w.id !== id));

    const move = (e: React.PointerEvent<HTMLButtonElement>) => {
      onPointerMove?.(e);
      if (effect !== "spotlight" && effect !== "magnetic") return;
      const el = e.currentTarget;
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      el.style.setProperty("--mx", `${x}px`);
      el.style.setProperty("--my", `${y}px`);
      if (effect === "magnetic") {
        el.style.setProperty("--tx", `${((x / r.width) - 0.5) * 10}px`);
        el.style.setProperty("--ty", `${((y / r.height) - 0.5) * 8}px`);
      }
    };
    const leave = (e: React.PointerEvent<HTMLButtonElement>) => {
      onPointerLeave?.(e);
      release();
      e.currentTarget.style.setProperty("--tx", "0px");
      e.currentTarget.style.setProperty("--ty", "0px");
    };
    const down = (e: React.PointerEvent<HTMLButtonElement>) => {
      onPointerDown?.(e);
      if (kind === "none" || e.button !== 0 || loading) return;
      const r = e.currentTarget.getBoundingClientRect();
      add(e.currentTarget, e.clientX - r.left, e.clientY - r.top);
    };
    const keyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
      onKeyDown?.(e);
      if (kind === "none" || e.repeat || loading || (e.key !== "Enter" && e.key !== " ")) return;
      const r = e.currentTarget.getBoundingClientRect();
      add(e.currentTarget, r.width / 2, r.height / 2);
      if (e.key === "Enter") window.setTimeout(release, 160);
    };

    const label = loading && !asChild ? (
      <>
        <span className="inline-flex items-center gap-[inherit] opacity-0">{children}</span>
        <span aria-hidden className="absolute inset-0 grid place-items-center">
          <span className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent" />
        </span>
      </>
    ) : fx ? (
      <span className="akts-fx-label relative z-[2] inline-flex items-center gap-[inherit]">
        {children}
        {effect === "arrow" && <Arrow />}
      </span>
    ) : (
      children
    );

    return (
      <Comp
        ref={ref}
        data-tone={tone ?? "solid"}
        data-shape={shape ?? "rounded"}
        data-effect={fx ? effect : undefined}
        data-ripple={kind !== "none" ? kind : undefined}
        aria-busy={loading || undefined}
        aria-disabled={loading || undefined}
        disabled={disabled}
        className={cn(buttonVariants({ tone, shape, size }), fx && "akts-fx", fx && effect !== "none" && effect !== "ripple" && `akts-fx-${effect}`, loading && "pointer-events-none", className)}
        onPointerMove={move}
        onPointerLeave={leave}
        onPointerDown={down}
        onPointerUp={(e: React.PointerEvent<HTMLButtonElement>) => { onPointerUp?.(e); release(); }}
        onPointerCancel={(e: React.PointerEvent<HTMLButtonElement>) => { onPointerCancel?.(e); release(); }}
        onKeyDown={keyDown}
        onKeyUp={(e: React.KeyboardEvent<HTMLButtonElement>) => { onKeyUp?.(e); release(); }}
        {...props}
        onClick={loading ? (e: React.MouseEvent<HTMLButtonElement>) => e.preventDefault() : props.onClick}
      >
        {asChild ? children : (
          <>
            {fx && <span aria-hidden className="akts-fx-layer" />}
            {kind !== "none" && (
              <span aria-hidden className="akts-waves">
                {waves.map((w) => (
              <span key={w.id} aria-hidden data-kind={kind} data-out={w.out || undefined} className="akts-wave" style={{ left: w.x, top: w.y, width: w.s, height: w.s }}
                onTransitionEnd={(e) => { if (kind === "wave" && e.propertyName === "opacity") drop(w.id); }}
                onAnimationEnd={(e) => { if (e.pseudoElement === (kind === "double" ? "::after" : "::before") && kind !== "wave") drop(w.id); }} />
                ))}
              </span>
            )}
            {label}
          </>
        )}
      </Comp>
    );
  },
);
Button.displayName = "Button";

export { buttonVariants };
