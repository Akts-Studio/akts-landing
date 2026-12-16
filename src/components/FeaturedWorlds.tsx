import { useState, type CSSProperties } from 'react'
import { ArrowUpRight } from 'lucide-react'

const SHAPES = [
  { id: 'square', label: 'Kare', r: '6px' },
  { id: 'rounded', label: 'Yuvarlak', r: '13px' },
  { id: 'pill', label: 'Hap', r: '999px' },
] as const

/** Exact official Akts Studio UI logo (square · rounded · circle · leaf) */
function AktsUiRealLogo() {
  return (
    <span className="fw-ui-logo" aria-hidden="true">
      <svg viewBox="0 0 64 64" className="size-11">
        <defs>
          <linearGradient id="ak-ui-tile" x1="0" y1="0" x2="0" y2="64" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1c1c1f" />
            <stop offset="100%" stopColor="#0a0a0a" />
          </linearGradient>
          <linearGradient id="ak-ui-ink" x1="14" y1="14" x2="50" y2="50" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.62" />
          </linearGradient>
          <linearGradient id="ak-ui-hot" x1="34" y1="34" x2="50" y2="50" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="100%" stopColor="#8a8a90" />
          </linearGradient>
        </defs>
        <rect width="64" height="64" rx="15" fill="url(#ak-ui-tile)" />
        <rect x="1" y="1" width="62" height="62" rx="14" fill="none" stroke="#fff" strokeOpacity="0.16" strokeWidth="2" />
        <rect x="14" y="14" width="16" height="16" rx="2" fill="url(#ak-ui-ink)" />
        <rect x="34" y="14" width="16" height="16" rx="5.5" fill="url(#ak-ui-ink)" fillOpacity="0.72" />
        <circle cx="22" cy="42" r="8" fill="url(#ak-ui-ink)" fillOpacity="0.72" />
        <path d="M34 50V42a8 8 0 0 1 8-8h8v8a8 8 0 0 1-8 8z" fill="url(#ak-ui-hot)" />
      </svg>
    </span>
  )
}

/** Yörünge sunlit sky-island & spinning windmill emblem */
function YorungeLogo() {
  return (
    <span className="fw-yr-logo" aria-hidden="true">
      <svg viewBox="0 0 48 48" className="size-12">
        <rect x="2" y="2" width="44" height="44" rx="14" fill="#60c5f1" stroke="#1c1917" strokeWidth="2.5" />
        <path d="M10 34 C10 29, 38 29, 38 34 L32 41 L16 41 Z" fill="#b48a60" stroke="#1c1917" strokeWidth="2" strokeLinejoin="round" />
        <ellipse cx="24" cy="33" rx="15" ry="4" fill="#34d399" stroke="#1c1917" strokeWidth="2" />
        <path d="M21 31 L22.5 19 L25.5 19 L27 31 Z" fill="#fff8ea" stroke="#1c1917" strokeWidth="1.8" />
        <g className="fw-yr-spin">
          <rect x="23" y="9" width="2" height="20" rx="1" fill="#fff8ea" stroke="#1c1917" strokeWidth="1.2" />
          <rect x="14" y="18" width="20" height="2" rx="1" fill="#fff8ea" stroke="#1c1917" strokeWidth="1.2" />
          <circle cx="24" cy="19" r="2.6" fill="#fbbf24" stroke="#1c1917" strokeWidth="1.4" />
        </g>
      </svg>
    </span>
  )
}

