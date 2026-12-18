import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/registry/akts/lib/cn";
import { pressable, shapes, tones } from "@/registry/akts/lib/axes";

/** How the copy icon turns into a check. */
export const copyEffects = ["morph", "flip", "slide", "fade", "none"] as const;
export type CopyEffect = (typeof copyEffects)[number];

const copyVariants = cva(
  "akts-copy relative inline-flex shrink-0 select-none items-center justify-center font-medium " + pressable,
  {
    variants: {
      tone: { solid: tones.solid, outline: tones.outline, soft: tones.soft, ghost: tones.ghost, glass: tones.glass, liquid: tones.liquid },
      shape: shapes,
      size: { sm: "h-8 gap-1.5 px-2.5 text-[13px]", md: "h-9 gap-2 px-3 text-sm", lg: "h-11 gap-2 px-4 text-[15px]" },
      variant: { icon: "aspect-square px-0", label: "" },
    },
    defaultVariants: { tone: "outline", shape: "rounded", size: "md", variant: "icon" },
  },
);

export interface CopyButtonProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "value">, VariantProps<typeof copyVariants> {
  /** The text that goes to the clipboard. */
  value: string;
  /** morph: the icon blurs into a check · flip: turns over · slide: the check pushes the icon up · fade · none */
  effect?: CopyEffect;
  /** Button text in the label variant, and the name read out in the icon variant. */
  label?: string;
  /** Shown and announced after a copy. */
  copiedLabel?: string;
  /** How long the check stays, in ms. */
  timeout?: number;
  onCopied?: (value: string) => void;
}

const ICON = { sm: 14, md: 16, lg: 18 } as const;

/** Copies a value and confirms it in place. Falls back to a hidden textarea where the clipboard API is missing. */
export const CopyButton = React.forwardRef<HTMLButtonElement, CopyButtonProps>(
  ({ value, effect = "morph", label = "Copy", copiedLabel = "Copied", timeout = 1600, onCopied, tone, shape, size, variant, className, onClick, ...props }, ref) => {
    const [copied, setCopied] = React.useState(false);
    const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    React.useEffect(() => () => clearTimeout(timer.current), []);

    const copy = async (e: React.MouseEvent<HTMLButtonElement>) => {
      onClick?.(e);
      if (e.defaultPrevented) return;
      try {
        await navigator.clipboard.writeText(value);
      } catch {
        const ta = document.createElement("textarea");
        ta.value = value; ta.setAttribute("readonly", ""); ta.style.cssText = "position:fixed;opacity:0";
        document.body.appendChild(ta); ta.select();
        try { document.execCommand("copy"); } finally { ta.remove(); }
      }
      setCopied(true);
      onCopied?.(value);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), timeout);
    };

    const px = ICON[size ?? "md"];
    const iconOnly = (variant ?? "icon") === "icon";
    return (
      <button ref={ref} type="button" onClick={copy} data-copied={copied || undefined} data-effect={effect}
        aria-label={iconOnly ? (copied ? copiedLabel : label) : undefined}
        className={cn(copyVariants({ tone, shape, size, variant }), className)} {...props}>
        <span className="akts-copy-icons relative inline-block" style={{ width: px, height: px }} aria-hidden>
          <svg className="akts-copy-a absolute inset-0" viewBox="0 0 24 24" width={px} height={px} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="9" y="9" width="12" height="12" rx="2.5" /><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1" />
          </svg>
          <svg className="akts-copy-b absolute inset-0" viewBox="0 0 24 24" width={px} height={px} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path pathLength={1} d="M4.5 12.5l5 5 10-11" />
          </svg>
        </span>
        {!iconOnly && <span className="akts-copy-text relative inline-grid"><span className="akts-copy-ta">{label}</span><span className="akts-copy-tb">{copiedLabel}</span></span>}
        <span className="sr-only" aria-live="polite">{copied ? copiedLabel : ""}</span>
      </button>
    );
  },
);
CopyButton.displayName = "CopyButton";
