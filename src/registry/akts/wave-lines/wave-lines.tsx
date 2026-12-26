"use client";
import * as React from "react";
import { cn } from "@/registry/akts/lib/cn";
import { tempoScale, type Tempo } from "@/registry/akts/lib/motion";

type RGB = [number, number, number];
const rgba = (c: RGB, a: number) => `rgba(${c[0]},${c[1]},${c[2]},${a <= 0 ? 0 : a >= 1 ? 1 : a.toFixed(3)})`;

interface Scene {
  size(w: number, h: number): void;
  /** Advance by dt seconds, already slowed or sped up by the motion knob and the component's tempo. */
  tick(dt: number): void;
  draw(ctx: CanvasRenderingContext2D, w: number, h: number): void;
  /** Read colours: a custom property such as "--fx-ink", or any CSS colour. */
  theme(col: (v: string) => RGB): void;
  pointer?(x: number, y: number, kind: "move" | "down" | "leave"): void;
  /** Seconds simulated after sizing, so a still (reduced-motion) frame is not empty. */
  warm?: number;
}

/**
 * Runs a canvas scene sized to its box at device-pixel ratio. It pauses off screen, follows the
 * page's motion knob and the component's tempo, re-reads theme colours when they change, and draws
 * one still frame when motion is off. Changing the tempo keeps the scene running, it only changes pace.
 */
