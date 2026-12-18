import { useMemo } from 'react'
import { ArrowUpRight, AtSign, Copy, Moon, ScrollText, Sun } from 'lucide-react'
import { CommandPalette, type CommandGroup } from '@/registry/akts/command/command'
import { apps, featured, people, services } from '@/data/site'
import { asset } from '@/lib/asset'
import { toggleTheme, useTheme } from '@/lib/theme'
import { Logo } from './Logos'
import { AktsUiMark, YorungeMark } from './Marks'

const open = (href: string) => {
  if (/^https?:/.test(href)) window.open(href, '_blank', 'noopener,noreferrer')
  else window.location.href = href
}

/** ⌘K / Ctrl K: sitedeki her iş ve birkaç eylem, akts ui command paleti. */
export function QuickSearch({ open: isOpen, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const theme = useTheme()
  const person = people[0]
  const email = person?.links.find((l) => l.href.startsWith('mailto:'))?.desc ?? 'eymen@akts.tr'

  const groups = useMemo<CommandGroup[]>(
    () => [
      {
        heading: 'Öne çıkanlar',
        items: featured.map((f) => ({
          label: f.name,
          description: f.kicker,
          icon: f.id === 'akts-ui' ? <AktsUiMark className="size-5" /> : <YorungeMark className="size-5" />,
          keywords: [f.href.replace('https://', ''), f.meta],
          onSelect: () => open(f.href),
        })),
      },
      {
        heading: 'Uygulamalar',
        items: apps.map((a) => ({
          label: a.name,
          description: a.tagline,
          icon: <Logo name={a.icon} className="size-5" />,
          keywords: [a.href.replace('https://', ''), ...a.tags],
          onSelect: () => open(a.href),
        })),
      },
      {
        heading: 'Servisler',
        items: services.map((s) => ({
          label: s.name,
          description: s.desc,
          icon: <Logo name={s.icon} className="size-5" />,
          keywords: [s.href.replace('https://', '')],
          onSelect: () => open(s.href),
        })),
      },
      {
        heading: 'Bağlantılar',
        items: (person?.links ?? []).map((l) => ({
          label: l.name,
          description: l.desc,
          icon: l.href.startsWith('mailto:') ? <AtSign /> : <ArrowUpRight />,
          keywords: ['Eymen', 'iletişim'],
          onSelect: () => open(l.href),
        })),
      },
      {
        heading: 'Eylemler',
        items: [
          {
            label: theme === 'dark' ? 'Açık temaya geç' : 'Koyu temaya geç',
            icon: theme === 'dark' ? <Sun /> : <Moon />,
            keywords: ['tema', 'karanlık', 'aydınlık', 'dark', 'light'],
            onSelect: toggleTheme,
          },
          {
            label: 'E-posta adresini kopyala',
            description: email,
            icon: <Copy />,
            keywords: ['mail', 'e-posta', 'iletişim'],
            onSelect: () => void navigator.clipboard?.writeText(email).catch(() => {}),
          },
          {
            label: 'Gizlilik',
            description: 'Ne toplanıyor, ne toplanmıyor',
            icon: <ScrollText />,
            keywords: ['kvkk', 'çerez', 'privacy'],
            onSelect: () => open(asset('/gizlilik.html')),
          },
        ],
      },
    ],
    [theme, person, email],
  )

  return (
    <CommandPalette
      open={isOpen}
      onOpenChange={onOpenChange}
      groups={groups}
      hotkey={['mod', 'k']}
      placeholder="Uygulama, site veya eylem ara…"
      empty="Eşleşen sonuç yok."
      resultsLabel="{n} sonuç"
      label="Hızlı arama"
      tone="elevated"
    />
  )
}
