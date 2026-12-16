import { useEffect, useState } from 'react'
import { ArrowDown, ArrowUpRight, Mail, Workflow, ShieldCheck, Moon, Sun, Globe, Code2 } from 'lucide-react'
import { apps, people } from '@/data/site'
import './studio-home.css'

const UI_STYLES = [
  { id: 'liquid', label: 'Sıvı cam' },
  { id: 'minimal', label: 'Minimal' },
  { id: 'sharp', label: 'Keskin' },
] as const

export function StudioHome() {
  const [dark, setDark] = useState(true)
  const [uiStyle, setUiStyle] = useState<(typeof UI_STYLES)[number]['id']>('liquid')
  const [uiSwitch, setUiSwitch] = useState(true)
  const founder = people[0]

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light')
  }, [dark])

  // Scroll-reveal observer for smooth entrance animations
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'))
    if (!els.length) return
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.setAttribute('data-shown', 'true')
            io.unobserve(e.target)
          }
        }
      },
      { threshold: 0.14 },
    )
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  return (
    <div className="ak-root" data-mode={dark ? 'dark' : 'light'}>
      {/* Minimal floating header */}
      <header className="ak-nav-wrap">
        <nav className="ak-nav" aria-label="Ana gezinme">
          <a href="/" className="ak-brand">
            <strong>Akts Studio</strong>
          </a>
          <div className="ak-nav-links">
            <a href="#projeler">Projeler</a>
            <a href="#uygulamalar">Uygulamalar</a>
            <a href="#servisler">Servisler</a>
          </div>
          <button
            type="button"
            className="ak-theme-btn"
            onClick={() => setDark((d) => !d)}
            aria-label={dark ? 'Açık tema' : 'Koyu tema'}
          >
            {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
          </button>
        </nav>
      </header>

      {/* 1. Welcome Hero — Clean, calm, editorial */}
      <section className="ak-welcome">
        <div className="ak-welcome-inner">
          <p className="ak-kicker">İSTANBUL · BAĞIMSIZ STÜDYO</p>
          <h1>
            Akts Studio<span>.</span>
          </h1>
          <p className="ak-lead">
            Tasarım sistemleri, uçan adalarda çok oyunculu WebXR dünyaları, e-ticaret altyapısı
            ve kendi sunucularımızda çalışan uygulamalar.
          </p>
          <a href="#projeler" className="ak-scroll-cue">
            <span>Projeleri keşfet</span>
            <ArrowDown className="size-4" />
          </a>
        </div>
      </section>

      {/* 2. Scroll-Driven Sticky Project Stack — Each project in its OWN authentic visual world */}
      <section id="projeler" className="ak-stack-sec">
        <div className="ak-stack">
          {/* PROJECT 01 — AKTS STUDIO UI (Liquid Glass & Interactive Studio Style) */}
          <article className="ak-stage ak-stage-ui" data-ui-style={uiStyle} data-reveal>
            <div className="ak-stage-col">
              <span className="ak-num">01 / TASARIM SİSTEMİ</span>
              <h2>Akts Studio UI</h2>
              <p>
                250+ etkileşimli React, mobil ve 3B bileşen. Tek kaynaktan CSS, Swift, Dart ve Kotlin
                tokenları, 120 fps yay fiziği ve ajan becerisi.
              </p>
              <div className="ak-stage-actions">
                <a href="https://ui.akts.tr" className="ak-cta-ui">
                  ui.akts.tr’yi aç <ArrowUpRight className="size-4" />
                </a>
                <span className="ak-meta-txt">Ücretsiz temel bileşenler · CLI</span>
              </div>
            </div>

            <div className="ak-ui-canvas">
              <div className="ak-ui-switcher" role="group" aria-label="Tarz seçimi">
                {UI_STYLES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    aria-pressed={uiStyle === s.id}
                    onClick={() => setUiStyle(s.id)}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
              <div className="ak-ui-specimen">
                <div className="ak-ui-row">
                  <div>
                    <strong>Sıvı cam yüzeyi</strong>
                    <span>--akts-ease-spring · 120 fps</span>
                  </div>
                  <button
                    type="button"
                    className="ak-ui-toggle"
                    data-on={uiSwitch || undefined}
                    onClick={() => setUiSwitch((v) => !v)}
                    aria-label="Geçişi dene"
                  >
                    <i />
                  </button>
                </div>
                <div className="ak-ui-pills">
                  <span>Button</span>
                  <span>VoiceOrb</span>
                  <span>PinPad</span>
                  <span>SparkMetric</span>
                </div>
                <div className="ak-ui-code">
                  <code>npx shadcn@latest add https://ui.akts.tr/r/button.json</code>
                </div>
              </div>
            </div>
          </article>

          {/* PROJECT 02 — YÖRÜNGE (Authentic Sunlit Sky Islands, Windmill, Cream Paper & Ink Outline) */}
          <article className="ak-stage ak-stage-yorunge" data-reveal>
            <div className="ak-yr-sky" aria-hidden="true">
              <span className="ak-yr-sun" />
              <span className="ak-yr-cloud ak-yr-cloud-1" />
              <span className="ak-yr-cloud ak-yr-cloud-2" />
            </div>

            <div className="ak-stage-col ak-yr-paper">
              <span className="ak-yr-badge">02 / WEBXR CO-OP MACERA</span>
              <h2 className="ak-yr-title">Yörünge</h2>
              <p>
                Gün ışığında 36 uçan ada, dönen değirmenler, ışık kristali bulmacaları, muhafızlar ve
                sesli sohbet. Quest 3S, PC ve mobilde 2–4 kişi birlikte.
              </p>
              <div className="ak-stage-actions">
                <a href="https://yorunge.akts.tr" className="ak-cta-yr">
                  Oyuna gir <ArrowUpRight className="size-4" />
                </a>
                <span className="ak-yr-chip">Quest 3S · PC · Mobil</span>
              </div>
            </div>

            <div className="ak-yr-scene" aria-hidden="true">
              <svg viewBox="0 0 360 280" className="ak-yr-svg">
                {/* Floating sky island */}
                <g className="ak-yr-float">
                  {/* Rock underside */}
                  <path d="M90 175 L270 175 L240 228 L184 252 L126 226 Z" fill="#b48a60" stroke="#1c1917" strokeWidth="3.5" strokeLinejoin="round" />
                  <path d="M126 226 L184 252 L212 204 L148 202 Z" fill="#9a724a" />
                  {/* Lush meadow top */}
                  <path d="M76 175 C76 154, 284 154, 284 175 C284 188, 76 188, 76 175 Z" fill="#34d399" stroke="#1c1917" strokeWidth="3.5" />
                  {/* Windmill tower */}
                  <path d="M160 162 L170 92 L196 92 L206 162 Z" fill="#fff8ea" stroke="#1c1917" strokeWidth="3.5" strokeLinejoin="round" />
                  <path d="M164 94 C164 78, 202 78, 202 94 Z" fill="#f97316" stroke="#1c1917" strokeWidth="3.5" />
                  {/* Rotating windmill sails */}
                  <g className="ak-yr-blades">
                    <rect x="179" y="38" width="8" height="106" rx="4" fill="#fff8ea" stroke="#1c1917" strokeWidth="3" />
                    <rect x="130" y="87" width="106" height="8" rx="4" fill="#fff8ea" stroke="#1c1917" strokeWidth="3" />
                    <circle cx="183" cy="91" r="8" fill="#fbbf24" stroke="#1c1917" strokeWidth="3" />
                  </g>
                  {/* Golden crystal */}
                  <polygon points="242,130 254,148 242,166 230,148" fill="#fbbf24" stroke="#1c1917" strokeWidth="3" />
                  {/* Small side islet */}
                  <ellipse cx="64" cy="118" rx="22" ry="9" fill="#34d399" stroke="#1c1917" strokeWidth="3" />
                  <path d="M46 121 L82 121 L64 140 Z" fill="#b48a60" stroke="#1c1917" strokeWidth="3" />
                </g>
              </svg>
            </div>
          </article>

          {/* PROJECT 03 — PAKETSOFT (Warm Editorial Stone & Coral Commerce) */}
          <article className="ak-stage ak-stage-paketsoft" data-reveal>
            <div className="ak-stage-col">
              <span className="ak-num">03 / E-TİCARET PLATFORMU</span>
              <h2>PaketSoft</h2>
              <p>
                İşletmelerin 30 hazır tema, canlı tasarım editörü ve 66+ ödeme, kargo, muhasebe
                entegrasyonuyla sıfır komisyonlu mağaza açtığı altyapı.
              </p>
              <div className="ak-stage-actions">
                <a href="https://paketsoft.com" className="ak-cta-ps">
                  paketsoft.com <ArrowUpRight className="size-4" />
                </a>
                <span className="ak-meta-txt">%0 komisyon · 66+ entegrasyon</span>
              </div>
            </div>

            <div className="ak-ps-card" aria-hidden="true">
              <div className="ak-ps-top">
                <span>Mağaza performansı</span>
                <strong>%0 komisyon</strong>
              </div>
              <div className="ak-ps-chart">
                {[42, 64, 54, 78, 92, 86, 100].map((h, i) => (
                  <span key={i} style={{ height: `${h}%` }} />
                ))}
              </div>
              <div className="ak-ps-foot">
                <span>PayTR · MNG · BizimHesap · Verimor</span>
                <b>30 Tema</b>
              </div>
            </div>
          </article>

          {/* PROJECT 04 — BLANKREEL (Crisp Monochrome Code-to-Video Studio) */}
          <article className="ak-stage ak-stage-blankreel" data-reveal>
            <div className="ak-stage-col">
              <span className="ak-num">04 / VİDEO ÜRETİM API’Sİ</span>
              <h2>BlankReel</h2>
              <p>
                Tek API çağrısıyla kodu ve veriyi TikTok, Shorts ve Reels için dikey videoya dönüştüren;
                n8n, Make ve Zapier uyumlu render motoru.
              </p>
              <div className="ak-stage-actions">
                <a href="https://blankreel.com" className="ak-cta-br">
                  blankreel.com <ArrowUpRight className="size-4" />
                </a>
                <span className="ak-meta-txt">9:16 Render · Otomasyon</span>
              </div>
            </div>

            <div className="ak-br-stage" aria-hidden="true">
              <div className="ak-br-code">
                <span>POST /v1/render</span>
                <pre>{`{\n  "format": "9:16",\n  "fps": 60,\n  "captions": true\n}`}</pre>
              </div>
              <div className="ak-br-bars">
                <i style={{ width: '28%' }} />
                <i className="is-hi" style={{ width: '44%' }} />
                <i style={{ width: '24%' }} />
              </div>
            </div>
          </article>
        </div>
      </section>

      {/* 3. Mobile Apps — Real screenshots in each app's signature color */}
      <section id="uygulamalar" className="ak-sec">
        <div className="ak-sec-head" data-reveal>
          <span className="ak-kicker">MOBİL UYGULAMALAR</span>
          <h2>Her gün cepte ve saatte kullanılanlar.</h2>
        </div>

        <div className="ak-apps">
          {apps.map((app) => (
            <a
              key={app.name}
              href={app.href}
              className="ak-app"
              data-reveal
              style={{ background: app.stage.bg, color: app.stage.fg }}
            >
              <div className="ak-app-head">
                <div className="ak-app-tags">
                  {app.tags.map((t) => <span key={t}>{t}</span>)}
                </div>
                <ArrowUpRight className="size-4" />
              </div>
              <div className="ak-app-shot">
                <img src={app.shot} alt={`${app.name} ekran görüntüsü`} loading="lazy" />
              </div>
              <div className="ak-app-body">
                <h3>{app.name}</h3>
                <strong>{app.tagline}</strong>
                <p>{app.desc}</p>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* 4. Services & Founder */}
      <section id="servisler" className="ak-sec">
        <div className="ak-sec-head" data-reveal>
          <span className="ak-kicker">ALTYAPI VE SERVİSLER</span>
          <h2>Kendi sunucularımızda koşan araçlar.</h2>
        </div>

        <div className="ak-srvs" data-reveal>
          <a href="https://mail.akts.tr" className="ak-srv">
            <Mail className="size-5" />
            <div>
              <strong>Aktaş Mail</strong>
              <p>Passkey ile giriş yapan, %97,1 ONNX Türkçe spam filtreli posta kutusu.</p>
            </div>
            <ArrowUpRight className="size-4" />
          </a>
          <a href="https://n8n.akts.tr" className="ak-srv">
            <Workflow className="size-5" />
            <div>
              <strong>n8n</strong>
              <p>Stüdyo içi iş akışları ve arka plan otomasyon sunucusu.</p>
            </div>
            <ArrowUpRight className="size-4" />
          </a>
          <a href="https://github.com/Akts-Studio/turkce-spam-modeli" className="ak-srv">
            <ShieldCheck className="size-5" />
            <div>
              <strong>Türkçe Spam Modeli</strong>
              <p>Türkçe e-posta trafiği için eğitilmiş açık kaynak ONNX modeli.</p>
            </div>
            <ArrowUpRight className="size-4" />
          </a>
        </div>

        <div className="ak-founder" data-reveal>
          <div className="ak-founder-who">
            <img src={founder.avatar} alt={founder.name} />
            <div>
              <strong>{founder.name}</strong>
              <span>PaketSoft & Akts Studio kurucusu · BlankReel geliştiricisi</span>
            </div>
          </div>
          <div className="ak-founder-links">
            <a href="https://eymen.akts.tr"><Globe className="size-3.5" /> eymen.akts.tr</a>
            <a href="https://github.com/eymenaktas"><Code2 className="size-3.5" /> GitHub</a>
            <a href="mailto:eymen@akts.tr"><Mail className="size-3.5" /> eymen@akts.tr</a>
          </div>
        </div>
      </section>

      <footer className="ak-footer">
        <span>© {new Date().getFullYear()} Akts Studio · İstanbul</span>
        <div>
          <a href="https://ui.akts.tr">Akts UI</a>
          <a href="https://yorunge.akts.tr">Yörünge</a>
          <a href="https://paketsoft.com">PaketSoft</a>
          <a href="/gizlilik">Gizlilik</a>
        </div>
      </footer>
    </div>
  )
}
