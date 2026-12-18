import * as React from "react";
import { cn } from "@/registry/akts/lib/cn";
import { Dialog } from "@/registry/akts/dialog/dialog";
import type { Shape } from "@/registry/akts/lib/axes";

export type CommandItem = {
  label: string;
  icon?: React.ReactNode;
  /** Shown on the right, for example "⌘N". */
  shortcut?: string;
  description?: string;
  /** Extra words that should also find this item. */
  keywords?: string[];
  disabled?: boolean;
  onSelect?: () => void;
};
export type CommandGroup = { heading?: string; items: CommandItem[] };

/** glide: one highlight slides between rows · fill: the active row fills · bar: a short line grows on the left */
export const commandEffects = ["glide", "fill", "bar"] as const;

export interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  groups: CommandGroup[];
  /** Opens the palette from anywhere, e.g. ["mod", "k"]. Leave out to open it yourself. */
  hotkey?: string[];
  placeholder?: string;
  empty?: React.ReactNode;
  /** Read by screen readers after each search, {n} is the count. */
  resultsLabel?: string;
  label?: string;
  tone?: "elevated" | "outline" | "glass" | "liquid";
  shape?: Shape;
  motion?: "scale" | "slide";
  effect?: (typeof commandEffects)[number];
  className?: string;
}

/** Scores a label against a query: letters in order, with a bonus for word starts and runs. Returns matched indices or null. */
export function match(text: string, query: string): { score: number; hits: number[] } | null {
  if (!query) return { score: 0, hits: [] };
  const t = text.toLocaleLowerCase(), q = query.toLocaleLowerCase();
  const direct = t.indexOf(q);
  if (direct >= 0) return { score: 100 - direct + (direct === 0 || t[direct - 1] === " " ? 50 : 0), hits: Array.from({ length: q.length }, (_, i) => direct + i) };
  const hits: number[] = [];
  let score = 0, from = 0;
  for (const ch of q) {
    if (ch === " ") continue;
    const i = t.indexOf(ch, from);
    if (i < 0) return null;
    score += i === 0 || t[i - 1] === " " ? 8 : hits.length && hits[hits.length - 1] === i - 1 ? 5 : 1;
    hits.push(i); from = i + 1;
  }
  return { score, hits };
}

function Marked({ text, hits }: { text: string; hits: number[] }) {
  if (!hits.length) return <>{text}</>;
  const set = new Set(hits);
  return <>{[...text].map((c, i) => set.has(i) ? <mark key={i} className="bg-transparent font-semibold text-[var(--akts-fg)]">{c}</mark> : <React.Fragment key={i}>{c}</React.Fragment>)}</>;
}

const itemRad = { square: "rounded-[2px]", rounded: "rounded-[calc(var(--akts-radius-rounded)*0.7)]", pill: "rounded-[14px]" };

