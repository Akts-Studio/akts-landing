const ANAHTAR = 'akts-tema'
export const koyuMu = () => document.documentElement.dataset.tema === 'koyu'
export function temaKoy(koyu: boolean) {
  document.documentElement.dataset.tema = koyu ? 'koyu' : 'acik'
  try { localStorage.setItem(ANAHTAR, koyu ? 'koyu' : 'acik') } catch { /* gizli pencere */ }
}
