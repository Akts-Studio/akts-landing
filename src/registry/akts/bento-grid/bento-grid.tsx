"use client";

import * as React from "react";
import { ArrowRight } from "lucide-react";
import { cn } from "@/registry/akts/lib/cn";

export interface BentoGridProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Number of columns on desktop. */
  columns?: 3 | 4;
  /** Pointer-tracking radial spotlight on every card. */
  spotlight?: boolean;
  /** Card hover treatment. */
  hover?: "lift" | "glow" | "none";
}

export const BentoGrid = React.forwardRef<HTMLDivElement, BentoGridProps>(function BentoGrid(
  { columns = 3, spotlight = true, hover = "lift", className, ...rest },
  ref,
) {
  return (
    <div
      ref={ref}
      data-slot="bento-grid"
      data-cols={columns}
      data-spotlight={spotlight || undefined}
      data-hover={hover}
      className={cn("akts-bento", className)}
      {...rest}
    />
  );
});

export interface BentoCardProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  title: React.ReactNode;
  description?: React.ReactNode;
  icon?: React.ReactNode;
  /** Live visual placed in the upper / background area of the card. */
  visual?: React.ReactNode;
  /** Optional bottom action label revealed on hover. */
  cta?: string;
  href?: string;
  onAction?: () => void;
  colSpan?: 1 | 2 | 3;
  rowSpan?: 1 | 2;
}

export const BentoCard = React.forwardRef<HTMLDivElement, BentoCardProps>(function BentoCard(
  {
    title,
    description,
    icon,
    visual,
    cta,
    href,
    onAction,
    colSpan = 1,
    rowSpan = 1,
    className,
    onPointerMove,
    ...rest
  },
  ref,
) {
  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--akts-bx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--akts-by", `${e.clientY - r.top}px`);
    onPointerMove?.(e);
  };

  return (
    <div
      ref={ref}
      data-slot="bento-card"
      data-col={colSpan}
      data-row={rowSpan}
      onPointerMove={handleMove}
      className={cn("akts-bento-card", className)}
      {...rest}
    >
      <div className="akts-bento-spot" aria-hidden="true" />
      {visual ? <div className="akts-bento-visual">{visual}</div> : null}
      <div className="akts-bento-body">
        {icon ? <div className="akts-bento-ico" aria-hidden="true">{icon}</div> : null}
        <h3 className="akts-bento-title">{title}</h3>
        {description ? <p className="akts-bento-desc">{description}</p> : null}
      </div>
      {cta ? (
        <div className="akts-bento-cta-wrap">
          {href ? (
            <a href={href} className="akts-bento-cta">
              {cta}
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </a>
          ) : (
            <button type="button" onClick={onAction} className="akts-bento-cta">
              {cta}
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      ) : null}
    </div>
  );
});
