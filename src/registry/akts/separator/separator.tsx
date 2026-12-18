import * as React from "react";
import { cn } from "@/registry/akts/lib/cn";

export interface SeparatorProps extends React.HTMLAttributes<HTMLDivElement> {
  orientation?: "horizontal" | "vertical";
  /** solid, dashed or a line that fades out at both ends */
  variant?: "solid" | "dashed" | "fade";
  /** Text in the middle, such as "or". */
  label?: React.ReactNode;
  /** Purely visual by default; set false when it separates sections a screen reader should know about. */
  decorative?: boolean;
}

const line = { solid: "bg-[var(--akts-hairline-hi)]", dashed: "border-dashed border-[var(--akts-border)]", fade: "bg-[linear-gradient(90deg,transparent,var(--akts-border),transparent)]" };

/** A thin line between sections, with optional text in the middle. */
export function Separator({ orientation = "horizontal", variant = "solid", label, decorative = true, className, ...props }: SeparatorProps) {
  const a11y = decorative ? { role: "none" } : { role: "separator", "aria-orientation": orientation };
  const v = orientation === "vertical";
  const bar = cn(v ? "w-px self-stretch" : "h-px w-full", variant === "dashed" ? (v ? "border-l" : "border-t") : line[variant], variant === "fade" && v && "bg-[linear-gradient(180deg,transparent,var(--akts-border),transparent)]");
  if (!label || v) return <div {...a11y} className={cn("shrink-0", bar, className)} {...props} />;
  return (
    <div {...a11y} className={cn("flex w-full items-center gap-3 text-[12.5px] text-[var(--akts-dim)]", className)} {...props}>
      <span className={cn("flex-1", bar)} />
      <span className="shrink-0">{label}</span>
      <span className={cn("flex-1", bar)} />
    </div>
  );
}
