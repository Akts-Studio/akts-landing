/* akts.tr/durum: Discord botunun dakikada bir yaptığı ölçümler. Veri /api/discord'dan gelir. */
import { useEffect, useState } from 'react'
import { Ok, Sade } from '@/components'
import { asset } from '@/lib/asset'

type Servis = { ad: string; urun: string; adres: string; calisiyor: boolean; bas: number | null; sure: number | null; gunler: { g: string; o: number | null }[] }
type Veri = {
  uye: number | null
  davet: string
  servisler: Servis[]
  olaylar: { ad: string; bas: number; son: number }[]
  sayilar: { commit: number; bugun: number; hafta: number; ay: number; gunler: { g: string; n: number }[]; acilis: number; acilisBugun: number; acilisBas: string | null }
}

const sayi = (n: number) => n.toLocaleString('tr-TR')
const gun = (g: string) => new Date(`${g}T12:00:00+03:00`).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' })
const an = (t: number) => new Date(t).toLocaleString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })
const sure = (ms: number) => { const d = Math.max(1, Math.round(ms / 6e4)); return d < 60 ? `${d} dakika` : `${Math.floor(d / 60)} saat${d % 60 ? ` ${d % 60} dakika` : ''}` }
const oran = (o: number) => `%${o.toLocaleString('tr-TR', { maximumFractionDigits: 2 })}`
const hal = (o: number | null) => (o === null ? 'yok' : o >= 99.5 ? 'iyi' : o >= 95 ? 'orta' : 'kotu')
const ortalama = (s: Servis) => { const l = s.gunler.flatMap((x) => (x.o === null ? [] : [x.o])); return l.length ? l.reduce((a, b) => a + b, 0) / l.length : null }

export default function Durum() {
  const [v, setV] = useState<Veri | null>(null)
  const [hata, setHata] = useState(false)
  useEffect(() => {
    const oku = () => {
      if (document.hidden) return
      fetch('/api/discord').then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json() }).then((x: Veri) => { if (!x.sayilar) throw new Error('eski'); setV(x); setHata(false) }).catch(() => setHata(true))
    }
    oku()
    const s = setInterval(oku, 60_000)
    document.addEventListener('visibilitychange', oku)
    return () => { clearInterval(s); document.removeEventListener('visibilitychange', oku) }
  }, [])
  const dusen = v?.servisler.filter((s) => !s.calisiyor) ?? []
  const tepe = Math.max(1, ...(v?.sayilar.gunler.map((g) => g.n) ?? []))
  return (
    <Sade>
      <h1 aria-live="polite">{hata && !v ? 'Durum şu an okunamıyor' : !v ? 'Durum' : dusen.length ? `${dusen.length} serviste kesinti var` : 'Bütün servisler çalışıyor'}</h1>
      <p className="giris">{hata ? (v ? 'Son ölçüm alınamadı, aşağıdakiler bir önceki değerler.' : 'Ölçümü yapan bota ulaşılamadı. Sayfa dakikada bir yeniden dener.') : 'Her servis dakikada bir ölçülür. Her çubuk bir gün, en sağdaki bugün.'}</p>

      <ul className="servisler" aria-busy={!v && !hata}>
        {v?.servisler.map((s) => {
          const o = ortalama(s)
          return (
            <li key={s.ad} data-dustu={!s.calisiyor || undefined}>
              <a href={s.adres}><img src={asset(`logo/kare/${s.urun}.png`)} width={40} height={40} alt="" /><b>{s.ad}</b></a>
              <span className="gunler" role="img" aria-label={o === null ? 'Henüz ölçüm yok' : `Son 30 günde ${oran(o)} çalıştı`}>
                {s.gunler.map((g) => <i key={g.g} data-hal={hal(g.o)} title={`${gun(g.g)}: ${g.o === null ? 'ölçüm yok' : oran(g.o)}`} />)}
              </span>
              <span className="hal"><b>{s.calisiyor ? (o === null ? 'Ölçülüyor' : oran(o)) : 'Kesinti'}</b><small>{s.calisiyor ? (s.sure === null ? '' : `${sayi(s.sure)} ms`) : s.bas && an(s.bas)}</small></span>
            </li>
          )
        })}
        {!v && !hata && Array.from({ length: 9 }, (_, i) => <li key={i} className="bekle" />)}
      </ul>

      {v && (
        <>
          <section className="bolum" aria-labelledby="gecmis">
            <h2 id="gecmis">Geçmiş kesintiler</h2>
            {v.olaylar.length ? <ul className="olaylar">{v.olaylar.map((o) => <li key={o.ad + o.bas}><b>{o.ad}</b><span>{an(o.bas)}</span><span>{sure(o.son - o.bas)} sürdü</span></li>)}</ul> : <p className="soluk">Ölçüm başladığından beri kesinti olmadı.</p>}
          </section>

          <section className="bolum" aria-labelledby="gelistirme">
            <h2 id="gelistirme">Son bir yılda {sayi(v.sayilar.commit)} katkı</h2>
            <p className="soluk">GitHub’da, gizli depolar dahil. Bugün {sayi(v.sayilar.bugun)}, son 7 günde {sayi(v.sayilar.hafta)}, son 30 günde {sayi(v.sayilar.ay)}.</p>
            <div className="commitler" role="img" aria-label={`Son 30 günde ${v.sayilar.ay} katkı`}>
              {v.sayilar.gunler.map((g) => <i key={g.g} style={{ height: `${Math.max(1.5, (g.n / tepe) * 100)}%` }} title={`${gun(g.g)}: ${g.n} katkı`} />)}
            </div>
            <p className="soluk uclar"><span>{gun(v.sayilar.gunler[0].g)}</span><span>Bugün</span></p>
            {v.sayilar.acilisBas && <p className="soluk">Siteler bugün {sayi(v.sayilar.acilisBugun)} kez açıldı, {gun(v.sayilar.acilisBas)} tarihinden beri toplam {sayi(v.sayilar.acilis)}.</p>}
          </section>

          <section className="bolum cagri">
            <h2>Kesintiyi ilk sen duy</h2>
            <p className="soluk">Discord sunucumuzda bir servis durunca ve düzelince haber gider. Sorunu da orada doğrudan yazabilirsin.</p>
            <a className="dugme" href="/discord">Discord’a katıl <Ok /></a>
          </section>
        </>
      )}
    </Sade>
  )
}
