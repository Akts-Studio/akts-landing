import { useState, type CSSProperties } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { BentoCard, BentoGrid } from '@/registry/akts/bento-grid/bento-grid'
import { Badge } from '@/registry/akts/badge/badge'
import { Button, type Effect } from '@/registry/akts/button/button'
import { CopyButton } from '@/registry/akts/copy-button/copy-button'
import { Segmented } from '@/registry/akts/segmented/segmented'
import { featured } from '@/data/site'
import { AktsUiMark, YorungeArt, YorungeMark } from '@/components/Marks'
import { SectionHead } from '@/components/SectionHead'

const ui = featured.find((f) => f.id === 'akts-ui')!
const yr = featured.find((f) => f.id === 'yorunge')!
const install = 'npx shadcn add https://ui.akts.tr/r/button.json'

const fx = [
  { value: 'shine', label: 'Parıltı' },
  { value: 'fill', label: 'Dolgu' },
  { value: 'arrow', label: 'Ok' },
  { value: 'lift', label: '3B tuş' },
] as const
type Fx = (typeof fx)[number]['value']

/** Akts UI kartının görseli: kütüphanenin kendi bileşenleri, canlı. */
function UiPreview() {
  const [effect, setEffect] = useState<Fx>('shine')
  return (
    <div className="ui-preview grid gap-4 rounded-[var(--akts-radius-rounded)] border border-hairline bg-bg/70 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented options={fx} value={effect} onValueChange={setEffect} size="sm" aria-label="Düğme efekti" />
        <Badge tone="soft" dot className="text-success">
          <span className="text-fg">Canlı</span>
        </Badge>
      </div>
      <div className="grid place-items-center py-5 sm:py-7">
        <Button asChild={false} effect={effect as Effect} shape="pill" size="lg" onClick={() => window.open(ui.href, '_blank', 'noopener,noreferrer')}>
          Bileşenleri gör
        </Button>
      </div>
      <div className="flex min-w-0 items-center gap-2 rounded-[calc(var(--akts-radius-rounded)*0.7)] border border-hairline bg-card py-1 pr-1 pl-3">
        <code className="min-w-0 flex-1 truncate font-mono text-[12.5px] text-muted-fg">{install}</code>
        <CopyButton value={install} size="sm" tone="ghost" label="Komutu kopyala" copiedLabel="Kopyalandı" />
      </div>
    </div>
  )
}

const external = { target: '_blank', rel: 'noopener noreferrer' } as const

/** Öne çıkan iki iş, bento düzeninde. */
export function Featured() {
  return (
    <section aria-labelledby="one-cikanlar" className="featured mx-auto max-w-[1120px] px-5 py-12 sm:px-8 sm:py-20">
      <SectionHead id="one-cikanlar" eyebrow="Öne çıkanlar" title="Bu yıl en çok emek verilen iki iş." />

      <BentoGrid
        columns={3}
        hover="none"
        spotlight={false}
        className="mt-10"
      >
        <BentoCard
          colSpan={2}
          visual={<UiPreview />}
          title={
            <span className="flex items-center gap-3">
              <AktsUiMark className="size-9 shrink-0" />
              <span>
                <span className="block text-[12.5px] font-medium tracking-normal text-dim">{ui.kicker}</span>
                {ui.name}
              </span>
            </span>
          }
          description={
            <>
              {ui.desc}
              <span className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
                <Button asChild size="sm" shape="pill">
                  <a href={ui.href} {...external}>
                    {ui.cta}
                    <ArrowUpRight />
                  </a>
                </Button>
                <span className="text-[13px] text-dim">{ui.meta}</span>
              </span>
            </>
          }
        />

        <BentoCard
          className="yr-card"
          style={{ '--brand': 'var(--c-yorunge)' } as CSSProperties}
          visual={
            <div className="relative grid place-items-center overflow-hidden rounded-[var(--akts-radius-rounded)] border border-[color-mix(in_oklab,var(--brand)_30%,var(--akts-hairline))] bg-[linear-gradient(180deg,color-mix(in_oklab,var(--brand)_30%,var(--akts-card)),color-mix(in_oklab,var(--brand)_8%,var(--akts-card)))] px-4 pt-6 pb-2">
              <YorungeArt className="w-full max-w-[240px]" />
            </div>
          }
          title={
            <span className="flex items-center gap-3">
              <YorungeMark className="size-9 shrink-0" />
              <span>
                <span className="block text-[12.5px] font-medium tracking-normal text-dim">{yr.kicker}</span>
                {yr.name}
              </span>
            </span>
          }
          description={
            <>
              {yr.desc}
              <span className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
                <Button asChild size="sm" shape="pill" tone="outline">
                  <a href={yr.href} {...external}>
                    {yr.cta}
                    <ArrowUpRight />
                  </a>
                </Button>
                <span className="text-[13px] text-dim">{yr.meta}</span>
              </span>
            </>
          }
        />
      </BentoGrid>
    </section>
  )
}
