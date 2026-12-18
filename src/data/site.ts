/* ═══════════════════════════════════════════════════════════════
   Sayfanın tüm içeriği burada. Yeni kişi/servis eklemek için
   HTML kopyalamak yok — aşağıdaki dizilere bir nesne ekle.
   `icon` değeri src/components/Logos.tsx içindeki tanımın adı.
   ═══════════════════════════════════════════════════════════════ */

export type LogoName = 'mail' | 'oyun' | 'n8n' | 'kod' | 'zarf' | 'github' | 'ezan' | 'study' | 'blankreel' | 'fit'

export type Link = {
  name: string
  desc: string
  href: string
  icon: LogoName
  /** satırın accent rengi — index.css'teki servis renklerinden biri */
  accent: string
  /** öne çıkan satır: etrafında yumuşak hâle ve nabız atar */
  featured?: boolean
  /** önizlemesiz, tam genişlikte ince satır */
  span?: boolean
  /** sahnedeki servis kartının zemini ve yazı rengi */
  card?: { bg: string; fg: string }
}

export type Person = {
  name: string
  role: string
  /** yoksa baş harfler gösterilir */
  avatar?: string
  initials: string
  /** adın hemen altında: oyun içi takma ad */
  aka?: string
  links: Link[]
}

export type App = {
  name: string
  tagline: string
  desc: string
  href: string
  icon: LogoName
  /** ekran görüntüsü, public/shots altında */
  shot: string
  /** vitrin panelinin zemini: uygulamanın kendi rengi */
  tint: string
  tags: string[]
  /** kartın rim/ark rengi: uygulamanın kendi rengi (index.css --c-*) */
  accent: string
  /** sahne bölümünün tam ekran zemini ve yazı rengi */
  stage: { bg: string; fg: string; line?: string; glow: string }
  /** ekran görüntüsünde durum çubuğu yoksa: çubuğun zemini ve yazı rengi */
  durum?: [string, string]
}

export const apps: App[] = [
  {
    name: 'MehtApp',
    tagline: 'Ezan vakti ve namaz takibi',
    desc: 'Diyanet takvimiyle aynı vakitler, kilit ekranında ezan uyarısı, seri ve kaza takibi.',
    href: 'https://ezan.akts.tr',
    icon: 'ezan',
    shot: '/shots/mehtapp.jpg?v=2',
    tint: 'radial-gradient(120% 90% at 50% 0%, #15523f, #0b3b2e 55%, #062419)',
    tags: ['Android', 'Galaxy Watch', 'Widget'],
    accent: 'var(--c-ezan)',
    stage: { bg: '#0b3b2e', fg: '#eaf6f0', glow: '#1f9a6e' },
  },
  {
    name: 'StudyTrack',
    tagline: 'Ders çalışma takibi',
    desc: 'Pomodoro zamanlayıcı, günlük hedef, seri ve rozetler; haftalık ve ders bazlı analiz.',
    href: 'https://studytrack.tr',
    icon: 'study',
    shot: '/shots/studytrack.jpg',
    durum: ['#cce0d4', '#16241b'],
    tint: 'radial-gradient(120% 90% at 50% 0%, #e3efe7, #cde0d4 60%, #a9ccb7)',
    tags: ['Android', 'Wear OS', 'Web'],
    accent: 'var(--c-study)',
    stage: { bg: '#cde0d4', fg: '#0d2418', line: 'rgba(13,36,24,.24)', glow: '#4cb572' },
  },
  {
    name: 'Aktaş Fit',
    tagline: 'Yağ insin, kas kalsın',
    desc: 'Fotoğraftan kalori, saatinden ölçülen yakım ve her gün yeniden dengelenen hedef.',
    href: 'https://fit.akts.tr',
    icon: 'fit',
    shot: '/shots/aktasfit.jpg?v=2',
    durum: ['#0b0b0b', '#f5f5f7'],
    tint: 'radial-gradient(120% 90% at 50% 0%, #4a1414, #2a0b0b 55%, #120505)',
    tags: ['Android', 'Yapay zekâ', 'Widget'],
    accent: 'var(--c-fit)',
    stage: { bg: '#2a0b0b', fg: '#fbeaea', glow: '#d23a2e' },
  },
]

