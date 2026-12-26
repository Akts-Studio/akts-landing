"use client";

import * as React from "react";
import { cn } from "@/registry/akts/lib/cn";

export interface OdometerProps extends Omit<React.HTMLAttributes<HTMLSpanElement>, "children"> {
  value: number;
  /** number: plain with group separators · currency: with the currency sign · percent: 0.42 shows as 42% */
  format?: "number" | "currency" | "percent";
  /** The currency for format="currency" (ISO code). */
  currency?: string;
  /** Full Intl.NumberFormat options; these win over format and currency. */
  options?: Intl.NumberFormatOptions;
  locale?: string;
  /** Each digit starts a moment after the one to its left. */
  stagger?: boolean;
  /** up: a digit always rolls forward through the numbers between · shortest: it takes the shorter way round */
  direction?: "up" | "shortest";
  /** The number briefly lifts and settles after each change. */
  bounce?: boolean;
}

const STRIP = Array.from({ length: 30 }, (_, i) => i % 10);

function Column({ digit, delay, direction, fresh }: { digit: number; delay: number; direction: "up" | "shortest"; fresh: boolean }) {
  // The strip holds the digits three times; the resting digit sits in the middle copy.
  // A digit that arrives with the number (0 → 4.812.330) starts at 0 and rolls up to its value.
  const [pos, setPos] = React.useState(10 + (fresh ? 0 : digit));
  const [snap, setSnap] = React.useState(true);
  const last = React.useRef(fresh ? 0 : digit);
  const [isNew] = React.useState(fresh);

  React.useEffect(() => {
    const b = last.current;
    if (b === digit) return;
    last.current = digit;
    const up = (digit - b + 10) % 10, down = (b - digit + 10) % 10;
    setSnap(false);
    setPos(10 + b + (direction === "shortest" && down < up ? -down : up));
  }, [digit, direction]);

  return (
    <span className="akts-odo-col" data-new={isNew ? "" : undefined}>
      <span className="akts-odo-strip" data-snap={snap ? "" : undefined}
        style={{ transform: `translateY(${-pos}em)`, transitionDelay: snap ? "0ms" : `${delay}ms` }}
        onTransitionEnd={(e) => { if (e.propertyName === "transform") { setSnap(true); setPos(10 + last.current); } }}>
        {STRIP.map((x, j) => <span key={j}>{x}</span>)}
      </span>
      <span className="akts-odo-ghost">0</span>
    </span>
  );
}

/**
 * A number whose digits roll like a mechanical counter when it changes. Only the digits that change
 * move, a 9 rolls on to 0, and new digits fade in while rolling up from 0, so going from 0 to the real
 * value reads as a count-up. Screen readers hear the whole number once.
 */
export function Odometer({ value, format = "number", currency = "USD", options, locale, stagger = true, direction = "up", bounce = true, className, ...props }: OdometerProps) {
  const text = React.useMemo(() => {
    const base: Intl.NumberFormatOptions = format === "currency" ? { style: "currency", currency, maximumFractionDigits: 0 }
      : format === "percent" ? { style: "percent", maximumFractionDigits: 1 } : {};
    return new Intl.NumberFormat(locale, { ...base, ...options }).format(value);
  }, [value, locale, options, format, currency]);
  const [tick, setTick] = React.useState(0);
  const first = React.useRef(true);
  // Columns added after the first render are new digits; the first render's columns are just there.
  const mounted = React.useRef(false);
  React.useEffect(() => { mounted.current = true; }, []);
  React.useEffect(() => {
    if (first.current) { first.current = false; return; }
    setTick((t) => t + 1);
  }, [text]);

  const chars = Array.from(text);
  const n = chars.length;
  let di = 0;

  return (
    <span className={cn("akts-odo", className)} {...props}>
      <span className="sr-only" aria-live="polite">{text}</span>
      <span className="akts-odo-row" data-bump={bounce && tick ? tick % 2 : undefined} aria-hidden>
        {chars.map((c, i) => {
          // Columns are keyed from the right, so the ones place keeps its column when the number grows.
          const key = `p${n - i}`;
          if (c < "0" || c > "9") return <span key={key + c} className="akts-odo-sym">{c}</span>;
          return <Column key={key} digit={Number(c)} delay={stagger ? (di++) * 45 : 0} direction={direction} fresh={mounted.current} />;
        })}
      </span>
    </span>
  );
}
