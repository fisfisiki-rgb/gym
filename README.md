# SetTrack ve LifeQuest

[Antrenman günlüğü](https://fisfisiki-rgb.github.io/gym/) · [Günlük görevler](https://fisfisiki-rgb.github.io/gym/quest.html)

SetTrack'teki **Görevler** bağlantısından LifeQuest'i aç. Görev eklerken saatini, simgesini ve kaç altın kazandıracağını seç. Saatler planlama içindir, bildirim gönderilmez.

- Tamamladığın her görevden altın ve 10 XP kazanırsın. Her 100 XP'de bir seviye atlarsın.
- Yerel saatle gece yarısında kutular sıfırlanır. Her gün en az bir görev tamamlayarak serini sürdürebilirsin.
- Dükkânda kendi ödüllerini oluşturup altın harcayabilirsin. Tikini geri aldığında o görevin altını ve XP'si geri alınır. Bunun için yeterli altın gerekir.

LifeQuest verileri kullandığın tarayıcının yerel depolama alanında tutulur. Cihazlar arasında eşitlenmez. Site verilerini silersen ilerlemen de silinir.

## Geliştirme

Derleme adımı yok. Depo kökünde bir statik HTTP sunucusu başlat (örneğin `python3 -m http.server 8000`) ve `http://localhost:8000/quest.html` adresini aç. Görevler ve dükkân `quest.js`, piksel çizimleri `art.js`, görünüm `quest.css` dosyasındadır.
