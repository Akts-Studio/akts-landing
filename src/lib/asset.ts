/**
 * public/ altındaki bir dosyanın adresi. Vite'ın `base` ayarına uyar:
 * canlıda base '/' (adres değişmez), önizlemede './' (alt dizinden de açılır).
 */
export function asset(path: string): string {
  return import.meta.env.BASE_URL + path.replace(/^\//, '')
}
