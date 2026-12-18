import * as React from "react";
import { cn } from "@/registry/akts/lib/cn";

type Tone = "outline" | "soft" | "solid";
const tones: Record<Tone, string> = {
  outline: "border border-[var(--akts-border)] border-b-[3px] bg-[var(--akts-card)] text-[var(--akts-fg)]",
  soft: "border border-transparent bg-[var(--akts-muted)] text-[var(--akts-fg)]",
  solid: "border border-transparent bg-[var(--akts-primary)] text-[var(--akts-primary-fg)]",
};
const shapes = { square: "rounded-[3px]", rounded: "rounded-[6px]", pill: "rounded-full px-2" };
const sizes = { sm: "h-5 min-w-5 px-1 text-[11px]", md: "h-6 min-w-6 px-1.5 text-[12px]", lg: "h-7 min-w-7 px-2 text-[13px]" };
const MAC: Record<string, string> = { mod: "⌘", cmd: "⌘", shift: "⇧", alt: "⌥", option: "⌥", ctrl: "⌃", enter: "↵", esc: "Esc", tab: "⇥", up: "↑", down: "↓", left: "←", right: "→", backspace: "⌫" };
const PC: Record<string, string> = { mod: "Ctrl", cmd: "Ctrl", shift: "Shift", alt: "Alt", option: "Alt", ctrl: "Ctrl", enter: "Enter", esc: "Esc", tab: "Tab", up: "↑", down: "↓", left: "←", right: "→", backspace: "⌫" };

export interface KbdProps extends React.HTMLAttributes<HTMLElement> {
  tone?: Tone;
  shape?: keyof typeof shapes;
  size?: keyof typeof sizes;
  /** Keys to show, e.g. ["mod", "k"]. "mod" becomes ⌘ on Apple devices and Ctrl elsewhere. */
  keys?: string[];
}

/** A keyboard key or shortcut. */
export function Kbd({ tone = "outline", shape = "rounded", size = "md", keys, className, children, ...props }: KbdProps) {
  const [mac, setMac] = React.useState(false);
  React.useEffect(() => setMac(/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)), []);
  const map = mac ? MAC : PC;
  const cls = cn("inline-flex items-center justify-center font-[family-name:var(--akts-font-mono)] font-medium leading-none tabular-nums", tones[tone], shapes[shape], sizes[size], className);
  if (!keys) return <kbd className={cls} {...props}>{children}</kbd>;
  return (
    <span className="inline-flex items-center gap-1" {...props}>
      {keys.map((k) => <kbd key={k} className={cls}>{map[k.toLowerCase()] ?? k.toUpperCase()}</kbd>)}
    </span>
  );
}
