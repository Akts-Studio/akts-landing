"use client";
import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/registry/akts/lib/cn";

const avatar = cva(
  "akts-avatar relative inline-grid shrink-0 select-none place-items-center overflow-visible font-medium",
  {
    variants: {
      shape: { square: "rounded-[var(--akts-radius-square)]", rounded: "rounded-[28%]", pill: "rounded-full" },
      size: { sm: "size-7 text-[11px]", md: "size-9 text-[13px]", lg: "size-12 text-base" },
      ring: { none: "", hairline: "ring-1 ring-[var(--akts-hairline-hi)]", bg: "ring-2 ring-[var(--akts-bg)]" },
      tone: {
        soft: "bg-[var(--akts-muted)] text-[var(--akts-fg)]",
        solid: "bg-[var(--akts-primary)] text-[var(--akts-primary-fg)]",
        outline: "border border-[var(--akts-border)] bg-[var(--akts-bg)] text-[var(--akts-fg)]",
      },
      effect: {
        wave: "akts-avatar-wave",
        none: "",
        lift: "akts-avatar-lift",
        ring: "akts-avatar-ring",
        zoom: "akts-avatar-zoom",
        pulse: "akts-avatar-pulse",
        spread: "akts-avatar-spread",
        glow: "akts-avatar-glow",
        orbit: "akts-avatar-orbit",
      },
    },
    defaultVariants: { shape: "pill", size: "md", ring: "none", tone: "soft", effect: "none" },
  },
);

/** Motion styles. lift: rises under the pointer · ring: a main-color ring draws around it · zoom: the picture zooms inside · pulse: double ripples pulse outward · spread: grows and pushes neighbours apart · glow: luminous primary halo · orbit: rotating light ring */
export const avatarEffects = ["wave", "none", "lift", "ring", "zoom", "pulse", "spread", "glow", "orbit"] as const;

export interface AvatarProps extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof avatar> {
  src?: string;
  alt?: string;
  /** Shown when there is no image or it fails to load. */
  fallback?: string;
  status?: "online" | "away" | "offline";
}

const dot = {
  online: "bg-[var(--akts-primary)]",
  away: "bg-[var(--akts-muted-fg)]",
  offline: "bg-transparent border border-[var(--akts-muted-fg)]",
} as const;

export function Avatar({
  className,
  shape,
  size,
  ring,
  tone,
  effect,
  src,
  alt = "",
  fallback,
  status,
  ...props
}: AvatarProps) {
  const [failed, setFailed] = React.useState(false);
  return (
    <span
      tabIndex={effect && effect !== "none" ? 0 : undefined}
      data-avatar-tone={tone ?? "soft"}
      className={cn(avatar({ shape, size, ring, tone, effect }), className)}
      {...props}
    >
      <span className="absolute inset-0 grid place-items-center overflow-hidden rounded-[inherit]">
        <span className="akts-avatar-face grid size-full place-items-center">
          {src && !failed ? (
            <img src={src} alt={alt} onError={() => setFailed(true)} className="size-full object-cover" />
          ) : (
            <span aria-label={alt || undefined}>{fallback}</span>
          )}
        </span>
      </span>
      {status && (
        <span
          data-presence={status}
          aria-label={status}
          className={cn(
            "absolute -bottom-0.5 -right-0.5 size-[30%] min-w-2 min-h-2 rounded-full ring-2 ring-[var(--akts-bg)]",
            dot[status],
          )}
        />
      )}
    </span>
  );
}

/** Overlapping stack that fans out on hover; with the spread effect, each avatar also grows under the pointer. */
export function AvatarGroup({ className, children, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  const ref = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    const group = ref.current!;
    function follow(target: EventTarget | null) {
      const items = Array.from(group.querySelectorAll<HTMLElement>(":scope > .akts-avatar-wave"));
      const active = items.findIndex((item) => target instanceof Node && item.contains(target));
      const returning = active < 0;
      const fade = parseFloat(getComputedStyle(group).getPropertyValue("--akts-avatar-falloff"));
      items.forEach((item, i) => {
        const weight = returning ? 0 : Math.pow(Number.isFinite(fade) ? fade : 0.45, Math.abs(i - active));
        item.style.transitionTimingFunction = returning ? "var(--akts-ease-spring)" : "var(--akts-ease-out)";
        item.style.setProperty("--avatar-weight", String(weight));
        item.style.zIndex = returning ? "" : String(items.length - Math.abs(i - active));
      });
    }
    const enter = (e: Event) => follow(e.target);
    const leave = () => follow(null);
    const blur = (e: FocusEvent) => follow(e.relatedTarget);
    group.addEventListener("pointerover", enter);
    group.addEventListener("pointerdown", enter);
    group.addEventListener("pointerleave", leave);
    group.addEventListener("pointercancel", leave);
    group.addEventListener("focusin", enter);
    group.addEventListener("focusout", blur);
    return () => {
      for (const item of group.querySelectorAll<HTMLElement>(":scope > .akts-avatar")) {
        if (!item.style.getPropertyValue("--avatar-weight")) continue;
        item.style.removeProperty("--avatar-weight");
        item.style.removeProperty("transition-timing-function");
        item.style.removeProperty("z-index");
      }
      group.removeEventListener("pointerover", enter);
      group.removeEventListener("pointerdown", enter);
      group.removeEventListener("pointerleave", leave);
      group.removeEventListener("pointercancel", leave);
      group.removeEventListener("focusin", enter);
      group.removeEventListener("focusout", blur);
    };
  }, [children]);

  return (
    <div
      ref={ref}
      className={cn(
        "akts-avatar-group group/ag flex items-center [&>*]:ring-2 [&>*]:ring-[var(--akts-bg)] [&>*:not(:first-child)]:-ml-2.5",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
