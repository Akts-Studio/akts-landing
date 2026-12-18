# akts.tr — landing

`akts.tr` kök alan adının karşılama sayfası. Alan adı altındaki tüm
siteleri ve servisleri tek yerde listeler.

## Yapı

Vite + React + TypeScript + Tailwind 4 + **akts ui** (Akts Studio'nun
kendi bileşen kütüphanesi, ui.akts.tr). Üç sayfa: `index.html`,
`gizlilik.html`, `404.html`.

```
index.html          Vite girişi — tema, FOUC'u önlemek için burada yazılıyor
src/
  App.tsx           ana sayfa düzeni
  styles.css        Tailwind + akts.css, servis renkleri (--c-*), siteye özel sınıflar
  data/site.ts      SAYFANIN TÜM İÇERİĞİ — öne çıkanlar, uygulamalar, servisler, kişi
  data/legal.ts     gizlilik metni
  sections/         Hero, Featured, Apps, Services, Contact
  components/       Shell, Navbar, Footer, QuickSearch (⌘K), ThemeToggle, Logos, Marks
  pages/            Gizlilik, NotFound
  lib/theme.ts      tema (sistem + localStorage 'akts-theme', anında geçiş)
  registry/akts/    akts ui'den kopyalanan bileşenler — ELLE DÜZENLEME
scripts/akts-ui.mjs akts ui bileşenlerini kopyalar, akts.css'i kırpar
```

## Geliştirme

```bash
npm install
npm run dev
```

## Yeni uygulama / servis ekleme

**`src/data/site.ts`** içindeki `apps`, `services` ya da `featured`
dizisine bir nesne ekle. Yeni logo gerekiyorsa `logolar/` üretecini
kullan, sonra `src/components/Logos.tsx` içindeki `<defs>` bloğuna
`<g id="i-...">` ekle ve adını `LogoName` tipine yaz.

## Bileşen kaynağı: akts ui

Bileşenler `src/registry/akts/` altına kopyalanıyor (kaynak commit
`SOURCE.json`'da). Yeni bileşen ya da güncelleme:

```bash
node scripts/akts-ui.mjs ../ui <bileşen-adları>   # ekle
node scripts/akts-ui.mjs ../ui                    # yalnız akts.css'i yeniden kırp
```

Betik `src/` altında geçen `akts-*` sınıflarını tarayıp akts.css'i
kırpıyor; yeni sınıf kullandıktan sonra yeniden çalıştır.

## Tasarım kararları

- Taban monokrom; renk yalnızca servis kartlarının/satırlarının
  accent'inde. Bu accent CSS'te **`--brand`** adını taşıyor, `--accent`
  değil — `--accent` başka kütüphanelerin token'ıyla çakışır.
- Koyu/açık tema; `prefers-color-scheme` + elle geçiş (localStorage).
  **Tema geçişinde animasyon yok** — gövde rengi yumuşak geçerken kart
  zeminleri anında değiştiği için yazılar yarım saniye kayboluyordu.
- Sayfanın tek efekt anı hero'nun arkasındaki aurora (akts ui
  `aurora-background`); ekran dışındayken duruyor.
- akts.css katmansız yükleniyor, Tailwind sınıflarını yener: akts
  sınıflarının ezilmesi `styles.css`'te düz CSS ile yapılıyor.
- `--dim` rengi ölçülerek seçildi: açık temada 4.5:1, koyuda 4.9:1.
  Önceki değerler 2.7:1 ve 3.1:1'di.
- `prefers-reduced-motion` tüm animasyonları kapatıyor.

## Yayın

Sunucuda `/var/www/akts.tr/`, nginx doğrudan diskten servis ediyor.
Süreç yok, pm2 gerekmiyor.

```bash
npm run build && rsync -av dist/ akts:/var/www/akts.tr/
```

> **`--delete` KULLANMA.** `/var/www/akts.tr/` altında bu depoya ait
> olmayan iki klasör var — `media/` ve `tiktok/callback/` (n8n'in
> Reddit/TikTok kolu, sahibi `www-data`). `--delete` ikisini de siler.
>
> Vite çıktısı `dist/static/` altına yazılıyor, `dist/assets/` altına
> **değil**: sunucudaki `/var/www/akts.tr/assets/` elle konmuş
> dosyalar için, `assets` adı kullanılsaydı her yayında üstüne yazardı.
>
> Eski `static/` dosyaları `--delete` olmadığı için birikir; ara sıra
> elle temizlemek gerekebilir (`ssh akts 'ls /var/www/akts.tr/static'`).
