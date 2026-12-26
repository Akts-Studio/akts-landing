/* akts.tr ana sayfasının içeriği. Yeni ürün: diziye bir nesne, public/logo/ içine logosu,
   public/ekran/<id>.webp ya da public/kayit/<id>.{mp4,webp} olarak ekranı. Şerit dizideki sırayı izler. */
export type Urun = {
  id: string
  ad: string
  ozet: string
  /** nerede çalıştığı */
  yer: string
  href: string
  adres: string
  logo: string
  ekran: 'telefon' | 'kayit' | 'resim'
}

export const urunler: Urun[] = [
  { id: 'blankreel', ad: 'BlankReel', logo: 'blankreel.svg', ekran: 'kayit', yer: 'Web, API', href: 'https://blankreel.com', adres: 'blankreel.com',
    ozet: 'Kodla kısa video üreten API. TikTok, Shorts ve Reels için.' },
  { id: 'mehtapp', ad: 'MehtApp', logo: 'mehtapp.svg', ekran: 'telefon', yer: 'Android, Galaxy Watch', href: 'https://ezan.akts.tr', adres: 'ezan.akts.tr',
    ozet: 'Diyanet takvimiyle aynı ezan vakitleri, reklamsız ve hesapsız.' },
  { id: 'ui', ad: 'Akts Studio UI', logo: 'akts.svg', ekran: 'kayit', yer: 'React, Swift, Dart, Kotlin', href: 'https://ui.akts.tr', adres: 'ui.akts.tr',
    ozet: 'Aynı token’ları ve aynı hareketi paylaşan 453 arayüz bileşeni.' },
  { id: 'studytrack', ad: 'StudyTrack', logo: 'studytrack.webp', ekran: 'telefon', yer: 'Android, Wear OS, web', href: 'https://studytrack.tr', adres: 'studytrack.tr',
    ozet: 'Pomodoro zamanlayıcı, günlük hedef, seri ve ders bazlı analiz.' },
  { id: 'mail', ad: 'Aktaş Mail', logo: 'mail.svg', ekran: 'resim', yer: 'Web', href: 'https://mail.akts.tr', adres: 'mail.akts.tr',
    ozet: 'Kendi sunucumuzda çalışan posta kutusu. Parola yerine passkey.' },
  { id: 'fit', ad: 'Aktaş Fit', logo: 'fit.svg', ekran: 'telefon', yer: 'Android', href: 'https://fit.akts.tr', adres: 'fit.akts.tr',
    ozet: 'Fotoğraftan kalori, saatten ölçülen yakım, her gün dengelenen hedef.' },
]