export function FeaturedWorlds() {
  const [shapeIdx, setShapeIdx] = useState(1)
  const curShape = SHAPES[shapeIdx]

  return (
    <section id="one-cikanlar" className="mt-12 grid gap-4 scroll-mt-24">
      {/* 1. AKTS STUDIO UI — Authentic Monochrome Editorial + Contour Topography + Real 4-Shape Logo */}
      <div
        className="anim fw-card fw-ui"
        style={{ '--d': '.12s', '--fw-r': curShape.r } as CSSProperties}
      >
        {/* Subtle Akts UI Contour Topography waves */}
        <svg viewBox="0 0 800 320" preserveAspectRatio="none" className="fw-ui-contour" aria-hidden="true">
          <g fill="none" stroke="currentColor" strokeOpacity="0.08" strokeWidth="1.2">
            <path className="fw-wave-1" d="M-20 80 C 180 30, 340 130, 560 75 C 680 45, 760 95, 820 70" />
            <path className="fw-wave-2" d="M-20 140 C 160 190, 360 90, 560 150 C 680 185, 760 120, 820 145" />
            <path className="fw-wave-1" d="M-20 205 C 200 155, 380 250, 580 195 C 700 165, 760 225, 820 200" />
            <path className="fw-wave-2" d="M-20 265 C 180 305, 360 220, 560 270 C 690 300, 760 250, 820 268" />
          </g>
        </svg>

        <div className="fw-ui-grid">
          <div className="fw-copy">
            <div className="fw-head">
              <AktsUiRealLogo />
              <div>
                <span className="fw-eyebrow">ÖNE ÇIKAN · TASARIM SİSTEMİ</span>
                <h3>Akts Studio UI</h3>
              </div>
            </div>
            <p>
              250+ etkileşimli bileşen, ortak tasarım tokenları ve 120 fps yay hareketi. Web, iOS,
              Flutter ve Android için tek kaynaktan çıkar.
            </p>
            <div className="fw-actions">
              <a
                href="https://ui.akts.tr"
                target="_blank"
                rel="noopener noreferrer"
                className="fw-ui-cta"
              >
                ui.akts.tr’yi aç
                <ArrowUpRight className="size-4" />
              </a>
              <span className="fw-ui-meta">CSS · TS · Swift · Dart · Kotlin</span>
            </div>
          </div>

          {/* Authentic monochrome Akts UI shape-axis specimen */}
          <div className="fw-ui-stage">
            <div className="fw-ui-specimen">
              <div className="fw-ui-axis" role="group" aria-label="Köşe ekseni">
                <span
                  className="fw-ui-axis-pill"
                  style={{ transform: `translate3d(${shapeIdx * 100}%, 0, 0)` }}
                  aria-hidden="true"
                />
                {SHAPES.map((s, i) => (
                  <button
                    key={s.id}
                    type="button"
                    aria-pressed={shapeIdx === i}
                    onClick={() => setShapeIdx(i)}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
              <div className="fw-ui-demo-row">
                <span className="fw-ui-demo-btn">Hemen başla</span>
                <span className="fw-ui-demo-btn is-out">Önizle</span>
              </div>
              <div className="fw-ui-cmd">
                <code>npx shadcn add https://ui.akts.tr/r/button.json</code>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. YÖRÜNGE — Right underneath, in Yörünge's authentic sunlit sky-island style */}
      <a
        href="https://yorunge.akts.tr"
        target="_blank"
        rel="noopener noreferrer"
        className="anim fw-card fw-yr"
        style={{ '--d': '.18s' } as CSSProperties}
      >
        <div className="fw-yr-sky" aria-hidden="true">
          <span className="fw-yr-sun" />
          <span className="fw-yr-cloud fw-yr-c1" />
          <span className="fw-yr-cloud fw-yr-c2" />
        </div>
        <div className="fw-yr-inner">
          <div className="fw-yr-paper">
            <div className="fw-head">
              <YorungeLogo />
              <div>
                <span className="fw-yr-tag">WEBXR CO-OP MACERA · 36 ADA</span>
                <h3>Yörünge</h3>
              </div>
            </div>
            <p>
              Gün ışığında uçan adalar, dönen değirmenler, ışık kristali bulmacaları, muhafızlar ve
              sesli sohbet. Quest 3S, PC ve mobilde 2–4 kişi birlikte.
            </p>
            <div className="fw-yr-foot">
              <span className="fw-yr-btn">
                Oyuna gir <ArrowUpRight className="size-4" />
              </span>
              <span className="fw-yr-pills">Quest 3S · PC · Mobil</span>
            </div>
          </div>

          <div className="fw-yr-art" aria-hidden="true">
            <svg viewBox="0 0 220 170" className="fw-yr-svg">
              <g className="fw-yr-bob">
                <path d="M52 108 L168 108 L148 144 L110 158 L72 142 Z" fill="#b48a60" stroke="#1c1917" strokeWidth="3" strokeLinejoin="round" />
                <path d="M44 108 C44 94, 176 94, 176 108 C176 116, 44 116, 44 108 Z" fill="#34d399" stroke="#1c1917" strokeWidth="3" />
                <path d="M96 99 L103 54 L119 54 L126 99 Z" fill="#fff8ea" stroke="#1c1917" strokeWidth="3" strokeLinejoin="round" />
                <path d="M99 56 C99 45, 123 45, 123 56 Z" fill="#f97316" stroke="#1c1917" strokeWidth="3" />
                <g className="fw-yr-bigspin">
                  <rect x="108" y="18" width="6" height="72" rx="3" fill="#fff8ea" stroke="#1c1917" strokeWidth="2.5" />
                  <rect x="75" y="51" width="72" height="6" rx="3" fill="#fff8ea" stroke="#1c1917" strokeWidth="2.5" />
                  <circle cx="111" cy="54" r="6" fill="#fbbf24" stroke="#1c1917" strokeWidth="2.5" />
                </g>
                <polygon points="150,78 158,90 150,102 142,90" fill="#fbbf24" stroke="#1c1917" strokeWidth="2.5" />
              </g>
            </svg>
          </div>
        </div>
      </a>
    </section>
  )
}
