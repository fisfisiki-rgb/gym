# SetTrack ve LifeQuest

[Antrenman günlüğü](https://fisfisiki-rgb.github.io/gym/) · [Günlük görevler](https://fisfisiki-rgb.github.io/gym/quest.html)

SetTrack'teki **Görevler** bağlantısından LifeQuest'i aç. Görev eklerken saatini, simgesini ve kaç altın kazandıracağını seç. [Bildirimler](https://fisfisiki-rgb.github.io/gym/quest.html#bildirimler) için zil simgesine dokun.

- Tamamladığın her görevden altın ve 10 XP kazanırsın. Her 100 XP'de bir seviye atlarsın.
- Yerel saatle gece yarısında kutular sıfırlanır. Bir günün seriye sayılması için o günkü görevlerin en az %60'ını tamamla. Görev düzenlerken **Seri için zorunlu** seçeneğini işaretlersen seri yalnızca zorunlu görevlerin tamamlanmasına bakar.
- Dükkânda kendi ödüllerini oluşturup altın harcayabilirsin. Tikini geri aldığında o görevin altını ve XP'si geri alınır. Bunun için yeterli altın gerekir.

Görev adları, ödüller ve oyun ilerlemesi kullandığın tarayıcıda saklanır. Cihazlar arasında eşitlenmez. Site verilerini silersen ilerlemen de silinir.

## Geliştirme

Derleme adımı yok. Depo kökünde bir statik HTTP sunucusu başlat (örneğin `python3 -m http.server 8000`) ve `http://localhost:8000/quest.html` adresini aç. Görevler ve dükkân `quest.js`, piksel çizimleri `art.js`, görünüm `quest.css` dosyasındadır.

## Telefon bildirimleri

1. Android'de Chrome ile LifeQuest'i aç. iPhone'da (iOS 16.4 ve sonrası) Safari'den **Paylaş → Ana Ekrana Ekle** seçeneğini kullan ve uygulamayı yeni simgeden aç. Ana ekran uygulamasının kayıt alanı Safari'den ayrı olabilir.
2. Zil simgesine dokun, **Bildirimleri aç** düğmesine bas ve izin ver.
3. **Test gönder** ile dene. Çift uyarı almamak için daha önce içe aktardığın takvim hatırlatmalarını ayrıca kaldır.

Web Push sayfa kapalıyken de çalışır. Cihazın internet bağlantısı, güç tasarrufu ve odak modu teslimatı etkileyebilir. Görevin saatini değiştirince veya erkenden tamamlayınca yeni plan bağlantı varsa otomatik olarak iletilir. Çevrimdışı değişiklik yaptıysan çevrimiçi olduğunda uygulamayı tekrar aç. Aynı saatteki görevler tek bildirimde gruplanır.

### Bildirim sunucusu

Cloudflare Worker her cihaz için ayrı bir Durable Object kullanır. Cihazın bildirim aboneliği, saat dilimi, görev saatleri ve tamamlanan saatler için atlanacak gün tutulur. Görev adları cihazda kalır. **Bildirimleri kapat** seçeneği sunucudaki cihaz kaydını ve yerel bildirim önbelleğini siler. Yalnızca tarayıcı iznini geri alırsan sunucu geçersiz abonelik yanıtı aldığında kaydı temizler.

Sunucu kodu `push/` altında. Zamanlama testleri için `node --test push/schedule.test.js` çalıştır. Sunucuyu güncellemek için bu dizinde `pnpm install --frozen-lockfile` ve yetkili hesapla `pnpm exec wrangler deploy` kullan. GitHub Pages yalnızca ön yüzü dağıtır. Farklı bir adrese taşırken `alerts.js` içindeki sunucu adresini ve `push/worker.js` içindeki izinli kaynağı güncelle.
