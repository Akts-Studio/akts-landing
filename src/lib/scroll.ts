import { useEffect, useRef, type RefObject } from 'react'

/* ═══════════════════════════════════════════════════════════════
   Kaydırma motoru. Tek bir pasif scroll dinleyicisi, karede en fazla
   bir ölçüm. Her öğe için 0..1 arası bir ilerleme hesaplanır ve
   `--p` olarak yazılır; görünüm CSS'te transform/opacity ile kurulur.
   React state'e dokunmaz (kaydırırken yeniden çizim yok).

   Kipler:
     pin   — uzun bir bölüm, içinde sticky sahne: üst kenar ekranın
             üstüne değince 0, alt kenar ekranın altına değince 1
     pass  — öğe alttan girerken 0, üstten çıkarken 1
     leave — öğe yerindeyken 0, tamamen yukarı çıkınca 1

   prefers-reduced-motion açıkken motor çalışmaz; CSS'teki varsayılan
   (--p: 0 ya da durağan düzen) geçerli kalır.
   ═══════════════════════════════════════════════════════════════ */

export type ScrollMode = 'pin' | 'pass' | 'leave'
type Entry = { el: HTMLElement; mode: ScrollMode; on?: (p: number) => void; last: number }

const entries = new Set<Entry>()
let raf = 0
let bound = false

const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)

function measure() {
  raf = 0
  const vh = window.innerHeight
  for (const e of entries) {
    const r = e.el.getBoundingClientRect()
    let p: number
    if (e.mode === 'pin') p = clamp(-r.top / Math.max(1, r.height - vh))
    else if (e.mode === 'pass') p = clamp((vh - r.top) / (vh + r.height))
    else p = clamp(-r.top / Math.max(1, r.height))
    if (Math.abs(p - e.last) < 0.0005) continue
    e.last = p
    e.el.style.setProperty('--p', p.toFixed(4))
    e.on?.(p)
  }
}

const schedule = () => {
  if (!raf) raf = requestAnimationFrame(measure)
}

function bind() {
  if (bound) return
  bound = true
  window.addEventListener('scroll', schedule, { passive: true })
  window.addEventListener('resize', schedule, { passive: true })
}

export const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Öğeye `--p` yazar; `on` her değişimde ilerlemeyle çağrılır (ref'e doğrudan yazmak için). */
export function useScrollProgress<T extends HTMLElement>(
  mode: ScrollMode,
  on?: (p: number) => void,
): RefObject<T | null> {
  const ref = useRef<T>(null)
  const cb = useRef(on)
  cb.current = on

  useEffect(() => {
    const el = ref.current
    if (!el || reducedMotion()) return
    const entry: Entry = { el, mode, on: (p) => cb.current?.(p), last: -1 }
    entries.add(entry)
    bind()
    schedule()
    return () => {
      entries.delete(entry)
    }
  }, [mode])

  return ref
}

/** Ekrana girince bir kez `.is-in` ekler. Kaydırmaya bağlı değil, yalnız giriş. */
export function useReveal<T extends HTMLElement>(): RefObject<T | null> {
  const ref = useRef<T>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (reducedMotion() || !('IntersectionObserver' in window)) {
      el.classList.add('is-in')
      return
    }
    const io = new IntersectionObserver(
      (list) => {
        for (const it of list) {
          if (it.isIntersecting) {
            it.target.classList.add('is-in')
            io.unobserve(it.target)
          }
        }
      },
      { rootMargin: '0px 0px -12% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return ref
}
