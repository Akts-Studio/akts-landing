/* ═══════════════════════════════════════════════════════════════
   Piko'nun bildikleri. Yanıtların hepsi eymen.akts.tr ve akts.tr'de
   yazanlardan; yapay zekâ modeli yok, internete bir şey gönderilmiyor.
   Yeni bir konu eklemek için KONULAR'a bir nesne ekle:
     anahtar: aranan kelimeler (küçük harf, Türkçe harfler serbest)
     yanit:   Piko'nun cümleleri (dizi = ayrı paragraflar)
     liste:   isteğe bağlı maddeler
     bag:     isteğe bağlı [etiket, adres] düğmeleri
     sonra:   ardından önerilen sorular
   eymen.akts.tr ve akts.tr aynı dosyayı kullanır.
   ═══════════════════════════════════════════════════════════════ */

const MAIL = ["eymen@akts.tr", "mailto:eymen@akts.tr"];
const GITHUB = ["GitHub", "https://github.com/eymenaktas"];
const PORTFOLYO = ["Portfolyo", "https://eymen.akts.tr"];

export const KARSILAMA = {
  yanit: [
    "Selam, ben Piko! PaketSoft'un asistanıyım; burada Eymen'i ve yaptıklarını anlatıyorum.",
    "Ne merak ediyorsun?",
  ],
  sonra: ["Eymen kim?", "Neler yaptı?", "PaketSoft nedir?", "Hangi dilleri biliyor?", "Nasıl ulaşırım?"],
};

export const BILMIYORUM = {
  yanit: [
    "Bunu bilmiyorum, uydurmak da istemem.",
    "Eymen'e doğrudan yazabilirsin; ya da şunlardan birini sor.",
  ],
  bag: [MAIL],
  sonra: ["Neler yaptı?", "Hangi dilleri biliyor?", "Android uygulamaları", "Nasıl ulaşırım?"],
};

