import type { ReactNode } from 'react'

/** Bölüm başlığı: küçük üst satır, h2 ve isteğe bağlı açıklama. */
export function SectionHead({ id, eyebrow, title, children }: { id: string; eyebrow: string; title: ReactNode; children?: ReactNode }) {
  return (
    <div className="max-w-[60ch]">
      <p className="eyebrow">{eyebrow}</p>
      <h2 id={id} className="mt-3 text-[clamp(1.9rem,5vw,2.9rem)] font-semibold tracking-[-0.035em]">
        {title}
      </h2>
      {children && <p className="mt-4 text-muted-fg">{children}</p>}
    </div>
  )
}
