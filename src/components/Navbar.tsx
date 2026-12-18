import { useEffect, useRef } from 'react'
import { Search } from 'lucide-react'
import { Button } from '@/registry/akts/button/button'
import { Kbd } from '@/registry/akts/kbd/kbd'
import { cn } from '@/registry/akts/lib/cn'
import { asset } from '@/lib/asset'
import { ThemeToggle } from './ThemeToggle'

const links = [
  { id: 'one-cikanlar', label: 'Öne çıkanlar' },
  { id: 'uygulamalar', label: 'Uygulamalar' },
  { id: 'servisler', label: 'Servisler' },
  { id: 'iletisim', label: 'İletişim' },
]

/**
 * Üstte sabit, cam kapsül (akts ui "liquid" yüzeyi). position: fixed —
 * sticky + backdrop-filter hızlı kaydırmada çubuğu düşürüyordu (state.md).
 * Kaydırma durumu React state'i değil, tek bir data özniteliği.
 */
export function Navbar({ onSearch, home = true }: { onSearch: () => void; home?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    let raf = 0
    const read = () => {
      raf = 0
      ref.current?.toggleAttribute('data-scrolled', window.scrollY > 8)
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(read)
    }
    read()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  const base = home ? '' : asset('/')

  return (
    <header className="fixed inset-x-0 top-0 z-40 px-3 pt-3 sm:px-5">
      <div
        ref={ref}
        className={cn(
          'nav-pill akts-liquid mx-auto flex h-14 max-w-[1120px] items-center gap-2 rounded-full border border-transparent pl-2 pr-1.5 sm:pl-3',
        )}
      >
        <a
          href={home ? '#top' : asset('/')}
          className="flex items-center gap-2.5 rounded-full py-1 pl-1 pr-3 text-[15px] font-semibold tracking-[-0.02em]"
        >
          <img src={asset('/brand/akts-studio.svg') + '?v=5'} alt="" width={28} height={28} className="size-7 rounded-[8px]" />
          Akts Studio
        </a>

        <nav aria-label="Bölümler" className="mx-auto hidden md:block">
          <ul className="flex items-center gap-0.5">
            {links.map((l) => (
              <li key={l.id}>
                <a
                  href={`${base}#${l.id}`}
                  className="rounded-full px-3 py-1.5 text-[14px] text-muted-fg transition-colors duration-200 hover:text-fg"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-1 md:ml-0">
          <Button
            tone="ghost"
            shape="pill"
            size="sm"
            onClick={onSearch}
            aria-label="Ara (Ctrl K)"
            aria-keyshortcuts="Control+K Meta+K"
            className="h-9 gap-2 px-2.5 text-muted-fg hover:text-fg sm:px-3"
          >
            <Search />
            <span className="hidden sm:inline">Ara</span>
            <span className="hidden sm:inline-flex" aria-hidden="true">
              <Kbd keys={['mod', 'k']} size="sm" tone="soft" />
            </span>
          </Button>
          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}
