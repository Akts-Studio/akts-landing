/* akts.tr ana sayfasının içeriği. Yeni ürün eklemek için diziye bir nesne ekle;
   görseli public/sahne/<sahne>-1000.webp ve -2000.webp olarak koy. */
export type Urun = {
  id: string
  ad: string
  ozet: string
  /** nerede çalıştığı */
  yer: string
  href: string
  adres: string
  sahne: string
  alt: string
  /** ızgaradaki genişliği */
  boy: 'tam' | 'genis' | 'dar' | 'ucte'
  odak?: string
}

export const urunler: Urun[] = [
  { id: 'studytrack', ad: 'StudyTrack', boy: 'genis', sahne: 'studytrack', odak: '50%',
    ozet: 'Pomodoro zamanlayıcı, günlük hedef, seri ve ders bazlı analiz.', yer: 'Android, Wear OS, web',
    href: 'https://studytrack.tr', adres: 'studytrack.tr', alt: 'Kitap yığınının üstünde StudyTrack’i gösteren iki telefon, yanında saat ve kalemler' },
  { id: 'mehtapp', ad: 'MehtApp', boy: 'dar', sahne: 'mehtapp', odak: '49.5%',
    ozet: 'Diyanet takvimiyle aynı ezan vakitleri, reklamsız ve hesapsız.', yer: 'Android, Galaxy Watch',
    href: 'https://ezan.akts.tr', adres: 'ezan.akts.tr', alt: 'Yeşil kemerler ve fenerler arasında MehtApp’i gösteren telefon' },
  { id: 'yorunge', ad: 'Yörünge', boy: 'tam', sahne: 'yorunge', odak: '50%',
    ozet: 'Uçan adalarda 2–4 kişilik macera. VR gözlüğü, bilgisayar ve telefon aynı odada buluşuyor.', yer: 'Tarayıcı, Quest 3S',
    href: 'https://yorunge.akts.tr', adres: 'yorunge.akts.tr', alt: 'Mavi gökyüzünde uçan adalar, değirmen, tilki pilot ve Yörünge’yi gösteren dizüstü' },
  { id: 'fit', ad: 'Aktaş Fit', boy: 'ucte', sahne: 'fit', odak: '49%',
    ozet: 'Fotoğraftan kalori, saatten ölçülen yakım, her gün dengelenen hedef.', yer: 'Android',
    href: 'https://fit.akts.tr', adres: 'fit.akts.tr', alt: 'Kırmızı bir stüdyoda dambılların arasında Aktaş Fit’i gösteren telefon' },
  { id: 'blankreel', ad: 'BlankReel', boy: 'ucte', sahne: 'blankreel', odak: '40%',
    ozet: 'Kodla kısa video üreten API. TikTok, Shorts ve Reels için.', yer: 'Web, API',
    href: 'https://blankreel.com', adres: 'blankreel.com', alt: 'Sarı bir stüdyoda film makaralarının arasında BlankReel sitesi' },
  { id: 'mail', ad: 'Aktaş Mail', boy: 'ucte', sahne: 'mail', odak: '46%',
    ozet: 'Kendi sunucumuzda çalışan posta kutusu. Parola yerine passkey.', yer: 'Web',
    href: 'https://mail.akts.tr', adres: 'mail.akts.tr', alt: 'Mavi bir stüdyoda zarfların arasında Aktaş Mail’i gösteren dizüstü' },
  { id: 'ui', ad: 'Akts Studio UI', boy: 'tam', sahne: 'ui', odak: '50%',
    ozet: 'Aynı token’ları ve aynı hareketi paylaşan 453 arayüz bileşeni.', yer: 'React, Swift, Dart, Kotlin',
    href: 'https://ui.akts.tr', adres: 'ui.akts.tr', alt: 'Siyah beyaz stüdyoda dev bir düğme, anahtar ve kaydırıcının arasında Akts Studio UI’ı gösteren dizüstü' },
]
