import type { CSSProperties, ReactNode } from 'react'
import { useReveal, useScrollProgress } from '@/lib/scroll'
import { cn } from '@/lib/utils'

/** Ekrana girince bir kez yükselerek belirir (deal-in eğrisi). */
export function Reveal({ children, className, delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const ref = useReveal<HTMLDivElement>()
  return (
    <div ref={ref} className={cn('reveal', className)} style={{ '--d': `${delay}s` } as CSSProperties}>
      {children}
    </div>
  )
}

/** Bölüm başlığı: büyük başlık, sayı ve kaydırdıkça çizilen ince çizgi. */
export function SectionHead({ id, title, count }: { id?: string; title: string; count: number }) {
  const ref = useScrollProgress<HTMLDivElement>('pass')
  return (
    <div ref={ref} id={id} className="mb-7 flex scroll-mt-24 items-end gap-4">
      <h2 className="text-[clamp(1.75rem,4.2vw,2.6rem)] font-semibold leading-none tracking-[-0.04em]">{title}</h2>
      <span className="pb-1 text-sm tabular-nums text-dim">{String(count).padStart(2, '0')}</span>
      <span className="relative mb-2 h-px flex-1 overflow-hidden" style={{ background: 'hsl(var(--hairline))' }}>
        <span className="sec-line absolute inset-0 origin-left" style={{ background: 'hsl(var(--foreground) / 0.45)' }} />
      </span>
    </div>
  )
}
