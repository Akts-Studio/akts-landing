/* ═══════════════════════════════════════════════════════════════
   Piko: PaketSoft'un maskotu bu sayfada gezer, ara sıra ekranın
   önüne gelip bir şey söyler. Sağ alttaki "Piko'ya sor" düğmesiyle
   Eymen ve işleri hakkında soru sorulur.
   - Yanıtlar piko-bilgi.js'ten; yapay zekâ yok, dışarıya istek yok.
   - 3D model (piko3d.js) yalnız WebGL varsa ve "hareketi azalt"
     kapalıysa yüklenir. Yoksa yalnız düğme ve sohbet kalır.
   - Gezen Piko tıklamayı yakalamaz (pointer-events: none), yazının
     üstünde durmaz: kenar şeritlerinde dolaşır, öne kısa süre gelir.
   eymen.akts.tr ve akts.tr aynı dosyayı kullanır.
   ═══════════════════════════════════════════════════════════════ */
import { KARSILAMA, bul } from "./piko-bilgi.js";

const azalt = matchMedia("(prefers-reduced-motion: reduce)");
const sinir = (v, a, b) => v < a ? a : v > b ? b : v;
const el = (etiket, sinif, ozellik = {}) => {
  const e = document.createElement(etiket);
  if (sinif) e.className = sinif;
  for (const [k, v] of Object.entries(ozellik)) k === "text" ? (e.textContent = v) : e.setAttribute(k, v);
  return e;
};

const YUZ = `<svg viewBox="0 0 48 48" aria-hidden="true" class="pko-yuz"><g class="pko-kafa">
<line x1="24" y1="4.5" x2="24" y2="11" stroke="#f27625" stroke-width="2.5" stroke-linecap="round"/><circle class="pko-ampul" cx="24" cy="4.5" r="3" fill="#ffb27a"/>
<rect x="6" y="11" width="36" height="31" rx="15.5" fill="#f27625"/><rect x="11" y="17" width="26" height="17" rx="8.5" fill="#1d1712"/>
<ellipse class="pko-goz" cx="18.5" cy="25" rx="2.5" ry="3.3" fill="#ffb27a"/><ellipse class="pko-goz" cx="29.5" cy="25" rx="2.5" ry="3.3" fill="#ffb27a"/>
<path d="M21 30.6c1.8 1.2 4.2 1.2 6 0" stroke="#ffb27a" stroke-width="1.8" stroke-linecap="round" fill="none"/></g></svg>`;

