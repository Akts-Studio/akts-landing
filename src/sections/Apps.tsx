import { useState, type CSSProperties } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { Badge } from '@/registry/akts/badge/badge'
import { Button } from '@/registry/akts/button/button'
import { DeviceMockup } from '@/registry/akts/device-mockup/device-mockup'
import { Segmented } from '@/registry/akts/segmented/segmented'
import { apps, type App } from '@/data/site'
import { asset } from '@/lib/asset'
import { Logo } from '@/components/Logos'
import { SectionHead } from '@/components/SectionHead'

/**
 * Telefonun içi. Ekran görüntüsünde durum çubuğu yoksa (data: `durum`)
 * akts ui'nin kendi durum çubuğu, uygulamanın renginde çiziliyor; varsa
 * (MehtApp) çerçeve sade kalıyor ki iki saat üst üste binmesin.
 */
function Phone({ app }: { app: App }) {
  const bar = app.durum
  return (
    <DeviceMockup
      device="android"
      tilt="subtle"
      chrome={bar ? 'full' : 'minimal'}
      time="10:28"
      className="app-phone py-2"
      style={bar ? ({ '--akts-bg': bar[0], '--akts-fg': bar[1] } as CSSProperties) : undefined}
    >
      <img
        key={app.name}
        src={asset(app.shot)}
        alt={`${app.name} ana ekranı`}
        width={540}
        height={1200}
        className="app-shot block h-full w-full object-cover object-top"
      />
    </DeviceMockup>
  )
}

/** Üç Android uygulaması: biri seçilir, telefon ve künye ona geçer. */
export function Apps() {
  const [current, setCurrent] = useState(apps[0].name)
  const app = apps.find((a) => a.name === current) ?? apps[0]
  const host = app.href.replace(/^https?:\/\//, '')

  return (
    <section aria-labelledby="uygulamalar" className="mx-auto max-w-[1120px] px-5 py-12 sm:px-8 sm:py-20">
      <SectionHead id="uygulamalar" eyebrow="Uygulamalar" title="Cepte, her gün açılan üç uygulama.">
        Hepsi Android'de; ikisi saatte de çalışıyor. Ekranlar uygulamaların kendisinden.
      </SectionHead>

      <div className="mt-8 max-w-[480px]">
        <Segmented
          aria-label="Uygulama seç"
          size="lg"
          shape="pill"
          block
          className="[&_button]:px-2 [&_button]:text-[14px] sm:[&_button]:px-3 sm:[&_button]:text-[15px]"
          value={current}
          onValueChange={setCurrent}
          options={apps.map((a) => ({
            value: a.name,
            label: (
              <>
                <Logo name={a.icon} className="hidden size-5 rounded-[6px] min-[400px]:block" />
                {a.name}
              </>
            ),
          }))}
        />
      </div>

      <div
        className="app-stage mt-6 grid overflow-hidden rounded-[calc(var(--akts-radius-rounded)*1.6)] md:grid-cols-[1.05fr_1fr]"
        style={{ '--brand': app.accent } as CSSProperties}
      >
        <div key={app.name} className="app-copy flex flex-col justify-center gap-5 p-6 sm:p-10 md:order-1">
          <div className="flex items-center gap-3">
            <Logo name={app.icon} className="size-12 rounded-[13px]" />
            <div>
              <h3 className="text-[26px] font-semibold tracking-[-0.03em]">{app.name}</h3>
              <p className="text-[15px] text-muted-fg">{app.tagline}</p>
            </div>
          </div>
          <p className="max-w-[44ch] text-[17px] leading-relaxed">{app.desc}</p>
          <ul className="flex flex-wrap gap-2" aria-label="Platformlar">
            {app.tags.map((t) => (
              <li key={t}>
                <Badge tone="outline" size="lg" className="bg-bg/50">{t}</Badge>
              </li>
            ))}
          </ul>
          <div>
            <Button asChild shape="pill">
              <a href={app.href} target="_blank" rel="noopener noreferrer">
                {host}
                <ArrowUpRight />
              </a>
            </Button>
          </div>
        </div>

        <div className="relative grid place-items-center px-4 pt-2 pb-8 sm:pt-8 md:order-2 md:py-10">
          <Phone app={app} />
        </div>
      </div>
    </section>
  )
}
