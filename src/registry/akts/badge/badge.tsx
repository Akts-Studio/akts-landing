import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/registry/akts/lib/cn";
import { shapes, tones } from "@/registry/akts/lib/axes";

/** Motion styles for the label. */
export const badgeEffects = ["none", "ping", "pop", "shine", "beam", "shimmer"] as const;
export type BadgeEffect = (typeof badgeEffects)[number];

const badgeVariants = cva(
  "inline-flex select-none items-center gap-1 whitespace-nowrap font-medium leading-none [&_svg]:size-3 [&_svg]:shrink-0",
  {
    variants: {
      tone: tones,
      shape: shapes,
      size: { sm: "h-5 px-1.5 text-[11px]", md: "h-6 px-2 text-xs", lg: "h-7 px-2.5 text-[13px]" },
    },
    defaultVariants: { tone: "soft", shape: "pill", size: "md" },
  },
);

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {
  /** Small leading status dot in the current text color. */
  dot?: boolean;
  /** ping: the dot sends out a ring · pop: springs in when mounted · shine: a band sweeps across · beam: light circles the border · shimmer: the text shimmers */
  effect?: BadgeEffect;
}

export function Badge({ className, tone, shape, size, dot, effect = "none", children, ...props }: BadgeProps) {
  const fx = effect !== "none";
  return (
    <span
      data-tone={tone ?? "soft"}
      data-shape={shape ?? "pill"}
      data-effect={fx ? effect : undefined}
      className={cn(badgeVariants({ tone, shape, size }), "relative hover:opacity-100", fx && `akts-tag akts-tag-${effect}`, className)}
      {...props}
    >
      {fx && <span aria-hidden className="akts-fx-layer" />}
      {dot && <span aria-hidden className="akts-tag-dot relative size-1.5 rounded-full bg-current" />}
      {fx ? <span className="akts-tag-label relative z-[2] inline-flex items-center gap-[inherit]">{children}</span> : children}
    </span>
  );
}

export { badgeVariants };
