"use client";
import * as React from "react";
import { Layers } from "lucide-react";
import { cn } from "@/registry/akts/lib/cn";
import { useMotionScale } from "@/registry/akts/lib/motion";

export interface DepthCardProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  surface?: "liquid" | "dark" | "card";
  badge?: React.ReactNode;
  title?: React.ReactNode;
  description?: React.ReactNode;
  /** Tilt strength; 0 turns the effect off. */
  intensity?: number;
}

/** Layered parallax card: badge, title and body move at different depths under a fine pointer. */
export function DepthCard({
  surface = "liquid",
  badge = (
    <>
      <Layers className="size-3.5" aria-hidden="true" />
      Z-depth 3D
    </>
  ),
  title = "Layered depth card",
  description = "Move the pointer and the front and back layers shift at different speeds.",
  intensity = 1,
  children,
  className,
  style,
  onPointerMove,
  onPointerLeave,
  ...rest
}: DepthCardProps) {
  const motion = useMotionScale();
  const [pt, setPt] = React.useState({ x: 0, y: 0 });
  const k = motion > 0 ? intensity : 0;

  const move = (e: React.PointerEvent<HTMLDivElement>) => {
    onPointerMove?.(e);
    if (!k || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    setPt({ x: ((e.clientX - r.left) / r.width - 0.5) * 2, y: ((e.clientY - r.top) / r.height - 0.5) * 2 });
  };
  const shift = (n: number) => `translate3d(${(pt.x * n * k).toFixed(1)}px, ${(pt.y * n * k).toFixed(1)}px, 0)`;

  return (
    <div
      data-slot="depth-card"
      data-surface={surface}
      data-active={pt.x !== 0 || pt.y !== 0 || undefined}
      className={cn("akts-dcard", className)}
      onPointerMove={move}
      onPointerLeave={(e) => { onPointerLeave?.(e); setPt({ x: 0, y: 0 }); }}
      style={{
        transform: k ? `perspective(700px) rotateX(${(-pt.y * 9 * k).toFixed(2)}deg) rotateY(${(pt.x * 11 * k).toFixed(2)}deg)` : undefined,
        ...style,
      }}
      {...rest}
    >
      {badge != null && <div className="akts-dcard-badge" style={{ transform: shift(10) }}>{badge}</div>}
      {title != null && <strong style={{ transform: shift(6) }}>{title}</strong>}
      {description != null && <p>{description}</p>}
      {children}
    </div>
  );
}
