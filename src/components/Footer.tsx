/**
 * Alt bilgi. İçerik site.ts'ten; yeni servis eklenince kendiliğinden
 * güncellenir. BİLEREK giriş animasyonu yok: Gizlilik bağlantısının
 * görünmesi kaydırmaya, sekmenin önde olmasına ya da bir animasyonun
 * çalışmasına bağlı olamaz (eski footer'daki ölçümler, state.md).
 */
import { Kbd } from '@/registry/akts/kbd/kbd'
import { Separator } from '@/registry/akts/separator/separator'
import { apps, featured, people, services } from '@/data/site'
import { asset } from '@/lib/asset'

type FooterLink = { title: string; href: string; external?: boolean }

const columns: { label: string; links: FooterLink[] }[] = [
  {
    label: 'Projeler',
    links: [...featured, ...apps, ...services].map((s) => ({ title: s.name, href: s.href, external: true })),
  },
  {
    label: 'Bağlantılar',
    links: (people[0]?.links ?? []).map((l) => ({ title: l.name, href: l.href, external: !l.href.startsWith('mailto:') })),
  },
  {
    label: 'Yasal',
    // Uzantılı adres bilerek: sunucudaki try_files kuralı `/gizlilik`'i
    // bulamayınca SESSİZCE ana sayfayı döndürür; `.html` her yerde doğru.
    links: [{ title: 'Gizlilik', href: asset('/gizlilik.html') }],
  },
]

export function Footer({ onSearch }: { onSearch?: () => void }) {
  return (
    <footer className="mx-auto max-w-[1120px] px-5 pt-8 pb-10 sm:px-8">
      <Separator variant="fade" />
      <div className="grid grid-cols-2 gap-x-6 gap-y-10 pt-12 lg:grid-cols-[1.4fr_1fr_1fr_0.7fr]">
        <div className="col-span-2 space-y-3 lg:col-span-1">
          <a href={asset('/')} className="inline-flex items-center gap-2.5 text-[16px] font-semibold tracking-[-0.02em]">
            <img src={asset('/brand/akts-studio.svg') + '?v=5'} alt="" width={24} height={24} className="size-6 rounded-[7px]" />
            Akts Studio
          </a>
          <p className="max-w-[32ch] text-[14px] leading-relaxed text-dim">
            Bu alan adı altındaki siteler ve servisler. Analitik yok, izleme yok.
          </p>
          {onSearch && (
            <button
              type="button"
              onClick={onSearch}
              className="inline-flex items-center gap-2 rounded-full text-[13px] text-dim transition-colors duration-200 hover:text-fg"
            >
              <Kbd keys={['mod', 'k']} size="sm" tone="soft" aria-hidden="true" />
              ile her şeyi ara
            </button>
          )}
        </div>

        {columns.map((c) => (
          <div key={c.label}>
            <h2 className="eyebrow">{c.label}</h2>
            <ul className="mt-4 space-y-2.5 text-[14px]">
              {c.links.map((l) => (
                <li key={l.title}>
                  <a
                    href={l.href}
                    {...(l.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    className="text-muted-fg transition-colors duration-200 hover:text-fg"
                  >
                    {l.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <p className="mt-12 text-[13px] text-dim">© {new Date().getFullYear()} Akts Studio · Eymen Aktaş</p>
    </footer>
  )
}
