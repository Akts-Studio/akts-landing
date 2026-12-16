import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowUpRight, Compass, Moon, Search, Sparkles, Sun, X } from 'lucide-react'
import { apps, services } from '@/data/site'

interface QuickItem {
  id: string
  title: string
  sub: string
  group: string
  href?: string
  action?: () => void
  external?: boolean
}

export function QuickCommand({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const [query, setQuery] = useState('')
  const [idx, setIdx] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  const toggleTheme = () => {
    const cur = document.documentElement.getAttribute('data-theme')
    const next = cur === 'dark' ? 'light' : 'dark'
    document.documentElement.setAttribute('data-theme', next)
    try {
      localStorage.setItem('theme', next)
    } catch {
      /* ignore */
    }
    onOpenChange(false)
  }

  const items = useMemo<QuickItem[]>(() => {
    const featured: QuickItem[] = [
      { id: 'akts-ui', title: 'Akts Studio UI', sub: '250+ etkileşimli React bileşeni ve tasarım sistemi', group: 'Öne Çıkanlar', href: 'https://ui.akts.tr', external: true },
      { id: 'yorunge', title: 'Yörünge (Orbit)', sub: 'Gökyüzü adaları ve sakin keşif dünyası', group: 'Öne Çıkanlar', href: '/yorunge/', external: false },
    ]
    const appItems: QuickItem[] = apps.map((a) => ({
      id: `app-${a.name}`,
      title: a.name,
      sub: a.tagline,
      group: 'Uygulamalar',
      href: a.href,
      external: a.href.startsWith('http'),
    }))
    const svcItems: QuickItem[] = services.map((s) => ({
      id: `svc-${s.name}`,
      title: s.name,
      sub: s.desc,
      group: 'Siteler ve Servisler',
      href: s.href,
      external: s.href.startsWith('http'),
    }))
    const actions: QuickItem[] = [
      { id: 'theme', title: 'Temayı değiştir (Açık / Koyu)', sub: 'Okyanus teması modunu anında değiştir', group: 'Hızlı Eylemler', action: toggleTheme },
      { id: 'github', title: 'GitHub — eymenaktas', sub: 'Tüm açık kaynak depoları aç', group: 'Hızlı Eylemler', href: 'https://github.com/eymenaktas', external: true },
    ]
    return [...featured, ...appItems, ...svcItems, ...actions]
  }, [])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return items
    return items.filter((i) => `${i.title} ${i.sub} ${i.group}`.toLowerCase().includes(q))
  }, [items, query])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        onOpenChange(!open)
      } else if (e.key === 'Escape' && open) {
        onOpenChange(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onOpenChange])

  useEffect(() => {
    if (open) {
      setQuery('')
      setIdx(0)
      requestAnimationFrame(() => inputRef.current?.focus())
    }
  }, [open])

  useEffect(() => {
    if (idx >= filtered.length) setIdx(0)
  }, [filtered.length, idx])

  if (!open) return null

  const run = (item: QuickItem) => {
    if (item.action) {
      item.action()
    } else if (item.href) {
      if (item.external) window.open(item.href, '_blank', 'noopener,noreferrer')
      else window.location.href = item.href
      onOpenChange(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/45 px-4 pt-[14vh] backdrop-blur-md"
      onClick={() => onOpenChange(false)}
      role="dialog"
      aria-modal="true"
      aria-label="Hızlı arama"
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-white/15 bg-card/90 shadow-2xl backdrop-blur-2xl"
        style={{ boxShadow: '0 30px 90px -20px rgba(2, 132, 199, 0.35), 0 0 0 1px rgba(56, 189, 248, 0.16)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 border-b border-border/70 px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-sky-500" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setIdx(0)
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault()
                setIdx((n) => (filtered.length ? (n + 1) % filtered.length : 0))
              } else if (e.key === 'ArrowUp') {
                e.preventDefault()
                setIdx((n) => (filtered.length ? (n - 1 + filtered.length) % filtered.length : 0))
              } else if (e.key === 'Enter' && filtered[idx]) {
                e.preventDefault()
                run(filtered[idx])
              }
            }}
            placeholder="Proje, uygulama veya eylem ara…"
            className="w-full bg-transparent text-[14.5px] text-foreground outline-none placeholder:text-muted-foreground"
          />
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            aria-label="Kapat"
            className="grid h-7 w-7 place-items-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="py-10 text-center text-sm text-muted-foreground">Eşleşen sonuç yok.</div>
          ) : (
            filtered.map((item, i) => {
              const active = i === idx
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setIdx(i)}
                  onClick={() => run(item)}
                  className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                    active ? 'bg-sky-500/12 text-foreground' : 'text-foreground/85 hover:bg-muted/60'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg border ${active ? 'border-sky-500/40 bg-sky-500/15 text-sky-400' : 'border-border/70 bg-background/70 text-muted-foreground'}`}>
                      {item.id === 'theme' ? (
                        <>
                          <Sun className="hidden h-4 w-4 dark:block" />
                          <Moon className="block h-4 w-4 dark:hidden" />
                        </>
                      ) : item.id === 'akts-ui' ? (
                        <Sparkles className="h-4 w-4" />
                      ) : (
                        <Compass className="h-4 w-4" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <div className="truncate text-[14px] font-medium">{item.title}</div>
                      <div className="truncate text-[12px] text-muted-foreground">{item.sub}</div>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="hidden rounded-md border border-border/60 px-1.5 py-0.5 text-[10px] text-muted-foreground sm:inline">
                      {item.group}
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-muted-foreground" />
                  </div>
                </button>
              )
            })
          )}
        </div>

        <div className="flex items-center justify-between border-t border-border/60 px-4 py-2 text-[11px] text-muted-foreground">
          <span>↑↓ gezin · Enter aç · Esc kapat</span>
          <span className="font-mono text-sky-500">Akts UI · ⌘K</span>
        </div>
      </div>
    </div>
  )
}
