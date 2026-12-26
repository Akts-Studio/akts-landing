"use client";
import * as React from "react";
import { cn } from "@/registry/akts/lib/cn";
import { useMotionScale } from "@/registry/akts/lib/motion";

export interface ContourFieldProps extends React.HTMLAttributes<HTMLDivElement> {
  terrain?: "ridge" | "tide" | "fold";
  density?: "open" | "fine";
}
/** Layered elevation lines. Pointer displacement decays with distance from the cursor. */
export function ContourField({
  terrain = "ridge",
  density = "fine",
  className,
  children,
  ...rest
}: ContourFieldProps) {
  const ref = React.useRef<HTMLCanvasElement>(null);
  const scale = useMotionScale();
  React.useEffect(() => {
    const canvas = ref.current!,
      ctx = canvas.getContext("2d");
    if (!ctx) return;
    let frame = 0,
      width = 0,
      height = 0,
      active = false,
      time = 0,
      last = 0;
    let mouse = 0.5,
      target = 0.5,
      lift = 0,
      goal = 0;
    function draw(now: number) {
      frame = 0;
      if (!active || document.hidden) return;
      const dt = Math.min(50, now - last);
      last = now;
      if (scale) time += (dt / scale) * 0.00065;
      const follow = scale ? 1 - Math.exp(-dt / 95) : 1;
      mouse += (target - mouse) * follow;
      lift += (goal - lift) * follow;
      const rows = density === "fine" ? 38 : 20;
      ctx!.clearRect(0, 0, width, height);
      ctx!.strokeStyle = getComputedStyle(canvas).color;
      ctx!.lineWidth = 1.15;
      for (let row = 0; row < rows; row++) {
        const z = row / (rows - 1);
        ctx!.globalAlpha = 0.2 + 0.75 * z;
        ctx!.beginPath();
        for (let i = 0; i <= 128; i++) {
          const x = i / 128,
            a = x * 8 + time + z * 3;
          const peak = Math.exp(-((x - 0.52 + 0.14 * Math.sin(time + z * 3)) ** 2) * 23);
          const warp =
            terrain === "ridge"
              ? -0.35 * peak + 0.05 * Math.sin(a * 1.7)
              : terrain === "tide"
                ? 0.15 * Math.sin(a) + 0.06 * Math.cos(2 * a - z * 5)
                : 0.21 * Math.sin(x * 5 + z * 4 + time) * Math.cos(x * 6 - time * 0.8);
          const y =
            0.28 +
            0.58 * z +
            Math.sin(x * Math.PI) * (warp + lift * Math.exp(-((x - mouse) ** 2) * 38) * Math.sin(z * Math.PI));
          ctx!.lineTo(x * width, y * height);
        }
        ctx!.stroke();
      }
      if (scale) frame = requestAnimationFrame(draw);
    }
    const wake = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };
    const resize = new ResizeObserver(() => {
      const d = Math.min(2, window.devicePixelRatio || 1);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * d);
      canvas.height = Math.round(height * d);
      ctx.setTransform(d, 0, 0, d, 0, 0);
      wake();
    });
    const view = new IntersectionObserver(([v]) => {
      active = v.isIntersecting;
      wake();
    });
    const style = new MutationObserver(wake);
    style.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["style", "class", "data-theme"],
    });
    const move = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      target = (e.clientX - r.left) / r.width;
      goal = ((e.clientY - r.top) / r.height - 0.5) * 0.55;
      wake();
    };
    const leave = () => {
      goal = 0;
      wake();
    };
    resize.observe(canvas);
    view.observe(canvas);
    document.addEventListener("visibilitychange", wake);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerleave", leave);
    canvas.addEventListener("pointercancel", leave);
    return () => {
      active = false;
      resize.disconnect();
      view.disconnect();
      style.disconnect();
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", wake);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerleave", leave);
      canvas.removeEventListener("pointercancel", leave);
    };
  }, [scale, terrain, density]);
  return (
    <div data-slot="contour-field" className={cn("akts-contours", className)} {...rest}>
      <canvas aria-hidden ref={ref} />
      {children}
    </div>
  );
}