export const KONULAR = [
  {
    anahtar: ["selam", "merhaba", "hey", "slm", "mrb", "naber", "nasılsın", "günaydın", "iyi akşamlar", "hello"],
    yanit: ["Selam! İyiyim, sayfada geziniyorum. Eymen hakkında ne sormak istersin?"],
    sonra: ["Eymen kim?", "Neler yaptı?", "Nasıl ulaşırım?"],
  },
  {
    anahtar: ["piko", "sen kimsin", "sen nesin", "adın ne", "robot", "maskot", "bot musun", "yapay zeka mısın"],
    yanit: [
      "Ben Piko, PaketSoft'un maskotu ve mağaza panelindeki asistanıyım. Orada mağaza sahiplerine ciroyu, stoğu, siparişleri anlatıyorum.",
      "Burada ise Eymen'in rehberiyim. Yanıtlarım bu sitelerde yazanlardan geliyor; bilmediğim bir şeyi uydurmam.",
    ],
    bag: [["paketsoft.com", "https://paketsoft.com"]],
    sonra: ["PaketSoft nedir?", "Eymen kim?"],
  },
  {
    anahtar: ["eymen kim", "kimdir", "kim bu", "kendini tanıt", "tanıt", "nemy", "aktaş kim", "sahibi"],
    zayif: ["eymen", "hakkında"],
    yanit: [
      "Eymen Aktaş, internette Nemy. PaketSoft'un kurucusu, BlankReel'de developer. Web, Android ve makine öğrenmesiyle uğraşıyor; Akts Studio'nun arkasındaki kişi o.",
      "Kod yazmaya Minecraft sunucularında başladı. Bugün iki şeyin arasında gidip geliyor: Minecraft ve makine öğrenmesi.",
    ],
    bag: [PORTFOLYO],
    sonra: ["Neler yaptı?", "Nasıl çalışıyor?", "Minecraft geçmişi"],
  },
  {
    anahtar: ["paketsoft", "paket soft", "e-ticaret", "eticaret", "mağaza", "magaza", "online mağaza", "site kur", "mağaza aç"],
    yanit: [
      "PaketSoft, işletmelerin kendi online mağazasını açtığı e-ticaret altyapısı. Eymen kurucusu ve developer'ı.",
      "Ücretsiz alt alan adıyla başlanıyor, istenince kendi alan adına bağlanıyor.",
    ],
    liste: [
      "30 hazır sektör teması ve tasarım düzenleyici",
      "Sipariş, stok ve müşteri yönetimi",
      "Ödeme, kargo, muhasebe ve SMS dahil 66+ entegrasyon",
      "%0 satış komisyonu, kendi sunucusunda çalışıyor",
      "Next.js, React, TypeScript ve PostgreSQL ile yazıldı",
    ],
    bag: [["paketsoft.com", "https://paketsoft.com"]],
    sonra: ["Avantaj Depo nedir?", "Piko kim?", "BlankReel nedir?"],
  },
  {
    anahtar: ["avantaj", "avantajdepo", "avantaj depo", "referans", "müşteri"],
    yanit: [
      "Avantaj Depo, PaketSoft'un üzerinde yayında olan bir mağaza: elektrikli el aletleri, banyo, bahçe ve güvenlik ürünleri satıyor.",
      "Einhell, Bosch, VitrA, Grohe ve Kärcher dahil marka vitrinleri, kampanyalar ve mobilde alt menüyle barkodla arama var.",
    ],
    bag: [["avantajdepo.com", "https://avantajdepo.com"]],
    sonra: ["PaketSoft nedir?", "Neler yaptı?"],
  },
  {
    anahtar: ["blankreel", "blank reel", "video", "remotion", "tiktok", "shorts", "reels"],
    yanit: [
      "BlankReel kodla kısa video üreten bir API. Sahneleri JSON olarak gönderiyorsun; TikTok, Shorts ve Reels için hazır dikey video dönüyor. Eymen orada developer.",
    ],
    liste: ["Tek istekle render eden REST API ve hazır şablonlar", "n8n, Make ve Zapier ile otomasyon", "Ajanlar için MCP bağlantısı", "1080p, 60 FPS dikey video"],
    bag: [["blankreel.com", "https://blankreel.com"]],
    sonra: ["kare-kare nedir?", "Neler yaptı?"],
  },
  {
    anahtar: ["rol", "roller", "nerede çalışıyor", "çalışıyor mu", "iş yeri", "şu an", "ne iş yapıyor", "mesleği"],
    yanit: ["Bugün iki işin içinde:"],
    liste: ["PaketSoft: kurucu ve developer", "BlankReel: developer"],
    sonra: ["PaketSoft nedir?", "BlankReel nedir?", "Minecraft geçmişi"],
  },
  {
    anahtar: ["neler yaptı", "projeler", "proje", "işleri", "işler", "yaptıkları", "portfolyo", "ne yaptı", "uygulamalar", "çalışmalar", "kaç proje"],
    yanit: ["Kısaca şöyle; hangisini merak edersen adını yaz, anlatayım."],
    liste: [
      "Yayında: PaketSoft, Avantaj Depo, BlankReel, akts.tr, OyunHub",
      "Android: StudyTrack, MehtApp, Aktaş Fit",
      "Makine öğrenmesi: Türkçe spam modeli, HL-PULSE, MNIST, Alev",
      "Servis: Aktaş Mail",
      "Araçlar: kare-kare, Claude VR",
      "Donanım: elektrikli araç bataryası için soğutma",
    ],
    bag: [PORTFOLYO],
    sonra: ["Android uygulamaları", "Makine öğrenmesi", "Aktaş Mail nedir?"],
  },
  {
    anahtar: ["android", "mobil", "kotlin", "expo", "react native", "play store", "saat", "wear os", "galaxy watch"],
    zayif: ["uygulama", "telefon"],
    yanit: ["Üç Android uygulaması var:"],
    liste: [
      "StudyTrack: pomodoro, günlük hedef ve seri; widget'lar ve Galaxy Watch uygulaması",
      "MehtApp: reklamsız, hesapsız namaz vakti; Diyanet'in ilçe tablosu, internetsiz çalışıyor",
      "Aktaş Fit: tabağın fotoğrafından kalemleri ve gramı çıkarıyor; yağ yakarken kası korumak için",
    ],
    bag: [["studytrack.tr", "https://studytrack.tr"], ["ezan.akts.tr", "https://ezan.akts.tr"], ["fit.akts.tr", "https://fit.akts.tr"]],
    sonra: ["Hangi dilleri biliyor?", "Makine öğrenmesi"],
  },
  {
    anahtar: ["studytrack", "study track", "ders", "pomodoro", "çalışma takibi"],
    yanit: ["StudyTrack ders çalışma takibi: pomodoro, günlük hedef ve seri. Widget'ları ve Galaxy Watch uygulaması var. Expo ve React Native ile yazıldı."],
    bag: [["studytrack.tr", "https://studytrack.tr"]],
    sonra: ["Android uygulamaları"],
  },
  {
    anahtar: ["mehtapp", "mehtap", "ezan", "namaz", "vakit", "diyanet"],
    yanit: ["MehtApp reklamsız ve hesapsız bir namaz vakti uygulaması. Diyanet'in ilçe tablosunu kullanıyor, internetsiz çalışıyor, vakitler kilit ekranında da görünüyor."],
    bag: [["ezan.akts.tr", "https://ezan.akts.tr"]],
    sonra: ["Android uygulamaları"],
  },
  {
    anahtar: ["aktaş fit", "aktas fit", "fit", "kalori", "diyet", "spor", "yağ", "kas", "beslenme"],
    yanit: ["Aktaş Fit, yağ yakarken kası korumak için. Tabağın fotoğrafını çekiyorsun; kalemleri ve gramı fotoğraftan çıkarıyor."],
    bag: [["fit.akts.tr", "https://fit.akts.tr"]],
    sonra: ["Android uygulamaları"],
  },
  {
    anahtar: ["aktaş mail", "aktas mail", "mail uygulaması", "posta kutusu", "passkey", "postfix", "dovecot"],
    yanit: [
      "Aktaş Mail, Eymen'in kendi sunucusunda çalışan e-posta uygulaması. Passkey ile parolasız giriş, sandbox'ta açılan güvenli okuyucu ve anlık bildirim var.",
      "Spam'i Eymen'in yazdığı Türkçe spam modeli ayıklıyor. Kodu açık kaynak.",
    ],
    bag: [["mail.akts.tr", "https://mail.akts.tr"], ["Kaynak kod", "https://github.com/Akts-Studio/aktas-mail"]],
    sonra: ["Türkçe spam modeli", "Makine öğrenmesi"],
  },
  {
    anahtar: ["makine öğrenmesi", "makine", "öğrenme", "ml", "yapay zeka", "yapay zekâ", "ai", "derin öğrenme", "model", "pytorch", "numpy", "tensör"],
    yanit: [
      "İşinin diğer yarısı makine öğrenmesi. Bir kavramı anladığını düşününce onu önce yalnız NumPy ile yeniden yazıyor, sonra PyTorch'a geçiyor.",
    ],
    liste: [
      "Türkçe spam modeli: %97,1 doğruluk, Aktaş Mail'de üretimde",
      "HL-PULSE: EKG'den aritmi sınıflandırma, macro F1 0,83, TEKNOFEST 2026",
      "MNIST: MLP ve CNN karşılaştırması, %99,41 test",
      "Alev: sıfırdan eğitilmiş küçük kodlama modelleri",
    ],
    sonra: ["HL-PULSE nedir?", "Alev nedir?", "Türkçe spam modeli"],
  },
  {
    anahtar: ["spam", "türkçe spam", "onnx", "sınıflandırıcı"],
    yanit: ["Türkçe e-postalar için spam sınıflandırıcı. Test setinde %97,1 doğruluk; ONNX olarak dağıtılıyor ve Aktaş Mail'de üretimde çalışıyor. Mail sunucusu spam alınca yazdı."],
    bag: [["Kaynak kod", "https://github.com/Akts-Studio/turkce-spam-modeli"]],
    sonra: ["Aktaş Mail nedir?", "Makine öğrenmesi"],
  },
  {
    anahtar: ["hl-pulse", "hl pulse", "hlpulse", "pulse", "ekg", "aritmi", "kalp", "teknofest", "saliency"],
    yanit: ["HL-PULSE, 12 derivasyonlu EKG'den aritmi sınıflandırıyor ve saliency haritasıyla modelin nereye baktığını gösteriyor. macro F1 0,83. TEKNOFEST 2026 için yapıldı."],
    bag: [["Kaynak kod", "https://github.com/eymenaktas/TeknoAIHL-Pulse"]],
    sonra: ["Makine öğrenmesi"],
  },
  {
    anahtar: ["mnist", "rakam", "cnn", "mlp", "gradio"],
    yanit: ["MNIST projesinde aynı veride MLP ile CNN'i karşılaştırıyor; CNN test setinde %99,41. Gradio ile canlı demosu var."],
    bag: [["Kaynak kod", "https://github.com/eymenaktas/mnist-rakam-tanima"]],
    sonra: ["Makine öğrenmesi"],
  },
  {
    anahtar: ["alev", "alevpython", "alevweb", "kodlama modeli", "küçük model"],
    yanit: ["Alev, Eymen'in sıfırdan eğittiği küçük kodlama modelleri: AlevPython ve AlevWeb. Yanında ateş maskotlu bir komut satırı aracı var."],
    bag: [["Kaynak kod", "https://github.com/eymenaktas/alev"]],
    sonra: ["Makine öğrenmesi"],
  },
  {
    anahtar: ["kare-kare", "karekare", "kare kare", "skill", "claude code", "tts", "whisper", "ffmpeg"],
    yanit: ["kare-kare, HTML sahnelerinden sese kilitli, kare kare video üreten bir Claude Code skill'i. Sesi TTS ile yazdırıyor, Whisper ile hizalıyor, ffmpeg ile birleştiriyor."],
    bag: [["Kaynak kod", "https://github.com/eymenaktas/karekare"]],
    sonra: ["Claude VR nedir?", "BlankReel nedir?"],
  },
  {
    anahtar: ["claude vr", "vr", "quest", "meta quest", "sanal gerçeklik", "hey claude", "sesli"],
    yanit: ["Claude VR, Meta Quest için sesli Claude Code: dikte, sesli yanıt ve “Hey Claude”, oyun oynarken bile çalışıyor. Resmî değil, bir topluluk projesi."],
    bag: [["Kaynak kod", "https://github.com/eymenaktas/claude-vr"]],
    sonra: ["kare-kare nedir?"],
  },
  {
    anahtar: ["batarya", "soğutma", "arduino", "donanım", "elektrikli araç", "pompa", "sensör", "c++"],
    yanit: ["Elektrikli araç bataryası için pompalı otomatik soğutma. Aynı işi klasik kontrolle ve makine öğrenmesiyle yapan Arduino kodu var."],
    bag: [["Kaynak kod", "https://github.com/eymenaktas/batarya-sogutma"]],
    sonra: ["Makine öğrenmesi", "Neler yaptı?"],
  },
  {
    anahtar: ["oyunhub", "oyun hub", "oyun", "oyunlar"],
    yanit: ["OyunHub, en çok oynanan 20 oyunluk Türkçe bir portal; oyunların bir kısmını Eymen sıfırdan yazdı."],
    bag: [["oyun.akts.tr", "https://oyun.akts.tr"]],
    sonra: ["Minecraft geçmişi", "Neler yaptı?"],
  },
  {
    anahtar: ["akts", "akts.tr", "akts studio", "stüdyo", "studio", "n8n"],
    yanit: [
      "Akts Studio, Eymen'in tek kişilik stüdyosu. akts.tr yayındaki uygulamaları, siteleri ve servisleri tek yerde topluyor.",
      "Orada MehtApp, StudyTrack ve Aktaş Fit'in yanında Aktaş Mail, BlankReel ve iş akışı otomasyonu için n8n var. Site React, Vite ve TypeScript ile yazıldı; main'e her push'ta otomatik yayına çıkıyor.",
    ],
    bag: [["akts.tr", "https://akts.tr"], ["Akts Studio", "https://github.com/Akts-Studio"]],
    sonra: ["Android uygulamaları", "Aktaş Mail nedir?"],
  },
  {
    anahtar: ["minecraft", "trprac", "wrus", "plugin", "eklenti", "sunucu kur", "practice", "java"],
    yanit: [
      "Kod yazmaya Minecraft sunucularında başladı. TrPrac'ı sıfırdan kurup yönetti: oyun modları, queue ve maç sistemi, ekip ve altyapı.",
      "wrus.net'in developer ekibinde plugin ve oyun içi sistemler yazdı. Bir sunucuyu ayakta tutmanın koddan çok daha fazlası olduğunu orada öğrendi.",
    ],
    sonra: ["Hangi dilleri biliyor?", "Eymen kim?"],
  },
  {
    anahtar: ["dil", "diller", "beceri", "yetenek", "teknoloji", "stack", "ne biliyor", "bildikleri", "programlama", "kod", "framework", "typescript", "python", "react", "next.js", "nextjs"],
    yanit: ["Bildikleri ve kullandıkları:"],
    liste: [
      "Web: TypeScript, JavaScript, React, Next.js, Vite, Tailwind CSS, GSAP, three.js",
      "Android: Kotlin, Jetpack Compose, Expo, React Native, Wear OS",
      "Makine öğrenmesi: Python, PyTorch, NumPy, ONNX, Jupyter, Gradio",
      "Sunucu: Node.js, PostgreSQL, MySQL, Redis, Postfix, Dovecot, Docker, Linux, GitHub Actions",
      "Minecraft: Java ve eklenti geliştirme",
      "Video: Remotion, ffmpeg; donanımda Arduino ve C++",
    ],
    alt: "GitHub'daki depolarında en çok HTML, TypeScript, CSS ve Python var.",
    sonra: ["Neler yaptı?", "Nasıl çalışıyor?"],
  },
  {
    anahtar: ["nasıl çalışıyor", "süreç", "yöntem", "nasıl yapıyor", "vibe", "vibe coder", "çalışma şekli"],
    yanit: ["Çoğu iş aynı yoldan geçiyor:"],
    liste: [
      "Önce kendi ihtiyacı: mail sunucusu spam alınca Türkçe spam modelini yazdı",
      "Hızlı dene: AI ile hızlıca bir sürüm çıkarıyor, çalışanı tutuyor",
      "Ölç: modeli test setinde, siteyi gerçek ekranlarda deniyor",
      "Kendi sunucusunda yayınla: main'e her push GitHub Actions ile yayına çıkıyor",
    ],
    sonra: ["Hangi dilleri biliyor?", "Neler yaptı?"],
  },
  {
    anahtar: ["iletişim", "ulaş", "ulaşırım", "mail", "e-mail", "email", "yaz", "discord", "teklif", "iş birliği", "işbirliği", "freelance", "proje yaptır", "çalışalım", "fiyat", "numara", "telefon numarası", "yazabilir"],
    yanit: ["En hızlısı mail. Bir fikrin varsa yaz; Discord'da da nemy olarak bulunuyor."],
    bag: [MAIL, ["Discord", "https://discord.com/users/1507392064206278919"], GITHUB],
    sonra: ["Neler yaptı?", "PaketSoft nedir?"],
  },
  {
    anahtar: ["github", "repo", "kaynak kod", "açık kaynak", "open source"],
    yanit: ["Açık kaynak işleri GitHub'da; kişisel hesabı eymenaktas, stüdyo hesabı Akts Studio."],
    bag: [GITHUB, ["Akts Studio", "https://github.com/Akts-Studio"]],
    sonra: ["Makine öğrenmesi", "Neler yaptı?"],
  },
  {
    anahtar: ["nerede yaşıyor", "nereli", "şehir", "istanbul", "konum", "nerede"],
    yanit: ["İstanbul'da. Sayfadaki saat de İstanbul saati."],
    sonra: ["Nasıl ulaşırım?"],
  },
  {
    anahtar: ["teşekkür", "sağol", "sağ ol", "eyvallah", "tşk", "thanks", "süper", "harika", "güzel"],
    yanit: ["Rica ederim! Başka bir şey merak edersen buradayım."],
    sonra: ["Neler yaptı?", "Nasıl ulaşırım?"],
  },
];

