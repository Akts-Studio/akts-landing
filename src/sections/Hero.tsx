import { useEffect, useRef, type CSSProperties } from 'react'
import { ArrowDown, Search } from 'lucide-react'
import { AuroraBackground } from '@/registry/akts/aurora-background/aurora-background'
import { Badge } from '@/registry/akts/badge/badge'
import { Button } from '@/registry/akts/button/button'
import { Kbd } from '@/registry/akts/kbd/kbd'
import { apps, services } from '@/data/site'
import { Logo } from '@/components/Logos'
import { AktsUiMark, YorungeMark } from '@/components/Marks'

const d = (s: number) => ({ '--d': `${s}s` }) as CSSProperties

/** Açılış: güçlü bir başlık ve sayfanın tek efekti olan aurora. */
export function Hero({ onSearch }: { onSearch: () => void }) {
  // Hero görünmüyorken aurora durur: ekran dışında bulanık katmanı
  // canlandırmaya gerek yok (zayıf cihazlarda pil ve kare bütçesi).
  const ref = useRef<HTMLElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(([e]) => el.toggleAttribute('data-paused', !e.isIntersecting))
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <section ref={ref} aria-labelledby="hero-title" className="hero relative isolate overflow-hidden pt-32 pb-14 sm:pt-44 sm:pb-20">
      <AuroraBackground palette="theme" motion="drift" intensity="subtle" className="hero-aurora -z-10" />

      <div className="mx-auto max-w-[1120px] px-5 sm:px-8">
        <Badge tone="outline" size="lg" dot className="rise text-muted-fg [&_.akts-tag-dot]:text-accent" style={d(0)}>
          Eymen Aktaş · Akts Studio
        </Badge>

        <h1
          id="hero-title"
          className="rise mt-6 text-[clamp(2.7rem,9vw,5.6rem)] font-semibold leading-[0.98] tracking-[-0.045em]"
          style={d(0.05)}
        >
          <span className="block">Uygulamalar, siteler ve servisler.</span>{' '}
          <span className="block text-muted-fg">Tek kişilik bir stüdyodan.</span>
        </h1>

        <p className="rise mt-6 max-w-[54ch] text-[17px] text-muted-fg sm:text-[19px]" style={d(0.1)}>
          Android uygulamaları, kendi tasarım sistemi, tarayıcıda oynanan bir VR oyunu ve her gün
          kullanılan servisler. Tasarımından sunucusuna kadar tek elden.
        </p>

        <div className="rise mt-8 flex flex-wrap items-center gap-3" style={d(0.15)}>
          <Button asChild size="lg" shape="pill">
            <a href="#uygulamalar">
              Projeleri gez
              <ArrowDown />
            </a>
          </Button>
          <Button tone="outline" size="lg" shape="pill" onClick={onSearch} className="bg-bg/60">
            <Search />
            Ara
            <span className="ml-1 hidden sm:inline-flex" aria-hidden="true">
              <Kbd keys={['mod', 'k']} size="sm" tone="soft" />
            </span>
          </Button>
        </div>

        {/* Yayındaki işlerin karoları: gerçek logolar, sayı uydurma yok. */}
        <div className="rise mt-12 flex flex-wrap items-center gap-x-4 gap-y-3" style={d(0.2)}>
          <ul className="flex flex-wrap items-center gap-1.5" aria-label="Yayındaki işler">
            <li title="Akts Studio UI"><AktsUiMark className="size-8" /><span className="sr-only">Akts Studio UI</span></li>
            <li title="Yörünge"><YorungeMark className="size-8" /><span className="sr-only">Yörünge</span></li>
            {[...apps, ...services].map((x) => (
              <li key={x.name} title={x.name}>
                <Logo name={x.icon} className="size-8 rounded-[9px]" />
                <span className="sr-only">{x.name}</span>
              </li>
            ))}
          </ul>
          <p className="text-[14px] text-dim">
            {apps.length} uygulama · {services.length} servis · 1 tasarım sistemi · 1 oyun
          </p>
        </div>
      </div>
    </section>
  )
}