const CSS = `
.pko-ac,.pko-pano,.pko-gez,.pko-balon{--pko-tr:#f27625;--pko-sf:#ffb27a;--pko-z:#17120e;--pko-z2:#241c16;--pko-y:#f7efe7;--pko-y2:#c9b8aa;--pko-c:rgba(255,178,122,.16);font-family:inherit;-webkit-font-smoothing:antialiased;box-sizing:border-box}
.pko-ac *,.pko-pano *{box-sizing:border-box}
.pko-bosluk{height:calc(84px + env(safe-area-inset-bottom));pointer-events:none}
.pko-yuz{display:block;overflow:visible}
.pko-yuz .pko-goz{transform-box:fill-box;transform-origin:center;animation:pko-kirp 4.6s infinite}
.pko-yuz .pko-ampul{animation:pko-ampul 2.4s ease-in-out infinite}
@keyframes pko-kirp{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}
@keyframes pko-ampul{0%,100%{fill:#ffb27a}50%{fill:#fff3e8}}
.pko-ac{position:fixed;z-index:70;right:max(16px,env(safe-area-inset-right));bottom:max(16px,env(safe-area-inset-bottom));display:flex;align-items:center;gap:8px;height:52px;padding:0 18px 0 7px;border:1px solid var(--pko-c);border-radius:999px;background:var(--pko-z);color:var(--pko-y);font-size:15px;font-weight:600;letter-spacing:-.01em;cursor:pointer;box-shadow:0 10px 30px -10px rgba(0,0,0,.55),0 2px 6px rgba(0,0,0,.25);transition:transform .25s cubic-bezier(.22,1,.36,1),box-shadow .25s cubic-bezier(.22,1,.36,1),opacity .2s ease;-webkit-tap-highlight-color:transparent}
.pko-ac .pko-yuz{width:40px;height:40px;margin-top:-3px}
.pko-ac:active{transform:scale(.96)}
.pko-ac:focus-visible{outline:2px solid var(--pko-sf);outline-offset:3px}
.pko-ac[aria-expanded="true"]{opacity:0;pointer-events:none;transform:scale(.9)}
@media (hover:hover) and (pointer:fine){.pko-ac:hover{transform:translateY(-2px);box-shadow:0 16px 36px -12px rgba(0,0,0,.6),0 2px 6px rgba(0,0,0,.25)}}
@media (max-width:560px){.pko-ac{width:56px;height:56px;padding:0;justify-content:center}.pko-ac span{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}.pko-ac .pko-yuz{width:44px;height:44px}}
.pko-pano{position:fixed;z-index:71;right:max(16px,env(safe-area-inset-right));bottom:max(16px,env(safe-area-inset-bottom));width:min(380px,calc(100vw - 32px));height:min(580px,calc(100dvh - 32px));display:flex;flex-direction:column;border:1px solid var(--pko-c);border-radius:22px;background:var(--pko-z);color:var(--pko-y);box-shadow:0 30px 80px -24px rgba(0,0,0,.7),0 4px 14px rgba(0,0,0,.3);overflow:hidden;transform-origin:100% 100%;transition:opacity .22s cubic-bezier(.22,1,.36,1),transform .32s cubic-bezier(.22,1,.36,1),visibility 0s linear .32s;opacity:0;transform:translateY(10px) scale(.96);visibility:hidden}
.pko-pano.acik{opacity:1;transform:none;visibility:visible;transition-delay:0s}
@media (max-width:560px){.pko-pano{right:10px;left:10px;bottom:10px;width:auto;height:min(78dvh,620px)}}
.pko-bas{display:flex;align-items:center;gap:12px;padding:14px 14px 12px 16px;border-bottom:1px solid var(--pko-c);background:linear-gradient(180deg,#1f1813,var(--pko-z))}
.pko-bas .pko-yuz{width:42px;height:42px;flex:none}
.pko-bas div{flex:1;min-width:0}
.pko-bas b{display:block;font-size:16px;letter-spacing:-.01em}
.pko-bas small{display:block;font-size:12.5px;color:var(--pko-y2);margin-top:1px}
.pko-kapat{flex:none;width:36px;height:36px;border:0;border-radius:50%;background:transparent;color:var(--pko-y2);cursor:pointer;display:grid;place-items:center}
.pko-kapat svg{width:18px;height:18px;stroke:currentColor;stroke-width:2;fill:none;stroke-linecap:round}
.pko-kapat:hover{background:var(--pko-z2);color:var(--pko-y)}
.pko-kapat:focus-visible{outline:2px solid var(--pko-sf);outline-offset:1px}
.pko-akis{flex:1;overflow-y:auto;overscroll-behavior:contain;padding:16px 14px 8px;display:flex;flex-direction:column;gap:10px;scrollbar-width:thin;scrollbar-color:#3a2e25 transparent}
.pko-m{max-width:88%;padding:10px 13px;border-radius:16px;font-size:14.5px;line-height:1.5;overflow-wrap:anywhere;animation:pko-gel .32s cubic-bezier(.22,1,.36,1) both}
.pko-m p{margin:0}.pko-m p+p,.pko-m ul+p,.pko-m p+ul{margin-top:7px}
.pko-m ul{margin:0;padding-left:18px}.pko-m li{margin:3px 0}.pko-m li::marker{color:var(--pko-tr)}
.pko-piko{align-self:flex-start;background:var(--pko-z2);border-bottom-left-radius:6px}
.pko-sen{align-self:flex-end;background:var(--pko-tr);color:#1d1712;font-weight:500;border-bottom-right-radius:6px}
.pko-bag{display:flex;flex-wrap:wrap;gap:6px;margin-top:9px}
.pko-bag a{display:inline-flex;align-items:center;gap:5px;padding:5px 10px;border-radius:999px;background:rgba(242,118,37,.14);color:var(--pko-sf);font-size:13px;font-weight:600;text-decoration:none;max-width:100%;overflow-wrap:anywhere}
.pko-bag a:hover{background:rgba(242,118,37,.24)}
.pko-bag a:focus-visible{outline:2px solid var(--pko-sf);outline-offset:2px}
.pko-oneri{display:flex;flex-wrap:wrap;gap:6px;padding:2px 0 4px;animation:pko-gel .32s cubic-bezier(.22,1,.36,1) .08s both}
.pko-oneri button{border:1px solid var(--pko-c);background:transparent;color:var(--pko-y);font:inherit;font-size:13px;padding:6px 11px;border-radius:999px;cursor:pointer;transition:background .2s ease,border-color .2s ease}
.pko-oneri button:hover{background:var(--pko-z2);border-color:rgba(255,178,122,.32)}
.pko-oneri button:focus-visible{outline:2px solid var(--pko-sf);outline-offset:2px}
.pko-yaziyor{display:inline-flex;gap:4px;padding:13px 14px}
.pko-yaziyor i{width:6px;height:6px;border-radius:50%;background:var(--pko-sf);opacity:.4;animation:pko-nokta 1s infinite}
.pko-yaziyor i:nth-child(2){animation-delay:.15s}.pko-yaziyor i:nth-child(3){animation-delay:.3s}
@keyframes pko-nokta{0%,100%{opacity:.3;transform:none}40%{opacity:1;transform:translateY(-2px)}}
@keyframes pko-gel{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
.pko-form{display:flex;gap:8px;padding:10px 12px 8px;border-top:1px solid var(--pko-c)}
.pko-form input{flex:1;min-width:0;height:42px;border:1px solid var(--pko-c);border-radius:999px;background:var(--pko-z2);color:var(--pko-y);font:inherit;font-size:15px;padding:0 15px;outline:none}
.pko-form input::placeholder{color:#9d8d80}
.pko-form input:focus{border-color:rgba(255,178,122,.5)}
.pko-form button{flex:none;width:42px;height:42px;border:0;border-radius:50%;background:var(--pko-tr);color:#1d1712;cursor:pointer;display:grid;place-items:center}
.pko-form button svg{width:18px;height:18px;stroke:currentColor;stroke-width:2.2;fill:none;stroke-linecap:round;stroke-linejoin:round}
.pko-form button:focus-visible{outline:2px solid var(--pko-sf);outline-offset:2px}
.pko-not{margin:0;padding:0 16px 11px;font-size:11.5px;color:#9d8d80;text-align:center}
.pko-gez{position:fixed;z-index:45;left:0;top:0;pointer-events:none;will-change:transform;opacity:0;transition:opacity .5s ease}
.pko-gez.gor{opacity:1}
.pko-gez canvas{display:block;width:100%;height:100%}
.pko-balon{position:fixed;z-index:46;left:0;top:0;pointer-events:none;max-width:min(260px,70vw);padding:9px 13px;border-radius:15px;background:var(--pko-z);color:var(--pko-y);font-size:14px;font-weight:500;line-height:1.4;border:1px solid var(--pko-c);box-shadow:0 12px 30px -12px rgba(0,0,0,.55);opacity:0;transition:opacity .25s ease;text-wrap:balance}
.pko-balon.gor{opacity:1}
@media (prefers-reduced-motion:reduce){.pko-yuz *{animation:none!important}.pko-m,.pko-oneri{animation:none}.pko-pano{transform:none!important;transition:opacity .2s ease,visibility 0s linear .2s}.pko-pano.acik{transition-delay:0s}.pko-ac{transition:opacity .2s ease}}
`;

