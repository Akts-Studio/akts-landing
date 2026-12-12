import { useRef, useState, type CSSProperties } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { Logo } from '@/components/Logos'
import { Phone } from '@/components/Phone'
import { useScrollProgress } from '@/lib/scroll'
import type { App } from '@/data/site'

/*
 * Uygulama sahnesi (yalnız md ve üstü, hareket açıkken).
 * Bölüm uzun, içindeki sahne sticky: kaydırdıkça telefonlar bir deste
 * gibi sırayla öne geçiyor, soldaki künye ve paneldeki uygulama rengi
 * onunla birlikte değişiyor. Başta ve sonda kısa bir bekleme payı var
 * ki ilk ve son uygulama da okunacak kadar ekranda kalsın.
 *
 * Telefonların konumu React state değil: kaydırma motoru her karede
 * doğrudan transform/opacity yazıyor. State yalnız etkin uygulama
 * değiştiğinde (iki kez) güncelleniyor.
 */
const HOLD = 0.08

export function AppStage({ apps }: { apps: App[] }) {
  const n = apps.length
  const [active, setActive] = useState(0)
  const phones = useRef<(HTMLDivElement | null)[]>([])
  const tints = useRef<(HTMLDivElement | null)[]>([])

  const ref = useScrollProgress<HTMLElement>('pin', (p) => {
    const t = Math.min(1, Math.max(0, (p - HOLD) / (1 - HOLD * 2))) * (n - 1)
    setActive(Math.round(t))
    phones.current.forEach((el, i) => {
      if (!el) return
      // d > 0: bu telefon geride kaldı (sola-yukarı çıkıyor); d < 0: sırada bekliyor (sağda, küçük)
      const d = Math.max(-1.5, Math.min(1.5, t - i))
      const a = Math.abs(d)
      el.style.transform = `translate3d(${(-d * 48).toFixed(2)}%, ${(-d * 10).toFixed(2)}%, 0) rotate(${(-d * 9).toFixed(2)}deg) scale(${(1 - a * 0.16).toFixed(3)})`
      el.style.opacity = (d > 0 ? Math.max(0, 1 - d * 1.1) : Math.max(0, 1 - a * 0.42)).toFixed(3)
      el.style.zIndex = String(10 - Math.round(a * 3))
    })
    tints.current.forEach((el, i) => {
      if (el) el.style.opacity = Math.max(0, 1 - Math.abs(t - i)).toFixed(3)
    })
  })

  const jump = (i: number) => {
    const el = ref.current
    if (!el) return
    const top = el.getBoundingClientRect().top + window.scrollY
    const span = el.offsetHeight - window.innerHeight
    const p = HOLD + (i / Math.max(1, n - 1)) * (1 - HOLD * 2)
    window.scrollTo({ top: top + span * p, behavior: 'smooth' })
  }

  return (
    <section
      ref={ref}
      aria-label="Uygulamalar"
      className="app-stage relative"
      style={{ height: `${n * 85 + 45}vh` }}
    >
      <div className="sticky top-0 flex h-dvh items-center">
        <div className="grid w-full grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] items-center gap-10 lg:gap-16">
          {/* Sol: künye */}
          <div className="relative">
            <div className="mb-8 flex items-center gap-3">
              <h2 className="text-xs font-semibold uppercase tracking-[0.1em] text-dim">Uygulamalar</h2>
              <span className="text-xs tabular-nums text-dim">
                0{active + 1} / 0{n}
              </span>
              <span className="relative h-px flex-1 overflow-hidden" style={{ background: 'hsl(var(--hairline))' }}>
                <span className="stage-rail absolute inset-0 origin-left" style={{ background: 'hsl(var(--foreground) / 0.5)' }} />
              </span>
            </div>

            <div className="relative min-h-[22rem]">
              {apps.map((app, i) => (
                <div
                  key={app.href}
                  className="stage-copy absolute inset-0"
                  data-on={i === active}
                  aria-hidden={i !== active}
                  style={{ '--brand': app.accent } as CSSProperties}
                >
                  <div className="flex items-center gap-3">
                    <Logo name={app.icon} className="h-12 w-12 shrink-0" />
                    <span className="text-sm font-medium text-muted-foreground">{app.tagline}</span>
                  </div>
                  <h3 className="mt-5 text-[clamp(2.75rem,5.5vw,4.25rem)] font-semibold leading-[1] tracking-[-0.045em]">
                    {app.name}
                  </h3>
                  <p className="mt-5 max-w-[40ch] text-[17px] leading-relaxed text-foreground/80">{app.desc}</p>
                  <div className="mt-5 flex flex-wrap gap-1.5">
                    {app.tags.map((t) => (
                      <span key={t} className="rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
                        {t}
                      </span>
                    ))}
                  </div>
                  <a
                    href={app.href}
                    tabIndex={i === active ? 0 : -1}
                    className="btn-pill btn-pill--brand mt-8"
                  >
                    {new URL(app.href).host}
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                </div>
              ))}
            </div>

            <div className="mt-6 flex gap-2" role="tablist" aria-label="Uygulama seç">
              {apps.map((app, i) => (
                <button
                  key={app.href}
                  type="button"
                  role="tab"
                  aria-selected={i === active}
                  aria-label={app.name}
                  onClick={() => jump(i)}
                  className="stage-dot"
                  style={{ '--brand': app.accent } as CSSProperties}
                />
              ))}
            </div>
          </div>

          {/* Sağ: renkli panel ve telefon destesi */}
          <div className="relative h-[min(78vh,640px)] overflow-hidden rounded-[var(--radius)] border">
            {apps.map((app, i) => (
              <div
                key={app.href}
                ref={(el) => {
                  tints.current[i] = el
                }}
                aria-hidden="true"
                className="absolute inset-0"
                style={{ background: app.tint, opacity: i === 0 ? 1 : 0 }}
              />
            ))}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-24 bg-gradient-to-t from-black/35 to-transparent"
            />
            <div className="absolute inset-0 grid place-items-center">
              {apps.map((app, i) => (
                <div
                  key={app.href}
                  ref={(el) => {
                    phones.current[i] = el
                  }}
                  className="absolute w-[min(230px,38%)] will-change-transform"
                  style={{ opacity: i === 0 ? 1 : 0 }}
                >
                  <Phone app={app} eager={i === 0} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
