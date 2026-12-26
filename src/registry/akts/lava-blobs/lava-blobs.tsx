"use client";
import * as React from "react";
import { cn } from "@/registry/akts/lib/cn";
import type { Tempo } from "@/registry/akts/lib/motion";

export interface LavaBlobsProps extends React.HTMLAttributes<HTMLDivElement> {
  /** rise: blobs climb and sink like a lava lamp · drift: they wander and meet sideways. */
  motion?: "rise" | "drift";
  /** Colour of the blobs: the theme accent easing into the background, or ink alone. */
  palette?: "accent" | "ink";
  /** crisp: blobs merge with a sharp, liquid edge · soft: they melt into a hazy glow. */
  edge?: "crisp" | "soft";
  count?: "few" | "many";
  /** Pace of the blobs; normal matches the other background components. */
  speed?: Tempo;
  /** Two custom CSS colours for the gradient; overrides palette. */
  colors?: [string, string];
  children?: React.ReactNode;
}

// Fixed layout so the server and the browser draw the same blobs.
const BLOBS = [
  { x: 90, y: 230, r: 46, dx: 30, dy: -150, d: 17, l: 0 },
  { x: 200, y: 260, r: 60, dx: -20, dy: -190, d: 23, l: -6 },
  { x: 310, y: 220, r: 42, dx: -40, dy: -140, d: 19, l: -11 },
  { x: 150, y: 80, r: 38, dx: 50, dy: 140, d: 21, l: -3 },
  { x: 270, y: 70, r: 50, dx: -60, dy: 160, d: 26, l: -14 },
  { x: 40, y: 140, r: 34, dx: 80, dy: 40, d: 15, l: -8 },
  { x: 360, y: 150, r: 36, dx: -90, dy: -30, d: 18, l: -5 },
  { x: 220, y: 150, r: 30, dx: 40, dy: 70, d: 13, l: -9 },
  { x: 120, y: 290, r: 52, dx: 60, dy: -60, d: 29, l: -2 },
  { x: 330, y: 300, r: 48, dx: -70, dy: -80, d: 27, l: -17 },
];

/**
 * Gooey blobs that slowly stretch, meet and merge, drawn as SVG with a blur and threshold filter.
 * CSS keyframes drive them, so they pause off screen and stop under reduced motion.
 */
export function LavaBlobs({
  motion = "rise",
  palette = "accent",
  edge = "crisp",
  count = "few",
  speed = "normal",
  colors,
  children,
  className,
  style,
  ...rest
}: LavaBlobsProps) {
  const root = React.useRef<HTMLDivElement>(null);
  const [paused, setPaused] = React.useState(false);
  const id = React.useId().replace(/:/g, "");

  React.useEffect(() => {
    const el = root.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setPaused(!e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const blobs = count === "many" ? BLOBS : BLOBS.slice(0, 6);
  const custom = colors ? ({ "--lv-a": colors[0], "--lv-b": colors[1] } as React.CSSProperties) : null;

  return (
    <div
      ref={root}
      data-slot="lava-blobs"
      data-motion={motion}
      data-palette={palette}
      data-edge={edge}
      data-tempo={speed}
      data-paused={paused || undefined}
      className={cn("akts-lava", className)}
      style={custom ? { ...custom, ...style } : style}
      {...rest}
    >
      <svg className="akts-lava-svg" viewBox="0 0 400 340" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <defs>
          <filter id={`${id}-goo`} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur in="SourceGraphic" stdDeviation={edge === "soft" ? 22 : 13} result="b" />
            {edge === "crisp" && (
              <feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10" />
            )}
          </filter>
          <linearGradient id={`${id}-fill`} x1="0" y1="0" x2="0.4" y2="1">
            <stop offset="0%" style={{ stopColor: "var(--lv-a)" }} />
            <stop offset="100%" style={{ stopColor: "var(--lv-b)" }} />
          </linearGradient>
        </defs>
        <g filter={`url(#${id}-goo)`} fill={`url(#${id}-fill)`}>
          {blobs.map((b, i) => (
            <circle
              key={i}
              className="akts-lava-blob"
              cx={b.x}
              cy={b.y}
              r={b.r}
              style={
                {
                  "--dx": `${motion === "rise" ? b.dx * 0.3 : b.dx}px`,
                  "--dy": `${motion === "rise" ? b.dy : b.dy * 0.4}px`,
                  "--d": `${b.d}s`,
                  "--l": `${b.l}s`,
                } as React.CSSProperties
              }
            />
          ))}
          <ellipse className="akts-lava-pool" cx="200" cy="350" rx="230" ry="40" />
        </g>
      </svg>
      <div className="akts-lava-body">{children}</div>
    </div>
  );
}
