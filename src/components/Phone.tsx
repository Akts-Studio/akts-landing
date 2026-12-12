import type { CSSProperties } from 'react'
import type { App } from '@/data/site'

/** Telefon çerçevesi: metal kenar, siyah çerçeve, kamera deliği. AppShowcase'teki çerçevenin aynısı. */
export function Phone({ app, className, style, eager }: { app: App; className?: string; style?: CSSProperties; eager?: boolean }) {
  return (
    <div
      className={
        'rounded-[28px] bg-[linear-gradient(90deg,#8d9591,#eef2ef_6%,#b9c1bd_12%,#6f7773_50%,#b9c1bd_88%,#eef2ef_94%,#8d9591)] p-[3px] shadow-[0_30px_60px_-18px_rgba(0,0,0,.65)] ' +
        (className ?? '')
      }
      style={style}
    >
      <div className="relative rounded-[25px] bg-[#050807] p-[5px]">
        <img
          src={app.shot}
          alt={`${app.name} ekranı`}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          className="block w-full rounded-[20px]"
        />
        <span className="absolute left-1/2 top-[12px] h-[7px] w-[7px] -translate-x-1/2 rounded-full bg-black ring-2 ring-[#0d1110]" />
      </div>
    </div>
  )
}