/** A search box over every action in the app, opened with ⌘K. Fuzzy search, grouped results and full keyboard control. */
export function CommandPalette({ open, onOpenChange, groups, hotkey, placeholder = "Search…", empty = "Nothing found.", resultsLabel = "{n} results", label = "Command palette", tone = "elevated", shape = "rounded", motion = "scale", effect = "glide", className }: CommandPaletteProps) {
  const [q, setQ] = React.useState("");
  const [active, setActive] = React.useState(0);
  const id = React.useId();
  const list = React.useRef<HTMLDivElement>(null);
  const glide = React.useRef<HTMLSpanElement>(null);
  const rows = React.useRef<(HTMLElement | null)[]>([]);
  const input = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (!hotkey?.length) return;
    const want = hotkey.map((k) => k.toLowerCase());
    const onKey = (e: KeyboardEvent) => {
      const key = want[want.length - 1];
      const mod = want.includes("mod") ? (e.metaKey || e.ctrlKey) : true;
      const shift = want.includes("shift") ? e.shiftKey : true;
      if (mod && shift && e.key.toLowerCase() === key) { e.preventDefault(); onOpenChange(!open); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [hotkey?.join("+"), open, onOpenChange]);

  // The dialog lays its rows out a frame after it opens, so measure the highlight again then.
  const [laid, setLaid] = React.useState(0);
  React.useEffect(() => { if (open) { setQ(""); setActive(0); requestAnimationFrame(() => { input.current?.focus(); setLaid((x) => x + 1); }); } }, [open]);

  const shown = React.useMemo(() => {
    const out: { heading?: string; items: { item: CommandItem; hits: number[]; score: number }[] }[] = [];
    for (const g of groups) {
      const items = g.items.flatMap((item) => {
        const m = match(item.label, q.trim()) ?? (item.keywords?.some((k) => match(k, q.trim())) ? { score: 0, hits: [] } : null);
        return m ? [{ item, ...m }] : [];
      });
      if (q.trim()) items.sort((a, b) => b.score - a.score);
      if (items.length) out.push({ heading: g.heading, items });
    }
    return out;
  }, [groups, q]);
  const flat = shown.flatMap((g) => g.items);
  const enabled = flat.map((r, i) => (r.item.disabled ? -1 : i)).filter((i) => i >= 0);

  React.useEffect(() => { setActive(enabled[0] ?? -1); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [q]);

  React.useLayoutEffect(() => {
    const g = glide.current, r = rows.current[active];
    if (!g) return;
    if (!r || !r.offsetHeight) { g.style.opacity = "0"; return; }
    const first = g.style.opacity !== "1";
    if (first) g.style.transition = "none";
    g.style.transform = `translateY(${r.offsetTop}px)`;
    g.style.height = `${r.offsetHeight}px`;
    g.style.opacity = "1";
    if (first) { void g.offsetHeight; g.style.transition = ""; }
    r.scrollIntoView?.({ block: "nearest" });
  }, [active, q, open, laid]);

  const pick = (i: number) => {
    const r = flat[i];
    if (!r || r.item.disabled) return;
    onOpenChange(false);
    r.item.onSelect?.();
  };
  const move = (dir: 1 | -1) => {
    if (!enabled.length) return;
    const at = enabled.indexOf(active);
    setActive(enabled[at < 0 ? 0 : (at + dir + enabled.length) % enabled.length]);
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown" || (e.ctrlKey && e.key === "n")) { e.preventDefault(); move(1); }
    else if (e.key === "ArrowUp" || (e.ctrlKey && e.key === "p")) { e.preventDefault(); move(-1); }
    else if (e.key === "Home" && e.ctrlKey) { e.preventDefault(); setActive(enabled[0] ?? -1); }
    else if (e.key === "End" && e.ctrlKey) { e.preventDefault(); setActive(enabled[enabled.length - 1] ?? -1); }
    else if (e.key === "Enter") { e.preventDefault(); pick(active); }
  };

  let n = -1;
  return (
    <Dialog open={open} onOpenChange={onOpenChange} tone={tone} shape={shape} motion={motion} aria-label={label}
      className={cn("akts-command mt-[12vh] mb-auto w-[min(36rem,calc(100vw-1.5rem))] overflow-hidden p-0", className)}>
      <div className="flex items-center gap-3 border-b border-[var(--akts-hairline)] px-4">
        <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="size-4 shrink-0 text-[var(--akts-muted-fg)]"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
        <input ref={input} value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={onKey} placeholder={placeholder}
          role="combobox" aria-expanded aria-controls={`${id}-list`} aria-activedescendant={active >= 0 ? `${id}-${active}` : undefined} aria-autocomplete="list"
          className="h-13 min-w-0 flex-1 bg-transparent py-4 text-[15.5px] text-[var(--akts-fg)] outline-none placeholder:text-[var(--akts-dim)]" />
        <kbd className="hidden rounded-[6px] border border-[var(--akts-hairline)] px-1.5 py-0.5 font-[family-name:var(--akts-font-sans)] text-[11px] text-[var(--akts-dim)] sm:block">Esc</kbd>
      </div>
      <div ref={list} id={`${id}-list`} role="listbox" aria-label={label} data-effect={effect}
        className="akts-menu akts-command-list relative max-h-[min(24rem,60vh)] overflow-y-auto overscroll-contain p-1.5">
        {effect === "glide" && <span ref={glide} aria-hidden className={cn("akts-menu-glide pointer-events-none absolute inset-x-1.5 top-0 bg-[var(--akts-muted)] opacity-0", itemRad[shape])} />}
        {!flat.length && <div className="akts-command-empty px-3 py-10 text-center text-[14px] text-[var(--akts-muted-fg)]">{empty}</div>}
        {shown.map((g, gi) => (
          <div key={gi} role="group" aria-label={g.heading} className="pb-1">
            {g.heading && <div aria-hidden className="px-2.5 pt-2 pb-1 text-[12px] font-medium text-[var(--akts-dim)]">{g.heading}</div>}
            {g.items.map(({ item, hits }) => {
              const i = ++n;
              return (
                <div key={i} id={`${id}-${i}`} ref={(el) => { rows.current[i] = el; }} role="option" aria-selected={active === i} aria-disabled={item.disabled || undefined}
                  data-active={active === i || undefined} onPointerMove={() => { if (!item.disabled && active !== i) setActive(i); }} onClick={() => pick(i)}
                  className={cn("akts-menu-item relative flex cursor-default select-none items-center gap-3 px-2.5 py-2 text-[14px] leading-tight text-[var(--akts-muted-fg)] [&_svg]:size-4 [&_svg]:shrink-0 data-[active]:text-[var(--akts-fg)]", itemRad[shape], item.disabled && "opacity-40")}>
                  {item.icon && <span className="text-[var(--akts-muted-fg)]">{item.icon}</span>}
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="truncate"><Marked text={item.label} hits={hits} /></span>
                    {item.description && <span className="truncate text-[12.5px] text-[var(--akts-dim)]">{item.description}</span>}
                  </span>
                  {item.shortcut && <kbd className="ml-3 font-[family-name:var(--akts-font-sans)] text-[12px] tracking-wide text-[var(--akts-dim)]">{item.shortcut}</kbd>}
                </div>
              );
            })}
          </div>
        ))}
      </div>
      <div className="flex items-center gap-4 border-t border-[var(--akts-hairline)] px-4 py-2 text-[12px] text-[var(--akts-dim)]">
        <span className="flex items-center gap-1.5"><kbd className="font-[family-name:var(--akts-font-sans)]">↑↓</kbd></span>
        <span className="flex items-center gap-1.5"><kbd className="font-[family-name:var(--akts-font-sans)]">↵</kbd></span>
        <span aria-live="polite" className="ml-auto tabular-nums">{q.trim() ? resultsLabel.replace("{n}", String(flat.length)) : ""}</span>
      </div>
    </Dialog>
  );
}
