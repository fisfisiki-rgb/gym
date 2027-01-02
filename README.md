# SetTrack ve LifeQuest

[Antrenman günlüğü](https://fisfisiki-rgb.github.io/gym/) · [Günlük görevler](https://fisfisiki-rgb.github.io/gym/quest.html)

SetTrack'teki **Görevler** bağlantısından LifeQuest'i aç. Görev eklerken saatini, simgesini ve kaç altın kazandıracağını seç. [Bildirimler](https://fisfisiki-rgb.github.io/gym/quest.html#bildirimler) için zil simgesine dokun.

- Tamamladığın her görevden altın ve XP kazanırsın. Kolay görev 5, orta görev 10, zor görev 25 XP verir. İlk seviye 100 XP ister, sonraki her seviye bir öncekinden 20 XP fazlasını. Eğri değişmeden önceki kayıtlar seviyesini korur. Zorluk seçeneğinden önce kazanılan her tik 10 XP olarak kalır.
- Gün yerel saatle 04.00'te biter ve kutular o saatte sıfırlanır. Gece 00.10'da attığın tik bir önceki güne yazılır. Saati 04.00'ten önce olan görevler de önceki günün gecesine sayılır.
- Görev düzenlerken **Tekrarlayan** (belirli günler veya **Her gün / Hafta içi / Hafta sonu**) ya da **Tek seferlik** görev seçebilir, kısa not ekleyebilir ve **Hedef adet** (örneğin 8 bardak su) tanımlayarak satır içindeki `− / +` sayacıyla adım adım ilerleyebilirsin. Tamamlanmayan tek seferlik görevler ertesi güne devreder, tamamlananlar ertesi gün arşive taşınır.
- Saat alanı isteğe bağlıdır; saatsiz görevler gün içinde istediğin zaman yapılabilir. Saatli görevlerde **Bu görev için bildirim gönder** seçeneğini kapatarak tek tek görevleri susturabilirsin. Bugün yapamayacağın bir görevi düzenleyiciden **Bugün atla** ile bugünün listesinden kaldırıp istersen **Geri al** ile döndürebilirsin. **Bugün olmayan görevler** altındaki **Bugün yap** düğmesi, programını değiştirmeden bir görevi yalnızca o günün listesine alır.
- **Planla** ile önceliklerini seçip her biri için ne zaman başlayacağını yaz. **Tek tek** görünümü önce bu görevleri, sonra zorunlu görevleri ve saati gelmiş işleri gösterir. **Başka görev** yalnızca görünümü değiştirir. **Filtre** menüsü dar ekranlarda biten, kalan, zorunlu ve yeteneğe göre gruplandırılmış görevleri açar.
- Görev listesinde canlı günlük hedef çubuğunu, hızlı filtreleri (Tümü, Kalan, Biten, Zorunlu ve yetenek bazlı), yaklaşan **Sıradaki** görev vurgusunu ve 2+ gün üst üste yapılan görevlerdeki seri rozetini görebilirsin.
- Ana listeye 60 dönüşümlü görev ile 20 ve 60 dakikalık iki ders görevi eklenir. Güç, Zekâ, Sağlık, Disiplin, Finans ve Karizma için her gün ikişer görev görünür. Yeni kayıtta cuma günleri 18, diğer günlerde 19 ana görev olur. Her yetenekte yedi görev haftada yalnızca bir gün gelir, böylece her gün farklı bir karışım ve en az bir zor görev çıkar. Yeni görevler mevcut kaydına ilk açılışta bir kez ve o günden başlayarak eklenir. O günün seri hedefi yükselmez, kazandığın tam gün bonusu korunur. Ertesi günden itibaren seri hedefin yeni toplam üzerinden işler. İstediğin görevi düzenleyebilir, atlayabilir veya silebilirsin.
- **Antrenman yap** cuma günleri otomatik olarak programdan çıkar. O gün seri hedefine ve tam gün bonusuna dahil edilmez, antrenman bildirimi gelmez. Diğer günlerin değişmez. Cuma gününü geri eklemek için görev düzenleyicisinde **Cum** seçeneğini işaretle. Görevi o gün **Bugün olmayan görevler** altında bulabilirsin.
- **Hazır görevlerden ekle** düğmesi 149 görev ve 9 paket içeren kütüphaneyi açar. Arama kutusunda Türkçe karakter kullanmadan da görev adını, notunu veya adımlarını bulabilirsin. **Bugün başla** her saatte seçili gelir. İlk görev seçtiğin gün görünür, sonra haftalık programı izler. Tek istisna, cuma başlatırsan cumartesi görünen **Antrenman yap** görevidir. İstediklerini tek tek veya paket olarak seçip bugün ya da yarın başlayacak şekilde ekle. Pencere, seçimin seri hedefini nasıl değiştireceğini eklemeden önce gösterir. Görevler `library.js` dosyasındadır.
- **Günün turu** üç kısa adımdır. **Planla** ile en çok üç öncelik seç ve ne zaman başlayacağını yaz. Seçtiklerin listenin başına geçer. **Odaklan** ile en az 5 dakikalık bir seans kaydet. Saat 17.00’den sonra **Günü kapat** ile gününü puanla, engeli seç ve yarın için yanıtını yaz. Yanıtın ertesi sabah planlarken karşına çıkar. Üç adım bitince 10–60 altınlık **günün sandığı** açılır. Listenin üstündeki düğme sıradaki adımı gösterir: gündüz **Planla**, akşam **Günü kapat**, üç adım bitince **Sandığı aç**.
- Kaydettiğin odak seansının her 5 dakikası 1 altın ve 2 XP verir. Günde ilk 120 dakika ödüllüdür. Seanslar görev sayılmaz, seri hedefini ve boss'un canını etkilemez. Odak dakikaların 20 bölümlük **Yedi Fener** hikâyesini açar. Bölümler `tale.js`, günün turu `ritual.js` dosyasındadır.
- Geçmiş sekmesinde **Analiz** altındaki **Alışkanlıkların ve görevlerin** bölümü, uygulamada uzun kaldığın, seans yaptığın ve planladığın günlerdeki görev tamamlama oranını diğer günlerle karşılaştırır. Her iki gruptan en az 5 gün gerekir. Ekran süresi yalnızca o cihazda tutulur, eşitlenmez.
- Her gün dört **yan görev** çekilir (ikisi kolay, ikisi orta). Altın ve XP kazandırır ama seriye, tam gün bonusuna ve bildirimlere etki etmez. Beğenmediğin görevi günde en fazla üç kez değiştirebilirsin.
- Bir günün seriye sayılması için kaç ana görev bitireceğini hedef çubuğundaki ayar düğmesinden sen seçersin: günün görevlerinin bir **yüzdesi** (%10–100) ya da sabit bir **görev sayısı**. Başlangıç değeri %60'tır. Değişiklik bugünden itibaren geçerlidir, geçmiş günlerin sonucu değişmez. Zorunlu görev olan günlerde yalnızca zorunlulara bakılır. En az 2 planlı görevin olduğu bir günde hepsini bitirirsen **Tam Gün Bonusu** (+15 altın, +20 XP) kazanırsın.
- Dükkânda kendi ödüllerini oluşturup düzenleyebilir, aldıklarını **Çantam** bölümünde tutup kullandığında işaretleyebilirsin. Ayrıca 150 altına **Seri Koruma** (hedef tutmayan günde otomatik devreye girer, en fazla 3 stok, üst üste kaçan günlerin tamamına yetmiyorsa harcanmaz) ve altınla özel zırh/manzara açabilirsin. Tikini geri aldığında o görevin (ve varsa tam gün bonusunun) altını ve XP'si geri alınır.
- Bugün tamamladığın bir görevi silersen bugünkü altını ve XP'si geri alınır, önceki günlerin kazancı sende kalır. Silinen görevin adı, simgesi, yeteneği, eklenme ve silinme tarihi kaydındaki `archive` alanında saklanır.

## Rütbe

Rütbe, son 30 günde ne kadar düzenli olduğunu gösterir. Puan seni yükseltir, sicil o rütbede tutar. 13 basamak vardır: Teğmen’den İmparator’a.

- **Puan.** Seri hedefini tuttuğun gün 10–16, tam gün 5, 1 saat ders 22, 20 dakika ders 8 puan getirir. Hedefin tutmadığı gün 35–95, yapılmayan 20 dakikalık ders 12 puan götürür. Kaçan hedef puanı rütbenin taban puanının altına indirmez ve tek başına rütbe düşürmez.
- **Kreatin, diş ve İngilizce.** Biri bir gün bile kaçarsa bir rütbe düşersin. Her biri ayrı sayılır: ikisi kaçarsa iki, üçü kaçarsa üç rütbe. Puanın yeni rütbenin tabanına iner. Dinlenme günü de buna dahildir, yalnızca hastalık izni korur. İşaretlemediğin gün yapılmamış sayılır. Bu üç görev atlanamaz ve ertelenemez. İngilizce görevini elle işaretleyemezsin, ders bitince uygulama işaretler.
- **Sicil.** Hedefin tutmuş ve kırmızı çizgin kaçmamışsa gün temizdir. Kreatin, diş fırçalama, İngilizce kalıbı ve mühürlediğin görevler kırmızı çizgidir. Terfi için puan yetmez, son 30 gündeki eksik gün sayın da yeni rütbenin sınırını aşmamalı. Günde en fazla bir basamak yükselirsin.
- **İhtar ve savunma.** Mühürlü görevin kaçarsa ya da eksik günler sınırı aşarsa rütben hemen düşmez, 7 günlük savunma başlar. Toparlarsan kalırsın, toparlayamazsan bir basamak inersin. 14 gün üst üste temiz geçersen sicil silinir.

  | Rütbe | 30 günde en çok eksik gün | Savunmada temiz gün | 30 günde dinlenme |
  | --- | --- | --- | --- |
  | Teğmen – Yüzbaşı | 15 | 4 / 7 | yok |
  | Binbaşı – Albay | 10 | 5 / 7 | 1 gün |
  | Tuğgeneral – Orgeneral | 6 | 6 / 7 | 2 gün |
  | Mareşal – İmparator | 3 | 7 / 7 | 3 gün |

- **İzin.** Karakter sayfasındaki **İzin bildir** ile son 30 günde hasta olduğun günleri sonradan da yazabilirsin. Dinlenme emrini yarın için ya da saat 12.00’ye kadar bugün için verirsin. Seri ve sicil izinli günleri saymaz, bildirim gelmez. Dinlenme gününde kreatin, diş ve İngilizce yine istenir ve hatırlatılır. Hastalık izninde harcanan Seri Koruma geri gelir.
- **Terfi beratı.** Her yeni rütbe kendi sayfasıyla gelir: emrindeki kişi sayısı, yeni yetkin, sorumluluğun ve daha önce yazdıysan kendine ödülün. Binbaşı, Tuğgeneral, Mareşal ve İmparator olurken istersen yemin edersin. İhtar ve düşüş de hangi günlerin buna yol açtığını yazar.
- **Karargâh.** Her rütbe LifeQuest’te bir yetki açar: Birlik adı, Sancak, Demir Mühür, Dinlenme emri, Kurmay raporu, Haftanın emri, İkinci mühür, Günlük emir, Kişisel sefer, Nişan, Mühürlü mektup, Kanunname, Taç. Rütben düşerse yetki askıya alınır, yazdıkların silinmez. Rütbe altın vermez, eskiden açık olan hiçbir özelliği kilitlemez.
- **Teftiş.** Tuğgeneral’den itibaren haftada bir akşam, o gün işaretlediğin bir görevin gerçekten yapılıp yapılmadığı sorulur. Yapılmadıysa işareti oradan geri alırsın.
- **Hizmet defteri** terfilerini, düşüşlerini, ihtarlarını, kazandığın savunmaları, yeminlerini, nişanlarını, kişisel seferlerini ve beş madalyayı tutar. Rütbe kartında o rütbedeki kaçıncı günün olduğu yazar.

Bu düzen geldiğinde mevcut rütbeler korundu, sicil o gün boş başladı. Kurallar `napoleon.js`, ekranlar `command.js`, yetkilerin listesi `napoleon-rights.js` dosyasındadır. İzinler `lifequest.v1` kaydında `leave`, yazdıkların `command` alanında saklanır, ikisi de buluta ve JSON yedeğine girer. Kuralları doğrulamak için `node --test rank.test.js` çalıştır.

## Ordu

**Ordu** sayfası, rütbene denk gelen birliğin ordugâhıdır. Teğmenken 30 kişilik bir takımın vardır, Tümgeneralken 10.000 kişilik bir tümenin, İmparatorken 600.000 kişilik bir ordun. Rütbe düşerse birlik de küçülür.

- **Sahne** üç boyutlu çizilir. Parmağınla sağa sola kaydır, konuşmak için birine veya listedeki adına dokun. Günün saati, mevsim ve sancağının rengi sahneye yansır. Büyük birliklerde bir figür birden çok askeri temsil eder, oranı köşede yazar. Üç boyutlu çizim desteklenmiyorsa liste ve konuşmalar yine çalışır.
- **Karargâhın.** 13 kişi rütben yükseldikçe katılır: Teğmenken Başçavuş Morel, trampetçi Luc ve er Dupin, sonra kantinci, cerrah, levazımcı, kurmay ve diğerleri. Ayrıca her gün ateşin başına bir derdi olan üç farklı er gelir. Yardım ettiğin er birkaç gün sonra sonucunu anlatmaya dönebilir.
- **Neye göre konuşurlar?** Dünkü kreatinine, dişine, İngilizce dersine, temiz veya eksik gününe, serine, rekoruna, savunmana, hata payının bitmesine, yaklaşan terfine, düşüşüne, iznine, yokluğuna, sürekli atladığın göreve, zayıf gününe, haftalık oranına, altınına, seviyelerine, mevsime, saate ve yeminine bakarlar. Bilmedikleri şeyi söylemezler.
- **Tekrar etmezler.** Her kişi elindeki sözleri kendine özgü bir sırayla söyler, hepsi bitmeden aynısına dönmez. Senin cevapların da her seferinde değişir. Herkesin kendi derdi, anısı, tavsiyesi ve ordugâhtaki diğerleri hakkında fikri vardır. Sorduğu soruya verdiğin cevabı günler sonra hatırlatabilir.
- **Kişiliğin** verdiğin cevaplardan çıkar: dürüst, kararlı, sert, merhametli, gururlu, esprili, bahaneci veya alçakgönüllü. Askerler sana ona göre davranır, söylediğin söz başka birinin ağzından geri gelebilir.
- **Güven** herkeste ayrıdır. Asıl iş kazandırır: temiz gün artırır, eksik gün azaltır. Bir kişiden konuşarak günde en çok 7 puan gelir. Güven 25, 40, 58, 72 ve 86 olunca kişinin hikâyesinin yeni bölümü açılır.
- **Söz vermek.** Birine bugünkü bir görevin için söz verebilirsin. Yaparsan güveni 8 artar, yapmazsan 10 azalır, izinli günde söz düşer. Süresi dolmamış söz Bugün sayfasında yazar.
- **Yetenek sınaması.** Bazı cevapların yanında yetenek seviyen ve başarı ihtimalin yazar. Seviyen yetiyorsa kesin başarırsın.

Konuşmalar yapay zekâyla üretilmez, hazır yazılmıştır ve kayıttaki bilgilerle dolar. Bu yüzden internetsiz çalışır ve verilerin bir yere gönderilmez. Konuşmak altın veya XP vermez. Sahne `army-view.js` ve `army-model.js`, kişiler `army-cast.js`, metinler `army-words.js` ve `army-words-more.js`, kurallar `army-talk.js`, sayfa `army.js` dosyasındadır. Hafıza `lifequest.v1` kaydının `army` alanında saklanır, buluta ve JSON yedeğine girer. Kuralları doğrulamak için `node --test army.test.js` çalıştır.

## Napolyon · İmparatorluk Yolu

[Seferi aç](https://fisfisiki-rgb.github.io/gym/napoleon.html) veya [Talim Meydanı’nda](https://fisfisiki-rgb.github.io/gym/napoleon.html#talim) doğrudan bir muharebe seç. Oyun 1785–1815 döneminden esinlenen 10 bölüm, 7 muharebe ve 8 farklı son içerir. Kararların tarihin akışını değiştirebilir. Sol üstteki taç ana menüyü açar.

- **Taktik masası** tek bir cephede birlik seçimi, yedek yerleştirme ve üç cephede diziliş soruları sunar. Cevaptan sonra güç ve puanları karşılaştırabilirsin. Sorular seferle aynı kuralları kullanır. Sefer kaydını veya günlük hakkını etkilemez.
- **[Avrupa Harekâtı](https://fisfisiki-rgb.github.io/gym/napoleon.html#avrupa)** ayrı kaydedilir. Paris’i koruyup 12 şehirlik haritada Berlin ve Viyana’yı başkente bağla. Subay’da 10, Mareşal’de 8 hamlen var. İki taraftan kuşattığın şehirde tüm birliklerin +1 güç alır. Çift hamlelerde kırmızı hattı izle. Düşmanın çıktığı şehri alarak veya 2 ikmal harcayıp tahkimat kurarak karşı saldırıyı durdurabilirsin. İkmal yolu kesilen şehirlerin avantajları bağlantı kurulunca geri gelir. LifeQuest’te bugünkü hedefini tutturduysan yeni harekâta 1 fazla ikmalle başlarsın.
- **Seferde** ordu, hazine, halk ve itibarı yönet. Bölümler arasında ya bir kurye iki seçenekli bir olay getirir ya da iki subaydan birini kurmayına alırsın. Kampta iki hamlen var. 7 piyade, 3 süvari veya 3 topçu o sınıfın saha gücünü 1 artırır, bu sayıların iki katı 1 daha ekler. Ordu 25’in altına düşerse bütün birlikler 1 güç kaybeder.
- **Komutayı al** ile üç tur oyna. İki mavi birliğe sırayla dokunarak yerlerini değiştir. Kırmızı rakibin gücüne ulaşmak cepheyi almaya yeter. Piyade süvariye, süvari topçuya, topçu piyadeye karşı 3 güç kazanır. Uygun arazi 2 güç kazandırır. Aynı cephede kalan birlik sonraki turda 1 güç kaybeder.
- Düşmanın dizilişi her seferde değişir ve her turda bir cephe **sis** altındadır. Sisli cephede iki birlik adı görürsün, yalnızca biri doğrudur. **Keşif** muharebe başına bir kez o turun sisini kaldırır.
- Bir cephe seçip **Yedek +3** ile destek gönder. Emri verene kadar yedeği geri çekebilirsin. Yedeği muharebe başına bir kez kullanabilirsin. Yıldızlı cephe 2, diğerleri 1 puan verir. Her saha puanı sefer skoruna 10 puan ekler. 12 üzerinden en az 7 saha puanı kazanırsan muharebe senin. **Hızlı çözüm** sonucu şansa bırakır ve en fazla %85 kazandırır. Waterloo’daki barış seçeneği de oradadır.
- **Emir kartları** muharebenin gidişini değiştirir. Sefere üç kartlık bir desteyle başlarsın, her zaferden sonra üç karttan birini ekler veya ganimeti satarsın. Muharebede desteden en çok 4 kart gelir, **Kurmay çantası** yetkisiyle 5. Her tur birini oynayabilirsin, her kart muharebede bir kez kullanılır. Kartı emri verene kadar geri alabilirsin, yalnızca İhtiyat Taburu ile Casus Raporu hemen etki eder.
- 16 kartın 8’i baştan açıktır. Kalanlar LifeQuest’te günlük seri hedefini tuttuğun toplam 3, 7, 12, 18, 25, 35, 50 ve 70 günde açılır. Kaçırdığın gün açılmış kartı geri almaz.
- Kurmayındaki **subaylar** kuralları değiştirir. Örneğin Murat sisi kaldırır, Davout’nun birlikleri yorulmaz. Bir muharebeyi yöneten subay sonrakinde dinlenir.
- **Rütbe yetkileri** LifeQuest rütbenle açılır. Üsteğmen’den itibaren her rütbe savaş masasına yeni bir seçenek ekler, muharebeye bir yetkiyle, İmparator iki yetkiyle girer. Seferde, Uzun Yürüyüş’te ve Avrupa Harekâtı’nda geçerlidir. Günün Muharebesi ve Talim herkese eşittir. Rütben düşerse yetki kapanır, süren muharebe başladığı yetkilerle biter. Birliğinin adı ve sancağı da masada görünür.
- Yeni sefere başlamadan **Subay** veya **Mareşal** zorluğunu seç. Mareşalde düşman yıldızlı cephede 1 ek güç alır, sefer skoru 1,25 ile çarpılır.
- [**Günün Muharebesi**](https://fisfisiki-rgb.github.io/gym/napoleon.html#gunluk) her gün 04.00’te yenilenir ve tek hakkın olur. Diziliş, komutan ve üç emir kartı tarihten üretilir, bu yüzden aynı gün her cihazda aynıdır. Üst üste kazandığın günler nöbet serini oluşturur.
- [**Uzun Yürüyüş**](https://fisfisiki-rgb.github.io/gym/napoleon.html#yuruyus) yenilene kadar sürer. Düşman her muharebede güçlenir, her beşinci muharebede yıldızlı düşman 1 ek güç alır. Zaferden sonra üç ödülden birini seçersin: emir kartı, komutan, talim veya dinlenme. Yenilgi bir moral götürür, 10 puan ve üstü bir moral geri getirir. Üç moral bitince yürüyüş biter ve zafer sayın rekorunla karşılaştırılır.
- Bugünkü LifeQuest seri hedefini tutarsan kampta bir hamle, Günün Muharebesi’nde bir yedek ve başlattığın Uzun Yürüyüş’te bir moral daha alırsın. Oyun bunun için ve rütben için LifeQuest kaydını yalnızca okur.
- **Talimde** diziliş sabittir, sis, subay ve emir kartı yoktur, her birliğin temel gücü 5’tir. Mareşal seviyesinde düşman yıldızlı cephede 1 ek güç alır. Her harita ve zorluk için en yüksek puanın ve madalyan saklanır.
- Sefer, yürüyüş, talim ve günlük sonuçlar bu tarayıcıda `napoleon.sim.v1` içinde tutulur. LifeQuest ilerlemesini etkilemez ama LifeQuest’in [bulut kaydına ve JSON yedeğine](#bulut-kaydı) girer. Önceki sürümlerin kayıtları kaldığı yerden devam eder.
- LifeQuest’i çalışan bir bağlantıyla bir kez açtıktan sonra LifeQuest de oyun da bağlantı yokken veya ağ yanıt vermezken telefondaki kopyadan açılır.

Kurallar `napoleon-field.js`, olaylar ve nişanlar `napoleon-events.js`, günlük muharebe `napoleon-daily.js`, Uzun Yürüyüş `napoleon-march.js`, yedeklenen kaydın denetimi ve birleştirilmesi `napoleon-save.js` dosyasındadır. Saha kurallarını ve her zorlukta altın madalya alınabildiğini doğrulamak için depo kökünde `node --test napoleon-field.test.js` çalıştır. Yedek birleştirme kuralları için `node --test napoleon-save.test.js` kullan.

## Odak odası

[Odak odasında](https://fisfisiki-rgb.github.io/gym/quest.html#odak) bir ana görev seç veya **Serbest odak** ile kendi konunu yaz. 5, 15, 25 ya da 45 dakikayı tek dokunuşla seçebilirsin. **Özel** ile 5–60 dakika arasında istediğin tam dakikayı gir. Kitap ve ders görevlerinin yanındaki **Odaklan** düğmesi de buraya getirir. Ders seçtiğinde sayaç 20 veya 60 dakikaya ayarlanır. Dilersen süreyi değiştirebilirsin.

- **Odağı başlat** ile seansa gir. **Sade görünüm** menüleri, notları ve diğer kartları gizler. Düğmeye yeniden dokunarak veya Esc tuşuyla geri dön. Desteklenen cihazlarda çalışma boyunca ekran açık kalır. **Bitiş sesi** isteğe bağlıdır.
- Napolyon’un çalışma resminin altında her dakika sessizce yeni bir söz görünür. Ayraç simgesi o sözü sabitler. Akışa dönmek için tekrar dokun. Altmış sözün tamamı gösterilince seçki başa döner.
- **Seans planı** içindeki **Dikkatim dağılırsa…** alanına tek dokunuşlu Eğer–O Zaman şablonlarıyla veya kendi cümlenle işine nasıl döneceğini yazabilirsin. İstersen isteğe bağlı **Ortam sesi** (Sessiz / Kahverengi gürültü / Yağmur — Web Audio API, varsayılan kapalı) açabilir veya **Günü planla**, **Ertelemeyi aş**, **Hafızanı sına** ya da **Günü değerlendir** çalışmalarından birini seçebilirsin. Kitap ve ders seanslarındaki **Aklında ne kaldı?** bölümü kısa bir hatırlama sorusu içerir.
- Görevin sayacı, alt görevleri ve tamamlanma kutusu odak odasında da çalışır. Sürenin dolması görevi kendiliğinden tamamlamaz. Kaydettiğin en az 5 dakikalık seanslar günlük ödül sınırına kadar XP ve altın kazandırır.
- Sayaç sayfayı kapatsan da seçtiğin süreye kadar ilerler. **Duraklat** ile ara verebilir, **Bitir** ile erken kapatabilirsin. Kaydetmeden önce sonraki adımını yazarsan yeni seansa hazırlanırken görürsün. İstersen kaydın ardından 3 dakika mola ver ve rehberli **Çift Nefes (Fizyolojik İç Çekme)** döngüsünü kullan.
- Sağ üstteki kalemden günlük odak hedefini değiştirebilirsin. İlk hedef 25 dakikadır. Bir güne dokunarak kaydettiğin süreye, ana görev ilerlemene ve seans notlarına bak. Oklarla önceki haftalara git. Seanslar başladıkları oyun gününe yazılır. Gün yerel saatle 04.00'te değişir.
- Not yazdığın seansın sonunda (veya geçmiş notlardan sonradan) **Yarın bu notu tekrar et** seçeneğini açabilirsin. Ertesi gün **Hatırlama turu** sırasında önce aklından yazıp kendini sına (açık geri çağırma), sonra notunu yan yana karşılaştır. **Net hatırladım** aralığı 1 → 3 → 7 → 16 → 35 güne genişletir, **Zorlandım** aşamayı koruyup kısa aralık verir, **Hatırlamadım** aralığı başa alır. Değerlendirme puan veya altın vermez.
- **Notlarımı indir** bu tarayıcıdaki kaydedilmiş seansları ve özel notları düz metin olarak indirir. Dosyayı gizli tut. Harcanmış altını geri almak mümkün değilse süre ve ödül korunarak sadece özel notlar silinebilir.
- **Yedi Fener** içinde açıp okuduğun bölümlere bölüm listesinden dönebilirsin.
- **Toplam odak süren** kaydettiğin bütün seansları saniyesine kadar sayar. [Bulut kaydı](#bulut-kaydı) açıksa telefonda ve bilgisayarda çalıştığın süre tek toplamda birleşir. Bugünün süresi, haftalık grafik ve seans listesi de her cihazda aynıdır. Seans kaydettiğin an buluta gider, açık olan diğer cihaz en geç 30 saniyede görür. Seanslar kimlikleriyle birleştiği için iki kez sayılmaz ve **Kayıtları karşılaştır** sorusunu çıkarmaz. Günlük 120 dakikalık ödül sınırı bütün cihazlar için ortaktır.
- Seansın süresi, günü ve bağlı görevi oyun kaydının `focus` alanındadır, buluta ve JSON yedeğine girer. Seans notları, yazdığın serbest konu, taslaklar ve odak hedefi ise yalnız bu tarayıcıda `lifequest.camp.v1` anahtarıyla saklanır, site verilerini temizlersen silinir. Süren sayaç da kaydedene kadar yalnız o cihazdadır. Bir seansı silmek için grafikten gününü seçip kaydı aç. Silinen seans bütün cihazlarından kalkar. Birleştirme kuralı `study.js` dosyasındadır, `node --test study.test.js` ile doğrulanır.

### Tasarımın bilimsel dayanağı

- [Lally ve arkadaşlarının alışkanlık oluşumu çalışması (2010)](https://doi.org/10.1002/ejsp.674) alışkanlığın doğrusal değil asimptotik bir eğriyle güçlendiğini gösteriyor. Otomatikliğin %95’ine ulaşmak ortanca 66 gün sürdü (18–254 gün) ve katılımcıların yaklaşık yarısı 12 haftada bu düzeye varamadı. Tek bir aksama sonucu değiştirmedi, sık aksama ise ulaşılan düzeyi düşürdü. **Alışkanlık gücü** bu üç özelliği taşıyan bir tahmindir: orta zorlukta 66 tekrar %95 eder, günlerin yarısında yapılan bir görev %50 dolayında kalır. Kolay görev için 44, zor görev için 99 tekrar uygulamanın kendi varsayımıdır.
- [Alışkanlık oluşumu üzerine 2024 meta-analizi](https://doi.org/10.3390/healthcare12232488) ortancayı 59–66 gün, kişiler arası aralığı 4–335 gün buldu. Sabah yapılan ve kişinin kendi seçtiği alışkanlıklar daha güçlü oluşma eğilimindeydi.
- [Hedeflere “acil durum” hakkı eklemeyi inceleyen çalışma](https://escholarship.org/uc/item/3vm2h8gj), sınırlı sayıda ve bedelli hakkın sebatı artırdığını gösteriyor. **Seri Koruma** bu yüzden sınırlıdır ve altınla alınır.
- [Cepeda ve arkadaşlarının aralıklı öğrenme derlemesi](https://doi.org/10.1037/0033-2909.132.3.354) öğrenmeyi zamana yaymayı destekliyor. En iyi aralık, bilginin ne kadar süre hatırlanacağına göre değişiyor. Uygulamadaki 1, 3, 7, 16 ve 35 günlük aralıklar pratik bir başlangıç dizisidir. [Aralıkların giderek açılması eşit aralıklardan üstün bulunmadı](https://doi.org/10.1037/a0023436), belirleyici olan toplam aralığın uzunluğuydu. Aşağıdaki çalışmalar uygulamanın etkinliğini doğrudan ölçmüyor.
- [642 testi kapsayan planlama meta-analizi](https://doi.org/10.1080/10463283.2024.2334563), belirli bir durumla yapılacak davranışı eşleştiren planların yararını gösteriyor (d = 0,27–0,66). Seans planındaki “Eğer … olursa … yapacağım” sorusu ve engel analizi bu yöntemi uygular.
- [138 çalışmalık ilerleme takibi meta-analizi](https://doi.org/10.1037/bul0000025), ilerlemeyi izlemeye yönlendirmenin hedefe ulaşmayı küçük-orta ölçüde artırdığını bildiriyor (d = 0,40). Geçmişteki grafikler ve haftalık kıyaslama bu nedenle vardır. Grafikler yalnızca senin kaydını gösterir, sebep kanıtlamaz.
- [Balban ve arkadaşlarının randomize kontrollü çalışması (2023)](https://doi.org/10.1016/j.xcrm.2022.100895), günde 5 dakika, 28 gün uygulanan çift nefes / uzun veriş (cyclic sighing) egzersizinin olumlu duyguyu meditasyondan daha çok artırdığını ve solunum hızını düşürdüğünü gösteriyor. Kaygıda gruplar arasında fark çıkmadı. Yöntem çalışma molalarında denenmedi, uygulamada isteğe bağlıdır.
- [Kısa molalar üzerine meta-analiz](https://doi.org/10.1371/journal.pone.0272460), yorgunlukta küçük bir azalma ve enerjide artış buldu. Genel performans artışı istatistiksel olarak anlamlı değildi. Seans ve mola süreleri uygulamada denemen için seçilmiş seçeneklerdir. Araştırmalar bu sürelerin herkes için en iyi seçim olduğunu ya da daha uzun ekran süresinin tek başına disiplini artırdığını göstermiyor.
- [Sınıfta hatırlama alıştırmalarını inceleyen derleme](https://doi.org/10.1037/bul0000309), bilgiyi bellekten açıkça geri çağırmanın (active recall) öğrenmeyi desteklediğini gösteriyor. **Hatırlama turu** ve **Hafızanı sına** önce yazarak hatırlamayı, sonra notlarla karşılaştırıp hatayı düzeltmeyi ister.
- [Telefon bildirimleri ve dikkat üzerine deney](https://doi.org/10.1037/xhp0000100) bir bildirimin telefonu eline almadan da dikkati bölebildiğini gösteriyor. Bu yüzden sözler ses ve bildirim olmadan değişir. Sade görünüm ve ayraç, ekrandaki değişiklikleri sınırlamana yardımcı olur.

### Görseller, sözler ve kaynaklar

Napolyon’a atfedilen sözler Türkçeye kısaltılarak çevrildi. Her sözün kaynağı `study.js` içinde yer alır. Başlıca derlemeler Jules Bertaut’nun [Napoleon in His Own Words](https://archive.org/details/napoleoninhisown00napo) kitabı ve [The Officer’s Manual](https://www.gutenberg.org/ebooks/50750) içindeki askerî özdeyişlerdir. Okul ve sefer kütüphanesi notları [Bourrienne’in anılarından](https://www.gutenberg.org/ebooks/3567) alınmıştır. Çalışma odası görseli bu uygulama için hazırlanmış bir illüstrasyondur.

`assets/` altında görsellerle birlikte DM Sans ve Source Serif yazı tipleri ve OFL lisansları bulunur. Uygulama çevrimiçiyken bu dosyaları sonraki çevrimdışı açılışlar için saklar.

## İngilizce kalıplar

**Bugün** sayfasındaki kart her gün bir kalıp öğretir: “Başın sağ olsun”, “Yav he he”, “Kolay gelsin” gibi, İngilizceye kelime kelime çevrilemeyen günlük sözler. Listede 236 kalıp vardır ve her birinin kendi resmi vardır. İlk ders yaklaşık bir dakikadır. Tekrarlar birikince günde ortalama beş kısa soru eklenir. İstersen aynı gün ikinci bir kalıp daha alabilirsin, üçüncüsü verilmez.

Ders sırası:

1. **Önce sen dene.** Resim, durum ve Türkçesi görünür. Tahminini yazabilir ya da içinden söyleyebilirsin.
2. **Böyle denir.** İngilizcesi balonun içine gelir. Neden öyle dendiği, yapılan kelime kelime hata ve iki başka söyleyiş yanındadır. **Dinle** ve **Yavaş** düğmeleri telefonun kendi sesini kullanır.
3. **Kelimeleri sıraya koy.** İki üç yabancı kelime arasından doğru cümleyi kurarsın.
4. **Hatırla.** Günü gelen eski kalıplar sorulur, sonra yenisi bir kez de resimsiz sorulur.

Doğru bilinen kalıp 1, 4, 12, 35 ve 100 gün arayla sorulur, sonra bırakılır. Zorlandığın yarı arayla gelir, bilemediğin ertesi gün baştan başlar. İlk iki aşamada resim de görünür, sonra yalnız karşındakinin sözü ve Türkçesi kalır. “Bunu zaten biliyorum” dediğin kalıp atlanır ve yerine hemen yenisi gelir.

**Defter** (`#kalip`) öğrendiklerini resimleriyle gösterir ve bütün listede Türkçe ya da İngilizce arama yapar. Seçtiğin kalıbı sıraya alabilir, bir sözü gerçekte kullandığını sayabilirsin. **Takıldığın anı ekle** bölümüne listede olmayan bir söz yazarsan, İngilizcesini ekledikten sonra sıradaki yeni kalıp o olur.

Ders her gün zorunludur. Listende **İngilizce kalıbını öğren** görevi olarak durur (saat 20.00) ve ders bitince kendiliğinden işaretlenir: 15 altın, 10 XP (Zekâ) ve patrona hasar. Kaçarsa kreatin ve diş gibi bir rütbe düşürür. Yarıda kapattığın ders kaldığı yerden sürer. Yeni kalıp ve günü gelen tekrar kalmadığında eskilerden üç tanesi sorulur, böylece her gün yapılacak bir ders olur. Kayıtlar yedekte ve bulutta da saklanır.

### Yöntemin dayanağı

- Önce tahmin edip sonra doğruyu görmek, doğruyu baştan okumaktan daha iyi hatırlatıyor ([Potts ve Shanks, 2014](https://discovery-pp.ucl.ac.uk/id/eprint/1399515)).
- Akıldan çağırmak, tekrar tekrar bakmaktan daha kalıcı ([Karpicke ve Roediger, 2008](https://pubmed.ncbi.nlm.nih.gov/18276894/)).
- Aralıklı çalışma yabancı dilde belirgin biçimde üstün ([Kim ve Webb, 2022](https://ir.lib.uwo.ca/etd/8600/)). Uygun ara, ne kadar süre hatırlamak istediğinle büyüyor ([Cepeda ve ark., 2008](https://pubmed.ncbi.nlm.nih.gov/19076480/)). 1, 4, 12, 35 ve 100 günlük dizi bu ilkelere göre seçilmiştir, birebir denenmiş değildir.
- Resimler deyimlerin anlamını ve biçimini hatırlatmaya yardım etti ([Szczepaniak ve Lew, 2011](https://repozytorium.amu.edu.pl/handle/10593/1126)). Başka bir çalışmada anlama yaradı, kelimelere pek yaramadı ([Boers ve ark., 2009](https://doi.org/10.1177/1362168809341505)). Kelimeleri sıraya koyma adımı bu yüzden var.
- “Görsel öğrenen” diye ayrı bir insan tipi için sağlam kanıt yok ([Pashler ve ark., 2008](https://pubmed.ncbi.nlm.nih.gov/26162104/)). Resimler herkese yaradığı için kullanılıyor.
- Sesli söylenen kelimeler daha iyi tanınıyor ([MacLeod ve ark., 2010](https://uwaterloo.ca/memory-attention-cognition-lab/sites/default/files/uploads/files/jeplmc10-2.pdf)).
- Anlamca yakın kelimeler birlikte çalışılınca daha çok karıştırılıyor ([Nakata ve Suzuki, 2019](https://eric.ed.gov/?id=EJ1221509)). Arka arkaya gelen kalıplar bu yüzden farklı konulardan.
- “Şu olursa bunu yaparım” planları niyeti davranışa çevirmeyi artırıyor ([Gollwitzer ve Sheeran, 2006](https://doi.org/10.1016/S0065-2601(06)38002-1)). Dersin son ekranındaki plan bunun için.

Dosyalar: `english-words.js` kalıpları, `english-art.js` çizimleri, `english-plan.js` tekrar planını, `english.js` ekranları taşır.

## Zorla beni

Canın istemediğinde, üşendiğinde ya da bir işi yarım saattir ertelediğinde **Bugün** sayfasındaki **Zorla beni** düğmesine bas (`#zorla`). Android'de ana ekrandaki uygulama simgesine basılı tutunca da aynı kısayol çıkar.

1. **Görevi seç.** Kaçırması en pahalı olan (rütbe düşüren görevler) üstte durur. Listede olmayan bir iş de yazabilirsin.
2. **Bahaneni söyle.** On bir seçenek var: canım istemiyor, üşeniyorum, yorgunum, çok sıkıcı, gözümde büyüyor, nereden başlayacağımı bilmiyorum, telefonu bırakamıyorum, moralim bozuk, sonra yaparım, başka bir şey, hastayım. Her birinin cevabı ayrıdır. **Hastayım** seni zorlamaz, hastalık iznine götürür.
3. **Faturayı gör.** Yapmazsan ne kaybedeceğin (rütbe, seri, puan) ve yaparsan ne kazanacağın kendi kaydından hesaplanır. İlk hareket tek cümledir: “Banyoya git, fırçayı eline al, macunu sür.” **Değiştir** ile hareketi ve süreyi kendin yazabilirsin.
4. **Zorluğu puanla.** 1 ile 5 arasında bir sayıya dokununca geri sayım başlar. Buradan sonra ekranın kapatma düğmesi yoktur. Uygulamayı kapatıp açsan da kaldığı yerden sürer.
5. **Kalk.** Ekran, hareketi yapıp düğmeye basana kadar alarm çalar ve titrer. Telefonda Türkçe ses varsa konuşur da. Hoparlör simgesi sesi kapatır.
6. **Kısa süreyi doldur.** Ders için 5 dakika, yorgunsan 2 dakika. Süre dolunca sözünü tutmuş olursun, bırakmak serbesttir. Devam edersen sayaç görevin tamamına kadar sürer. Diş fırçalarken 30 saniyede bir bölge değiştirir.
7. **Yeniden puanla.** Görev işaretlenir. Başta verdiğin sayı ile sondaki karşılaştırılır. Üç kayıttan sonra işleri gözünde ne kadar büyüttüğün **Sicilin** bölümünde yazar.

**Pes et** düğmesi her an vardır ama 20 saniye bekletir ve başta ortaya koyduğun altını (0, 10, 25 veya 50) alır. Gün 04.00'te kapandığında söz verilen süre dolmamışsa da pes etmiş sayılırsın. Masa başı işlerde uygulamadan 20 saniyeden uzun ayrılırsan o sürenin sayılıp sayılmayacağını sorar. Cevabını denetleyemez. Masa başında geçen 5 dakika ve üstü odak süresine yazılır.

Ordugâhtaki askerlerden biri araya girip bir cümle söyler. Rütben yükseldikçe yeni yüzler katılır, **Başkası konuşsun** sıradakini çağırır.

Bir web sayfası telefonu kilitleyemez, başka uygulamaları kapatamaz. Uygulamadan çıkınca alarm susar. Bildirim izni açıksa “Kaçtın” bildirimi gelir, o kadar. Yöntemin hangi parçasının araştırmaya dayandığı, hangisinin dayanmadığı sayfanın altındaki **Yöntem** bölümünde yazar.

Dosyalar: `force-plan.js` kuralları, ilk hareketleri ve sözleri, `force.js` ekranları, `force.css` görünümü, `assets/askerler.webp` yüzleri taşır. Sicil oyun kaydının `force` alanındadır, yedeğe ve buluta girer. Süren seans yalnızca o cihazda, `lifequest.force.v1` anahtarında durur. Kuralları `node --test force.test.js` dener.

## Fikirsel dersler

Aklına kazımak istediğin kuralların yeri (`#fikir`). **Bugün** sayfasındaki **Fikirsel dersler** kartından açılır. Kırk hazır ders vardır (para, insanlar, kendin, düşünme), ilki: “Çok ucuzsa kanma, kesin bir eksiği vardır.” Kendi dersini de yazabilirsin, onlar sırada öne geçer.

Günde bir yeni ders gelir, istersen ikinciyi de alırsın:

1. **Önce sen karar ver.** Dersi görmeden bir olayda ne yapacağını seçersin.
2. **Dersi oku.** Nedeni, ne zaman aklına geleceği, o an ne yapacağın ve **nerede geçmediği** yazar. Katılmıyorsan atla, listede kalır.
3. **Taşa kazı.** Cümlenin eksik kelimelerini yerine koyarsın.
4. **Kendi olayını yaz.** Sonraki sorular çoğunlukla buradan gelir.

Ders 1, 3, 7, 21 ve 60 gün arayla sorulur. Her doğru cevapta taştaki yazı bir basamak derinleşir: tebeşir, çizik, oyuk ve sonunda altın. Hepsini bilirsen bir dersin kazınması yaklaşık üç ay sürer, sonra altı ayda bir yoklanır. Bilemezsen iki basamak geri döner ve yarın yine gelir, zorlandıysan aynı basamakta kalır ve aranın yarısı kadar sonra gelir. Sorular sırayla değişir: eksik kelime, ezberden söyleme, dersi başka bir olayda kullanma ve dersin geçmediği olayı tanıma. Ezberden söylediğini uygulama denetleyemez, notu sen verirsin. Birikme yoksa günde en fazla beş soru gelir. Uzun aradan sonra biriken sorular parça parça, günde en fazla 12 tane sorulur.

Bir taşa dokununca **Uyguladım** ve **Yine düştüm** düğmeleri çıkar. Yine düştüysen ders ilk basamağa iner, çünkü cümleyi bilmek yetmemiştir.

Günün sorularını bitirmek bir kez 5 altın ve 5 Zekâ XP'si verir. Zorunlu değildir, atlamak rütbe düşürmez. Yöntemin dayandığı araştırmalar ve sınırları sayfanın altındaki **Yöntem** bölümünde yazar.

Dosyalar: `wisdom-words.js` dersleri ve olayları, `wisdom-plan.js` soru takvimini, `wisdom.js` ekranları, `wisdom.css` görünümü, `assets/tas.webp` taş dokusunu taşır. Kayıt oyun kaydının `wisdom` alanındadır, yedeğe ve buluta girer. Kuralları `node --test wisdom.test.js` dener.

## Haftalık savaş ve ekipman

- [Savaş](https://fisfisiki-rgb.github.io/gym/quest.html#savas) ekranında pazartesi 04.00'te dört düşmandan sıradaki gelir. Düşmanın canı hafta başında görev planına göre bir kez belirlenir (500–10.000). Seri hedefini haftada 5 gün tutturan yener. Ekipman, zayıf nokta, tek seferlik ve yan görevler hesaba katılmaz, bu yüzden zaferi hızlandırır. Hafta içinde görev eklemek veya silmek hedefi değiştirmez. Bu kuraldan önceki haftalarda can 1.000 olarak kalır. Kolay, orta ve zor görevler sırasıyla 25, 50 ve 100 hasar verir. Yetenek seviyen her artışta 2 ek hasar kazandırır (en fazla 50). Yan görevler de hasar verir.
- Sandıktan 100 altın ve henüz sende olmayan bir eşya çıkar. Dört eşyan da varsa 200 altın alırsın. Önceki haftaların sandıklarını savaş geçmişinden alabilirsin. Sandığı açtıktan sonra zaferi geçersiz kılacak bir tiki geri alamazsın. Eski kayıtların hasarı görev başına XP'nin beş katı olarak hesaplanır, en fazla 100 olur.
- Savaşta zayıf noktaya uygun bir görevi, karakterde seviye atlamaya en yakın yeteneğe ait bir görevi doğrudan açabilirsin. Marketin **Birikim hedefim** alanı seçtiğin eşya veya ödül için kalan tutarı gösterir. Seçim altın harcamaz, oyun kaydında saklanır.
- [Market](https://fisfisiki-rgb.github.io/gym/quest.html#market) veya **Karakter → Görünüm** üzerinden kılıç, kalkan ve taç kuşanabilirsin. Demir Kılıç hasarı %5, Ejderha Kılıcı %25 artırır. Aynı anda tek kılıç kullanılır. Buz Kalkanı görev altınını %10, Kral Tacı görev XP'sini %15 artırır. Artışlar tam sayıya yuvarlanır. Sonradan ekipman değiştirmek önceki kazançları etkilemez.
- **Karakter → Başarımlar** bölümünde sekiz başarımın ilerlemesini görebilir, ses, titreşim ve gün döngüsünü açabilirsin. Bu tercihler cihazda saklanır. Titreşim tarayıcı desteğine bağlıdır.

## Planlama ve istatistikler

- Görev düzenleyicide alt görevleri satır satır yaz. Alt görevleri tamamladıktan sonra ana kutuyu işaretleyerek ödülü al. Tekrarlayan bir göreve haftalık gün hedefi, tek seferlik bir göreve son tarih ekleyebilirsin. Haftalık hedef dolunca görev pazartesiye kadar listeden, seri hedefinden ve bildirimlerden çıkar. Hedefe ulaşılan haftadaki diğer günler aksama sayılmaz. **Yarına ertele** normal programı değiştirmeden yarına bir görev ekler. Görev zaten yarın için planlıysa tek kez görünür.
- **Geçmiş** ekranında son yedi günün **Görev** ve **Odak** grafiklerinde bir gün seçip alttaki satıra dokunarak ayrıntılarına gidebilirsin. Odak kaydına en az beş dakika süren seansların tam dakikaları girer. Cihazdaki odak günlüğü daha kısa seansları da saklar. Bir saatlik ders aynı güne planlanan 20 dakikalık dersi de karşılar. Altın, XP ve hasar iki kez verilmez.
- **Geçmiş → Takvim** bölümünde yıllık aktivite haritasında bir güne dokun veya tarih seç. Bu haftanın ve ayın başarı oranları bugüne kadar planlanan görevlerden hesaplanır. Yan görevler aktivite sayısına dahildir, oranlara dahil değildir. Eski günlerin planı yoksa kayıtlı programdan tahmin yapılır. En çok aksayan alışkanlık son 30 tamamlanmış gün üzerinden seçilir.

## Karakter, yetenekler ve geçmiş

[Karakter](https://fisfisiki-rgb.github.io/gym/quest.html#karakter) ekranında Güç, Zekâ, Sağlık, Disiplin, Finans ve Karizma seviyelerini takip edebilirsin. Yetenek kartındaki **+** o yetenek için görev oluşturur. Kalem simgesiyle bir görevin yeteneğini değiştirebilirsin. Her tik zorluğuna göre genel seviyene XP kazandırır ve aynı XP seçili yeteneğe de işlenir. Her 50 XP’de yeteneğin seviye atlar.

- [Geçmiş](https://fisfisiki-rgb.github.io/gym/quest.html#gecmis) sekmesi dört bölümdür. **Özet** son 7 biten günü önceki 7 günle karşılaştırır, bugün henüz bitmediği için hesaba katılmaz. **Analiz** gelişim grafiğini, haftanın günlerini, engellerini ve yetenek dengeni çizer. **Alışkanlıklar** her görevin gücünü, son 14 gününü ve 30 günlük oranını gösterir. **Takvim** son 5 haftayı, yıllık aktiviteyi ve gün ayrıntılarını (silinen görev adları dahil) içerir.
- Eski görevler kimlik veya simgelerine göre eşlenir. Bilinmeyen veya daha önce silinmiş özel görevler Disiplin’e sayılır. Görev düzenlemek geçmiş XP dağılımını değiştirmez. Tiki geri alırsan o gün kazandığın yetenek XP’si de geri alınır.
- Seviye ve dükkân ödülleri `character.js` içindeki `collection` listesindedir. Açılan zırh, manzara ve unvanlar arasında **Koleksiyon** bölümünden istediğini seçebilirsin.

| Tür | Seviye / Dükkân |
|---|---|
| Zırh | Çelik Şövalye 1, Buz Şövalyesi 3, Altın Muhafız 5, Yıldız Şampiyonu 10, Kor Şövalyesi 15, Gölge Lordu 25 · Dükkân: Zümrüt Şövalye (600), Kraliyet Şövalyesi (2000) |
| Manzara | Gün Batımı 1, Yıldızlı Gece 4, Kar Vadisi 7, Bahar Sabahı 12, Yanardağ 20 · Dükkân: Kuzey Işıkları (800), Ay Bahçesi (1200) |
| Unvan | Çırak 1, Gezgin 2, Kâşif 6, Kahraman 9, Usta 14, Efsane 18, Ölümsüz 30 |

## Bulut kaydı

Oyun verilerin varsayılan olarak yalnızca tarayıcında saklanır. Eşitlemeyi açmadan site verilerini silersen ilerlemeni kaybedersin.

1. İlerlemenin bulunduğu cihazda [Bulut](https://fisfisiki-rgb.github.io/gym/quest.html#bulut) simgesini açıp **Bulut kaydını aç** düğmesine dokun. **Son eşitleme** saatini kontrol et.
2. Kurtarma kodunu güvenli bir yere kaydet. Kodu bilen herkes kaydı okuyabilir, değiştirebilir ve silebilir. Kodu paylaşma. Kaybolursa bağlı cihazdan yeniden görüntüleyebilirsin. Bağlı cihazın da yoksa kurtarılamaz.
3. Diğer cihazda **Mevcut kaydı aç** alanına aynı kodu yapıştır. Onayladığında o cihazın yerel oyun verileri buluttakiyle değişir. Bildirim izinleri ve abonelikler eşitlenmez.
4. Açık uygulama değişikliklerini anında göndermeyi dener. Bağlantı geri geldiğinde, uygulamaya döndüğünde ve görünürken 30 saniyede bir yeniden kontrol eder.
5. **Şimdi eşitle** düğmesine istediğin an basabilirsin. Bekleyen değişikliği gönderir, buluttaki yenisini alır ve sonucu yazar. Diğer cihaz değişikliğini henüz gönderemediyse (kapalı veya internetsizse) düğme onu getiremez.

İki cihaz ayrı ayrı değiştiyse kayıtlar kendiliğinden birleşir (`merge.js`). Bunun için her cihaz buluttaki son kaydın bir kopyasını `lifequest.cloud.v1` anahtarında tutar ve kimin neyi değiştirdiğini ona bakarak anlar: tikler, görevler, alışverişler, dersler ve odak seansları iki cihazdan da gelir, geri alınan tik geri gelmez. Aynı alanı iki cihazda farklı değiştirdiysen (örneğin bir görevin saatini) son birleştiren cihazınki kalır. **Kayıtları karşılaştır** sorusu yalnızca bu kopya yoksa çıkar. Bulutta yalnızca son iki sürüm tutulur, yani **Önceki yedeğe dön** tek bir değişiklik geriye gider. Daha eskiye dönebilmek için ara sıra JSON yedeği indir.

**Bu cihazı ayır** yerel ilerlemeyi koruyup eşitlemeyi durdurur. **Buluttan sil** iki uzak sürümü de siler. Veriler tarayıcıda Web Crypto ile AES-GCM kullanılarak şifrelenir. Şifreleme anahtarı kurtarma kodudur ve sunucuya iletilmez. Bulut sunucusu ayrı bir Cloudflare Worker'dır. Kod ve dağıtım yapılandırması `cloud/` dizininde.

Bulut kullanmak istemezsen veya kalıcı bir arşiv almak istersen aynı sekmedeki **Yerel yedek (JSON)** kartından ilerlemeni dosya/metin olarak dışa aktarabilir ve başka bir cihaza geri yükleyebilirsin. Kurtarma kodu yerel JSON yedeğine dahil edilmez.

**Napolyon oyunu** da bulut kaydına ve JSON yedeğine girer. Oyundaki hamlelerin LifeQuest'i bir sonraki açışında buluta gider. İki cihazda ayrı ayrı oynarsan kayıtlar birleşir: rekorların, sonların, madalyaların ve günlük sonuçların iyisi kalır, süren sefer en son oynadığın cihazdan gelir. Eski bir yedeğe dönersen sefer yedektekine döner, rekorların silinmez. Napolyon verisi içermeyen eski yedekler oyundaki ilerlemene dokunmaz.


## Geliştirme

Derleme adımı yok. Depo kökünde bir statik HTTP sunucusu başlat (örneğin `python3 -m http.server 8000`) ve `http://localhost:8000/quest.html` adresini aç. Görevler ve dükkân `quest.js`, hazır görevler ve yan görevler `library.js`, simgeler ve sahne çizimi `art.js` içindedir. Ortak renkler ve yazı tipleri `type.css`, sayfa düzeni `quest.css`, odak odası `study.css`, `study.js` ve `camp.js` dosyalarındadır. Testleri `node --test *.test.js push/*.test.js` ile çalıştırabilirsin.

## Telefon bildirimleri

1. Android'de Chrome ile LifeQuest'i aç. iPhone'da (iOS 16.4 ve sonrası) Safari'den **Paylaş → Ana Ekrana Ekle** seçeneğini kullan ve uygulamayı yeni simgeden aç. Ana ekran uygulamasının kayıt alanı Safari'den ayrı olabilir.
2. Zil simgesine dokun, **Bildirimleri aç** düğmesine bas ve izin ver.
3. **Test gönder** ile dene. Çift uyarı almamak için daha önce içe aktardığın takvim hatırlatmalarını ayrıca kaldır.

Web Push sayfa kapalıyken de çalışır. Cihazın internet bağlantısı, güç tasarrufu ve odak modu teslimatı etkileyebilir. Görevin saatini değiştirince veya erkenden tamamlayınca yeni plan bağlantı varsa otomatik olarak iletilir. Çevrimdışı değişiklik yaptıysan çevrimiçi olduğunda uygulamayı tekrar aç. Aynı saatteki görevler tek bildirimde gruplanır.

### Bildirim sunucusu

Cloudflare Worker her cihaz için ayrı bir Durable Object kullanır. Cihazın bildirim aboneliği, saat dilimi, görev saatleri, bu saatlerin haftanın hangi günlerinde tekrarlandığı ve tamamlanan saatler için atlanacak gün tutulur. Bildirim sunucusu görev adlarını almaz. **Bildirimleri kapat** seçeneği sunucudaki cihaz kaydını ve yerel bildirim önbelleğini siler. Yalnızca tarayıcı iznini geri alırsan sunucu geçersiz abonelik yanıtı aldığında kaydı temizler.

Sunucu kodu `push/` altında. Testler için `node --test push/*.test.js` çalıştır. Sunucuyu güncellemek için bu dizinde `pnpm install --frozen-lockfile` ve yetkili hesapla `pnpm exec wrangler deploy` kullan. GitHub Pages yalnızca ön yüzü dağıtır. Farklı bir adrese taşırken `alerts.js` içindeki sunucu adresini ve `push/worker.js` içindeki izinli kaynağı güncelle.
