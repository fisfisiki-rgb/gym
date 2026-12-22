# SetTrack ve LifeQuest

[Antrenman günlüğü](https://fisfisiki-rgb.github.io/gym/) · [Günlük görevler](https://fisfisiki-rgb.github.io/gym/quest.html)

SetTrack'teki **Görevler** bağlantısından LifeQuest'i aç. Görev eklerken saatini, simgesini ve kaç altın kazandıracağını seç. [Bildirimler](https://fisfisiki-rgb.github.io/gym/quest.html#bildirimler) için zil simgesine dokun.

- Tamamladığın her görevden altın ve XP kazanırsın. Kolay görev 5, orta görev 10, zor görev 25 XP verir. Her 100 XP'de bir seviye atlarsın. Zorluk seçeneğinden önce kazanılan her tik 10 XP olarak kalır.
- Gün yerel saatle 04.00'te biter ve kutular o saatte sıfırlanır. Gece 00.10'da attığın tik bir önceki güne yazılır. Saati 04.00'ten önce olan görevler de önceki günün gecesine sayılır.
- Görev düzenlerken **Günler** satırından hangi günler tekrarlanacağını seç. O gün planlı olmayan görevler listenin altındaki **Bugün olmayan görevler** bölümünde durur, seri ve bildirim hesabına girmez. Hiç görevin olmadığı günler seriyi uzatmaz ama bozmaz da.
- Bir günün seriye sayılması için o günkü görevlerin en az %60'ını tamamla. Görev düzenlerken **Seri için zorunlu** seçeneğini işaretlersen seri o gün yalnızca zorunlu görevlerin tamamlanmasına bakar.
- Dükkânda kendi ödüllerini oluşturup altın harcayabilirsin. Tikini geri aldığında o görevin altını ve XP'si geri alınır. Bunun için yeterli altın gerekir.
- Bugün tamamladığın bir görevi silersen bugünkü altını ve XP'si geri alınır, önceki günlerin kazancı sende kalır. Silinen görevin adı, simgesi, yeteneği, eklenme ve silinme tarihi kaydındaki `archive` alanında saklanır.

## Karakter ve yetenekler

[Karakter](https://fisfisiki-rgb.github.io/gym/quest.html#karakter) ekranında Güç, Zekâ, Sağlık, Disiplin, Finans ve Karizma seviyelerini takip edebilirsin. Yetenek kartındaki **+** o yetenek için görev oluşturur. Kalem simgesiyle bir görevin yeteneğini değiştirebilirsin. Her tik zorluğuna göre genel seviyene XP kazandırır ve aynı XP seçili yeteneğe de işlenir. Her 50 XP’de yeteneğin seviye atlar.

- Eski görevler kimlik veya simgelerine göre eşlenir. Bilinmeyen veya daha önce silinmiş özel görevler Disiplin’e sayılır. Görev düzenlemek geçmiş XP dağılımını değiştirmez. Tiki geri alırsan o gün kazandığın yetenek XP’si de geri alınır.
- Seviye ödülleri `character.js` içindeki `collection` listesindedir. Açılan ödül kendiliğinden takılır, istersen **Koleksiyon** bölümünden başka bir zırh veya manzara seçersin.

| Tür | Açıldığı seviye |
|---|---|
| Zırh | Çelik Şövalye 1, Buz Şövalyesi 3, Altın Muhafız 5, Yıldız Şampiyonu 10, Kor Şövalyesi 15, Gölge Lordu 25 |
| Manzara | Gün Batımı 1, Yıldızlı Gece 4, Kar Vadisi 7, Bahar Sabahı 12, Yanardağ 20 |
| Unvan | Çırak 1, Gezgin 2, Kâşif 6, Kahraman 9, Usta 14, Efsane 18, Ölümsüz 30 |

## Bulut kaydı

Oyun verilerin varsayılan olarak yalnızca tarayıcında saklanır. Eşitlemeyi açmadan site verilerini silersen ilerlemeni kaybedersin.

1. İlerlemenin bulunduğu cihazda [Bulut](https://fisfisiki-rgb.github.io/gym/quest.html#bulut) sekmesini açıp **Bulut kaydını aç** düğmesine dokun. Son yedek tarihini kontrol et.
2. Kurtarma kodunu güvenli bir yere kaydet. Kodu bilen herkes kaydı okuyabilir, değiştirebilir ve silebilir. Kodu paylaşma. Kaybolursa bağlı cihazdan yeniden görüntüleyebilirsin. Bağlı cihazın da yoksa kurtarılamaz.
3. Diğer cihazda **Mevcut kaydı aç** alanına aynı kodu yapıştır. Onayladığında o cihazın yerel oyun verileri buluttakiyle değişir. Bildirim izinleri ve abonelikler eşitlenmez.
4. Açık uygulama değişikliklerini anında göndermeyi dener. Bağlantı geri geldiğinde, uygulamaya döndüğünde ve görünürken 30 saniyede bir yeniden kontrol eder. İki cihaz çevrimdışıyken değişiklik yaptıysa **Kayıtları karşılaştır** ile birini seç. Bulutta son iki sürüm tutulur.

**Bu cihazı ayır** yerel ilerlemeyi koruyup eşitlemeyi durdurur. **Buluttan sil** iki uzak sürümü de siler. Veriler tarayıcıda Web Crypto ile AES-GCM kullanılarak şifrelenir. Şifreleme anahtarı kurtarma kodudur ve sunucuya iletilmez. Bulut sunucusu ayrı bir Cloudflare Worker'dır. Kod ve dağıtım yapılandırması `cloud/` dizininde.

Bulut kullanmak istemezsen veya kalıcı bir arşiv almak istersen aynı sekmedeki **Yerel yedek (JSON)** kartından ilerlemeni dosya/metin olarak dışa aktarabilir ve başka bir cihaza geri yükleyebilirsin. Kurtarma kodu yerel JSON yedeğine dahil edilmez.


## Geliştirme

Derleme adımı yok. Depo kökünde bir statik HTTP sunucusu başlat (örneğin `python3 -m http.server 8000`) ve `http://localhost:8000/quest.html` adresini aç. Görevler ve dükkân `quest.js`, piksel çizimleri `art.js`, görünüm `quest.css` dosyasındadır.

## Telefon bildirimleri

1. Android'de Chrome ile LifeQuest'i aç. iPhone'da (iOS 16.4 ve sonrası) Safari'den **Paylaş → Ana Ekrana Ekle** seçeneğini kullan ve uygulamayı yeni simgeden aç. Ana ekran uygulamasının kayıt alanı Safari'den ayrı olabilir.
2. Zil simgesine dokun, **Bildirimleri aç** düğmesine bas ve izin ver.
3. **Test gönder** ile dene. Çift uyarı almamak için daha önce içe aktardığın takvim hatırlatmalarını ayrıca kaldır.

Web Push sayfa kapalıyken de çalışır. Cihazın internet bağlantısı, güç tasarrufu ve odak modu teslimatı etkileyebilir. Görevin saatini değiştirince veya erkenden tamamlayınca yeni plan bağlantı varsa otomatik olarak iletilir. Çevrimdışı değişiklik yaptıysan çevrimiçi olduğunda uygulamayı tekrar aç. Aynı saatteki görevler tek bildirimde gruplanır.

### Bildirim sunucusu

Cloudflare Worker her cihaz için ayrı bir Durable Object kullanır. Cihazın bildirim aboneliği, saat dilimi, görev saatleri, bu saatlerin haftanın hangi günlerinde tekrarlandığı ve tamamlanan saatler için atlanacak gün tutulur. Bildirim sunucusu görev adlarını almaz. **Bildirimleri kapat** seçeneği sunucudaki cihaz kaydını ve yerel bildirim önbelleğini siler. Yalnızca tarayıcı iznini geri alırsan sunucu geçersiz abonelik yanıtı aldığında kaydı temizler.

Sunucu kodu `push/` altında. Testler için `node --test push/*.test.js` çalıştır. Sunucuyu güncellemek için bu dizinde `pnpm install --frozen-lockfile` ve yetkili hesapla `pnpm exec wrangler deploy` kullan. GitHub Pages yalnızca ön yüzü dağıtır. Farklı bir adrese taşırken `alerts.js` içindeki sunucu adresini ve `push/worker.js` içindeki izinli kaynağı güncelle.
