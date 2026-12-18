import type { CSSProperties } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { BentoCard, BentoGrid } from '@/registry/akts/bento-grid/bento-grid'
import { Button } from '@/registry/akts/button/button'
import { featured } from '@/data/site'
import { AktsUiMark, YorungeArt, YorungeMark } from '@/components/Marks'
import { SectionHead } from '@/components/SectionHead'

const ui = featured.find((f) => f.id === 'akts-ui')!
const yr = featured.find((f) => f.id === 'yorunge')!

/** Kütüphanenin kendisi hakkında gerçek bilgiler; oynanacak bir örnek değil. */
const uiFacts = [
  { value: '250+', label: 'bileşen' },
  { value: '120 fps', label: 'yay fiziği' },
  { value: '5', label: 'platform' },
]

/** Akts UI kartının görseli: ürünün işareti ve temel bilgileri. */
function UiPanel() {
  return (
    <div className="ui-panel grid gap-6 overflow-hidden rounded-[var(--akts-radius-rounded)] border border-hairline p-5 sm:p-6">
      <div className="flex items-center gap-4">
        <AktsUiMark className="size-14 shrink-0 sm:size-16" />
        <div className="min-w-0">
          <p className="text-[13px] text-dim">ui.akts.tr</p>
          <p className="text-[19px] font-semibold tracking-[-0.02em] sm:text-[21px]">Tek kaynaktan bütün arayüz</p>
        </div>
      </div>
      <dl className="grid grid-cols-[1fr_1.3fr_0.9fr] border-t border-hairline pt-5">
        {uiFacts.map((f) => (
          <div key={f.label} className="min-w-0 border-l border-hairline pl-3 first:border-l-0 first:pl-0 sm:pl-4">
            <dt className="sr-only">{f.label}</dt>
            <dd className="whitespace-nowrap text-[22px] font-semibold tracking-[-0.03em] tabular-nums sm:text-[30px]">{f.value}</dd>
            <dd className="text-[13px] text-dim">{f.label}</dd>
          </div>
        ))}
      </dl>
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
          visual={<UiPanel />}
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
