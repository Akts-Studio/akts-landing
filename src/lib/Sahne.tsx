import * as React from "react";

export interface Nokta { id: string; ad: string; href: string }
interface Ozellik {
  /** Kare adresi; i = 0..n-1, soldan sağa kamera konumu */
  kare: (i: number) => string;
  /** Her karede işaretlerin resme göre yeri (0..1) */
  yerler: Record<string, number[]>[];
  noktalar: Nokta[];
  dar: string;
  /** Geniş ekranda ilk görünen orta kare, küçük boyu da var */
  orta: { src: string; srcSet: string };
  w: number; h: number;
  alt: string;
  /** Dikeyde nereden kırpılacağı: 0 alttan, 1 üstten */
  dikey: number;
}

/**
 * Stüdyo çekimi. Fareyle kamera sağa sola kayar: kareler Blender'da önceden çizildi,
 * tarayıcı yalnız resim değiştirir. Dokunmatikte ve "hareketi azalt"ta tek kare kalır.
 */
export function Sahne({ kare, yerler, noktalar, dar, orta, w, h, alt, dikey }: Ozellik) {
  const kutu = React.useRef<HTMLDivElement>(null);
  const tuval = React.useRef<HTMLCanvasElement>(null);
  const n = yerler.length;

  React.useEffect(() => {
    const k = kutu.current!, c = tuval.current!, x = c.getContext("2d");
    const baglar = [...k.querySelectorAll<HTMLElement>("[data-nokta]")];
    const uygun = matchMedia("(min-width: 821px) and (hover: hover) and (prefers-reduced-motion: no-preference)");
    const kareler: (HTMLImageElement | undefined)[] = [];
    let hedef = (n - 1) / 2, simdi = hedef, raf = 0, hazir = false, iptal = false;

    const yerlestir = (i: number) => {
      const W = k.clientWidth, H = k.clientHeight, s = Math.max(W / w, H / h), ox = (W - w * s) / 2, oy = (H - h * s) * dikey;
      const a = Math.floor(i), b = Math.min(n - 1, a + 1), t = i - a;
      for (const el of baglar) {
        const p = yerler[a][el.dataset.nokta!], q = yerler[b][el.dataset.nokta!];
        if (!p || !q) continue;
        el.style.transform = `translate(${ox + (p[0] + (q[0] - p[0]) * t) * w * s}px, ${oy + (p[1] + (q[1] - p[1]) * t) * h * s}px)`;
      }
      return { s, ox, oy };
    };
    const boya = (i: number) => {
      const { s, ox, oy } = yerlestir(i);
      if (!hazir || !x) return;
      const d = c.width / k.clientWidth, a = Math.floor(i), t = i - a, r = [ox * d, oy * d, w * s * d, h * s * d] as const;
      const A = kareler[a], B = kareler[Math.min(n - 1, a + 1)];
      if (A) { x.globalAlpha = 1; x.drawImage(A, ...r); }
      if (B && t > 0.02) { x.globalAlpha = t; x.drawImage(B, ...r); x.globalAlpha = 1; }
    };
    const adim = () => {
      simdi += (hedef - simdi) * 0.09;
      if (Math.abs(hedef - simdi) < 0.004) { simdi = hedef; raf = 0; } else raf = requestAnimationFrame(adim);
      boya(simdi);
    };
    const oynat = () => { if (!raf) raf = requestAnimationFrame(adim); };
    const boyut = () => {
      const d = Math.min(devicePixelRatio || 1, 1.5);
      c.width = Math.round(k.clientWidth * d); c.height = Math.round(k.clientHeight * d);
      boya(simdi);
    };
    const fare = (e: PointerEvent) => {
      if (!hazir || e.pointerType !== "mouse") return;
      hedef = Math.min(1, Math.max(0, e.clientX / innerWidth)) * (n - 1);
      oynat();
    };
    const orta_ = () => { hedef = (n - 1) / 2; if (hazir) oynat(); };
    const yukle = async () => {
      if (hazir || !uygun.matches) return;
      await Promise.all(Array.from({ length: n }, async (_, i) => {
        const im = new Image(); im.src = kare(i);
        try { await im.decode(); kareler[i] = im; } catch { /* kare gelmezse komşusu görünür */ }
      }));
      if (iptal || !uygun.matches) return;
      hazir = true; boyut(); c.dataset.hazir = "";
    };
    const degis = () => { if (!uygun.matches) { hazir = false; delete c.dataset.hazir; } else void yukle(); };

    boyut();
    const ro = new ResizeObserver(boyut); ro.observe(k);
    addEventListener("pointermove", fare, { passive: true });
    document.documentElement.addEventListener("pointerleave", orta_);
    uygun.addEventListener("change", degis);
    const bekle = setTimeout(yukle, 500);
    return () => {
      iptal = true; clearTimeout(bekle); cancelAnimationFrame(raf); ro.disconnect();
      removeEventListener("pointermove", fare);
      document.documentElement.removeEventListener("pointerleave", orta_);
      uygun.removeEventListener("change", degis);
    };
  }, [kare, yerler, n, w, h, dikey]);

  return (
    <div className="sahne" ref={kutu}>
      <picture>
        <source media="(max-width: 820px)" srcSet={dar} />
        <img src={orta.src} srcSet={orta.srcSet} sizes="100vw" width={w} height={h} alt={alt} fetchPriority="high" style={{ objectPosition: `50% ${dikey * 100}%` }} />
      </picture>
      <canvas ref={tuval} aria-hidden />
      {noktalar.map((p) => (
        <a key={p.id} href={p.href} data-nokta={p.id} className="nokta"><span>{p.ad}</span></a>
      ))}
    </div>
  );
}
