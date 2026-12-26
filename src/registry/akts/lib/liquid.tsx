"use client";
import * as React from "react";

/**
 * Displacement map for the lens: red moves pixels on x, green on y, 50% grey is no move.
 * Ramps sit in the outer band only, so the middle stays flat and the edges bend inward
 * like the rim of a thick piece of glass.
 */
function lensMap(band: number) {
  const b = Math.round(band * 100);
  const e = 100 - b;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" preserveAspectRatio="none" viewBox="0 0 100 100">
<defs>
<linearGradient id="x"><stop offset="0" stop-color="#f00"/><stop offset="${b}%" stop-color="#800000"/><stop offset="${e}%" stop-color="#800000"/><stop offset="1" stop-color="#000"/></linearGradient>
<linearGradient id="y" x2="0" y2="1"><stop offset="0" stop-color="#0f0"/><stop offset="${b}%" stop-color="#008000"/><stop offset="${e}%" stop-color="#008000"/><stop offset="1" stop-color="#000"/></linearGradient>
</defs>
<rect width="100" height="100" fill="url(#x)"/><rect width="100" height="100" fill="url(#y)" style="mix-blend-mode:screen"/>
</svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

/** True where backdrop-filter accepts an SVG filter reference (Chromium today). */
function canRefract() {
  if (typeof window === "undefined" || typeof CSS === "undefined") return false;
  if (!CSS.supports("backdrop-filter", "url(#a)")) return false;
  const brands = (navigator as Navigator & { userAgentData?: { brands?: { brand: string }[] } }).userAgentData?.brands;
  return !!brands?.some((b) => /Chromium/i.test(b.brand));
}

export interface LiquidGlassFilterProps {
  /** How far the edge bends, as a share of the surface size. 0.02 subtle · 0.05 strong. */
  strength?: number;
  /** Width of the bending rim, as a share of the surface. */
  band?: number;
}

/**
 * Mount once near the root to give every liquid surface real refraction where the browser
 * supports it. Elsewhere nothing changes: the glass keeps its blur, sheen and rim.
 * Respects prefers-reduced-transparency.
 */
export function LiquidGlassFilter({ strength = 0.035, band = 0.16 }: LiquidGlassFilterProps) {
  const href = React.useMemo(() => lensMap(band), [band]);
  React.useEffect(() => {
    const root = document.documentElement;
    const quiet = window.matchMedia("(prefers-reduced-transparency: reduce)");
    const apply = () => {
      if (canRefract() && !quiet.matches) root.setAttribute("data-akts-lens", "");
      else root.removeAttribute("data-akts-lens");
    };
    apply();
    quiet.addEventListener?.("change", apply);
    return () => {
      quiet.removeEventListener?.("change", apply);
      root.removeAttribute("data-akts-lens");
    };
  }, []);
  return (
    <svg aria-hidden="true" focusable="false" width="0" height="0" style={{ position: "absolute", width: 0, height: 0, overflow: "hidden" }}>
      <filter id="akts-liquid-lens" x="0" y="0" width="1" height="1" primitiveUnits="objectBoundingBox" colorInterpolationFilters="sRGB">
        <feImage href={href} x="0" y="0" width="1" height="1" preserveAspectRatio="none" result="map" />
        <feDisplacementMap in="SourceGraphic" in2="map" scale={strength} xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </svg>
  );
}
