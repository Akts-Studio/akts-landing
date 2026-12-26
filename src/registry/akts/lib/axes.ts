/**
 * Shared design axes. Every Akts Studio component reads from these,
 * so any "look" (tone) can be combined with any "shape" on any component.
 * The configurator on ui.akts.tr writes exactly these keys.
 */
export const tones = {
  solid:   "bg-[var(--akts-primary)] text-[var(--akts-primary-fg)] hover:opacity-90",
  accent:  "bg-[var(--akts-accent)] text-[var(--akts-accent-fg)] hover:opacity-90",
  soft:    "bg-[var(--akts-muted)] text-[var(--akts-fg)] hover:bg-[color-mix(in_oklab,var(--akts-muted),var(--akts-fg)_6%)]",
  outline: "border border-[var(--akts-border)] bg-transparent text-[var(--akts-fg)] hover:bg-[var(--akts-muted)]",
  ghost:   "bg-transparent text-[var(--akts-fg)] hover:bg-[var(--akts-muted)]",
  glass:   "border border-[var(--akts-hairline-hi)] bg-[color-mix(in_oklab,var(--akts-card)_72%,transparent)] text-[var(--akts-fg)] backdrop-blur-xl backdrop-saturate-150 shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_1px_2px_rgb(0_0_0/0.08)] hover:bg-[color-mix(in_oklab,var(--akts-card)_85%,transparent)]",
  /** Clear glass with a bright rim (Apple-style liquid glass). Needs akts.css. */
  liquid:  "akts-liquid border border-transparent text-[var(--akts-fg)]",
  link:    "bg-transparent text-[var(--akts-fg)] underline-offset-4 hover:underline px-0",
} as const;

export const shapes = {
  square:  "rounded-[var(--akts-radius-square)]",
  rounded: "rounded-[var(--akts-radius-rounded)]",
  pill:    "rounded-[var(--akts-radius-pill)]",
} as const;

export const sizes = {
  sm: "h-8 px-3 text-[13px] gap-1.5",
  md: "h-10 px-4 text-sm gap-2",
  lg: "h-12 px-6 text-base gap-2.5",
} as const;

export type Tone = keyof typeof tones;
export type Shape = keyof typeof shapes;
export type Size = keyof typeof sizes;

/** Press + hover motion shared by every pressable component. */
export const pressable =
  "transition-[transform,background-color,opacity,box-shadow] duration-[var(--akts-duration-fast)] ease-[var(--akts-ease-out)] " +
  "active:scale-[var(--akts-press-scale)] " +
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--akts-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--akts-bg)] " +
  "disabled:pointer-events-none disabled:opacity-50";

/** Tones for anything you type into or pick from (input, textarea, select, OTP). */
export const fieldTones = {
  outline: "border border-[var(--akts-border)] bg-[var(--akts-card)]",
  soft: "border border-transparent bg-[var(--akts-muted)]",
  ghost: "border border-transparent bg-transparent hover:bg-[var(--akts-muted)]",
  glass: "border border-[var(--akts-hairline-hi)] bg-[color-mix(in_oklab,var(--akts-card)_75%,transparent)] backdrop-blur-xl",
  liquid: "akts-liquid border border-transparent text-[var(--akts-fg)]",
} as const;

/** Tones for floating and grouping surfaces (popover, menu, alert, accordion item). */
export const surfaces = {
  elevated: "border border-[var(--akts-hairline)] bg-[var(--akts-card)] shadow-[0_1px_2px_rgb(0_0_0/0.05),0_12px_32px_-12px_rgb(0_0_0/0.22)]",
  outline: "border border-[var(--akts-border)] bg-[var(--akts-card)]",
  soft: "border border-transparent bg-[var(--akts-muted)]",
  glass: "border border-[var(--akts-hairline-hi)] bg-[color-mix(in_oklab,var(--akts-card)_80%,transparent)] backdrop-blur-2xl backdrop-saturate-150 shadow-[0_12px_32px_-12px_rgb(0_0_0/0.3)]",
  liquid: "akts-liquid border border-transparent text-[var(--akts-fg)]",
} as const;

/** Focus ring shared by every interactive part. */
export const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--akts-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--akts-bg)]";

/**
 * How a field shows focus. Tailwind needs the full class names in the source,
 * so each place that can hold focus has its own copy.
 * subtle: the border darkens · ring: a thin ring in the main color · glow: a soft glow in the main color
 */
export const fieldFocus = {
  /** For a wrapper around the real input (input, textarea frame). */
  within: {
    subtle: "focus-within:border-[color-mix(in_oklab,var(--akts-fg)_55%,var(--akts-border))]",
    ring: "focus-within:border-[var(--akts-ring)] focus-within:shadow-[0_0_0_3px_color-mix(in_oklab,var(--akts-ring)_22%,transparent)]",
    glow: "focus-within:border-[var(--akts-ring)] focus-within:shadow-[0_0_0_1px_var(--akts-ring),0_0_20px_-2px_color-mix(in_oklab,var(--akts-ring)_60%,transparent)]",
  },
  /** For the element that is itself focused (textarea). */
  self: {
    subtle: "focus:border-[color-mix(in_oklab,var(--akts-fg)_55%,var(--akts-border))]",
    ring: "focus:border-[var(--akts-ring)] focus:shadow-[0_0_0_3px_color-mix(in_oklab,var(--akts-ring)_22%,transparent)]",
    glow: "focus:border-[var(--akts-ring)] focus:shadow-[0_0_0_1px_var(--akts-ring),0_0_20px_-2px_color-mix(in_oklab,var(--akts-ring)_60%,transparent)]",
  },
  /** For a button that opens a list (select): keyboard focus and the open state. */
  trigger: {
    subtle: "focus-visible:border-[color-mix(in_oklab,var(--akts-fg)_55%,var(--akts-border))] aria-expanded:border-[color-mix(in_oklab,var(--akts-fg)_55%,var(--akts-border))]",
    ring: "focus-visible:border-[var(--akts-ring)] focus-visible:shadow-[0_0_0_3px_color-mix(in_oklab,var(--akts-ring)_22%,transparent)] aria-expanded:border-[var(--akts-ring)] aria-expanded:shadow-[0_0_0_3px_color-mix(in_oklab,var(--akts-ring)_22%,transparent)]",
    glow: "focus-visible:border-[var(--akts-ring)] focus-visible:shadow-[0_0_0_1px_var(--akts-ring),0_0_20px_-2px_color-mix(in_oklab,var(--akts-ring)_60%,transparent)] aria-expanded:border-[var(--akts-ring)] aria-expanded:shadow-[0_0_0_1px_var(--akts-ring),0_0_20px_-2px_color-mix(in_oklab,var(--akts-ring)_60%,transparent)]",
  },
  /** For the active box of a code input (otp). */
  active: {
    subtle: "data-[active]:border-[color-mix(in_oklab,var(--akts-fg)_55%,var(--akts-border))]",
    ring: "data-[active]:border-[var(--akts-ring)] data-[active]:shadow-[0_0_0_3px_color-mix(in_oklab,var(--akts-ring)_22%,transparent)]",
    glow: "data-[active]:border-[var(--akts-ring)] data-[active]:shadow-[0_0_0_1px_var(--akts-ring),0_0_20px_-2px_color-mix(in_oklab,var(--akts-ring)_60%,transparent)]",
  },
} as const;
export type FieldFocus = keyof typeof fieldFocus.within;
export const fieldFocusOptions = ["subtle", "ring", "glow"] as const;
