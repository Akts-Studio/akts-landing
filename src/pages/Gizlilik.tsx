/* akts.tr alan adının KANONİK gizlilik metni; eymen.akts.tr buraya bağlanıyor.
   İçerik src/data/legal.ts'te, burada yalnız biçim var. */
import { Sade } from '@/components'
import { legal, privacySections, siteNotes } from '@/data/legal'

const tarih = (iso: string) => new Date(iso).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })
const slug = (s: string) =>
  s.toLocaleLowerCase('tr-TR')
    .replace(/ı/g, 'i').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ş/g, 's').replace(/ö/g, 'o').replace(/ç/g, 'c')
    .replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')

export default function Gizlilik() {
  return (
    <Sade>
      <h1>Gizlilik</h1>
      <p className="giris">{legal.controller.scope} için geçerlidir. Son güncelleme <time dateTime={legal.updated}>{tarih(legal.updated)}</time>.</p>
      <div className="metin">
        <nav aria-label="Bu sayfada">
          <ul>
            {privacySections.map((s) => <li key={s.heading}><a href={`#${slug(s.heading)}`}>{s.heading}</a></li>)}
            <li><a href="#site-site">Site site ne saklanıyor</a></li>
          </ul>
        </nav>
        <article>
          {privacySections.map((s) => (
            <section key={s.heading} aria-labelledby={slug(s.heading)}>
              <h2 id={slug(s.heading)}>{s.heading}</h2>
              {s.callout && <p className="vurgu">{s.callout}</p>}
              {s.body?.map((p) => <p key={p.slice(0, 40)}>{p}</p>)}
              {s.bullets && <ul>{s.bullets.map((b) => <li key={b.slice(0, 40)}>{b}</li>)}</ul>}
            </section>
          ))}
          <section aria-labelledby="site-site">
            <h2 id="site-site">Site site ne saklanıyor</h2>
            {siteNotes.map((n) => (
              <div key={n.host}>
                <h3>{n.site}</h3>
                <ul>{n.items.map((i) => <li key={i.key}>{i.key === '—' ? i.what : <><code>{i.key}</code>: {i.what}</>}</li>)}</ul>
              </div>
            ))}
          </section>
        </article>
      </div>
    </Sade>
  )
}