/* ─────────── sohbet ─────────── */
function sohbet(gezen) {
  const ac = el("button", "pko-ac", { type: "button", "aria-expanded": "false", "aria-controls": "pko-pano", "aria-label": "Piko'ya sor: Eymen ve işleri hakkında" });
  ac.innerHTML = YUZ; ac.append(el("span", "", { text: "Piko'ya sor" }));

  const pano = el("div", "pko-pano", { id: "pko-pano", role: "dialog", "aria-modal": "false", "aria-labelledby": "pko-baslik" });
  const bas = el("div", "pko-bas"); bas.innerHTML = YUZ;
  const ad = el("div"); ad.append(el("b", "", { id: "pko-baslik", text: "Piko" }), el("small", "", { text: "Eymen ve işleri hakkında sor" }));
  const kapat = el("button", "pko-kapat", { type: "button", "aria-label": "Kapat" });
  kapat.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>`;
  bas.append(ad, kapat);
  const akis = el("div", "pko-akis", { role: "log", "aria-live": "polite", "aria-label": "Piko ile konuşma" });
  const form = el("form", "pko-form");
  const girdi = el("input", "", { type: "text", name: "soru", maxlength: "200", autocomplete: "off", placeholder: "Bir şey sor…", "aria-label": "Sorun" });
  const gonder = el("button", "", { type: "submit", "aria-label": "Gönder" });
  gonder.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>`;
  form.append(girdi, gonder);
  const not = el("p", "pko-not", { text: "Piko bu sitelerde yazanlarla yanıtlar; yazdıkların bir yere gönderilmez." });
  pano.append(bas, akis, form, not);
  document.body.append(ac, pano);

  const pikoYaz = (y, hizli) => {
    const m = el("div", "pko-m pko-piko");
    for (const p of [].concat(y.yanit || [])) m.append(el("p", "", { text: p }));
    if (y.liste) { const ul = el("ul"); for (const l of y.liste) ul.append(el("li", "", { text: l })); m.append(ul); }
    if (y.alt) m.append(el("p", "", { text: y.alt }));
    if (y.bag && y.bag.length) {
      const b = el("div", "pko-bag");
      for (const [etiket, adres] of y.bag) {
        if (!/^(https:\/\/|mailto:)/.test(adres)) continue;
        const a = el("a", "", { href: adres, text: etiket + (adres.startsWith("mailto:") ? "" : " ↗") });
        if (adres.startsWith("https://")) { a.target = "_blank"; a.rel = "noopener"; }
        b.append(a);
      }
      m.append(b);
    }
    if (hizli) m.style.animation = "none";
    akis.append(m);
    akis.querySelectorAll(".pko-oneri").forEach(o => o.remove());
    if (y.sonra && y.sonra.length) {
      const o = el("div", "pko-oneri", { role: "group", "aria-label": "Önerilen sorular" });
      for (const s of y.sonra) { const d = el("button", "", { type: "button", text: s }); d.addEventListener("click", () => sor(s)); o.append(d); }
      akis.append(o);
    }
  };
  const senYaz = (t, hizli) => { const m = el("div", "pko-m pko-sen", { text: t }); if (hizli) m.style.animation = "none"; akis.append(m); };
  const asagi = () => { akis.scrollTop = akis.scrollHeight; };

  // Konuşma yalnız bu sayfada durur; tarayıcıya hiçbir şey kaydedilmez
  // (gizlilik sayfaları "tarayıcında hiçbir şey saklanmaz" diyor).
  let hazir = false;
  const kur = () => { if (hazir) return; hazir = true; pikoYaz(KARSILAMA, true); };

  let bekle = 0;
  function sor(metin) {
    const s = String(metin || "").trim().slice(0, 200);
    if (!s) return;
    kur();
    akis.querySelectorAll(".pko-oneri").forEach(o => o.remove());
    senYaz(s); asagi();
    const yaz = el("div", "pko-m pko-piko pko-yaziyor", { "aria-label": "Piko yazıyor" });
    yaz.innerHTML = "<i></i><i></i><i></i>";
    akis.append(yaz); asagi();
    gezen?.ruh("think");
    clearTimeout(bekle);
    bekle = setTimeout(() => {
      yaz.remove();
      const y = bul(s);
      pikoYaz(y); asagi();
      gezen?.ruh(y.anahtar ? "happy" : "normal");
      gezen?.numara(y.anahtar ? "zipla" : "sasir");
      setTimeout(() => gezen?.ruh("normal"), 1800);
    }, azalt.matches ? 150 : 420 + Math.min(500, s.length * 9));
  }

  let acik = false;
  const goster = ac2 => {
    acik = ac2;
    if (ac2) kur();
    pano.classList.toggle("acik", ac2);
    ac.setAttribute("aria-expanded", String(ac2));
    gezen?.panel(ac2 ? pano : null);
    if (ac2) { asagi(); setTimeout(() => girdi.focus({ preventScroll: true }), 60); }
    else ac.focus({ preventScroll: true });
  };
  ac.addEventListener("click", () => goster(true));
  kapat.addEventListener("click", () => goster(false));
  addEventListener("keydown", e => { if (e.key === "Escape" && acik) goster(false); });
  form.addEventListener("submit", e => { e.preventDefault(); const s = girdi.value; girdi.value = ""; sor(s); });
  return { acikMi: () => acik };
}

