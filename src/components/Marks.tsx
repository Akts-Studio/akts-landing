/**
 * Öne çıkan iki işin işaretleri. SVG'ler eski FeaturedWorlds.tsx'teki
 * tanımların aynısı (elle yeniden çizilmedi), yalnız bileşene ayrıldı.
 */

/** Akts Studio UI resmi logosu (kare · yuvarlak · daire · yaprak). */
export function AktsUiMark({ className = 'size-11' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="ak-ui-tile" x1="0" y1="0" x2="0" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#232327" />
          <stop offset="100%" stopColor="#0a0a0c" />
        </linearGradient>
        <linearGradient id="ak-ui-ink" x1="14" y1="14" x2="50" y2="50" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.65" />
        </linearGradient>
        <linearGradient id="ak-ui-hot" x1="34" y1="34" x2="50" y2="50" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#8a8a90" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="15" fill="url(#ak-ui-tile)" />
      <rect x="1" y="1" width="62" height="62" rx="14" fill="none" stroke="#fff" strokeOpacity="0.18" strokeWidth="2" />
      <rect x="14" y="14" width="16" height="16" rx="2" fill="url(#ak-ui-ink)" />
      <rect x="34" y="14" width="16" height="16" rx="5.5" fill="url(#ak-ui-ink)" fillOpacity="0.72" />
      <circle cx="22" cy="42" r="8" fill="url(#ak-ui-ink)" fillOpacity="0.72" />
      <path d="M34 50V42a8 8 0 0 1 8-8h8v8a8 8 0 0 1-8 8z" fill="url(#ak-ui-hot)" />
    </svg>
  )
}

/** Yörünge küçük işareti: uçan ada ve değirmen. */
export function YorungeMark({ className = 'size-11' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <rect x="2" y="2" width="44" height="44" rx="13" fill="#60c5f1" stroke="#1c1917" strokeWidth="2.2" />
      <path d="M10 34 C10 29, 38 29, 38 34 L32 41 L16 41 Z" fill="#b48a60" stroke="#1c1917" strokeWidth="1.8" strokeLinejoin="round" />
      <ellipse cx="24" cy="33" rx="15" ry="4" fill="#34d399" stroke="#1c1917" strokeWidth="1.8" />
      <path d="M21 31 L22.5 19 L25.5 19 L27 31 Z" fill="#fff8ea" stroke="#1c1917" strokeWidth="1.6" />
      <g>
        <rect x="23" y="9" width="2" height="20" rx="1" fill="#fff8ea" stroke="#1c1917" strokeWidth="1.1" />
        <rect x="14" y="18" width="20" height="2" rx="1" fill="#fff8ea" stroke="#1c1917" strokeWidth="1.1" />
        <circle cx="24" cy="19" r="2.5" fill="#fbbf24" stroke="#1c1917" strokeWidth="1.3" />
      </g>
    </svg>
  )
}

/** Yörünge büyük çizimi: ada, değirmen ve ışık kristali. */
export function YorungeArt({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 220 170" className={className} aria-hidden="true">
      <path d="M52 108 L168 108 L148 144 L110 158 L72 142 Z" fill="#b48a60" stroke="#1c1917" strokeWidth="2.8" strokeLinejoin="round" />
      <path d="M44 108 C44 94, 176 94, 176 108 C176 116, 44 116, 44 108 Z" fill="#34d399" stroke="#1c1917" strokeWidth="2.8" />
      <path d="M96 99 L103 54 L119 54 L126 99 Z" fill="#fff8ea" stroke="#1c1917" strokeWidth="2.8" strokeLinejoin="round" />
      <path d="M99 56 C99 45, 123 45, 123 56 Z" fill="#f97316" stroke="#1c1917" strokeWidth="2.8" />
      <g className="yr-spin">
        <rect x="108" y="18" width="6" height="72" rx="3" fill="#fff8ea" stroke="#1c1917" strokeWidth="2.3" />
        <rect x="75" y="51" width="72" height="6" rx="3" fill="#fff8ea" stroke="#1c1917" strokeWidth="2.3" />
        <circle cx="111" cy="54" r="6" fill="#fbbf24" stroke="#1c1917" strokeWidth="2.3" />
      </g>
      <polygon points="150,78 158,90 150,102 142,90" fill="#fbbf24" stroke="#1c1917" strokeWidth="2.3" />
    </svg>
  )
}
