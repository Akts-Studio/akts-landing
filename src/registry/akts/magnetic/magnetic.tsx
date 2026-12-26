import * as React from "react";
import { cn } from "@/registry/akts/lib/cn";
import { motionScale } from "@/registry/akts/lib/motion";

const PULL = { soft: 0.18, normal: 0.32, strong: 0.5 } as const;

export interface MagneticProps extends React.HTMLAttributes<HTMLDivElement> {
  /** How far the element follows the pointer. */
  strength?: keyof typeof PULL;
  /** Extra distance in px around the element where the pull starts. */
  range?: number;
  /** The element's content moves a little further than the element itself, for depth. */
  inner?: boolean;
}

/**
 * Pulls its child toward the pointer when the pointer comes close, and springs back when it leaves.
 * Mouse and trackpad only; still on touch and under reduced motion.
 */
export function Magnetic({ strength = "normal", range = 40, inner = true, className, children, ...props }: MagneticProps) {
  const ref = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia?.("(hover: hover) and (pointer: fine)").matches) return;
    let raf = 0, x = 0, y = 0, on = false;
    const apply = () => {
      raf = 0;
      el.style.setProperty("--mx", `${x}px`);
      el.style.setProperty("--my", `${y}px`);
      el.toggleAttribute("data-on", on);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || motionScale(el) === 0) return;
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2, cy = r.top + r.height / 2, dx = e.clientX - cx, dy = e.clientY - cy;
      const inside = Math.abs(dx) < r.width / 2 + range && Math.abs(dy) < r.height / 2 + range;
      const k = PULL[strength];
      const nx = inside ? dx * k : 0, ny = inside ? dy * k : 0;
      if (nx === x && ny === y && inside === on) return;
      x = nx; y = ny; on = inside;
      if (!raf) raf = requestAnimationFrame(apply);
    };
    window.addEventListener("pointermove", move, { passive: true });
    const out = () => { x = 0; y = 0; on = false; if (!raf) raf = requestAnimationFrame(apply); };
    document.documentElement.addEventListener("pointerleave", out);
    return () => {
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", out);
      cancelAnimationFrame(raf);
    };
  }, [strength, range]);

  return (
    <div ref={ref} className={cn("akts-magnet inline-block", className)} data-inner={inner || undefined} {...props}>
      <div className="akts-magnet-in">{children}</div>
    </div>
  );
}