export const services: Link[] = [
  {
    name: 'Aktaş Mail',
    desc: 'Akts Studio posta kutusu · passkey ile giriş',
    href: 'https://mail.akts.tr',
    icon: 'mail',
    accent: 'var(--c-mailapp)',
    card: { bg: '#1a5fd6', fg: '#ffffff' },
    featured: true,
  },
  {
    name: 'BlankReel',
    desc: 'Kodla kısa video üretimi · TikTok, Shorts ve Reels için API',
    href: 'https://blankreel.com',
    icon: 'blankreel',
    accent: 'var(--c-blankreel)',
    card: { bg: '#e4e4e7', fg: '#0a0a0a' },
  },
  {
    name: 'n8n',
    desc: 'İş akışı otomasyonu · giriş gerekir',
    href: 'https://n8n.akts.tr',
    icon: 'n8n',
    accent: 'var(--c-n8n)',
    card: { bg: '#ea4b71', fg: '#ffffff' },
  },
]

export const people: Person[] = [
  {
    name: 'Eymen Aktaş',
    role: 'Minecraft ekosistemi · makine öğrenmesi',
    avatar: '/assets/profile.jpg?v=2',
    initials: 'EA',
    aka: 'MaskeDev',
    links: [
      {
        name: 'Portfolyo',
        desc: 'eymen.akts.tr',
        href: 'https://eymen.akts.tr',
        icon: 'kod',
        accent: 'var(--c-portfolyo)',
      },
      {
        name: 'GitHub',
        desc: 'github.com/eymenaktas',
        href: 'https://github.com/eymenaktas',
        icon: 'github',
        accent: 'var(--c-github)',
      },
      {
        name: 'Akts Studio',
        desc: 'github.com/Akts-Studio',
        href: 'https://github.com/Akts-Studio',
        icon: 'github',
        accent: 'var(--c-github)',
      },
      {
        name: 'Mail gönder',
        desc: 'eymen@akts.tr',
        href: 'mailto:eymen@akts.tr',
        icon: 'zarf',
        accent: 'var(--c-mail)',
      },
    ],
  },
]

/** Henüz yayında olmayan işler. Bağlantı yok — yalnız bilgi veriyor. */
export type Upcoming = {
  name: string
  desc: string
  icon: LogoName
  accent: string
  /** karttaki etiket, ör. "Geliştiriliyor" */
  status: string
}

export const upcoming: Upcoming[] = []

/** Ana sayfanın en üstündeki iki öne çıkan iş. */
export type Featured = {
  id: 'akts-ui' | 'yorunge'
  name: string
  kicker: string
  desc: string
  href: string
  cta: string
  meta: string
}

export const featured: Featured[] = [
  {
    id: 'akts-ui',
    name: 'Akts Studio UI',
    kicker: 'Tasarım sistemi',
    desc: 'Ortak tasarım tokenları ve erişilebilir bileşenlerle aynı dil web ve mobilde. Bu sayfa da onunla yapıldı.',
    href: 'https://ui.akts.tr',
    cta: 'ui.akts.tr’yi aç',
    meta: 'CSS · TS · Swift · Dart · Kotlin',
  },
  {
    id: 'yorunge',
    name: 'Yörünge',
    kicker: 'WebXR co-op macera · 36 ada',
    desc: 'Gün ışığında uçan adalar, dönen değirmenler, ışık kristali bulmacaları, muhafızlar ve sesli sohbet. Quest 3S, PC ve mobilde 2–4 kişi birlikte.',
    href: 'https://yorunge.akts.tr',
    cta: 'Oyuna gir',
    meta: 'Quest 3S · PC · Mobil',
  },
]
