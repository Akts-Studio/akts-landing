# Yörünge

İki ile dört oyuncu için ortak gökyüzü gözlemevi. Ana adada bir ekip üyesi sinyali okur, bir başkası paneldeki kurala göre 1–6 arasından seçer. Her hamlede görevler sırayla değişir. Dördüncü aşamalarda ipucu arka panodadır. Sağ duvardaki harita ilerlemeyi gösterir. Yanlış seçim bir adım geri götürür. Bağlantı kopunca koltuk iki dakika korunur. Seferler bellekte tutulur.

## Çalıştırma

Depo kökünde Node 22 ile `npm ci`, `npm test`, `npm run build`. Ayrı terminallerde `node dist/yorunge/relay.cjs` ve `npm run preview`. Yerelde http://localhost:4173/yorunge/ adresini aç. Quest için HTTPS gerekir. Oyuna girdikten sonra VR düğmesini kullan. Sol çubuk yürütür, sağ çubuk 30 derece döndürür, tetik seçim yapar. Masaüstünde WASD, fareyle sürükleme, 1–6, boşluk ve R kullanılabilir.

Sculta 0.4.6 ile model üretmek için `python3 orbit/models/weaver.py` ve her model için `sculta eval --scene --out public/yorunge/pilot.glb orbit/models/pilot.pipe` biçimini kullan. AKTS Studio UI tema değişkenleri public/yorunge/akts.css içinde.

## Yayın

Mevcut akts.tr Actions yayını statik dosyalarla Node paketini birlikte gönderir. Node hizmeti yalnız 127.0.0.1:8876 üzerinde çalışır. Nginx /yorunge/ws yolunu iletir, relay.cjs için HTTP erişimini kapatır. Canlı sunucu testini `GAME_URL=wss://yorunge.akts.tr/yorunge/ws npm test` ile çalıştır. Oyun süreci yeniden başladığında odalar kapanır. WebRTC sesi eşler arasındadır. Mikrofon varsayılan olarak kapalıdır. TURN olmadan bazı ağlarda ses bağlantısı kurulamayabilir.
