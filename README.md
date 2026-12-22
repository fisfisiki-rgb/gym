# SetTrack ve LifeQuest

[Antrenman günlüğü](https://fisfisiki-rgb.github.io/gym/) · [Günlük görevler](https://fisfisiki-rgb.github.io/gym/quest.html)

SetTrack'teki **Görevler** bağlantısından LifeQuest'i aç. Görev eklerken saatini, simgesini ve kaç altın kazandıracağını seç. [Bildirimler](https://fisfisiki-rgb.github.io/gym/quest.html#bildirimler) için zil simgesine dokun.

- Tamamladığın her görevden altın ve 10 XP kazanırsın. Her 100 XP'de bir seviye atlarsın.
- Yerel saatle gece yarısında kutular sıfırlanır. Her gün en az bir görev tamamlayarak serini sürdürebilirsin.
- Dükkânda kendi ödüllerini oluşturup altın harcayabilirsin. Tikini geri aldığında o görevin altını ve XP'si geri alınır. Bunun için yeterli altın gerekir.

LifeQuest verileri kullandığın tarayıcının yerel depolama alanında tutulur. Cihazlar arasında eşitlenmez. Site verilerini silersen ilerlemen de silinir.

## Geliştirme

Derleme adımı yok. Depo kökünde bir statik HTTP sunucusu başlat (örneğin `python3 -m http.server 8000`) ve `http://localhost:8000/quest.html` adresini aç. Görevler ve dükkân `quest.js`, piksel çizimleri `art.js`, görünüm `quest.css` dosyasındadır.

## Telefona bildirim kurma

- **Sayfa kapalıyken** zil simgesine dokun, görevleri seç ve LifeQuest.ics dosyasını telefonunla eşitlenen takvime aktar. Takvim bildirimlerini aç ve uyarı zamanının “Etkinlik saatinde” olduğunu doğrula. Dosya cihazında oluşturulur. Her görev bir dakikalık, günlük tekrarlanan ve takvimde zamanı meşgul göstermeyen bir etkinliktir. Bugün tamamlanan veya saati geçen görevler yarın başlar.
- Takvim içe aktarımı tek seferliktir. İleride değiştirdiğin veya sildiğin görevleri takvimde de güncelle. Erken tamamlanan görevler için takvim uyarısı kendiliğinden iptal olmaz.
- **Sayfa açıkken** desteklenen tarayıcılarda bildirimlere izin verip test gönderebilirsin. Bu seçenek yalnızca tamamlanmamış görevler içindir. Kontrol sayfa çalışırken yapılır. Sayfa kapalıysa veya tarayıcı arka planda duraklatılırsa bildirim kaçabilir. İki yöntem birlikte kullanılırsa çift bildirim gelebilir.