function useFxCanvas(
  root: React.RefObject<HTMLDivElement | null>,
  canvas: React.RefObject<HTMLCanvasElement | null>,
  make: () => Scene,
  deps: React.DependencyList,
  tempo: Tempo = "normal",
) {
  const pace = React.useRef(tempo);
  pace.current = tempo;
  React.useEffect(() => {
    const el = root.current, cv = canvas.current, ctx = cv?.getContext("2d");
    if (!el || !cv || !ctx) return;
    const scene = make();
    const probe = document.createElement("canvas").getContext("2d", { willReadFrequently: true });
    const col = (v: string): RGB => {
      const cs = getComputedStyle(el);
      const css = v.startsWith("--") ? cs.getPropertyValue(v).trim() : v;
      if (!probe) return [128, 128, 128];
      probe.clearRect(0, 0, 1, 1);
      probe.fillStyle = cs.color;
      if (css) probe.fillStyle = css;
      probe.fillRect(0, 0, 1, 1);
      const d = probe.getImageData(0, 0, 1, 1).data;
      return [d[0], d[1], d[2]];
    };
    const sig = () => {
      const cs = getComputedStyle(el);
      return cs.getPropertyValue("--fx-ink") + cs.getPropertyValue("--fx-accent") + cs.getPropertyValue("--fx-bg") + cs.color;
    };
    let raf = 0, seen = true, last = 0, m = 1, w = 1, h = 1, n = 0, look = sig(), tp = pace.current;
    const render = () => scene.draw(ctx, w, h);
    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = Math.max(1, el.clientWidth);
      h = Math.max(1, el.clientHeight);
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      scene.size(w, h);
      for (let s = scene.warm ?? 0; s > 0; s -= 1 / 30) scene.tick(1 / 30);
      render();
    };
    const retheme = () => {
      look = sig();
      scene.theme(col);
      kick();
    };
    const frame = (now: number) => {
      raf = 0;
      if (++n % 45 === 0 || tp !== pace.current) {
        tp = pace.current;
        m = tempoScale(tp, el);
        if (sig() !== look) retheme();
      }
      if (m <= 0) return render();
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      scene.tick(dt / m);
      render();
      if (seen) raf = requestAnimationFrame(frame);
    };
    function kick() {
      tp = pace.current;
      m = tempoScale(tp, el);
      if (m > 0 && seen) {
        if (!raf) {
          last = performance.now();
          raf = requestAnimationFrame(frame);
        }
      } else {
        cancelAnimationFrame(raf);
        raf = 0;
        render();
      }
    }
    const at = (e: PointerEvent, kind: "move" | "down") => {
      const r = el!.getBoundingClientRect();
      const sx = r.width ? w / r.width : 1, sy = r.height ? h / r.height : 1;
      scene.pointer?.((e.clientX - r.left) * sx, (e.clientY - r.top) * sy, kind);
    };
    const onMove = (e: PointerEvent) => at(e, "move");
    const onDown = (e: PointerEvent) => at(e, "down");
    const onLeave = () => scene.pointer?.(0, 0, "leave");
    if (scene.pointer) {
      el.addEventListener("pointermove", onMove);
      el.addEventListener("pointerdown", onDown);
      el.addEventListener("pointerleave", onLeave);
    }
    scene.theme(col);
    resize();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
    ro?.observe(el);
    const io = typeof IntersectionObserver !== "undefined"
      ? new IntersectionObserver(([e]) => { seen = e.isIntersecting; kick(); })
      : null;
    io?.observe(el);
    const mo = new MutationObserver(retheme);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-theme"] });
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    mq?.addEventListener?.("change", kick);
    kick();
    return () => {
      cancelAnimationFrame(raf);
      ro?.disconnect();
      io?.disconnect();
      mo.disconnect();
      mq?.removeEventListener?.("change", kick);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointerleave", onLeave);
    };
    // The scene is rebuilt whenever one of the listed props changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

export interface WaveLinesProps extends React.HTMLAttributes<HTMLDivElement> {
  /** silk: dozens of hairlines that twist into a ribbon · strands: a few loose threads · bold: five heavier lines. */
  variant?: "silk" | "strands" | "bold";
  /** Where the band of lines runs. */
  placement?: "center" | "bottom" | "top";
  /** Pace of the waves; normal matches the other background components. */
  speed?: Tempo;
  surface?: "plain" | "inverse";
  /** Custom colours for the start and end of each line (CSS colours). */
  colors?: string[];
  children?: React.ReactNode;
}

/** Layered lines that flow across the box like wind through silk; children sit above them. */
export function WaveLines({
  variant = "silk",
  placement = "center",
  speed = "normal",
  surface = "plain",
  colors,
  children,
  className,
  ...rest
}: WaveLinesProps) {
  const root = React.useRef<HTMLDivElement>(null);
  const cv = React.useRef<HTMLCanvasElement>(null);
  const key = colors?.join("|") ?? "";

  useFxCanvas(root, cv, () => {
    let t = 0, a: RGB = [0, 0, 0], b: RGB = [0, 0, 0], grad: CanvasGradient | null = null, gw = 0;
    const lines = variant === "silk" ? 34 : variant === "strands" ? 7 : 5;
    const rate = 0.5;
    const y0 = placement === "bottom" ? 0.72 : placement === "top" ? 0.28 : 0.5;
    return {
      warm: 0,
      size() {
        grad = null;
      },
      theme(col) {
        // The accent fades into ink along the line, so one colour leads and the rest stays neutral.
        a = colors?.[0] ? col(colors[0]) : col("--fx-accent");
        b = colors?.[1] ? col(colors[1]) : col("--fx-ink");
        grad = null;
      },
      tick(dt) {
        t += dt * rate;
      },
      draw(ctx, w, h) {
        ctx.clearRect(0, 0, w, h);
        if (!grad || gw !== w) {
          gw = w;
          grad = ctx.createLinearGradient(0, 0, w, 0);
          grad.addColorStop(0, rgba(a, 0));
          grad.addColorStop(0.25, rgba(a, 1));
          grad.addColorStop(0.75, rgba(b, 1));
          grad.addColorStop(1, rgba(b, 0));
        }
        const amp = h * (variant === "strands" ? 0.2 : 0.16);
        const step = Math.max(6, w / 90);
        ctx.strokeStyle = grad;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        for (let i = 0; i < lines; i++) {
          const u = i / (lines - 1) - 0.5;
          const spread = variant === "silk" ? 0.22 : variant === "strands" ? 0.5 : 0.32;
          ctx.globalAlpha = variant === "silk" ? 0.16 + 0.46 * (1 - Math.abs(u) * 2) : variant === "strands" ? 0.55 : 0.7;
          ctx.lineWidth = variant === "silk" ? 1 : variant === "strands" ? 1.8 : 2.4;
          ctx.beginPath();
          for (let x = -step; x <= w + step; x += step) {
            const nx = x / w;
            // Silk lines share one wave whose phase slides along the band, so the ribbon twists.
            const ph = u * (variant === "silk" ? 2.4 : 5);
            const y =
              h * y0 +
              u * h * spread * (0.6 + 0.4 * Math.sin(nx * 3.1 + t * 0.6)) +
              amp * Math.sin(nx * 5.2 + t * 1.1 + ph) * 0.62 +
              amp * Math.sin(nx * 9.7 - t * 0.8 + ph * 1.7) * 0.25 +
              amp * Math.sin(nx * 2.3 + t * 0.5 - ph * 0.6) * 0.45;
            if (x <= -step) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      },
    };
  }, [variant, placement, key, surface], speed);

  return (
    <div
      ref={root}
      data-slot="wave-lines"
      data-surface={surface}
      data-variant={variant}
      data-tempo={speed}
      className={cn("akts-wvl", className)}
      {...rest}
    >
      <canvas ref={cv} className="akts-wvl-cv" aria-hidden="true" />
      <div className="akts-wvl-body">{children}</div>
    </div>
  );
}