/* ─────────── gezen Piko ─────────── */
function webglVar() {
  try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch { return false; }
}

function gezenKur(satirlar, yol) {
  const kap = el("div", "pko-gez", { "aria-hidden": "true" });
  const tuval = el("canvas"); kap.append(tuval);
  const balon = el("div", "pko-balon", { "aria-hidden": "true" });
  document.body.append(kap, balon);

  let model = null, panelEl = null, bekleyenRuh = "normal";
  const yukle = import(new URL("./piko3d.js", yol).href).then(m => {
    model = m.piko3d(tuval);
    if (!model) { kap.remove(); balon.remove(); return; }
    model.ruh(bekleyenRuh);
    requestAnimationFrame(() => kap.classList.add("gor"));
  }).catch(() => { kap.remove(); balon.remove(); });

  // Boyut: tuval öne gelince 1 ölçeğinde, gezerken küçük.
  let W = 0, kucuk = .5, mobil = false;
  const olc = () => {
    mobil = innerWidth < 760;
    W = mobil ? 180 : 250;
    kucuk = mobil ? .5 : .54;
    kap.style.width = kap.style.height = W + "px";
  };
  olc(); addEventListener("resize", olc, { passive: true });

  // Konum yay ile hedefe gider.
  const p = { x: innerWidth + 120, y: innerHeight * .7, s: kucuk, vx: 0, vy: 0, vs: 0 };
  const h = { x: 0, y: 0, s: kucuk };
  let serit = 1;                    // 0 sol, 1 sağ
  let durum = "gez", durumBit = 0, kavis = 0;
  const seritX = s => {
    const kenar = (W * kucuk) / 2 + (mobil ? 6 : 18);
    const icerik = Math.min(innerWidth, 1240);
    const bosluk = (innerWidth - icerik) / 2;
    // geniş ekranda içerik dışındaki boşluğa, dar ekranda kenara
    const sol = Math.max(kenar, bosluk / 2), sag = innerWidth - sol;
    return s === 0 ? sol : sag;
  };
  let ySira = .36;
  const gezHedef = () => {
    h.x = seritX(serit);
    h.y = innerHeight * ySira;
    h.s = kucuk;
  };

  // Fare: gözler takip eder.
  let fx = innerWidth / 2, fy = innerHeight / 2, fareSon = 0;
  addEventListener("pointermove", e => { fx = e.clientX; fy = e.clientY; fareSon = performance.now(); }, { passive: true });

  // Kaydırma hızı
  let sonY = scrollY, kaydirma = 0, sonKaydir = performance.now();
  addEventListener("scroll", () => { sonKaydir = performance.now(); }, { passive: true });

  // Bölümler: yenisine girince ya şerit değiştirir ya öne gelir.
  const gorulen = new Set();
  let sonOne = -1e9, sonBolum = null, ilk = true;
  const io = new IntersectionObserver(girdiler => {
    for (const g of girdiler) {
      if (!g.isIntersecting) continue;
      const id = g.target.id;
      if (id === sonBolum) continue;
      sonBolum = id;
      if (ilk) { ilk = false; continue; }
      olay(id);
    }
  }, { rootMargin: "-45% 0px -45% 0px" });
  const bolumleriBagla = () => document.querySelectorAll("main section[id], section[id], footer[id]").forEach(s => io.observe(s));
  bolumleriBagla();

  const one = (metin, sure = 2600) => {
    durum = "one"; durumBit = performance.now() + sure; sonOne = performance.now();
    h.x = innerWidth / 2; h.y = innerHeight * (mobil ? .42 : .46); h.s = 1;
    kavis = mobil ? 60 : 120;
    model?.ruh("happy");
    setTimeout(() => model?.numara(Math.random() < .5 ? "takla" : "don"), 380);
    balon.textContent = metin;
    setTimeout(() => balon.classList.add("gor"), 420);
  };
  const olay = id => {
    if (panelEl || document.hidden) return;
    const satir = satirlar[id];
    const simdi = performance.now();
    if (satir && !gorulen.has(id) && simdi - sonOne > 9000 && durum === "gez") {
      gorulen.add(id);
      one(satir);
    } else if (durum === "gez") {
      serit = 1 - serit; kavis = mobil ? 40 : 90; ySira = .3 + Math.random() * .3;
      model?.numara(Math.random() < .5 ? "don" : "zipla");
    }
  };

  // Açılışta selam: sağ alttan uçarak gelir, öne çıkar.
  setTimeout(() => { if (!panelEl) one(satirlar.selam || "Selam, ben Piko! Bir şey sorarsan sağ alttayım.", 3200); }, 1400);

  // Boşta numara
  let bosNumara = performance.now() + 7000;

  let son = performance.now(), raf = 0;
  const kare = now => {
    raf = requestAnimationFrame(kare);
    const dt = Math.min(.05, (now - son) / 1000); son = now;
    if (document.hidden) return;

    // kaydırma hızı
    const dy = scrollY - sonY; sonY = scrollY;
    kaydirma += ((dy / Math.max(dt, .001)) - kaydirma) * (1 - Math.exp(-dt * 8));

    if (durum === "one" && now > durumBit) {
      durum = "gez"; balon.classList.remove("gor"); model?.ruh("normal");
      serit = 1 - serit; kavis = mobil ? 50 : 110;
    }
    if (panelEl) {
      const r = panelEl.getBoundingClientRect();
      h.x = mobil ? r.right - W * kucuk * .45 : r.left + 8;
      h.y = r.top - W * kucuk * .32; h.s = kucuk;
      if (mobil) h.y = r.top - W * kucuk * .3;
    } else if (durum === "gez") {
      gezHedef();
      // kaydırırken sayfayla sürüklenir: hıza göre geride kalır
      h.y += sinir(-kaydirma * .06, -innerHeight * .12, innerHeight * .12);
    }

    // yay
    const k = durum === "one" ? 38 : 26, d = 2 * Math.sqrt(k) * .82;
    const kx = (h.x - p.x) * k - p.vx * d, ky = (h.y - p.y) * k - p.vy * d, ks = (h.s - p.s) * 60 - p.vs * 2 * Math.sqrt(60);
    p.vx += kx * dt; p.vy += ky * dt; p.vs += ks * dt;
    p.x += p.vx * dt; p.y += p.vy * dt; p.s += p.vs * dt;
    // uçuşta kavis: yatay yol alırken biraz yükselir
    const kalan = Math.abs(h.x - p.x);
    kavis *= Math.exp(-dt * 1.6);
    const yukari = kavis * Math.min(1, kalan / 300);

    const x = p.x, y = p.y - yukari;
    kap.style.transform = `translate3d(${(x - W / 2).toFixed(1)}px,${(y - W / 2).toFixed(1)}px,0) scale(${p.s.toFixed(3)})`;
    if (balon.classList.contains("gor")) {
      const bw = balon.offsetWidth, bh = balon.offsetHeight;
      const bx = sinir(x - bw / 2, 10, innerWidth - bw - 10), by = Math.max(10, y - (W * p.s) / 2 - bh + 4);
      balon.style.transform = `translate3d(${bx.toFixed(1)}px,${by.toFixed(1)}px,0)`;
    }

    if (model) {
      model.egil(p.vx, p.vy - kaydirma * .4);
      // bakış: fare yakın zamanda oynadıysa fareye, yoksa kaydırma yönüne
      if (now - fareSon < 4000) model.bak((fx - x) / 420, (fy - y) / 420);
      else model.bak(sinir(p.vx / 900, -1, 1), sinir(kaydirma / 1600, -1, 1));
      if (durum === "gez" && !panelEl && now > bosNumara && now - sonKaydir > 3000) {
        model.numara(["zipla", "don", "salla"][Math.floor(Math.random() * 3)]);
        bosNumara = now + 7000 + Math.random() * 5000;
        if (Math.random() < .35) { serit = 1 - serit; kavis = mobil ? 40 : 80; }
      }
    }
  };
  raf = requestAnimationFrame(kare);

  return {
    ruh(m) { bekleyenRuh = m; model?.ruh(m); },
    numara(n) { model?.numara(n); },
    panel(p2) {
      panelEl = p2;
      if (p2) { durum = "gez"; balon.classList.remove("gor"); model?.ruh("happy"); setTimeout(() => model?.ruh("normal"), 1400); model?.numara("salla"); }
    },
    yukle,
  };
}

/* ─────────── giriş ─────────── */
export function piko({ satirlar = {}, gez = true } = {}) {
  if (window.__piko) return;
  window.__piko = true;
  const st = el("style", "", { id: "pko-css" }); st.textContent = CSS; document.head.append(st);
  // Sayfanın en altındaki satır (Başa dön gibi) sağ alttaki düğmenin altında kalmasın
  if (gez) document.body.append(el("div", "pko-bosluk", { "aria-hidden": "true" }));
  const gezen = gez && !azalt.matches && webglVar() ? gezenKur(satirlar, import.meta.url) : null;
  sohbet(gezen);
}
