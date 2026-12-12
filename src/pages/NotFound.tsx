/**
 * 404: Piko (PaketSoft'un maskotu) sayfayı bulamadı. WebGL varsa
 * /piko/piko3d.js ile 3D model düşünür ve fareyi izler; yoksa aynı
 * çizimin SVG'si kalır. Sağ altta Piko'ya soru kutusu notfound.tsx'te.
 */
import { useEffect, useRef, useState } from 'react'
import { HomeIcon, MailIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PageShell } from '@/components/PageShell'
import './notfound.css'

type Piko3d = {
  bak: (x: number, y: number) => void
  ruh: (m: string) => void
  numara: (n: string) => void
}

function Sahne() {
  const sahne = useRef<HTMLDivElement>(null)
  const tuval = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    let gl = false
    try {
      const c = document.createElement('canvas')
      gl = !!(c.getContext('webgl2') || c.getContext('webgl'))
    } catch {
      gl = false
    }
    if (!gl) return
    const az = matchMedia('(prefers-reduced-motion: reduce)').matches
    let iptal = false
    let zaman: ReturnType<typeof setInterval> | undefined
    let izle: ((e: PointerEvent) => void) | undefined
    const adres = '/piko/piko3d.js'
    import(/* @vite-ignore */ adres)
      .then((m: { piko3d: (c: HTMLCanvasElement) => Piko3d | null }) => {
        if (iptal || !tuval.current || !sahne.current) return
        const p = m.piko3d(tuval.current)
        if (!p) return
        sahne.current.classList.add('gl')
        p.ruh('think')
        if (az) return
        izle = (e) => {
          const r = sahne.current?.getBoundingClientRect()
          if (r) p.bak((e.clientX - r.left - r.width / 2) / 400, (e.clientY - r.top - r.height / 2) / 400)
        }
        addEventListener('pointermove', izle, { passive: true })
        zaman = setInterval(() => p.numara(Math.random() < 0.5 ? 'sasir' : 'salla'), 5200)
      })
      .catch(() => {})
    return () => {
      iptal = true
      if (zaman) clearInterval(zaman)
      if (izle) removeEventListener('pointermove', izle)
    }
  }, [])
  return (
    <div ref={sahne} className="nf-sahne" aria-hidden="true">
      <span className="nf-golge" />
      <svg viewBox="0 0 48 48">
        <line x1="24" y1="4.5" x2="24" y2="11" stroke="#f27625" strokeWidth="2.5" strokeLinecap="round" />
        <circle className="nf-ampul" cx="24" cy="4.5" r="3" fill="#ffb27a" />
        <rect x="6" y="11" width="36" height="31" rx="15.5" fill="#f27625" />
        <rect x="11" y="17" width="26" height="17" rx="8.5" fill="#1d1712" />
        <ellipse className="nf-goz" cx="18.5" cy="25" rx="2.5" ry="3.3" fill="#ffb27a" />
        <ellipse className="nf-goz" cx="29.5" cy="25" rx="2.5" ry="3.3" fill="#ffb27a" />
        <circle cx="24.2" cy="31.2" r="1.6" fill="#ffb27a" />
      </svg>
      <canvas ref={tuval} />
      <span className="nf-soru">?</span>
    </div>
  )
}

export default function NotFound() {
  const [yol, setYol] = useState('')
  useEffect(() => {
    let y = location.pathname + location.search
    try {
      y = decodeURIComponent(y)
    } catch {
      /* olduğu gibi kalsın */
    }
    if (y && y !== '/' && !/\/404(\.html)?$/.test(location.pathname)) setYol(y.length > 120 ? y.slice(0, 117) + '…' : y)
  }, [])

  return (
    <PageShell>
      <div className="grid min-h-[62vh] w-full items-center gap-8 py-6 md:grid-cols-2 md:gap-14">
        <div className="mx-auto w-full max-w-[280px] md:max-w-[420px]">
          <Sahne />
        </div>
        <div className="min-w-0">
          <p className="font-mono text-[13px] font-semibold tracking-[0.04em] text-muted-foreground">HATA 404</p>
          <h1 className="mt-3 text-balance text-[clamp(2.1rem,5vw,3.4rem)] font-bold leading-[1.05] tracking-[-0.035em]">
            Piko bu sayfayı bulamadı.
          </h1>
          <p className="mt-4 max-w-[42ch] text-pretty text-muted-foreground">
            Aradığınız sayfa taşınmış ya da hiç var olmamış olabilir. Ana sayfadan devam edebilir ya da sağ alttan
            Piko&rsquo;ya sorabilirsiniz.
          </p>
          {yol && (
            <p className="mt-4 flex min-w-0 flex-wrap items-baseline gap-x-2 text-sm">
              <span className="text-muted-foreground">İstenen adres</span>
              <b className="min-w-0 font-mono font-medium [overflow-wrap:anywhere]">{yol}</b>
            </p>
          )}
          <div className="mt-7 flex flex-wrap gap-2">
            <Button asChild>
              <a href="/">
                <HomeIcon aria-hidden="true" />
                Ana sayfa
              </a>
            </Button>
            <Button asChild variant="outline">
              <a href="https://mail.akts.tr" target="_blank" rel="noreferrer noopener">
                <MailIcon aria-hidden="true" />
                Aktaş Mail
              </a>
            </Button>
          </div>
        </div>
      </div>
    </PageShell>
  )
}
