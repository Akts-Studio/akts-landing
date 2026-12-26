import * as React from "react";

const ince = () => matchMedia("(hover: hover) and (pointer: fine)").matches && !matchMedia("(prefers-reduced-motion: reduce)").matches;

/** İmleç öğenin üstündeyken öğe ona doğru birkaç derece eğilir (--ex, --ey: -1…1). Geçişi CSS yürütür. */
export function useEgim<T extends HTMLElement>() {
  const ref = React.useRef<T>(null);
  React.useEffect(() => {
    const el = ref.current!;
    if (!ince()) return;
    let raf = 0;
    const yaz = (x: number, y: number) => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { el.style.setProperty("--ex", x.toFixed(3)); el.style.setProperty("--ey", y.toFixed(3)); }); };
    const git = (e: PointerEvent) => { const r = el.getBoundingClientRect(); yaz(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1); };
    const birak = () => yaz(0, 0);
    el.addEventListener("pointermove", git); el.addEventListener("pointerleave", birak);
    return () => { cancelAnimationFrame(raf); el.removeEventListener("pointermove", git); el.removeEventListener("pointerleave", birak); };
  }, []);
  return ref;
}

/** İmleci yumuşak bir gecikmeyle izleyen kutu. `acik` değilken hiç kare harcamaz. */
export function useIzle(acik: boolean) {
  const ref = React.useRef<HTMLDivElement>(null);
  const hedef = React.useRef({ x: 0, y: 0 });
  React.useEffect(() => {
    if (!acik || !ince()) return;
    const el = ref.current!;
    let raf = 0, x = hedef.current.x, y = hedef.current.y, vx = 0, o = performance.now();
    const git = (e: PointerEvent) => { hedef.current = { x: e.clientX, y: e.clientY }; };
    const kare = (t: number) => {
      const k = 1 - Math.exp(-(t - o) / 90); o = t;
      const ex = x; x += (hedef.current.x - x) * k; y += (hedef.current.y - y) * k; vx += ((x - ex) - vx) * .2;
      el.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${Math.max(-7, Math.min(7, vx * .5)).toFixed(2)}deg)`;
      raf = requestAnimationFrame(kare);
    };
    addEventListener("pointermove", git); raf = requestAnimationFrame(kare);
    return () => { cancelAnimationFrame(raf); removeEventListener("pointermove", git); };
  }, [acik]);
  const basla = (e: React.PointerEvent) => { hedef.current = { x: e.clientX, y: e.clientY }; };
  return { ref, basla };
}
