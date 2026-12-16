import { useState, type CSSProperties } from 'react'
import { ArrowUpRight } from 'lucide-react'

const UI_TONES = [
  { id: 'indigo', hex: '#6366f1', label: 'Çivit' },
  { id: 'sky', hex: '#0ea5e9', label: 'Gök' },
  { id: 'emerald', hex: '#10b981', label: 'Zümrüt' },
  { id: 'coral', hex: '#ff5b4a', label: 'Mercan' },
] as const

/** Akts Design custom Liquid Glass emblem */
function AktsDesignLogo() {
  return (
    <span className="fw-ui-logo" aria-hidden="true">
      <svg viewBox="0 0 44 44" className="size-11">
        <defs>
          <linearGradient id="fw-ui-g" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="55%" stopColor="var(--fw-u)" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#090a14" stopOpacity="0.95" />
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="40" height="40" rx="13" fill="url(#fw-ui-g)" />
        <rect x="2.5" y="2.5" width="39" height="39" rx="12.5" fill="none" stroke="rgba(255,255,255,0.48)" />
        <path
          d="M15 29L22 13L29 29M17.8 24H26.2"
          fill="none"
          stroke="#ffffff"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  )
}

/** Yörünge custom sunlit sky-island & spinning windmill emblem */
function YorungeLogo() {
  return (
    <span className="fw-yr-logo" aria-hidden="true">
      <svg viewBox="0 0 48 48" className="size-12">
        <rect x="2" y="2" width="44" height="44" rx="14" fill="#60c5f1" stroke="#1c1917" strokeWidth="2.5" />
        {/* Floating green meadow */}
        <path d="M10 34 C10 29, 38 29, 38 34 L32 41 L16 41 Z" fill="#b48a60" stroke="#1c1917" strokeWidth="2" strokeLinejoin="round" />
        <ellipse cx="24" cy="33" rx="15" ry="4" fill="#34d399" stroke="#1c1917" strokeWidth="2" />
        {/* Spinning windmill */}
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
  const [tone, setTone] = useState<string>(UI_TONES[0].hex)
  const [toggled, setToggled] = useState(true)

  return (
    <section id="one-cikanlar" className="mt-12 grid gap-4 scroll-mt-24">
      {/* 1. AKTS DESIGN — Featured Liquid Glass + Spring Animation Card */}
      <div
        className="anim fw-card fw-ui"
        style={{ '--d': '.12s', '--fw-u': tone } as CSSProperties}
      >
        <div className="fw-ui-sheen" aria-hidden="true" />
        <div className="fw-ui-grid">
          <div className="fw-copy">
            <div className="fw-head">
              <AktsDesignLogo />
              <div>
                <span className="fw-eyebrow">ÖNE ÇIKAN · TASARIM SİSTEMİ</span>
                <h3>Akts Design</h3>
              </div>
            </div>
            <p>
              250+ sıvı cam ve 120 fps yay fizikli bileşen. Tek kaynaktan CSS, Swift, Dart ve Kotlin
              tokenları, CLI kurulumu ve ajan becerisi.
            </p>
            <div className="fw-actions">
              <a
                href="https://ui.akts.tr"
                target="_blank"
                rel="noopener noreferrer"
                className="fw-ui-cta"
              >
                ui.akts.tr’yi keşfet
                <ArrowUpRight className="size-4" />
              </a>
              <div className="fw-swatches" role="group" aria-label="Renk dene">
                {UI_TONES.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    style={{ background: t.hex }}
                    aria-pressed={tone === t.hex}
                    aria-label={t.label}
                    onClick={() => setTone(t.hex)}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Interactive mini Akts Design glass preview */}
          <div className="fw-ui-stage">
            <div className="fw-ui-glass">
              <div className="fw-ui-glass-top">
                <span className="fw-ui-orb" aria-hidden="true" />
                <div>
                  <strong>Liquid Glass</strong>
                  <span>120 fps GPU · Spring</span>
                </div>
                <button
                  type="button"
                  className="fw-ui-sw"
                  data-on={toggled || undefined}
                  onClick={() => setToggled((v) => !v)}
                  aria-label="Animasyonu dene"
                >
                  <i />
                </button>
              </div>
              <div className="fw-ui-bar" data-on={toggled || undefined}>
                <i />
              </div>
              <div className="fw-ui-chips">
                <span>250+ bileşen</span>
                <span>5 platform</span>
                <span>SKILL.md</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. YÖRÜNGE — Right underneath, in Yörünge's own sunlit sky-island & cream-paper style */}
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
