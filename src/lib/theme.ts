import { useEffect, useSyncExternalStore } from 'react'

export type Theme = 'light' | 'dark'
const KEY = 'akts-theme'

const stored = (): Theme | null => {
  try {
    const t = localStorage.getItem(KEY)
    return t === 'dark' || t === 'light' ? t : null
  } catch {
    return null
  }
}

/**
 * Temayı <html class="dark"> olarak uygular. Geçiş ANINDA: tek karelik
 * `akts-swap` sınıfı bütün geçişleri kapatıyor (akts.css); View
 * Transition ya da yuvarlak açılma yok.
 */
function apply(t: Theme) {
  const d = document.documentElement
  d.classList.add('akts-swap')
  d.classList.toggle('dark', t === 'dark')
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', t === 'dark' ? '#0a0a0a' : '#fbfbfd')
  requestAnimationFrame(() => requestAnimationFrame(() => d.classList.remove('akts-swap')))
}

export function toggleTheme() {
  const next: Theme = document.documentElement.classList.contains('dark') ? 'light' : 'dark'
  try {
    localStorage.setItem(KEY, next)
  } catch {
    /* gizli sekme: seçim yalnız bu oturumda geçerli */
  }
  apply(next)
}

// Tek doğru kaynak <html>'in sınıfı; her bileşen ona abone.
const subscribe = (cb: () => void) => {
  const mo = new MutationObserver(cb)
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
  return () => mo.disconnect()
}
const snapshot = (): Theme => (document.documentElement.classList.contains('dark') ? 'dark' : 'light')

/** Geçerli tema. Kullanıcı seçmediyse sistem temasını izler. */
export function useTheme(): Theme {
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => {
      if (!stored()) apply(mq.matches ? 'dark' : 'light')
    }
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])
  return useSyncExternalStore(subscribe, snapshot, () => 'light')
}
