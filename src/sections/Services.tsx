import type { CSSProperties } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { Badge } from '@/registry/akts/badge/badge'
import { Card } from '@/registry/akts/card/card'
import { services } from '@/data/site'
import { Logo } from '@/components/Logos'
import { SectionHead } from '@/components/SectionHead'

/** Yayındaki servisler: her kart bütünüyle bir bağlantı. */
export function Services() {
  return (
    <section aria-labelledby="servisler" className="mx-auto max-w-[1120px] px-5 py-12 sm:px-8 sm:py-20">
      <SectionHead id="servisler" eyebrow="Servisler" title="Arka planda çalışan, her gün kullanılan araçlar.">
        Kendi sunucusunda, kendi alan adında çalışıyor.
      </SectionHead>

      <ul className="mt-10 grid gap-4 md:grid-cols-3">
        {services.map((s) => {
          const host = s.href.replace(/^https?:\/\//, '')
          const [what, note] = s.desc.split(' · ')
          return (
            <li key={s.name}>
              <a href={s.href} target="_blank" rel="noopener noreferrer" className="link-card block h-full">
                <Card
                  effect="edge"
                  padding="md"
                  className="h-full gap-5 sm:p-7"
                  style={{ '--brand': s.accent } as CSSProperties}
                >
                  <div className="flex items-start justify-between gap-3">
                    <Logo name={s.icon} className="size-12 rounded-[13px]" />
                    <Badge tone="soft" dot size="sm" className="text-success">
                      <span className="text-fg">Canlı</span>
                    </Badge>
                  </div>
                  <div>
                    <h3 className="text-[21px] font-semibold tracking-[-0.025em]">{s.name}</h3>
                    <p className="mt-1.5 text-[15px] leading-relaxed text-muted-fg">{what}</p>
                    {note && <p className="mt-1 text-[14px] text-dim">{note}</p>}
                  </div>
                  <div className="mt-auto flex items-center justify-between border-t border-hairline pt-4 text-[14px]">
                    <span className="font-medium">{host}</span>
                    <ArrowUpRight className="go size-4 text-dim" aria-hidden="true" />
                  </div>
                </Card>
              </a>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
