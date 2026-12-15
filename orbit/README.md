# Yörünge

2–4 kişilik ortak kaçış macerası. Birlikte köprü kurun, anahtarları bulun, sandıkları baskı plakalarına taşıyın, aynalarla ışığı yönlendirin, çanları sırayla çalın ve meşaleleri on saniye içinde iki ayrı oyuncuyla yakın. Çıkış açıldığında herkes geçide gidip etkileşime girmeli.

## Yerel çalıştırma

Depo kökünde Node 22 ile `npm ci`, `npm test`, `npm run build`. İki ayrı terminalde `node dist/yorunge/relay.cjs` ve `npm run preview`. http://localhost:4173/yorunge/ üzerinden girin. Quest için HTTPS gerekir. WASD, fare sürükleme, E ve R kullanılır. Mobilde çubuk, sürükleme ve bağlama göre işlem düğmesi vardır. VR'da sol çubuk yürütür, sağ çubuk döndürür, tetik nesneyi kullanır ve B konumu sıfırlar.

## Hesap ve odalar

Misafirler kodla veya açık odalar üzerinden oynar. Google Identity Services için web istemcisini https://yorunge.akts.tr kaynağına kaydedin. Sunucunun GOOGLE_CLIENT_ID ortam değişkenine herkese açık istemci kimliğini tanımlayın. Gizli anahtar gerekmez. Bu değişken olmadan Google girişi kapalıdır. Sunucu Google imzası, yayıncı, hedef kitle, zaman ve tek oturum değerini doğrular. Hesaplarda Google öznesinin özeti, benzersiz kullanıcı adı, sonraki ad değişim zamanı ve tamamlanan haritalar tutulur. Ad kayıt ve değişiminden sonra 24 saat beklenir. Tamamlanan haritalar cihazlar arasında taşınır. Süren oyun ve giriş oturumları bellektedir. Ses doğrudan WebRTC ile iletilir. TURN kurulmadığı için bazı ağlarda ses bağlanamayabilir.

## Yayın

Akts-Studio/akts-landing main → deploy.yml. Nginx /yorunge/ws üzerinden yerel oyun hizmetine bağlanır. Systemd StateDirectory kalıcı hesap dosyası içindir. Sunucu değişirse etkin odalar kapandıktan sonra süreci yeniden başlatın. Canlı test `GAME_URL=wss://yorunge.akts.tr/yorunge/ws npm test`. Oyuncuların tekrar bağlanması için koltuk iki dakika korunur.

Sculta 0.4.6 ile `python3 orbit/models/weaver.py` ve `sculta eval --scene --out public/yorunge/pilot.glb orbit/models/pilot.pipe` çalıştırın. Yazı tipleri Baloo 2 ve Nunito, simgeler Lucide.
