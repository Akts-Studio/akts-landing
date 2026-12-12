import type { CSSProperties } from 'react'
import { ArrowDown } from 'lucide-react'
import { CountUp } from '@/components/CountUp'
import { useScrollProgress } from '@/lib/scroll'
import { apps, services } from '@/data/site'

/* Açılış: büyük başlık, iki eylem, üç sayı. Kaydırdıkça içerik hafifçe
   küçülüp yukarı çekilerek solar ve sahneyi uygulamalara bırakır.
   Sayfanın "an"ı hâlâ Aurora; burada ikinci bir efekt yok. */
export function Hero() {
  const ref = useScrollProgress<HTMLElement>('leave')
  const stats = [
    { n: apps.length, label: 'Android uygulaması' },
    { n: services.length, label: 'site ve servis' },
    { n: 1, label: 'kendi sunucusu' },
  ]
  return (
    <header ref={ref} className="relative flex min-h-[100svh] flex-col justify-center pb-24 pt-28">
      <div className="hero-inner">
        <p className="anim text-sm font-medium text-muted-foreground" style={{ '--d': '.02s' } as CSSProperties}>
          Akts Studio
        </p>
        <h1
          className="anim mt-4 max-w-[14ch] text-[clamp(2.75rem,9vw,6.25rem)] font-semibold leading-[0.98] tracking-[-0.055em]"
          style={{ '--d': '.06s' } as CSSProperties}
        >
          Uygulamalar, siteler <span style={{ color: 'var(--brand-accent)' }}>ve servisler.</span>
        </h1>
        <p
          className="anim mt-6 max-w-[46ch] text-[clamp(1.05rem,2vw,1.25rem)] leading-relaxed text-muted-foreground"
          style={{ '--d': '.12s' } as CSSProperties}
        >
          Akts Studio'nun Android uygulamaları, web siteleri ve kendi sunucusunda çalışan servisleri. Hepsi tek çatı
          altında.
        </p>
        <div className="anim mt-8 flex flex-wrap gap-3" style={{ '--d': '.18s' } as CSSProperties}>
          <a href="#projelerim" className="btn-pill btn-pill--brand" style={{ '--brand': 'var(--brand-accent)' } as CSSProperties}>
            Projelere bak
          </a>
          <a href="#kisiler" className="btn-pill">
            Arkasındaki kişi
          </a>
        </div>

        <dl className="anim mt-14 grid max-w-xl grid-cols-3 gap-6 border-t pt-6" style={{ '--d': '.24s', borderColor: 'hsl(var(--hairline))' } as CSSProperties}>
          {stats.map((s, i) => (
            <div key={s.label}>
              <dt className="sr-only">{s.label}</dt>
              <dd>
                <CountUp to={s.n} delay={0.3 + i * 0.08} className="block text-3xl font-semibold tabular-nums tracking-[-0.04em]" />
                <span className="mt-1 block text-[13px] leading-snug text-muted-foreground">{s.label}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <a
        href="#projelerim"
        aria-label="Aşağı kaydır"
        className="hero-cue anim absolute bottom-8 left-0 flex items-center gap-2 text-xs font-medium text-dim"
        style={{ '--d': '.4s' } as CSSProperties}
      >
        <ArrowDown className="h-3.5 w-3.5" />
        Kaydır
      </a>
    </header>
  )
}
