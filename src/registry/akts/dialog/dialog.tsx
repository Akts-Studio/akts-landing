import * as React from "react";
import { cn } from "@/registry/akts/lib/cn";
import type { Shape } from "@/registry/akts/lib/axes";

const tones = {
  elevated: "border border-[var(--akts-hairline)] bg-[var(--akts-card)] shadow-[0_24px_64px_-12px_rgb(0_0_0/0.35)]",
  outline: "border border-[var(--akts-border)] bg-[var(--akts-bg)]",
  glass: "border border-[var(--akts-hairline-hi)] bg-[color-mix(in_oklab,var(--akts-card)_80%,transparent)] backdrop-blur-2xl backdrop-saturate-150 shadow-[0_24px_64px_-12px_rgb(0_0_0/0.3)]",
  liquid: "akts-liquid border border-transparent text-[var(--akts-fg)] shadow-[0_24px_64px_-12px_rgb(0_0_0/0.3)]",
} as const;
const radius: Record<Shape, string> = {
  square: "rounded-[var(--akts-radius-square)]",
  rounded: "rounded-[calc(var(--akts-radius-rounded)*1.6)]",
  pill: "rounded-[28px]",
};

export interface DialogProps extends Omit<React.DialogHTMLAttributes<HTMLDialogElement>, "open"> {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tone?: keyof typeof tones;
  shape?: Shape;
  /** scale: grows from 96% · slide: rises from below (sheet-like on phones) */
  motion?: "scale" | "slide";
}

/**
 * Modal on the native <dialog>: focus trap, Escape and top layer come from the browser.
 * Enter and exit are CSS (@starting-style + allow-discrete), so it animates both ways.
 */
export function Dialog({ open, onOpenChange, tone = "elevated", shape = "rounded", motion = "scale", className, children, ...props }: DialogProps) {
  const ref = React.useRef<HTMLDialogElement>(null);
  React.useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      data-motion={motion}
      onClose={() => onOpenChange(false)}
      onClick={(e) => e.target === e.currentTarget && onOpenChange(false)}
      className={cn("akts-dialog m-auto w-[min(28rem,calc(100vw-2rem))] p-6 text-[var(--akts-fg)]", tones[tone], radius[shape], className)}
      {...props}
    >
      {children}
    </dialog>
  );
}

export const DialogTitle = ({ className, ...p }: React.HTMLAttributes<HTMLHeadingElement>) => (
  <h2 className={cn("text-lg font-semibold tracking-[-0.02em]", className)} {...p} />
);
export const DialogDescription = ({ className, ...p }: React.HTMLAttributes<HTMLParagraphElement>) => (
  <p className={cn("mt-1.5 text-sm leading-relaxed text-[var(--akts-muted-fg)]", className)} {...p} />
);
export const DialogFooter = ({ className, ...p }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("mt-6 flex flex-wrap justify-end gap-2", className)} {...p} />
);
