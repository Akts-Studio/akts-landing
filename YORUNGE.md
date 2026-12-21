# Yörünge yayını

Kaynak, testler ve modeller [Akts-Studio/yorunge](https://github.com/Akts-Studio/yorunge) deposundadır.
Bu depo yalnızca GitHub Actions'ın üretip doğruladığı `sunucu/yorunge.zip` paketini dağıtır. Paketi elle düzenlemeyin.

1. Yörünge deposunda main dalındaki Build Yörünge çalışmasının başarılı olduğunu ve commit kimliğini doğrulayın.
2. Özel deponun Releases sayfasından bu commit için üretilen `yorunge.zip` dosyasını indirip `sunucu/yorunge.zip` konumuna koyun. Paketin kökünde index.html, play.js ve relay.cjs bulunur.
3. Bu depoda `npm run build` çalıştırıp `dist/yorunge` ile oyunun doğrulanmış derlemesini karşılaştırın.
4. Paketi main üzerinden yayımlayın. Sunucu kodu değiştiyse açık odaları kesmeden yeni sürüme geçin. HTTPS ve WebSocket bağlantılarını doğrulayın.

[73ed5d9 paketi](https://github.com/Akts-Studio/yorunge/releases/tag/game-73ed5d97288f-1)
