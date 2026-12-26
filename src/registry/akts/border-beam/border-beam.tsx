import * as React from "react";
import { cn } from "@/registry/akts/lib/cn";

export interface BorderBeamProps extends React.HTMLAttributes<HTMLDivElement> {
  /** beam: one light runs around the edge · dual: two lights on opposite sides · shine: a soft gleam sweeps the whole edge */
  variant?: "beam" | "dual" | "shine";
  speed?: "slow" | "normal" | "fast";
  /** How much of the edge the light covers. */
  length?: "short" | "normal" | "long";
  /** Border width in px. */
  width?: number;
  /** Only runs while the pointer is over it. */
  hover?: boolean;
}

const DUR = { slow: 9, normal: 6, fast: 3.5 };
const LEN = { short: 40, normal: 70, long: 120 };

/** Wraps any content and runs a light around its border. Still under reduced motion. */
export function BorderBeam({ variant = "beam", speed = "normal", length = "normal", width = 2, hover = false, className, style, children, ...props }: BorderBeamProps) {
  return (
    <div
      className={cn("akts-bbeam relative rounded-[var(--akts-radius-rounded)]", className)}
      data-variant={variant}
      data-hover={hover || undefined}
      style={{ "--dur": `${DUR[speed]}s`, "--len": `${LEN[length]}deg`, "--bw": `${width}px`, ...style } as React.CSSProperties}
      {...props}
    >
      {children}
      <span aria-hidden className="akts-bbeam-ring akts-bbeam-glow" />
      <span aria-hidden className="akts-bbeam-ring" />
    </div>
  );
}
