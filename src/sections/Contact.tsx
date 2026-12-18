import { ArrowUpRight } from 'lucide-react'
import { Avatar } from '@/registry/akts/avatar/avatar'
import { Badge } from '@/registry/akts/badge/badge'
import { Card } from '@/registry/akts/card/card'
import { CopyButton } from '@/registry/akts/copy-button/copy-button'
import { Separator } from '@/registry/akts/separator/separator'
import { Tooltip } from '@/registry/akts/tooltip/tooltip'
import { people } from '@/data/site'
import { asset } from '@/lib/asset'
import { Logo } from '@/components/Logos'
import { SectionHead } from '@/components/SectionHead'

/** Stüdyonun arkasındaki kişi ve ona ulaşma yolları. */
export function Contact() {
  const person = people[0]
  if (!person) return null
  const mail = person.links.find((l) => l.href.startsWith('mailto:'))
  const others = person.links.filter((l) => l !== mail)

  return (
    <section aria-labelledby="iletisim" className="mx-auto max-w-[1120px] px-5 py-12 sm:px-8 sm:py-20">
      <SectionHead id="iletisim" eyebrow="İletişim" title="Arkasında tek bir kişi var." />

      <Card padding="none" className="mt-10 overflow-hidden md:grid md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <div className="flex flex-col gap-5 p-6 sm:p-8">
          <div className="flex items-center gap-4">
            <Avatar
              src={person.avatar ? asset(person.avatar) : undefined}
              alt={person.name}
              fallback={person.initials}
              shape="rounded"
              className="size-20 text-xl"
              ring="hairline"
            />
            <div>
              <h3 className="text-[24px] font-semibold tracking-[-0.03em]">{person.name}</h3>
              {person.aka && (
                <Badge tone="outline" size="sm" className="mt-1.5">
                  aka {person.aka}
                </Badge>
              )}
            </div>
          </div>
          <p className="text-[16px] text-muted-fg">{person.role}</p>

          {mail && (
            <div className="mt-auto">
              <p className="eyebrow">E-posta</p>
              <div className="mt-2 flex items-center gap-2">
                <a href={mail.href} className="text-[19px] font-medium tracking-[-0.02em] underline decoration-hairline-hi underline-offset-4 hover:decoration-fg">
                  {mail.desc}
                </a>
                <Tooltip content="Adresi kopyala">
                  <CopyButton value={mail.desc} size="sm" tone="ghost" shape="pill" label="E-posta adresini kopyala" copiedLabel="Kopyalandı" />
                </Tooltip>
              </div>
            </div>
          )}
        </div>

        <div className="border-t border-hairline md:border-t-0 md:border-l">
          <ul>
            {others.map((l, i) => (
              <li key={l.href}>
                {i > 0 && <Separator />}
                <a
                  href={l.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-card flex items-center gap-4 px-6 py-5 transition-colors duration-200 hover:bg-muted sm:px-8"
                  style={{ color: 'inherit' }}
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-[11px] border border-hairline bg-bg" style={{ color: l.accent }}>
                    <Logo name={l.icon} className="size-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[16px] font-medium">{l.name}</span>
                    <span className="block truncate text-[14px] text-dim">{l.desc}</span>
                  </span>
                  <ArrowUpRight className="go size-4 text-dim" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </Card>
    </section>
  )
}
