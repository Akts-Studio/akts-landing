import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/registry/akts/lib/cn";
import { resetPointer, trackPointer } from "@/registry/akts/lib/fx";

/** Motion styles for the surface. */
export const cardEffects = ["none", "tilt", "spotlight", "edge", "beam", "lift", "shine"] as const;
export type CardEffect = (typeof cardEffects)[number];

// Cards cap the pill shape at a large radius: a fully round surface stops reading as a card.
const cardVariants = cva("relative flex flex-col text-[var(--akts-fg)]", {
  variants: {
    tone: {
      solid: "bg-[var(--akts-primary)] text-[var(--akts-primary-fg)]",
      soft: "bg-[var(--akts-muted)]",
      outline: "border border-[var(--akts-border)] bg-[var(--akts-card)]",
      elevated: "border border-[var(--akts-hairline)] bg-[var(--akts-card)] shadow-[0_1px_2px_rgb(0_0_0/0.05),0_8px_24px_-8px_rgb(0_0_0/0.12)]",
      glass: "border border-[var(--akts-hairline-hi)] bg-[color-mix(in_oklab,var(--akts-card)_72%,transparent)] backdrop-blur-xl backdrop-saturate-150",
      liquid: "akts-liquid border border-transparent text-[var(--akts-fg)]",
    },
    shape: { square: "rounded-[var(--akts-radius-square)]", rounded: "rounded-[calc(var(--akts-radius-rounded)*1.4)]", pill: "rounded-[28px]" },
    padding: { none: "", sm: "p-4 gap-3", md: "p-6 gap-4", lg: "p-8 gap-5" },
  },
  defaultVariants: { tone: "outline", shape: "rounded", padding: "md" },
});

export interface CardProps extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof cardVariants> {
  /** tilt: leans toward the cursor in 3D · spotlight: light follows the cursor · edge: only the border lights up · beam: light circles the border · lift: rises on hover · shine: a band sweeps across */
  effect?: CardEffect;
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(({ className, tone, shape, padding, effect = "none", children, onPointerMove, onPointerLeave, ...props }, ref) => {
  const fx = effect !== "none";
  const follows = effect === "tilt" || effect === "spotlight" || effect === "edge";
  return (
    <div
      ref={ref}
      data-tone={tone ?? "outline"}
      data-shape={shape ?? "rounded"}
      data-effect={fx ? effect : undefined}
      onPointerMove={(e) => { onPointerMove?.(e); if (follows) trackPointer(e, effect === "tilt" ? 10 : 0); }}
      onPointerLeave={(e) => { onPointerLeave?.(e); if (effect === "tilt") resetPointer(e); }}
      className={cn(cardVariants({ tone, shape, padding }), fx && `akts-surface akts-surface-${effect}`, className)}
      {...props}
    >
      {fx && <span aria-hidden className="akts-fx-layer" />}
      {children}
    </div>
  );
});
Card.displayName = "Card";

export const CardHeader = ({ className, ...p }: React.HTMLAttributes<HTMLDivElement>) => <div className={cn("flex flex-col gap-1", className)} {...p} />;
export const CardTitle = ({ className, ...p }: React.HTMLAttributes<HTMLHeadingElement>) => <h3 className={cn("text-base font-semibold tracking-tight", className)} {...p} />;
export const CardDescription = ({ className, ...p }: React.HTMLAttributes<HTMLParagraphElement>) => <p className={cn("text-sm opacity-70", className)} {...p} />;
export const CardFooter = ({ className, ...p }: React.HTMLAttributes<HTMLDivElement>) => <div className={cn("mt-auto flex items-center gap-2 pt-2", className)} {...p} />;

export { cardVariants };
