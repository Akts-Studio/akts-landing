/**
 * Gizlilik sayfası. akts.tr alan adının KANONİK gizlilik metni —
 * eymen.akts.tr buraya bağlanıyor.
 *
 * İçeriğin tamamı src/data/legal.ts'ten geliyor; burada yalnızca
 * biçim var. Metni değiştirmek için bu dosyaya değil legal.ts'e bak.
 */
import { Card } from '@/registry/akts/card/card'
import { Separator } from '@/registry/akts/separator/separator'
import { legal, privacySections, siteNotes } from '@/data/legal'
import { Shell } from '@/components/Shell'

/** 2026-08-27 → "27 Ağustos 2026" */
function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })
}

const slug = (s: string) =>
  s
    .toLocaleLowerCase('tr-TR')
    .replace(/ı/g, 'i').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ş/g, 's').replace(/ö/g, 'o').replace(/ç/g, 'c')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')

export default function Gizlilik() {
  return (
    <Shell>
      <article className="mx-auto max-w-[1120px] px-5 pt-32 pb-16 sm:px-8 sm:pt-40">
        <header className="max-w-[60ch]">
          <p className="eyebrow">Yasal</p>
          <h1 className="mt-3 text-[clamp(2.4rem,7vw,4rem)] font-semibold leading-[1.02] tracking-[-0.045em]">Gizlilik</h1>
          <p className="mt-5 text-[17px] text-muted-fg">
            {legal.controller.scope} için geçerlidir. Son güncelleme{' '}
            <time dateTime={legal.updated}>{formatDate(legal.updated)}</time>.
          </p>
        </header>

        <div className="mt-14 grid gap-12 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-16">
          {/* İçindekiler: geniş ekranda yanda sabit. */}
          <nav aria-label="Bu sayfada" className="hidden lg:block">
            <ul className="sticky top-28 space-y-2 border-l border-hairline pl-4 text-[14px]">
              {privacySections.map((s) => (
                <li key={s.heading}>
                  <a href={`#${slug(s.heading)}`} className="text-muted-fg transition-colors duration-200 hover:text-fg">
                    {s.heading}
                  </a>
                </li>
              ))}
              <li>
                <a href="#site-site" className="text-muted-fg transition-colors duration-200 hover:text-fg">
                  Site site ne saklanıyor
                </a>
              </li>
            </ul>
          </nav>

          <div className="min-w-0 max-w-[68ch] space-y-12">
            {privacySections.map((section, i) => (
              <section key={section.heading} aria-labelledby={slug(section.heading)}>
                {i > 0 && <Separator className="mb-12" />}
                <h2 id={slug(section.heading)} className="text-[22px] font-semibold tracking-[-0.025em]">
                  {section.heading}
                </h2>

                {section.callout && (
                  <Card tone="soft" padding="md" className="mt-5 text-[17px] leading-relaxed">
                    <p>{section.callout}</p>
                  </Card>
                )}

                {section.body?.map((paragraph) => (
                  <p key={paragraph.slice(0, 40)} className="mt-4 text-muted-fg">
                    {paragraph}
                  </p>
                ))}

                {section.bullets && (
                  <ul className="mt-4 space-y-2.5">
                    {section.bullets.map((bullet) => (
                      <li key={bullet.slice(0, 40)} className="flex gap-3 text-muted-fg">
                        <span aria-hidden="true" className="mt-[0.7em] size-1 shrink-0 rounded-full bg-dim" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}

            {/* Site başına ne saklandığı — kodun kendisinden (localStorage
                anahtarları) çıkarıldı, tahminle değil. */}
            <section aria-labelledby="site-site">
              <Separator className="mb-12" />
              <h2 id="site-site" className="text-[22px] font-semibold tracking-[-0.025em]">
                Site site ne saklanıyor
              </h2>
              <div className="mt-6 grid gap-4">
                {siteNotes.map((note) => (
                  <Card key={note.host} padding="md">
                    <div>
                      <h3 className="text-[17px] font-semibold">{note.site}</h3>
                      <p className="text-[14px] text-dim">{note.host}</p>
                    </div>
                    <dl className="space-y-2">
                      {note.items.map((item) => (
                        <div key={item.key} className="flex flex-wrap gap-x-3 gap-y-1">
                          <dt className="font-mono text-[13.5px]">{item.key}</dt>
                          <dd className="text-[14.5px] text-muted-fg">{item.what}</dd>
                        </div>
                      ))}
                    </dl>
                  </Card>
                ))}
              </div>
            </section>
          </div>
        </div>
      </article>
    </Shell>
  )
}