/* ─────────── eşleştirme ─────────── */
const HARF = { ç: "c", ğ: "g", ı: "i", İ: "i", ö: "o", ş: "s", ü: "u", â: "a", î: "i", û: "u" };
export const sade = s => String(s || "").toLocaleLowerCase("tr-TR")
  .replace(/[çğıİöşüâîû]/g, c => HARF[c] || c)
  .replace(/[^a-z0-9.+#\- ]+/g, " ").replace(/\s+/g, " ").trim();

const HAZIR = KONULAR.map(k => ({ k, a: [...new Set(k.anahtar.map(sade))], z: (k.zayif || []).map(sade) }));
const kac = w => w.replace(/[.+#\-]/g, m => "\\" + m);

export function bul(soru) {
  const s = " " + sade(soru) + " ";
  if (s.trim().length < 2) return BILMIYORUM;
  let en = null, enP = 0;
  for (const { k, a, z } of HAZIR) {
    let p = 0;
    for (const w of a) {
      // kelime başından eşleşme: "dilleri" "diller"i bulur. Üç harf ve kısası
      // tam kelime olmalı ("kas" "kasım"ı, "ml" "mlp"yi bulmasın).
      const son = w.length <= 3 ? "(?![a-z0-9])" : "";
      if (new RegExp(`(^|[^a-z0-9])${kac(w)}${son}`).test(s)) p += 2 + w.split(" ").length + (w.length > 6 ? 1 : 0);
      else if (w.length > 5 && s.includes(w)) p += 1;
    }
    for (const w of z) if (s.includes(w)) p += 1;
    if (p > enP) { enP = p; en = k; }
  }
  return enP >= 2 ? en : BILMIYORUM;
}
