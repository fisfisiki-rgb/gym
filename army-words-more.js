'use strict';

// More to say for the people of army-words.js, in the same format. Every list here is added to the list of the same name there.
// what: before a promise. air: the season and the hour. tip, tale, view: answers to questions of the player.
// chat: little scenes, pick may ask back with {say, pick}, if says when a scene fits. echo: what comes back from an earlier quiz answer.
((Words) => {
const merge = (old, more) => {
  if (old === undefined) return more;
  if (typeof old !== 'object' || Array.isArray(old)) return [old,more].flat();
  for (const [key, value] of Object.entries(more)) old[key] = merge(old[key],value);
  return old;
};
const add = (id, more) => merge(Words[id],more);

add('morel',{
  word:['Yazıldı. Silgi kullanmam, bilin.','calm|Tamam {call}. Akşam yoklamasında bakarım.'],
  what:['stern|Neyin sözü? Açık söyleyin, öyle yazacağım.','Kalem elimde. Hangisi?','Söz dediğiniz büyük laf. Hangi iş için?'],
  did:['calm|Dün “hallederim” dediniz, halletmişsiniz. Sabah defteri açınca kaşımı çatmadım.','warm|Dünkü lafınız tutmuş. Lafla iş aynı satırda duruyor, güzel görüntü.'],
  didnt:['stern|Dün bana “tamam” dediniz. Sabah baktım, sayfa yarım.','angry|Dünkü sözünüz defterde öksüz kaldı. Karşısında iş yok.'],
  on:{
    up:['proud|{rank} olmuşsunuz. Eski apoleti bana verin, sandıkta saklarım.|Bırakmaya kalktığınız gün çıkarır gösteririm.','warm|Erler sabah “{rank}” diye selam verirken iki kere şaşırdı. Alışırlar.|Siz de alışın ama rahatlamayın.'],
    down:['stern|{rank}. Selamı düzelttik, nöbet çizelgesini de.|Bir ay surat asan komutan gördüm, bir ay sonra bir daha düştü. Siz öyle yapmayın.','sad|Apoleti söktüm ama iplikleri omzunuzda duruyor, gördünüz mü?|Dursun. Yerini bilir.'],
    away:['stern|{gone} sabah adınızı okudum. Cevap gelmedi.|Bir yerden sonra adam önüne bakmaya başlıyor. Bugün geldiniz, iyi.','calm|{gone} sayfa boş defterde.|Koparmam onları. Boş sayfayı gören, dolusunun kıymetini anlar.'],
    sick:['calm|Revir kâğıdınız geldi. Çadırınızın önünden bağırarak geçeni kovaladım.|Yatın. Biz iki gün başımızın çaresine bakarız.','calm|Hastayken emir vermeyin. Yarısı ters çıkıyor, tecrübeyle sabit.'],
    rest:['calm|İzin günü. Bana bile izin yazmışlar, ne yapacağımı bilemedim, çizme boyadım.|Kreatinle dişi unutmayın, onların izni çıkmadı.','Bugün boşsunuz. Boş günde kendine iş arayanı da severim, uyuyanı da.|Dolaşıp şikâyet edeni sevmem.'],
    both:['stern|İki boş kutu. Biri kreatin, biri diş.|Bir er bunu yapsa “dalgın” derdim. Kuralı koyan yapınca başka bir kelime lazım, bulamadım.','angry|İki rütbe gitti dün. Muharebede olsa anlarım, top gelir, adam düşer.|Siz bir bardakla bir fırçaya yenildiniz.'],
    creatine:['stern|Kreatin kutusu boş dünden. Üç kere baktım, belki göremedim diye.|Bugün matarayı ayakucunuza koyun, takılıp düşün de aklınıza gelsin.','angry|Dün kreatin içilmemiş. Rütbeyi söken benim elim ama sebebi o bardak.|Bugün önce bardak, sonra benimle sohbet.'],
    teeth:['stern|Dişler dün akşam unutulmuş.|Guérin yoklamada ağzımızı da açtırırdı. Gülerdik. Kırkına gelince gülen kalmadı, dişi de.','angry|Yatmadan iki dakika. O iki dakika için bir rütbe söktüm bu sabah.|İşimi sevmiyorum bazen.'],
    english:['stern|Dün İngilizce dersi yok. Karşısında boş hane.|Karşı tepedekiler o dille emir veriyor. Bir dakikanızı ayırın da ne bağırdıklarını anlayalım.','angry|Bir kalıp. Bir tane! Yeni er ilk gününde on beş emir ezberliyor.|Bugün önce ders, sonra yoklama.','stern|Dünkü ders yapılmamış. Bir cümle bile taşımadınız eve.|Boş dönen devriyeye ne derim, bilirsiniz.'],
    trial:['stern|Yedi günlük savunma. {clean7} temiz gün yazdım, {need} olunca kapatırım.|{spare} hakkınız kaldı. Hak dediğim, kullanın diye verilmiyor.','calm|Savunma sürüyor. Her akşam defteri açıyorum, elim ağır gidiyor.|{need} temiz gün lazım, {clean7} oldu. Kolaylaştırın işimi.'],
    streak:['warm|{streak} gün aralıksız. Yazarken elim alıştı, bakmadan yazıyorum artık.|Bakmadan yazdığım için de bir gün yanlış çıkarsa çok kızarım.','proud|{streak} gün. Guérin olsa çizmenize bakar, başını sallar, geçerdi.|En büyük takdiri buydu. Bir kere aldım, on dokuz yıl oldu.'],
    bad:['stern|Dün {ydone} kutu dolu, {yplan} kutu vardı. Hangileri boş, siz benden iyi biliyorsunuz.|Listeyi okumayacağım. Okursam uzar.','calm|Dün yarım kapandı. Bugün erkenden iki işi aradan çıkarın.|İlk iki iş bitince gerisi kendiliğinden utanır, sıraya girer.','angry|Dünkü sayfayı kapatırken kalem kırdım.|Yeni kalemi levazım yazacak size. Şaka değil, yazdırdım.'],
    good:['warm|Dün {ydone} iş yapılmış. Hepsinin yanına çizik attım, çizikler düzgün oldu.','calm|Dün tam. Erlerden biri sordu, “komutan nasıl” diye. “Defter temiz” dedim, anladı.','Dünün sayfası tamam. Çevirdim. Yeni sayfa bembeyaz duruyor, keyfimi kaçırıyor.'],
    done:['warm|Bugünkü liste bitti demek. Saatime baktım, saat de şaşırdı.','calm|Hepsi tamam. Şimdi size bir emir de benden: yarının ilk işini şimdiden seçin, sonra gidin yatın.','proud|Bugün bitti. Kalan vakitte ne yaparsanız yapın, bana hesap yok.'],
    night:['stern|{open} hâlâ açık. Kalemi bırakmadım, oturuyorum.|Yarım saat daha otururum. Sonra kapatırım, kızsanız da kapatırım.','calm|Geç oldu. {open} kalmış.|Şimdi yapılırsa iki dakika, yarın konuşulursa yarım saat sürer.'],
    kept:['warm|“{promise}”. Sözün yanına “tutuldu” yazdım. Mürekkebi bol kullandım.','calm|“{promise}” demiştiniz, olmuş. Bir daha söz verince kalemi hemen kaldırmam artık.'],
    broken:['stern|“{promise}”. Yazdığım satır boşta kaldı.|Bana borcunuz yok. Ama defterde satır duruyor, her çevirdiğimde görüyorum.','sad|“{promise}” demiştiniz. Akşam bekledim biraz. Sonra yazdım: olmadı.'],
    small:['Bu sabah yoklamada herkes vardı, bir fazlası da vardı. Fazla olan bir keçiydi.','calm|Yeni er sordu: “Çavuşum hiç gülmez misiniz?” Cuma günü gülerim dedim. Cumayı bekliyor şimdi.','Çizme boyası azaldı. Ordunun hâlini boya kutusundan anlarım ben.','stern|Dupin’e üç nöbet yazdım, üçünü de başkasıyla değiş tokuş etmiş. Bir düğme karşılığı.','calm|Eğitimde tek sıra yürüttüm. Sıra düzgündü. Kimse kimsenin topuğuna basmadı, bu yeni.','warm|Defterin kabı eskidi. Yenisini aldım, eskisini atamadım.'],
    edge:['worry|Son otuz günde {slips} eksik. Sınır {limit}. Yer kalmadı {call}.|Bugün bir kutu boş kalırsa ihtar yazarım. Elim titrer ama yazarım.','stern|Sınırdasınız. Bugün listeyi baştan aşağı ben de okudum, ezberledim.|Bir eksik daha kaldıracak durumda değiliz.'],
    near:['calm|{nextRank} apoleti levazımda hazırmış. Kimse söylemedi, ben gördüm.|Siz görmemiş gibi yapın, bugünü bitirin.','proud|{nextRank} yakın. Bu günlerde adam gevşer, çünkü olmuş sayar.|Olmuş saymayın. Ben yazmadan olmaz.'],
    record:['proud|{streak} gün. Bu defterdeki en uzun seriniz, eski sayfaları karıştırdım.|Eskisini kurşun kalemle işaretledim. Bunu mürekkeple.','warm|Rekor {streak} gün. Kimseye duyurmadım. Dört kişiye söyledim, o kadar.'],
    back:['warm|Evvelki gün düşmüştünüz, dün kalktınız. Defterde yan yana duruyorlar.|Ben en çok bu iki sayfayı severim.','calm|Bir gün eksik, ertesi gün tam. Arada bırakmadınız.|Bırakan orada bırakır, onu yüz kere gördüm.'],
    long:['stern|{since} gündür çadırıma uğramadınız. Rapor biriktirdim, çoğu bayatladı.','calm|{since} gün olmuş konuşmayalı. Defterden takip ettim sizi. Defter pek sohbet etmiyor.'],
    skip:['stern|“{skip}”. İki haftada {skipOf} kere yazılmış, {skipN} kere boş kalmış.|Ya yapılacak ya silinecek. Her sabah aynı boş kutuya bakmaktan bıktım.','calm|Defterde bir satır hep eksik kalıyor. “{skip}”.|Tüfeğin hep aynı yeri paslanıyorsa oraya su damlıyordur. Nereden damlıyor?'],
    badday:['stern|Bugün {badDay}. Son sekiz haftaya baktım, en zayıf gününüz bu, yüzde {badDayRate}.|Bildiğimiz yerden vurulmayalım.','calm|{badDay} geldi yine. Bu gün sizde hep su alıyor.|Bir işi şimdi, konuşma bitince yapın. Gerisi gelir.'],
    monday:['stern|Pazartesi. Yeni sayfa açtım, başlığını attım, cetvel çektim.|İlk satırı siz dolduracaksınız.','calm|Hafta başı. Erler esniyor, ben de esniyorum, belli etmiyorum.|Bugünü sıkı tutarsanız perşembe kendini taşır.'],
    sunday:['calm|Pazar. Son yedi günün dökümü: {weekPlan} iş yazılmış, {weekDone} iş yapılmış.|Yüzde {rate}. Yorum istemezseniz yapmam.','Pazar akşamı defteri baştan okurum. Bu hafta yüzde {rate} çıktı.|İçinde bir iki güzel gün vardı, işaretledim.'],
    gym:['calm|Dün talim yapmışsınız. Kolunuzu kaldırırken yüzünüzü buruşturdunuz, oradan anladım.'],
    nogym:['stern|Dünkü antrenman boş. Bizde talime çıkmayanın yerine arkadaşı iki tur koşar.|Sizin yerinize kim koşacak, düşündüm, bulamadım.'],
    study:['calm|Dün ders çalışmışsınız. Ben okumayı kışlada öğrendim, yirmi iki yaşımda. Geç kalmış sayılmazsınız hiçbir şeye.'],
    nostudy:['stern|Dün masa boş kalmış, ders yok. Çanta gibidir o, her gün biraz açmazsan içindekini unutursun.'],
    poor:['calm|Kasada {gold} altın kalmış. Bana dokunmaz da askerin canı sıkılıyor, “komutan da bizim gibi” diyorlar.'],
    rich:['Kasada {gold} altın birikmiş. Petit’nin yürüyüşü değişti, dikkat ettiniz mi?'],
    vow:['calm|Yemininizi defterin iç kapağına yazmıştım. “{vow}”|Kapağı her açışta okuyorum, elimde değil.'],
    boss:['Bu hafta karşınızda “{boss}” varmış. Adını yazdım, karşısına bir şey yazmadım. Boşluk sizin.']
  },
  air:{
    winter:['Kar yağınca nöbeti bir saate indiririm. İki saat duran adamın aklı ayağında kalıyor.','calm|Kışın çizme ateşe yakın kurutulmaz, deri çatlar. Yirmi kere söyledim, yirmi çift çatladı.','Bu soğukta kalkan adama saygı duyarım. Söylemem ama duyarım.'],
    spring:['Bahar gelince firar da gelir. Havadan. Ben de nöbeti çiftliyorum.','calm|Çayır yeşerdi, erler yerde yatıp gökyüzüne bakıyor. On dakika bir şey demedim.'],
    summer:['Sıcakta düğme açtırmam. Yalnız bugün üst düğmeye göz yumdum, siz de yumun.','Toz her yere giriyor. Defterin arasından yarım avuç çıkardım.'],
    autumn:['Yapraklar dökülünce keşif zorlaşır, her adım ses çıkarır. Dupin’e yarıyor, uyurken geleni duyuyor.','calm|Sonbaharda ilk iş dikiş. Sökük şimdi dikilir, ocakta el tutmaz.'],
    dawn:['calm|Erken geldiniz. Bu saatte ateş de yeni uyanıyor, insan da.','warm|Şu saati severim. Kimse şikâyete başlamamış daha.'],
    night:['Gece devriyesinden geldim. Her şey yerinde, ay bile.','calm|Bu saatte defter okurum. Sessiz olunca sayılar da sakin duruyor.']
  },
  to:{
    honest:['calm|İyi. Şimdi aynı şeyi yarın sabah bir daha söylemek zorunda kalmayın.','Duydum. Deftere “kabul etti” yazdım, o da bir satırdır.'],
    excuse:['stern|Bahane yazmak için ayrı defter lazım, bende yer yok.','angry|Karşımda er dursa gülerdim. Siz durunca gülemiyorum.'],
    firm:['calm|Olur. Akşam bakarım, şimdi alkış beklemeyin.','warm|Bunu söylerken ayağa kalktınız. İyi alamet.'],
    lie:['angry|{call}, ben on dokuz yıldır yalan dinliyorum. Sizinki daha emekliyor.','stern|Defteri size çevireyim mi? …Ben de öyle düşündüm.'],
    joke:['Bunu Dupin söylese nöbet yazardım. Size yazamıyorum, üzülüyorum.','warm|Peki. Bir kere güldüm. Cumaya sayarım.'],
    grim:['stern|Gülecek yerde gülelim, sayılacak yerde sayalım. Burası sayılacak yer.','calm|Eski bölüğümde şakacı bir teğmen vardı. İyi çocuktu. Uzun sürmedi.'],
    proud:['stern|Tamam. Göğsünüz kabardıysa ceketin düğmesine dikkat edin, yenisi yok.','calm|Hakkınız olabilir. Yarınki yoklamada yine karşımda durun, ona göre bakarız.'],
    humble:['calm|Eyvallah. Ama raporda adınız en üstte yazıyor, orada yalnızsınız.','Alçaktan aldınız. Erler bunu duysa sizi daha çok dinler, ben söylerim.'],
    cut:['calm|Çizelim öyleyse. Ben cetveli tutarım, siz çekin.','stern|Sizi ilgilendirmeyen işin sizin defterinizde ne işi var? Bugün temizleyin.'],
    kind:['calm|Uykum hafif, dizim ağır. Yaş işte. İdare ediyoruz.','warm|İyiyim. Bu sabah kahve sıcaktı, bütün gün ona yaslanacağım.'],
    hard:['Mevcut tam, revirde üç kişi, moral {morale}. Çizme boyası bitmek üzere.','Nöbetler dağıtıldı, yol açık, moral {morale}. Kayıp yok, bir kepçe var, Margot arıyor.']
  },
  hub:['Söyleyin.','calm|Defteri kapattım, sizi dinliyorum.'],
  bye:['Ben nöbetçilere bakacağım. Biri uyuyordur kesin.','calm|Olur. Çizmenizin sol teki çamurlu, söylemeden göndermeyeyim.','İyi günler {call}. Defter açık, bilin.'],
  asks:[['Bu haftayı nasıl yazdın?',f => ['Yedi günün {cleanDays} tanesine “temiz” yazdım, {slipDays} tanesine “eksik”.',f.slipDays > 2 ? 'stern|Bu oran hoşuma gitmedi. Haftada bir eksik kazadır, bundan fazlası alışkanlık.' : f.cleanDays > 4 ? 'warm|Fena hafta sayılmaz. Bunu yazarken acele etmedim, keyfini çıkardım.' : 'calm|Arası belirsiz günler de var. Onları siz netleştireceksiniz.','Toplam iş {weekPlan}, yapılan {weekDone}.']]],
  tip:['Akşam yatmadan yarının ilk işini masanın üstüne koyun. Kitapsa kitabı, bardaksa bardağı. Sabah kafa çalışmaz, göz çalışır.','calm|Kötü geçen günün akşamında büyük karar almayın. O saatte ordu dağıtmaya kalkan komutan gördüm.','stern|Her gün aynı saatte aynı işi yapın. Bir süre sonra saat sizi dürter, bana gerek kalmaz.','Yorulunca durmadan önce bir küçük iş daha bitirin. Adam son yaptığını hatırlar.','calm|Kendinize kızacaksanız beş dakika kızın, saat tutun. Sonra kalkıp bir iş yapın. Fazlası keyif oluyor.'],
  tale:['Bir keresinde yoklamada “Durand” diye bağırdım, üç kişi “burada” dedi.|Durand diye biri yokmuş. Defterde adı var, maaşı var, ekmeği var, kendisi yok. Altı ay adamın ekmeğini yemişler.','Guérin’in bir kuralı vardı. Yağmurda emir verirken kendisi de ıslanırdı.|“Kuru adamın emri ıslak adama sıcak gelir” derdi. O yüzden hep hastaydı, o yüzden hep dinlerdik.','calm|Bir nehir geçiyorduk. Defteri başımın üstünde tuttum, tüfeği suya düşürdüm.|Yüzbaşı sordu, “hangisi daha önemli” diye. Cevap verdim. Bir hafta ceza yedim, hâlâ aynı cevabı veririm.','sly|Bir gün çavuşların çavuşu geldi, çizmeme baktı, bir şey demedi. Gitti, dönüp bir daha baktı.|Meğer çizmesini benimkine göre kontrol ediyormuş. O gün kendi kendime akşam yemeği ısmarladım.','İlk maaşımla annemin çatısını yaptırdım. İkincisiyle kâğıt oynadım.|İkisi de aynı ay bitti. Çatı duruyor, ona bakınca hangisinin akıllıca olduğunu anlıyorum.'],
  view:{
    luc:['Luc’ü bölüğe ilk ben aldım. Yaşını sordum, yalan söyledi. Yazdım: “Yaşı şüpheli, kolu sağlam.”','warm|Trampeti ağır gelir bazen, belli etmez. Yürüyüşte yavaşlarım ben de, belli etmeden.'],
    dupin:['stern|Dupin tembeldir, ağzı bozuktur, on yılda bir kere nöbet kaçırmadı. Bunu ona söylemeyin.','Dupin’in cezalarını ayrı sayfada tutuyorum. Kalın bir sayfa. En çok okuduğum sayfa da o, ne yalan söyleyeyim.'],
    margot:['calm|Margot olmasa bu birlik üç günde dağılır. Benim defterimle asker doymuyor.','Margot bana “çavuş” demez, “Baptiste” der. Bir o, bir annem.'],
    renaud:['Doktor dizime baktı, “dinlen” dedi. Ben de ona “siz dinleniyor musunuz” dedim. İkimiz de sustuk.'],
    petit:['Petit bir düğmenin hesabını üç gün sorar. Sinir bozucu. Ama kışın çorap bulan da o oldu.'],
    valcourt:['stern|Valcourt haritaya bakar, ben toprağa. Aynı yeri konuşunca anlaşıyoruz.'],
    etienne:['calm|Étienne az konuşur. Direğin yanında durur, herkes sırtını ona göre düzeltir.'],
    armand:['Armand gürültücü adam. Süvari sayımını ona bırakmıyorum, atları da adam yerine yazıyor.'],
    lambert:['Lambert’le anlaşırım. O sayar, ben sayarım. Yemekte hiç konuşmayız, çok iyi vakit geçiririz.'],
    sylvie:['sly|Sylvie Hanım defterime bakmış, kilitliydi. Kenarına “beşinci sayfada toplama hatası var” yazmış. Varmış.'],
    krause:['calm|Krause her sabah yoklamaya çıkıyor, esir olduğu hâlde. En düzgün duran da o. Erlere gösteriyorum.'],
    jacques:['warm|Jacques’ın yanında ben çocuk kalıyorum. Bir gün çizmeme baktı, “olmuş” dedi. Uyuyamadım sevinçten.']
  },
  gossip:['Bir er yastığının altında soğan saklıyormuş. Çadır arkadaşları şikâyetçi. Haklılar.','Luc trampete isim takmış. Söylemiyor ne olduğunu, kulakları kızarıyor.','sly|Nöbet kulübesinde şiir bulundu. İmza yok. Kafiyesi de yok, demek Dupin.','Yeni gelenler sizin için “hiç uyumaz” diyor. Düzeltmedim, işime geliyor.','Margot kepçeyi buldu. Kazanın içindeymiş. Üç gündür.','calm|İki er barıştı dün, bir çizme yüzünden küsmüşlerdi. Çizme hâlâ ortada, kimse almıyor.'],
  chat:[
    {id:'yeni',say:['Yeni gelenlerden biri her sabah en son çıkıyor. Tembel sandım. Çizmesinin bağını bağlayamıyormuş, elinde eski bir kırık var.','stern|Söylememiş. Ben de herkesin önünde azarladım. Şimdi ne yapacağımı düşünüyorum.'],pick:[
      ['honest','Herkesin önünde azarladıysan, herkesin önünde özür dile.',['calm|On dokuz yılda bir kere yaptım bunu. Dilim döner mi bilmem. …Yarın yoklamada bakarız.']],
      ['kind','Bağsız bir çizme bul ona.',['warm|Süvari çizmesi. Bağı yok. Armand bağırır ama… bağırsın.']],
      ['hard','Söylemesi gerekirdi. Kabahat onda.',['calm|Yarısı onda. Öbür yarısı bende, sormadım.']]]},
    {id:'defter',say:['Bir şey soracağım. Defterde bir adamın eksiği var. İyi asker. Gerçekten hastaydı, kâğıdı geç gelmiş.','Silsem kimse bilmez.'],pick:[
      ['firm','Silme. Yanına sebebini yaz.',{say:['calm|Kenarına mı? Küçük harfle sığar. Peki ya kenarı dolan adam ne olacak?'],pick:[
        ['joke','Ona yeni defter alırız.',['warm|Dupin için ayrı bir cilt lazım o zaman.']],['honest','O zaman mesele hastalık değildir.',['proud|Ben de öyle derdim. Sizden duymak iyi geldi.']]]}],
      ['kind','Sil. Haksızlık olmuş.',['stern|Silersem yarın başkası da ister. …Üstünü çizerim. Altında ne yazdığı okunsun ama.']],
      ['hard','Yazılan yazılır.',['calm|Kural öyle. Adama gidip ben anlatırım, o kısmı kural yazmıyor.']]]},
    {id:'guerinev',say:['sad|Guérin’in karısından mektup geldi. Bunca yıl sonra. Kocasının çizmesini soruyor, kimde kaldı diye.','Bende.'],pick:[
      ['kind','Boyayıp gönder.',['warm|Dün gece üç kat boyadım. Göndermeden bir gün daha yanımda dursun dedim.']],
      ['firm','Yanına bir mektup koy, nasıl adamdı yaz.',['calm|Yazarım. “Çizmeme oturup kendi boyadı” diye başlarım. Gerisi gelir.']],
      ['honest','Vermek zor geliyorsa söyle ona.',['calm|Zor geliyor. Yazarım, o anlar. Asker karısı.']]]},
    {id:'bagirma',say:['Bir haftadır bağırmıyorum. Fark eden oldu mu diye bekliyorum.','stern|Kimse etmedi. Yalnız Luc sordu, “hasta mısınız” diye.'],pick:[
      ['joke','Ben de endişelenmiştim.',['Haha. Tamam. Yarın bağırırım, herkes rahatlasın.']],
      ['firm','Devam et. İş yürüyor mu, ona bak.',['calm|Yürüyor. Tuhaf olan da bu. Bunca yıl boğazımı boşuna mı yordum?']],
      ['honest','Bağırınca ben de daha az dinliyorum.',['calm|Bunu bir er söylese kızardım. Siz söyleyince not alıyorum.']]]},
    {id:'terzi',say:['Birliğe terzi lazım. Kim dikiş biliyor diye sordum, kimse el kaldırmadı. Sonra çadırda sordum, tek tek. On bir kişi.','Utanıyorlarmış.'],pick:[
      ['charm','İlk düğmeyi ben dikerim, önlerinde.',{skill:'charm',hard:0,yes:['joy|Diktiniz! Eğri diktiniz ama diktiniz! Akşama altı kişi iğne istedi benden.'],no:['calm|Parmağınıza batırdınız, güldüler. Olsun, gülen adam da iğneyi eline aldı.']}],
      ['hard','Emir ver, biri diksin.',['Verdim. Bir pantolonun paçası kola dikilmiş. Emirle olmuyor bu iş.']],
      ['kind','Kimseye duyurmadan yapsınlar, çadırda.',['calm|Akıllıca. Gece terzileri. Sabah herkesin düğmesi tam, kimse bilmiyor nasıl.']]]},
    {id:'uykusuz',if:f => f.phase === 'night',say:['calm|Siz de ayaktasınız. Ben alıştım. Yirmi yedi isim okuyorum, sonra yatıyorum.','Siz ne okuyorsunuz yatmadan?'],pick:[
      ['honest','Boş boş oyalanıyorum.',['calm|Oyalanmanın sonu yok, o yüzden saat kayıyor. Benim listem yirmi yedide bitiyor, iyi tarafı o.']],
      ['firm','Yarının listesini.',['proud|Doğru okuma. Yalnız bir kere okuyun, iki kere okuyunca uyku kaçar.']],
      ['kind','Bu gece birlikte okuyalım isimleri.',['sad|…Olur. Ben başlayayım. Arnaud, Jean. Arnaud, Michel. Kardeştiler.']]]},
    {id:'ceza',say:['Kantinden ekmek kaçıranı yakaladım. On altı yaşında, boyu benim belimde. Kural sopa diyor.'],pick:[
      ['kind','Sopa yok. Bir hafta kantinde çalışsın.',['calm|Margot’nun yanında bir hafta. O sopadan ağır, kadın durmadan konuşuyor.']],
      ['honest','Kuralı ben koymadım ama bunu uygulamam.',{say:['calm|O zaman kuralı değiştirin. Uygulanmayan kural, delik matara gibi.'],pick:[
        ['firm','Yaz: on sekizin altına sopa yok.',['proud|Yazıyorum. Tarih, imza. Bunu yazarken elim hiç yorulmadı.']],['joke','Yaz: ekmek de kilit altına.',['Onu da yazarım. İkisi yan yana dursun.']]]}],
      ['hard','Kural kuralsa uygula.',['sad|Baş üstüne. …Hafif vururum. Onu da siz duymamış olun.']]]},
    {id:'atlama',say:['Eskiden sayarken birden yirmiye kadar sayardım, sonra baştan. Dün otuz ikiye geldiğimi fark ettim, durmamışım.','calm|Kafam mı dağınık, yoksa işi mi sevmeye başladım, bilemedim.'],pick:[
      ['joke','Yaşlanıyorsun.',['Onu da sayıyorum. Kırk yedi.']],['kind','Sevmişsin işte, kötü bir şey değil.',['warm|Kötü değil de… alışık değilim. Kimseye söylemeyin.']],['firm','Bırak otuz iki olsun, doğruysa.',['calm|Doğruydu. Üç kere kontrol ettim.']]]}
  ],
  story:[
    {open:'Dört ismi hâlâ arıyor musun?',say:['Birini buldum. Bir köy papazının defterinde. “Lefèvre, Paul. Ayakları donmuş, burada kaldı, bahara çıkmadı.”','sad|Papaz cenazeye üç kişi geldiğini de yazmış. Üç yabancı. Tanımadıkları bir ere gelmişler.','Annesine yazdım. Dün cevap geldi. “On yıldır kapıyı kilitlemiyorduk” diyor. Artık kilitliyorlarmış.'],
      pick:[['kind','Onlara bir cevap verdin.',['sad|Kötü bir cevap. Yine de teşekkür etmiş kadın. Ben olsam edemezdim.']],['firm','Kaldı üç isim.',['proud|Üç. Papazlara mektup yazıyorum, haftada iki tane. Yazım da düzeldi bu arada.']],['charm','Gözcüler de baksın kayıtlara.',{skill:'charm',hard:1,yes:['warm|Bir haftada iki köy daha elendi. Gözcüler ölü arıyor, ne günlere kaldık. Sağ olun {call}.'],no:['calm|Uğraştılar, çıkmadı. Defterler yanmış orada. Ben yazmaya devam ederim.']}]]},
    {open:'Bu defter bir gün kime kalacak?',say:['Onu düşünüyordum. Luc’e gösterdim geçen hafta. İlk satırı okudu, yüzü değişti. “Bunların hepsi gerçek mi” dedi.','Gerçek dedim. O gece trampeti çalmadı, oturup okudu. Sabah yanlış yazdığım bir ismi düzeltmiş, silmemiş, yanına yazmış.','warm|Doğru yolu kendi bulmuş yani.'],
      pick:[['kind','Doğru kişiyi seçmişsin.',['warm|Seçmedim. Defteri açık bıraktım, o geldi. Guérin de bana öyle yapmıştı galiba, yeni anlıyorum.']],['honest','Ben onu trampetçi sanıyordum.',['calm|Herkes öyle sanıyor. İşte bu yüzden iyi yazar olur, kimse yanında ağzını toplamıyor.']],['firm','Benim sayfam da ona kalsın.',['proud|Sizin sayfa kalın. Çocuk kolunu çalıştırsın o zaman.']]]}],
  quiz:[
    {id:'praise',say:['Bir er üç ay boyunca kusursuz çalıştı. Kimse bir şey demedi. Söyler misiniz, yoksa bekler misiniz?'],pick:[
      ['soyle','kind','Söylerim, aynı gün.',['calm|Ben söyleyemem, dilim dönmez. Çizmesine bakar geçerim. Belki siz ikimizin yerine söylersiniz.']],
      ['bekle','hard','Beklerim. Alışmasın.',['stern|Ben de öyle derdim. O er üç ay sonra kendine başka bölük buldu.']],
      ['is','firm','Daha zor bir iş veririm.',['proud|En iyi övgü odur. Yalnız bir de adını söyleyin verirken.']]]},
    {id:'late',say:['Yirmi kişilik devriye. Biri gecikti. Beklersek hepsi geç kalacak. Yola çıkar mısınız?'],pick:[
      ['cik','firm','Çıkarım. Yetişsin.',['calm|Doğrusu bu. Yetişen adam bir daha gecikmez.']],
      ['bekle','kind','Beklerim. Kimse geride kalmaz.',['calm|O da doğru. On dokuz yıldır karar veremedim, o yüzden soruyorum.']],
      ['ara','honest','Birini yollar, ararım.',['Başına bir şey gelmiş olabilir. Guérin bunu yapardı. İki kere haklı çıktı.']]]}],
  echo:{
    miss:{ceza:'stern|Geçen gün “ilk sefer yoktur” demiştiniz. Kendi ilk seferinizde de aynı fikirde misiniz, merak ettim.',konus:'calm|“Sebebini öğrenirim” demiştiniz. Denedim. Er oturdu, anlattı, yarım saat sürdü. Görevini de yaptı sonra.',birlikte:'warm|“Yanına geçer, birlikte yaparım” demiştiniz. Dün bir erin yanına geçtim. Çocuk bayılacak sandım.'},
    early:{sabah:'Sabahı severim demiştiniz. Çizelgede sizi ilk sıraya yazdım, haberiniz olsun.',gece:'calm|Geceyi severim demiştiniz. Gece devriyesinde aklıma geldiniz. Sabah yoklamasında da geldiniz.',fark:'Uykuyu severim demiştiniz. Üç gündür bunu söyleyip gülüyorum. İçimden.'},
    praise:{soyle:'warm|“Aynı gün söylerim” demiştiniz ya. Bir ere “iyi iş” dedim. Hasta mı oldum diye doktora sormuş.',bekle:'calm|“Alışmasın” demiştiniz. Ben alıştırmadım, şimdi bir kere iyi dedim, çocuk ağladı. Bilemedim.',is:'“Daha zor iş veririm” demiştiniz. Birine verdim, sırıtarak gitti. Haklıymışsınız.'},
    late:{cik:'“Yetişsin” demiştiniz. Dünkü devriyede çıktık. Yetişti, nefes nefese. Kimse bir şey demedi, gerek yoktu.',bekle:'“Kimse geride kalmaz” demiştiniz. Dün bekledik. Hepimiz geç kaldık, kimse şikâyet etmedi. Tuhaf.',ara:'“Birini yollar, ararım” demiştiniz. Dün yolladım. Adam hendeğe düşmüş, bileği dönmüş. İyi ki yollamışım.'}
  },
  me:{low:['calm|Daha erken. Üç yoklama görmeden kimse için konuşmam.'],mid:['calm|Sabahları sizi arayan gözüm azaldı. Orada olacağınızı biliyorum çünkü.'],high:['warm|Defterde yanınıza küçük bir işaret koydum. Ne demek olduğunu Guérin bilirdi, bir de ben.'],good:['warm|Yüzde {rate} bu hafta. Yazdım, altını da çizdim, cetvelsiz.'],bad:['stern|Yüzde {rate}. Bu sayıyı erlere okumuyorum, siz okuyun, kendinize.']},
  trait:{honest:['Eksiğinizi benden önce söylüyorsunuz. Elimde kalem, ağzım açık kalıyorum.'],firm:['Bir şeye karar verince omzunuz dikleşiyor. Erler bunu fark etti, taklit ediyorlar.'],kind:['Nöbetçiye adıyla seslendiğinizi duydum. O er iki gündür dik duruyor.'],witty:['Şakanıza çadırda gülmüşler. Yoklamada da biri güldü, onu ayırdım.']}
});

add('luc',{
  word:['joy|Tamam! Sopaya kazıdım, bakın, buraya!','warm|Olur. Yarın sabah çalarken onu düşüneceğim.'],
  what:['joy|Söz mü? Ne sözü? Söyleyin söyleyin!','Bana mı? Cidden bana mı? Hangisi?'],
  did:['joy|Dün “yapacağım” demiştiniz ya! Yapmışsınız! Dupin’den bir düğme kazandım!','warm|Dünkü dediğinizi tutmuşsunuz. Ben de sizi görünce iki kere vurdum, duydunuz mu?'],
  didnt:['worry|Dün “tamam” demiştiniz. Ben de çentiği yarısına kadar kazımıştım. Yarım duruyor şimdi.','sad|Dünkü olmamış. Dupin düğmeyi aldı. Düğme önemli değil de…'],
  on:{
    up:['joy|{rank}! Ağabeyime yazdım hemen! “Benim komutanım {rank}” diye. Altını iki kere çizdim.','joy|{rank} oldunuz ya, çavuş bana yeni selam havası öğretti. Üç vuruş fazla. Hepsini vurdum!'],
    down:['worry|Bugün selam havasını kısa çaldım. {rank} için kısası varmış.|Uzununu unutmadım ama. Parmaklarımda duruyor.','sad|Biri çadırda sizin için kötü konuştu. Trampeti çaldım, sesi bastırdı.|Tamam, biraz da ayağına bastım.'],
    away:['worry|{gone} gün! Hangi yöne çalacağımı bilemedim. Ses size gelsin diye tepeye çıktım bir kere.','sad|{gone} gündür yoktunuz. Dupin “gelir” dedi, çavuş bir şey demedi. Çavuş susunca korkuyorum ben.'],
    sick:['worry|Hastaymışsınız. Annem hastayken bana ıhlamur kaynatırdı. Ihlamur yok, sıcak su getirdim.','Doktor “gürültü yok” dedi. Bütün sabah sopaları havada salladım. Çok zor, denemeyin.'],
    rest:['joy|Bugün izin! Ben balık tutacağım. Yani deneyeceğim. Derede balık var mı bilmiyorum.|Kreatinle diş kalıyormuş yine de. Çavuş bana tembih ettirdi.','Dinlenme günü trampet de dinlenir. Derisini gevşettim. Kendi derimi gevşetemedim, sıkıldım.'],
    both:['worry|İki rütbe… İkisi birden gidince marşın iki yerini birden değiştirmem gerekti.|Kimse fark etmedi. Ben her çalışta fark ediyorum.','sad|Dün kreatin de diş de olmamış. Unutmak yetenek ister diyor Dupin.|Ben size sabah bir, akşam bir çalayım. İki kısa vuruş. Bizim işaretimiz olsun.'],
    creatine:['worry|O beyaz tozu dün içmemişsiniz. Ben tadına baktım bir kere, kum gibi.|Ama kum için rütbe verilir mi? Bir dikişte bitiyor!','sad|Kreatin unutulmuş. Doktor çadırının önünde kocaman bir çizik attı kâğıda, uzaktan gördüm.'],
    teeth:['worry|Dişinizi unutmuşsunuz dün. Ben fırçalarken marş sayıyorum. İki kere baştan sona, tam iki dakika.','sad|Dün gece fırça yok. Bana annem kızardı, size kimse kızamıyor. Ben de kızamam. Ama üzüldüm.'],
    english:['sad|Dün İngilizce çalışmamışsınız. Ben bekledim, yeni sözü bana da öğretirsiniz diye.','worry|Dünkü kalıp kalmış. Esirlerden biri bana “cheer up” dedi, anlamadım. Siz bilirsiniz sandım.','sad|Dün ders yokmuş. Yeni marşı her gün bir ölçü öğreniyorum. Bir gün bırakınca parmaklarım unutuyor, baştan alıyorum.'],
    trial:['worry|Çavuş “savunma” deyince önce silah sandım. Meğer günleri tutuyormuşuz.|{clean7} tanesi tamam. {need} olunca borazan çalacağım, borazan bilmiyorum ama çalacağım.','Savunmadayken yavaş ve düzgün çalınırmış. Öyle yapıyorum. {spare} yanlış hakkınız varmış, benim hiç yok.'],
    streak:['joy|{streak} oldu! Çadırdaki herkese sayıyı sordum, bilemediler. Ben biliyorum!','joy|{streak} gün! Ağabeyim “abartıyorsun” yazmış. Abartmıyorum, saydım!'],
    bad:['worry|Dün {yplan} işin {ydone} tanesi olmuş. Ben de dün üç kere yanlış vurdum. Aynı gündeymişiz.','calm|Dün pek iyi değilmiş. Bugün size hızlı bir şey çalayım mı? Hızlı çalınca insan düşünmüyor.','sad|Çavuş dün defteri kapatırken iç çekti. Ben o sesi biliyorum artık.'],
    good:['joy|Dün eksiksiz! Akşam yemeğinde iki kişiye anlattım. Üçüncü zaten biliyordu.','warm|Dün iyiydi! Sizi iyi görünce ben de düzgün çalıyorum. Neden bilmiyorum, öyle oluyor.'],
    done:['joy|Hepsi bitti mi? O zaman bana bir vuruş öğretebilirsiniz! Ya da ben size! Evet, ben size!','Bugünlük tamammış. Çavuş “komutan bitirdi” deyince iki er kendi işine koştu. Gördüm.'],
    night:['worry|Işıklar sönüyor. {open} bekliyor hâlâ. Gidip yapın, ben buradan ayrılmam.','Size uyku havası çalsam {open} kalır. Çalmasam ben uyuyamam. Lütfen çabuk yapın!'],
    kept:['joy|“{promise}”! Sopadaki çiziğin yanına bir yıldız kazıdım!|Yıldıza benzemedi. Ama yıldız o.','warm|“{promise}” demiştiniz, tuttunuz. Büyükler hep unutur sanıyordum.'],
    broken:['sad|“{promise}” olmamış. Sopadaki çizik öyle kaldı.|Parmağım hep oraya denk geliyor çalarken.','worry|“{promise}” demiştiniz. Belki ben yanlış anladım? …Yok, doğru anlamışım.'],
    small:['joy|Sopalarımdan birinin adı Jean, birinin adı Jeanne. Jeanne daha iyi vuruyor.','Dün çavuşun ayak sesini taklit ettim, herkes ayağa kalktı. Sonra gerçekten çavuş geldi.','Üç kelime Almanca öğrendim. Üçü de yemek.','worry|Boyum büyüyormuş, ceketimin kolu kısaldı. Petit “büyümeyi bırak” dedi, nasıl bırakılır?','joy|Bir kurbağa trampetin üstüne atladı. Tam vuruşta! Yemin ederim ritmi tuttu!','Çavuşun gülüşünü bir kere yakaladım. Kimse inanmıyor. Tarihini yazdım.'],
    edge:['worry|Çavuş “yer kalmadı” dedi. Neyin yeri dedim. “Hatanın” dedi.|Bugün ben de hiç yanlış vurmayacağım. Birlikte yapalım.','worry|Bugün çok önemliymiş. Eksik olursa ihtar varmış. Karnım ağrıdı biraz. Sizin ağrımıyor mu?'],
    near:['joy|{nextRank} yakınmış! Selam havasını şimdiden çalıştım! Çavuş kızdı, “olmadan çalınmaz” dedi.','joy|Petit apolet kutusunu açtı, kapattı. {nextRank} içindi! Ben görmedim! Yani gördüm!'],
    record:['joy|{streak} gün! Şimdiye kadarki en uzun seriniz! Çavuşla birlikte saydık, o da “hm” dedi!','joy|Rekor! {streak}! Bundan sonraki her çentik hiç gidilmemiş yer!'],
    back:['joy|Önceki gün olmamıştı, dün olmuş! Marşta da var bu, bir sessizlik, sonra güm!','warm|Geri geldiniz. Dün yani. Ben “gelir” demiştim. Bu sefer Dupin’den önce ben dedim.'],
    long:['joy|{since} gün oldu! Size anlatacağım on şey vardı, dördünü unuttum!','sad|{since} gündür hiç gelmediniz. Ben de önünüzden geçtim iki kere, yüksek sesle.'],
    skip:['worry|“{skip}” diye bir iş varmış, hep kalıyormuş. {skipOf} kere gelmiş, {skipN} kere olmamış.|Benim de parmak alıştırmam öyle. Çavuş görünce yapıyorum sadece.','“{skip}” neden hep kalıyor? Çok mu zor? Bana anlatın, belki trampetle olur.'],
    badday:['worry|Bugün {badDay}. Dupin dedi ki sizin zor gününüzmüş. Fazladan iki vuruş koydum sabah havasına.','{badDay} günü size ağır geliyormuş. Benim de salılarım öyle, çünkü salı çamaşır var.'],
    monday:['joy|Pazartesi! Yeni hafta! Bir tek ben mi seviniyorum?','Pazartesi sabahı herkes yavaş yürüyor. Ritmi hızlandırıyorum, fark etmeden hızlanıyorlar. Söylemeyin!'],
    sunday:['Pazar günü bir haftanın çentiklerini sayarım. Son yedi günde {weekDone} iş yapmışsınız, {weekPlan} iş varmış.|Hepsini trampete sığdıramadım.','joy|Bugün pazar! Yarın yine başlıyoruz! Ben şimdiden heyecanlıyım, uyuyamam.'],
    gym:['joy|Dün antrenman yapmışsınız! Ben de iki kova su taşıdım. Tamam, bir buçuk.'],
    nogym:['worry|Dün antrenman olmamış. Ben çalmasam kolum paslanır diyor çavuş. Sizinki de paslanır mı?'],
    study:['joy|Dün ders çalışmışsınız! Bana da harf öğretin mi? Yani öğretir misiniz?'],
    nostudy:['Dün ders olmamış. Ben de nota çalışmadım. Söylerseniz söylerim, söylemezseniz söylemem.'],
    poor:['worry|Kasada {gold} altın kalmış diyorlar. Bende üç metelik var, birini verebilirim.'],
    rich:['joy|{gold} altın mı? Onunla kaç trampet alınır biliyor musunuz? Ben biliyorum, hesapladım, çok!'],
    vow:['warm|Yemininizi ezberledim. “{vow}” Yatmadan söylüyorum bazen. Benim yeminim yok, sizinkini söylüyorum.'],
    boss:['joy|Bu hafta “{boss}” ile kapışıyormuşsunuz! Kafasına mı vuracaksınız, dizine mi? Dizine bence!']
  },
  air:{
    winter:['worry|Parmaklarım donunca sopalar kayıyor. Margot ceplerime sıcak taş koydu, şimdi oluyor!','joy|Kar yağınca trampetin sesi yumuşuyor. Sanki yorganın altından çalıyorum.','Dün matarada su donmuş. Trampet gibi vurdum üstüne, iyi ses çıkardı.'],
    spring:['joy|Kuşlar benden önce kalkıyor artık! Birine yetişemedim, çok hızlı!','Dere taştı, köprü sallanıyor. Üstünden üç kere geçtim. Lazım değildi.'],
    summer:['Sıcakta deri gevşiyor, trampet tok ses veriyor. Gölgede çalıyorum ben de.','joy|Dün derede yüzdük! Dupin yüzmedi, “su ıslak” dedi.'],
    autumn:['Ceviz topladım. Yarısını ben yedim, yarısını sincap. Pay ettik.','Rüzgâr çıkınca ses geri geliyor. Kendi çaldığımı bir daha duyuyorum, düzeltemiyorum.'],
    dawn:['joy|İlk siz mi kalktınız? Olmaz! İlk ben kalkarım! Yarın görürsünüz!','Sabah ilk vuruştan önce bir an var, herkes susuyor. En sevdiğim yer orası.'],
    night:['worry|Gece ormandan ses geliyor. Baykuşmuş. Dupin öyle dedi, o da emin değil.','calm|Uykum yok. Parmaklarım kendi kendine çalıyor battaniyenin üstünde.']
  },
  to:{
    honest:['calm|Çavuş “doğruyu söyleyen az uyur ama iyi uyur” diyor. Siz iyi uyursunuz o zaman.','warm|Bana da böyle konuşulmaz genelde. “Sen küçüksün” derler. Sağ olun.'],
    excuse:['worry|Bunu çavuşa ben söyleyeyim mi? Söylemem, söylemem.','Olur öyle. Yani… olur mu?'],
    firm:['joy|Güm! Bunun için bir vuruş hak ettiniz!','joy|Söylediniz, duydum, artık şahidim var! Şahit benim!'],
    lie:['sad|Ben de anneme öyle derdim. O da böyle bakardı, benim şimdi baktığım gibi.','worry|Hmm. Sesiniz biraz yamuk çıktı.'],
    joke:['joy|Haha! Bir daha söyleyin, ezberleyeceğim!','joy|Dur, dur, gülünce sopayı düşürdüm!'],
    grim:['sad|Komik ama… değil gibi de.','worry|Çavuş duymasın bunu, ikimizi de temizliğe yollar.'],
    proud:['joy|Evet! Göğsünüzü şişirin! Ben de şişiriyorum, bakın!','joy|Ben iyi çalınca kimse söylemiyor, kendim söylüyorum. İyi yapıyorsunuz!'],
    humble:['warm|Annem de öyle der. “Ben ne yaptım ki” der, bütün ev ayakta durur.','Büyükler hep öyle diyor. Ben olsam herkese söylerdim.'],
    cut:['joy|Silince rahatlıyor insan! Ben iki marşı sildim, kimse ağlamadı!','O zaman sadece size lazım olanlar kalsın. Üç marş iyi çalınınca yetiyor.'],
    kind:['joy|Çok iyiyim! Bugün iki tabak yedim! Çavuş bir şey demedi!','warm|Biraz ev özledim. Geçti şimdi. Siz sorunca geçti.'],
    hard:['joy|Trampet hazır! Kurbağa kaçtı! Moral {morale}!','Üç hava çalındı, bir yanlış var, moral {morale}. Yanlışı ben yaptım, yazmayın olur mu?']
  },
  hub:['joy|Başka başka?','Sorun, bilmezsem uydurmam. Azıcık uydururum.'],
  bye:['joy|Güle güle! Arkanızdan çalayım mı? Çalıyorum!','warm|Yine gelin! Yarın yeni bir şey öğrenmiş olurum!','Tamam! Ben de sopaları cilalayacağım zaten.'],
  asks:[['Bugün bana ne çalarsın?',f => [f.todayClean ? 'joy|Zafer havası! Bugün bitmiş ya! En yükseğinden!' : f.left > 3 ? 'Hızlı yürüyüş! {left} iş var daha, tempo lazım.' : f.left ? 'joy|Az kaldı havası! Onu ben uydurdum. {left} iş kalınca çalınıyor.' : 'calm|Hafif bir şey. Bugün bastıran yok.',f.streak > 6 ? 'joy|Sonuna da {streak} vuruş koyarım, her güne bir tane. Kolum ağrır ama koyarım.' : 'Sonuna bir vuruş koyarım, yarın bir tane daha. Öyle öyle uzar.']]],
  tip:['joy|Bir şeyi yapmak istemiyorsan ona kadar say, dokuzda başla. On’u duyunca vücut kaçıyor!','Yanlış yapınca durma. Durunca herkes anlıyor. Devam edince yarısı anlamıyor.','calm|Zor yeri yavaş çalış. Çavuş söyledi, ben inanmamıştım, doğruymuş.','joy|Her gün yaptığın işe isim tak! Ben parmak alıştırmasına “tavuk yürüyüşü” diyorum. Artık sıkılmıyorum.'],
  tale:['Bir sabah yanlışlıkla akşam havasını çaldım. Yarım birlik geri yattı!|Çavuş çadır çadır dolaştı. Bana hiç bağırmadı. Bütün gün “iyi geceler Luc” dedi, sadece o kadar. Bağırsaydı keşke.','Annem ekmeği yaparken tahtaya vurur, tık tık tık. Ritmi oradan biliyorum aslında.|Çan ustası “sen bunu kimden öğrendin” demişti, “hamurdan” dedim. Bana deli dedi.','joy|Köyde bir eşek vardı, ben vurunca yürürdü, durunca dururdu. Bir gün hızlı vurdum.|Eşeği üç köy ötede bulduk. Hâlâ yürüyormuş.','calm|İlk muharebede gözümü kapattım. Çavuş fark etmiş, yanıma geldi, “aç, notan orada yazmıyor” dedi.|Açtım. Keşke açmasaydım, sonra iyi ki açtım. İkisi de.'],
  view:{
    morel:['worry|Çavuş çok sert. Ama gece üstüm açılınca biri örtüyor. Ben uyuyor numarası yapıyorum.','Çavuşun çizmesinde yüzümü gördüm. Cidden! Saçımı orada taradım.'],
    dupin:['joy|Dupin “ben senin iyiliğini istemem” diyor, sonra çorabını veriyor. Tek çorabını!','Dupin’le konuşunca hiçbir şey öğrenmiyorum sanıyorum. Sonra bir yerde aklıma geliyor.'],
    margot:['warm|Margot bana “oğlum” dedi bir kere, sonra “er” diye düzeltti. Düzeltmese de olurdu.'],
    renaud:['Doktor kulağıma baktı, “davulcu kulağı” dedi. Pamuk tıktı. Şimdi kimseyi duymuyorum, efendim?'],
    petit:['Petit iki sopa için üç imza istedi! İmzam yoktu, bir tane uydurdum.'],
    valcourt:['worry|Valcourt bana “tempo” kelimesinin kökünü anlattı. Yarım saat. Tempoyu kaçırdım.'],
    etienne:['Étienne sancağı tutarken hiç kıpırdamıyor. Burnuna sinek kondu, yine kıpırdamadı! Ben kıpırdadım onun yerine.'],
    armand:['joy|Armand beni ata bindirdi! İki saniye! Düştüm! “Birincisi” dedi, “on üç tane daha var” dedi!'],
    lambert:['Lambert benim sapmamı ölçüyormuş. Dört saniye! Bugün üç yapacağım, görecek!'],
    sylvie:['worry|Sylvie Hanım ne yediğimi bildi. Ağzımı siliyorum artık.'],
    krause:['Krause Bey bana düşman marşını öğretti. Güzelmiş. Ayıp mı güzel demem?'],
    jacques:['warm|İhtiyar Jacques yavaş yürüyor diye ben de yavaş çalıyorum. “Sağ ol” dedi. Demek fark etmiş!']
  },
  gossip:['joy|Dupin uyurken “anne” demiş! Söylemeyin, ağlarım o ağlarsa.','Biri çavuşun çizmesine karınca koymuş. Kim bilmiyorum. Bakmayın bana.','Margot bir kediye bakıyormuş gizli gizli. Adı Sardalya.','joy|İki er düello yapacakmış! Neyle? Kaşıkla! Yarın gün batımında!','worry|Tepede ışık görmüş nöbetçi. Çoban çıktı. Ama ya çıkmasaydı?'],
  chat:[
    {id:'mektup',say:['Ağabeyime mektup yazıyorum. “İyiyiz” yazdım, sonra ne yazacağımı bilemedim.','Kötü şeyleri yazayım mı? Annem de okuyor sonra.'],pick:[
      ['honest','Yaz. Saklarsan merak ederler.',['calm|“Biraz korktum ama geçti” yazayım o zaman. “Geçti” kısmını büyük yazarım.']],
      ['kind','Kurbağayı yaz. Güler.',['joy|Kurbağa! Evet! Bir sayfa kurbağa yazarım!']],
      ['joke','Komutanım çok yakışıklı yaz.',['joy|Yazdım! Yalan yazmak yasak ama… yazdım!']]]},
    {id:'zor',say:['worry|Çavuş yeni bir hava verdi. Çok hızlı. Üç gündür olmuyor. Hep aynı yerde takılıyorum.'],pick:[
      ['firm','Yalnız o yeri çalış. Yavaş, yirmi kere.',{say:['Yirmi mi? Peki on dokuzuncuda yine olmazsa?'],pick:[
        ['joke','Yirmincisi onun için var.',['joy|Haha! Tamam! Gidip yirmiyi deneyeceğim!']],['honest','Yarın yirmi daha.',['calm|Yani sihirli bir şey yok. Biliyordum. Bir sorayım dedim.']]]}],
      ['focus','Bir de ben dinleyeyim, nerede kaçıyor.',{skill:'focus',hard:0,yes:['joy|Nefesimi tutuyormuşum! Orada nefesimi tutuyormuşum! Nasıl duydunuz bunu?'],no:['calm|Siz de bulamadınız. Ama dinlediniz ya, bir kere düzgün çıktı.']}],
      ['kind','Üç gün az. Kendine kızma.',['warm|Kızmıyorum. Sopalara kızıyorum. Jeanne’a kızmıyorum ama.']]]},
    {id:'kavga',say:['sad|Bir er bana “çocuk” dedi, “git oyuncağınla oyna” dedi. Herkes güldü. Ben de güldüm.','Aslında gülmedim.'],pick:[
      ['kind','Yanıma gel, yürüyüşte önde çal.',['joy|En önde mi? Herkesin önünde mi? O da mı görecek?']],
      ['firm','Yarın kalk borusunu tam kulağının dibinde çal.',['joy|Olur mu? Olur mu gerçekten? Emir mi bu? Emir olsun!']],
      ['hard','Alış. Orası çadır, ev değil.',['calm|Alışırım. Dupin de öyle dedi, sonra gidip o erle konuşmuş.']]]},
    {id:'isim',say:['Trampetin adını kimseye söylemiyorum. Size söyleyeyim mi? Gülmek yok.'],pick:[
      ['kind','Gülmem. Söyle.',['warm|Bélier. Koç demek. Bizim çanın adıydı. Çan savaşta eritildi, adı bende kaldı.']],
      ['joke','Çavuş mu adı?',['joy|Hayır! Ama bazen öyle çalıyor!']],
      ['honest','Benim de eşyalarıma isim taktığım oldu.',['joy|Sahi mi? Neye taktınız? Söylemeyin, tahmin edeceğim, yarın söylerim!']]]},
    {id:'okul',say:['Savaş bitince okula mı gitsem, trampetçi mi kalsam? İkisi birden olmuyormuş.'],pick:[
      ['mind','Sabah okul, akşam trampet. Saatleri yaz.',{skill:'mind',hard:0,yes:['joy|Yazdım! Sığıyor! Yemeğe bile yer kalıyor! Kim olmuyor dedi ki?'],no:['calm|Yazdık ama uyku kalmadı. Bir daha bakarız.']}],
      ['firm','Okul. Trampet zaten elinde.',['Annem de öyle diyor. Büyükler toplanıp mı karar veriyorsunuz?']],
      ['honest','Ben de bilmiyordum o yaşta.',['warm|Sahi mi? Bilmeden de komutan olunuyormuş demek.']]]},
    {id:'bahis',say:['joy|Dupin’le bahse girdik! Bugün kaç kere “off” diyeceğini saydım. Siz tahmin edin!'],pick:[
      ['joke','Elli.',['joy|Kırk yedi! Çok yakın! Gün bitmedi daha, geçer elliyi!']],
      ['firm','Saymayı bırak, çalışmana dön.',['Tamam! …Kırk sekiz. Duydunuz mu? Durduramıyorum.']],
      ['kind','Neden “off” dediğini sordun mu?',['calm|Sormadım. Sorayım. …Ayağı acıyormuş. Bir daha saymayacağım.']]]},
    {id:'sessiz',if:f => f.phase === 'night',say:['worry|Bazen gece hiç ses olmuyor ya. O zaman kulağımda kendi kalbimi duyuyorum. Tempo tutuyor.','Sizde de oluyor mu?'],pick:[
      ['honest','Oluyor. Uyuyamadığım gecelerde.',['calm|O zaman ikimizinki aynı anda atıyordur belki. Garip şey.']],
      ['kind','Say onu. Yüze varmadan uyursun.',['Denedim, yetmiş ikide uyuyorum hep. Yüzü hiç görmedim.']],
      ['joke','Benimki marş çalıyor.',['joy|Hangi marş? Hangi marş? Şimdi hiç uyuyamam!']]]},
    {id:'ucurtma',if:f => f.phase !== 'night' && f.season !== 'winter',say:['joy|Eski bir haritadan uçurtma yaptım! Harita eskiydi, sordum! Rüzgâr da tam yerinde. Gelir misiniz? İki dakika!'],pick:[
      ['kind','İpi ver bakayım.',['joy|Yükseliyor! Yukarı, yukarı! Çavuş bakıyor! Çavuş gülüyor mu? Gülüyor!']],
      ['firm','Önce işim, sonra uçurtma.',['calm|Olur. Ağaca bağlarım, bekler. İşiniz bitince buradayım.']],
      ['joke','Haritada nereye uçuyor?',['joy|Kuzeye! Bizi geçti bile!']]]}
  ],
  story:[
    {open:'Ağabeyin sonunda geldi mi?',say:['joy|Geldi! Bir gece! Bataryası buradan geçiyordu, iki saat izin vermişler.','calm|Beni tanımadı önce. “Luc nerede” dedi bana. Ben “benim” dedim. Boyum onu geçmiş.','sad|Bir parmağı yok artık. “Topçuda olur” dedi. Gülerek dedi. Annem bilmiyormuş, ben de söylemeyeceğime söz verdim.'],
      pick:[['honest','Zor bir söz vermişsin.',['calm|Evet. Mektupta her “iyi” yazdığımda aklıma geliyor.']],['kind','İki saat ne yaptınız?',['joy|Ekmek yedik! Hiç konuşmadık neredeyse! En güzel iki saatti!']],['firm','Sözü tut. Kendi söylesin annesine.',['warm|Tutuyorum. O da söyleyecek. Kışa kadar söyleyecekmiş.']]]},
    {open:'Çavuşun defterini okumuşsun.',say:['calm|Okudum. Hepsini okuyamadım, bir gecede bitmiyor.','Önce sayı sandım. Sonra isimlere bakınca… Her birinin yanında küçük bir şey yazıyor. “Islık çalardı.” “Solaktı.” “Borcu vardı, ben ödedim.”','Çavuş bana “ister misin” dedi. Ne istediğimi sormadı. Ben de “isterim” dedim. Artık akşamları bana isim okutuyor.'],
      pick:[['kind','Ağır gelirse söyle.',['warm|Geliyor. Ama trampet de ağırdı ilk ay.']],['firm','Doğru yaz, eksik bırakma.',['proud|Bırakmam. Yanlış yazınca silmiyorum, yanına yazıyorum. Kural bu.']],['joke','Benim yanıma ne yazacaksın?',['joy|Bakmak yasak! …“Şakası güzeldi” yazdım. Şimdilik!']]]}],
  quiz:[
    {id:'fear',say:['Siz çocukken en çok neden korkardınız?'],pick:[
      ['karanlik','honest','Karanlıktan.',['joy|Ben de! Yani eskiden! Yani geçen haftaya kadar!']],
      ['yalniz','honest','Yalnız kalmaktan.',['warm|Ben burada hiç yalnız kalamıyorum, çadırda altı kişiyiz. İsterseniz sıkışırız.']],
      ['hic','proud','Hiçbir şeyden.',['worry|Hiç mi? Örümcek bile mi? Vay be.']]]},
    {id:'skill',say:['joy|Bir gecede bir şey öğrenebilseniz ne öğrenirdiniz? Çalışmadan! Sabah kalkınca biliyorsunuz!'],pick:[
      ['calgi','kind','Bir çalgı çalmayı.',['joy|Trampet! Trampet deyin! Ben öğretirim, bir gecede olmaz ama öğretirim!']],
      ['dil','firm','Bir dil.',['Bir ayda üç kelime Almanca öğrendim. Bir gecede olsa fena olmazdı.']],
      ['uyku','joke','Uyumayı.',['joy|Haha! Onu ben biliyorum! Başını koyuyorsun, bitiyor!']]]}],
  echo:{
    why:{soz:'joy|“Kendime söz verdim, ondan kalkıyorum” demiştiniz ya. Ben de kendime söz verdim. Üç sabah oldu!',korku:'calm|“Kalkmazsam gerisi gelmez” demiştiniz. Bu sabah tam yatacakken aklıma geldi, kalktım.',ses:'joy|Çok gürültü yapıyorum diye kalkıyormuşsunuz ya. Bu sabah daha çok yaptım! Duydunuz mu?'},
    hero:{tekrar:'“Küçük işi her gün yapmak” demiştiniz kahramanlık için. Anneme yazdım, “kahramansın” diye. Ne oldu bu çocuğa demiş.',an:'joy|“Doğru anda öne çıkmak” demiştiniz! Dün öne çıktım! Yemek sırasında. Çavuş geri yolladı.',yok:'“Kahraman yok, hazırlanan var” demiştiniz. Yedek sopa hazırladım. Dün biri kırıldı! Hazırdım!'},
    fear:{karanlik:'Karanlıktan korkardım demiştiniz. Yeni gelen ere söyledim, adınızı vermeden. Rahatladı çocuk.',yalniz:'warm|Yalnız kalmaktan korkardım demiştiniz. O yüzden bugün önünüzden üç kere geçtim.',hic:'worry|Hiçbir şeyden korkmam demiştiniz. Çadırınıza örümcek girdi bu sabah. Ben çıkardım, söylemedim. Şimdi söyledim.'},
    skill:{calgi:'joy|Bir çalgı öğrenmek isterdim demiştiniz! Size yedek sopaları ayırdım. Hazır olunca!',dil:'Bir dil demiştiniz. Ben dördüncü kelimeyi öğrendim. O da yemek.',uyku:'joy|Uyumayı öğrenmek isterdim demiştiniz. Size ninni besteledim! Biraz hızlı oldu, uyutmuyor.'}
  },
  me:{low:['Sizden biraz çekiniyorum. Apolet parlıyor çünkü.'],mid:['warm|Siz gelince çadırda herkes susuyor, ben susmuyorum. Demek ki iyisiniz.'],high:['joy|Büyüyünce sizin gibi olacağım! Biraz daha uzun ama!'],good:['joy|Yüzde {rate}! Yüz üzerinden! Neredeyse bütün trampet!'],bad:['worry|Yüzde {rate} dediler. Az mı? Az galiba. Ben okulda daha azını almıştım.']},
  trait:{honest:['Kötü olunca “kötü oldu” diyorsunuz. Büyükler genelde “göreceğiz” der.'],firm:['“Bugün” deyince bugün oluyor sizde. Bizim evde “bugün” haftaya demekti.'],kind:['Bana kızarken bile sesiniz kısık. Çavuşa söyledim, “örnek alın” diye. Demedim aslında.'],witty:['joy|Son şakanızı üç çadır biliyor artık! Ben anlattım! Sonunu unuttum, uydurdum!']}
});

add('dupin',{
  word:['sly|Tamam. Şahidim yok, yazılı bir şey de istemiyorum. Yüzünüz yeter.','calm|Olur. Ben kimseye söylemem, siz de kendinize unutturmayın.'],
  what:['sly|Söz mü? Bana? Ateşiniz var mı? Neyse, söyleyin.','Dinliyorum. Küçük bir şey olsun, büyüğüne inanmam.'],
  did:['sly|Dün “yaparım” dediniz, yapmışsınız. Luc’e bir düğme daha gitti. Ceketim önden açık geziyorum.','calm|Dünkü sözünüz tutmuş. Ben de dün bir şey yaptım, şaşırtmayayım diye söylemiyorum.'],
  didnt:['calm|Dün “tamam” demiştiniz. Olmamış. Hoş geldiniz, yer var, oturun.','sly|Dünkü söz yatmış. Sizinle birlikte yatmıştır, sıcak olur.'],
  on:{
    up:['sly|{rank}. Selamı artık iki parmak yukarıdan vereceğim, omzum ağrıyor.|Mahsus yapmayın bunu.','calm|{rank} oldunuz ha. Ben “olmaz” diyordum, üç kişi şahit.|Üçüne de sus payı verdim.'],
    down:['calm|{rank}. Fazla sürünmeyin yerde, ıslanıyor insan.|Ben denedim. Kurumak kalkmaktan uzun sürüyor.','sly|Düşmüşsünüz. Size bir sır: ilk gün herkes bakar, üçüncü gün kimse hatırlamaz.|Siz hatırlayın yeter.'],
    away:['sly|{gone} gün. Çadırınıza yerleşmeyi düşündüm. Minderi denedim, sert.','calm|{gone} gün görünmediniz. Ben de bir keresinde kayboldum, dönünce kimse sormadı.|Sormaları iyi bir şeymiş, sonradan anladım. O yüzden soruyorum: neredeydiniz?'],
    sick:['sly|Yatıyormuşsunuz. Ustaca bir hareket. Yalnız sizinki gerçekmiş, öyle olunca tadı kalmıyor.','calm|Hastayken sizi rahat bırakıyorlar mı? Bırakmıyorlarsa “öksür” derim, öksürün, kaçarlar.'],
    rest:['joy|Dinlenme günü! Yılda birkaç kere aynı fikirde oluyoruz orduyla.','sly|Bugün yatmak serbest. Kreatinle diş hariç. Birisi hep “hariç” diyor, o kişiyi bulacağım.'],
    both:['calm|İkisini de atlamışsınız. Ben ayda bir atlarım, o yüzden erim. Siz hangi rütbeyi düşünüyordunuz?','worry|Bakın şakayla söylüyorum ama ciddi: iki dakikalık işe iki rütbe. Kumar masasında bile böyle el görmedim.'],
    creatine:['calm|O bardak masada durmuş bütün gün. Ben de önünden geçtim, “içsin” dedim, geçtim.|Söyleseydim keşke. Neyse, bugünkü duruyor.','sly|Tozu unutmuşsunuz. İçine tuz diye çorbaya katsam? Hayır mı? Peki.'],
    teeth:['sly|Dişler unutulmuş. Yatak çekmiştir sizi. Yatakla konuşup anlaşmak lazım: önce fırça, sonra sen.','calm|Azı dişim çekildiğinde üç kişi tuttu beni. Biri hâlâ topallıyor.|Fırçalayın, ben hatırladıkça terliyorum.'],
    english:['sly|Dün İngilizceyi asmışsınız. Ben de okulu asardım. Bakın nereye geldim.','calm|Bir cümlelik ders {call}. Ben esnerken bile daha uzun cümle kuruyorum.','worry|Dünkü ders duruyor. Tembelliğin de bir usulü vardır: kısa işi hemen yap, uzun yat.'],
    trial:['calm|Savunma. {clean7} gün geçmiş, {need} lazım. Az kalmışken heyecan yapan çok gördüm.|Heyecan yapmayın. Sıkıcı olun. Bende ders var isterseniz.','sly|Çadırda herkes sayı sayıyor. {clean7}, {clean7}, {clean7}. Bebek bekliyoruz sanki.'],
    streak:['sly|{streak} gün. Sinir bozucu olmaya başladı. Ben de sabahları istemeden uyanıyorum.','calm|{streak} gündür üst üste. Ben on iki yıldır üst üste askerim, kimse çentik atmıyor.'],
    bad:['sly|Dün {ydone} iş. {yplan} yazılmış. Aradaki fark bana benziyor, uzaktan akraba.','calm|Dün olmamış, bugün bakıyorum yüzünüz asık. İkisini birden taşımayın, dünü bırakın yere, köpek yer.','warm|Kötü günün iyi tarafı var. Ertesi gün bir şey yapınca hemen belli oluyor.'],
    good:['sly|Dün tam yapmışsınız. Çavuş gülmedi ama homurdanmadı da. Bizde bu bayramdır.','calm|Dün iyiydi diyorlar. Ben de dün çorabımı yıkadım. Herkes kendi çapında.'],
    done:['joy|Bitti mi? O zaman gelin size hiçbir şey yapmamayı göstereyim. Uzmanı benim, bedava.','calm|Bugün bitmiş. Kafanız rahat oturacaksınız. Ben oturunca kafam rahat olmuyor, aradaki fark buymuş.'],
    night:['calm|{open} bekliyor. Şu an kalkarsanız iki dakika. Kalkmazsanız yarın bütün gün konuşacağız.','sly|Yatak sizi çağırıyor, {open} da çağırıyor. Yatak daha güzel konuşur, dinlemeyin.'],
    kept:['calm|“{promise}”. Yapıldı ha. Dişime kadar şaşırdım, azı dişim yok, oraya kadar.','sly|“{promise}” demiştiniz. Olmuş. Şimdi ben de bir şey yapmak zorunda hissediyorum, sevmedim bu hissi.'],
    broken:['sly|“{promise}” suya düşmüş. Yüzme biliyor muymuş bari?','calm|“{promise}” yapılmamış. Bana söz vermek hafif gelir insana. Çavuşa verin bir dahakini, daha ağır basar.'],
    small:['sly|Bugün selam verirken elim kaşındı. Kaşıdım. Subay “selamı uzattın” diye övdü.','Bir çift çorabım vardı, biri kayıp. Yas tutuyorum, tek ayakla.','calm|Çadırın tepesinde delik var. Yıldız görünüyor. Yamatmıyorum.','sly|Luc bana “abi” dedi. Üç düğme istedi sonra. Çocuk büyüyor.','Yeni er bana sordu, burada en iyi yer neresi diye. Söyledim. Şimdi en iyi yerimde o oturuyor.','calm|Bugün hiç şikâyet etmedim. Şu ana kadar. Bunu saymazsak.'],
    edge:['worry|Çavuşla konuştum. Hakkınız kalmamış. O adam sayı söylerken şaka yapmaz.|Bugün sıkıcı bir gün geçirin, rica ediyorum.','calm|Uçurumun kenarındasınız diyorlar. Kenarda durulur, sorun yok. Yeter ki bugün aşağı bakmayın.'],
    near:['sly|{nextRank} kokusu geliyor. Bozmayın. Ben tam böyle bir günde sabah kalkmamıştım, onbaşıyken.','calm|{nextRank} yakınmış. Sevinmeyi sona saklayın, erken sevinen erken yoruluyor.'],
    record:['sly|{streak} gün, kendi rekorunuz. Benimki dört ay. Onbaşılıkta. Kırın onu, rahatlayayım.','warm|En uzun seriniz bu, {streak}. Bir şey hissediyor musunuz? Ben hissettim, garip.'],
    back:['warm|Bir gün düşüp ertesi gün kalkmışsınız. Ben o ertesi günü hiç yapamadım zamanında. Bakın, bunu ciddi söyledim.','sly|Evvelki gün yattınız, dün kalktınız. Yarısını ben de biliyorum bu hareketin.'],
    long:['sly|{since} gün. Şikâyetlerim birikti, sıraya koydum. Hangisinden başlayayım, ekmek mi, çavuş mu?','calm|{since} gündür uğramadınız. Küsmedim. Küsmek için enerji lazım.'],
    skip:['sly|“{skip}” ile aranız açık. {skipOf} randevunun {skipN} tanesine gitmemişsiniz.|Ya ayrılın ya barışın, arada kalan üzülüyor.','calm|“{skip}” hep kalıyor. Ben kaçtığım işin yanına oturuyorum, yapmadan. Bir süre sonra sıkılıp yapıyorum.'],
    badday:['sly|Bugün {badDay}. Kayıtlara göre sizin tembellik gününüz, yüzde {badDayRate}. Benim yedi tane var ondan.','calm|{badDay} sizi hep deviriyormuş. Bugün en kolay işi ilk yapın, gün şaşırsın.'],
    monday:['calm|Pazartesi. Pazartesiye inanmıyorum. Pazartesi de bana inanmıyor.','sly|Hafta başı büyük laflar edilir. Salı günü görüşelim bence.'],
    sunday:['calm|Pazar. Yedi günde {weekDone} iş yapmışsınız. Ben saymadım, kendiminkini de saymadım. Özellikle kendiminkini.','sly|Haftayı yüzde {rate} ile kapatıyorsunuz. Çavuş söylerken sesi titredi, sevinçten mi hüzünden mi, onu çözemedim.'],
    gym:['sly|Dün antrenman yapmışsınız. İsteyerek ağır şey kaldırmak. Bizde buna ceza deniyor.'],
    nogym:['calm|Dün antrenmandan kaçmışsınız. Kaçmak da efor aslında. Ama saydırmıyorlar, denedim.'],
    study:['calm|Dün kitap başındaymışsınız. Ben bir kitabı bitirdim hayatımda. İnceydi. Sonu kötüydü, köpek ölüyor.'],
    nostudy:['sly|Dün ders kaynamış. Bende bir yöntem var: kitabı açıyorum, bakmıyorum, vicdan bir süre idare ediyor.'],
    poor:['joy|{gold} altın! Benim seviyeme indiniz! Oturun, fakirliğin püf noktalarını anlatayım.'],
    rich:['sly|{gold} altınınız varmış. Biz ne zamandır arkadaşız sizinle? Uzun zamandır, değil mi?'],
    vow:['calm|Yemininizi duymuştum. “{vow}” Ben de bir kere yemin ettim, bırakacağım diye. Neyi bırakacağımı unuttum.'],
    boss:['sly|“{boss}” diye biri varmış, onunla dövüşüyormuşsunuz. Yüzünü biliyorum. Sabahları yanımda uyanıyor.']
  },
  air:{
    winter:['Ayak parmaklarımı saydım bu sabah. On. Her sabah sayıyorum, kışın sürpriz istemem.','sly|Kışın iki battaniyeyle yatıyorum. İkincisi kimin, sormadım.','calm|Kar güzel aslında. Uzaktan, içeriden, çorbayla.'],
    spring:['Baharda çiçek açıyor her yer. Ben hapşırıyorum. Doğa bana karşı.','sly|Hava ısındı. Artık “üşüdüm” diye kaçamıyorum, yeni bahane arıyorum, önerilere açığım.'],
    summer:['Sıcak. Gölgeyi takip ediyorum. Öğlene doğru süvari çadırına kadar geldim.','calm|Yazın nöbet kısa sürüyor sanki. Aynı süreymiş. Ölçtüler.'],
    autumn:['Yaprak döküldü, çadırın deliği açıldı. Yıldız sayısı arttı.','sly|Sonbaharda hüzün basar derler. Bende hep vardı, mevsim yetişti.'],
    dawn:['worry|Bu saatte sizi görmek… Ben hâlâ yatmadım, siz çoktan kalktınız. İkimizden biri yanlış yaşıyor.','calm|Sabah oldu mu şimdi? Kimse bana sormadan oluyor bu.'],
    night:['calm|Gece ikide herkes dürüst oluyor. Nöbette kaç kişinin derdini dinledim, sabah hiçbiri yüzüme bakmadı.','sly|Uyku tutmadı mı? Bende fazla var, vereyim.']
  },
  to:{
    honest:['calm|Tamam. Söylediniz, ölmediniz. İlk seferinde insan öleceğini sanıyor.','sly|Bunu bir subaydan duydum ya, akşam birine anlatmazsam patlarım. Anlatmam. Belki yarısını.'],
    excuse:['sly|Fena değil. Biraz daha acıklı söyleyin, omuzlar düşsün. Bakın, böyle.','calm|Buna on puan veriyorum. İşe yaramıyor ama on puan.'],
    firm:['calm|Göreceğiz. “Göreceğiz” derken yüzüm böyle, kötü niyetim yok.','sly|Ben de bir kere “bugün” demiştim. Hangi yıl olduğunu sormayın.'],
    lie:['sly|Hımm. Yalan söylerken gözünüz kapıya kaçtı. Kapı yok burada, çadır bu.','calm|Bana söylemeyin bunu, ben de yalancıyım. İki yalancı bir ateşe fazla.'],
    joke:['joy|Hah! Bunu bir düğmeye satın alırım.','sly|Güzel. Yalnız sonunda bekleyin biraz. Güldürmek nöbet gibi, sabır işi.'],
    grim:['calm|Acı ama güldüm. Doktor buna sinir diyor.','sly|Bu türden şakaları ben yaparım burada. Yetki belgem var.'],
    proud:['calm|Övünün, bana göre hava hoş. Benim övündüğüm son şey bir uykuydu. On dört saat.','sly|Sesiniz bir perde yükseldi. Şapkanız da küçülmüştür şimdi.'],
    humble:['sly|Alçakgönüllü subay. Müzeye koyarlar sizi.','warm|Güzel söylediniz. İnansam mı diye düşünüyorum. İnandım.'],
    cut:['joy|Silin gitsin! Benim listem bir satır: “Dayan.” Yıllardır yetiyor.','sly|Bakın bunda anlaşırız. Gereksizi atmak tembelin de çalışkanın da ortak dini.'],
    kind:['calm|Midem yanıyor, ayağım ıslak, yanımdaki horluyor. Şikâyet değil bu, tasvir.','warm|Fena değilim galiba. Tahtaya vuralım. Luc vursun, o iyi vuruyor.'],
    hard:['sly|Durum şu: ben buradayım, düşman orada, ortada çorba yok. Moral {morale}.','Arz ederim: iki şikâyet var, ikisi de benim. Moral {morale}.']
  },
  hub:['sly|Bitmedi mi? İyi, geri dönmek istemiyordum zaten.','calm|Sorun. Doğruysa söylerim, yalansa daha güzel söylerim.'],
  bye:['sly|Giderken arkanıza bakmayın, hemen yatacağım.','calm|Görüşürüz. Büyük ihtimalle aynı yerde, aynı pozda.','Hadi. Çavuşa rastlarsanız beni çalışırken gördünüz.'],
  asks:[['Seninle benim aramdaki fark ne?',f => [f.cleanDays > 3 ? 'sly|Siz bu hafta {cleanDays} temiz gün geçirdiniz. Ben sıfırla açtım, sıfırla kapattım. İstikrar bende.' : 'calm|Bu hafta mı? Çok az. {cleanDays} temiz gününüz var. Ceketiniz daha iyi, o kadar.',f.top ? 'Bir de şu var. “{top}” işini neredeyse hiç kaçırmıyorsunuz. Bende öyle bir iş yok. Bir tane bile olsa insan tutunuyor.' : 'calm|Siz sabah kalkınca liste görüyorsunuz. Ben tavan görüyorum. Güzel tavan ama.']]],
  tip:['calm|Canınız istemiyorsa işin en aptal parçasını yapın. Kitabı açın, okumayın. Ayakkabıyı giyin, çıkmayın. Yarısında kendinizi yaparken buluyorsunuz.','sly|Yatağa oturmayın. Yatağa oturan yatar. Bunu yıllarca denedim, istisnası yok.','calm|“Yarın” derken hangi saat olduğunu da söyleyin. Söyleyemiyorsanız yapmayacaksınızdır. Ben hiç söyleyemedim.','sly|Büyük işi kimseye anlatmayın. Anlatınca yapmış gibi oluyor insan, tadı kaçıyor.','calm|Bir gün kaçırdıysanız ertesi gün yarım yapın. Yarım bile olsa. İki gün üst üste sıfır, bana dönüşmenin başlangıcı.'],
  tale:['sly|Bir gece nöbette birine “parola” dedim. Cevap vermedi. Üç kere sordum. Ateş edeceğim dedim, yine ses yok.|Sabah baktık, çalı. O günden beri çalıya da saygılıyım.','Askere yazılırken bana “neye yatkınsın” dediler. “Yatmaya” dedim. Yanlış anladılar, keşif koluna verdiler. Yere yatıyorsun bütün gün.|En sevdiğim üç aydı.','calm|Babam saatçiydi. Dükkânda kırk saat vardı, hepsi başka zamanı gösterirdi.|“Hangisi doğru” diye sordum. “Müşterinin aldığı” dedi. Hayat görüşüm oradan geliyor.','sly|Bir kere madalya veriyorlardı, yanlışlıkla benim adım okundu. Çıktım, aldım, iki gün taktım.|Asıl sahibi geldi. Aynı isim, başka bölük. Madalyayı verdim. O iki gün hiç şikâyet etmemişim, sonradan fark ettim.','Karavanada bana iki kaşık fazla koydular. Suçluluk duydum, birini geri verdim.|Uyandım. Rüyaymış. Rüyamda bile bir kaşık geri veriyorum, düşünün.'],
  view:{
    morel:['sly|Çavuş mu? Adam çizmesiyle konuşuyor. Bize bağırıyor, çizmesine “aferin” diyor.','calm|Beni on kere cezalandırdı, on birincisinde yanıma oturdu, sigarasını verdi. Cezası bitince konuşan tek adam.'],
    luc:['warm|Luc çok konuşur, çok sorar, çok koşar. Yorucu çocuk. Bir şey olsa yaşayamam. Bunu duymadınız.'],
    margot:['sly|Margot’ya altı düğme, iki akşam bulaşık, bir de özür borcum var. Faizini çorbayla alıyor, tuzsuz koyuyor.'],
    renaud:['calm|Doktor azı dişimi çekti, eline sağlık diyemedim, ağzım doluydu.'],
    petit:['sly|Petit saymadan nefes almıyor. Bir gece üstünü örttüm, sabah battaniyeyi envantere yazmış.'],
    valcourt:['sly|Valcourt benimle konuşurken üç adım geride duruyor. Koku yüzünden sanıyordum. Meğer karşısındakini bütünüyle görmek istermiş. Koku da varmış.'],
    etienne:['calm|Étienne beni gözüyle takip ediyor bazen. Bir şey söyleyecek gibi. Ben kaçıyorum, o susuyor. Böyle iyi.'],
    armand:['sly|Armand bana “gel güreşelim” dedi. Yere yattım, “kazandın” dedim. Çok bozuldu.'],
    lambert:['Lambert tembelliğimi ölçmek istedi. Yarıda bıraktı, “aletim yetmiyor” dedi. Gurur duydum.'],
    sylvie:['sly|Sylvie şiirlerimi okumuş. “Şifre aradım” dedi. “Ne buldun” dedim. “Yazım hatası” dedi.'],
    krause:['calm|Krause koskoca general, benimle satranç konuşuyor. Kural bilmediğimi söylemedim. Bir aydır başımı sallıyorum.'],
    jacques:['warm|İhtiyar Jacques bana “evlat” diyor. Otuz sekiz yaşındayım. Ses etmiyorum, hoşuma gidiyor.']
  },
  gossip:['sly|Petit gece uykusunda sayı sayıyormuş. Dün “dört bin iki” deyip gülmüş.','Bir er bıyık bırakıyor. Altı kıl. Hepsinin adı var.','Nöbetçi kulübesinin arkasında biri turşu kurmuş. Çavuş arıyor. Bir hafta daha lazım, oyalayın.','calm|Yeni gelenlerden biri geceleri ağlıyor. Kimse alay etmedi. Bizimkiler bazen iyi insan oluyor, kendilerine gelince geçiyor.','sly|Luc bir kıza mektup yazmış. Üç satır. İkisi trampet hakkında.'],
  chat:[
    {id:'dugme',say:['Bir şey itiraf edeyim. Düğmelerle bahse giriyoruz ya. Kutuda yetmiş üç düğme oldu. Hepsi benim değil artık, ordunun.','sly|Ne yapayım bunlarla?'],pick:[
      ['kind','Geri dağıt. Kış geliyor.',['calm|Dağıtayım mı? Gece, gizlice. Sabah herkes ceketini ilikler, kimse anlamaz. …Güzelmiş bu.']],
      ['joke','Birliğin hazinesi say, faize ver.',['joy|Petit’ye götürdüm, ağladı! “Sonunda bir yatırımcı” dedi!']],
      ['money','Kantinle takas et, düğmeye ekmek.',{skill:'money',hard:0,yes:['joy|Bir düğme bir ekmek! Margot pazarlığa gelmedi ama siz kurunca kabul etti. Çadır doydu bu akşam!'],no:['sly|Margot düğmeleri aldı, “borcuna saydım” dedi. Ekmek yok, borç hâlâ var.']}]]},
    {id:'siir',say:['worry|Bir şiir yazdım. Okuyacağım, yorum yok. Tamam mı?','“Ay çıktı, ben de çıktım. O kaldı, ben battım.”'],pick:[
      ['honest','İkinci yarısı güzel.',['calm|İlk yarısını ay yazdı zaten. …Güzel mi dediniz? Güzel dediniz.']],
      ['joke','Ay şikâyetçi olmuş mu?',['joy|Hah! Üçüncü dize o! “Ay da şikâyet etti.” Oldu bu!']],
      ['kind','Başka var mı?',['worry|On dokuz tane. Kimseye söylemedim. Getireyim mi? Getirmeyeyim. Belki yarın.']]]},
    {id:'perrin',say:['sad|Perrin’in ölüm günü bugün. Ayağı olan arkadaşım. Her yıl o gün birine “nasılsın” diye soruyorum, cevabı da dinliyorum.','Bu yıl size denk geldi. Nasılsınız?'],pick:[
      ['honest','Yorgunum. Aslında bayağı yorgunum.',{say:['calm|Tamam. Oturun. Neresi yorgun, kafa mı, bacak mı?'],pick:[
        ['honest','Kafa.',['calm|O zaman konuşmayalım. Ateşe bakalım biraz. Perrin de öyle yapardı.']],['joke','Şapka taktığım yer.',['joy|Orası kafa işte! Hah. Tamam, iyisiniz siz.']]]}],
      ['proud','İyiyim, bir şeyim yok.',['calm|Perrin de öyle derdi. Ayağınıza bir bakın bari, benim için.']],
      ['kind','İyiyim. Sen nasılsın bugün?',['sad|Bugün mü? Biraz kötü. Sorduğunuz iyi oldu. Yarın yine şikâyet ederim, düzelirim.']]]},
    {id:'teklif',say:['sly|Bana onbaşılık teklif edildi. Yine. Çavuş “düşün” dedi. Üç gündür düşünüyorum, başım ağrıdı.'],pick:[
      ['firm','Kabul et. Dört aydan uzun sürsün bu sefer.',['calm|Dört ay bir gün mesela. Hedefi öyle koyayım. Hedef küçük olunca korkmuyorum.']],
      ['honest','İstemiyorsan alma.',['calm|İstemiyor muyum, korkuyor muyum, onu ayıramıyorum. İkisi de midemde aynı yerde.']],
      ['joke','Şikâyet hakkın elinden alınır.',['worry|Alınır mı? Bunu çavuş söylememişti! Yazılı isterim!']]]},
    {id:'uyku',say:['calm|Dün gece uyuyamadım. Ben. Ben uyuyamadım. Çadırda herkes şaşırdı.','Kafamda eski işler dönüyor, yapmadıklarım.'],pick:[
      ['health','Kalk, yaz onları, sonra yat.',{skill:'health',hard:0,yes:['joy|Yazdım. Yedi madde çıktı, kafamda yüz taneydi. Yedi tane için uyanık kalınmaz dedim, uyudum.'],no:['calm|Yazdım, daha çok aklıma geldi. Ama elim yoruldu, o uyuttu beni.']}],
      ['honest','Bende de dönüyor o çark.',['warm|Sizde de mi? Garip rahatladım. Rütbeyle geçmiyormuş demek.']],
      ['hard','Gündüz çalışan gece uyur.',['sly|Doğru. Acı ama doğru. Yarın bir şey yapıp deneyeyim, bilim için.']]]},
    {id:'cizme',say:['sly|Çavuş bana yeni çizme verdi, sormadan. Bir şey mi istiyor sizce?'],pick:[
      ['kind','Eskisi delikti. Görmüş.',['calm|Görmüş ha. On iki yıldır kimse ayağıma bakmamıştı. Ne diyeceğim şimdi ben o adama?']],
      ['joke','Seni uzağa yollayacak.',['worry|Biliyordum! Çizmenin topuğu da sağlam, uzak yer bu!']],
      ['firm','Teşekkür et, giy, bitti.',['calm|Teşekkür mü? Nasıl oluyordu o? …Tamam. “Sağ ol” derim, kaçarım.']]]},
    {id:'kart',if:f => f.phase === 'night' || f.phase === 'dusk',say:['sly|Bir el atalım mı? Düğmesine. Kaybeden yarın sabah kazanı ovar.'],pick:[
      ['mind','Dağıt.',{skill:'mind',hard:1,yes:['worry|…Kâğıt saydınız! Subay kâğıt sayar mı! Kazanı ovarım ama itiraz dilekçesi de yazarım!'],no:['joy|Üç as! Hah! Kazan sizin {call}! Yok yok, ben ovarım, siz bakın sadece. Kimse görmesin yalnız.']}],
      ['firm','Önce bugünün işi bitsin.',['calm|Bitince gelin. Kâğıtlar kaçmıyor. Ben de kaçmıyorum, ilk defa.']],
      ['honest','Kâğıtta hep kaybederim.',['joy|O zaman mutlaka oturun!']]]},
    {id:'ev',say:['calm|Evden paket geldi. Annem çorap örmüş. Boyu çocuk çorabı. Beni hâlâ on iki yaşında sanıyor.','Giysem ayağım girmez, atsam olmaz.'],pick:[
      ['kind','Luc’e ver, tam ona göre.',['warm|Verdim. Annemin ördüğünü söyledim. Çocuk çıkarmıyor ayağından, yatarken de.']],
      ['joke','Eldiven yap.',['joy|Denedim! Başparmak dışarıda kalıyor! Ama oluyor!']],
      ['honest','Annene yaz, boyunu söyle.',['calm|Yazarım. “Büyüdüm” yazarım. İnanmaz, ama yazarım.']]]}
  ],
  story:[
    {open:'Sancaktarı sırtında taşıdığını duydum.',say:['worry|Kim söyledi? Söylenmesin demiştim. Yok öyle bir şey. Yani var da, yok.','calm|Herkes geri koşuyordu, ben de koşuyordum. O düştü. Ben de takıldım ona, aslında takıldım. Yerdeyken baktım, direk sallanıyor.','Koşsam yetişirdim diğerlerine. Koşmadım. Neden bilmiyorum. On iki yıldır cevabını arıyorum, bulsam bir daha yaparım belki.'],
      pick:[['honest','Belki sebebi yoktur. Sen öylesindir.',['worry|Bunu geri alın. Bütün hayat görüşüm bozulur.']],['kind','İyi ki takılmışsın.',['warm|Takıldım evet. Resmî açıklamamız bu olsun.']],['joke','Tembellikten koşmadın yani.',['joy|Aha! Aradığım cevap! Yorulmuştum! Kapatalım bu konuyu!']]]},
    {open:'Kolundaki şerit yeni mi?',say:['sly|Bu mu? Leke. Dikilmiş leke.','calm|Onbaşıyım. Yine. Beş ay oldu, dört ayı geçtim. Geçtiğim gün hiçbir şey olmadı, trampet bile çalmadı. Sadece kalktım.','Yeni erler bana soru soruyor artık. Biri “siz hiç kaçtınız mı” dedi. Oturdum, hepsini anlattım. Sabah o çocuk benden önce kalkmıştı.'],
      pick:[['proud','Seninle gurur duyuyorum.',['worry|Demeyin öyle, bırakırım. …Bırakmam. Ama demeyin.']],['joke','Şikâyetler ne oldu?',['joy|Sürüyor! Artık resmî kanaldan!']],['firm','Beş ayı altı yap.',['calm|Bugünü yapayım da. Altı dediğiniz otuz kere bugün.']]]}],
  quiz:[
    {id:'friend',say:['calm|Bir arkadaşınız size borçlu. Ödeyemiyor, sizi görünce yolunu değiştiriyor. Ne yaparsınız?'],pick:[
      ['sil','kind','Silerim, arkadaş kalsın.',['warm|Perrin bana öyle yapmıştı. Sekiz frank. Hâlâ aklımda, yani silinmemiş ama iyi ki silmiş.']],
      ['iste','firm','Yolunu keser, konuşurum.',['calm|En temizi. Zor olanı, ama utanan adamı kurtarır.']],
      ['bekle','honest','Ben de yolumu değiştiririm.',['sly|İkiniz de aynı ağacın arkasında karşılaşırsınız. Başıma geldi.']]]},
    {id:'young',say:['On sekiz yaşınıza tek cümle yollayabilseniz ne yazardınız?'],pick:[
      ['basla','firm','“Bekleme, başla.”',['calm|Benim on sekizlik onu okur, yarın başlarım der. Tanırım.']],
      ['takma','kind','“Bu kadar takma.”',['warm|Güzel. Ona da lazım, size de. Bana lazım değil, ben fazla takmamışım.']],
      ['uyku','joke','“Uyu.”',['joy|Kısa, net, uygulanabilir. En iyi emir!']]]}],
  echo:{
    lazy:{tembel:'sly|“Tembelim” demiştiniz bana. O gün bugündür izliyorum. Yalancısınız, tembel böyle olmaz.',yorgun:'calm|“Yorgunum” demiştiniz. Bugün daha mı iyisiniz, yoksa alıştınız mı?',hicbiri:'sly|“Meşgulüm” demiştiniz. Ben de meşgul görünmeyi denedim. İki saat sürdü, çok yoruldum.'},
    money:{al:'“Keseyi göster önce” demiştiniz. Kese buldum. Boş. Yine de aklıma siz geldiniz.',alma:'calm|“Üç ayda çürürüm” demiştiniz. O laf kafama takıldı. Ben kaç aydır çürüyorum diye hesapladım, hoş çıkmadı.',yari:'sly|Altını alıp gizlice çalışırım demiştiniz ya. Birine anlattım, “hastadır o” dedi. Savunmadım sizi.'},
    friend:{sil:'calm|“Borcu silerim” demiştiniz. Birinin bana borcunu sildim dün. İki düğme. İçim rahat, ceketim açık.',iste:'“Yolunu keser konuşurum” demiştiniz. Çavuş dün benim yolumu kesti. Siz mi söylediniz ona?',bekle:'sly|“Ben de yolumu değiştiririm” demiştiniz ya. Dün sizi uzaktan gördüm, yol değiştiriyordunuz. Kime borcunuz var?'},
    young:{basla:'calm|“Bekleme, başla” demiştiniz on sekiz yaşınıza. Duvara yazdım. Çadırda duvar yok, beze yazdım. Bakıyorum arada.',takma:'warm|“Bu kadar takma” demiştiniz. Bugün yüzünüze bakıyorum da, on sekizlik hâlâ dinlememiş.',uyku:'sly|“Uyu” demiştiniz kendinize. Öğüdünüzü tuttum. Çavuş kızdı. Adınızı verdim.'}
  },
  me:{low:['calm|Sizi henüz çözemedim. Acele etmiyorum, hiçbir şeyde etmem.'],mid:['sly|Yanınızda şikâyet etmek rahat. Bu bende bir çeşit madalyadır.'],high:['warm|Beni adam yerine koydunuz. Mecburen adam oluyorum, çok yorucu.'],good:['sly|Yüzde {rate}. Sizi görünce oturduğum yerden kalkasım geliyor. Kalkmıyorum ama geliyor.'],bad:['calm|Yüzde {rate}. Kötü hafta. Bende kötü hafta diye ayrı bir şey yok, hepsi öyle, o yüzden panik yapmıyorum. Siz yapın biraz.']},
  trait:{honest:['Lafı dolandırmıyorsunuz. Dolandıracak adam lazımsa ben varım.'],firm:['“Yapacağım” deyince içim sıkılıyor, çünkü yapıyorsunuz.'],kind:['Adımı soyadımla değil, adımla söylediniz bir kere. Küçük şey. Küçük değil.'],witty:['Şakada bana yetiştiniz. Sıkı durun, yedekte malzemem var.']}
});

add('margot',{
  word:['warm|Olur. Unutursan kaşıkla kovalarım.','joy|Bak söyledin, duydum! Şimdi git yap, çorba bekler seni.'],
  what:['warm|Söz mü vereceksin? Ellerimi sileyim, dinliyorum.','Neyin sözüymüş bakalım?'],
  did:['joy|Dün “yapacağım” demiştin, olmuş! Dur, sana dipten koyayım, eti orada.','warm|Dediğini yapmışsın dün. Omuzların inmiş, fark ettin mi?'],
  didnt:['calm|Dün “yapacağım” demiştin. Olmamış. Tabağını yine de ayırdım.','worry|Dünkü lafın havada kalmış. Bugün önce karnını doyur, sonra yap, aç adam söz tutamaz.'],
  on:{
    up:['joy|{rank}! Gel sarılayım, sonra ciddi oluruz.|Bugünkü çorbaya senin adını verdim. İçinde her şey var.','warm|{rank} olmuşsun diye duydum. İlk geldiğin günü hatırlıyorum, kaşığı ters tutuyordun yorgunluktan.'],
    down:['calm|Üzgünsün, belli. Yanıma otur, soğan doğra, kimse ağladığını anlamaz.','warm|{rank}. Olsun. Tencerem sana göre küçülmedi, aynı kepçe, aynı tabak.'],
    away:['worry|{gone} gün gelmedin. Her akşam bir tabak fazla koydum, sonra kedi yedi. Kedi şişmanladı, sorumlusu sensin.','warm|Geldin ya. {gone} günü boş ver şimdi. Elini yıka, otur.'],
    sick:['worry|Yüzün limon gibi. Boğazın acıyor mu? Ballı su koydum, sıcak sıcak iç.','warm|Yat sen. Çadırın önünde kim gürültü yaparsa kepçeyle konuşur benimle.'],
    rest:['joy|Boş günmüş bugün! Gel patates soy. Şaka şaka. Otur, ben soyarım, sen konuş.','warm|Dinlen kuzum. Yalnız o beyaz tozunu iç, bir de dişini unutma, gerisi yarına.'],
    both:['worry|Dün ikisini birden atlamışsın. Bir şey mi oldu dün? İnsan durduk yere kendini böyle bırakmaz.','calm|Kreatin yok, diş yok. İki rütbe gitmiş diyorlar. Rütbeyi bilmem, ben senin kendine bakmadığını bilirim.'],
    creatine:['calm|Bardağını yıkayıp tezgâhın önüne koydum. Gözüne girsin diye. Dün arkada kalmış, ondan unuttun.','warm|Kreatini unutmuşsun dün. Kaşığını bardağın içine bıraktım, bakınca aklına gelir.'],
    teeth:['calm|Dişini fırçalamamışsın dün. Kocam da öyleydi. Güzel gülerdi gençken. Sonra gülerken eliyle kapatır oldu.','worry|Diş fırçan kupkuru. Bu akşam yemekten kalkınca doğru oraya, ben arkandan bakacağım.'],
    english:['calm|Dün ders kalmış. Eskiden tezgâha bir İngiliz tüccar gelirdi, parmakla anlaşırdık. Parmakla pazarlık olur, dertleşme olmaz.|Sen öğren, işine yarar.','worry|Dünkü kalıbını atlamışsın. Kahveni koyarken “çalış” diyecektim, dilimin ucuna geldi, sustum. Bir daha susmam.','warm|İngilizce dünden kalmış. Bir dakika canım. Çorba kaynayana kadar üç tane öğrenirsin.'],
    trial:['warm|Yedi günlük savunmaymış, {clean7} gün geçmiş. Ben bu hafta sana hafif yemek yapıyorum, ağır yemek adamı yatırır.','worry|{spare} hakkın kalmış diyorlar. Bu hafta kimseye yetişmeye çalışma, kendine yetiş.'],
    streak:['joy|{streak} gün! Her gün için bir nohut koydum kavanoza. Bak, dolmaya başladı.','warm|{streak} gün üst üste. Ben de {streak} gündür her sabah sana bakıp “bugün de geldi” diyorum.'],
    bad:['warm|Dün pek yolunda gitmemiş. {ydone} iş yapmışsın yine de. Yaptığını da say, bir tek yapmadığını sayıyorsun.','calm|Dün eksik kalmış. Bugün listeye bakmadan önce bir bardak su iç. Vallahi fark ediyor.'],
    good:['joy|Dün hepsi tamammış! Gel, ekmeğin kabuğunu sana ayırdım, en güzel yeri.','warm|Dün güzel geçmiş. Bugün de yüzün açık. Hamur gibisin, dinlenince kabarıyorsun.'],
    done:['warm|Bitirmişsin işlerini. O zaman yarım saat hiçbir şey konuşmadan oturalım, ateş konuşsun.','joy|Bitti mi? Oh. Bak ben bitiremiyorum, bulaşık doğuruyor.'],
    night:['calm|Gece oldu, {open} kalmış. Hadi, suyu ben ısıttım, sen işini bitir.','warm|Uykun var, gözünden akıyor. {open} iki dakikalık. Yap, sonra seni kimse kaldırmaz.'],
    kept:['joy|“{promise}” dedin, yaptın! Kepçeyi iki kere daldırdım tencereye, hakkındır.','warm|“{promise}”. Tuttun. Ben de sana inanıp fazladan un yoğurmuştum, iyi ki yoğurmuşum.'],
    broken:['warm|“{promise}” kalmış. Söz verirken yüzün iyiydi, ne oldu sonra?','calm|“{promise}” olmadı demek. Kocam “yarın çatıyı yapacağım” derdi. Üç kış ıslandık. Sen üç kış bekletme.'],
    small:['Kediye Sardalya dedim. Gelmiyor. Sardalya koyunca geliyor, adını o sanıyor herhâlde.','joy|Bugün ekmek kabardı! İki gündür kabarmıyordu, bir şey demiştim ona, alındı.','calm|Ellerim soğan kokuyor. Yirmi yıldır. Kokmasa kendimi tanımam.','warm|Yeni gelenlerden biri bana “anne” dedi, kıpkırmızı oldu. Duymamış gibi yaptım, iki kepçe koydum.','Çavuşun kahvesine şeker attım, bilmiyor. Bir haftadır daha az bağırıyor.','worry|Kazanın dibi inceldi. Bir delinirse hep birlikte aç kalırız, dua edin kazana.'],
    edge:['worry|Çavuş geldi, bir şey demeden oturdu. Senin yerin kalmamış galiba. Bugün dikkat et kendine olur mu?','warm|Bugün yanlış yapma hakkın yokmuş. O zaman yavaş git. Sıcak tencere aceleyle tutulmaz.'],
    near:['joy|{nextRank} oluyormuşsun yakında! Kimseye demedim. Yalnız unu biraz fazla aldım.','warm|{nextRank} yakın diyorlar. Heyecandan yemek yememezlik yapma, bayılırsın törende.'],
    record:['joy|{streak} gün, en uzunuymuş! Kavanozu değiştirdim, nohut sığmadı!','warm|Hiç bu kadar uzun gitmemişsin. {streak} gün. Bak yüzüne, sen bile inanmıyorsun.'],
    back:['warm|Önceki gün yıkılmıştın, dün toparlamışsın. Çorba da öyledir, ikinci gün daha lezzetli olur.','joy|Kalkmışsın dün! Ben demiştim Dupin’e, “o yatmaz” diye.'],
    long:['worry|{since} gün oldu kantine uğramadın. Neyle besleniyorsun sen, havayla mı?','warm|{since} gündür yoktun. Yerine kimse oturmadı. Oturacak oldular, baktım, kalktılar.'],
    skip:['calm|“{skip}” hep tabağında kalıyor. {skipOf} kere koymuşlar önüne, {skipN} kere bırakmışsın.|Sevmediğin yemeği ben küçük küçük doğrarım. Sen de onu küçült.','warm|“{skip}” diye bir işin varmış, elin gitmiyormuş. Neden gitmiyor? Yorucu mu, sıkıcı mı? İkisinin çaresi ayrı.'],
    badday:['calm|Bugün {badDay}. Sen bu gün hep dağılıyormuşsun. Öğlen gel, birlikte yiyelim, arada toparlanırsın.','warm|{badDay} sana iyi gelmiyor galiba. Erken yat bu akşam da, yarın başka bir gün.'],
    monday:['warm|Pazartesi. Haftaya aç başlanmaz. Al şu ekmeği.','calm|Hafta başı bütün ordu suratsız. Kahveyi koyu yaptım, bir sana açık yaptım, miden için.'],
    sunday:['warm|Pazar bugün. Son yedi günde {weekDone} iş yapmışsın. Ben yirmi bir kazan yemek yaptım. İkimiz de yorulduk, otur.','joy|Pazar yemeği! Haftada bir gün eti kısmam. Haftan nasıl geçti diye sormadan önce ye.'],
    gym:['warm|Dün antrenman yapmışsın, yumurta ayırdım sana. İki tane. Üçüncüsünü Armand istedi, vermedim.','joy|Dün çalışmışsın, kolların kepçeyi tutarken titriyor! Afiyet olsun, ye ki yerini bulsun.'],
    nogym:['calm|Dün antrenman kalmış. Canın mı istemedi, halin mi yoktu? Halin yoksa yemekten, canın istemediyse kafadan.'],
    study:['warm|Dün ders çalışmışsın. Kafa da acıkır, ceviz koydum cebine.'],
    nostudy:['calm|Dün ders olmamış. Masanı kantine taşı istersen, ben çalışırken sen de çalışırsın, utanırsın bırakmaya.'],
    poor:['warm|{gold} altının kalmış. Benim defterde sana sınır yok ama alıştırmayayım.'],
    rich:['joy|{gold} altın biriktirmişsin! Bir şey al kendine, sıcak bir şey. Para giyilmiyor.'],
    vow:['warm|Yemin etmiştin ya, “{vow}” diye. Ekmek açarken aklıma geliyor bazen. İyi yemin.']
  },
  air:{
    winter:['worry|Kar yağınca kazanı iki kere kaynatıyorum. İlkinde ellerini ısıtıyorlar, ikincisinde yiyorlar.','warm|Kışın sıcak su iç, soğuk su içme. Ben bunu üç kışlada öğrendim.','Soğuk bastı. Un çuvalını içeri aldım, yanımda yatıyor.'],
    spring:['joy|Çayırdan ısırgan topladım! Çorbası olur, elim yandı ama olur!','warm|Bahar yorgunluğu diye bir şey var, uydurmuyorum. Yeşillik ye.'],
    summer:['worry|Sıcakta et durmuyor, akşama pişirdim hepsini. Bugün herkes şanslı, yarın herkes nohut.','warm|Güneşte şapkasız gezme. Beyin pişer, benden başka kimse pişirmesin.'],
    autumn:['joy|Elma zamanı! Tart yapacağım. Kaç kişiye düşer bilmem, sana düşer.','calm|Turşu kurdum. Kimseye söyleme, nöbet kulübesinin arkasında.'],
    dawn:['warm|Ocak yeni tutuştu. İlk ekmek senin, erken gelene öyle.','calm|Bu saatte bir ben ayaktayım bir fırın. Hoş geldin aramıza.'],
    night:['worry|Bu saatte ne geziyorsun? Bir şey ye demeyeceğim, mideyle yatılmaz. Papatya kaynattım, onu iç.','calm|Kazanı ovuyorum. Gece ovunca kafam da temizleniyor.']
  },
  to:{
    honest:['warm|Bak söyleyince yüzüne renk geldi.','calm|Biliyordum zaten. Sen söyleyince benim söylememe gerek kalmadı, sağ ol.'],
    excuse:['calm|Peki. Ben inanmış gibi yapayım, sen de anlamamış gibi yap.','worry|O laf var ya, bayat ekmek gibi. Yenir ama kimse sevmez.'],
    firm:['joy|Hah, böyle! Hadi, tencerenin kapağı açılmadan bitir gel!','warm|Yaparsın. Ama önce şu bardağı bitir.'],
    lie:['sad|Bana yapma bunu. Ben sana bayat ekmek verdim mi hiç?','calm|Yaptıysan ellerin neden öyle duruyor? Otur, baştan anlat.'],
    joke:['joy|Güldürme beni, tuzu fazla kaçırdım!','joy|Dupin’den mi öğrendin bunu? Ondan güzel anlattın!'],
    grim:['calm|Gülüyorsun ama gözün gülmüyor. Göz yalan söylemeyi beceremiyor.','warm|Şakanı yaptın, şimdi gel otur şuraya.'],
    proud:['joy|Oh, kasıl kasıl! Kantin bugün senin sahnen!','warm|Güzel güzel. Şimdi gurur karın doyurmuyor, al şu ekmeği.'],
    humble:['calm|Hep böyle küçültüyorsun kendini. Ben çorbamı küçültüyor muyum?','warm|Elin değmese olmazdı. Bunu bir kenara yaz.'],
    cut:['warm|Çıkar listeden, oh! Kilerde yıllardır duran bir kavanoz vardı, attım, kiler ferahladı.','calm|Sana yaramıyorsa bırak. Ama canın istemediği için mi, yaramadığı için mi, onu ayır.'],
    kind:['warm|Bugün iyiyim. Kedi kucağıma çıktı sabah, bütün gün idare eder.','calm|Yoruldum biraz. Sen sorunca oturayım dedim. Bak oturdum.'],
    hard:['Ekmek yetiyor, et yetmiyor, tuz tamam. Moral {morale}, tabaklar boş dönüyor çünkü.','Kazan sağlam, odun ıslak, kedi tok. Moral {morale}.']
  },
  hub:['warm|Otur otur, konuş.','Dinliyorum, bir yandan soyuyorum.'],
  bye:['warm|Hadi git. Bardağı da bırakma öyle, getir.','joy|Akşama bekliyorum! Aç gel!','calm|Tamam kuzum. Üstüne bir şey al.'],
  asks:[['Bu hafta kendime nasıl baktım?',f => ['Kreatin {creatineWeek}, diş {teethWeek}. İkisini de tabaktan önce sayarım.',f.linesFull ? 'joy|Tertemiz! Şu yanağını sıkayım bir!' : 'worry|Boşluk var. Bir gün unutmak bir şey, ama ben o boşluğa bakıp “o gün kendini unuttu” diyorum.',f.gymWeek > 2 ? 'warm|{gymWeek} gün de çalışmışsın. Karnını iyi doyur, kas boş mideden çalar.' : 'Bir de ayağa kalk biraz, dolaş. Bütün gün oturan adam yemeği de yakamıyor.']]],
  tip:['warm|Yatmadan bir saat önce mumu, ekranı, ışığı ne varsa söndür. Uyku karanlıkta gelir, çağırınca gelmez.','calm|Kreatini hep aynı yemeğin yanında iç. Ben sabah ekmeğiyle koyuyorum. Ayrı saat ararsan unutursun.','warm|Canın çok sıkıldıysa yemek yap. Olmadı doğra. Bıçak elindeyken insan başka şey düşünemiyor.','calm|Akşam ağır yiyip yatma. Rüyanda kazan görürsün. Petit görüyor.','joy|Diş fırçanı terliğinin içine koy. Gülme, işe yarıyor! Ayağın değince mecbur yapıyorsun!'],
  tale:['Bir gün çorbaya yanlışlıkla iki kere tuz attım. Kimse bir şey demedi, hepsi bitirdi.|Gece bütün ordugâh su içti. Sabah sordum, “niye söylemediniz” diye. “Yorulmuşsun” dediler. Oturup ağladım.','warm|Kocam bana evlenme teklif ederken elinde soğan vardı. Pazardan geliyordu. Yüzük yok, soğan var.|“Bunu birlikte ağlayalım” dedi. Şimdi soğan doğrarken ağlamam gerçekten soğandan mı, kimse bilmiyor.','joy|Bir general geldi, çorbamı beğenmedi. “Bu ne” dedi. “Sizin yolladığınız et” dedim.|Ertesi hafta iyi et geldi. Adını bilmiyorum, dua ediyorum.','Bir kış un bitti. Üç gün patates kabuğu kaynattım, adına “köylü çorbası” dedim.|Bahar geldi, erler hâlâ köylü çorbası istiyor. Söyleyemedim ne olduğunu.'],
  view:{
    morel:['warm|Baptiste mi? Sert görünür. Kahvesini içerken gözünü kapatır, o zaman yirmi yaşında oluyor.','Çavuş her akşam yoklamadan sonra kantine bakar. “Yediler mi” der. Hep aynı saatte, hep aynı soru.'],
    luc:['warm|O çocuk çok koşuyor. Yemeği ayakta yiyor. Bir gün oturttum, oturduğu yerde uyudu.'],
    dupin:['joy|Dupin borcunu ödemez, ama bir gece hasta oldum, kazanı sabaha kadar o karıştırdı. Kimseye söyleme dedi, sana söylüyorum.'],
    renaud:['worry|Doktor yemek yemiyor. Başkalarına “ye” diyor, tabağı soğuyor. Ben ona kaşığı eline tutuşturuyorum.'],
    petit:['Petit bir gün nohutları saydı. Tek tek. Sonra oturdu, saydıklarını yedi, hesabı bozuldu diye ağladı.'],
    valcourt:['sly|Valcourt çorbaya “potaj” diyor. İki kepçe ister, sonra “bir” der. İkinciyi gece gelip alıyor.'],
    etienne:['sad|Étienne’in kızı var, görmedin mi resmini? Ona şeker biriktiriyorum. Yola çıkınca vereceğim.'],
    armand:['joy|Armand üç kişilik yer, beş kişilik konuşur. Ama yaşlı atına kendi elmasını veriyor, gördüm.'],
    lambert:['Lambert sol kulağından duymuyor ya, ben ona hep sağdan yaklaşıyorum. Fark etti mi bilmem. Dün o da bana sandalye çekti.'],
    sylvie:['calm|Sylvie az yer, çabuk kalkar. Bir gece uzun oturdu. Hiç konuşmadı. Ben de konuşmadım. İyi geldi ikimize.'],
    krause:['warm|Krause Bey patatesi beğenmemiş, tarif vermiş. Yaptım. İyi oldu. Söylemedim kimin tarifi olduğunu.'],
    jacques:['warm|Jacques pek çiğneyemiyor. Onun ekmeğini çorbaya ıslatıp veriyorum, “yumuşak çıkmış” diyor, her seferinde.']
  },
  gossip:['joy|Dün gece biri kilerden peynir aldı, yerine para bıraktı. Fazla bıraktı. Hırsızı arıyorum, geri vereceğim üstünü.','İki er bana gelin görücülüğü soruyor. Kız aynı kız. İkisine de “sor bakalım” dedim, kaçtım.','calm|Yeni gelen çocuk artık yemeğini bitiriyor. Üç gün oldu. Kimse fark etmedi, ben kaşığını sayıyorum.','Kedi doğurdu. Dört tane. Biri sana benziyor, uykusuz.','sly|Doktor çayına bal koyduruyor. “Tedavi için” diyor. Kimin tedavisi, sormadım.'],
  chat:[
    {id:'tarif',say:['Yarın ne pişirsem? Elimde nohut var, soğan var, biraz da pastırma. Bir de sorumluluk var.','warm|Sen seç bakalım, bir gün de sen karar ver.'],pick:[
      ['kind','Nohut. Bol olsun, herkese yetsin.',['warm|İçin temiz senin. Pastırmayı da içine atayım, kokusu herkese gider.']],
      ['joke','Sorumluluğu pişir, bol soğanla.',['joy|Onu her gün pişiriyorum zaten! Tadı ondan!']],
      ['firm','En çok kime lazımsa ona göre.',['calm|Nöbetten çıkanlara. O zaman nohut, sıcak, sabaha karşı. Doğru dedin.']]]},
    {id:'el',say:['worry|Elimi yaktım sabah. Bir şey değil. Yani acıyor ama bir şey değil.','calm|Doktora gitme deme bana, işim var.'],pick:[
      ['health','Getir elini, soğuk suya tutalım.',{skill:'health',hard:0,yes:['warm|Oh. Çekildi acısı. Kim öğretti sana bunu? Ver elimi, ekmek yanıyor!'],no:['calm|Sular aktı, biraz iyi geldi. Kabardı ama. Doktora giderim, tamam, kızma.']}],
      ['honest','Bana “kendine bak” deyip duran sensin.',['calm|…Yakaladın. Tamam. Gidiyorum. Sen şu tencereyi karıştır, durma!']],
      ['joke','Çorba yandı mı peki?',['joy|Hayır! Önemli olan o! Gördün mü, sen beni anlıyorsun!']]]},
    {id:'veresiye',say:['Veresiye defterine baktım dün. Yüz yetmiş isim. Birinin adını çizdim, artık yok o çocuk.','sad|Üç frank borcu vardı. Üç frank ya. Keşke yüz olsaydı da gelseydi.'],pick:[
      ['kind','Adını çizme, dursun.',['warm|Çizmeyeyim mi? Olur. Üç frankla dursun orada. Selam gibi.']],
      ['honest','Ne denir bilmiyorum.',['calm|Bir şey denmez zaten. Yanımda durdun ya.']],
      ['firm','Ailesine bir şey yollayalım.',['warm|Ekmek yollayamam, bayatlar. Mektup yazarım, “hep teşekkür ederdi” derim. Ederdi de.']]]},
    {id:'evlilik',say:['joy|Biri bana evlenme teklif etti bugün! Yirmi iki yaşında! Çorbadan sonra!'],pick:[
      ['joke','Çorba iyiymiş demek.',['joy|Çok iyiydi! Yarın tuzunu eksik koyacağım, herkesin iyiliği için!']],
      ['kind','Ne dedin?',['warm|“Önce tabağını yıka” dedim. Yıkadı. Şimdi düşünüyorum, hiçbiri yıkamamıştı.']],
      ['hard','Yarın aynısını başkasına söyler.',['calm|Söyler tabii. Bırak bugün bana söylemiş olsun.']]]},
    {id:'yemek',say:['warm|Sen bugün ne yedin? Dürüst ol. Ben sormam, gözüm sorar.'],pick:[
      ['honest','Aslında pek bir şey yemedim.',{say:['worry|Hah. Biliyordum. Neden peki, vaktin mi olmadı, canın mı istemedi?'],pick:[
        ['honest','Unuttum.',['calm|İnsan yemeyi unutuyorsa kafası fazla dolu demektir. Boşalt biraz. Önce ekmek.']],['excuse','İş çoktu.',['calm|İş yemekten sonra da çok olacak. Hiç azalmadı, ben kırk yıldır bakıyorum.']]]}],
      ['firm','Düzgün yedim, protein de tamam.',['joy|Protein! Armand gibi konuştun! Aferin, bak gözüm doydu.']],
      ['joke','Senin çorbanı bekliyordum.',['joy|Tatlı dilli! Al, iki kepçe, biri dilin için!']]]},
    {id:'sarki',say:['calm|Kazanı ovarken bir şarkı söylüyorum hep. Dün biri dinliyormuş, dışarıda. Bitince alkışladı, kaçtı.','Kimdi bilmiyorum. Utandım. Bir daha söylesem mi?'],pick:[
      ['kind','Söyle. Bu sefer kapıyı açık bırak.',['warm|Açık bırakırım. Kim gelirse gelsin. Ama nakaratı bilmiyorum, onu ıslıkla geçiyorum.']],
      ['charm','İkinci sesi ben yaparım.',{skill:'charm',hard:0,yes:['joy|Ay ne güzel oldu! Altı kişi geldi! Biri kaşıkla tempo tuttu!'],no:['joy|Sesin… Çorba güzel, değil mi? Çorbadan konuşalım.']}],
      ['joke','Alkışlayan kedidir.',['joy|Sardalya! Olabilir! Şüphelenmiştim ondan!']]]},
    {id:'gecelik',if:f => f.phase === 'night',say:['worry|Bu saatte ayaktasın. Karnın mı aç, kafan mı dolu?'],pick:[
      ['honest','Kafam dolu.',['calm|Otur o zaman. Nohut ayıklayacağım, sen de ayıkla. Taşları ayırınca insanın kafası da ayrılıyor.']],
      ['firm','Bir işim kaldı, bitirip yatacağım.',['warm|Bitir. Mumu söndürmüyorum, sen geçince söndürürüm.']],
      ['joke','Kediyi ziyarete geldim.',['joy|Uyuyor o. Akıllı hayvan. Örnek al!']]]}
  ],
  story:[
    {open:'Topçu kocandan hiç söz etmedin bana.',say:['calm|Adı Antoine’dı. Dupin’in adı da Antoine ya, ondan mı kızamıyorum o çocuğa, bazen düşünüyorum.','Bir akşam bana kızdı, tuz az diye. Ben de kızdım. Sabah erken çıktı, konuşmadan. Akşamına haber geldi.','sad|O günden beri kimseyi küs yollamam bu kantinden. Bilirsin, kapıda hep bir laf ederim arkandan. Sebebi o.'],
      pick:[['kind','O da seni affetmiştir.',['warm|Affetmiştir. Tuzu severdi, uzun kızamazdı.']],['honest','Ben de birine küs yattım geçenlerde.',['calm|Kalk git, konuş. Çorbam bekler, bu beklemez.']],['firm','Bundan sonra ben de laf etmeden çıkmam.',['warm|Etme. Kuru bir “hadi eyvallah” bile olsa.']]]},
    {open:'Kantini bana bırakıp kaçacak mısın?',say:['joy|Kaçmak mı! Ben mi! …Bir dükkân buldular bana. Köyde, meydanda. Bir oda, bir ocak, dört masa.','calm|Gittim gördüm. Tencereyi ocağa koydum denemek için. Dört kişilik çorba yapamadım. Elim alışmış, kırk kişilik oldu.','warm|Dükkânı aldım ama. Savaş bitince. Tabelasına ne yazacağım biliyor musun? “Karnın aç mı?” Sadece bu.'],
      pick:[['kind','İlk müşterin ben olurum.',['joy|Sana para yok! Sana bulaşık var!']],['joke','Dupin’i almazsın değil mi?',['joy|Dupin’e masa ayırdım! Kapıya yakın, kaçarken zorlanmasın!']],['honest','Sensiz burası dağılır.',['warm|Dağılmaz. Siz artık birbirinize “yedin mi” diye soruyorsunuz. Duydum. Ben onu bekliyordum zaten.']]]}],
  quiz:[
    {id:'help',say:['Birine yardım ettin, teşekkür etmedi. Bir daha ister. Yapar mısın?'],pick:[
      ['yap','kind','Yaparım.',['warm|Ben de. Ama ikinci tabağı biraz geç veriyorum, o kadarı hakkım.']],
      ['soyle','honest','Söylerim, kırıldığımı.',['calm|En doğrusu. Çoğu farkında bile değildir, söyleyince yüzü düşer.']],
      ['yapma','firm','Yapmam. Öğrensin.',['calm|O da bir ders. Yalnız sen de üzülürsün, yüzünden belli.']]]},
    {id:'home',say:['warm|Ev deyince aklına ilk ne geliyor?'],pick:[
      ['koku','kind','Yemek kokusu.',['joy|Ah! Tamam! Hangi yemek, söyle, yarın yaparım!']],
      ['ses','kind','Sesler. Kapı, ayak sesi, konuşma.',['warm|Sessizlik değil yani. O zaman kantinde otur biraz, burası hiç susmaz.']],
      ['oda','honest','Kapısını kapattığım oda.',['calm|O da lazım. Ben kilere giriyorum bazen, un almaya. Un almıyorum.']]]}],
  echo:{
    comfort:{yemek:'warm|Canın sıkılınca yersin demiştin ya. Yanına oturacak birini ayarladım, konuşmayı sevmiyor, tam sana göre. Kedi.',is:'calm|Sıkılınca işe gömülürüm demiştin. Bugün çok gömülmüşsün gibi. Bir nefes al.',ekran:'calm|Oyalanırım, vakit gider demiştin. Dün aklıma geldi. Gelip benim yanımda oyalan, hiç olmazsa ekmek yersin.'},
    care:{ben:'warm|“Kendim bakarım” demiştin. Bakıyor musun peki? Göster bakayım elini. Hım, idare eder.',aile:'warm|Ailen varmış, söylemiştin. Bu hafta seslerini duydun mu? Duymadıysan bugün duy.',kimse:'warm|“Pek kimse” demiştin o gün. Unutmadım. Tabağın hep ayrı duruyor.'},
    help:{yap:'joy|“Teşekkür etmese de yaparım” demiştin. Dün biri bana teşekkür etmedi, seni hatırladım, kızmadım. İki dakika kızdım.',soyle:'calm|“Kırıldığımı söylerim” demiştin. Ben de söyledim birine. Özür diledi, soğan getirdi.',yapma:'“Yapmam, öğrensin” demiştin. Dün birine tabak vermedim. Kapıda kaldı öyle. Dayanamadım, verdim.'},
    home:{koku:'joy|Ev deyince yemek kokusu demiştin! Bugün soğanı ağır ağır kavurdum, senin çadıra doğru esiyor, bilerek.',ses:'warm|Ev deyince sesler demiştin. Bugün kapıyı iki kere çarptım, sana ev olsun diye.',oda:'calm|Kapısını kapattığın oda demiştin. Kilerin anahtarını tezgâhın altına koydum. Lazım olursa.'}
  },
  me:{low:['calm|Seni daha tam doyuramadım, o yüzden bilmiyorum. Kaç tabak yediğini gör, sonra konuş.'],mid:['warm|Eskiden kapıda dururdun, şimdi içeri girip oturuyorsun. İyiye işaret.'],high:['warm|Senin kaşığını ayırdım, başkası kullanamıyor. Kantinde bundan yüksek rütbe yok.'],good:['joy|Yüzde {rate}! Tabak neredeyse sıyrılmış!'],bad:['warm|Yüzde {rate}. Yarısı kalmış, yarısı yenmiş. Yenen yarısını da görelim.']},
  trait:{honest:['“Yemedim” deyip karşımda duruyorsun. Yalan söyleyen kaçırır gözünü.'],firm:['Bir şeyi kafana koyunca yemeğini bile hızlı yiyorsun.'],kind:['Bulaşığa el attın geçen gün. Subay eli köpükte görmemiştim.'],witty:['Şakaların kantinde dolaşıyor. Tuz niyetine.']}
});

add('renaud',{
  word:['calm|Kaydettim. Kontrole gelmenize gerek yok, sonucu görürüm.','warm|Güzel. Küçük doz, düzenli kullanım.'],
  what:['Hangi konuda? Dosyanıza ekleyeyim.','calm|Buyurun, kalemim hazır. Okunaklı söyleyin, ben okunaksız yazarım.'],
  did:['calm|Dünkü sözünüzü tutmuşsunuz. Tedaviye uyum tam.','warm|Dün “yaparım” dediniz, yaptınız. Benim için sıradan bir gün, tıp için nadir bir vaka.'],
  didnt:['calm|Dün “yaparım” demiştiniz. İlaç şişede kalmış.','Dünkü söz tutmamış. Dozu yarıya indirelim, ama gerçekten alın.'],
  on:{
    up:['calm|{rank}. Kutlarım. Omuz ağrısı şikâyetiyle gelmeyin, apolet hafiftir, baktım.','warm|{rank} olmuşsunuz. İlk hafta herkes sizden bir şey isteyecek. Öğle yemeğini kimseye vermeyin.'],
    down:['calm|{rank}. Kırık yok, çatlak var. Çatlak kendi kendine kaynar, üstüne düzgün basarsanız.','Rütbeniz düşmüş. İnsan böyle günlerde ya hiç uyumaz ya on iki saat uyur. İkisini de yapmayın.'],
    away:['calm|{gone} gün kayıt yok. Hastam kaybolduğunda en kötüsünü düşünürüm, meslek hastalığı.|Sağlam görünüyorsunuz. Oturun, nabza bakayım yine de.','{gone} gündür yoksunuz. Ara vermek öldürmez. Dönmemek de öldürmez aslında, yalnızca dönmek zorlaşır.'],
    sick:['calm|Hastasınız, tartışmıyoruz. Bugünün görevi su, uyku, ılık yemek. Üç madde, uyarsanız iyileşirsiniz.','warm|Kahraman olmak isteyen hastaları bağlıyorum. Sizin için ip hazır, haberiniz olsun.'],
    rest:['calm|Dinleniyorsunuz. Nabzınız dakikada on atım düşer, teşekkür mektubu yollar.|Kreatin ile diş fırçası izin tanımaz, biliyorsunuz.','Bugün boş gün. Hafif bir yürüyüş olur, güneş olur. Yatakta mektup okumak dinlenme sayılmaz.'],
    both:['stern|Dün iki boş kutu. Kreatin ve diş. Tek tek önemsiz, birlikte bir tablo.|Tablonun adı “sonra yaparım”. Bulaşıcıdır, bütün listeye geçer.','calm|İkisi birden atlanmış. Genelde yorgun bir akşamın işidir bu. Ne yordu sizi dün, onu bulun önce.'],
    creatine:['calm|Kreatin dün alınmamış. Bugün iki doz almaya kalkmayın, telafisi öyle olmuyor. Bugünkünü için, yeter.','stern|Dün kreatin yok. Saati belli olmayan ilaç unutulur. Kahvaltıya bağlayın, öğleye değil.'],
    teeth:['calm|Dün gece diş fırçalanmamış. Gece tükürük azalır, bakteri çoğalır. O yüzden akşamki sabahkinden önemlidir.','stern|Diş yok dün. Sekiz kişinin dişini çektim bu ay. Sekizi de “bir gece” diye başlamış.'],
    english:['stern|Dün ders yok.|Bellek yeni öğrendiğini en çok ilk günlerde kaybeder. Dünkü boşluk, önceki günlerden de yedi.','calm|İngilizce atlanmış dün. Bugün iki katını çalışmayın, bellek de mide gibidir, azar azar alır. Bir tane yeter.','stern|Dünkü ders yapılmamış. Kullanılmayan kas erir, görürsünüz. Kullanılmayan kelime de erir, onu ancak lazım olunca fark edersiniz.'],
    trial:['calm|Savunma, {clean7} gün tamam. İyileşme döneminin en tehlikeli günü, hastanın kendini iyi hissettiği gündür.','{need} temiz gün gerekiyor. {spare} hata payınız var. Ameliyatta ben de hep bir yedek bıçak tutarım, kullanmak zorunda kalmayayım diye.'],
    streak:['warm|{streak} gün. Muayene bile istemiyorum. Hastanın kendisi rapor.','calm|{streak} gün üst üste. Artık yapmadığınız gün huzursuz oluyorsunuz, değil mi? O iyi bir belirti.'],
    bad:['calm|Dün yarım kalmış. Aç mıydınız, yorgun muydunuz, canınız mı sıkkındı? Üçünün de reçetesi farklı.','Dün {ydone} iş yapılmış, {yplan} işten. Kötü bir gün için fena bir sonuç sayılmaz. Tekrarı olmasın yeter.'],
    good:['calm|Dün eksiksiz. Dosyanıza “sağlam” yazdım, altına da tarih attım.','warm|Dün iyi geçmiş. İyi günlerin de sebebini yazın bir yere. Herkes kötüsünün sebebini arıyor.'],
    done:['calm|Bugün bitti. Omuzlarınızı indirin. Hayır, daha aşağı. İşte.','warm|Tamamlanmış. Akşam yemeğinden sonra on beş dakika yürüyün, başka bir şey istemiyorum sizden.'],
    night:['calm|{open} kaldı. Yapın, yatın. Bu saatte yapılan uzun konuşmaların hiçbirinden hayır görmedim.','stern|Geç oldu. {open} iki dakika sürer, onu düşünüp yatakta dönmek kırk dakika.'],
    kept:['warm|“{promise}”. Yapılmış. Hastam sözünü tuttu, ben de bu akşam kendi reçeteme uyacağım. Belki.','calm|“{promise}”, tutuldu. Nabzınızda küçük bir gurur var, zararsız.'],
    broken:['calm|“{promise}” olmamış. Söz ağır geldiyse hafifletelim. İlacı bırakmak yerine dozunu azaltırız.','“{promise}”. Tutulmadı. Suçluluk iyi bir ilaç sayılmaz, yan etkisi çok. Bugün yapın, geçsin.'],
    small:['Bir er dizini sivrisinek ısırdı diye geldi. Baktım, ısırmış. Haklıydı.','calm|Bugün hiç hasta gelmedi. Aletleri iki kere temizledim, huzursuzum.','Sargı bezi kaynatıyorum. Margot çorba sanıp tuz atmış.','warm|Geçen ay ayağını kurtardığım çocuk bugün koşarken önümden geçti. Selam vermedi. Çok sevindim.','sad|Dün gece bir mektup yazdım, bir babaya. Bu sabah hiçbir şey yazmak istemiyorum. Reçete bile.','Kitapta otuz ikinci sayfadayım. Katili tahmin ettim, yanılmışım, adam ölmüş.'],
    edge:['worry|Hata payınız dolmuş. Bugün ameliyat günü gibi davranın: az konuşma, sıra sıra, hiçbir adımı atlamadan.','calm|Sınırdasınız. Paniğe gerek yok. Panikleyen hasta kanı hızlandırır.'],
    near:['calm|{nextRank} yakınmış. Heyecan uykuyu bozar. Bu hafta yatış saatinizi öne alın.','warm|{nextRank}. Birkaç güne kalmaz diyorlar. Belirtiler olumlu, teşhis koymak için bekliyorum.'],
    record:['warm|{streak} gün, bugüne kadarki en uzunu. Tıpta buna “seyir iyi” derler, biz de öyle deriz, sevincimizi belli etmeyiz.','calm|En uzun seriniz bu. {streak} gün önce başlayan adamla aynı kişi misiniz, ölçülebilir bir şey olsa bakardım.'],
    back:['warm|Bir gün düştünüz, ertesi gün kalktınız. İyileşme dediğimiz şey tam olarak bu, başka tanımını bilmiyorum.','calm|Evvelki gün kötü, dün iyi. Nüks yok. Dosyaya böyle geçiyorum.'],
    long:['calm|{since} gündür uğramadınız. Hekim için iyi haber, insan olarak merak ettim.','{since} gün. Ya çok sağlıklısınız ya da saklıyorsunuz. Hangisi?'],
    skip:['calm|“{skip}” iki haftada {skipOf} kere önünüze gelmiş, {skipN} kere atlanmış. Kronik bir vaka.|Kronik vakada iradeye bakmam, ortama bakarım. O iş nerede, saat kaçta yapılıyor?','Bir belirti var, “{skip}”. Hep aynı yerde. Sevmediğiniz için mi, başlaması zor olduğu için mi?'],
    badday:['calm|Bugün {badDay}. Kayıtlara göre haftanın en düşük günü sizde bu, yüzde {badDayRate}. Bir önceki gece erken yatmayı deneyin gelecek hafta.','{badDay} günleri düşüyorsunuz. Çoğu insanın böyle bir günü var, çoğu bilmez. Siz biliyorsunuz, işi hafifletin.'],
    monday:['calm|Pazartesi sabahı baş ağrısı başvuruları üçe katlanır. Sizin başınız nasıl?','Hafta başı. Hafta sonu geç yatanlar bugün deniz tutmuş gibi yürüyor. Bu akşam normal saate dönün.'],
    sunday:['calm|Pazar vizitesi. Son yedi günde yüzde {rate}. Tansiyon gibi düşünün, tek ölçüme takılmayın.','warm|Haftanın sonu. {weekDone} iş yapılmış. Şimdi yarım saat hiçbir işe yaramayın, reçetelidir.'],
    gym:['calm|Dün antrenman yapmışsınız. Yarın daha çok ağrır, korkmayın. İkinci gün hep daha kötüdür, sonra geçer.'],
    nogym:['calm|Dün antrenman yapılmamış. Kaybı büyütmeyin, bir gün kası götürmez. Ama haftada iki güne inerse konuşuruz.'],
    study:['calm|Dün çalışmışsınız. Öğrenilen, uykuda yerleşir. Yani gecenizi de dersten sayın.'],
    vow:['calm|“{vow}” demiştiniz yeminde. Ben de mezun olurken bir yemin ettim. Bazı geceler maddelerini sayıyorum, hepsini tuttum mu diye.']
  },
  air:{
    winter:['Donmuş parmağı karla ovmayın. Herkes öyle yapıyor, herkes yanlış yapıyor. Ilık su.','calm|Kışın güneş az, insan durgunlaşır. Öğlen on beş dakika dışarı çıkın, bulutlu olsa da.'],
    spring:['Bahar nezlesi başladı. Dupin “çiçeklere alerjim var” diyerek nöbetten kaçmaya çalıştı. Gerçekten varmış.','calm|Hava ısınınca herkes birden ince giyiniyor. Haftaya revir dolar.'],
    summer:['stern|Sıcakta su için. Susamayı beklemeyin, susadığınızda geç kalmışsınızdır.','Güneş çarpan üç kişi yatıyor. Üçü de “bana bir şey olmaz” diyenlerden.'],
    autumn:['Öksürük mevsimi. Herkes “tozdan” diyor. Toz değil, birbirinizin matarasından içmeyin.','calm|Günler kısaldı. Uyku saatiniz kaydıysa sebebi bu, siz düzeltin, mevsim düzeltmez.'],
    dawn:['calm|Sabah ışığı göze iyi gelir. Beş dakika dışarı bakın, akşam daha kolay uyursunuz.','Vizite daha başlamadı. Bir tek siz ve ben ayaktayız, bir de öksüren biri.'],
    night:['calm|Geç oldu. Yaralı beklemiyorum, siz de bekliyor gibi durmayın.','warm|Gece nöbeti. Mum bitene kadar okuyorum, mumlar gittikçe kısalıyor gibi.']
  },
  to:{
    honest:['calm|İyi. Şikâyetini açık söyleyen hastayla on dakikada işim biter.','warm|Kolay olmadığını biliyorum. Ağrıyan yeri göstermek cesaret ister.'],
    excuse:['calm|Bunu dosyaya “hastanın kendi yorumu” diye yazıyorum.','stern|Sebep olabilir. Ama sonucu değiştirmedi, değil mi?'],
    firm:['warm|Güzel. Bugün yapın, yarın bir daha yapın, sonra bana ihtiyacınız kalmaz.','calm|Tamam. Yorulursanız yarısını yapın. Yarım doz, hiç almamaktan iyidir.'],
    lie:['calm|Hastalarım yalan söyler, ağızlarının içi söylemez.','stern|Bana değil, dosyaya yalan söylüyorsunuz. Dosya da sizin.'],
    joke:['calm|İyi. Şaka yapabilen hastanın ateşi otuz sekizin altındadır.','warm|Bunu gece nöbetinde hatırlayıp güleceğim. Ben geç gülerim.'],
    grim:['calm|Cerrahlar da böyle şakalar yapar. Bizde sebebi yorgunluktur. Sizde?','Güldüm. Sonra düşündüm. Sıra hep böyle.'],
    proud:['calm|Sevinin. Sevinmek de iyileştirir, ispatlayamıyorum ama görüyorum.','Hakkınızı veriyorum. Yalnız kendini en sağlam sananların ayağı kayar, merdivene dikkat.'],
    humble:['calm|Az söylediniz. Dosyada daha iyi görünüyorsunuz.','warm|Ben de “doğa iyileştirdi” derim. Yarısı doğru, yarısı terbiye.'],
    cut:['warm|Kesin öyleyse. Çürük dokuyu bırakmak sağlamı da bozar.','calm|Neyi bırakacağınızı bilmek de tedavidir. Yalnız sevmediğinizi değil, işe yaramayanı kesin.'],
    kind:['calm|Belim tutuk, gözüm yorgun. Kendime istirahat yazdım, imzalamadım.','warm|Sorduğunuz için iyiyim. Sormasanız fark etmeyecektim.'],
    hard:['Revirde dokuz kişi, ağır olan yok. Moral {morale}. Sabun bitiyor.','Üç dikiş, iki sargı, bir boş şikâyet. Moral {morale}.']
  },
  hub:['calm|Acelem yok. Bu cümleyi yılda iki kere kurabiliyorum.','Sorun, bildiğim kadarını söylerim.'],
  bye:['calm|Gidin. Merdivene dikkat, ıslak.','warm|Bir daha gelişiniz de böyle ayakta olsun.','İyi günler. Kapıdaki öksüren size mi baktı, bana mı?'],
  asks:[['Vücudum ne durumda sence?',f => ['Güç seviyeniz {lvPower}. Sağlık işlerinde bu hafta {healthDone} / {healthPlan}.',f.gymWeek > 2 && f.linesFull ? 'warm|Hareket var, bakım var. Eksik kalan tek şey uyku. Onu ben ölçemiyorum, siz biliyorsunuz.' : f.gymWeek ? 'calm|{gymWeek} gün antrenman var. Temel atılmış, üstünü günlük küçük işler örer.' : 'calm|Bu hafta antrenman yok. Hareket etmeyen adamın önce uykusu bozulur, sonra keyfi. Ters sırayla düzelir: hareket, uyku, keyif.']]],
  tip:['calm|Her gece aynı saatte kalkın. Yatma saatini zorlamayın, kalkma saatini sabitleyin, gerisi bir haftada yerine oturur.','Öğleden sonra kahveyi kesin. Yarısı gece yarısına kadar kanınızda geziyor.','calm|Bir alışkanlık yerleşmiyorsa onu büyük tutuyorsunuzdur. Yarıya indirin. Hâlâ olmuyorsa bir daha yarıya.','Yatağı yalnızca uyumak için kullanın. Vücut köpek gibidir, yeri neye alıştırırsanız onu bekler.','warm|Kötü bir günün gecesinde kendinizi teşhis etmeyin. O saatte herkes hasta görünür.'],
  tale:['Bir subayın kulağından buğday tanesi çıkardım. Filizlenmişti. Adam iki ay “sağır oldum” diye emir almamış.','calm|İlk ameliyatımda elim titredi. Hocam bir şey demedi, elimin üstüne elini koydu, birlikte kestik.|Sonra ayrı ayrı odalara gittik, ikimiz de kustuk. Bunu yıllar sonra söyledi.','Bir kış elimde ilaç kalmadı. Şekerli su verdim, “kuvvetli ilaç” dedim. Yarısı iyileşti.|O günden beri kendi bilgimle ilgili fazla konuşmam.','warm|Bir köyde doğuma çağırdılar. Savaş cerrahıyım dedim, dinlemediler. Kız oldu.|Adımı koymuşlar. Émilie. Bunca testereden sonra en iyi işim odur.'],
  view:{
    morel:['calm|Morel’in dizinde eski bir kurşun var. Çıkarmak istedim, “alıştık birbirimize” dedi.'],
    luc:['warm|Luc’ün boyu altı ayda dört parmak uzadı. Bacak ağrısından korkmuştu, “büyüyorsun” dedim. O kadar güzel iyileşen görmedim.'],
    dupin:['Dupin haftada iki kere gelir, bir şeyi yoktur. Üçüncü gelişinde yirmi dakika sustu. O gün gerçekten hastaydı, ağrısı da görünmüyordu.'],
    margot:['warm|Margot ilaçtan iyidir. Bunu tıp fakültesinde söylesem diplomamı alırlardı.'],
    petit:['Petit’nin midesi defterlerden ağrıyor. “Saymayı azalt” dedim. Bir hafta sonra geldi, “yüzde on azalttım” dedi.'],
    valcourt:['calm|Valcourt geceleri uyumuyor, sabah hiçbir şey olmamış gibi çıkıyor. Gururun teşhisi kolay, tedavisi yok.'],
    etienne:['calm|Étienne’in omzu direğin izini almış. Kemik değişmiş. O adam artık ağırlıksız dengede duramıyor.'],
    armand:['Armand’da kırılmadık kemik az. Hepsinin hikâyesi var, her seferinde başka anlatıyor.'],
    lambert:['calm|Lambert’in sol kulağı geri gelmez. Söyledim. “Biliyorum, ölçtüm” dedi.'],
    sylvie:['Sylvie bana kesik bir elle geldi, sebebini sormadım. O da sormadığım için teşekkür etti. İyi anlaşıyoruz.'],
    krause:['Krause’nin yarasını ben diktim. Düşman generali, narkoz yok. Tek kelime etti: “Düzgün olsun.”'],
    jacques:['warm|Jacques’ın bacağı yıllar önce kesilmeliydi. Kesmemişler. Tıp yanılmış, adam yürüyor. Onu gördükçe susuyorum.']
  },
  gossip:['Margot çayıma bal koyuyor. İstemedim. Kesmesini de söylemedim.','Biri revirden bir şişe alkol almış, yerine not bırakmış: “Yara için.” Yazıyı tanıyorum, yarası yok.','calm|Luc her akşam çavuşun yanında oturuyor artık. Bir defter okuyorlar. Çocuk daha sessiz.','İki er kavga etmiş, ikisini yan yana yatırdım. Sabaha kâğıt oynuyorlardı.','calm|Tırnak yiyen er bıraktı. Ne yaptın dedim, “eldivenle uyudum” dedi. Kimse öğretmemiş.'],
  chat:[
    {id:'yalan',say:['Bir ere gerçeği söylemem gerekiyor. Kolu eskisi gibi olmayacak. Kemancıymış.','calm|İki gündür erteliyorum. Pansumanı kendim yapıyorum, konuşmamak için hızlı hızlı.'],pick:[
      ['honest','Bugün söyle. Bekledikçe büyüyor.',['calm|Söyledim. “Biliyordum, sizin yüzünüzden anladım” dedi. İki gün boşuna saklamışım.']],
      ['kind','Yanında ben de olayım.',['warm|Geldiniz. Bir şey demediniz. O da size baktı, ağlamadı. İyi ki geldiniz.']],
      ['mind','Sol eliyle yay tutmayı sor ona.',{skill:'mind',hard:1,yes:['joy|Ters keman! Böyle çalanlar varmış! Çocuk bir saattir soru soruyor bana, ben cevap bilmiyorum, ne güzel!'],no:['calm|Sordum. Acı acı güldü. Ama akşam sol elini açıp kapatırken gördüm.']}]]},
    {id:'uykum',say:['calm|Dün gece dört saat uyudum. Hastalarıma sekiz yazıyorum.','Siz olsanız böyle bir hekime güvenir miydiniz?'],pick:[
      ['honest','Güvenirdim ama azarlardım.',['warm|Azarlayın o zaman. Kimse azarlamıyor, ondan kötüye gidiyor.']],
      ['hard','Bu gece on birde mumun sönecek. Emir.',['calm|Emir mi? …Baş üstüne. Tuhaf, rahatladım.']],
      ['kind','Seni uyutmayan ne?',{say:['sad|Yanlış bir karar. Dört ay önce. Doğrusunu yapsaydım aynı sonuç çıkardı, hesapladım. Yine de her gece hesaplıyorum.'],pick:[
        ['honest','Hesap doğruysa bırak artık.',['calm|Bırakmak için hesap yetmiyor. Ama birinin söylemesi iyi geldi.']],['kind','Bir daha hesaplarken bana gel.',['warm|Gelirim. Kâğıdı da getiririm. Belki ikimiz aynı sonucu bulunca susar.']]]}]]},
    {id:'sabun',say:['Erlere el yıkatmaya çalışıyorum. “Kirden ölen görmedim” diyorlar. Ben gördüm, onlar bilmiyor.'],pick:[
      ['charm','Yarış yapalım, en temiz çadıra fazladan ekmek.',{skill:'charm',hard:0,yes:['joy|Su kuyruğu oldu! Biri tırnak fırçası yapmış! Revire bu hafta kimse gelmedi!'],no:['calm|İki çadır katıldı. İkisi de hile yapmış, ama elleri temiz. Kabul ediyorum.']}],
      ['hard','Yıkamayan yemek yemez.',['calm|İşe yaradı. Üç kişi elini çorbaya sokup yıkamış. Ayrıntı vermeliymişiz.']],
      ['honest','Gördüklerini anlat onlara.',['calm|Anlattım. Kısa anlattım. Sessizce kalktılar, sırayla yıkadılar.']]]},
    {id:'kitapsonu',say:['Kitabı bitirdim. Üç aydır okuyorum. Son sayfa eksikmiş. Yırtılmış.'],pick:[
      ['joke','Hasta öldü mü, iyileşti mi?',['İşte onu bilmiyorum! Meslek hayatımın özeti gibi oldu!']],
      ['kind','Sonunu biz yazalım.',['warm|Yazalım. Ben kötü bitirirdim. Siz başlayın.']],
      ['firm','Kitapçıya mektup yolla.',['Yolladım. Cevap gelirse altı hafta sonra gelir. Altı hafta merak, iyi bir şey aslında.']]]},
    {id:'agri',say:['calm|Size bir soru. Son zamanlarda nereniz ağrıyor? “Hiçbir yerim” demeyin, herkesin bir yeri ağrır.'],pick:[
      ['honest','Boynum ve sırtım.',['calm|Masa başı. Saatte bir kalkın, kollarınızı açın, tavana bakın. Komik görünür, işe yarar. Geçmezse gerçek bir hekime görünün.']],
      ['honest','Başım, akşamları.',['calm|Su az, uyku az, ışık çok. Sırayla deneyin. Uzun sürerse ciddiye alın, gerçek bir hekime gidin.']],
      ['joke','Gururum.',['Ona sargı tutmuyor. Bir hafta kimseye anlatmayın, kendi iner.']]]},
    {id:'cocuk',say:['warm|O doğurttuğum kızın ailesi mektup yazmış. Émilie yürümeye başlamış.','Bir de resim koymuşlar. Kömürle. Bana mı benzetmişler, köpeğe mi, çıkaramadım.'],pick:[
      ['joke','Köpeğe. Ama yakışıklı köpek.',['warm|Öyle mi? Çerçeveletiyorum o zaman.']],
      ['kind','Revire as, herkes görsün.',['warm|Astım. Dikiş atarken ona bakıyorlar, daha az bağırıyorlar.']],
      ['honest','Güzel haber az geliyor sana.',['calm|Az. O yüzden iki kere okudum. Bir de size anlattım, üç oldu.']]]}
  ],
  story:[
    {open:'Mesleğini bırakmayı düşündün mü hiç?',say:['calm|Bir kere bıraktım. Üç ay. Kimseye söylemedim, izin dediler.','Babamın dükkânına gittim, tıraş ettim. Hiç kimse ölmüyordu, çok güzeldi. Sonra bir gün adamın biri oturdu, çenesinin altında bir şişlik vardı.','Tıraş edip yollayabilirdim. Elim durdu. “Bunu ne zamandır taşıyorsunuz” dedim. Adam bir yıl daha yaşadı, ben ertesi gün döndüm.'],
      pick:[['honest','Kaçtığın yerde bulmuş seni.',['calm|Evet. İnsan elini yanında götürüyor, nereye gitse.']],['kind','O üç ay hakkındı.',['warm|Herkese öyle derim. Kendime ilk defa siz dediniz.']],['joke','Tıraşın hâlâ kötü mü?',['joy|O adamın çenesi kesik kesikti! Bir de ondan teşekkür etti bana!']]]},
    {open:'Beyaz önlüğün cebindeki kâğıt ne?',say:['sad|Yirmi yaşındaki çocuğun kâğıdı. Çizik için gelen. Dört gün geç gelen.','Dün onu kavanoza koydum. On yıldır cebimdeydi. Yeni bir kâğıt var şimdi cebimde.','warm|Bu ay çizikle gelenlerin listesi. On dört kişi. Hepsi ilk gün gelmiş. On dördü de yürüyerek çıktı.'],
      pick:[['firm','On beşinciyi de yazarsın.',['warm|Sabah geldi bile. Parmağına iğne batmış. Koşarak gelmiş, sevinçten kızamadım.']],['kind','O çocuk işe yaramış.',['sad|Adı Mathis’ti. Evet. Yaradı.']],['honest','Ben artık küçük şeyleri söylüyorum sana.',['calm|Fark ettim. Sizin adınız da o listede olurdu, bir yeriniz çizilse.']]]}],
  quiz:[
    {id:'help',say:['Yardıma ihtiyacınız olduğunda kime gidersiniz?'],pick:[
      ['kimse','proud','Kimseye. Hallederim.',['calm|Halledersiniz. Yavaş ve ağrılı biçimde. Kapımı biliyorsunuz.']],
      ['biri','honest','Bir iki kişim var.',['warm|Bir iki yeterli. Sık arayın, yalnızca kötü günde değil.']],
      ['gec','honest','Giderim ama geç giderim.',['calm|Hastalarımın çoğu gibi. Bir gün erken gelin, şaşırayım.']]]},
    {id:'body',say:['Vücudunuzla aranız nasıl? Ev sahibi mi sayıyorsunuz kendinizi, kiracı mı?'],pick:[
      ['sahip','firm','Ev sahibi. Bakımını yaparım.',['warm|Çatı akıtmadan da bakın ara sıra.']],
      ['kiraci','honest','Kiracı. Bozulunca haberim oluyor.',['calm|Çoğu insan öyle. Bu ay bir çivi çakın bari.']],
      ['kavga','joke','Komşu. Aramızda duvar var.',['Güldüm. O duvarı biraz inceltelim, sesini duyun.']]]}],
  echo:{
    sleep:{oyalanma:'calm|“Gün bitsin istemiyorum” demiştiniz. Gündüze kendinize ait yarım saat koydunuz mu? Koymadıysanız gece almaya devam eder.',dusunce:'calm|“Kafam susmuyor” demiştiniz. Kâğıda yazmayı denediniz mi? Denemediyseniz bu akşam üç satır, fazlası değil.',is:'“Bitirmeden yatamıyorum” demiştiniz. Dün geç saatte ışık vardı ordugâhta, siz miydiniz bilmiyorum. Umarım değildiniz.'},
    pain:{hemen:'warm|“Hemen söylerim” demiştiniz. Sizi örnek gösterdim bir ere, bileğini iki gündür saklıyordu.',gec:'stern|“Dayanabildiğim kadar dayanırım” demiştiniz. Şu an dayandığınız bir şey var mı? Varsa söyleyin.',hic:'“Dupin söyler” demiştiniz. Dün Dupin’e sordum, “komutan iyi” dedi. Hangi belirtiye dayandığını açıklayamadı.'},
    help:{kimse:'calm|“Kimseye gitmem” demiştiniz. Bugün kendiniz geldiniz. Kayda böyle geçiyorum.',biri:'warm|Bir iki kişiniz varmış, söylemiştiniz. Bu hafta birini aradınız mı? Hekim sorusu bu.',gec:'“Geç giderim” demiştiniz. Bugün erken geldiniz mi, geç mi? Yüzünüzden anlaşılmıyor.'},
    body:{sahip:'calm|“Bakımını yaparım” demiştiniz. Kapı gıcırtısı var mı? Diz, bel?',kiraci:'“Kiracıyım” demiştiniz vücudunuz için. Kira günü yaklaşıyor. Biraz yürüyün.',kavga:'warm|“Aramızda duvar var” demiştiniz. Dün duvarın öbür tarafından ses duydum. Aç olduğunu söylüyor.'}
  },
  me:{low:['calm|İlk muayenede kimse her şeyi anlatmaz. Beklerim.'],mid:['calm|Güvenilir bir hastasınız. Şikâyetiniz yokken de uğrayın.'],high:['warm|Reçete yazmayı bıraktım size. Ne yazacağımı zaten biliyorsunuz.'],good:['warm|Yüzde {rate}. Bu tabloya bakıp gülümsedim, asistanım endişelendi.'],bad:['calm|Yüzde {rate}. Yük fazla ya da uyku az. İkisinden birine bu hafta dokunun.']},
  trait:{honest:['Ağrıyınca “ağrıyor” diyorsunuz. Basit görünüyor, değil.'],firm:['Söylediğimi bir kere söylüyorum size. Diğerlerine beş kere.'],kind:['Revire yalnızca hasta olunca gelmiyorsunuz. Yatanlar fark ediyor.'],witty:['Şakalarınız ağrı kesiciden hızlı etki ediyor, süresi kısa.']}
});

add('petit',{
  word:['worry|Yazdım. Üç nüsha. Biri size, biri bana, biri… üçüncüyü neden yazdım?','warm|Kabul. Teminat istemiyorum. Bakın, istemiyorum, gelişiyorum.'],
  what:['worry|Söz mü? Bir dakika, doğru defter bu değil. Tamam. Buyurun.','calm|Hangi kaleme yazacağız?'],
  did:['joy|Dünkü borç kapanmış! Vadesinde! Kutlamak isterdim, bütçe yok!','calm|Dün “yaparım” demiştiniz, yapılmış. Kontrol ettim. İki kere. Güvensizlikten değil, zevkten.'],
  didnt:['sad|Dünkü sözünüz ödenmemiş. Erteledim diye yazıyorum, “battı” yazmaya elim varmıyor.','worry|Dün “yaparım” demiştiniz. Sayfada boşluk var. Boşluk görünce midem yanıyor.'],
  on:{
    up:['joy|{rank}! Maaş cetvelini baştan yazdım! Güzel yazıyla! Bir de çiçek… iki çiçek!','worry|{rank} oldunuz, {men} kişi oldu. Kaşık sayısı {men} değil. Bunu şimdi söylemeseydim keşke.'],
    down:['sad|{rank}. Eski kadronun battaniyelerini geri istemem gerekiyor. İstemeyeceğim. Kaybolmuş diye yazarım.','worry|Rütbe düştü, evrakı düzelttim. Tek tek, elle. Her imzada biraz üzüldüm, on dört imza.'],
    away:['worry|{gone} gün! Masanızda kâğıtlar üst üste, en alttakini artık kimse göremiyor. Belki önemliydi!','calm|{gone} gün yoktunuz. Kasa yerinde, ben yerimdeyim, uykum yerinde değil.'],
    sick:['worry|Hasta mısınız? Bulaşıcı mı? Şey… geçmiş olsun demek istedim. Defterimi biraz uzağa koyuyorum.','calm|Revire iki yumurta fazla yazdım size. Kimse sormaz. Sorarsa kırıldı derim.'],
    rest:['calm|İzinlisiniz, güzel. Dinlenme bedava. Bedava olan her şeyi destekliyorum.|Kreatin ve diş hariç. Onlar düzenli gider, durursa defter ağlıyor.','warm|Boş gün. Ben de yarım gün izin aldım, defterleri rengine göre dizdim.'],
    both:['worry|Kreatin sıfır, diş sıfır, rütbe eksi iki. Üç satır yazdım, kalemi bıraktım, dışarı çıktım.','sad|Dün iki küçük gider yapılmamış, iki büyük kayıp yazılmış. Ben böyle tasarruf görmedim.'],
    creatine:['worry|Çuvalı tarttım. Aynı. Dün düşmesi gereken beş gram hâlâ orada. Rütbeniz değil ama.','sad|Dünkü kreatin alınmamış. Parası ödenmiş mal bu! Durdukça içim gidiyor!'],
    teeth:['worry|Diş tozu dün hiç azalmamış. Biliyor musunuz bir diş ne tutuyor? Söylemeyeyim, uyuyamazsınız.','calm|Dişler dün akşam atlanmış. Fırçanın yıpranma payı bile yok bu ay. İlk defa bir tasarrufa üzülüyorum.'],
    english:['worry|Dün ders yapılmamış. Gideri sıfır, getirisi ömürlük bir kalem bu. Böyle malı kaçıran tüccar batar.','sad|Dünkü İngilizce hanesi boş. Yılda üç yüz altmış beş kalıp hesaplamıştım, toplam artık tutmayacak. Uyuyamam ben buna.','worry|Bir dakikalık ders için bir rütbe yazdım gider hanesine. Kalem elimde titredi.'],
    trial:['worry|Savunma bütçesi: {need} gün gerekiyor, {clean7} gün kasada, {spare} gün yedek. Yedeğe dokunmayın, ne olur.','calm|{clean7} temiz gün birikmiş. Birikim böyle bir şey, ilk başta küçük görünüyor, bozdurmayınca büyüyor.'],
    streak:['joy|{streak} gün kesintisiz! Grafiğini çizdim! Çizgi hiç kırılmıyor, bakmaya doyamıyorum!','warm|{streak} gün. Bunu bir şirket yapsa hisse alırdım. Param yok ama alırdım.'],
    bad:['worry|Dün {ydone} tahsilat, {yplan} alacak. Kalanını yarına devretmişsiniz, faiz işliyor.','calm|Dün açık verdik. Bir gün açık batırmaz. Ben buna inanmak zorundayım, yoksa uyuyamam.'],
    good:['joy|Dün sıfır açık! Defteri kapattım, bir daha açtım, yine sıfır!','calm|Dün denk geldi hepsi. Elimi defterin üstüne koydum, öyle durdum biraz.'],
    done:['joy|Gün kapandı! Işıklar sönmeden! Kapanış fişini cebime koydum, akşam çıkarıp bakacağım!','warm|Bugünkü kalemlerin hepsi tamam. Fazladan bir mum yakıyorum bu şerefe. Yarım mum.'],
    night:['worry|Kasa kapanıyor, {open} hâlâ açık! Kapanmayan kalemle yatarsam rüyama giriyor, elinde fatura!','calm|{open} kalmış. Küçük iş. Küçük işlerin toplamını ben bilirim, küçük olmuyor.'],
    kept:['warm|“{promise}”. Ödendi. Makbuzunuzu yazdım, saklayın. Ben kopyasını sakladım, aslını da.','joy|“{promise}” tahsil edildi! Bugün iki tahsilat yaptım, biri siz, biri Dupin’den bir düğme!'],
    broken:['worry|“{promise}”. Vadesi geçti. Yeni vade verelim mi? Ben vermeye hazırım, siz almaya hazır mısınız?','sad|“{promise}” ödenmedi. Üzüldüğümü belli etmeyecektim. Belli oldu mu?'],
    rich:['joy|{gold} altın! Kapıya ikinci kilidi taktım! Anahtarını kaybettim ama taktım!','calm|Kasa {gold} altın. Hedefi olan para durur, hedefi olmayan akar. Sizinkinin hedefi var mı?'],
    poor:['worry|{gold} altın. Saydım. Ters çevirip saydım. Aynı.','calm|Kasada {gold} altın var. Dip yaptık diyemem, dip hep biraz daha aşağıda oluyor. Ama yarın görev var, gelir var.'],
    small:['worry|Bir kaşık fazla çıktı. Eksik olsa anlarım. Fazla! Kimin kaşığı bu?','Atların yemi arttı. Ya at çoğaldı ya iştah. Armand “aşk” dedi, o kalemi nereye yazayım?','calm|Bugün iki kere güldüm. Biri düğme bulduğum için, öbürünü hatırlamıyorum, not almamışım.','worry|Yağmur çuvalları ıslattı. Un şimdi hamur. Margot sevindi, ben sevinemedim.','warm|Bir er borcunu üç gün erken ödedi. Adını duvara yazdım. Küçük harfle, şımarmasın.','worry|Kalemimin ucu bitti. Yeni uç için başvurdum. Başvuruyu yazacak kalem yok.'],
    edge:['worry|Limit doldu! {slips} eksik, sınır {limit}! Bugün bir şey olursa ben… ben oturayım.|Olmaz değil mi? Olmaz deyin.','worry|Kredi bitti {call}. Bugün her şey peşin. Lütfen peşin.'],
    near:['worry|{nextRank} yaklaşıyor. Yeni kadro için battaniye sipariş ettim. Olmazsa iade var mı, sordum, yok.','warm|{nextRank} için evrakı hazırladım, tarih kısmı boş. O boşluğa bakıp bakıp gülümsüyorum.'],
    record:['joy|{streak} gün! Tarihî zirve! Bu kelimeyi ilk defa iyi bir şey için kullanıyorum!','warm|En uzun seri, {streak} gün. Yıllık rapora koyacağım. Kapak sayfasına.'],
    back:['warm|Evvelki gün zarar, dün kâr. Bir günde! Bunu yapabilen işletme az gördüm.','calm|Açığı hemen ertesi gün kapatmışsınız. Faiz işlemeden. Çok şık bir hareket.'],
    long:['worry|{since} gündür imzaya gelmediniz. Kızmadım. Biraz sıraladım, yirmi iki maddelik bir liste.','calm|{since} gün olmuş. Kapı çaldıkça siz sandım. Üç kere soğan geldi.'],
    skip:['worry|“{skip}”. {skipOf} kere bütçeye konmuş, {skipN} kere harcanmamış. Ya bütçeden çıkaralım ya harcayalım, böyle durunca toplam tutmuyor.','calm|“{skip}” kalemi hep devrediyor. Devreden kalem şişer. Bugün bir kısmını ödeyin, tamamı olmasın.'],
    badday:['worry|Bugün {badDay}. Tablonuzun çukuru burada, yüzde {badDayRate}. Çukura bakmayalım, hızlı geçelim.','calm|{badDay} günlerinde geliriniz düşüyor. Ben olsam o güne az kalem yazarım, ama yazdığımı kesin yaparım.'],
    monday:['calm|Pazartesi, haftalık hesap açılışı. Yeni sayfa kokusu. Sizde de böyle bir zevk var mı? Yok mu? Tamam.','worry|Hafta başı sayımı yaptım. Her şey tamam. Bu beni tedirgin etti.'],
    sunday:['warm|Haftalık bilanço: {weekPlan} kalem, {weekDone} gerçekleşen, yüzde {rate}. Altına da küçük bir yorum yazdım: “Eh.”','calm|Pazar kapanışı. Bu hafta giren altın {goldWeek}, çıkan {spentWeek}. Rakamların sesi yok ama ben duyuyorum.']
  },
  air:{
    winter:['worry|Kışlık çorap geldi. Bu sefer hepsi sağ. Geçen seferkiler sol. …Bir dakika. Bir dakika!','calm|Odun günde üç araba gidiyor. Üşümesinler ama. Üşümesinler, ben hesabı uydururum.'],
    spring:['Kar eridi, altından kırk iki kayıp eşya çıktı. Envantere yazdım, sahipleri aranıyor. Biri kapı.','worry|Çamur mevsimi. Çizme masrafı ikiye katlandı. Kimseyi yürütmesek olmaz mı?'],
    summer:['worry|Peynir eriyor. Fareler bile almıyor. Fareler almıyor, düşünün!','calm|Sıcakta mürekkep çabuk kuruyor, işler hızlandı. Yazı seviyorum galiba.'],
    autumn:['calm|Hasat zamanı fiyat düşer. Un aldım, ucuza! Heyecandan iki gece uyuyamadım.','worry|Yağmur başladı, çatı akıyor. Kovaları saydım, delik sayısı fazla.'],
    dawn:['calm|Sabah sayımı akşam sayımını tutuyor. Bundan güzel bir gündoğumu bilmiyorum.','worry|Erkencisiniz. Bir şey mi eksildi?'],
    night:['worry|Bu saatte sayıyorum, çünkü gündüz biri konuşunca baştan başlıyorum. …Bakın, baştan başlayacağım.','calm|Gece kasa sesi gibi sessiz. Kasa sesi olmaz tabii. Olursa korkun.']
  },
  to:{
    honest:['warm|Açığı saklamadınız. Saklanan açık iki katına çıkar, bunu bir ders kitabına koysunlar.','calm|Tamam. Yazdım, imzaladım, rahatladım. Siz de rahatladınız mı?'],
    excuse:['worry|Bunun belgesi var mı? Yok mu? Belgesiz giderleri sevmiyorum.','calm|Mazeret kalemi açtım size. Üst sınırı da var, dolmak üzere.'],
    firm:['warm|Tarih, miktar, imza. Üçü varsa söz sayarım. Bugün diyelim mi?','joy|İçim ferahladı! Bir satır daha dolacak!'],
    lie:['worry|Defterle sizi yan yana koydum. Biriniz yanılıyor. Defterin hiç uykusu olmaz.','sad|İnanmak isterim. Ama sayılar öyle demiyor, sayılar benim ailem gibi.'],
    joke:['worry|Güldüm! Sonra düşündüm, ya ciddiyse! Ciddi değil, değil mi?','warm|Haha. Bunu gider yazmıyorum, hediye sayıyorum.'],
    grim:['worry|Böyle şakalarda gözüm kapıya kayıyor.','sad|Güleyim diye mi söylediniz? Biraz güldüm, sonra hesapladım, geçti.'],
    proud:['calm|Bilanço iyi, evet. Bir de dipnotları okuyalım, orada hep bir şey çıkıyor.','warm|Haklı kâr. Vergisini de verirsek, yani biraz susarsak, tamamdır.'],
    humble:['warm|Kârı paylaştırdınız. Payımı aldım, on dakika gülümsedim.','calm|Değerinizi düşük beyan ediyorsunuz. Denetimde sorun çıkarır.'],
    cut:['joy|Kapatılan kalem! Üstüne cetvelle çizgi! İzin verin ben çizeyim, ne olur!','warm|Fazla kalem az kalemin düşmanıdır. Üç kalem kalsın, üçü de dolu olsun.'],
    kind:['warm|İyiyim galiba. Dün gece bir kere bile uyanıp sayı saymadım. İki kere.','worry|Biri beni sorunca ne diyeceğimi şaşırıyorum. İyiyim! Siz? Ben sorunca olmuyor mu?'],
    hard:['worry|Un dokuz gün, tuz yirmi gün, sabrım belirsiz. Moral {morale}!','Kasa kilitli, depo dolu, fare iki. Moral {morale}. Fareninki daha yüksek.']
  },
  hub:['calm|Buyurun, bu sayfayı bitirdim. Yani bitirmedim ama buyurun.','worry|Kötü haber mi? Değilse dinliyorum.'],
  bye:['worry|Gidiyor musunuz? Kapıyı yavaş kapatın, kâğıtlar uçuyor.','warm|Teşekkür ederim. Ziyaretiniz bedavaydı, bunu takdir ediyorum.','calm|Görüşürüz. Sandalyeyi saydım, yerinde.'],
  asks:[['Paramı nasıl kullanıyorum?',f => ['Son hafta giren {goldWeek}, çıkan {spentWeek}, kasada {gold}.',f.spentWeek > f.goldWeek ? 'worry|Kasadan yiyoruz. Bir kere olur. İki kere olursa ben bir şey demem, midem der.' : f.gold >= 500 ? 'warm|Birikim güzel. Şimdi ona bir isim verin. İsimsiz para ilk pazarda kaçıyor.' : 'calm|Akış düzgün. Her görevden sonra kasaya küçük bir ses geliyor. O sesi seviyorum.','Finans seviyenizi sormadınız ama söyleyeyim, çalıştırınca o da artıyor.']]],
  tip:['calm|Bir şey almak istediğinizde yazın, üç gün bekleyin. Üçüncü gün yarısını istemiyor oluyorsunuz. Yarısı kâr!','warm|Gelen paranın bir kısmını daha görmeden ayırın. Gördükten sonra ayrılmıyor, ben denedim, ağladım.','worry|Aboneliklere bakın! Yani düzenli giden küçük şeylere! Her ay azıcık, yılda bir at!','calm|Vaktin de defteri olur. Bir gün boyunca saat saat yazın ne yaptığınızı. Sonra oturun. Oturarak okuyun.','warm|Borcun en küçüğünü önce kapatın. Hesapta değil ama kafada yer açılıyor.'],
  tale:['Bir denetçi geldi, üç gün defterlerime baktı. Tek bir hata bulamadı.|Giderken “bu normal değil” dedi. Övgü müydü, tehdit miydi, dört yıldır düşünüyorum.','worry|Rüyamda düğme sayıyordum, bin iki yüz on birde biri kapıyı çaldı. Uyandım.|Kalkıp gerçekten saydım. Bin iki yüz on bir. Bunu kimseye anlatmamıştım.','warm|Annem bozuk paraları un kavanozunda saklardı. Hırsız girmiş, un çalmış, kavanozu almış.|Kavanozu geri getirmiş, içinde bir not: “Bu kadarını beklemiyordum.” Yarısını bırakmış.','calm|Bir keresinde yanlışlıkla kâr ettik. Kime söyleyeceğimi bilemedim. Üç gün sakladım.|Sonunda herkese birer şeker aldım. Hayatımın en iyi muhasebesi oydu.'],
  view:{
    morel:['Morel’in defteriyle benimki iki kere uyuşmadı. İkisinde de ben haksızdım. Ondan korkuyorum, defterini seviyorum.'],
    luc:['warm|Luc’e üçüncü ceketi verdim bu yıl. Çocuk uzuyor, bütçe uzamıyor.'],
    dupin:['worry|Dupin’in borçları için ayrı cilt açtım. Adını “Umut” koydum.'],
    margot:['warm|Margot hesabı kafasından tutar, benden önce bulur. Kıskanıyorum. Evlenme teklif edeceğimi söylemişler, etmedim, hesapladım sadece.'],
    renaud:['worry|Doktor benim için “sinirden” diyor. Sinirli değilim! Bakın, sesim titremiyor! Biraz!'],
    valcourt:['Valcourt üç renk mürekkep ister. Mor da istedi. Mor! Savaşta mor nereye yazılır?'],
    etienne:['calm|Étienne sancak ipi için para istemez, kendi cebinden alır. Ben gizlice geri koyarım. İkimiz de biliyoruz, konuşmuyoruz.'],
    armand:['worry|Armand’ın atları günde şu kadar yulaf yer… Yok, sayıyı söylemeyeyim, siz de uyuyamazsınız.'],
    lambert:['calm|Lambert barut isteğini gramına kadar yazar. Severim o kâğıtları. Sonra patlatıyor hepsini, onu sevmiyorum.'],
    sylvie:['worry|Sylvie Hanım’ın gider kâğıdında tek satır var: “Çeşitli.” Sordum, gülümsedi. Bir daha sormadım.'],
    krause:['Krause Bey yemeğinin parasını ödemek istedi. Esir! Makbuz kestim, eli titredi, çok duygulandık.'],
    jacques:['warm|Jacques kırk yıldır aynı kaşığı kullanıyor. Hiç yenisini istemedi. Böyle bir asker daha olsa ordu zengin olurdu.']
  },
  gossip:['worry|Biri depoda uyuyormuş geceleri. Nefes alışından tanıyorum, Dupin. Horlamayı kira sayıyorum.','Valcourt’un mor mürekkebi geldi. Bir şişe. Kendim kullanıyorum, söylemeyin.','warm|Margot geçen ay hiç açık vermedi. Hiç! Gidip elini sıktım. Soğan kokuyordu.','worry|Birisi teraziye parmağıyla bastırıyor. Kim olduğunu bulamadım. Terazi de korkuyor bence.','Doktor iki makara iplik istedi. Biri yara için, biri kitabı için. İkisini de verdim.'],
  chat:[
    {id:'eksik',say:['worry|Kasada bir altın eksik. Bir! Sabahtan beri sayıyorum. Kimseyi suçlamıyorum. Yalnızca söylüyorum.'],pick:[
      ['focus','Birlikte sayalım, sen söyle ben yazayım.',{skill:'focus',hard:0,yes:['joy|Bulduk! Yapışmış! İki altın birbirine yapışmış! Hayatım yapışmış altın yüzünden kısaldı!'],no:['worry|Biz sayınca iki eksik çıktı! Durun, durun, ben yalnız sayayım.']}],
      ['kind','Bir altın için kendini hırpalama.',['warm|Mesele altın değil ki. Tutmayınca içimde bir şey sallanıyor. …Ama tamam. Yarın bakarım. Belki.']],
      ['joke','Fare almıştır, “Fare” kalemine yaz.',['joy|Yazdım! Kalemler tuttu! Yalan ama tuttu! Hayır, silemem, silmem lazım!']]]},
    {id:'karar',say:['calm|İki teklif var. Biri ucuz çizme, üç ay dayanır. Biri pahalı, iki yıl dayanır. Bütçe ucuzuna yetiyor.'],pick:[
      ['money','Pahalısını yarı sayıda al, sırayla değiştir.',{skill:'money',hard:0,yes:['joy|Bir yılda kâra geçiyoruz! Çizdim, tablosunu yaptım, çerçeveletiyorum!'],no:['calm|Yarısı giydi, yarısı baktı. Bakanlar küstü. Ama hesap doğruydu, hesap hep doğruydu.']}],
      ['firm','Pahalısı. Üç ayda bir almaktan iyidir.',['worry|Kalbim çarpıyor ama imzalıyorum. İmzaladım. Oh.']],
      ['honest','Bilmiyorum, sen daha iyi bilirsin.',['warm|Bana mı bırakıyorsunuz? Bana! …Pahalısı. Ben de öyle düşünmüştüm, söyleyemedim.']]]},
    {id:'hediye',say:['worry|Yarın Margot’nun doğum günü. Hediye almak istiyorum. Kepçe olur mu? Kepçe işle ilgili sayılır, ödenek de çıkar.'],pick:[
      ['kind','Kendin için al, ödenekten değil.',['warm|Cebimden mi? Cebimden. Bir eşarp var, mavi. Fiyatını sormadım. Ben! Sormadım!']],
      ['joke','Kepçe verirsen kafana iner.',['joy|Haklısınız! Kepçeyi zaten iyi kullanıyor!']],
      ['charm','Bir şiir yaz.',{skill:'charm',hard:1,yes:['joy|“Defterimde açık var, adı siz.” Okudum! Güldü! Sonra bana iki kepçe çorba koydu!'],no:['worry|Yazdım. İçinde üç rakam çıktı. Yine de aldı, cebine koydu.']}]]},
    {id:'uykuhesap',say:['calm|Bir hesap yaptım, gece. İnsan günde yarım saat boşa geçirse, yılda kaç gün eder biliyor musunuz? Yedi buçuk.','worry|Yedi buçuk gün! Nereye gitti benim yedi buçuk günüm?'],pick:[
      ['honest','Benimki yarım saatten fazla.',['worry|Söylemeyin. Yarımla çarpınca bile kötü oluyordu.']],
      ['joke','Bu hesabı yaparken kaç gün gitti?',['joy|…On beş dakika! Bunu da ekleyeyim! Hayır, eklemeyeyim, bitmez!']],
      ['firm','Yarın o yarım saate bir iş koyuyorum.',['warm|Koyun. Küçük bir şey. Yıl sonunda bana gösterin, birlikte bakarız, ben çay koyarım.']]]},
    {id:'dukkanadi',say:['warm|Dükkâna isim düşünüyorum. “Petit ve Düğmeleri”? “Tam Hesap”? Karar veremedim, liste kırk bir oldu.'],pick:[
      ['kind','Tam Hesap güzel.',['joy|Değil mi! Ben de onu seviyordum! Kırk ismi silebilirim artık!']],
      ['joke','“Hepsi Sol”.',['joy|Haha! Hayır! …Haha! Aslında akılda kalıyor!']],
      ['honest','İsmi en son koy, önce rafları diz.',['calm|Raf. Evet. Rafların adı yok, onlar kolay. Oradan başlarım.']]]},
    {id:'sayi',say:['Merak ettim, siz bir günde kaç dakika gerçekten çalışıyorsunuz? Yazan var mı?'],pick:[
      ['honest','Tahmin bile edemem.',['worry|Etmeyin o zaman, ölçün. Tahmin hep gerçeğin iki katı çıkıyor. Bende üç katıydı.']],
      ['proud','Çoğu insandan fazla.',['calm|Olabilir. Çoğu insanı da saymak lazım tabii. Ben başlayayım mı?']],
      ['firm','Bir hafta yazacağım.',['joy|Yazın! Bana getirin! Çizgi çekerim, renklendiririm, mor mürekkebim var!']]]}
  ],
  story:[
    {open:'O çürük derici bir daha geldi mi?',say:['worry|Geldi. Bu sefer kötü bir teklifle değil. Batmış. Kapıda bekliyordu, şapkası elinde.','Üç gün iş istemiş, kimse vermemiş. Bana “siz namuslu adamsınız” dedi. O sözü ondan duymak tuhaftı.','calm|Hesabını yaptım. Depoda dikiş bilen biri lazım. Çürük deriyi en iyi o tanır.'],
      pick:[['kind','Aldın yani.',['warm|Aldım. İlk gün iki çuval çürük malı kapıdan çevirdi. Bana göz kırptı.']],['hard','Gözün üstünde olsun.',['calm|İkisi de üstünde. Bir de yedek göz olarak çavuş var.']],['joke','Maaşını sol çorapla öde.',['joy|Kabul etti! Karısı sağları örüyormuş!']]]},
    {open:'Masandaki kutuda ne var?',say:['warm|Çan. Dükkânın çanı. Gelmiş. Beş ay erken geldi, ödemesi iki taksitle, ikisini de ödedim.','Dün gece çıkardım, bir kere çaldım. Herkes uyuyordu. Çok güzel çaldı.','calm|Biliyor musunuz, elim hiç titremedi. Fark etmedim bile, sonra sabah düşününce anladım. Kaç yıldır ilk defa.'],
      pick:[['kind','Bir daha çal, ben de duyayım.',['joy|Şimdi mi? Tamam! …Duydunuz mu? Duydunuz mu! İlk müşterim sizsiniz!']],['honest','Titremesi geçer demiştim, geçmiş.',['warm|Demiştiniz. Ben de “şüpheli alacak” diye yazmıştım o lafı. Tahsil edildi.']],['joke','Trampetten iyi mi?',['joy|Çok iyi! Luc duymasın!']]]}],
  quiz:[
    {id:'gift',say:['Birine hediye alırken fiyatına bakar mısınız?'],pick:[
      ['bakar','honest','Bakarım tabii.',['joy|Kardeşim! Yani komutanım!']],
      ['bakmaz','kind','Bakmam, beğenir mi ona bakarım.',['warm|Ben de öyle olmak istiyorum. Çalışıyorum üstünde.']],
      ['almaz','joke','Hediye alma işini hep unuturum.',['calm|En ucuzu o. Ama en pahalıya da o patlıyor, sormayın nereden biliyorum.']]]},
    {id:'lost',say:['Elinizde olup da kıymetini bilmediğiniz bir şey var mı? Depoda sayım yaparken aklıma geldi.'],pick:[
      ['vakit','honest','Vakit.',['worry|Onun deposu yok! En korkuncu o! Çayı içeyim, elim titredi.']],
      ['saglik','firm','Sağlığım.',['calm|Bakım masrafı düşük, değişim masrafı sonsuz. Bakın ona.']],
      ['insan','kind','Yanımdaki insanlar.',['warm|Onların envanteri çıkmıyor. Ben bir kere denedim, Margot kovdu.']]]}],
  echo:{
    spend:{sakla:'joy|“Kenara koyarım” demiştiniz ya, o anı hâlâ düşünüyorum! Bu hafta koydunuz mu? Koyduysanız söylemeyin, dayanamam!',harca:'worry|“Harcarım, sonra düşünürüm” demiştiniz. Düşündünüz mü sonra? Ben sizin yerinize düşündüm, iki gece.',yatir:'calm|“Büyütecek yere koyarım” demiştiniz. Önce üç aylık erzak demiştim. Erzak kısmı ne oldu?'},
    debt:{soz:'warm|“Söz daha ağır” demiştiniz. Bugün sözler defterini tarttım, borç defterinden ağır çıktı. Kâğıdı kalınmış ama olsun.',borc:'calm|“Borç ağır, sözü unuturlar” demiştiniz. Unutmayan biri buldum. Bana iki yıl önce söz vermiş, dün geldi.',ayni:'joy|“İkisi aynı şey” demiştiniz. Tahtaya yazdım! Dükkânın ilk eşyası o tahta oldu!'},
    gift:{bakar:'warm|Hediyenin fiyatına bakarım demiştiniz. Yalnız olmadığımı bilmek bana iyi geldi, günlerdir iyiyim.',bakmaz:'“Fiyatına bakmam” demiştiniz. Denedim. Gözümü kapatıp aldım. Pahalıymış. Ama gülümsedi.',almaz:'worry|“Hediyeyi unuturum” demiştiniz. Yaklaşan bir doğum günü var mı? Ben listesini tutabilirim, zevkle.'},
    lost:{vakit:'worry|“Vakit” demiştiniz ya. O günden beri saate bakamıyorum. Siz bakıyor musunuz?',saglik:'calm|“Sağlığım” demiştiniz. Bu hafta sağlık kaleminiz {healthDone} / {healthPlan}. Kendim baktım, sormadan.',insan:'warm|“Yanımdaki insanlar” demiştiniz. Dün herkese iyi akşamlar dedim, tek tek. Otuz bir kere.'}
  },
  me:{low:['worry|Hesabınız yeni açıldı. İlk ay herkes iyi görünür, bir şey demeyeyim.'],mid:['calm|Bakiyeniz artıda. Bende kimsenin bakiyesi kolay kolay artıya geçmez.'],high:['joy|Sizi zarar yazacağımı söyleseler istifa ederim! Ettim bile kafamda!'],good:['joy|Yüzde {rate}! Kenarına yıldız çizdim! Muhasebede yıldız yok, ben çizdim!'],bad:['worry|Yüzde {rate}. Kötü çeyrek. Şirketler de böyle çeyrekler geçirir. Bazıları batar. Bazıları, dedim.']},
  trait:{honest:['Kayıtlarınız temiz. Açığınız varsa kırmızıyla yazıyorsunuz, ben de rahat uyuyorum.'],firm:['“Bugün” diyorsunuz, bugünün tarihi çıkıyor. Bu bana şiir gibi geliyor.'],kind:['Bana bir kere “dinlen” dediniz. Kimse levazımcıya dinlen demez, çorap der.'],witty:['Son şakanızı üç saat sonra anladım. Depoda tek başıma güldüm.']}
});

add('valcourt',{
  word:['calm|Not ettim. Takvime de geçiyorum, iğneyle.','proud|Pekâlâ. Süslemediniz, güvenmeye meyilliyim.'],
  what:['Konuyu söyleyin, gerekçeyi geçin.','proud|Dinliyorum. Fiili başa alırsanız sevinirim.'],
  did:['calm|Dünkü taahhüdünüz gerçekleşmiş. Haritadaki iğneyi ileri aldım.','proud|Dün “yapacağım” dediniz, yapıldı. Gelecek zaman kipini hakkıyla kullanan az.'],
  didnt:['stern|Dünkü taahhüt gerçekleşmemiş. İğneyi geri aldım, haritada delik kaldı.','calm|Dün “yapacağım” dediniz. Dilbilgisi doğruydu, sonuç eksik.'],
  on:{
    up:['calm|{rank}. Tebrikler. Artık davetlerde benden önce anılacaksınız. Alışmam üç gün sürer.','proud|{rank} oldunuz. Akademide bu yol on bir yıl. Siz kaç günde geldiniz, hesapladım, söylemeyeceğim, sinirim bozuk.'],
    down:['calm|{rank}. Geri çekilme de bir harekâttır, düzenli yapılırsa. Düzeninizi görelim.','stern|Bir basamak indiniz. Yenilgi raporu yazın, bir sayfa. Kurmayda en iyi sayfalar onlardır.'],
    away:['calm|{gone} gün. Haritanın üstüne kahve fincanı koymuşlar siz yokken. Halkası tam başkentin üzerinde.','stern|{gone} gün boyunca kararları ben verdim. Hepsi doğruydu. Kimse uymadı.'],
    sick:['calm|Hastasınız. Kurmay yatağın yanına taşınabilir, denedim. Ama taşınmamalı.','calm|Yatın. Dünya iki gün yanlış yönetilse kimse fark etmez, tarih bunun örnekleriyle dolu.'],
    rest:['calm|Dinlenme günü. Ben bugün hiç okumayacağım. …On sayfa. Hafif bir şey.','proud|Boş gün, dolu günün cümle sonundaki noktasıdır. Kreatin ve diş ise virgül, onlar kalıyor.'],
    both:['stern|Kreatin, diş. İkisi de yok. Bir kurmay raporunda bunu “ihmal” diye yazarsınız, “yoğunluk” diye değil.','calm|İki rütbeyi iki ihmale vermişsiniz. Kendi maddenizle kendinizi yargıladınız, hukuken kusursuz, sonuç feci.'],
    creatine:['stern|Kreatin alınmamış. Sebep yazılı değil. Ben “dikkatsizlik” yazdım, düzeltmek isterseniz kalem burada.','calm|Bir ölçek toz. Bu kadar küçük bir şeyin bu kadar büyük bir sonucu olması beni rahatsız ediyor. Kuralı siz koydunuz, demek sizi de ediyordu.'],
    teeth:['stern|Dün akşam diş yok. Bir medeniyet su kemerleri kaybederek çöker derler. Ben fırçadan başladığını düşünüyorum.','calm|Dişler atlanmış. Yarın sabah konuşurken elinizle ağzınızı kapatacaksınız. Ben fark ederim, söylemem.'],
    english:['stern|Dün İngilizce çalışmamışsınız. Düşmanın mektubunu tercümana okutan komutan, tercümanın komutasındadır.','proud|Ben dört dilde özür dilemeyi bilirim, hiçbirinde gerek olmadı. Siz dün bir dilde bir cümleyi atlamışsınız.','calm|Dünkü ders yok. Bir dil bir günde öğrenilmez, ama bir günde bırakılır.'],
    trial:['calm|{clean7} gün savunuldu, {need} hedef. İyi savunma heyecansızdır, okurken sıkar.','stern|{spare} hata payı. Bunu yedek birlik gibi düşünün. Yedeğini erken kullanan komutanlar kitapta tek satır olur.'],
    streak:['calm|{streak} gün. Üç açıklama denedim: hava, şans, inat. İnat kaldı.','proud|{streak} gün. Plutarkhos olsa size yarım sayfa ayırırdı. Yarım sayfa çok şeydir.'],
    bad:['calm|Dün {ydone} hedef tutulmuş, {yplan} hedeften. Hangi saatte koptu? Kopuş saatini bulan yarınını kurtarır.','stern|Dünkü plan tutmamış. Planı mı suçlayacağız, uygulayanı mı? Dürüst olalım, ikisi de sizsiniz.','calm|Yarım gün. Kurmayda yarım rapor geri yollanır. Bugünü iade etmeyin bana.'],
    good:['calm|Dünkü rapor geldi. Kırmızı kalemi elime aldım, kullanacak yer bulamadım.','proud|Dün tam. Bir gün daha böyle giderse size “meslektaş” diyeceğim. Bir gün daha.'],
    done:['calm|Bugün kapandı. Akşamınız boş. Boş akşam bir kütüphanedir, ne isterseniz çekersiniz raftan.','proud|Tamamlamışsınız. Saat elverişli. Bir el satranç, bir kadeh sessizlik?'],
    night:['calm|{open} kaldı. Gecenin bu saatinde strateji konuşulmaz, iş bitirilir.','stern|{open}. Uyumadan bitirin. Yarına borçlu uyanan komutan sabahı faizle öder.'],
    kept:['calm|“{promise}”. Tamamlanmış. Bir subayın sözünü tutmasını beklemek naiflik derlerdi akademide. Naif olmak fena değilmiş.','proud|“{promise}”, tutuldu. İkinci kez sormayacağım, bu bir ayrıcalık.'],
    broken:['calm|“{promise}”. Gerçekleşmedi. Mazeret istemiyorum, yeni tarih istiyorum.','stern|“{promise}” boş kaldı. Verilmemiş söz tarafsızdır. Tutulmayan söz ise düşman hanesine yazılır.'],
    study:['calm|Dün çalışmışsınız. Kaç sayfa diye sormayacağım. Bir cümle söyleyin, aklınızda kalan. İşte o kadarı sizin.','proud|Masaya oturulmuş dün. Kitabın içine not düşün, kenarı temiz kitap okunmamış sayılır.'],
    nostudy:['calm|Dün ders yoktu. Ben de bir kış hiç okumadım. İlk hafta rahatladım, ikinci ay kendi cümlelerimden sıkıldım.','stern|Masa dün boştu. Bugün on sayfa. Anlamasanız da olur, göz alışsın.'],
    small:['calm|Bir köprünün adını üç haritada üç türlü yazmışlar. Köprü hangisine bakıyor acaba.','proud|Bir teğmen bana “siz hiç gülümsemez misiniz” dedi. Gülümsedim. Bir daha sormadı.','calm|Mürekkebim dondu, fikrim donmadı. Ters olsaydı daha az iş yapardım.','sly|Dupin haritama çorba damlatmış. Damla tam düşman karargâhına denk geldi. İşareti tuttum.','calm|Bugün iki saat hiçbir şey düşünmedim. Kasten. Çok zordu, tavsiye ederim.','proud|Biri arkamdan “kitap adam” dedi. Hakaret olsun istemiş.'],
    edge:['stern|Hata payı tükendi. Bugün tek bir amaç var: yeni eksik yazdırmamak. Diğer bütün fikirleri yarına bırakın.','calm|Son mevzidesiniz. {limit} sınır, {slips} eksik. Bu tabloda cesaret değil, titizlik kazanır.'],
    near:['calm|{nextRank} ufukta. Ordular en çok zafere bir gün kala dağılır. Tarih bölümünü ben yazdım, biliyorum.','proud|{nextRank} yaklaşıyor. Hazırladığım konuşma dört sayfa. Siz ayakta dinleyeceksiniz.'],
    record:['proud|{streak} gün. Kendi rekorunuzu geçmişsiniz. Karşılaştıracak örnek kalmadı, artık kaynak sizsiniz.','calm|En uzun seri, {streak}. Notlarıma ünlem işareti koydum. Yılın ilk ünlemi.'],
    back:['calm|Evvelki gün düşülmüş, dün toparlanmış. Karşı taarruzun kitabî tanımı.','warm|Hemen ertesi gün. Ben toparlanmak için bir hafta mektup yazarım. Sizinki daha pratik.'],
    long:['calm|{since} gün. Bu sürede üç plan yazdım, ikisi iyiydi. Okuyan olmadı.','proud|{since} gündür uğramadınız. Kırılmadım. Kırılsam da üç dilde inkâr ederim.'],
    skip:['calm|“{skip}”. {skipOf} emir, {skipN} itaatsizlik. Bir birlik bu oranda direniyorsa emir yanlıştır ya da emri veren inanmıyordur.','stern|“{skip}” sürekli erteleniyor. Kaldırın ya da saatini değiştirin. Aynı şeyi aynı biçimde deneyip farklı sonuç beklemek kurmaylık sayılmaz.'],
    badday:['calm|Bugün {badDay}. Sekiz haftalık veride en zayıf halkanız, yüzde {badDayRate}. Zayıf halkaya en hafif yük konur.','proud|{badDay} günleri düşüyorsunuz, düzenli olarak. Düzenli olan şey öngörülür, öngörülen şey önlenir. Buyurun önleyin.'],
    monday:['calm|Pazartesi. Haftanın planı üç satırı geçmesin. Dördüncü satırı kimse okumaz, yazan bile.','proud|Hafta başı. Ben bu sabah yedi günü yazdım. Perşembesi şimdiden yanlış, hissediyorum.'],
    sunday:['calm|Pazar değerlendirmesi. {weekPlan} hedef, {weekDone} sonuç, yüzde {rate}. İyi gideni de yazın, taklit edilecek olan o.','calm|Hafta kapandı. Üç soru yeter: ne işledi, ne işlemedi, neyi bırakıyorum. Beş dakika.'],
    vow:['calm|“{vow}” diye yemin etmiştiniz. Cümle yapısı sağlam. İçeriği de öyle görünüyor.'],
    boss:['proud|Karşınızda “{boss}” varmış. Hasmın adını koymak yarı yoldur. Çoğu insan kiminle savaştığını bilmeden yoruluyor.']
  },
  air:{
    winter:['calm|Kış harekâtı kitapta iki sayfa, arazide dört ay. İki sayfayı yazan kışın evdeymiş.','proud|Eldivenle yazıyorum. El yazım bozuldu. Bunu bir trajedi olarak kaydettim.'],
    spring:['calm|Yollar açılıyor. Haritalar yeniden doğru olmaya başladı.','Bahar taarruzu diye bir gelenek var. Kimse sebebini bilmiyor, hava güzel diye sanırım.'],
    summer:['calm|Sıcakta insanlar kısa cümle kuruyor. Ordunun en verimli mevsimi.','stern|Ceketimi çıkarmamı söylediler. Reddettim. Şu an pişmanım, belli etmeyin.'],
    autumn:['calm|Yaprakların dökülmesi görüşü dört yüz adım uzatıyor. Şairler başka şey görüyor, onlara karışmam.','Yağmur haritayı kabarttı. Ova artık dağlık.'],
    dawn:['calm|Zihin bu saatte en az yalan söyler. Zor işi şimdiye koyun.','proud|Benden önce kalkmış birini görmeyeli çok oldu. Alışmam zaman alacak.'],
    night:['calm|Gece uzun planlar kısa görünür. Sabah bakınca tersi.','Lambanın yağı azaldı. İyi, yoksa bu haritadan kalkmam.']
  },
  to:{
    honest:['calm|Takdir ederim. Kendini kandırmayan bir komutanla çalışmak vakit kazandırıyor.','warm|Bunu söylemek size pahalıya mal olmadı, umarım. Bana ucuz bir ders oldu.'],
    excuse:['stern|Dipnot olarak bile kullanılamaz bu.','calm|Bir cümlede üç sebep saydınız. Tek gerçek sebep olsa bir tane yeterdi.'],
    firm:['calm|Tamam. Yarın bu cümleyi geçmiş zamanda duymak isterim.','proud|Kısa, etken, süssüz. İyi cümle. Uygulaması da benzesin.'],
    lie:['stern|Mantık dersinde bunun adı çelişki. Hayatta başka bir adı var.','proud|Bu iddia için kaynak gösterebilir misiniz? Hayır mı? Öyle sanmıştım.'],
    joke:['calm|Gülümsedim. İçimden, sağ tarafta.','proud|Bunu Almancaya çevirseydik altı gün sonra gülerlerdi.'],
    grim:['calm|Kara mizah yenik orduların edebiyatıdır. Biz henüz yenilmedik.','stern|Zekice. Yeri burası değildi, ama zekice.'],
    proud:['calm|Kendinize ayırdığınız paragraf uzun olmuş. Kısaltın, daha etkili durur.','proud|Bende de var ondan. Aynı odada iki tane fazla.'],
    humble:['calm|Ölçülü konuştunuz. Akademide bunu iki yıl anlatırlar, kimse öğrenmez.','warm|Beni mahcup ettiniz. Ben olsam bunun iki sayfasını kendime ayırırdım.'],
    cut:['proud|Güzel. Fazla hedef, hedefsizliğin kibar adıdır. Hangi üçü kalıyor?','calm|Kaldırın. Ben de bir seferinde planımdan on maddeyi çıkardım, geriye plan kaldı.'],
    kind:['calm|İyiyim. Bir subaya bunu sormak nezaket kitaplarında önerilir. Siz kitaptan sormadınız, fark ediliyor.','warm|Yorgunum. Bunu başka birine söylemiş değilim. Unutun.'],
    hard:['Sol kanat uykuda, sağ kanat kahvaltıda. Moral {morale}. Merkez benim.','calm|Üç rapor geldi, ikisi birbirini yalanlıyor. Moral {morale}, bunda hemfikirler.']
  },
  hub:['proud|Sorunuz varsa sıraya koyun, önemli olandan.','calm|Zamanım var. Bunu sık duymazsınız.'],
  bye:['calm|İyi akşamlar. Haritayı ben katlarım, siz yanlış katlıyorsunuz.','proud|Gidebilirsiniz. Yani, siz karar verirsiniz tabii.','calm|Görüşmek üzere. Notlarınızı unutmayın, bende kaldı.'],
  asks:[['Haftamı bir kurmay gibi değerlendir.',f => ['Hedef {weekPlan}, gerçekleşen {weekDone}, oran yüzde {rate}.',f.apart ? 'Güçlü kanadınız {strong}. Zayıf kanadınız {worst}. Klasik hata, güçlü kanada daha çok adam yollamaktır, çünkü orası keyifli.' : 'calm|Kanatlar dengeli. Bu, ya iyi yönetimdir ya da hiçbir yere ağırlık verilmediğinin işareti.',f.rate >= 65 ? 'proud|Sonuç: yeterli. Bu kelimeyi az kullanırım, defterde altı kere geçiyor.' : 'calm|Sonuç: hedef sayısı kapasiteyi aşıyor. Önce azaltın, sonra tutturun, sonra çoğaltın.']]],
  tip:['calm|Bir işe başlamadan önce “bittiğini nereden anlayacağım” diye sorun. Cevabı yoksa o iş bitmez, siz bitersiniz.','proud|Okuduğunuzu birine anlatın. Anlatamadığınız yeri bilmiyorsunuzdur. Kimse yoksa Dupin’e anlatın, dinliyormuş gibi yapar.','calm|En zor işi günün ilk saatine koyun. Akşama kadar kimse size daha kötüsünü getiremez.','Kararı iki kere verin: bir kere heyecanlıyken, bir kere sıkılmışken. İkisi aynıysa uygulayın.','calm|Çalışırken masada tek kâğıt olsun. İkinci kâğıt, birincinin düşmanıdır.'],
  tale:['calm|Akademide bir hocam vardı, sınavda tek soru sordu: “Yanlış olan ne?” Kâğıtta başka hiçbir şey yazmıyordu.|Dört saat yazdım. Doğru cevap “soru” imiş. Kaldım.','proud|Bir baloda bir hanım “ne iş yaparsınız” dedi. “İnsanların nereye gideceğini düşünürüm” dedim.|“Peki siz nereye gidiyorsunuz” dedi. O gece erken çıktım.','calm|Babamın kütüphanesinden kurtardığım kitabın kırk ikinci sayfası yok, yanmış. İçinde ne yazdığını başka bir nüshadan okuyabilirim.|On sekiz yıldır okumadım. Bir şeyin de eksik kalmasına izin verdim.','sly|Bir düşman planı ele geçirdik. Kusursuzdu. Gece boyu hayran kaldım, sabah karşı planı yazdım.|Sonra anlaşıldı, benim iki yıl önce kaybettiğim planmış. Kendime hayran kalmışım. Kimseye anlatmadım. Neden anlattım şimdi?'],
  view:{
    morel:['calm|Morel üç kelimeyle benim üç sayfada anlattığımı anlatıyor. Bunu ona söylemeyin, üç kelimeyi ikiye indirir.'],
    luc:['warm|O çocuk bana “neden” diye soruyor. Dün on bir kere. On birincisine cevap bulamadım, hâlâ düşünüyorum.'],
    dupin:['proud|Dupin zekâsını saklıyor. Kötü saklıyor. Bir kere benimle aynı sonuca vardı, benden iki saat önce, yatarken.'],
    margot:['calm|Madam Lenoir rütbeme aldırmıyor. Çorbayı uzatırken “üfle” diyor bana. Üflüyorum.'],
    renaud:['calm|Doktor okuyan adamdır. Kitap değiştiriyoruz. Kenarına not düşüyor, okunmuyor, ama düşünülmüş olduğu belli.'],
    petit:['Petit’nin tablosu olmasa planlarımın yarısı aç kalır. Bunu yüzüne söyledim. Otuz dakika teşekkür etti, pişman oldum.'],
    etienne:['calm|Étienne hiç soru sormaz, her şeyi görür. Yanında yanlış bir emir versem direği biraz eğer. Yemin ederim eğer.'],
    armand:['proud|Armand her planıma “hücum” diye bakar. Üç seferinde haklı çıktı. Bunun istatistiğini tutmuyorum, tutmamayı seçiyorum.'],
    lambert:['stern|Lambert haritamı düzeltiyor. Haklı olması meseleyi büyütüyor.'],
    sylvie:['calm|Sylvie’nin raporları bir satır. O satır benim on sayfamı değiştiriyor. Mesleki kıskançlık duyuyorum, zarif bir türü.'],
    krause:['proud|Krause iyi bir general, yanlış bir devletin. Akşamları satranç oynuyoruz. Kimin önde olduğunu sormayın.'],
    jacques:['warm|Jacques’a taktik sordum. “Yürü” dedi. Dört yıl okudum bunun için.']
  },
  gossip:['proud|Bir er benim yürüyüşümü taklit ediyormuş. Gördüm. Fena değil, çeneyi biraz daha kaldırsın.','calm|Morel ile Lambert dün yan yana oturup bir saat hiç konuşmadı. Sonra “iyi sohbetti” dediler.','sly|Petit mor mürekkebimi kullanıyor. Bütçe raporunun başlığı mor.','calm|Luc bana “tempo”nun köküyle ilgili mektup yazmış. Yanlış ama düşünülmüş.','Margot’nun mercimeği üç gündür değişmedi. Bir şey diyecek olsam çorbasız kalırım. Strateji bazen susmaktır.'],
  chat:[
    {id:'harita',say:['Lambert haritama bir düzeltme yapmış. Kırmızıyla. Haklı.','stern|Teşekkür etmem gerekiyor. Dört dil biliyorum, hiçbirinde cümleyi kuramadım.'],pick:[
      ['humble','“Haklısın” de. Tek kelime.',['calm|Haklısın. …Ayna karşısında dört kere denedim. Beşincisinde neredeyse doğal çıktı.']],
      ['joke','Almanca söyle, anlamasın.',['joy|Denedim! Anladı! Adam Almanca da biliyormuş, kaç yıldır saklıyor!']],
      ['firm','Git, bugün söyle, uzatma.',['calm|Gittim. Söyledim. “Yedi üzerinden altı” dedi. Bunu iltifat saydım.']]]},
    {id:'ogrenci',say:['Dört subaya ders veriyorum haftada bir. Üçü uyuyor, biri soru soruyor. Soru soran da yanlış soruyor.','calm|Dersi kısaltayım mı, zorlaştırayım mı?'],pick:[
      ['honest','Ben olsam ben de uyurdum.',{say:['proud|…Teşekkür ederim. Neresi uyutuyor?'],pick:[
        ['honest','Başı. Yarım saat tarih anlatıyorsun.',['calm|Tarih ama… Tamam. Sondan başlarım. Yenilgiden.']],['joke','Sesin. Ninni gibi.',['proud|Bunu annem de söylerdi. İltifat ederek.']]]}],
      ['mind','Harita ver, yollarını kendileri çizsinler.',{skill:'mind',hard:1,yes:['joy|Biri masaya çıktı! Biri haritayı yırttı! Hiç uyuyan yoktu! Akademi beni kovardı, çok memnunum!'],no:['calm|Çizdiler. İkisi denizden yürütmüş orduyu. Ama uyanıktılar.']}],
      ['hard','Uyuyanı dışarı yolla.',['calm|Yolladım. Sınıf boşaldı. Dışarıda daha iyi uyuyorlar.']]]},
    {id:'mektupev',say:['calm|Malikânenin arazisi satılıyormuş. Noter yazmış, “ilgilenir misiniz” diye. On sekiz yıl sonra.','Ev yok. Sadece arazi. Yanık bir merdiven, bir ceviz ağacı.'],pick:[
      ['kind','Ceviz ağacını hatırlıyor musun?',['warm|Altında okurdum. Dalı eğikti, sırtıma uyardı. …Evet. Hatırlıyormuşum.']],
      ['honest','Ben olsam görmeden karar vermezdim.',['calm|Araziye çıkmadan karar vermemek. Bunu bana karlı bir geçit öğretmişti, siz hatırlattınız.']],
      ['firm','Al. Pişmanlık daha pahalı.',['proud|Maliyet analizini tek cümlede yaptınız. Petit’ye söylemeyin, bayılır.']]]},
    {id:'ovgu',say:['proud|Karargâhtan mektup var. Planım için beni kutluyorlar. Plan benim değil, yarısı bir teğmenin.','calm|Mektupta teğmenin adı geçmiyor.'],pick:[
      ['honest','Yaz, düzelt.',['calm|Yazdım. İki satır. Teğmen akşam kapıma geldi, bir şey diyemedi, selam verdi. Ben de diyemedim.']],
      ['kind','Teğmene mektubu göster.',['warm|Gösterdim. Çocuk mektuba değil, bana baktı. İlk defa bir öğrencim bana öyle baktı.']],
      ['proud','Komuta sende, pay da sende.',['calm|Bunu bir yıl önce ben de derdim. Şimdi kulağıma küçük geliyor.']]]},
    {id:'karar',say:['İki yol var. Biri kısa, bilinmiyor. Öbürü uzun, güvenli. Üç gündür tartıyorum.','stern|Karar vermemek de bir karar, biliyorum. Onu da üç gündür veriyorum.'],pick:[
      ['firm','Uzun olan. Bugün çık.',['calm|Çıktık. İkinci saatte pişman oldum, dördüncü saatte unuttum. Yol böyle bir şey.']],
      ['mind','Kısa yola iki keşifçi yolla, öğlene bil.',{skill:'mind',hard:1,yes:['proud|Öğlen haber geldi: köprü yıkık. Üç gün düşündüğüm şey üç saatte çözüldü. Can sıkıcı biçimde etkileyici.'],no:['calm|Keşifçiler döndü, ikisi farklı şey söyledi. Klasik. Uzun yolu seçtim.']}],
      ['joke','Yazı tura at.',['joy|Attım. Tura geldi, hoşuma gitmedi. Demek aslında ne istediğimi biliyormuşum. Bunu derste anlatacağım!']]]},
    {id:'kitapsor',say:['Size bir soru. Son okuduğunuz kitaptan aklınızda kalan bir cümle var mı?'],pick:[
      ['honest','Yok. Okuyup geçmişim.',['calm|Çoğu kitap öyle geçer. Bir dahakinde tek cümle yazın. Tek. Yıl sonunda elinizde bir sayfa olur.']],
      ['proud','Var, ama bana kalsın.',['proud|Kıskanç bir okur. En iyi türü.']],
      ['joke','“Son.”',['joy|Hah! Bütün kitaplarda ortak olan tek doğru cümle!']]]}
  ],
  story:[
    {open:'O yüz kırk adamdan gören oldun mu?',say:['calm|Biri burada. Yeni gelenlerin arasında. Tanımadım, o beni tanıdı.','“Geçitteydim” dedi. Özür dilemeye hazırlandım. On sekiz aydır hazırlanıyorum buna.','warm|“O gece ateşi ben yaktım” dedi. “Sabaha kadar şarkı söyledik. En iyi gecemdi aslında.” Ben o geceyi on sekiz aydır başka türlü yaşıyordum.'],
      pick:[['kind','Belki ikiniz de haklısınız.',['calm|Aynı gece, iki rapor. İkisi de doğru. Kurmayda bunun usulü yok.']],['honest','Suçluluk da yanlış bir harita olabiliyor.',['warm|Arazisine çıkmamışım. Bunu yazıyorum. Kaynak olarak sizi göstereceğim.']],['firm','Özrünü yine de söyle.',['calm|Söyledim. “Kabul” dedi. “Ama bir şartla, bir gece ateş başına gelin.” Gittim. Şarkı söylettiler. Kimseye anlatmayın.']]]},
    {open:'Yanık kitabı niye masaya çıkardın?',say:['proud|Luc’e okuyorum. Akşamları. Bir bölüm.','calm|Kırk ikinci sayfaya geldik. “Sonra ne olmuş” dedi. “Bilmiyorum, yanmış” dedim. On sekiz yıldır ilk defa birine söyledim bunu.','warm|Çocuk düşündü. “O zaman biz yazalım” dedi. Oturduk, yazdık. Bir gemi koydu içine, gereksiz bir gemi. Kitap artık tam.'],
      pick:[['kind','Gemi kalsın.',['warm|Kalacak. Plutarkhos da itiraz etmez, zaman farkı var.']],['joke','Dipnotlar kimin?',['joy|Benim! Yedi dipnot! Çocuk dipnotları okumuyor, atlıyor, haklı!']],['honest','Eksik sayfadan korkmuyorsun artık.',['calm|Korkmak… Evet. Doğru kelimeymiş. On sekiz yıl başka kelimeler kullandım.']]]}],
  quiz:[
    {id:'smart',say:['Merak ediyorum. Akıllı olmayı mı tercih edersiniz, çalışkan olmayı mı? İkisi birden seçenek değil.'],pick:[
      ['akil','proud','Akıllı.',['proud|Ben de öyle seçmiştim. Yirmi yıl sonra çalışkanların yazdığı kitapları okuyorum.']],
      ['caba','firm','Çalışkan.',['calm|Akademi birincileri nerede bilmiyorum. Akademi çalışkanları karargâhta oturuyor.']],
      ['ikisi','joke','Seçenekleri değiştiririm.',['joy|Kurmay cevabı! Emre uymadınız ama kazandınız.']]]},
    {id:'legacy',say:['calm|Hangisi sizi daha çok rahatsız eder: başaramamak mı, denememiş olmak mı?'],pick:[
      ['basari','honest','Başaramamak.',['calm|Dürüst. O zaman hedefleri küçültüp sayısını artırın. Yenilgi korkusu küçük lokmada kayboluyor.']],
      ['deneme','firm','Denememiş olmak.',['proud|O zaman bugün listede denenmemiş bir şey olmalı. Var mı?']],
      ['ikisi','joke','Senin soruların.',['joy|Bu da bir cevap. Yazıyorum, tarih atıyorum.']]]}],
  echo:{
    plan:{ikisi:'proud|“İkisini seçer, sekizini silerim” demiştiniz. Bugün listenize baktım. Sekizi duruyor. Kurmaylık sözde kolay.',hepsi:'calm|“Hepsine biraz dokunurum” demiştiniz. Bugün bir tanesine çok dokunun, deney olsun.',kolay:'“Kolaylardan başlarım” demiştiniz. Kolaylar bitince ne oluyor, onu izliyorum birkaç gündür.'},
    wrong:{hemen:'calm|“Hemen kabul ederim” demiştiniz yanılınca. Bir teğmene karşı denedim. Bir günde kabul ettim. Kişisel rekor.',gec:'“Birkaç gün inat ederim” demiştiniz. İnadınızın bitiş tarihini yazın, ben öyle yapıyorum.',asla:'joy|“Hiç yanılmadım” demiştiniz ya, tarihini de atmıştım. Kâğıt duvarımda, her sabah gülüyorum.'},
    smart:{akil:'proud|“Akıllı” demiştiniz. Akıllı insanın en büyük tehlikesi az çalışınca da idare etmesidir. Kendimden biliyorum.',caba:'calm|“Çalışkan” demiştiniz. Notlarıma göre kendinizi doğru tanımışsınız.',ikisi:'“Seçenekleri değiştiririm” demiştiniz. O günden beri sorularımı daha dikkatli kuruyorum.'},
    legacy:{basari:'calm|“Başaramamak” demiştiniz. Bu hafta küçük bir şeyi bilerek yarım yapın ve ölmediğinizi not edin.',deneme:'proud|“Denememiş olmak” demiştiniz. Peki, bu hafta neyi denediniz? Sınav değil. Biraz sınav.',ikisi:'joy|En çok benim sorularım rahatsız ediyormuş sizi. O yüzden bir tane daha hazırladım, sonraya saklıyorum.'}
  },
  me:{low:['calm|Hakkınızda iki sayfa notum var. Biri soru işareti.'],mid:['proud|Dinliyorsunuz. Komutanlar genelde bekler, dinlemez, konuşma sırasını beklerler.'],high:['warm|Planlarımın başına artık sizin adınızı yazıyorum. Bunu babam için bile yapmamıştım.'],good:['calm|Yüzde {rate}. Tabloya baktım, düzeltecek bir şey aradım, bulamadım, çay içtim.'],bad:['calm|Yüzde {rate}. Kapasite ile hırs arasındaki mesafe. Bende o mesafe yıllarca bir ova kadardı.']},
  trait:{honest:['Yanlışınızı söylerken sesiniz değişmiyor. Bu ölçülebilir bir cesaret.'],firm:['Karar ile adım arasında duraksama yok sizde. Kıskançlık verici.'],kind:['Bana hatırımı sormuştunuz. Cevap verdikten sonra iki saat düşündüm neden sorduğunuzu.'],witty:['Esprinizi Krause’ye çevirdim. Ciddi ciddi başını salladı. Yarın gülecek.']}
});

add('etienne',{
  word:['proud|Tamam. İpi cebimden çıkardım, elimde duruyor.','warm|Duydum. Bir daha söylemenize gerek yok.'],
  what:['calm|Neyin sözü? Yavaş söyleyin, unutmayayım.','Söz için ayağa kalkarım ben. Buyurun.'],
  did:['warm|Dün verdiğiniz söz tutulmuş. Bir şey demedim, direğe bir düğüm attım.','calm|Dünkü sözünüz yerinde duruyor. Rüzgâr çıktı, kıpırdamadı.'],
  didnt:['calm|Dün “yapacağım” demiştiniz. İpi bağlamadım, atmadım da.','sad|Dünkü söz düşmüş. Kaldırın yerden, tozunu silin, yine olur.'],
  on:{
    up:['proud|{rank}. Selam verirken gözüm doldu, güneştendi.','warm|{rank} oldunuz. Sancağın altından geçerken başınızı biraz eğdiniz. Eskisi gibi. Dikkat ettim.'],
    down:['calm|{rank}. Düşen adamın yanında durulur, konuşulmaz. Ben buradayım.','sad|Bir basamak aşağıdasınız. Merdiven aynı merdiven, nerede gıcırdadığını artık biliyorsunuz.'],
    away:['calm|{gone} gün yoktunuz. Sancağı her sabah açtım yine de. Uzaktaysanız görün diye.','sad|{gone} gün. Bir ara indirsek mi dediler. Baktım onlara, sustular.'],
    sick:['calm|Geçmiş olsun. Çadırınızın önünde duruyorum, bir şey lazımsa öksürün yeter.','warm|Hasta yatarken insan ağır şeyler düşünüyor. Düşünmeyin. Ağırı ben tutarım bugün.'],
    rest:['calm|Dinlenme günü direği yağladım. Taşımadığın gün bakım günüdür, bunu eski sancaktar söylerdi.','Bugün boşuz. Oturup rüzgâra baktım. Kreatininizi, dişinizi unutmayın, onlar rüzgâra bakmaz.'],
    both:['sad|İki iş birden düşmüş dün. Kaldırırken belinizi kullanmayın, dizinizi kullanın. Teker teker.','calm|Kreatin, diş. İki rütbe. Kızan çoktur bugün size. Ben kızmıyorum, yanınızda duruyorum.'],
    creatine:['calm|Dünkü kreatin kalmış. Ben sabah ilk iş direği kontrol ederim. Siz de sabah ilk iş onu yapın.','sad|O bardak boş duruyormuş dün. Küçük şeyleri kimse taşımak istemez, o yüzden hep onlar düşer.'],
    teeth:['calm|Dün akşam diş yok. Kızım dört yaşında, mektubunda “ben fırçalıyorum” yazmış. Size söyleyeyim dedim.','sad|Dün gece atlamışsınız dişleri. Yorgunluktan, biliyorum. Yorgunken bırakılan şey direktir bizde.'],
    english:['sad|Dün ders yapılmamış. Bir söz eksik kaldı.|O söz tam lazım olduğu gün aklınıza gelmeyecek. Taziyeye gidip susan adam gördüm ben, elini nereye koyacağını bilemedi.','calm|Dünkü kalıp kalmış. Sancakta her harf ayrı dikilir. Dün dikilmeyen harfin yeri boş duruyor.','sad|İngilizce atlanmış. Yaban elde susup kalmak insana yaradan ağır gelir.'],
    trial:['proud|Savunmadayız. {clean7} gün. Ayaklarımı açtım, direği göbeğime dayadım, böyle geçiririz.','calm|{need} gün gerek, {clean7} geçti. Uzun nöbetlerde ben dakikayı düşünmem, ipi düşünürüm.'],
    streak:['warm|{streak} gün. İpler çoğaldı, rüzgârda ses çıkarıyorlar artık. Dinleyin.','proud|{streak} gün hiç bırakmadan. Kollarım bilir bunun ne demek olduğunu.'],
    bad:['calm|Dün sancağın bir köşesi yere değdi değecekti. Değmedi. {ydone} iş tuttu onu.','sad|Dün zor geçmiş. Bugün başınızı kaldırın biraz, yoksa önünüzden başka bir şey görmezsiniz.'],
    good:['calm|Dün rüzgâr vardı, siz de vardınız. Güzel dalgalandık.','proud|Dün hepsi yapılmış. Erlerden biri “komutan dik yürüyor” dedi. Gördüm ben de.'],
    done:['calm|Bugün indi işler. Omuzlarınız da inebilir şimdi.','warm|Bitti. Sancağı sararken yardım eder misiniz? İki kişi sarınca kırışmıyor.'],
    night:['calm|Gece oldu. {open} duruyor. Bitirip yatın, ben biraz daha buradayım.','calm|Son nöbette hep en küçük işi unuturduk. Sizinki {open}. Küçük, ama sizi bekliyor.'],
    kept:['warm|“{promise}”. İpi bağladım. Beyaz. Rüzgârda en önce o görünüyor.','calm|“{promise}”, tutuldu. Kızıma mektupta yazacağım, “burada sözünü tutan biri var” diye.'],
    broken:['calm|“{promise}”. Olmamış. Kızgın değilim. İp cebimde ısındı, o kadar.','sad|“{promise}” kalmış. Yeniden verin isterseniz. Ben yeni ip açmam, aynısını beklerim.'],
    vow:['calm|“{vow}” Yemin böyle bir şey işte. Söylerken bir nefes, taşırken bir ömür.','warm|Yemininizi direğin alt tarafına kazımışlar. Kim yaptı bilmiyorum. “{vow}” Harfleri eğri ama doğru yazılmış.'],
    small:['calm|Sancağın gölgesi öğlen tam ayağımın ucuna geliyor. Her gün. Saat yerine kullanıyorum.','Bugün bir leylek direğe kondu. Selam mı verseydim, kovsa mıydım, bilemedim. O da bana baktı.','calm|Kumaşta kırk bir yama var. Yamaları seviyorum. Her biri birinin eli.','warm|Kızım bir kelime daha yazmış mektuba. “Gel” yazmış. Harfi ters.','calm|Bir er direği tutmak istedi. Verdim. İki dakika sonra kolu titredi, bırakmadı. Güzel bir çocuk.','sad|Bugün on birinci ipin rengi solmuş, onu fark ettim. Boyamadım. Solsun.'],
    edge:['worry|Hakkınız kalmamış. Direk en çok böyle günlerde kayar, el terler. Elinizi silin, öyle tutun.','calm|Sınırdasınız dediler. Ben yanınızdayım. Bugün yalnızca bugünü taşıyalım.'],
    near:['proud|{nextRank} yakın. Yeni direk yontuyorlar, biraz daha uzun. Koluma söyledim, hazırlansın.','calm|{nextRank} diyorlar. Son yokuşta kimse konuşmaz. Ben de susuyorum.'],
    record:['proud|{streak} gün, en uzunu. Bugünkü ipi kırmızı bağladım. Kırmızıyı saklıyordum.','warm|Hiç bu kadar uzun taşımamışsınız. {streak} gün. Kollarınız yoruldu mu? Benimki yorulunca haber vermez, titrer.'],
    back:['warm|Bir gün yere değdi, ertesi gün kalktı. Kumaş yıkanır. Leke dediğin, bırakırsan leke olur.','calm|Dün kalkmışsınız. Evvelki günü kimse hatırlamıyor, dünkünü hatırlıyorlar. Sordum.'],
    long:['calm|{since} gündür direğin yanından geçmediniz. Rüzgâr sizi sordu. Yani ben sordum.','{since} gün. Ben beklemeyi bilirim. Yine de iyi ki geldiniz.'],
    skip:['calm|“{skip}”, {skipOf} kerede {skipN} kere bırakılmış. Bir iş hep elden düşüyorsa tutuş yanlıştır. Başka yerinden tutun.','sad|“{skip}” yerde duruyor, üstünden atlıyorsunuz. Ya kaldırın ya gömün. Üstünden atlanan şey bir gün takılır ayağa.'],
    badday:['calm|Bugün {badDay}. Sizin rüzgârın ters estiği gün. Ters rüzgârda sancak kısa tutulur.','{badDay} günleri zorlanıyormuşsunuz. Yanınızdan ayrılmam bugün, uzaktan da olsa.'],
    monday:['calm|Pazartesi. Sancağı yeni açtım, kırışıkları duruyor. Öğlene düzelir. Biz de düzeliriz.','Hafta başı. Uzun yolun ilk adımında kimse gülmez, gerek de yok.'],
    sunday:['calm|Pazar. İpleri saydım. Son yedi günde {cleanDays} temiz gün. Hepsinin rengi başka.','warm|Pazar günleri kızıma yazıyorum. Bu hafta sizin haftanızı da yazdım, yüzde {rate} dedim. Yüzde bilmiyor, “çoğu” yazdım.'],
    study:['calm|Dün ders çalışmışsınız. Ben harfleri sancaktaki yazıdan öğrendim. O yüzden yalnız büyük harf biliyorum.'],
    gym:['calm|Dün antrenman yapmışsınız. Ağırlığı bırakmak kaldırmaktan zordur, yavaş bırakın.']
  },
  air:{
    winter:['calm|Kumaş donunca tahta gibi oluyor, ses çıkarıyor. Sanki konuşuyor.','Kar direğin tepesinde birikiyor. Silkelemiyorum. Güzel duruyor.'],
    spring:['warm|Bahar rüzgârı yumuşak. Kollarım dinleniyor, içim de.','calm|Direğin dibinde papatya açtı. Basmasınlar diye taş koydum etrafına.'],
    summer:['calm|Rüzgâr yok. Kumaş sarkıyor, kimse beğenmiyor. Rüzgârsız günü de taşımak lazım.','Güneş rengini aldı sancağın. Kırmızı biraz turuncu artık. Savaş bitince boyarız.'],
    autumn:['calm|Rüzgâr mevsimi. Bu aylarda işim ağır, uykum güzel.','sad|Roux sonbaharda gitmişti. Yapraklar gelince omzum biraz daha ağrıyor.'],
    dawn:['calm|Sancağı açıyordum. İlk rüzgâr hep sizin çadırın tarafından geliyor.','warm|Bu saatte ikimiz varız, bir de kuşlar. Konuşmasak da olur.'],
    night:['calm|Geceleri kumaşı katlayıp başımın altına koyarım. Üşümesin diye mi ben mi, bilmiyorum.','Yıldızlı gecede sancak karanlık durur, arkası dolu. Güzel oluyor.']
  },
  to:{
    honest:['calm|Ağır lafı düz söylediniz. Saygı duydum.','warm|Bunu herkes taşıyamaz. Siz bıraktınız ortaya, hafifledi.'],
    excuse:['calm|Duydum. Başımı salladım ama evet demek için değil.','sad|Rüzgârı suçlamak kolay. Ben de yapmıştım bir kere, direk elimden kayınca.'],
    firm:['calm|Tamam. Ben ayaktayım o zaman, siz yapana kadar.','warm|Sesiniz titremedi. İpi hazırlıyorum.'],
    lie:['calm|Sustum, çünkü ne desem ağır olacak.','sad|Doğru olmadığını ikimiz de biliyoruz. Ben bilmemiş gibi yaparım. Bir kere.'],
    joke:['warm|Güldüm galiba. Direk sallandı.','calm|Hoştu. Kızıma yazarım, o benden iyi güler.'],
    grim:['calm|Şakanın altı ağır. Hissettim taşırken.','sad|Roux da en kötü günde şaka yapardı. Son günü de yaptı.'],
    proud:['calm|Dik durun, güzel. Arkanıza da bakın arada, kimler taşıyor diye.','proud|Hakkınız var. Ben de sizinle dik durdum, fark ettiniz mi?'],
    humble:['calm|Güzel söylediniz. Kısa söylediniz bir de.','warm|Sancağı on iki kişi taşıdık, adı bir. Siz bunu biliyorsunuz.'],
    cut:['calm|Fazla yükü bırakın. Asıl taşıyacağınız şeye iki el lazım.','Yolda çantasını hafifleten kötü asker sayılmaz. Sancağı bırakan sayılır. Hangisi hangisi, siz bilirsiniz.'],
    kind:['calm|İyiyim. Kolum uyuşuk, aklım kızımda.','warm|Bugün iyiyim. Rüzgâr yardım ediyor.'],
    hard:['calm|Sancak açık, direk sağlam, on iki ip yerinde. Moral {morale}.','Muhafızlar uyanık. Moral {morale}. Yürüyüşe hazırız.']
  },
  hub:['calm|Acele etmeyin.','warm|Konuşun, dinlemek bana iyi geliyor.'],
  bye:['calm|Yolunuz açık olsun.','warm|Gidin, ben arkanızdan bakarım. İşim o.','calm|İyi günler. Rüzgâr dönmeden gidin.'],
  asks:[['Direkte kaç ipim var?',f => [f.streak > 1 ? 'proud|Üst üste {streak} ip. Aralarında boşluk yok.' : 'calm|Şu an bir yere bağlayacak ipim yok. Yarın bağlarız.','Bu hafta {cleanDays} temiz gün geçti. En uzun sıra {best}.',f.streak >= 7 ? 'warm|Uzaktan görenler ikinci bir bayrak sanıyor. Düzeltmiyorum.' : 'calm|İp bağlamak kolay, çözmemek zor. Bugünküne bakalım.']]],
  tip:['calm|Ağır bir şey taşıyacaksanız yanınıza birini alın. Konuşmasa da olur. İki kişinin ayak sesi yükü yarıya indiriyor.','Kolunuz yorulunca bırakmayın, el değiştirin. Çoğu insan el değiştirmeyi unutup bırakıyor.','calm|Bir şeyi neden taşıdığınızı bir kâğıda yazın, cebinize koyun. Ben kızımın resmini koydum. Yokuşta bakıyorum.','warm|Sabah ilk gördüğünüz şey güzel olsun. Ben sancağı görüyorum. Siz ne koyarsınız oraya, bilmem.'],
  tale:['Bir gece sisin içinde sancağı kaybettim sandım. Elimdeymiş. O kadar yorulmuşum ki elimi hissetmiyordum.|O günden beri arada bir elime bakıyorum, dolu mu diye.','calm|Bir köyde yaşlı bir kadın geldi, kumaşın ucunu öptü. Ne olduğunu sormadım. “Oğlumun gömleği bu renkti” dedi.|Yarım saat durduk öyle. Kol geç kaldı, kimse sebebini sormadı.','warm|Kızım doğduğunda sancağın altındaydım. Haber üç hafta sonra geldi.|Okurken rüzgâr birden kesildi. Tesadüf tabii. Yine de o günkü ipi hiç çözmedim.','Roux bana ilk gün “ağır mı” diye sordu. “Hayır” dedim. “Yalan söyleme, daha gidecek yolumuz var” dedi.|O yüzden soran olunca ağır diyorum.'],
  view:{
    morel:['calm|Çavuş sancağın önünden geçerken sesini kısar. Bağırırken bile kısar. Yıllardır böyle.'],
    luc:['warm|Luc çalınca kumaş onun ritmiyle dalgalanıyor sanki. Rüzgârdan tabii. Öyle demeyin çocuğa ama.'],
    dupin:['warm|Dupin’e borcum var. Söylediğimde kaçıyor. Kaçtığı yöne doğru teşekkür ediyorum.'],
    margot:['warm|Margot kızım için şeker biriktiriyor. Bildiğimi bilmiyor. Bir kavanoz oldu, tezgâhın altında.'],
    renaud:['calm|Doktor omzuma baktı, uzun uzun sustu. İyi hekim, nerede susacağını biliyor.'],
    petit:['calm|Petit ip paramı gizlice geri koyuyor cebime. Ben de gizlice onun mumunu değiştiriyorum. Böyle geçiniyoruz.'],
    valcourt:['Valcourt bana kitap verdi. Kapağı yanık. “Dikkatli ol” dedi. Sancak gibi taşıdım o kitabı.'],
    armand:['calm|Armand gürültülü gelir, gürültülü gider. Ama sancağın yanında atından iner. Görmüşsünüzdür.'],
    lambert:['Lambert direğin eğimini ölçtü. “Yarım derece sola” dedi. Düzelttim. Omzum rahatladı.'],
    sylvie:['calm|Sylvie bir gece yanıma oturdu, kızımın hangi köyde olduğunu söyledi, iyi olduklarını da. Sormamıştım. Ağladım.'],
    krause:['calm|Krause Bey sancağımızı selamlıyor. Düşman sancağı. “Taşıyana” diyor. Ben de onunkini görsem öyle yapardım.'],
    jacques:['calm|Jacques geceleri kırmızı ipe bakıyor. Kiminki olduğunu biliyor sanki. Sormuyorum. Bir gün söyler.']
  },
  gossip:['calm|Morel’in çizmesini bir gece ben boyadım. Sabah “kim yaptı” diye sordu. Kimse cevap vermedi, ben de vermedim.','Yeni erlerden biri sancağa bakıp ağladı. Yanında durdum. Sonra gitti, bir daha konuşmadık.','warm|Margot’nun kedisi yavrularını sancak kılıfının içine taşımış. Dört tane. Kılıf şu an dolu.','calm|Dupin yine bir şey yazıyor. Bu sefer kafiyesi var, kulak misafiri oldum.','Luc’ün sesi kalınlaştı. Marş söylerken yarısında değişiyor. Kimse gülmedi, zor tuttuk.'],
  chat:[
    {id:'yama',say:['Yeni yama lazım. Kumaş bulamadım, aynı renkten yok. Mavi bir gömleğim var.','sad|Karımın diktiği gömlek.'],pick:[
      ['kind','Bir parçasını kes, gerisi kalsın.',['warm|Kestim, cebinden. Şimdi sancakta küçük mavi bir yer var. Oraya bakıyorum yürürken.']],
      ['firm','Kesme. Benim ceketimden al.',['proud|Sizin… Olur. O zaman kırk ikinci yama sizin. Yazdım bir kenara.']],
      ['honest','Zor karar. Sen bilirsin.',['calm|Biliyorum. Bir gece daha düşüneceğim. Sorduğum için değil, söylediğim için rahatladım.']]]},
    {id:'cirak',say:['calm|Bana bir yardımcı seçmemi istediler. Bir şey olursa sancağı alacak biri.','Kolay soru değil. Birine “sen on üçüncüsün” diyeceğim.'],pick:[
      ['honest','Ona aynen böyle söyle. Bilsin.',['calm|Söyledim. Yüzü bembeyaz oldu. Sonra ip istedi. Rengini kendi seçti.']],
      ['firm','Kolu titreyip de bırakmayan o çocuk.',['proud|Ben de onu düşünmüştüm. İkimiz aynı kişiyi düşündüysek odur.']],
      ['kind','Dilerim hiç gerek olmaz.',['warm|Ben de. Ona da öyle dedim. “Dilerim işsiz kalırsın.” Güldü.']]]},
    {id:'cevap',say:['Kızıma cevap yazıyorum. “Ne zaman geleceksin” demiş. Üç gündür o satırdayım.'],pick:[
      ['honest','Bilmiyorum yaz. Çocuklar yalanı anlar.',['calm|“Bilmiyorum ama yoldayım” yazdım. Yol uzun olsa da yoldayım sonuçta. Doğru oldu.']],
      ['kind','Bir resim çiz, geldiğin günün resmi.',['warm|Çizdim. Bu sefer ayaklarımı da çizdim. Yere basıyorum.']],
      ['charm','Getir, birlikte yazalım.',{skill:'charm',hard:0,yes:['joy|“Papatyalar iki kere daha açınca” yazdık. Sayabileceği bir şey verdik ona. Ne iyi düşündünüz.'],no:['calm|Birlikte de bulamadık. Ama iki kişi arayınca satır o kadar boş durmadı.']}]]},
    {id:'ruzgar',if:f => f.phase !== 'night',say:['calm|Bugün rüzgâr sert. Kolum yorulunca gözümü bir noktaya dikerim, bir ağaca filan. Ağaç kıpırdamıyorsa ben de kıpırdamam.','Siz yorulunca neye bakıyorsunuz?'],pick:[
      ['honest','Saate bakıyorum.',['calm|Saat de yürüyor ama. Kıpırdamayan bir şey seçin.']],
      ['firm','Yaptıklarımın listesine.',['proud|İyi ağaç. Kökü var.']],
      ['kind','Seninle durana. Bak, tuttum direği.',['warm|…Ağırmış, değil mi? Biraz böyle duralım. Çok iyi geldi.']]]},
    {id:'roux',say:['calm|Roux’nun eşyalarını buldum sandığın dibinde. Bir pipo, bir de yarım mektup. “Kardeşim” diye başlıyor. Adı yok.','Kime vereceğimi bilmiyorum.'],pick:[
      ['mind','Yazıya bak. Yaşlı muhafızlardan birine sor.',{skill:'mind',hard:1,yes:['calm|Sordum. Eski bir muhafız kâğıdı görünce sustu. “Bırak bende kalsın” dedi. Neden bilmiyorum, bıraktım.'],no:['calm|Sordum, tanıyan çıkmadı. Belki doğru kişiye sormadım daha.']}],
      ['kind','Sen sakla. Doğru kişi gelir.',['calm|Saklarım. Alışığım, başkasının emanetini taşımaya.']],
      ['honest','Yarım mektup zor şey.',['sad|Zor. Bitirmek istiyor insan. Ama benim cümlem değil.']]]},
    {id:'selam',say:['Sabah sancak açılırken herkes selam veriyor. Yüzlerine bakıyorum. Bazısı kumaşa veriyor selamı, bazısı alışkanlığa.','calm|Siz neye veriyorsunuz?'],pick:[
      ['honest','Çoğu zaman alışkanlığa.',['calm|Kızmam. Alışkanlık da taşır insanı. Bir sabah fark edersiniz, kumaşa dönmüş.']],
      ['kind','Taşıyana.',['warm|…Bana mı? Yarın sabah gözlerimi nereye koyacağım şimdi ben.']],
      ['firm','Kendi sözüme.',['proud|İpi olan adamın cevabı bu.']]]}
  ],
  story:[
    {open:'İzin kâğıdın çıktı mı?',say:['warm|Çıktı. Gittim, döndüm. Beş gün.','Kapıda durdum, çalamadım. O açtı. Bana baktı, içeri bağırdı: “Anne, direksiz geldi!”','calm|Beş gün omzum hiç ağrımadı. Omzumda oturuyordu. Dört kiloydu direk, o on altı. Hiç ağır gelmedi.'],
      pick:[['kind','Dönmek zor olmuştur.',['sad|Kapıda ayakkabımı saklamış. Terlikle döndüm. Morel görmemiş gibi yaptı.']],['joke','Direk seni kıskanmıştır.',['joy|Eğik buldum onu! Morel yemin ediyor eğmediğine!']],['firm','Bir dahaki beş günü şimdiden yazıyorum.',['warm|Yazın. Papatyalar açınca. Ona öyle dedim.']]]},
    {open:'Mavi ipi bağlamışsın.',say:['calm|Kendi ipimi. Evet. Ölünce bağlanır sanırdım hep. Roux’ya ben bağlamıştım, ondan öncekine o.','warm|Dün gece düşündüm. Neden ölünce olsun? Ben buradayım. Taşıyorum. Bağladım.','Yanına bir tane daha bağladım. Turuncu. Dupin’in. Kendi bilmiyor. Omuz veren de taşımış sayılır.'],
      pick:[['kind','Güzel duruyor yan yana.',['warm|Kızım da öyle dedi. Mektupta resmini çizdim ona.']],['proud','Kural değişti o zaman.',['proud|Değişti. On ikinci sancaktar değiştirdi. Bir yere yazın bunu.']],['honest','Ben hayatta olmayı kutlamayı bilmiyorum pek.',['calm|Ben de bilmiyordum. İp bağlamak kadarmış.']]]}],
  quiz:[
    {id:'carry',say:['calm|Şu sıra en çok neyi taşıyorsunuz? Omzunuzda bir şey var, görüyorum.'],pick:[
      ['gelecek','honest','Gelecek kaygısı.',['calm|O hepimizin çantasında. Bugünkü payını çıkarın, gerisi çantada kalsın.']],
      ['insan','kind','Birinin derdini.',['warm|Güzel yük. Yalnız arada sorun, o da sizinkini alsın biraz.']],
      ['kendim','joke','Kendimi.',['warm|Güldüm. Ama doğru. En ağırı o, sapı da yok.']]]},
    {id:'color',say:['İpinizin rengi ne olsun isterdiniz? Sorması garip, biliyorum. Hazırda dursun diye.'],pick:[
      ['yesil','kind','Yeşil.',['calm|Çayır rengi. Bulurum. Solarken de güzel solar o.']],
      ['siyah','proud','Siyah. Belli olsun.',['proud|Uzaktan en çok siyah görünür. Tamam.']],
      ['yok','firm','Bağlatmaya niyetim yok.',['warm|En sevdiğim cevap. Yine de ayırırım, siz bilmeyin.']]]}],
  echo:{
    word:{var:'calm|“Her gün tutuyorum” demiştiniz, adını söylememiştiniz. Hâlâ sormuyorum. Duruyor mu yerinde?',yok:'calm|“Dürüst olayım, yok” demiştiniz. Küçük bir tane buldunuz mu? Bulmadıysanız bu akşam diş fırçası olsun.',vardi:'sad|“Vardı, bıraktım” demiştiniz. O günden beri düşünüyorum. İpi nerede bıraktınız, dönüp baktınız mı hiç?'},
    left:{duzen:'proud|“İşleyen bir düzen” kalsın demiştiniz ardımda. Dün siz yokken bir er sizin gibi listesini yazıyordu.',insan:'warm|“İyi hatırlayan insanlar” demiştiniz. Birkaçı şimdiden iyi konuşuyor. Beklemenize gerek kalmamış.',ad:'calm|“Adım” demiştiniz. Direğe kazımadım, izinsiz olmaz. Ama yerini biliyorum.'},
    carry:{gelecek:'calm|“Gelecek kaygısı” demiştiniz. Bugün çantanıza baktım, omzunuz bir parmak yukarıda. Biraz indirmişsiniz galiba.',insan:'warm|Birinin derdini taşıyorum demiştiniz. O nasıl şimdi? Siz nasılsınız, onu da sorayım.',kendim:'calm|“Kendimi” demiştiniz, gülmüştük. Bugün ağır mı, hafif mi?'},
    color:{yesil:'warm|Yeşil demiştiniz. Buldum. Kızım seçti pazardan, mektupla yolladı. Cebimde, bağlamak için değil, dursun diye.',siyah:'proud|Siyah demiştiniz ipiniz için. Bir düğüm denemesi yaptım, sağlam oldu, çözdüm.',yok:'warm|“Bağlatmaya niyetim yok” demiştiniz. O cümleyi yardımcıma öğrettim. Çok beğendi.'}
  },
  me:{low:['calm|Sizi tanımak için bir uzun yürüyüş lazım. Kısa yolda herkes iyi yürür.'],mid:['warm|Yanınızda dururken susabiliyorum. Her insanın yanında olmuyor bu.'],high:['proud|On üçüncü ipin yeri sizindi, kimseye söylemedim. Sonra vazgeçtim, siz lazımsınız.'],good:['calm|Bu hafta yüzde {rate}. Kumaş hiç kırışmadı.'],bad:['calm|Yüzde {rate}. Ağır haftaydı. Taşımaya devam ettiniz ama, elinizde duruyor hâlâ.']},
  trait:{honest:['Gözünüze bakınca arkasını görüyorum. Temiz.'],firm:['“Tutarım” dediğiniz şey tutuluyor. Direk gibi.'],kind:['Bana kızımı sormuştunuz. Kimse sormaz, sancağı sorarlar.'],witty:['Güldürdüğünüz gece kolum hiç ağrımadı. Denk geldi belki.']}
});

add('armand',{
  word:['joy|Tamamdır! Bıyığımın sağ ucu üstüne! Sol ucu kendime saklıyorum!','joy|Söz verdin, at bile duydu! Kulağını dikti, bak!'],
  what:['joy|Söz mü? Hah, sonunda heyecanlı bir şey! Neye?','sly|Söyle söyle. Atın üstünde mi veriyorsun, yerde mi? Yerdeki daha zor.'],
  did:['joy|Dün ne dediysen yapmışsın! Kılıcımı kaldırıyorum! Kaldırdım! Tavana değdi!','warm|Dünkü sözünü tuttun. Bella’ya anlattım, burnunu omzuma koydu.'],
  didnt:['sly|Dün “yaparım” dedin, atın gölgesi bile çıkmadı ahırdan. Bugün erken eyerle.','calm|Dünkü iş olmamış. Olur. Ben de bir kere hücum borusunu uykuda kaçırdım. Hücumu kazandık, bensiz. En acısı oydu.'],
  on:{
    up:['joy|{rank}! Bırak apoleti, göğsünü kabart! Daha! Düğme koptu! Harika!','joy|{rank} olmuşsun! {men} kişinin önünde atla geçeceksin! Düşersen de güzel düş!'],
    down:['calm|{rank}. Düştün. Üstünü silkele, eyere bak, kayış mı gevşek, sen mi. Genelde kayış.','sly|Bir rütbe indin. Ben bir kere yüzbaşıdan ere indim, bir gecede. Meyhane hikâyesi, sonra anlatırım. Üç ayda çıktım.'],
    away:['joy|{gone} gün! Neredeydin yahu! Bıyığım uzadı, kestim, bir daha uzadı!','calm|{gone} gün binmemişsin. İlk gün kasık ağrır, üçüncü gün unutursun. Bugün ilk gün, otur ve ağrı.'],
    sick:['calm|Ateşin mi var? Atlarda burnuna bakarız. Seninki… normal burun. Yat yine de.','joy|Hastasın, resmî! Bana da hastalık verin de yatayım! Şaka. Ben yatınca ahır yanıyor.'],
    rest:['joy|Bugün izinli! Çayıra uzan, bir ot al ağzına! Hayat bu!|Ama kreatinini al, dişini fırçala. Ot diş fırçası sayılmıyor, sordum.','calm|Dinlenme günü çalışan adamın dizi otuzunda gider. Benimki yirmi sekizde gitti.'],
    both:['stern|Kreatin yok, diş yok. İki nal birden düşmüş! Atla yola çıkarken nala bakılır yahu!','sly|İkisini de atlamışsın. Dün atın üstünde ters mi oturuyordun?'],
    creatine:['sly|Kreatini unutmuşsun. O kadar ağırlık kaldır, sonra tozunu masada bırak. Kılıcı alıp kınını giymek gibi!','stern|Dün kreatin yok! Bir kaşık! Ben atın ağzına avuçla ilaç sokuyorum, sen kaşığı ağzına götürememişsin!'],
    teeth:['joy|Dün diş yok ha! Atım seni öpmek istemedi, sebebi buymuş!','calm|Dişini atlamışsın. Süvaride güzel gülüş yarı zaferdir. Öbür yarısı bıyık.'],
    english:['sly|Dün İngilizceyi atlamışsın! Düelloya çağırırken ne yapacaksın, el kol mu sallayacaksın?','joy|Dünkü dersi yapmamışsın yahu! Ben bir İngiliz hanıma iltifat edeyim derken atını övmüşüm! Öğren de başına gelmesin!','stern|Dün ders yok! Atım bile üç dilde “dur” biliyor. Hiçbirinde durmuyor ama biliyor!'],
    trial:['joy|Yedi günlük parkur! {clean7} engel temiz! Kalanı da böyle atla, çayırda görüşürüz!','calm|{spare} hata payın var. Hendeğin kenarında durup “bir daha düşerim” diye düşünen düşer. Suya bakma, karşıya bak.'],
    streak:['joy|{streak} gün üst üste! Atım yoruldu seni kovalamaktan!','joy|{streak}! Sayıyı bağır, bütün alay duysun! Ben bağırdım zaten!','warm|{streak} gün. Bak ciddi söylüyorum, şaka yok: Bella bile bu kadar düzenli değildi.'],
    bad:['joy|Dün çamura yatmışsın! Kalk, yıkan! Çamur süvarinin parfümüdür ama fazlası kaçar!','calm|Dün olmamış. Ben kötü günün akşamında atı erken yatırırım, kendimi de. Sabaha ikimiz de unutmuş oluruz.'],
    good:['joy|Dün {ydone} iş, hepsi tamam! Bir kadeh kaldırdım! Sirkeydi, karanlıkta anlamadım!','warm|Dün güzel sürdün. Hız değil, tutuş güzeldi. Bakınca belli oluyor.'],
    done:['joy|Hepsi bitti ha! Hadi, bilek güreşi! Sol kolla! Sağım dünden yenik!','joy|Bugün temiz! Şimdi ne yapıyoruz biliyor musun? Hiçbir şey! Yan yana! Çok hızlı hiçbir şey!'],
    night:['joy|Kalk kalk! {open} kalmış! İki dakikada bitirirsin, ben sayarım! Bir! İki! Say artık sen!','sly|{open}, öyle mi. Yorgun at bile ahırı görünce hızlanır. Yatak orada, görüyorsun. Hızlan.'],
    kept:['joy|“{promise}” yapıldı! Bunu duyan üç teğmen utandı! Ben de biraz!','warm|“{promise}”. Tamam. Sözünün üstünde oturuyorsun, güzel oturuyorsun.'],
    broken:['sly|“{promise}”, değil mi? At seni atmış. Kimse görmedi. Ben gördüm, ben sayılmam.','calm|“{promise}” kalmış. Hadi, eyer hâlâ sıcak. Soğutma.'],
    gym:['joy|Antrenman var dün! Kolunu kaldır bakayım! Kaldıramıyor musun? HARİKA!','sly|Dün çalışmışsın, merdivene bakışından belli. O merdiveni ters in, sır bu.'],
    nogym:['joy|Dün demire dokunmamışsın! Demir de seni özledi, ağlıyordu, duydum!','calm|Antrenman kaçmış. Yarım antrenman say bugün: üç hareket, iki tur, eve. Hiç yapmayanı geçersin.'],
    small:['joy|Bıyık balmumum bitti. Margot’nun mumunu kullandım. Tütüyorum galiba.','sly|Valcourt’a ata nasıl binilir gösterdim. Teorisi mükemmel. Yerden anlattı.','warm|Bella bu sabah otunu bana uzattı. Yemedim. Yedim. Kimseye söyleme.','joy|Genç süvarilerle koştum. Üçüncü oldum. Üç kişiydik. Ama en yakışıklı üçüncü!','calm|Bir atın gözüne bakınca ne düşündüğünü anlarım. İnsanınkine bakınca acıktığını sanıyorum.','joy|Kılıcımı bileyledim, elmamı soydum, parmağımı kestim. Sırayla!'],
    edge:['stern|Bak, şaka yok bir dakika. Hakkın bitmiş. Bugün hendek yok, gösteri yok. Yolun ortasından, tırıs, sağ salim ahıra.','joy|Kenardasın! En sevdiğim yer! Ama sen sevme, bugün düz git!'],
    near:['joy|{nextRank} geliyor! Kokusunu alıyorum! Atım da alıyor, hapşırdı!','calm|{nextRank} yakın. Bitiş çizgisini görünce mahmuzlayanın atı tökezler. Aynı hız. Aynı hız yahu, bana da söylüyorum.'],
    record:['joy|{streak} gün! Rekor! Kendi rekorun! Eskisini çiğnedin geçtin, nal izin üstünde!','joy|En uzun serin, {streak}! Bu gece Bella’nın yelesini ördüm senin şerefine! Yamuk oldu!'],
    back:['joy|Evvelki gün yerdeydin, dün eyerde! Benim on dört düşüşün en güzeli de böyle bitmişti!','warm|Hemen kalkmışsın. Düşmek kolay, onu herkes yapar. Kalkıp aynı ata binmeyi bilen az.'],
    long:['joy|{since} gündür ahıra uğramadın! Bella sordu! Ben ne diyeceğimi şaşırdım, “meşgul” dedim!','sly|{since} gün. Kırıldım. Kırıldım, bak. Tamam geçti.'],
    skip:['sly|“{skip}” demişler, {skipOf} kerede {skipN} kere kaçmışsın. At da bir köprüden geçmez bazen. Bağırma, önüne bir elma koy.','calm|“{skip}” diye bir hendeğin var, hep yanından dolanıyorsun. Bugün atlama, içine in, yürüyerek çık. O da sayılır.'],
    badday:['joy|Bugün {badDay}! Senin lanetli gün! İyi! Lanetli günlerde ben iki kat bağırırım, işe yarıyor!','calm|{badDay} seni atıyormuş hep, yüzde {badDayRate}. Atın huyunu bilince düşmezsin. Biliyorsun artık.'],
    monday:['joy|Pazartesi! Herkes sürünüyor! Biz dörtnala! Tamam, tırıs. Tamam, atın yanında yürüyoruz.','sly|Hafta başı. Haftanın ilk antrenmanını bugün yapan, cumartesi yüzü olan adamdır.'],
    sunday:['joy|Pazar! Yüzde {rate} ile kapatıyoruz! Bella’yla çayıra gidiyorum, gelsene!','calm|Pazar günü eyeri sabunlarım. Hem temizlenir hem düşünürüm. Geçen hafta neyi iyi yaptın, onu düşün, kötüsünü zaten düşünüyorsun.'],
    vow:['joy|“{vow}” Bu senin yeminin! Bizimkinde at vardı, seninkinde yok, tek eksiği o!']
  },
  air:{
    winter:['joy|Bıyığım dondu! Kırılırsa ağlarım, onu da donmuş ağlarım!','calm|Kışın atı yavaş ısıtırsın. Kendini de. Soğuk kasla ağır kaldıran, baharı topallayarak görür.'],
    spring:['joy|Bahar! Atlar delirdi! Ben zaten!','sly|Çiçek topladım. Kime diye sorma. Bella yedi.'],
    summer:['joy|Sıcak! Nehre atla girdik! At çıktı, ben de çıktım, şapkam denize gidiyor!','calm|Yazın atı sabah çalıştırırım, öğlen gölgede. Sen de öyle yap, öğle güneşinde kahraman olunmaz.'],
    autumn:['calm|Yapraklar üstünde nal sesi olmuyor. Sinsi mevsim. Süvariye yakışmaz.','joy|Elma zamanı! Atlar mutlu, ben mutlu, Petit mutsuz!'],
    dawn:['joy|Günaydın! Bu saatte ayaktaysan ya süvarisin ya fırıncı! Hangisi?','calm|Sabah ahır sıcak olur, buhar çıkar atlardan. En sevdiğim yer dünyada. Bunu ciddi söyledim, garip oldu.'],
    night:['sly|Gece atların yanında uyuyorum. Horluyorum diye ikisi yer değiştirdi.','calm|Yıldızlara bakıyorum. Bir tanesi ata benziyor. Hepsi ata benziyor, neyse.']
  },
  to:{
    honest:['joy|Aferin! Gözümün içine baka baka! Düello bile böyle temiz olmaz!','calm|Güzel söyledin. Kıvırmadan. Bana da bulaşsa keşke.'],
    excuse:['sly|Bu bahane topal. Bak, sol arka ayağı.','joy|Güzel hikâye! Sonu yok! Sonunda işi yapıyorsun, değil mi?'],
    firm:['joy|Bak tüylerim! Bak! Kolumdaki kıllar ayağa kalktı!','joy|O zaman ne duruyoruz! Sen işe, ben seyre!'],
    lie:['sly|Hop! Bu lafın altında nal yok, kayıyor.','calm|Bana yalan söyleme, ben bile bilirim yalanı. On dört düşüşün üçü yalandı.'],
    joke:['joy|HAHA! Dur, dur, bir daha söyle, atıma anlatacağım!','joy|Güldüm, eyerden kaydım! On beşinci sayılmaz!'],
    grim:['joy|Karanlık ama güzel! Cenazemde bunu anlat!','calm|Hah. …Sen iyi misin?'],
    proud:['joy|Söyle söyle! Daha yüksek! Arka sıra duymadı!','sly|Övünmenin kuralı var: önce yap, sonra iki kere anlat. Sen birinci tekrardasın.'],
    humble:['joy|Yok öyle! Ayağa kalk, eğil, alkış al! Bedava alkış bu!','warm|Sessiz söyledin, ben içimden bağırdım senin yerine.'],
    cut:['joy|At gitsin! Hafif süvari niye hafif? Çünkü attı!','calm|Doğru. Heybede ne varsa atın sırtında. Boşalt.'],
    kind:['joy|İyiyim! Bir yerim ağrımıyor! Bekle… hayır, ağrıyormuş! İyiyim!','warm|Sen sorunca bir durdum. İyiyim sanırım. Bella iyi olunca iyiyim ben.'],
    hard:['joy|Süvari ayakta, atlar tok, moral {morale}! Bir de fıkra var, onu rapora yazmadım!','calm|Dört nal eksik, iki süvari âşık, moral {morale}. Âşıklar daha tehlikeli.']
  },
  hub:['joy|Hadi, konuş! Susunca kaşınıyorum!','sly|Sana bir sır versem mi, sen sorunca verir miyim, bilmem, sor.'],
  bye:['joy|Yürü! Kuyruğu dik tut! Kuyruğun yoksa omuzları!','joy|Git git! Ben buradayım! Yani on dakika buradayım!','warm|Güle güle. Eyerin sağlam olsun.'],
  asks:[['Bacak günü şart mı?',f => ['joy|ŞART MI? Atın dört bacağı var, dördünü de çalıştırıyor! Senin iki tane, birini mi atlıyorsun?',f.gymWeek ? 'calm|Bu hafta {gymWeek} antrenman yapmışsın. Birinde squat vardır umarım. Yoksa ben görmemiş olayım.' : 'sly|Bu hafta zaten antrenman yok ki bacağı olsun! Oradan başla! Hatta tam oradan!','calm|Ciddi olayım: topuk yerde, sırt düz, acele yok. Ağırlık yalan söylemez ama ego söyler.']]],
  tip:['calm|Canın istemiyorsa beş dakikalığına başla. Beş dakika sonra bırakma hakkın var. Ben daha hiç bırakmadım, hak duruyor.','joy|Çalışırken müzik! Trampet yoksa kendin söyle! Kötü söyle, daha çok güç veriyor!','calm|Her antrenmanda bir şeyi bir önceki seferden azıcık fazla yap. Bir tekrar. Yarım kilo. Atı da böyle büyüttüm.','sly|Kıyafetini akşamdan hazırla. Sabahki sen aptaldır, işini kolaylaştır onun.','warm|Yanına bir arkadaş al. Yalnız koşan at yavaşlar, yanında biri olunca ikisi de hızlanır. Sebebini kimse bilmez, at bilir.'],
  tale:['joy|Bir gece yanlış çadıra girdim, çizmemi çıkardım, yattım. Sabah uyandım, düşman çadırı.|“Kahve?” dediler. İçtim. Teşekkür ettim, çıktım. Kimse bir şey demedi. Üniformam ters giyilmişti!','joy|Bir düelloya geç kaldım. Rakibim de geç kalmış. İkimiz de “bekledim gelmedin” diye bağırdık.|Hâlâ mektuplaşıyoruz. İkizleri oldu.','calm|Bir hücumda en önde bendim. Arkama baktım, kimse yok. Boru çalmamış. Tek başıma hücum etmişim.|Düşman o kadar şaşırdı ki ateş etmedi. Selam verdim, döndüm. Madalya verdiler. Hâlâ utanıyorum.','sly|Bıyığımı bir kere kestim. Aşk için. Kız beni tanımadı, başkasıyla konuşuyor sandı, bana beni kötüledi.|Yarım saat dinledim. Haklıydı çoğunda.','joy|Bella beni bir generalin önünde nehre attı. General güldü. Beş dakika sonra onun atı onu attı.|Atlar anlaşmıştı. Eminim.'],
  view:{
    morel:['joy|Morel mi! Bir kere bana “aferin” dedi! Tarihi kolumda dövme! Şaka! Az kalsın yaptırıyordum!'],
    luc:['joy|Luc’ü ata bindirdim! Trampetle! At o ritimle yürüdü, bando gibi! Çavuş görmedi!'],
    dupin:['sly|Dupin atın üstünde uyuyabiliyor. Bunu süvaride ben bile yapamam. Kıskançlıktan çatlıyorum.'],
    margot:['warm|Margot atlara gizlice havuç veriyor, bana da. Hangisi hangimize belli değil, ikisi de tatlı.'],
    renaud:['joy|Doktor kaç kemiğimi yapıştırdı, saymayı bıraktı! Ben ona “heykeltıraş” diyorum!'],
    petit:['sly|Petit atıma “dört ayaklı gider” diyor. At onu görünce şapkasını yiyor. Bu ikinci şapka.'],
    valcourt:['joy|Valcourt’la günde iki kere kavga ederim! O gün etmezsem uyuyamıyorum! Seviyorum galiba züppeyi!'],
    etienne:['calm|Étienne’in yanında bağıramıyorum. Denedim. Sesim çıkmıyor. Sancak mı, o mu, bilmem.'],
    lambert:['sly|Lambert atımın adım boyunu ölçtü. “Standart” dedi. At iki gün yemek yemedi.'],
    sylvie:['joy|Sylvie’ye çiçek götürdüm. Bana dün akşam nerede olduğumu anlattı. Çiçeği geri aldım!'],
    krause:['joy|Krause iyi binici! Ona Bella’yı gösterdim, şapkasını çıkardı. Hanımefendiye çıkarır gibi! Düşman ama adam!'],
    jacques:['warm|Jacques bana “oğlum” dedi geçen gün. Otuz sekiz yaşındayım. Bütün gün yürüyüşüm değişti.']
  },
  gossip:['joy|Valcourt ata gizli gizli havuç veriyormuş! Geceleri! “Beygir” dediği ata!','sly|Biri Lambert’in cetvelini yarım parmak kısaltmış. Bütün gün her şeyi ölçüp durdu. Ben değilim. Bendim.','joy|Margot bana iki kepçe koydu! Dupin’e bir! Bunu çerçeveletiyorum!','calm|Doktorun lambası sabaha kadar yandı yine. Kapısına bir elma bıraktım. At için sanmış, ata vermiş.','sly|Petit âşık! Kime olduğunu söylemem! Kepçesi var! Söyledim!'],
  chat:[
    {id:'bilek',say:['joy|Bilek güreşi! Şimdi! Masaya kolunu koy! Kaybeden ahırı temizler!'],pick:[
      ['power','Hazırım. Üç deyince.',{skill:'power',hard:1,yes:['joy|HAYIR! Yendin beni! Yendi beni! Herkes görsün! Kimse görmesin!'],no:['joy|HAH! Kolun masada, süpürge köşede! Yarın rövanş! Hep rövanş!']}],
      ['focus','Seni önce yorarım, sonra bastırırım.',{skill:'focus',hard:1,yes:['joy|İki dakika tuttun, sonra yavaş yavaş… Bu bilek değil, kuşatma bu! Öğret bana!'],no:['sly|Güzel plandı. Kolun planı bilmiyordu.']}],
      ['joke','Ahırı zaten sen temizliyorsun.',['joy|…Doğru! Kaybedecek bir şeyim yokmuş! Daha da iyi!']]]},
    {id:'tay',say:['warm|Bir tay doğdu bu sabah. Bella’nın torunu. Dört dakikada ayağa kalktı, iki kere düştü, üçüncüde durdu.','joy|İsim lazım! Sen koy!'],pick:[
      ['proud','Zafer.',['joy|Zafer! Beylik ama sesi güzel! Bağırınca güzel! ZAFER! Bak, kulağını dikti!']],
      ['joke','Petit.',['joy|HAHA! Küçük demek! Uyar da! Petit duyunca yem parasını düşürür mü acaba!']],
      ['kind','Üçüncü. Üçüncüde durmuş ya.',['warm|Üçüncü. …Bunu beğendim. Herkes sorar “ilk ikisi nerede” diye. Anlatırım o zaman.']]]},
    {id:'korktum',say:['calm|Sana bir şey diyeceğim, gülme. Bugün hendeğin önünde durdum. At durmadı, ben durdurdum.','On beşinci düşüş aklıma geldi. Daha olmamış düşüş. Ondan korktum.'],pick:[
      ['honest','Olmamış şeylerden ben de korkuyorum.',['warm|Sen de mi? Tamam. O zaman bu şey deli işi değil. Yaş işi belki.']],
      ['firm','Yarın birlikte gidelim, küçük bir hendekten.',['joy|Küçüğünden! Çocukların atladığından! Atladık işte! Bağırdım yine, küçük hendeğe bağırdım!']],
      ['kind','Kırk yıl atladın, durmak da hakkın.',['calm|Durmak da hak ha. Bunu bana kimse demedi. Herkes “hadi Armand” der.']]]},
    {id:'program',say:['joy|Haftanı nasıl kuruyorsun? Ben söyleyeyim: bir gün it, bir gün çek, bir gün bacak! Atta: bir gün koş, bir gün yürü, bir gün ye!'],pick:[
      ['firm','Aynısı. Aksatmamaya çalışıyorum.',['joy|O zaman tamam! Aksatırsan sırayı bozma, kaldığın yerden devam. Kaçan günü kovalama!']],
      ['honest','Program var, ben yokum.',['sly|Hah! O zaman programı küçült, sen görün. İki gün. İki güne herkes gelir.']],
      ['joke','Bir gün ye, bir gün ye, bir gün ye.',['joy|Atın programı bu! Göbeği de var! Yakışıyor ama!']]]},
    {id:'ayna',say:['sly|Bıyığımda beyaz tel buldum. Bir tane. Kopardım. Sabah iki tane olmuş.'],pick:[
      ['kind','Yakışır. Ağırlık katar.',['warm|Ağırlık mı? …Generaller gibi. Tamam, kalsınlar. İkisi de.']],
      ['joke','İkisine de rütbe ver.',['joy|Onbaşı Sağ! Onbaşı Sol! Terfi bekliyorlar!']],
      ['honest','Yaşlanıyorsun Armand.',['calm|Atın üstünde yaşlanmıyor insan. İnince hatırlıyor. Ben de az iniyorum.']]]},
    {id:'geceates',if:f => f.phase === 'night',say:['calm|Gece bağırmam bak. Atlar uyuyor.','Bir şey soracağım. Sen gündüz herkese güçlü görünüyorsun. Geceleri ne yapıyorsun o gücü?'],pick:[
      ['honest','Çıkarıp koyuyorum bir kenara.',['warm|Ben de. Çizmelerin yanına. Sabah ikisini birden giyiyorum.']],
      ['proud','Benimle uyuyor.',['joy|Şşş! Güldürme! Atlar!']],
      ['kind','Sen ne yapıyorsun?',['calm|Bella’ya anlatıyorum. Dinliyor. Dün yarısında uyudu, ona da kızamadım.']]]}
  ],
  story:[
    {open:'Çayırı buldun mu Bella için?',say:['calm|Buldum. Dere kenarı. Küçük bir ahır, yarısı çökük. Sahibi yaşlı bir kadın, at sever.','Bella’yı götürdüm, yuları çıkardım. Koşar sandım. Koşmadı. Döndü, yanıma geldi, durdu.','sad|“Git” dedim. İlk defa bir emrimi dinlemedi. Dün bir daha götürdüm. Bu sefer otladı. Ben de oturdum, ağladım, bağırarak ağladım, dere vardı kimse duymadı.'],
      pick:[['kind','Alışıyor. Sen de alışıyorsun.',['warm|Yavaş yavaş. Haftada iki gün o çayırda. Üçe çıkaracağız. Atla beraber emekli oluyorum haberim yok.']],['firm','Ahırı birlikte onaralım.',['joy|Gel! Çekiç getir! Ben bağırırım, sen çakarsın! Süvari usulü!']],['joke','Dere de mi ağladı?',['joy|HAH! Taştı ertesi gün! Yemin ederim taştı!']]]},
    {open:'Neden hiç on beşinci düşüşü anlatmıyorsun?',say:['calm|Olmadı ki on beşinci. …Tamam. Oldu.','Attan değil. Bir sabah kalkamadım. Hiçbir yerim kırık değildi. Üç hafta kalkamadım. Doktor kemiklere baktı, bir şey bulamadı.','Kimseye söylemedim, “grip” dedim. Sonra bir sabah Morel geldi, çizmelerimi yanıma koydu, gitti. Tek kelime etmedi.','calm|Bir tanesini giydim o gün. Bir tanesini. Ertesi gün ikisini.'],
      pick:[['honest','Ben de öyle sabahlar biliyorum.',['warm|O zaman kuralı da bil: bir çizme. İkisini birden giymeye kalkma o sabah. Uzun sürerse de tek başına taşıma, söyle birine.']],['kind','Söylediğin için sağ ol.',['warm|İlk sana söyledim. Bella hariç. O zaten oradaydı.']],['firm','On beş oldu o zaman. En ağırı.',['calm|En ağırı. Ve on beşinde de kalktım. Bunu da artık sayıya katıyorum.']]]}],
  quiz:[
    {id:'speed',say:['joy|Çabuk söyle! Hızlı mı, uzun mu?'],pick:[
      ['hizli','proud','Hızlı.',['joy|Süvari! Doğuştan! Al sana mahmuz!']],
      ['uzun','firm','Uzun.',['calm|Piyade cevabı. Bella da uzunu severdi aslında. Tutar beni bu cevap.']],
      ['duz','joke','Düz olsun yeter.',['joy|Hendeksiz ha! Bu yaşta ben de öyle diyorum, içimden!']]]},
    {id:'fear',say:['sly|Seni en çok ne korkutur? Bana söyle, at duymaz.'],pick:[
      ['bosa','honest','Boşa geçmek.',['calm|Hayatın mı? O korkuyu iyi kullan, mahmuzdur. Fazla vurursan at ölür ama.']],
      ['yalniz','honest','Yalnız kalmak.',['warm|Ahır açık. Her zaman. Koku var ama yalnızlık yok.']],
      ['orumcek','joke','Örümcek.',['joy|BENİM DE! Kimseye söylemedim! Kılıçla kovaladım bir tanesini, çadır yırtıldı!']]]}],
  echo:{
    train:{agir:'joy|“Ağırlığın artması” demiştin ya antrenmanda en sevdiğin! Arttı mı bu hafta? Yarım kilo da sayılır!',bitis:'joy|“Bitmesini seviyorum” demiştin! Ben de o lafı ahıra yazdım! Atlar katılıyor!',ayna:'sly|“Aynayı” demiştin. Bu sabah aynaya baktım, seni düşündüm. Kendime baktım yine ama seni düşündüm.'},
    risk:{atla:'joy|“Atlarım” demiştin hendeğe! Bugün listende bir hendek var mı? Atla da görelim!',don:'calm|“Dar geçitte beklerim” demiştin. Denedim o usulü. İşe yaradı. Hiç eğlenceli değildi. İşe yaradı.',in:'warm|“İner, atı yürütürüm” demiştin. Bella’yla öyle geçtik dün hendeği. Yan yana. Sana selamı var.'},
    speed:{hizli:'joy|“Hızlı” demiştin! Bugünkü işlere kronometre tuttum! Yok, tutmadım, bağırdım sadece!',uzun:'calm|“Uzun” demiştin. O cevap aklımda kaldı. Dün ilk defa atı terletmeden döndüm, uzun yoldan.',duz:'joy|“Düz olsun” demiştin! Dün düz bir yol buldum, sana ayırdım, sonunda uçurum var ama düz!'},
    fear:{bosa:'calm|“Boşa geçmek” demiştin korktuğun şeye. Bugün kaç iş yaptın? Bir tane bile yaptıysan boşa geçmedi, git yat rahat.',yalniz:'warm|“Yalnız kalmak” demiştin. Bu hafta birini aradın mı? Aramadıysan ara. Ben ata sarıldım, o da olur.',orumcek:'joy|Örümcek! Ahırda bir tane var! Dün adını Valcourt koydum! Artık korkmuyorum, sinir oluyorum!'}
  },
  me:{low:['sly|Sana daha at yakıştıramadım. Tanıyınca bulurum.'],mid:['joy|Seninle devriyeye çıkarım! Muhabbetin yolu kısaltıyor!'],high:['joy|Bella’yı sana emanet ederim! Bunu anneme bile demedim! Annem attan düşmüştü ama!'],good:['joy|Yüzde {rate}! Bu hafta gösteri var! Bedava! Ben satıyordum biletini!'],bad:['calm|Yüzde {rate}. Topallamışız. Nala bakalım, taş kaçmış olabilir.']},
  trait:{honest:['Kötüyü de iyi gibi rahat söylüyorsun. Ben iyiyi bile bağırıyorum.'],firm:['Laf bitmeden yola çıkıyorsun! Bir gün pantolonsuz çıkacaksın!'],kind:['Bella ilk gün elini yaladı senin. Beni üç ay ısırdı.'],witty:['Şakan ata bile işledi. Kişneyerek güldü. Kişnedi en azından.']}
});

add('lambert',{
  word:['calm|Kayıt açıldı. Tolerans payı bırakmadım.','calm|Kabul. Sonuç yarın, aynı ölçekle.'],
  what:['Birim, miktar, süre. Neyi hedefliyorsunuz?','calm|Hedefi gösterin. Tek hedef.'],
  did:['calm|Dünkü taahhüt: isabet. Sapma: sıfır.','warm|Dün söylediğiniz nokta ile vurduğunuz nokta aynı. Defterde bu iki sütun nadiren öpüşür.'],
  didnt:['calm|Dünkü taahhüt boşa gitti. Neyi değiştiriyorsunuz bugün? Aynı açı aynı ıska demektir.','stern|Dün “bitiririm” dendi, bitmedi. Bir ıska. Not aldım, yorum yok.'],
  on:{
    up:['calm|{rank}. Yükseklik arttı, görüş mesafesi arttı, rüzgâr da arttı. Üçünü de hesaba katın.','warm|{rank}. Yükselişinizi çizdim. Eğri düzgün. Düzgün eğri görünce iştahım açılıyor.'],
    down:['calm|{rank}. Düşüş bir basamak. Ölçülebilir, dolayısıyla düzeltilebilir.','calm|Rütbe indi. Nedenini üç satırda yazın: ne zaman, hangi iş, kaç kere. Dördüncü satıra duygu yazabilirsiniz, bakmam.'],
    away:['calm|{gone} gün boşluk. Grafikte çizgiyi kesik çizdim. Kesik çizgi de çizgidir, devam edecekse.','stern|{gone} gün kayıt yok. Topu {gone} gün bıraksanız pas tutar. Bugün silin, yarın ateş ederiz.'],
    sick:['calm|Hastalık. Ölçüm askıda. İyileşme süresi değişken, zorlayınca uzuyor, bunu da ölçtüm.','calm|Yatın. Bugünkü hedef: sıfır iş, üç litre su. Bu hedefi de tutturun.'],
    rest:['calm|Bugün atış yok. Kreatin ile diş istisna, ikisi toplam üç dakika. Hesapladım, iki dakika elli.','Dinlenme, programın bir parçasıdır. Boşluk değil, sütundur. Sütunu ben çizdim.'],
    both:['stern|İki hedef, toplam üç dakika, maliyeti iki rütbe. Dakika başına maliyeti hesapladım, defteri kapattım.','calm|Kreatin ve diş, ikisi de boş. Aynı gün, ortak sebep ararım. Dün normalden farklı ne yaptınız?'],
    creatine:['calm|Kreatin dün kaydedilmemiş. Yeri mi değişti? Göz önünde olmayan alet kullanılmaz, bataryada kanundur.','stern|Bir ölçü toz. Ölçüsü bile üstünde yazıyor. Benim hayalimdeki iş bu.'],
    teeth:['calm|Diş: sıfır. Yatmadan önceki son hedef genelde ıska olur, çünkü nişancı yorgundur. Hedefi öne alın.','stern|Dün akşam diş kaydı yok. Süre yüz yirmi saniye. Fitilden kısa.'],
    english:['stern|Dün İngilizce sıfır. Bir kalıp, bir dakika. Namluyu soğutmaktan kısa.','calm|Dünkü ders boş. Günde bir atış, yılda üç yüz altmış beş atış eder. Dün top susmuş.','stern|Ders kaydı yok. Saatini sabitleyin. Saati belli olan atış unutulmaz.'],
    trial:['calm|Savunma ölçümü: {clean7} temiz, hedef {need}. Kalan ıska payı {spare}.','calm|{need} temiz gün. Hesap basit, uygulaması tekrar. Bugünün sonucu hariç hiçbir şey sizin elinizde değil.'],
    streak:['warm|{streak} ardışık. Bataryamın rekoru dokuzdu. Kaçıncı günde geçtiniz, bakmadım. Baktım.','calm|{streak} gün. Dağılım o kadar dar ki kumpas giremiyor.'],
    bad:['calm|Dün yüksek sapma: {ydone} isabet, {yplan} atış. Uyku, açlık, dikkat. Üç değişkenden hangisi?','Dünkü değeri aykırı değer sayıyorum. Bir tane daha gelirse saymam.'],
    good:['calm|Dün hedef, sonuç, ikisi eşit. İki çizgi üst üste gelince tek çizgi görünür, çok sade.','warm|Dün sapma yok. Kahvemi ılık içtim, umursamadım. Benim için bu coşkudur.'],
    done:['calm|Atışlar bitti. Bugün başka hedef eklemeyin. Fazla mesai isabeti düşürüyor, elimde veri var.','warm|Gün tamam. Kalan süreyi ölçmeyeceğim. Size bırakıyorum.'],
    night:['calm|{open} açık. Tahmini süre: sandığınızın yarısı. Her zaman yarısı çıkar.','stern|{open}. Günün son ölçümünü boş kapatmak istemiyorum. Siz de istemezsiniz.'],
    kept:['calm|“{promise}”. Söz ile sonuç arası mesafe sıfır. Üstüne pergel koydum.','warm|“{promise}”, isabet. Bu sütunu yalnız sizin için açtım, dolmaya başladı.'],
    broken:['calm|“{promise}”. Kısa düştü. Kaç kısa? Yarısını yaptıysanız yarım yazarım. Dürüst yarım, sahte tamdan iyidir.','stern|“{promise}” boş. İki kere aynı yere ıska atarsam ben topu değil, kendimi kontrol ederim.'],
    gym:['calm|Dün antrenman kaydı var. Kilo ve tekrarı yazdınız mı? Yazılmayan set hafızada iki tekrar büyüyor.'],
    study:['calm|Dün çalışma kaydı var. Süreyi değil, bitirdiğiniz sayfayı ölçün. Süre kendini kandırmaya elverişli bir birim.'],
    small:['calm|Bugün Armand’ın sesini ölçtüm. Üç yüz adımdan duyuluyor. Topu iki bin adımdan.','Hava basıncı düştü. Yarın yağmur. Armand’ın dizi de aynı tahmini yaptı, yöntemini sordum, “ağrı” dedi.','calm|Margot’nun kepçesi her seferinde aynı miktar alıyor. İki yüz on. Ona söyledim, “biliyorum” dedi. Saygı duydum.','Pergelimin ucu köreldi. Bütün sabah biledim. Çok güzel bir sabahtı.','warm|Bir serçe namluya yuva yapmış. O top bu ay atış yapamaz. Rapora “teknik arıza” yazdım.','calm|Dupin nöbetini ölçmüş, kaç dakika uyanık kaldığını. Kendi isteğiyle. İki kere okudum raporu.'],
    edge:['stern|{slips} eksik, sınır {limit}. Emniyet payı bitti. Bugün hedef tam isabet değil, sıfır ıska. Fark var.','calm|Payınız kalmadı. Bugün denenmemiş hiçbir şey denemeyin. Bilinen atışlar, bilinen saat.'],
    near:['calm|{nextRank} menzile girdi. Son atışlarda herkes nefesini tutar. Yanlış. Nefes verirken atılır.','warm|{nextRank} yakın. Kesin tarih vermem. Gece hesapladım ama vermem.'],
    record:['warm|{streak} gün. En yüksek değer. Grafiğin kâğıdı yetmedi, alttan ekledim.','calm|Yeni azami: {streak}. Eski azami bir satır aşağı indi. Güzel bir satır.'],
    back:['calm|Evvelki gün ıska, dün isabet. Düzeltme atışı bir günde oturmuş. Çoğu batarya üç günde oturtur.','warm|Bir düşük değer, hemen ardından normal. Buna “dayanıklı sistem” derim.'],
    long:['calm|{since} gündür ölçüm almadım sizden. Sağ kulağım kapıdaydı.','{since} gün. Son konuşmamızdan bu yana tuttuğum veri tek taraflı. Buyurun, tamamlayın.'],
    skip:['calm|“{skip}”: {skipOf} atış, {skipN} ıska. Bu hedefin yeri yanlış. Günün başka saatine koyun, bir hafta ölçün.','stern|“{skip}”. İki haftalık veri açık. Yarısına indirin. Yarısı tutarsa geri çıkarırız.'],
    badday:['calm|{badDay}: ortalama yüzde {badDayRate}. En düşük sütununuz. Bugün iki hedef koyun, ikisini vurun, sütun yükselsin.','Bugün {badDay}. Tarihsel olarak zayıf. Tarihsel veri kader değildir, yalnızca uyarıdır.'],
    monday:['calm|Pazartesi. Yeni ölçüm haftası. Kumpası sıfırladım.','Hafta başı. Hedefi cuma günkü yorgunluğunuza göre koyun, bugünkü hevesinize göre değil.'],
    sunday:['calm|Pazar raporu: {weekPlan} atış, {weekDone} isabet, yüzde {rate}. İmza yeri aşağıda.','calm|Haftalık kapanış. Üç sayı yeter: ne yaptınız, ne yapmadınız, neyi değiştiriyorsunuz.'],
    rich:['calm|{gold} altın. Birikim hızı ölçülebilir. Harcama hızı da. İkisini aynı kâğıda koyun, susun, bakın.']
  },
  air:{
    winter:['Soğuk hava yoğun. Gülle kısa düşüyor. İnsan da öyle, kışın hedefi biraz yakına koyun.','calm|Buz kalınlığı üç parmak. Top geçmez, Dupin geçer. Denedi.'],
    spring:['Toprak yumuşadı, toplar batıyor. İki haftaya düzelir. Tablo var.','calm|Kuş sesi arttı. Sağ kulağımla sekiz tür saydım.'],
    summer:['Sıcak barut farklı yanar. Her şeyi yeniden hesapladım. Mutluydum.','calm|Güneş on altı saat. Uzun gün, çok iş demek değil. Çok dağılma demek, ölçtüm.'],
    autumn:['Sis var. Görüş dört yüz adım. Sisli günde yakındaki işi yaparız.','calm|Rüzgâr yön değiştiriyor. Bu mevsimde her atışı yeniden ayarlarım. Sıkılmıyorum.'],
    dawn:['calm|Sabah rüzgârı en durgun saat. Zor atışı şimdi yapın.','Gün doğumu tabloya göre iki dakika geç. Tablo mu yanlış, güneş mi? Tabloyu düzelttim.'],
    night:['calm|Gece ses daha uzağa gidiyor. Sağ kulağımla nehri duyuyorum. Solla sessizliği.','Yıldızların açısını alıyorum. İşe yaramıyor. Bazen işe yaramayan şey de ölçülür.']
  },
  to:{
    honest:['calm|Ham veri. Süzülmemiş. En kıymetlisi budur.','warm|Bunu söylemek için ölçüm gerekmedi, cesaret gerekti. Onun birimi yok.'],
    excuse:['calm|Değişkeni suçladınız, sabiti sormadınız. Sabit sizsiniz.','stern|Not ettim. “Gürültü” başlığı altına.'],
    firm:['calm|Net. Miktarı da söyleyin, tamamlansın.','calm|İyi. Şimdi yapın, sonra söyleyin. Sıra böyle olunca daha isabetli.'],
    lie:['stern|Kayıt burada, siz burada, arada üç adım var. Kapatın o mesafeyi.','calm|Bir ölçüm aletini kandırabilirsiniz. O zaman kör atış yaparsınız.'],
    joke:['calm|Beş. Dikkat edin, beş.','warm|Güldüm. Süresi iki saniye. Bu ayki en uzunu.'],
    grim:['calm|Şakanın ağırlığı şakadan fazla. Fark ettim.','stern|Bunu şaka olarak kaydetmiyorum.'],
    proud:['calm|Doğru söylüyorsunuz, sayılar da öyle diyor. Sayılar bir kere söyler ama.','calm|Hakkınız. Kutlama süresi: bugün. Yarın yeni ölçüm.'],
    humble:['calm|Payınızı eksik beyan ettiniz. Düzelttim, imza istemiyorum.','warm|Ölçülü. Ölçülü insanları severim, kelimenin iki anlamıyla da.'],
    cut:['calm|İyi. Kaç hedef kaldı? Üç mü? Üç güzel sayı.','warm|Silinen hedef, kalanların isabetini artırır. Bunu kanıtladım, on bir hafta sürdü.'],
    kind:['calm|İyi. Uyku yedi saat, çınlama orta. Siz?','warm|Bunu ölçemiyorum ama birisi sorunca bir şey değişiyor.'],
    hard:['calm|Barut kuru, sayım tam. Moral {morale}, kaynak Morel, hata payı artı eksi üç.','Batarya hazır. Hedef yok. Moral {morale}. Kısa ve hoş bir rapor.']
  },
  hub:['calm|Soru sorun. Cevabı bilmiyorsam “bilmiyorum” derim, bu da veridir.','Vaktim var. On dört dakika.'],
  bye:['calm|İyi günler. Kapıya on bir adım.','calm|Görüşme bitti. Verimliydi.','warm|Yine gelin. Ortalamayı yükseltiyorsunuz.'],
  asks:[['Bir haftada ne değiştirebilirim?',f => [f.skip ? 'calm|Tek değişken. Şu: “{skip}”. Yarıya indirin, sabit saate bağlayın, yedi gün ölçün.' : 'calm|Tek değişken seçin. Yalnız bir tane. İki şeyi aynı anda değiştirirseniz hangisinin işe yaradığını öğrenemezsiniz.','Bu haftanın değeri yüzde {rate}. Hedef yüz olmasın. Beş puan üstü olsun.','warm|Beş puan küçük görünür. Üst üste on hafta koyun, tanınmaz hâle gelirsiniz.']]],
  tip:['calm|Ölçeceğiniz şeyi kolay ölçülen yapın. “Daha iyi olmak” ölçülmez. “On sayfa” ölçülür.','Bir işe koyduğunuz süreyi iki ile çarpın. Hâlâ az gelir ama utanmazsınız.','calm|Kötü haftada hedefi değil, grafiğin ölçeğini büyütüyorlar. Yapmayın. Ben yaptım, bir yıl kendimi kandırdım.','warm|Her akşam tek sayı yazın. Bugün kaç iş bitti. Yorum yok. Bir ay sonra yorum kendiliğinden gelir.','calm|Aynı işi aynı saate koyun. Rüzgâr değişse bile topun yeri sabit olsun.'],
  tale:['Bir general bana “göz kararı at” dedi. Attım. Kendi çadırını vurdum.|O günden beri göz kararı isteyen olmadı.','calm|Ustam öldüğünde bana cetvelini bıraktı. Bir ucu kırık. Üç parmak eksik.|On yıl doğru ölçtüm onunla, üç parmak ekleyerek. Yenisini almadım. Eksiğini bildiğin alet sağlamdır.','Bir kış, can sıkıntısından kar tanesi ölçtüm. Hepsi farklı çıktı. Sinirlendim.|Sonra sevindim. Uzun süre neden sevindiğimi hesaplayamadım.','warm|Karım mektupta “beni ne kadar özlüyorsun” diye sordu. Mesafeyi yazdım. Dört yüz on iki bin adım.|Cevap geldi: “Gel o zaman.” Yanında yeni çorap vardı.'],
  view:{
    morel:['calm|Morel gözle sayar, hata payı sıfır. Yöntemini anlamadım. “Tanıyorum hepsini” dedi. Bu yöntem değil ki.'],
    luc:['warm|Trampetçinin sapması bu ay üç saniyeye indi. Ona söyledim. “Kötü mü” dedi. Hayır dedim, çocuğum, mucize.'],
    dupin:['calm|Dupin’in tembelliğini ölçtüm. Bütün ordunun en az enerjiyle en çok iş yapan eri çıktı. Rapor kayboldu. Ben kaybettim.'],
    margot:['calm|Margot tuzu göz kararı atıyor. On iki gün ölçtüm, hep aynı. O gözü bataryaya istiyorum.'],
    renaud:['calm|Doktorla iyi anlaşırız. İkimiz de işimizin kötü günlerini sayarız. O isimle, ben sayıyla.'],
    petit:['Petit barutumun gramını soruyor. Doğru soru. Ama elleri titriyor, tartıya yaklaştırmıyorum.'],
    valcourt:['stern|Valcourt haritaya “yaklaşık” yazmış. Yaklaşık. Üç gün konuşmadım.'],
    etienne:['calm|Étienne’in duruşunda sapma yok. Direkten önce onu ölçerim, direği ona göre ayarlarım.'],
    armand:['Armand’ı ölçmeyi bıraktım. Ölçek yetmiyor, her iki yöne de.'],
    sylvie:['calm|Sylvie bana sayılarla geliyor. “Yüz on altı kişi, dört top.” O konuşmaları seviyorum. Başka konuşmamız yok.'],
    krause:['calm|Krause’yle Toulon’dan konuştuk. O öbür taraftaymış, ölçüsü iki adım farklı. Bir saat tartıştık. Güzel bir saatti.'],
    jacques:['warm|Jacques mesafeyi pipoyla ölçüyor. “Bir buçuk pipo.” Çevirdim, tutuyor. Yıkıldım biraz.']
  },
  gossip:['Valcourt “haklısın” dedi bana. Tarihi, saati, tanıkları var. Çerçevede.','calm|Doktorun yürüyüşünü ölçtüm, adımı kısaldı. Yorgun. Morel’e söyledim, o da bir sandalye koydu yoluna.','Birisi cetvelimi kısaltmış. Yarım parmak. Fark ettim, bir şey demedim. Faili atların yanında bekliyorum.','warm|Luc sağ tarafıma geçip konuşuyor. Kimse öğretmedi ona. Kendi fark etmiş.','calm|Krause’nin ağacında taş sayısı bu hafta artmadı. Saymayı bırakmış. İyi mi kötü mü bilemedim.'],
  chat:[
    {id:'serce',say:['calm|Namludaki serçe dört yumurta yaptı. Kuluçka on üç gün. Yukarıdan top isteyen yazı geldi, on gün içinde.'],pick:[
      ['firm','O topu “bakımda” göster.',['warm|Üç gün daha “bakımda”. Rapor imzalı. Hayatımın ikinci yanlış sayısı. İkisini de yine yazardım.']],
      ['mind','Yuvayı boş bir kovaya taşıyalım, aynı yöne baksın.',{skill:'mind',hard:1,yes:['joy|Kabul ettiler! Kovayı kabul ettiler! Anne geri geldi, dakikasını yazdım!'],no:['calm|Anne kovayı beğenmedi. Geri koyduk. Top bekleyecek. Beklesin.']}],
      ['hard','Top toptur. Emir geldiyse çıkar yuvayı.',['calm|…Bir gün geciktirme hakkım var. Kullanıyorum. Üç kere.']]]},
    {id:'olcu',say:['Sizden bir şey istiyorum. Bugünkü yorgunluğunuzu yedi üzerinden söyleyin. Veri topluyorum.'],pick:[
      ['honest','Beş. Belki altı.',['calm|Beş ve üstünde yeni iş alınmaz. Listenizde bugün eklenen bir şey varsa yarına atın.']],
      ['proud','Bir.',['calm|Bir mi? Ölçüm hatası olabilir. Akşam bir daha sorarım, o zaman doğru çıkar.']],
      ['joke','Sekiz.',['warm|Ölçek yediye kadar. …Anladım. O zaman bugün en kısa işi yapın ve yatın.']]]},
    {id:'karim',say:['Karıma mektup yazdım. Dört satır. Biri hava, ikisi barut. Sonuncusunu bulamadım.'],pick:[
      ['charm','“Sağ kulağım senin sesini unutmadı” yaz.',{skill:'charm',hard:0,yes:['warm|…Yazdım. Elim durdu bir an. Bunun birimi yok. Olmasın.'],no:['calm|Yazdım, abartılı bulur. Ama saklar. Saklayacağını biliyorum, istatistikle.']}],
      ['kind','“Özledim” yeter.',['warm|Yedi harf. Verimli. Neden aklıma gelmedi.']],
      ['joke','Barutu üçe çıkar.',['calm|Bu evlilik yirmi yıldır sürüyor. Riske atmam.']]]},
    {id:'yanlis',say:['stern|Bugün bir hesap hatası yaptım. Sıfırı yanlış yere koydum. Kimse zarar görmedi. Kimse fark etmedi.','Ben fark ettim.'],pick:[
      ['honest','Hata yapıyorsun demek. Rahatladım.',['calm|Rahatladınız mı? Tuhaf. Ben de rahatladım, siz söyleyince.']],
      ['firm','Yaz, düzelt, kapat.',['calm|Yazdım. Tek satır. Kapandı. Kapatmayı uzatınca hata iki oluyor, haklısınız.']],
      ['kind','Kaç hesapta bir oldu bu?',['calm|…Dört bin iki yüzde bir. Bunu sorunca küçüldü. Ustaca.']]]},
    {id:'sessiz',say:['calm|Bu sabah bir şey oldu. Bir dakika boyunca çınlama durdu. Yıllardır ilk kez.','Ne yapacağımı bilemedim. Öylece durdum. Saniyesini tutmayı unuttum.'],pick:[
      ['kind','Ne duydun?',['warm|Rüzgârı. Bir de uzakta Luc’ü. Sonra geri geldi. Ama artık biliyorum, altında sessizlik var.']],
      ['honest','Ölçmemen iyi olmuş.',['calm|Olmuş. Bir tane ölçülmemiş dakikam var artık.']],
      ['joke','Demek tek kaçırdığın atış bu.',['warm|Altı. Yedi üzerinden altı.']]]},
    {id:'sabit',say:['Bir konuda bahse girdim, Morel’le. İnsan bir alışkanlığı kaç günde sabitler? O “kırk” dedi, ben “değişir, sekiz aya kadar”. Sizce?'],pick:[
      ['mind','Sen haklısın, kişiden kişiye değişiyor.',{skill:'mind',hard:0,yes:['warm|Haklı çıktım. Morel “sekiz ay da kırk günle başlar” dedi. O da haklı, sinir bozucu.'],no:['calm|Ölçüm sürüyor. Sizi de örneklem aldım, haber vermeden.']}],
      ['honest','Bende hâlâ sabitlenmedi.',['calm|O zaman ölçüm devam ediyor demek. Bir gün aksatmak sayacı sıfırlamıyor, bunu bilin. Çoğu insan sıfırlıyor sanıp bırakıyor.']],
      ['joke','Bırakmak için bir gün yetiyor.',['calm|Doğru. Asimetrik. Bunu yazıyorum.']]]}
  ],
  story:[
    {open:'O fırına hiç gittin mi?',say:['calm|Gittim. Geçen ay. İzin istedim, sebebine “ölçüm” yazdım.','Fırın çalışıyordu. Bir çocuk ekmek uzattı. Parasını sordum, söyledi, verdim. Çocuk altı yaşındaydı, o gün doğmamıştı daha.','warm|Ekmeği ölçtüm, alışkanlık. Sonra yedim. Uzunluğunu yazmadım bir yere.'],
      pick:[['kind','O çocuk senin en doğru atışın.',['warm|Atmadığım atış. …Evet. Defterde yeri yok, ben de yer açtım.']],['firm','Yirmi gün hapse değmiş.',['calm|Gün başına bölmedim. Bazı şeyler bölünmüyor.']],['joke','Ekmek yedi üzerinden kaçtı?',['joy|Yedi. İlk yedim.']]]},
    {open:'Bana verdiğin not kaç?',say:['calm|Bunu sormanızı bekliyordum. Hazırladım. Üç sayfa.','Birinci sayfa haftalar. İkinci sayfa düşüşler. Her düşüşten sonra kaç günde toparlandığınızı yazdım, yan yana.','warm|Üçüncü sayfada not yok. Denedim. Ölçek bir yerden sonra insanı ölçmüyor, ölçeni ölçüyor. Siz kaç gün düştüğünüzle değil, kaç gün sonra döndüğünüzle anlaşılıyorsunuz.'],
      pick:[['honest','Ben kendime dört verirdim.',['calm|Kendi notunuz yanlı veri. Kullanmıyorum.']],['humble','Sen de az değilsin Lambert.',['warm|…Sağ kulağıma söyleyin bir daha.']],['joke','Yedi üzerinden yedi mi yani?',['joy|Altı buçuk. Yarım puan, gelişmeye yer kalsın diye.']]]}],
  quiz:[
    {id:'noise',say:['Çalışırken ne tercih edersiniz: tam sessizlik mi, biraz gürültü mü?'],pick:[
      ['sessiz','firm','Sessizlik.',['calm|O zaman telefonu öbür odaya koyun. Sessiz olsa bile varlığı ses çıkarıyor.']],
      ['muzik','joke','Müzik.',['calm|Sözsüz olanı seçin. Sözlü şarkı kelime çalıyor sizden.']],
      ['fark','honest','Fark etmez, dalıp gidiyorum.',['warm|Dalabilen nişancı az bulunur. Bir de çıkış saati koyun, orada kalmayın.']]]},
    {id:'exact',say:['Bir işi yüzde seksen yapıp bitirmek mi, yüzde yüz yapmak için geciktirmek mi?'],pick:[
      ['bitir','firm','Bitirmek.',['warm|İlk atış nişan içindir, vurmak için değil. Doğru.']],
      ['tam','proud','Tam olsun, geç olsun.',['calm|Ben de öyleydim. Sonra düşmanın beklemediğini öğrendim.']],
      ['ikisi','honest','İkisini de yapamıyorum.',['calm|Dürüst cevap. Bugün tek bir iş, yüzde seksen, akşama kadar. Deney bu.']]]}],
  echo:{
    metric:{uyku:'calm|“Kaçta yattığımı ölçerdim” demiştiniz. Ölçüyor musunuz? Kâğıt yeter. Yatağın yanına.',is:'calm|“Gerçek çalışma dakikamı ölçerdim” demiştiniz. Tahmininizi yazın, sonra ölçün. İki sayı arasındaki fark, gelecek ayın hedefi olur.',mutlu:'warm|“Kaç kere güldüğümü” demiştiniz. Kendimde denedim. Dün iki. Birinin sebebi sizdiniz.'},
    fail:{duzelt:'calm|“Açıyı değiştirir, bir daha atarım” demiştiniz. Bu hafta hangi açıyı değiştirdiniz? Bir tane söyleyin.',birak:'calm|“Moralim bozulur, bırakırım” demiştiniz. Yine de buradasınız. Kayıt ile beyan çelişiyor, kayıt lehinize.',yakin:'warm|“Hedefi yaklaştırırım” demiştiniz. Acemilere öğrettim. İsabet yüzde otuz arttı. Yöntemin adı sizin adınız.'},
    noise:{sessiz:'calm|“Sessizlik” demiştiniz. Bugün kaç kere bölündünüz? Üçten fazlaysa kapı kapanacak.',muzik:'“Müzik” demiştiniz. Luc’ü yanımda çaldırdım, hesap yaptım. Hız arttı, hata da. Sonuç karışık.',fark:'warm|“Dalıp gidiyorum” demiştiniz. Kıskandım. Bende sol kulak izin vermiyor.'},
    exact:{bitir:'calm|“Bitirmek” demiştiniz. Bitmeyi bekleyen yarım bir işiniz var mı? Yüzde seksenle bugün kapatın.',tam:'calm|“Tam olsun” demiştiniz. Bir tarih de koyun yanına. Tarihsiz mükemmellik, yapılmamış iş demektir.',ikisi:'warm|“İkisini de yapamıyorum” demiştiniz. Tek iş, yüzde seksen, akşama kadar demiştim. Denediniz mi?'}
  },
  me:{low:['calm|Üç ölçümüm var hakkınızda. Doğru çizmek için iki nokta yeter, insan için yetmiyor.'],mid:['calm|Öngörülebilir olmaya başladınız. Bu bir iltifattır, tekrar etmem.'],high:['warm|Gözüm kapalı ateş ettirmem kimseye. Size ettirirdim. Bir kere.'],good:['calm|Yüzde {rate}. Bu hafta kırmızı kalem kutusunda kaldı.'],bad:['calm|Yüzde {rate}. Düşük. Panik yok. Tek bir hedef seçip oradan başlayın.']},
  trait:{honest:['Iskayı da isabet kadar net söylüyorsunuz. Bu, alet kalitesidir.'],firm:['“Yaparım” dediğinizde saatimi kuruyorum. Şaşmıyor.'],kind:['Sağ tarafımdan konuşuyorsunuz. Ben söylemeden. Kayda geçti.'],witty:['Ortalamanız beşe çıktı. Yükselişte bir seri.']}
});

add('sylvie',{
  word:['calm|Not almıyorum. Hatırlarım, bu daha kötü.','sly|Söz sizde, gözüm sizde. Adil bir bölüşüm.'],
  what:['sly|Bir söz mü? Fısıldayın. Yüksek sesle verilen sözler kalabalık içindir.','calm|Buyurun. Neyi sözleşiyoruz?'],
  did:['calm|Dün verdiğiniz sözü kontrol ettim. İki ayrı kaynaktan. İkisi de doğruladı.','warm|Dün “yaparım” dediniz, yaptınız. Kimse bakmıyorken yaptınız hem de. Ben hariç.'],
  didnt:['calm|Dünkü sözünüz bir yerde kaybolmuş. Nerede olduğunu biliyorum. Siz de biliyorsunuz.','sly|Dün “yaparım” demiştiniz. İki kere “kesin” dediniz, o yüzden bekliyordum. Bir kere diyen yapar.'],
  on:{
    up:['sly|{rank}. Artık arkanızdan daha alçak sesle konuşuyorlar. Bana iki kat iş.','calm|{rank} oldunuz. Üç kişi kutlarken gülümsedi, ikisi gözleriyle de. Hangi ikisi, sorarsanız söylerim.'],
    down:['calm|{rank}. Ordugâhta herkes biliyor, kimse size bakmıyor. Bakın onlara, normal davranın, yarına unutulur.','sly|Rütbeniz inmiş. Karşı taraf bunun bir tuzak olduğunu düşünüyor. Öyle bırakın, düşünsünler.'],
    away:['calm|{gone} gün. İz bırakmadan kaybolanı bulmak kolaydır, hep aynı yere giderler. Siz de aynı yerdeydiniz.','sly|{gone} gündür yoksunuz diye bir söylenti çıkardım: gizli görev. Rolünüze sadık kalın.'],
    sick:['calm|Hastasınız. Penceresi doğuya bakan yatağı size ayırttım. Sabah güneşi iyi gelir, kapı da görünür.','sly|Hastalık en iyi örtüdür, kimse yaklaşmaz. Sizinki gerçekmiş, yazık. Dinlenin.'],
    rest:['calm|İzin günü. Bugün sizi izlemiyorum. İzlemediğimi de söyledim, siz de rahat edin.|Kreatin ve dişi yarın sorarım.','sly|Boş gün. İnsanın boş gününde ilk gittiği yer, aslında olmak istediği yerdir. Nereye gittiniz?'],
    both:['calm|Dün iki kapı aralık kalmış: kreatin ve diş. Aralık kapıdan önce soğuk girer, sonra alışkanlık.','stern|İkisi de aynı gece. Tesadüfe inanmam. Dün akşam sizi yoldan çıkaran tek bir şey vardı, adını siz koyun.'],
    creatine:['calm|Kreatin atlanmış. Kutunun yeri değişmemiş, tozu değişmemiş. Değişen bir tek siz varsınız.','sly|Dün kreatin yok. Kimse fark etmez diye düşündünüz mü? Düşünmediniz bile. Daha kötüsü o.'],
    teeth:['calm|Dün akşam diş yok. Bir insanı tanımak isteyen, kimse görmezken ne yaptığına bakar. O iki dakikaya bakar.','sly|Fırçanız kuru. Nereden bildiğimi sormayın.'],
    english:['sly|Dün ders yapmamışsınız. Dilini bilmediğiniz adam size her şeyi söyleyebilir, hem de gülümseyerek.','calm|Dünkü kalıp eksik. Beni sınırdan geçiren kâğıtlar değildi, doğru yerde söylenmiş üç kelimeydi.','sly|İngilizce atlanmış. Yabancıyı aksanı ele vermez, duraklaması ele verir. Dün bir duraklama daha biriktirdiniz.'],
    trial:['sly|Savunma. {clean7} temiz gün geçti. Karşı tarafta bahis açmışlar, düşersiniz diye. Ben tersine yatırdım.','calm|{need} gün gerekiyor. {spare} hakkınız var. Kimseye söylemeyin, kendinize bile. Hakkı olduğunu bilen kullanıyor.'],
    streak:['calm|{streak} gün. Takip etmek kolaylaştı, sürpriz yok. Bir casus için kâbus, bir komutan için övgü.','sly|{streak} gündür aynı düzen. Birileri sizi örnek alıyor. İsim vermem, trampet çalıyor.'],
    bad:['calm|Dünün {ydone} işi yapılmış, {yplan} işten. Kimseye anlatmanız gerekmiyor. Kendinize doğru anlatın yeter.','sly|Dün dağınıktınız. Dağınık günün hep bir ilk adımı vardır, küçük, masum. Bulun onu, adını kapıya yazın.'],
    good:['calm|Dün kusursuz. İnsan böyle günlerin ertesinde kapıyı aralık bırakır. Dikkat.','warm|Dün iyiydiniz. Raporumda ilk defa “endişe yok” yazdı.'],
    done:['sly|Bitti mi hepsi? O zaman artık kimse size bir şey soramaz. Ben hariç. Akşam ne yapacaksınız?','calm|Bugünü kapattınız. Işığı erken söndürün. Yarın sabah penceredeki gölgenizden anlarım.'],
    night:['calm|{open} hâlâ masada. Karanlıkta yapılan iş de iştir, benimkilerin hepsi öyle.','sly|Kimse görmüyor diye bırakacaktınız. {open}. Gördüm.'],
    kept:['warm|“{promise}”. Tutulmuş. Bir insanda aradığım tek belge bu.','sly|“{promise}”, doğrulandı. Artık elimde size karşı kullanabileceğim bir şey kalmadı.'],
    broken:['calm|“{promise}” yapılmamış. Bir sır gibi taşımayın bunu. Sırlar yer kaplar.','sly|“{promise}”. Olmadı. Sebebini biliyorum, sizi bağışlayacak kadar iyi değil, ama insanca.'],
    gym:['calm|Dün antrenman yapmışsınız. Yürüyüşünüzden belli, sağ bacağınızı koruyorsunuz.'],
    study:['calm|Dün çalıştınız. Işığınız vardı, gölgeniz öne eğikti. Uyuyanın gölgesi yana düşer.'],
    poor:['sly|{gold} altın. Parasızlık insanı ya dürüst yapar ya yaratıcı. İkisini de kullanabilirim.'],
    small:['calm|İki er kavga ettiklerini söyledi. Yalan. Birlikte pasta çalmışlar, elleri kremalı.','sly|Bugün üç farklı kılıkta geçtim ordugâhtan. Dupin üçünde de “günaydın Sylvie Hanım” dedi. Uyurken.','calm|Bir düğme buldum. Bizim üniformanın değil. Peşindeyim.','warm|Bu sabah biri bana gerçek adımla seslendi. Dönmedim. Bütün gün düşündüm kim diye.','sly|Karşı tarafın yeni şifresi haftanın yemekleri. Çarşamba “lahana” hücum demek. Bugün hangi gün, hatırlatın.','calm|Terzinin kızı olmanın bir faydası var. Kimin cebinde ne taşıdığını dikişin gerginliğinden okurum. Sizin cebiniz hafif.'],
    edge:['calm|Hakkınız kalmadı. Bu gece herkes uyurken bir şey atlayacak olursanız, bunu bir tek siz ve ben bileceğiz. Ben de istemiyorum bilmek.','sly|Sınırdasınız. Karşı taraf bugün için şampanya soğutuyor. Buzlarını eritelim.'],
    near:['sly|{nextRank}. Belgenizi gördüm, masada, imzasız. Kalem yanında duruyor.','calm|{nextRank} yaklaşıyor. En dikkatli olduğunuz günler değil, bittiğini sandığınız günler tehlikeli.'],
    record:['warm|{streak} gün, en uzunu. Dosyanıza yeni sayfa eklemedim. Eski sayfanın altını çizdim.','sly|Kendi rekorunuzu geçtiniz. Sessizce. En çok bunu beğendim.'],
    back:['calm|Evvelki gün düştünüz, dün kimse anlamadan toparlandınız. Bizde buna “temiz çıkış” derler.','warm|Bir gün. Yalnız bir gün sürdü. Çoğunun bir günü üç hafta sürüyor.'],
    long:['sly|{since} gündür konuşmadık. Sizi özlediğimi söylemeyeceğim. Söylemedim, not edin.','calm|{since} gün. Bu arada üç isim kullandım. Bugün Sylvie’yim, sizin için.'],
    skip:['calm|“{skip}”. {skipOf} fırsat, {skipN} kaçış. İnsan sevmediği işten değil, hissettirdiği şeyden kaçar. Neyi hissettiriyor?','sly|“{skip}” diye biri var, sizi her gün kapıda bekliyor. Arka kapıdan çıkıyorsunuz. Arka kapıda da ben varım.'],
    badday:['calm|Bugün {badDay}. Kayıtlarda yüzde {badDayRate}. Bugün ne farklı oluyor? Biri mi var, bir yer mi, bir saat mi?','sly|{badDay}. Düşman takvimine kırmızıyla işaretlemiş. Bugün sıkıcı olun, onları üzün.'],
    monday:['calm|Pazartesi yüzlerini severim. Kimse rol yapacak enerji bulamıyor.','sly|Hafta başı. Herkes yeni bir insan olmaya karar verdi. Çarşambaya eski hallerini görürüz. Siz hariç olun.'],
    sunday:['calm|Pazar. Son yedi günün özeti elimde: yüzde {rate}. İyi bir haftanın kokusu olur, kötüsünün sesi. Bu hafta hangisi, siz söyleyin.','sly|Pazar akşamları insanlar pencereden uzun bakar. Ne düşündüklerini bilirim. Yarın.'],
    vow:['calm|“{vow}” demiştiniz yemin ederken. Sesiniz üçüncü kelimede değişmişti. Oradaki kelime önemliymiş.']
  },
  air:{
    winter:['calm|Karda herkes iz bırakır. Kışın benim işim kolay, sizinki zor.','sly|Soğukta insanlar ağzını açmıyor. Bütün mesleğim bahara kaldı.'],
    spring:['sly|Bahar gelince herkes bir şeyler itiraf ediyor. Üç âşık, bir hırsız. Bugünlük.','calm|Pencereler açıldı. Duymak için artık kapıya gerek yok.'],
    summer:['calm|Yazın gece kısa. Saklanacak vakit az, uyuyacak vakit daha az.','sly|Bu sıcakta pelerin giyen tek kişi benim. Gizlenmek için fazla dikkat çekici, farkındayım.'],
    autumn:['calm|Sis iyi bir dosttur, sormaz.','sly|Yaprak sesi yüzünden kimse arkamdan yaklaşamıyor. Dupin denedi.'],
    dawn:['calm|Gün ağarırken insanlar dürüst olur. Daha yüzlerini takmamışlar.','sly|Siz yeni mi kalktınız, ben daha yatmadım. Birbirimize iyi geceler, günaydın.'],
    night:['calm|Geceleri pencereleri sayıyorum. Kaçında ışık var, kaçında mum. Alışkanlık.','sly|Bu saat benim gündüzüm. Hoş geldiniz ofisime.']
  },
  to:{
    honest:['calm|Teşekkür ederim. Bu, sorgu odasında üç saat sürer.','warm|Duydum. Kimseye söylemem. Gerçekten, bu sefer meslekî olarak değil.'],
    excuse:['sly|Bir bahanede üç ayrıntı fazladır. Sizde dört var.','calm|İnanmış gibi yaparım. İyi yaparım.'],
    firm:['calm|Tamam. Gözlerinizi kaçırmadınız. Not değil, izlenim.','sly|Bunu üç kişi duydu. Şimdi yapmak zorundasınız. Rica ederim.'],
    lie:['sly|Sol kaşınız. Her seferinde. Onun üstünde çalışalım.','calm|Yalanın kendisi değil, neden bana söylendiği ilgimi çekiyor.'],
    joke:['sly|Güldüm. Bunu gören olmadı, iyi.','joy|Hah. Tamam. Bu iyiydi, inkâr etmiyorum.'],
    grim:['calm|Bunu söylerken omzunuz düştü. Şaka bitti, omzunuz hâlâ orada.','calm|Karanlık odada fazla kalanın şakası. Tanırım, benimkiler de öyle.'],
    proud:['sly|Bunu herkese söylerseniz bana gerek kalmaz.','calm|Haklısınız. Haklıyken az konuşan, iki kere haklı çıkıyor.'],
    humble:['calm|Alçakgönüllülük iyi bir örtü. Sizde örtü değilmiş.','warm|Bunu söylemeniz gerekmiyordu. O yüzden inandım.'],
    cut:['sly|Güzel. Bir isim daha listeden düştü. Bizde bu başka anlama gelir.','calm|Bırakmayı bilen az iz bırakır. Hafifleyin.'],
    kind:['calm|Yorgunum. Üç kişiyim ve üçü de yorgun.','warm|İyiyim. Bu sefer rol değil. Şaşırdım ben de.'],
    hard:['calm|İki hat açık, bir haberci gecikmeli. Moral {morale}. Mutfakta bir tık üstü.','sly|Durum sakin. Sakin olması beni düşündürüyor. Moral {morale}.']
  },
  hub:['calm|Oturun, kapıyı görecek şekilde.','sly|Bir soru daha. Siz soruyorsunuz ama ben öğreniyorum.'],
  bye:['calm|Önce siz çıkın. Ben üç dakika sonra, öbür taraftan.','sly|Bu konuşma hiç olmadı. Güzeldi ama.','warm|Kendinize iyi bakın. Ben de bakıyorum zaten.'],
  asks:[['Kendimi en çok nerede kandırıyorum?',f => [f.skip ? 'calm|“{skip}” diye bir iş var. {skipOf} kere “yapacağım” dediniz, {skipN} kere yapmadınız. İşte orada.' : 'calm|Listenizde bir açık bulamadım. O zaman listeye yazmadığınız şeyde. Neyi hiç yazmıyorsunuz?',f.apart ? 'Bir de {worst} tarafından söz ederken sesiniz hızlanıyor. Hızlanan yer, geçmek istediğiniz yerdir.' : null,'sly|Korkmayın. Kendini kandırdığını bilen, yarı yarıya vazgeçmiştir.']]],
  tip:['calm|Kendinizi izleyin, üç gün, yargılamadan. Ne zaman, nerede, neden sonra dağılıyorsunuz. Düşmana böyle yaparız, işe yarar.','sly|Baştan çıkaran şeyi göz önünden kaldırın. Çekmeceye koyun, üstüne bir şey koyun. İnsan üç adımı üşenir, en iyi kilit üşengeçliktir.','calm|Birine “hayır” diyecekseniz sebep saymayın. Sebep sayan pazarlığa oturmuştur.','warm|Yazın içinizdekini, sonra yakın. Bizde usul budur. Kâğıt yanınca insan da hafifliyor.','sly|Bir alışkanlığı bırakmanın yolu, yerine geçecek olanı önceden seçmektir. Boş koltuk hep eski sahibini çağırır.'],
  tale:['sly|Bir balo gecesi üç dilde üç kişiyle dans ettim. Üçü de bana aynı sırrı verdi. Üçü de “yalnız size” dedi.|Sır zaten gazetede çıkmıştı. İki gün güldüm.','calm|Bir keresinde altı ay bir manastırda rahibe oldum. Rolümü o kadar iyi yaptım ki dua etmeye başladım.|Hâlâ bazı akşamlar ederim. Kime, bilmiyorum. Kapıyı aralık bırakmak gibi.','Bir düşman casusunu yakaladım, terziydi. Ceketimin astarını düzeltti, teşekkür ettim, bıraktım.|O astarın içinde bir not varmış. “Siz de iyisiniz.”','warm|Babam ölmeden önce bana bir iğne verdi. “Sökersen dikmeyi de bil” dedi.|Çok söktüm. Dikmeyi hâlâ öğreniyorum.'],
  view:{
    morel:['calm|Morel’in gizlisi yok. Yüzünde ne varsa o. Raporu üç satır tuttu, en kısa dosyam.'],
    luc:['warm|Luc bana casusluk sordu. “Önce dinlemeyi öğren” dedim. Trampetçi zaten dinliyormuş, ben ondan öğrendim.'],
    dupin:['sly|Dupin’in çorabında on yedi mektup var. Hepsi aynı kıza. Hiçbirini yollamamış. Bunu size söylemedim.'],
    margot:['calm|Margot beni ilk gün tanıdı. Kılık filan işlemedi. “Kızım yemek yememişsin” dedi, kılıkla konuşmadı, benimle konuştu.'],
    renaud:['calm|Doktor soru sormaz, ben cevap vermem. Her hafta yarım saat böyle oturuyoruz. Ordunun en dürüst yarım saati.'],
    petit:['sly|Petit’ye rüşvet veremezsiniz. Denedim, sınama için. Makbuz kesti. Rüşvete makbuz.'],
    valcourt:['sly|Valcourt’un notlarını okudum. Sizinkiler dahil. Güzel yazıyor, kendinden bahsederken el yazısı küçülüyor.'],
    etienne:['calm|Étienne’e hiç yalan söylemedim. Yanında dilim dönmüyor. Meslekî bir tehlike o adam.'],
    armand:['sly|Armand sır tutamaz. O yüzden ona yanlış sırlar veriyorum. Karşı taraf hepsine inanıyor.'],
    lambert:['calm|Lambert sayı verir, süs koymaz. Dört cümlede kaç kere “belki” dediğimi saydı. Üç. Ondan sonra demiyorum.'],
    krause:['calm|Krause kaçabilirdi. Dört kere. Kapıyı ben açık bıraktım dördünde de. Oturdu, satranç oynadı.'],
    jacques:['warm|Jacques’ın bir sırrı var. Biliyorum. Bunu bir tek bana sorsa susarım, bir tek size söylesem utanırım. Susuyorum.']
  },
  gossip:['sly|Biri Margot’nun şekerlerini sayıyor. Kavanoz bir çocuk için. Kimin çocuğu, biliyorum, hoşuma gitti.','calm|Lambert’in cetvelini kısaltan süvari, kendini iki kere ele verdi. Birinde şarkı söylüyordu.','sly|İki er sizin taklidinizi yapıyor. Biri çok iyi. Terfi verin ya da benim yanıma yollayın.','calm|Petit bir eşarp aldı. Mavi. Üç gündür çekmecede. Cesaretini bekliyor, yardım etmiyorum, güzel bir bekleyiş.','sly|Karşı karargâhta aşçı değişmiş. İki haftaya moralleri çöker, bekleyin.'],
  chat:[
    {id:'mektup3',say:['calm|Bir mektup ele geçirdim. Düşman subayı, karısına yazmış. Askerî bir şey yok içinde. Kızının dişi çıkmış.','Usule göre yakmam gerekiyor.'],pick:[
      ['kind','Yolla gitsin.',['warm|Yolladım. Zarfı yeniden diktim. Açıldığı hiç anlaşılmaz. Usulü boş verin.']],
      ['hard','Usul usuldür. Yak.',['calm|Yaktım. Önce ezberledim. İşe yaramayan bir şeyi ezberlemek garip.']],
      ['mind','Yolla, içine de yanlış bir ayrıntı koy.',{skill:'mind',hard:1,yes:['sly|“Lahanalar cumaya kaldı” ekledim. Üç gün yanlış tepeye baktılar. Kızın dişi de haberini buldu. Herkes kazandı.'],no:['calm|Karısı el yazısındaki farkı anlamış. Kadınlar anlar. Bir daha denemem.']}]]},
    {id:'rol',say:['sly|Oyun oynayalım. Size üç cümle söyleyeceğim, biri yalan. Bir kontes beni evlat edinmek istedi. Yüzme bilmiyorum. İlk işimde yakalandım.'],pick:[
      ['firm','Kontes yalan.',['sly|Kontes gerçek. Hâlâ mektup yazıyor. Yalan olan yüzme. İki nehir geçtim ben.']],
      ['honest','Yüzme yalan.',['warm|…Nereden anladınız? Sol kaşım mı? Sol kaşımdı.']],
      ['joke','Üçü de yalan.',['joy|En iyi cevap bu! Bir casusa karşı hep bunu varsayın!']]]},
    {id:'kimlik',say:['calm|Dört ismim oldu bu yıl. Dün biri “Claire” dedi, döndüm. O bendim, marttaydı.','Bazen hangisi eve gidecek diye düşünüyorum.'],pick:[
      ['kind','Terzinin kızı gitsin.',['warm|O gider mi… Gider. Kapıyı tanır en azından.']],
      ['honest','Ben de herkese başka davranıyorum.',['calm|Herkes öyle. Fark şu: ben listesini tutuyorum. Siz de tutun, bir gün, hangisi yoruyor görürsünüz.']],
      ['joke','Dördüne de maaş yazalım.',['sly|Petit’yi hastanelik edersiniz. Ama güzel fikir.']]]},
    {id:'pencere',if:f => f.phase === 'night',say:['calm|Bu gece bir pencerede mum var. Karşı köyde. Marcel’in değil, biliyorum. Yine de bakıyorum.'],pick:[
      ['kind','Birlikte bakalım.',['warm|Bakalım. Konuşmayın ama. …Söndü. Biri uyudu. İyi ki uyudu.']],
      ['honest','Bakmak kötü bir şey değil.',['calm|Değil. Beklemek kötüydü. Artık beklemiyorum, yalnızca bakıyorum.']],
      ['firm','Git, biraz uyu.',['calm|Haklısınız. Üç saat. İlk defa bir emre gece uyuyorum.']]]},
    {id:'soru',say:['sly|Size bir soru sormuyorum. Bir tahminde bulunuyorum. Şu an ertelediğiniz bir konuşma var.'],pick:[
      ['honest','Var. Nereden bildin?',['calm|Herkeste var. Falcılar da böyle yapar. Ama siz “var” derken aklınıza biri geldi. Onu arayın.']],
      ['proud','Yok.',['sly|Tamam. Yok. Bu gece aklınıza gelirse beni hatırlayın.']],
      ['firm','Var, bugün yapacağım.',['warm|Bugün mü? Kısa tutun. İlk cümleyi hazırlayın, gerisi kendi gelir.']]]},
    {id:'cirak2',say:['sly|Yanıma bir çırak vermişler. On dokuz yaşında, her şeye şaşırıyor. Şaşıran casus olur mu?'],pick:[
      ['charm','Şaşıran insana herkes anlatır.',{skill:'charm',hard:0,yes:['joy|İlk gün dört sır getirdi! Biri benim hakkımda! Doğru!'],no:['calm|Anlattılar da. O da onlara anlattı. Çalışıyoruz üstünde.']}],
      ['hard','Şaşırmamayı öğret.',['calm|Öğretirim. Üzülerek. Güzel şaşırıyor.']],
      ['honest','Sen de şaşırıyordun bir zamanlar.',['warm|Dört yıl önce. Bir düğme yüzünden. …Bırakayım biraz şaşırsın.']]]}
  ],
  story:[
    {open:'Marcel’in fırınına gittin mi?',say:['sly|Bunu nereden… Tamam. Gittim. Şapkayla, başka bir isimle, başka bir yürüyüşle.','calm|İki ekmek istedim. Verdi. Yüzüme baktı, tanımadı. Tam çıkarken “pencereniz hâlâ doğuya mı bakıyor” dedi.','sad|Dönmedim. Dönseydim yüzüm görünecekti. “Evet” dedim kapıya doğru.','warm|Ekmeğin içinden bir mum çıktı. Küçük, yarım. Unutmamış. Bana “unuttu” diye rapor verenin dosyasını yeniden açıyorum.'],
      pick:[['kind','Mumu yaktın mı?',['warm|Yaktım. Bir gece. Doğu penceresinde. O kadar.']],['firm','Artık pencerelere bakmana gerek yok.',['calm|Bakıyorum yine. Ama artık aramıyorum. Farkı bir tek siz anlarsınız.']],['joke','Ekmek nasıldı?',['joy|Kötü! Çok kötü! İçinde mum var!']]]},
    {open:'Üçüncü sayfaya ne yazdın?',say:['calm|“Neden bırakmıyor.” Aylarca boş durdu. Sonunda yazdım. Siz söylemediniz, ben gördüm.','Bırakacağınız günleri de gördüm çünkü. Geldiniz, baktınız, küçük bir şey yaptınız, gittiniz. O küçük şey için kimse madalya vermiyor.','warm|Şöyle yazdım: “Çünkü kendi gözünden düşmek istemiyor.” Doğru mu bilmiyorum. Yanlışsa düzeltin, kalem burada.'],
      pick:[['honest','Doğru. Biraz da ağır.',['warm|Ağır. O yüzden tek satır yazdım.']],['firm','Düzeltmiyorum. Kalsın.',['calm|Kalsın. Dosyayı kapatıyorum. İlk defa bir dosyayı severek kapatıyorum.']],['kind','Seninkinde ne yazıyor?',['sad|Benimkini kimse tutmadı. …Siz mi tutacaksınız? Tamam. İlk satıra “terzinin kızı” yazın.']]]}],
  quiz:[
    {id:'trust',say:['calm|Birine güvenmeniz ne kadar sürer?'],pick:[
      ['hemen','kind','Hemen güvenirim.',['calm|Cesur. Kaç kere yandınız? …Söylemeyin, elinizi görüyorum.']],
      ['uzun','firm','Aylar.',['sly|Meslektaş. Yalnız dikkat, o aylarda karşınızdaki de sizi bekliyor.']],
      ['kimse','honest','Tam güvenmem kimseye.',['calm|Ben de öyle derdim. Sonra birinin yanında uyuyakaldım. Vücut önce karar veriyor.']]]},
    {id:'invisible',say:['sly|Bir gün görünmez olsanız ne yapardınız?'],pick:[
      ['dinle','joke','Hakkımda ne dediklerini dinlerdim.',['sly|Yapmayın. Ben yapıyorum, dört gün keyfim kaçıyor.']],
      ['uyu','honest','Uyurdum. Kimse bir şey istemez.',['warm|Bunu görünmez olmadan da yapabilirsiniz. “Bugün yokum” demek yeterli.']],
      ['iyilik','kind','Birine gizlice yardım ederdim.',['calm|Onun için görünmez olmanız gerekmiyor. Ama öylesi daha güzel, haklısınız.']]]}],
  echo:{
    secret:{oldu:'calm|“Oldu, pişmanım” demiştiniz sır konusunda. O günden beri size iki şey anlattım. İkisi de hâlâ yerinde duruyor.',olmadi:'sly|“Hiç olmadı” demiştiniz. Araştırdım. Bir tane buldum. Dokuz yaşındaymışsınız, affettim. Şaka. Yüzünüze bakın.',anlat:'joy|“Kime ne anlattığımı unuttum” demiştiniz. Size bir sır verdim geçen gün. Hangisiydi? …Harika.'},
    mask:{ayni:'calm|“Yalnızken de aynıyım” demiştiniz. Kontrol ettim. Doğru. Sıkıldım, sevindim.',daginik:'calm|“Yalnızken daha dağınığım” demiştiniz. Bu akşam masanızı toplayın, beş dakika. Kimse görmeyecek, mesele o zaten.',iyi:'warm|“Yalnızken daha yumuşağım” demiştiniz. Dün bir ere çok yumuşak bir şey söylediniz. Sızıyor galiba. Tutmayın.'},
    trust:{hemen:'calm|“Hemen güvenirim” demiştiniz. Bu hafta biri sizden bir şey istedi mi? Bir gece bekleyip cevap verin.',uzun:'sly|“Aylar” demiştiniz güven için. Benimle kaçıncı aydayız? Saymıyormuş gibi yapıyorum.',kimse:'calm|“Tam güvenmem kimseye” demiştiniz. Şu an sırtınız kapıya dönük oturuyorsunuz. Yüzünüze vurmuyorum, söylüyorum.'},
    invisible:{dinle:'sly|“Ne dediklerini dinlerdim” demiştiniz. Sizin yerinize dinledim. İyi konuşuyorlar. Ayrıntı vermem, şımarırsınız.',uyu:'warm|“Görünmez olsam uyurdum” demiştiniz. Ne zaman gerçekten dinlendiniz en son? Tarih istiyorum.',iyilik:'calm|“Gizlice yardım ederdim” demiştiniz. Geçen gün bir erin matarası kendiliğinden dolmuş. Bakmıyorum size.'}
  },
  me:{low:['calm|Sizi henüz çözmedim. Bu cümleyi yılda bir kurarım.'],mid:['sly|Size yalan söylemeyi bıraktım geçen hafta. Fark etmediniz, demek iyi yalan söylüyormuşum.'],high:['warm|Yakalansam bir isim vermem gerekse, sizinkini vermezdim. Bizde bundan büyük söz yok.'],good:['calm|Yüzde {rate}. Kimse alkışlamadı, kimse görmedi. Tam sevdiğim türden bir hafta.'],bad:['calm|Yüzde {rate}. Ne olduğunu biliyorum. Utanacak bir şey yok, düzeltecek bir şey var.']},
  trait:{honest:['Sizi sorguya çekmek vakit kaybı. Sormadan söylüyorsunuz.'],firm:['Karar verdiğiniz an nefesiniz değişiyor. Duyuluyor.'],kind:['İyiliğinizi saklamaya çalışıyorsunuz. Kötü saklıyorsunuz.'],witty:['En ciddi anınızda şaka yapıyorsunuz. Hangi anların ciddi olduğunu öyle öğrendim.']}
});

add('krause',{
  word:['calm|Kabul ediyorum. Şahit olarak ağaç var.','proud|İki ordunun şerefine. Biri burada, öbürü tepede.'],
  what:['proud|Bir söz? Resmî mi, dostça mı? Benim için ikisi de aynı kâğıda yazılır.','calm|Dinliyorum, General. Yani {rank}.'],
  did:['proud|Dünkü sözünüz yerine gelmiş. Şapkam olsa çıkarırdım. Aldınız onu.','calm|Dün “yaparım” dediniz, olmuş. Alışmaya başlıyorum. Bir esir için tehlikeli.'],
  didnt:['calm|Dün “yaparım” dediniz, olmadı. Hamleyi geri alamazsınız, ama oyun sürüyor.','proud|Dünkü söz düştü. Bir piyon. Piyonla kaybedilen oyun az, piyonu umursamadan kaybedilen çok.'],
  on:{
    up:['proud|{rank}. Kutlarım. Esir düştüğüm ordu büyüdükçe benim de itibarım artıyor.','calm|{rank} olmuşsunuz. Karşı tepede bu gece bir harita yeniden çizilir. Çizen adamı tanırım, sinirlenince kalemi ısırır.'],
    down:['calm|{rank}. Bir hat geri çekilmişsiniz. İkinci hat, birinciden sağlam yapılırsa kuşatan aç kalır.','proud|Rütbe düşmüş. Ben ordumu kaybettim, hâlâ dik oturuyorum. Siz bir basamak kaybettiniz, eğilmeyin.'],
    away:['calm|{gone} gün. Tahtada hamle bekleyen bir oyunumuz var. Taşların üstü tozlandı, dokunmadım.','proud|{gone} gün komutansız bir ordu. Kaçmadım. Düşündüm, kime kaçtığımı söyleyecektim?'],
    sick:['calm|Hastasınız. Esirlerin doktora hakkı var, komutanların da olmalı. Kullanın.','warm|Yatın. Satranç yatakta da oynanır. Hatta orada daha kötü oynuyorum, şansınız artar.'],
    rest:['calm|Dinlenme. Eski bir mareşalimiz “zafer, iyi uyuyanlarındır” derdi. Uyurken kaybetti ama iyi uyudu.','proud|Bugün izin. Kreatin ile diş hariç. Bunu nöbetçilerinizden öğrendim, tekerleme yapmışlar.'],
    both:['calm|İki piyonu birden verdiniz, karşılığında hiçbir şey almadan. Satrançta bunun adı yoktur, çünkü kimse yapmaz.','proud|Kreatin, diş. Kalenin iki kapısı. Benim kalede üç kapı vardı, bir tanesini aşçı açık bırakmıştı.'],
    creatine:['calm|Tozu atlamışsınız dün. Küçük ihmal, büyük fatura. Köprüde öğrendim bunu, sizinki daha ucuz.','proud|Kreatin alınmamış. Karşı tarafta olsam bunu küçük bir zafer diye yazardım rapora. Küçük zaferlere çok sevinirdik.'],
    teeth:['calm|Dün gece diş yok. Dedem generaldi, seksen yaşında ceviz kırardı dişiyle. Savaş hatırası olarak onu anlatırdı.','proud|Diş atlanmış. Bir subayın ilk savaşı aynadadır. Dün gelmemişsiniz savaşa.'],
    english:['proud|Dün İngilizce yok. Biz müttefiklerimizle işaretle anlaşırdık. Sonucu biliyorsunuz, çadırınızda oturuyorum.','calm|Dersi atlamışsınız. İngiliz subaylarla yemekte hep gülümserdim, çünkü ne dediklerini anlamazdım. Meğer benden söz ediyorlarmış.','calm|Dünkü kalıp yapılmamış. Benim esirlikte dil öğrenmeye çok vaktim var. Sizin bir dakikanız yok muydu?'],
    trial:['calm|{clean7} gün dayandınız. {need} gerekiyor. Kuşatmada son günler uzundur, erzağı bölün.','proud|{spare} hata payı kalmış. Kale komutanları bunu askere söylemez, kendisi bilir. Siz de kendiniz bilin yeter.'],
    streak:['calm|{streak} gün. Karşınızda olsam bu noktada elçi yollardım.','proud|{streak}. Bizde bir komutan yirmi gün aynı saatte kalkmıştı, heykelini diktiler. Yirmi birinci gün uyudu.'],
    bad:['calm|Dün {ydone} taş kurtarılmış, {yplan} taştan. Oyun kaybedilmedi. Bu akşam tahtayı düzgün toplayın, yarın yeniden dizersiniz.','proud|Kötü bir gün. Rakibiniz bunu fark ettiyse bugün aynı yerden bastırır. Rakibiniz de sizsiniz, tahmin etmek kolay.'],
    good:['calm|Dün bütün hat ayakta. Bunu izlemek bir general için hüzünlü ve öğretici.','proud|Dün tam. Raporlarımızda sizin için “değişiklik yok” yazardı. En korkutucu iki kelime oydu.'],
    done:['calm|Hepsi tamam. Bizde akşamları konyak içilirdi. Sizde çorba. Çorba daha dürüst.','proud|Bugün mat. Taşları ben toplarım, siz oturun.'],
    night:['calm|{open} kalmış. En iyi savunmalar gece yarısından önce bitirilir. Sonrası umuttur.','proud|Karanlıkta tek bir açık yer yeter. Sizinki {open}. Kapatın, rahat uyuyun, ben de rahat uyurum.'],
    kept:['proud|“{promise}”. Yerine getirilmiş. Bunu imzalı bir antlaşma gibi saklıyorum. İmzalı antlaşmalardan daha uzun dayandı.','calm|“{promise}”, tutuldu. Söz tutan düşman, söz tutmayan dosttan iyidir. Atasözü değil, ben söyledim.'],
    broken:['calm|“{promise}” yapılmamış. Beni üzmek istemediyseniz söylemeyin derim. Ama söylediniz, o da bir şey.','proud|“{promise}”. Hayır, öyle mi. Bizde bunun için üç sayfalık rapor yazılırdı. Siz üç dakikada yapın bitsin.'],
    small:['calm|Bu sabah nöbetçim uyuyakaldı. Tüfeğini tuttum düşmesin diye. Uyanınca ikimiz de bir şey olmamış gibi yaptık.','proud|Margot Hanım bana “general bey” diyor. Kendi ordumda bile bu kadar güzel söyleyen olmadı.','calm|Bir karınca satranç tahtasında fil gibi yürüdü. Çapraz. Yarım saat izledim.','warm|Evden mektup geldi. Köpeğim beni unutmamış. Karım öyle yazmış, nereden biliyorsa.','calm|Bugün haritada kendi köyümü buldum. Valcourt adını yanlış yazmış. Düzeltmedim. Bulunması zor olsun.','proud|Genç bir er bana selam verdi, sonra kızardı. Selamını iade ettim. Usul usuldür.'],
    edge:['calm|Hakkınız kalmamış. Bu, tahtada şah çekilmiş demektir. Panik yok. Tek hamle: korunmak.','proud|{slips} kayıp, sınır {limit}. Böyle günlerde hücum etmem ben. Beklerim, her taşın arkasında bir taş dursun.'],
    near:['proud|{nextRank}. Yakınmış. Son hamleden önce el titrer. Eli cebe koyun, düşünün, sonra oynayın.','calm|{nextRank} olmanıza az kalmış. Bir düşman olarak endişeliyim. Bir misafir olarak pasta umuyorum.'],
    record:['proud|{streak} gün. Rekorunuz. Karşı tepeden bunu görseydik barış teklif ederdik.','calm|En uzun seriniz bu, {streak}. Ağacın altına bir taş da sizin için koydum. Beyaz.'],
    back:['calm|Bir gün geri, bir gün ileri. Kaybedilen mevzi ertesi gün geri alınırsa tarihe geçmez. En iyisi de budur.','proud|Evvelki gün açık verdiniz, saldırı hazırlığı bitmeden kapattınız. Sizden bu yüzden nefret ederdik.'],
    long:['calm|{since} gün konuşmadık. Bir esir için gün uzundur. Neyse ki Dupin uğradı, uyumaya.','proud|{since} gün. Hamle sizdeydi. Düşünüyordunuz sanıyorum.'],
    skip:['calm|“{skip}”. {skipOf} kerede {skipN} kere boş bırakılmış. Bir mevzi sürekli boşalıyorsa oraya yanlış adam konmuştur. Ya da yanlış saat.','proud|“{skip}” kapınız açık duruyor. Kuşatmacı olarak söylüyorum, ilk oraya giderdim.'],
    badday:['proud|Bugün {badDay}. Biz sizi haftalarca izledik, {badDay} günü hep gevşerdiniz. Yüzde {badDayRate}. Kusura bakmayın, not almışız.','calm|{badDay} zayıf gününüz. Zayıf günde kale komutanı surlarda yürür, görünür olur. Siz de kendinize görünün.'],
    monday:['calm|Pazartesi. Tahtayı yeniden dizdim. Geçen haftanın oyunu bitti, kazanan kim, kimse hatırlamıyor.','proud|Hafta başı bizde tören olurdu. Üç saat. Askerlerin yarısı bayılırdı. Siz kısa tutun.'],
    sunday:['calm|Pazar. Bir taş daha koymadım bu hafta. Saymayı bıraktım galiba. Siz sayın: yüzde {rate}.','proud|Haftanın sonu. {weekDone} mevzi tutulmuş, {weekPlan} mevziden. Bir general buna “iyi hafta” der, sonra kötü yanını sorar.'],
    vow:['calm|Bana yemininizi okudular. “{vow}” Bizimki kırk iki satırdı, kimse sonunu dinlemezdi. Sizinki daha tehlikeli.'],
    study:['calm|Dün okumuşsunuz. Kuşatmadan kurtulmanın bir yolu da odur, surların içinde genişlersiniz.']
  },
  air:{
    winter:['calm|Bizim kışlar daha serttir. Bunu övünmek için söylüyorum, üşürken.','proud|Kar iki orduyu da beyaz yapıyor. Kışın düşmanlık zorlaşıyor, kimse kimi gördüğünü bilmiyor.'],
    spring:['calm|Köprünün altından su yükselmiştir şimdi. Benim köprünün.','warm|Ağaç çiçek açtı. Taşların üstüne döküldü. Toplamadım.'],
    summer:['calm|Yazın bizim karargâh göl kenarına taşınırdı. Savaş üç ay beklerdi. Medenî insanlardık.','proud|Ceketimi çıkardım. Bir esirin küçük özgürlükleri.'],
    autumn:['calm|Sonbahar satranç mevsimidir. Dışarısı ıslak, içerisi uzun.','Yapraklar tahtanın üstüne düşüyor. Biri vezirimi örttü. O oyunu kaybettim, yaprağı suçladım.'],
    dawn:['calm|Erken kalkıyorsunuz. Karşı tepeden de görürdük, ilk sizin ateşiniz yanardı.','proud|Günaydın. Esirler erken uyanır, kapı sesine alışırlar. Kapı yok burada, yine de uyanıyorum.'],
    night:['calm|Gece ateşleri buradan sayıyorum. Kendi tarafımdan sayardım eskiden. Aynı ateşler.','warm|Uykum gelmedi. Bir hamle düşünüyorum. Üç gündür aynı hamle.']
  },
  to:{
    honest:['calm|Teşekkür ederim. Bu cümle için elçiler haftalarca yol yapardı.','proud|Açık konuştunuz. Zayıf taş saklanınca düşer, gösterilince korunur.'],
    excuse:['calm|Bunu kaleme alalım. Benim eski kâtibim bayılırdı böyle cümlelere.','proud|Tanıdık. İkinci amcam böyle konuşurdu. Üç eyalet kaybetti.'],
    firm:['calm|Peki. Hamlenizi gördüm, bekliyorum.','proud|Bunu söyleyen adamın karşısında köprü tutmak istemezdim. Tuttum, sonuç ortada.'],
    lie:['calm|Sizin gözcüleriniz bana gerçeği söylüyor. Siz de söyleyin, kısa sürer.','stern|Bir esire yalan söylemek ucuzdur. Kendinize yakıştırmayın.'],
    joke:['joy|Hah! Bunu çevirmem lazım. Üç gün sürer. O zaman bir daha gülerim.','warm|Gülmek burada bulaşıcı. Bizde bulaşıcı olan başka şeydi.'],
    grim:['calm|Bu şakayı yenilgi gecelerinde yapardık. Siz yenilmediniz.','proud|Karanlık. Bizim taraftan sayılırsınız bu cümleyle.'],
    proud:['proud|Hakkınız. Gurur, hesabı ödenmişse güzel durur.','calm|Evet. Şimdi arkanıza bakın, kanat boş kalmasın.'],
    humble:['calm|Böyle konuşan galibe teslim olmak kolaydı. Belki de o yüzden kaçmadım.','warm|Bizde bu cümle ders kitabına girerdi. Kimse uygulamazdı.'],
    cut:['calm|Taş feda etmek. Oyunun en zor dersi. Kötü taşı değil, işe yaramayanı feda edin.','proud|Az mevzi, sağlam mevzi. Köprümde bunu bilseydim üç köprü birden tutmaya kalkmazdım.'],
    kind:['calm|İyiyim. Esaretin en garip yanı bu.','warm|Bugün köyümün kokusunu duydum gibi oldu. Ekmekmiş. İyiyim.'],
    hard:['proud|Esirin raporu: çorba sıcak, nöbetçi genç, moral {morale}. Fazlasını söylemem, haysiyet meselesi.','calm|Tepeden bakmıyorum artık, içindeyim. Moral {morale}. İçeriden daha iyi görünüyor.']
  },
  hub:['calm|Oturun. Bu iskemle zaferden değil, Petit’den. Kirası var.','proud|Sorunuzu bekliyorum. Beklemekte iyiyimdir, bir köprü dolusu tecrübem var.'],
  bye:['calm|Güle güle. Ben buradayım. Bu cümle bende gerçek anlamıyla.','proud|Hamlenizi düşünün. Fil tehlikede.','warm|İyi günler {call}. Düşmanınız size iyi günler diliyor, tuhaf bir savaş.'],
  asks:[['Beni karşı tepeden izlerken ne gördün?',f => ['Her sabah aynı saatte kalkan bir ordugâh. Önce bunun bir oyun olduğunu sandık.',f.streak >= 5 ? 'proud|Şimdi içerden sayıyorum: {streak} gün üst üste. Oyun değilmiş.' : 'calm|Ara sıra bozulurdu düzen. O günlerde umutlanırdık. Ertesi gün yine kurulurdu, en çok o yorardı bizi.',f.falls ? 'calm|{falls} kere düştüğünüzü de gördük. Kutladık. Her seferinde erken kutlamışız.' : 'calm|Düştüğünüzü görmedik. Bekledik. Uzun bekledik.']]],
  tip:['calm|Karar vermeden önce ellerinizin üstüne oturun. Satranç ustam böyle yapardı. Kötü hamlelerin yarısı el boş olduğu için oynanır.','proud|Kaybettiğiniz oyunu yazın. Kazandığınızı yazmayın, o sizi aptallaştırır.','calm|Rakibinizin en sevdiği yol neyse oraya engel koyun. Rakibiniz gece atıştırması ise mutfağın ışığını söndürün.','warm|Haftada bir akşam hiçbir işe yaramayan bir şey yapın. Biz taş dizerdik. Generaller, taş dizerdik.','calm|Bir işi bitirmek için son tarihi başkasına söyleyin. İnsan kendine karşı cömerttir, başkasına karşı utanır.'],
  tale:['calm|Bir ateşkes günü iki ordu aynı nehirde yıkandı. Üniformalar kıyıda karıştı.|Ertesi gün iki er yanlış orduda uyandı. Kimse fark etmemiş, yemekleri beğenip kalmışlar.','proud|Bizim karargâhta savaş planını oylamayla seçerlerdi. Dört amca, dört plan, dört oy.|Sonunda ortalamasını aldılar. Ordu tam ortadaki bataklığa girdi.','calm|İlk satranç ustam kör bir saatçiydi. Taşlara dokunmadan oynardı.|Bir gün hile yaptım, bir taş çaldım. “O kale soğuk elliydi” dedi, “seninki sıcak, geri koy.” Geri koydum.','warm|Karıma evlenme teklif ederken bir topçu ateşi başladı. Bağırarak tekrar ettim. “DUYDUM” diye bağırdı, “EVET!”|Bütün hat duymuş. Karşı taraftan alkış geldi. O zamanlar savaşlar böyleydi.'],
  view:{
    morel:['calm|Çavuşunuz bana ilk gün battaniye getirdi, tek kelime etmeden. Bizde esire battaniye için dört imza gerekir.'],
    luc:['warm|Küçük trampetçi bana bizim marşın üçüncü kıtasını sordu. Hatırlayamadım. Utandım. Birlikte uydurduk.'],
    dupin:['joy|Dupin beni nöbette bekliyor, güya. Dün ben onu bekledim, üstünü de örttüm.'],
    margot:['warm|Margot Hanım tabağıma fazla koyuyor. “Düşman da acıkır” diyor. Bunu bir antlaşma maddesi yapmalı.'],
    renaud:['calm|Doktorunuzun elleri çok sakin. Yaramı dikerken bana eşinizin adı ne diye sordu. Söylerken bitirmişti.'],
    petit:['Petit benden iskemle kirası alıyor, sonra gizlice yastık koyuyor. Muhasebesini anlamadım, niyetini anladım.'],
    valcourt:['proud|Valcourt iyi oynuyor. Kaybedince üç dilde susuyor. Almancası ilerledi, fiili hâlâ yanlış yere koyuyor.'],
    etienne:['calm|Sancaktarınız benim sancağımın nerede olduğunu sordu. “Müzede” dedim. “İyi bakıyorlar mı” dedi. Kimse sormamıştı bunu.'],
    armand:['joy|Armand bana düello teklif etti, sonra şarap getirdi, sonra düelloyu unuttuk. Mükemmel bir düşman.'],
    lambert:['calm|Lambert yirmi yıl önce şapkamı vurmuş. Tarihi, mesafeyi, rüzgârı söyledi. Şapkayı da ben söyledim. Çok güldük.'],
    sylvie:['calm|Madam Arnaud kapıyı dört kere açık bıraktı. Dördünü de gördüm. Beşincisinde teşekkür edeceğim.'],
    jacques:['warm|İhtiyar satrançta hile yapıyor. Austerlitz’de de karşı karşıyaymışız. O kazanmış. Hileyi bu yüzden mazur görüyorum.']
  },
  gossip:['proud|Nöbetçilerim beni sayıyor her akşam. Bir kişiyim. Dün iki kere saydılar.','calm|Biri tahtamdaki veziri oymuş, yenisini koymuş, atın yediği şahın yanına. Tahtadan. İmzasız. Trampet değneği tahtasından.','joy|Dupin bana Fransızca atasözü öğretiyor. Hepsi uydurma. Valcourt’a söyledim birini, yarım saat kaynağını aradı.','calm|Armand’la Valcourt yine tartıştı. Sonra aynı matarayı paylaştılar. Bizde tartışanlar ayrı ordular kurardı.'],
  chat:[
    {id:'hamle',say:['proud|Bakın tahtaya. Beyaz oynar, üç hamlede kazanır. Üç gündür bulamıyorum.'],pick:[
      ['mind','Veziri feda et.',{skill:'mind',hard:2,yes:['joy|Vezir… sonra at… mat! Üç gün! Ben veziri korumaya çalışıyordum! Hep öyle yaparız!'],no:['calm|Vezir gitti, mat gelmedi. Ama cesaretinizi not ettim. Üç gün daha.']}],
      ['focus','Dur, sessizce bakalım. On dakika.',{skill:'focus',hard:1,yes:['warm|Sekizinci dakikada gördünüz. Ben görmüştüm galiba, söylemenizi bekledim. Hayır, görmemiştim.'],no:['calm|On dakika baktık. Tahta da bize baktı. Güzel bir sessizlikti yine de.']}],
      ['joke','Siyaha geç.',['joy|Hah! Bütün ordumuzun aklına gelmeyen çözüm!']]]},
    {id:'takas',say:['calm|Üçüncü teklif geldi. Bu sefer sizin iki eriniz karşılığında beni istiyorlar. İki er, bir general. Kurlar düşmüş.','İki er önemli. Gitmem gerekiyor olabilir.'],pick:[
      ['honest','Erlerimi isterim. Ama seni de özlerim.',['warm|İkisini de söylediniz. …Bir şey düşündüm. Erleri mektupla isteyelim. Karşı komutan bana eski bir borçludur.']],
      ['charm','Ben konuşurum, erler gelir, sen kalırsın.',{skill:'charm',hard:2,yes:['joy|Bir sandık şarap ve bir özür mektubu karşılığında geldiler! Özrü ben yazdım! Üç nüsha!'],no:['calm|Kabul etmediler. Ama erler de iyi, kendileri mektup yazmış. Aşçımız değişmiş, memnunlarmış.']}],
      ['firm','Karar senin. Kapı açık.',['calm|Kapı hep açık. O yüzden zor zaten.']]]},
    {id:'yenilgi',say:['calm|Gençlere yenilgiyi anlatmamı istediler. Bir saat. Ne anlatacağımı biliyorum, nasıl bitireceğimi bilmiyorum.'],pick:[
      ['honest','“Ertesi sabah uyandım” diye bitir.',['warm|Evet. Öyle oldu çünkü. Kahvaltı vardı. Kimse kahvaltı olacağını söylemiyor.']],
      ['joke','“Şarap da kötüydü” diye bitir.',['joy|Güldüler! Sonra sustular! İkisi arka arkaya, tam istediğim gibi!']],
      ['firm','Ne öğrendiysen onu söyle, bir cümle.',['calm|“Beklemeyin, sorun.” Üç kelime. Bir saatlik konuşma üç kelimeye indi.']]]},
    {id:'kizi',say:['calm|Kızım on altı olmuş. Mektupta “baba, düşmanlar nasıl insanlar” diye soruyor.','Üç kâğıt yırttım.'],pick:[
      ['kind','“Çorbamı üflüyorlar” yaz.',['warm|Yazdım. Altına bir de “biri vezirimi oydu” yazdım. Anlar o.']],
      ['joke','“Uykulu” yaz.',['joy|Dupin’i çizdim yanına! Horlarken! Kızım çok güler buna!']],
      ['honest','Doğrusunu yaz, kızsa bile.',['calm|“Bize benziyorlar” yazdım. En zor cümle buydu. Şimdi bütün savaşı açıklamam gerekecek.']]]},
    {id:'cephe',say:['proud|Söyleyin bakalım, bir general olarak soruyorum: şu ara kaç cephede birden savaşıyorsunuz?'],pick:[
      ['honest','Fazla cephede.',['calm|Birini kapatın. Barış yapın, ateşkes yapın, ne yaparsanız yapın. İki cephe bizi bitirdi, dörtte kimse kalmaz.']],
      ['firm','Bir. Gerisi bekliyor.',['proud|Bunu bilseydim karşınıza çıkmazdım.']],
      ['joke','Bir cephe var, o da mutfak.',['joy|En zorlu düşman! Gece saldırır, sessiz gelir, iz bırakır!']]]},
    {id:'taslar',say:['calm|Ağacın altındaki taşları bugün topladım. Yüz on iki tane. Dereye attım.','Artık gün saymıyorum. Bunun iyi bir şey olduğundan emin değilim.'],pick:[
      ['kind','Alışmak kötü bir şey değil.',['warm|Değil. Ama insan alıştığını kendine geç söylüyor.']],
      ['honest','Evi unutmaktan mı korkuyorsun?',['sad|…Evet. Yüzlerini değil. Seslerini. Bu akşam yazacağım, bana seslerini yazsınlar.']],
      ['joke','Dere tıkanmıştır.',['joy|Tıkandı! Lambert geldi, ölçtü, bana ceza yazdı!']]]}
  ],
  story:[
    {open:'Rövanşa hazır mısın?',say:['proud|Aylardır hazırım. Dizdim bile. Bu sefer siyah sizde.','calm|Oynarken konuşalım. Köprüyü düşünüyorum. O gece ikinci emri beklerken karşı kıyıda bir ışık gördüm. Sizin ışığınız. Çalışıyordunuz.','“O uyumuyorsa ben de uyumam” dedim. Bütün gece birbirimizi uyanık tuttuk. Haberiniz yoktu.'],
      pick:[['mind','Şah. Konuşurken dikkatin dağıldı.',{skill:'mind',hard:2,yes:['joy|Mat! Yine mat! Hikâyeyi bitirtmediniz bile! Bir general daha teslim oluyor!'],no:['proud|Güzel denemeydi. Kaleniz açıkta. Kale hep unutulur, söylemiştim. Mat.']}],['kind','O gece yalnız değilmişsin.',['warm|Değilmişim. Düşmanım vardı. Bazen o da yeter.']],['joke','Işık Dupin’indi, yakıp uyumuş.',['joy|Hayır! …Olabilir mi? Bütün gece Dupin’e mi direndim ben!']]]},
    {open:'Kapı açık. Neden hâlâ buradasın?',say:['calm|Dün kapıdan çıktım. Yola kadar yürüdüm. Kimse durdurmadı. Nöbetçi el salladı.','Yolun ortasında durdum. Sol taraf eve gidiyor. Sağ taraf bu ordugâha. İkisinde de beni bekleyen biri vardı, otuz yıldır ilk defa.','warm|Karıma yazdım: gelin. Burada küçük bir ev var, Margot Hanım’ın köyünde. Savaş bitince. Cevap geldi, tek kelime, bağırarak yazılmış: “EVET!”'],
      pick:[['kind','Komşumuz oluyorsun yani.',['warm|Düşmandan komşuya. Haritalarda bunun rengi yok. Valcourt’a söyleyin, bir renk bulsun.']],['joke','Kirayı Petit mi alacak?',['joy|Sözleşme hazır! On dört sayfa! Yastık dahil!']],['firm','Kılıcını geri veriyorum.',['proud|…Kabul ediyorum. Duvara asacağım. Size karşı bir daha çekilmeyecek, bu yazılı olsun.']]]}],
  quiz:[
    {id:'retreat',say:['Bir general için zor soru, size de soruyorum: ne zaman vazgeçmek gerekir?'],pick:[
      ['asla','proud','Asla.',['proud|Köprüde ben de öyle dedim. Manzarası güzeldi.']],
      ['zarar','firm','Kazandırdığından çok götürünce.',['calm|Bunu bir kâğıda yazıp her yıl başında okusanız yeter.']],
      ['bilmem','honest','Bilmiyorum, hep geç kalıyorum.',['warm|Herkes geç kalır. Geç kaldığını fark eden, bir sonrakinde bir gün erken davranır.']]]},
    {id:'respect',say:['Rakibinizde en çok neye saygı duyarsınız?'],pick:[
      ['sabir','firm','Sabrına.',['calm|O zaman aynı şeye saygı duyuyoruz. Bizi yenen de buydu.']],
      ['zeka','proud','Zekâsına.',['proud|Kibarsınız. Üstüme alındım.']],
      ['nezaket','kind','Kaybedince nasıl davrandığına.',['warm|Bana bakmayın öyle. …Teşekkür ederim.']]]}],
  echo:{
    enemy:{ben:'calm|“En büyük düşmanım kendim” demiştiniz. Saati kaçta demiştim. Buldunuz mu saatini? Oraya nöbetçi koyun.',oyalanma:'proud|“Ekran, oyalanma” demiştiniz. Bu hafta kaç mevzi kaybettiniz ona? Karşı taarruz için telefonu başka odada bırakmak yeter.',yok:'calm|“Düşmanım yok” demiştiniz. Ben de aday olmayı düşündüm. Sonra vazgeçtim, iyi anlaşıyoruz.'},
    win:{bosluk:'warm|“Sevinç, sonra boşluk” demiştiniz kazanınca. O boşluğu ben de bilirim. Son zaferimden sonra üç gün çorap katladım.',sevinc:'joy|“Bağırmak istiyorum” demiştiniz. Bugün bağırdınız mı? Karşı tepe sessizdi, merak ettim.',siradaki:'calm|“Sıradakini düşünürüm” demiştiniz. Bir akşam durun demiştim. Durdunuz mu? Sanmıyorum.'},
    retreat:{asla:'proud|“Asla vazgeçmem” demiştiniz. Bugün listenizde bir köprü var mı, boşuna tuttuğunuz?',zarar:'calm|“Götürdüğü kazandırdığını geçince” demiştiniz. O ölçüyle bakın, bu ay neyi bırakmalıydınız?',bilmem:'warm|“Hep geç kalıyorum” demiştiniz vazgeçmekte. Bu hafta bir şeyi bir gün erken bırakın. Küçük bir şeyi. Antrenman sayılır.'},
    respect:{sabir:'calm|“Sabır” demiştiniz rakipte saygı duyduğunuz şeye. Dün Valcourt’a iki saat bir hamle bekledim. Sizi düşündüm.',zeka:'proud|“Zekâ” demiştiniz. O günden beri daha iyi oynuyorum. İltifatın askerî değeri küçümseniyor.',nezaket:'warm|“Kaybedince nasıl davrandığına” demiştiniz. Dün İhtiyar’a yenildim, tahtayı kendim topladım. Sizin için.'}
  },
  me:{low:['calm|Sizi haritadan tanırdım. İnsan haritadan farklıymış, daha gürültülü.'],mid:['calm|Sizinle savaşmak zordu. Konuşmak kolaymış. Sırayı ters yapmışız.'],high:['warm|Kızım bir gün size benzeyen birinin emrinde olsa uykum kaçmaz.'],good:['calm|Yüzde {rate}. Raporu karşı tepeye yollasak bu ay kimse kıpırdamaz.'],bad:['proud|Yüzde {rate}. Bir haftalık gedik. Tuğla sizde, harç sizde, ben yalnızca gördüğümü söylüyorum.']},
  trait:{honest:['Zayıf yerinizi bana söylediniz. Bir düşmana. Ya çok saf ya çok güçlü olmak lazım.'],firm:['Emir verince ikinci cümle kurmuyorsunuz. Bizde ikinci cümle hep “ama” ile başlardı.'],kind:['Bana köpeğimin adını sordunuz. Sorguda hiç sorulmayan soru.'],witty:['Şakanız bizim marştan iyi. Sözlerini değiştirelim.']}
});

add('jacques',{
  word:['calm|Tamam evlat. Tuttum onu.','warm|Söz dedin, bitti. Bizde kâğıt yoktu, söz vardı.'],
  what:['calm|Söz mü vereceksin? Dur, pipomu ağzımdan çıkarayım. Ayıp olur.','Neye söz? Kısa söyle, uzun sözün ucu kaçar.'],
  did:['warm|Dünkü sözünü tutmuşsun evlat. Belli oluyordu yürüyüşünden, sormadım bile.','calm|Dün dediğini yapmışsın. Güzel. Bunu kırk yıl üst üste yap, sonra otur benim yanıma.'],
  didnt:['calm|Dünkü söz kalmış. Yağmur yemiş ekmek gibi. Atma, kurut, bugün ye.','stern|Dün “yaparım” dedin. Hım. Ben de bir kere nöbette uyumuştum. Bir kere.'],
  on:{
    up:['warm|{rank} demek. Gel otur, pipomdan bir nefes çek. Yok, vazgeçtim, öksürürsün.','proud|{rank}. Seni ilk gördüğümde çizmenin bağı çözüktü. Bak şimdi. …Yine çözük, bağla.'],
    down:['calm|{rank} olmuşsun. Olsun. Ayağın aynı ayak, yol aynı yol. Yalnız biraz daha geriden bakacaksın manzaraya.','warm|İndirdiler ha. Beni on yılda üç kere indirdiler. Üçünde de aynı kazandan çorba içtim.'],
    away:['warm|{gone} gün. Ateşini söndürmedim. Odununu Dupin taşıdı, yemin ederim taşıdı, ben de inanamadım.','calm|{gone} gündür yoksun. Sormuyorum nerede diye. Döndün, çizmeni kapının önüne koy.'],
    sick:['warm|Hastaymışsın. Sıcak dur, çok konuşma, çorbanı bitir. Doktor aynı şeyi Latince söylüyor.','calm|Yat evlat. Ordu bir gün sensiz de yürür. Yürümezse zaten ordu değildir.'],
    rest:['calm|Boş günün kıymetini bil. Biz Smolensk yolunda bir boş gün için üç gümüş verirdik, satan yoktu.','sly|Dinleniyorsun ha. Ben de. Aramızdaki fark, ben bunu işten sayıyorum.|Tozunu iç, dişini fırçala yine de.'],
    both:['stern|İkisini de bırakmışsın dün. Muhafızda iki düğmesi açık gezen adama “yatağını özlemiş” derlerdi.','calm|Kreatin, diş. İkisi de gitmiş. Kızmıyorum. Bugün önce onları yap, sonra kahvaltı. Sıra böyle olursa unutulmaz.'],
    creatine:['calm|Tozun kalmış dün. Ben ilacımı pipomun yanına koyuyorum. Pipomu hiç unutmadım çünkü.','stern|Kreatin yok dün. Küçük şey deme evlat. Koca Moskova’yı küçük bir şey yaktı, bir kıvılcım.'],
    teeth:['calm|Dişini bırakmışsın dün. Şu elmayı görüyor musun? Üç yıldır bakıyorum ona. Isıramıyorum.','stern|Akşam diş yok. Altmışında dört dişle gülmek nasıl oluyor, bak: işte böyle.'],
    english:['stern|Dün dersini yapmamışsın evlat. Bir keresinde bir İngiliz’le aynı matarayı paylaştım. İki kelime bilsem adını sorardım. Hâlâ aklımdadır.','calm|Dünkü kalıp kalmış. Bu yaşta zor giriyor kafaya. Sen erken davran, her gün bir tane.','stern|İngilizce yok dün. Muhafız nöbetini bir dakika eksik tutmaz. Senin nöbetin zaten bir dakika.'],
    trial:['calm|Savunma. {clean7} gün durdun yerinde. Durmak yürümekten zordur, yürürken manzara değişir hiç olmazsa.','warm|{need} gün lazımmış, {spare} yanlış hakkın varmış. Hakkını kullanma, sakla, torununa anlatırsın.'],
    streak:['calm|{streak} gün. Artık kimse “yaptın mı” diye sormuyor sana. En iyi yer orasıdır.','warm|{streak} gün evlat. Ayak yolu öğrenmiş. Kafanı boş bırak, ayağın götürür.'],
    bad:['calm|Dün {ydone} iş yapmışsın. Az. Ama sıfır değil. Rusya’dan sıfırla dönenleri de gördüm, dönmediler.','warm|Kötü gün geçirmişsin. Gel, bir şey söyleme. Ateşe bak biraz. Geçiyor.'],
    good:['calm|Dün iyiymiş. İyi günün ardından erken yatılır, eskiler bilir. Sen de bil.','warm|Dün hepsini yapmışsın. Pipomu iki kere doldurdum. Birincisi alışkanlık, ikincisi sana.'],
    done:['calm|Bitti demek. Çizmeni çıkar. Ayağını ateşe uzat. Şimdi hiçbir şey deme. Hah. Bu.','sly|Erken bitirmişsin. Gençken ben de bitirirdim, sonra yeni iş çıkarırdım başıma. Çıkarma.'],
    night:['calm|Geç oldu evlat. {open} kalmış. Yap, gel, ateş daha sönmedi.','warm|{open} seni bekliyor, yatak da seni bekliyor. Önce kısa olana git.'],
    kept:['calm|“{promise}”. Yapmışsın. Pipomun yanından aldım sözünü, sana geri veriyorum. Temiz.','warm|“{promise}” dedin, oldu. Mathieu da öyleydi. Az söylerdi, olurdu.'],
    broken:['calm|“{promise}” kalmış. Pipomun yanında duruyor hâlâ. Toz tutmasın.','stern|“{promise}”. Evlat, ben yaşlıyım, unuturum. Sen gençsin, senin unutmaya hakkın yok.'],
    vow:['warm|“{vow}” O cümleyi yılda bir kere yüksek sesle söyle. İnsan kendi sesinden duyunca şaşırıyor.'],
    small:['sly|Bastonumu Dupin saklamış, yürüyeyim diye. Yürüdüm de. Gidip kulağını çektim.','calm|Eskiden günü kilometreyle sayardık. Şimdi çorbayla sayıyorum. İkisi de doğru.','warm|Bir çocuk bana “dede, savaşta korktun mu” dedi. “Hâlâ” dedim. Rahatladı.','calm|Dört dişimden biri sallanıyor. Üç kalacak. Üçüyle de ıslık çalınıyor, denedim.','joy|Krause’ye hile yapmayı öğretiyorum. Yapamıyor. Kaşı oynuyor.','calm|Pipomun ağzı aşınmış. Yirmi yıldır aynı yeri ısırıyorum. İnsan da böyle aşınıyor, aynı yerden, güzelce.'],
    edge:['stern|Bugün adımına dikkat evlat. Hakkın bitmiş. Buzun üstünde yürür gibi, küçük küçük, durmadan.','calm|Kenara gelmişsin. Ben kenarda çok durdum. Kural şu: aşağı bakma, yanındakine bak.'],
    near:['warm|{nextRank} olacakmışsın yakında. Bekle, apoletin yerini şimdiden sileyim.','sly|{nextRank}. Az kalmış. Moskova’nın kubbelerini görünce koşanlar oldu. Daha iki gün varmış. Yürü evlat, koşma.'],
    record:['warm|{streak} gün. Hiç bu kadar uzun yürümemişsin. Dön bir bak arkana. Bir kere. Tamam, yeter.','calm|En uzunu buymuş, {streak}. Bizde böyle günlerde fazladan bir ekmek verirlerdi. Al, yarısı senin.'],
    back:['warm|Evvelki gün düşmüşsün, dün kalkmışsın. Eski muhafızın bütün sırrı bu, başka sır yok. Uzun kitaplar yazdılar üstüne.','calm|Bir gün yattın, bir gün kalktın. Yatanı kimse yazmaz, kalkanı da yazmazlar. Ben gördüm ama.'],
    long:['warm|{since} gündür gelmedin yanıma. Yaşlılar gün saymaz derler. Yalan. En çok biz sayarız.','sly|{since} gün oldu. Ölmüş müyüm diye bakmaya mı geldin? Ölmedim. Otur.'],
    skip:['calm|“{skip}” demişler, {skipOf} kerede {skipN} kere atlamışsın. Çizmenin vurduğu yer orası. Ya çizmeyi genişlet ya çorabı kalınlaştır, ama yürü.','stern|“{skip}” hep kalıyor. Evlat, insan her gün aynı taşa takılıyorsa taş suçsuzdur.'],
    badday:['calm|Bugün {badDay}. Senin ayağın bugün ağırlaşıyormuş. Benimki yağmurda. Bilince yola erken çıkarsın, olur biter.','warm|{badDay} günleri zorlanıyorsun. Bugün akşam yanıma gel, ne yaptığını anlat. Anlatacak bir şey olsun diye yaparsın.'],
    monday:['calm|Pazartesi. Yine baştan. Güzel yanı da bu ya, yine baştan.','sly|Pazartesi herkes dertli. Ben kırk yıldır pazartesi görüyorum, hiçbiri beni öldürmedi.'],
    sunday:['calm|Pazar. Yedi gün geçti, yüzde {rate}. Rakamı unut şimdi. En iyi hangi gündü, onu anlat bana.','warm|Pazar günü pipomu temizlerim. Sen de bir şeyini temizle evlat. Masanı, çantanı, içini.'],
    gym:['sly|Dün ağır kaldırmışsın. Biz top çekerdik çamurda, adına da spor demezdik. Seninki daha güzel, kimse ateş etmiyor.'],
    study:['calm|Dün okumuşsun. Ben harfleri otuzumda öğrendim, Mathieu’nun mektuplarını okuyabilmek için. Geç değilmiş.']
  },
  air:{
    winter:['calm|Kar yağınca konuşasım gelmiyor evlat. Yanımda dur yeter.','stern|Kışın ayağını kuru tut. Bunu üç kere söylerim. Ayağını kuru tut. Ayağını kuru tut.'],
    spring:['warm|Yine bahar. Kaçıncı, bilmiyorum. Hepsine şaşırıyorum.','sly|Bacağım baharı benden önce duyuyor. Dans edecek neredeyse, bırakmıyorum.'],
    summer:['calm|Sıcakta gölgeyi genç olana bırakmam. Yaşlılığın tek rütbesi bu.','Yazın uzun yürürdük, geceleri. Yıldızlara bakıp uyurduk yürürken. Yürürken uyunur, inan.'],
    autumn:['calm|Yaprak dökülüyor. Kimse ağaca “başarısız” demiyor.','warm|Bu havada kestane iyi gider. Margot’nun cebinde var, sormadan alınmaz.'],
    dawn:['calm|Gün ışıyor. Kırk yıl ilk ışığı gözledim, “bugün de varız” derdim. Hâlâ diyorum.','warm|Erken kalkmışsın. Gel, kahve var. Kötü ama sıcak.'],
    night:['calm|Son odunu atıyorum. Bunu bitirince yatarız.','warm|Bu saatte eskiler gelir akla. Kötü değil. Oturur, giderler.']
  },
  to:{
    honest:['calm|Hah. Böyle söyle. Üstüne bir şey koyma.','warm|Aferin evlat. Bunu demek için ben kırk yaşımı beklemiştim.'],
    excuse:['sly|Güzel bahane. Bende de vardı ondan, 1809’da, eskittim.','stern|Bahane soğukta yakılmaz, ısıtmaz da.'],
    firm:['calm|İyi. Git yap, sonra gel anlat, ben burayı beklerim.','warm|Bu sesi Mathieu’dan bilirim. Yaparsın sen.'],
    lie:['calm|Evlat. Bir daha söyle. Bu sefer doğrusunu.','stern|Dört dişim var, dördüyle de gülmedim.'],
    joke:['joy|Hah hah! Öksürttün beni! Doktor kızacak!','warm|Gençliğim geldi aklıma. Kötüydü şakan, güzeldi.'],
    grim:['calm|Biz de öyle gülerdik. Üşümemek için.','calm|Tamam. Güldük. Şimdi söyle, ne var?'],
    proud:['calm|Övün evlat, bir pipo boyunca. Sonra bitir.','sly|Hım. Aynada boyun uzamış senin.'],
    humble:['calm|Bunu diyebilen tepeden düşmez. Düşse de canı yanmaz.','warm|Mathieu’ya benzedin şimdi.'],
    cut:['calm|Bırak gitsin. Elin boşalınca tutacak bir şey bulursun.','sly|Ben kırk yılda üç şey tuttum: pipo, kaşık, söz. Yetti.'],
    kind:['warm|İyiyim evlat. Sorulan adam iyidir.','calm|Bugün kalktım. Bu yaşta kalkmak rapora girer.'],
    hard:['calm|Muhafız yerinde, ateş yerinde, bacak yerinde değil. Moral {morale}.','sly|Rapor mu? Güneş doğdu. Moral {morale}. Çorba tuzsuz. Yaz.']
  },
  hub:['calm|Sor. Yaşlıya soru sormak bedavadır, susturmak pahalı.','sly|Dinliyorum. Gözüm kapalı ama dinliyorum.'],
  bye:['calm|Hadi evlat. Ateş burada.','warm|Git, yap, dön. Hayat zaten bu kadar.','sly|Giderken şu bastonu uzat. Yok, sen git, ben alırım. Alamam. Uzat.'],
  asks:[['Sence yaşlanınca bugünü hatırlar mıyım?',f => ['calm|Günü hatırlamazsın evlat. Ben Austerlitz’in sabahını hatırlarım, öğlenini hatırlamam.',f.streak >= 7 ? 'warm|Ama “o zamanlar her sabah kalkardım” dersin. {streak} gün böyle geçmiş. İnsan huyunu hatırlar, gününü değil.' : 'calm|Ama nasıl biri olduğunu hatırlarsın. O da böyle sıradan günlerde belli oluyor.','sly|Beni de hatırla. Biraz uzun boylu hatırla.']]],
  tip:['calm|Yorulunca kararı değil, adımı küçült. Biz Rusya’dan öyle döndük. Bir ağaç, bir ağaç daha.','warm|Haftada bir yaşlı birine uğra. Aynı hikâyeyi anlatır, sen yine dinle. Her seferinde başka yerinden öğreniyorsun.','sly|Bir şeyi unutmak istemiyorsan, zaten unutmadığın bir şeyin yanına koy. Pipo, ilaç. Bu kadar.','calm|Sinirliyken mektup yazma, söz verme, at alma. Üçüncüsünü Armand yaptı.','warm|Akşam yatarken o gün iyi giden bir şeyi söyle, yüksek sesle. Çadırda yalnızsan daha iyi, utanmazsın.'],
  tale:['calm|Berezina’da bir adam sırtında saat taşıyordu, koca duvar saati. “Niye” dedik. “Karıma söz verdim” dedi.|Köprüden geçti. Saat duruyordu, adam yürüyordu.','joy|İmparatorun çorbasını bir kere ben taşıdım. Yolda düştüm. Kendi çorbamı koydum tasa.|İçti, “bugün güzel” dedi. Kırk yıldır anlatıyorum bunu. Aşçı ölünce anlatmaya başladım.','warm|Mathieu’yla küçükken tek çizmemiz vardı. Bir gün o giyerdi, okula giderdi, bir gün ben.|İkimiz de yarım öğrendik. Birleştirince bir adam ederdik.','sly|Bir tepeyi üç kere aldık, üç kere verdik. Dördüncüde bir çoban geldi, “bu tepe benim” dedi.|Kâğıdı da vardı. Baktık, haklı. Çay içtik.','calm|En uzun nöbetim yirmi iki saatti. Kimse gelip almadı, unutmuşlar.|Yirminci saatte bir kuş kondu tüfeğe. O gidince ben de gitmek istedim. İki saat daha durdum.'],
  view:{
    morel:['warm|Morel’i ben yetiştirdim. İlk gün ağlıyordu. Söyleme ona, hâlâ kızarır.'],
    luc:['calm|Luc bana Mathieu’nun çocukluğunu hatırlatıyor. Aynı kulaklar. Uzun uzun bakıyorum, çocuk rahatsız oluyor, haklı.'],
    dupin:['sly|Dupin tembel derler. Üç kere bastonumu taşıdı, üçünde de “yolum üstündeydi” dedi. Yolu ters taraftaydı.'],
    margot:['warm|Margot çorbamı ayrı süzer, dişim yok diye. Hiç konuşmadık bunu. Konuşulmaz böyle şey.'],
    renaud:['calm|Doktor bacağıma her gördüğünde bakar, başını sallar. İyi çocuk. Az uyuyor, kitabın arasına yatıyor.'],
    petit:['sly|Petit bana “demirbaş” diyor. Hoşuma gitti. Eskidikçe kıymetlenen bir ben varım defterinde.'],
    valcourt:['calm|Valcourt çok okumuş. Bir gün bana “siz hiç kitap yazmayı düşündünüz mü” dedi. “Okudun ya beni” dedim. Sustu, güzel sustu.'],
    etienne:['sad|Étienne iyi tutuyor direği. Baş parmağını içeri alıyor. Bunu ona öğreten kimse, onu ben tanırdım.'],
    armand:['joy|Armand’a bir gün “oğlum” dedim ağız alışkanlığından. Koca adam ağladı, atın arkasına saklandı.'],
    lambert:['calm|Lambert bana kaç adım attığımı hesapladı, ömür boyu. Kâğıdı aldım, cebimde. Uzun bir sayı. Bacağım haklıymış.'],
    sylvie:['calm|Sylvie bana bir gece battaniye örttü, uyuyor sandı. Üç yüzü var kızın. O gece dördüncüsünü gördüm.'],
    krause:['warm|Krause’yle aynı savaşta karşı karşıyaymışız. İkimiz de aynı soğuğu anlatıyoruz. Soğuğun tarafı yokmuş.']
  },
  gossip:['sly|Armand atına ninni söylüyor. Kötü söylüyor. At uyumuyor, uyuyor gibi yapıyor, kibar hayvan.','calm|Biri her sabah odunumu kapıma koyuyor. Kim olduğunu biliyorum. Öğleye kadar uyuyan biri.','warm|Morel’in defterinde yazan isimleri artık çocuk da ezberlemiş. İkisi sırayla söylüyor akşamları.','calm|Petit ilk defa bir gece deliksiz uyumuş. Sabah telaşlandı, “bir şey mi oldu” diye.','sly|Margot’nun cebinde kestane var. Üç tane. Birini bana verecek, bakışından anladım.'],
  chat:[
    {id:'pipo',say:['calm|Doktor pipoyu bırak diyor. Altmış bir yaşındayım. Kırk yıldır içiyorum.','Sen ne dersin evlat? Doğruyu söyle.'],pick:[
      ['honest','Doktor haklı. Sen de biliyorsun.',['calm|Biliyorum. …Yakmadan ağzımda tutayım mı? İki gündür öyle yapıyorum aslında. Kimse anlamadı.']],
      ['kind','Yavaş yavaş azalt. Akşama bir tane.',['warm|Bir tane. Onu da seninle otururken. Tamam. Diğerlerini yakmam, tutarım.']],
      ['joke','Dişlerin bırakmış zaten.',['joy|Hah hah! Dördü itiraz ediyor! Tamam tamam, düşüneceğim!']]]},
    {id:'uniform',say:['calm|Eski üniformamı buldum sandıkta. Giydim. Düğmesi kapanmadı.','sly|Üniforma küçülmüş. Rutubetten.'],pick:[
      ['joke','Kesin rutubettir.',['joy|Değil mi! Bir tek sen anladın!']],
      ['kind','Yakıştığını biliyorum yine de.',['warm|Aynaya baktım, bir an oradaydı o çocuk. Sonra bacağım ağrıdı, gitti.']],
      ['firm','Margot’ya ver, genişletsin. Giyeceksin.',['proud|Törende mi? …Tamam. Yıllardır giymedim. Selamı da doğru veririm, göreceksin.']]]},
    {id:'isim',say:['calm|Dün gece bir arkadaşımın adını unuttum. Yüzü aklımda, gülüşü aklımda. Adı yok.','sad|İnsanın ikinci ölümü bu diyorlar. Ben sebep oldum.'],pick:[
      ['mind','Yüzünü anlat, birlikte bulalım.',{skill:'mind',hard:1,yes:['joy|Antoine! ANTOINE! Kulağı kesikti! Tabii ya! Dur, Morel’in defterine yazdırayım, bir daha kaçmasın!'],no:['calm|Bulamadık. Ama anlatırken bir saat yanımda oturdu. Adsız, olsun.']}],
      ['kind','Gülüşünü hatırlıyorsan ölmemiştir.',['warm|Gülüşü burada. Evet. Doğru. Adı da gelir bir gün, kapı açık.']],
      ['firm','Diğerlerini yaz, bugün. Unutmadan.',['calm|Yazalım. Sen yaz, benim elim titriyor. Birinci: Mathieu.']]]},
    {id:'genc',say:['sly|Söyle bakalım, sen benim yaşımda nasıl bir adam olacaksın?'],pick:[
      ['joke','Senden uzun.',['joy|Hah! Onu göreceğiz! Yani sen göreceksin, ben sana inanırım!']],
      ['firm','Sözünü tutmuş biri.',['calm|O zaman bugünden başla. Yaşlılık birikiyor evlat, bir günde gelmiyor.']],
      ['honest','Bilmiyorum, korkuyorum biraz.',['warm|Korkma. Günlük geliyor. Bir sabah bakıyorsun gelmiş, oturmuş, çay içiyor.']]]},
    {id:'ates',if:f => f.phase === 'night',say:['calm|Bu ateşi görüyor musun? Ortası sakin, kenarı telaşlı. İnsan da öyle olmalı. Çoğu ters.'],pick:[
      ['honest','Benim ortam telaşlı.',['calm|Gençsin. Biraz otur, bakalım. …Gördün mü, iki dakikada küllendi.']],
      ['kind','Seninki sakin.',['warm|Şimdi. Eskiden yangındı. Söndüren olmadı, kendi yandı bitti, iyi oldu.']],
      ['joke','Kenarda sucuk var ama.',['joy|Onu gören adam aç kalmaz! Çevir çevir, yanmasın!']]]},
    {id:'para',say:['calm|Emekli maaşım gelmiş. Üç yıllık, birden. Ne yapayım ben bu parayla evlat? Pipom var, kaşığım var.'],pick:[
      ['kind','Çocuklara çizme al.',['warm|Çizme… Tek çizmeyle okula gidenler var hâlâ. On iki çift aldım. Hepsi çift.']],
      ['money','Yarısını köyde bir eve koy.',{skill:'money',hard:0,yes:['warm|Bir oda buldum, güneş görüyor. Margot’nun dükkânının üstü. Kokusu bedava geliyor.'],no:['calm|Baktım eve. Merdiveni var. Bacağım “hayır” dedi. Aramaya devam.']}],
      ['joke','Diş al.',['joy|İyi ki söyledin! Takma diş sordum! Kaşıktan pahalı!']]]}
  ],
  story:[
    {open:'Étienne ile konuştun mu?',say:['calm|Konuştuk sayılır. O pipoyu gördü. Mathieu’nun piposu, sandıktan çıkmış, elinde getirdi.','“Bu kimin, bilir misin İhtiyar” dedi. Aldım. Ağzını yokladım, kenarında diş izi vardı. Çocukken de kalem ısırırdı.','sad|“Kardeşimin” dedim. Ağzımdan çıktı işte. On yıl sakladığım laf, bir pipoya bakıp çıktı.','warm|Çocuk hiçbir şey demedi. Direği getirdi, elime verdi. İlk defa tuttum. Ağırmış be evlat. Mathieu hiç söylememişti ağır olduğunu.'],
      pick:[['kind','İkiniz de hafiflemişsinizdir.',['warm|Hafifledik. O gece ikimiz de uyuduk. Sancağı arada bıraktık, yastık gibi.']],['honest','Bazı lafları saklamak yanlışmış.',['calm|Yanlış değil, uzunmuş. Söyle gitsin evlat, senin de varsa bir tane.']],['firm','Kırmızı ipi artık ikiniz tutuyorsunuz.',['proud|İki el. Mathieu’nun iki kardeşi oldu.']]]},
    {open:'Sen neden hâlâ bu ordudasın İhtiyar?',say:['sly|Çorba için.','calm|Tamam. Doğrusu: eve gittim bir kere. Üç ay durdum. Sabah kalkıyorum, kimse kalkmıyor. Çizmemi boyuyorum, gidecek yer yok.','Bir sabah kapıyı açtım, yola baktım. Uzakta bir trampet. Bacağım kalktı, ben peşinden.','warm|İnsana yatacak yer lazım derler. Bana kalkacak yer lazımmış. Senin sabahların da öyle evlat. Kimse zorlamıyor seni. Kalkıyorsun.'],
      pick:[['firm','Kalkacak yerim var, evet.',['warm|Var. Sıkı tut onu. Zenginlik dedikleri o.']],['kind','Senin yerin burada.',['calm|Biliyorum. Yine de söylenince başka oluyor.']],['joke','Çorba da fena değil yani.',['joy|Çorba kötü! Hep kötüydü! Kırk yıldır kötü çorba için kalıyorum, düşün!']]]}],
  quiz:[
    {id:'elder',say:['calm|Sana hayatı öğreten kimdi evlat? Bir isim söyleme, nasıl biri, onu söyle.'],pick:[
      ['sessiz','honest','Az konuşan biri.',['warm|Onlar iyi öğretir. Bakarak öğrenirsin, unutmazsın.']],
      ['sert','firm','Sert biri.',['calm|Sertin içinde ne vardı, büyüyünce anladın mı? Anlamadıysan daha büyümemişsin.']],
      ['kendim','proud','Kendim öğrendim.',['sly|Yarısı doğrudur. Öbür yarısını bulunca gel, elini öpersin birinin.']]]},
    {id:'letter',say:['Yirmi yıl sonraki sana bir mektup yazsan ne derdin?'],pick:[
      ['basar','proud','“Başardık mı?”',['calm|Cevap gelmez evlat. Ama sorunun kendisi yürütür adamı.']],
      ['tesekkur','kind','“Bıraktıysan da canın sağ olsun.”',['warm|…Güzel mektup. Ben bunu bana yazılmış gibi okudum.']],
      ['uyu','joke','“Erken yat.”',['joy|Hah! Bütün yaşlıların tek mektubu bu!']]]}],
  echo:{
    regret:{yapmadigim:'calm|“Yapmadıklarıma yanarım” demiştin. Bu hafta bir tanesini yaptın mı? Küçüğünden. Büyüğü bekler, küçüğü beklemez.',soz:'warm|“Kırdığım insanlara” demiştin. Birine yazdın mı evlat? Kısa yaz. “Aklımdasın” yeter, gerisini o anlar.',yok:'sly|“Pişmanlığım yok” demiştin. Dün gece düşündüm, benim var altı tane. Birini sana verebilirim.'},
    rest:{yeni:'calm|“Bitince yeni iş bulurum” demiştin. Buldun mu bile? Dur evlat, bunu bitir önce.',dinlen:'warm|“Dinlenirim, gerçekten” demiştin. Bugün on dakikasını peşin al. Gel otur, sayıyorum.',bitmez:'calm|“Bitmez ki” demiştin. O gün pipomu bitirdim, yenisini doldurdum, haklı olduğunu gördüm.'},
    elder:{sessiz:'calm|“Az konuşan biri” demiştin sana öğreten için. Yaşıyorsa bir uğra. O da az konuşur, sen de az konuş, otur.',sert:'warm|“Sert biri” demiştin. Dün düşündüm. Bizim çavuş da sertti. Ölünce cebinden hepimizin adı çıktı.',kendim:'sly|“Kendim öğrendim” demiştin. Öbür yarıyı buldun mu? Acele yok, ben elli yaşımda buldum.'},
    letter:{basar:'calm|“Başardık mı” diye yazacaktın ileriki kendine. Bugünün işini yap, cevabın bir harfi yazılır.',tesekkur:'warm|“Bıraktıysan da canın sağ olsun” demiştin mektupta. Onu bugünkü kendine de söyle, yirmi yıl bekletme.',uyu:'joy|“Erken yat” diyecektin ileriki kendine! Bugünkü yatıyor mu bari erken?'}
  },
  me:{low:['calm|Ateşin yanında oturuşundan belli olur adam. Biraz daha otur, söylerim.'],mid:['warm|Alıştım sana. Bu yaşta kolay alışmam, kolay da bırakmam.'],high:['warm|Mathieu’dan sonra kimseye kardeş demedim. Sana evlat diyorum, say ki aynı yerden geliyor.'],good:['calm|Yüzde {rate}. Sessiz iyi hafta. En sevdiğim.'],bad:['warm|Yüzde {rate}. Kötü haftaymış. Gel, yarısını ben taşıyayım, konuşarak.']},
  trait:{honest:['Yüzün neyse dilin o. Az kaldı böyleleri.'],firm:['Bir kere “giderim” dedin, gittin. Bacağım imrendi.'],kind:['Bastonumu yerden aldın geçen gün, uzatmadan önce tozunu sildin. Ona bakarım ben.'],witty:['Beni güldürünce dördü birden görünüyor. Kimseye göstermezdim.']}
});

// Ordinary soldiers: more of them, more on their minds, and what came of it a few days later.
add('ranks',{
  names:['Hugo Berger','Antoine Meunier','Félix Garnier','Jules Renard','Émile Chevalier','Maxime Poirier','Baptiste Lacroix','Augustin Morin','Clément Barbier','Louis Pasquier','Raoul Teissier','Gaspard Nicolas','Thibaut Royer','Ferdinand Guyot','Léon Charpentier','Basile Aubert','Martin Boucher','Quentin Lemaire'],
  homes:['Strazburgluyum','Rennesliyim','Angersliyim','Avignonluyum','Bayonneluyum','Troyesluyum','Limogesluyum','Brestliyim'],
  trades:['duvarcıydım','arıcıydım','kayıkçıydım','berberdim','postacıydım','çan dökümcüsüydüm','mum yapardım','at arabası sürerdim','bahçıvandım','kemancıydım, düğünlerde','çatı onarırdım','hancı çırağıydım'],
  hello:['{call}, rahatsız etmiyorumdur. {name}. {home}, orduya gelmeden {trade}.','joy|{name}! {home}! Bir de {trade}, elimden belli olur!','calm|Bana {name} derler. {home}. {trade}, burada herkes bir şeydi zaten.','worry|Şey… {name}, {call}. {home}. Eskiden {trade}. Çok mu konuştum?','{name} {call}, üçüncü çadırdan. {home}. Sorarsanız {trade}.','warm|Oturayım mı yanınıza? {name} ben. {home}, {trade}.'],
  about:{
    up:['joy|{rank} olmuşsunuz! Benim anneme mektupta yazdım, sanki ben olmuşum gibi.','calm|Hayırlı olsun. Rütbeniz büyüdü, yine ateşin başına geldiniz. Onu konuştuk çadırda.'],
    down:['calm|Duyduk. Kimse bir şey demedi, sadece bugün daha düzgün yürüdük.','warm|Rütbe için canınızı sıkmayın. Benim ablam da üç kere nişan bozdu, dördüncüsü çok iyi çocuk.'],
    trial:['calm|{need} temiz gün gerekiyormuş size. Biz de bu hafta kavga etmiyoruz, anlaştık, uğur olsun diye.','worry|Savunmaymış. Dün gece trampet biraz daha alçak çaldı sanki. Herkes parmak ucunda.'],
    streak:['joy|{streak} gün olmuş! Çadırda herkes bir şeye başladı, ben tırnak yemeyi bıraktım, dört gün!','calm|{streak} gün diyorlar. Dedem “alışkanlık ikinci gömlektir” derdi. Sizinki ütülü.','warm|{streak} gün. Yeni gelen erlere böyle anlatıyoruz sizi, biraz da abartıyoruz. Azıcık.'],
    good:['joy|Dün her şey tamammış! Çorba bile daha koyuydu, tesadüf değil bence.','calm|Dün iyi günmüş. İyi günün ertesinde çavuş ıslık çalıyor. Çaldı.'],
    bad:['warm|Dün yorulmuşsunuz diyorlar. Biz de yorulduk, birlikte yorulmuş olduk.','calm|Dün eksik kalmış. Köyde babam “eksik gün de gündür, takvimden düşmüyor” derdi.'],
    calm:['sly|Sizin geleceğinize bahse girdim. Bir düğme kazandım, sağ olun.','Kestane pişiriyorum. Yarısı yandı, yarısı size.','calm|Mektup bekliyorum. Bugün de gelmedi. Ateş iyi geliyor.','joy|Yıldız kaydı demin. Dilek tuttum. Söylersem olmazmış, çorap diledim.','calm|Bu ateş üç gündür sönmedi. Sırayla bakıyoruz. Sıra bende.','worry|Çavuş geçerse ben burada yokum. Siz varsınız, ben yokum.']
  },
  called:{honest:'“Yanlışını saklamaz” dediler sizin için.',firm:'“Bir kere söyler, yapar” diyorlar.',hard:'Çadırdakiler “sert ama haklı” diyor. Bir kısmı yalnız “sert” diyor.',kind:'“Derdini anlat, kızmaz” dediler. Bir sürü kişi dedi.',proud:'“Kendini beğenir” diyorlar. “Ama beğenilecek yanı var” da diyorlar.',witty:'“Şakasına gülmek zorunda değilsin, ama gülüyorsun” dediler.',slick:'“Sözün sonunu dikkatli dinle” dediler. Dinliyorum.',humble:'“Ona teşekkür edersen kaçar” diyorlar.'},
  wait:['Peki {call}. Buralardayım.','calm|Olur, sonra anlatırım. Bir yere gittiği yok derdimin.','Tamam {call}. Kestaneler bitmeden gelin ama.','warm|Olsun. Geldiniz ya.'],
  again:['Sağ olun {call}. Aklımda dediğiniz.','warm|Hâlâ düşünüyorum söylediğinizi.','Bir şey yok {call}, ateşe bakıyordum.','joy|Çadırdakilere anlattım! İnanmadılar, siz de söyler misiniz?','calm|İyiyim şimdi. Konuşunca hafifliyormuş insan.','sly|Bugünkü derdimi kullandım {call}. Yarına yenisi çıkar.','Bir odun daha atayım mı? Üşümeyin.','warm|Siz gidince iki kişi yanıma oturdu, “ne dedi” diye sordular.'],
  back:{
    hello:['{call}! Geçen gün konuşmuştuk, hatırladınız mı? {name}. Sonunu anlatmaya geldim.','warm|Sizi arıyordum. {name} ben, geçen gün bu ateşin başındaydık. Bir haber vereyim dedim.','calm|{name}, {call}. Bana bir şey demiştiniz geçende. Ne oldu, merak edersiniz diye geldim.','joy|{call}, durun! {name}! Hani anlatmıştım ya size, işte onun devamı var!'],
    pick:[
      ['kind','İyi ki gelip anlattın.',['warm|Gelmesem içimde kalırdı. Sağ olun {call}.','warm|Kimse sonunu sormuyor ki. Siz dinlediniz ya.']],
      ['humble','Ben bir şey yapmadım, sen yaptın.',['warm|Öyle diyeceğinizi söylemişlerdi. Yine de sağ olun.','calm|İkimiz yaptık diyelim. Yarı yarıya.']],
      ['joke','Bir dahaki derdin ne, şimdiden hazırlanayım.',['joy|Daha seçmedim! Üç aday var!','joy|Bu sefer küçük bir şey bulacağım, söz!']],
      ['honest','Seni düşünmüştüm, merak ettim sonunu.',['warm|Beni mi? …Bunu anneme yazacağım.','calm|Gerçekten mi? İnsan burada kalabalıkta kayboluyor sanıyor. Kaybolmuyormuş.']],
      ['firm','Güzel. Bundan sonrası da sende.',['calm|Bende. Tamam. Taşırım.','joy|Baş üstüne {call}! Bunu çavuş gibi söylediniz!']]
    ]
  },
  matters:[
    {id:'saz',say:['Kemanım var, telin biri koptu. Üç telle çalıyorum. Çadırdakiler “dördüncüyü alma” diyor.'],pick:[
      ['kind','Teli ben buldururum, sen çal.',['joy|Gerçekten mi? İlk türkü sizin! Üçüncüsü de! İkinciyi bilmiyorum!']],['joke','Üç tel de fazlaymış demek.',['joy|Siz de mi! Bütün ordu eleştirmen!']],['honest','Bir çal bakayım, karar vereyim.',['calm|…Çaldım. Sustunuz. Kötü mü, iyi mi, söylemediniz ama gözünüz doldu galiba.']]],
      then:['joy|Tel geldi! Dün gece dört telle çaldım! Kimse “sus” demedi. Biri dans etti, sonra çavuş geldi, o da ayağıyla tempo tuttu, yemin ederim.','calm|Üç telle bir türkü öğrendim, üç tellilere mahsus. Çadırdakiler alıştı. Dün “çalsana” dediler.','warm|Sizin dinlediğinizi duyunca diğerleri de dinledi. Artık akşamları benden sonra yatıyorlar.']},
    {id:'sakal',say:['worry|Tıraş olamıyorum. Usturam çalındı. Çavuş her sabah bakıyor, ben her sabah saklanıyorum.'],pick:[
      ['hard','Kimin aldığını bul, bana getir.',['worry|Buldum. En yakın arkadaşım. Getirmedim, ama buldum.']],['kind','Benimkini kullan bugün.',['warm|Sizinkiyle mi? Elim titrer. …Kesmedim! Bakın!']],['joke','Bıyık bırak, süvariye benzersin.',['joy|Üç kıl çıktı! Rüzgâr alıyor!']]],
      then:['calm|Arkadaşım ustura için özür diledi. Satacakmış, satamamış, eskiymiş. Şimdi sırayla kullanıyoruz.','warm|Kendi usturamı buldum, cebimdeymiş. Kimseye söylemedim. Sizinkini iki kere yıkayıp geri verdim.','joy|Bıyık tuttu! Dört kıl! Çavuş “o ne” dedi, “süvari” dedim, güldü!']},
    {id:'ruya',say:['worry|Üç gecedir aynı rüyayı görüyorum. Bir kapı var, açamıyorum. Annem öbür tarafta soba yakıyor.'],pick:[
      ['kind','Annene bir mektup yaz.',['calm|Yazarım. Rüyayı yazmam ama. Sobayı sorarım.']],['honest','Ben de tuhaf rüyalar görüyorum.',['warm|Siz de mi? Komutanların rüyası hep zafer sanırdım.']],['mind','Kapıyı çalmayı dene.',{skill:'mind',hard:0,yes:['joy|Çaldım! Rüyada! Açtı! “Neredeydin” dedi! Uyandım, ağlıyordum, iyi ağlıyordum!'],no:['calm|Çaldım, uyanmışım. Çadırın direğine vuruyormuşum.']}]],
      then:['warm|Annemden cevap geldi. Soba bozulmuş, komşu yapmış. Sobayı nereden bildiğimi sormuş.','calm|Rüya kesildi. Size anlattıktan sonra bir daha gelmedi. Biraz özledim.',['joy|Kapı artık açık geliyor rüyada! İçeri giriyorum, çorba var, üflüyorum!','calm|Hâlâ aynı rüya. Ama artık kapının önünde oturuyorum, zorlamıyorum. Daha sakin.']]},
    {id:'kiskanc',say:['angry|Benimle aynı gün gelen Hugo onbaşı oluyormuş. Ben daha çok çalıştım. Yani… bence.'],pick:[
      ['honest','Kıskanmak ayıp değil. Üstüne yatmak ayıp.',['calm|…Doğru. Yatmıştım biraz üstüne. Üç gündür.']],['firm','Ona bak, neyi farklı yapıyor, onu öğren.',['calm|Soru soruyor. Hep soru soruyor. Ben sormuyorum, bilmediğim anlaşılır diye.']],['hard','Kimse sana borçlu değil.',['stern|Değil. Acı ama… değil.']]],
      then:['calm|Hugo’yu tebrik ettim. Sarıldı bana. “En çok senin ne diyeceğinden korktum” dedi. Bunu hiç düşünmemiştim.','joy|Soru sordum! Bir günde yedi soru! Çavuş yedincide “otur artık” dedi, ama gülerek!','calm|Söylediğinizi iki gün düşündüm. Kızdım size, sonra geçti. Üçüncü gün daha hafif kalktım.']},
    {id:'fare',say:['sly|Çadırda fare var. Adını “Yüzbaşı” koyduk. Yüzbaşı bunu öğrendi.'],pick:[
      ['joke','Hangisi daha çok yiyor?',['joy|Sorduk! İkisi de peyniri seçti!']],['firm','Yüzbaşıdan özür dile, fareyi yolla.',['calm|Özür diledim. Fareyi yolladım. Geri geldi. Fare yani.']],['charm','Yüzbaşıyla ben konuşurum.',{skill:'charm',hard:0,yes:['joy|Gülmüş! “Benden iyi yürüyor” demiş! Fareye selam bile vermiş!'],no:['worry|Güldü ama gözleri gülmedi. Üç gün bulaşıktayım.']}]],
      then:['joy|Fare terfi etti {call}. Artık “Binbaşı” diyoruz. Yüzbaşı da memnun, fare de.','calm|Fareyi üç kere yolladım, dört kere geldi. Ardında iki yavru vardı. Şimdi takım oldular.',['joy|Yüzbaşı peynir getirmiş fareye! Gördüm, inkâr ediyor!','calm|Bulaşık bitti. Yüzbaşı geldi, “fare nasıl” dedi. Merak etmiş. İyi dedim.']]},
    {id:'uykusuz',say:['sad|Yatıyorum, gözüm açık. Kafam durmuyor. Sabah kemik gibi kalkıyorum.'],pick:[
      ['health','Kafandakini yatmadan kâğıda dök, sonra yat.',{skill:'health',hard:0,yes:['joy|Bir sayfa yazdım! Okuma yazmam kötü, çizdim! Çizerken uyuyakalmışım!'],no:['calm|Yazdım, daha çok aklıma geldi. Ama bugün biraz daha az.']}],['honest','Bana da oluyor. Kalkıp biraz dolaşıyorum, sonra dönüyorum.',['calm|Kalkmak serbest mi? Yatakta kalmak zorundayım sanıyordum.']],['kind','Bu gece nöbetin yok. Dinlen.',['warm|Sağ olun. Uyuyamasam da yatmak güzel, nöbet düşünmeden.']]],
      then:[['joy|Her akşam üç satır çiziyorum. Dün gece ikincisinde uyudum. Kâğıt yüzüme yapışmış.','calm|Biraz iyiyim. Doktor da baktı, “aynı saatte kalk” dedi. Deniyorum.'],'calm|Dolaştım, bir baktım yalnız değilim. Dört kişi dolaşıyormuş geceleri. Artık birlikte dolaşıyoruz, sessiz.','warm|O gece on saat uyumuşum. On! Çadırdakiler nefesime bakmış, korkmuşlar.']},
    {id:'borc',say:['Çadır arkadaşım benden beş altın aldı. Üç ay önce. Her gün görüyorum onu, hiç konuşmuyor bunu.'],pick:[
      ['honest','Açıkça sor. Susunca büyüyor.',['worry|Sormak daha zor geliyor bana, ben borçluymuşum gibi.']],['money','Haftada yarım altına bağla, yaz, ikiniz de imzalayın.',{skill:'money',hard:0,yes:['joy|Kabul etti! Rahatladı hatta! Yüzüme bakıyor artık!'],no:['calm|Yazdık. İki hafta ödedi, sonra unuttu. Ama kâğıt duruyor.']}],['kind','Bağışla gitsin, arkadaşlık beş altından pahalı.',['calm|Beş altın pahalı aslında. Ama… düşüneceğim.']]],
      then:['joy|Sordum! Meğer verdiğini sanıyormuş, başkasına vermiş! O başkası da harcamış! Üçümüz oturduk güldük!',['joy|Son taksiti de ödedi. Üstüne bir elma verdi. Faiz dedi.','calm|Kâğıdı yırttık, yarısını ödedi, yarısını sildim. Yine kâğıt oynuyoruz. Parasız.'],'warm|“Boş ver” dedim ona. Bir şey demedi. Sabah çizmelerim boyanmıştı. Her sabah boyanıyor.']},
    {id:'dilsiz',say:['calm|Çadıra yeni biri geldi. Hiç konuşmuyor. Kötü bir şey görmüş diyorlar. Ne yapacağımı bilmiyorum.'],pick:[
      ['kind','Bir şey yapma. Yanında otur.',['calm|Otururum. Onu yapabilirim.']],['firm','Ona küçük bir iş ver, her gün aynı iş.',['calm|Odun taşısın mı? Taşısın. Her sabah on odun.']],['honest','Doktora da haber ver. Tek başına taşıma.',['Haklısınız. Bu akşam giderim, birlikte gideriz.']]],
      then:['warm|Dün akşam konuştu. Tek kelime. “Soğuk” dedi. Battaniye verdim. Hepimiz bir şey olmamış gibi yaptık, çok zordu.','calm|On odun taşıyor her sabah. Dün on iki taşıdı. Sordum neden, omuz silkti. Gülümsedi gibi geldi.','calm|Doktor her gün yarım saat oturuyor onunla. Konuşmuyorlarmış. Dün doktorun kitabını elinde gördüm.']},
    {id:'resim',say:['joy|Komutanım, ben resim yaparım. Sizi çizdim. Bakın. Burnunuz biraz… yani, burnunuz işte.'],pick:[
      ['joke','Burun güzel, altındaki kim?',['joy|Sizsiniz! Vallahi sizsiniz! Işık kötüydü!']],['kind','Çok güzel. Annene de kendini çiz, yolla.',['warm|Kendimi çizmek aklıma gelmedi hiç. Aynam yok. Suda bakarım.']],['proud','Biraz daha heybetli yap.',['calm|Omuzları genişlettim. Artık çerçeveye sığmıyorsunuz.']]],
      then:['joy|Resminiz mutfak çadırına asıldı! Burnunuzu küçülttüm! Herkes “kim bu” diyor yine de!','warm|Kendimi çizip yolladım. Annem cevap yazmış: “Zayıflamışsın.” Resme bakıp!','calm|Heybetli olanı süvariler istedi. Bıyık eklemişler. Artık siz değilsiniz galiba.']},
    {id:'yalan',say:['worry|Eve mektup yazdım. Çavuş oldum dedim. Babam bütün köye söylemiş. Yolda bir pasta geliyor.'],pick:[
      ['honest','Doğrusunu yaz, pasta gelmeden.',['sad|Yazacağım. “Çavuş değilim ama iyiyim” diye. Umarım yarısını okur.']],['firm','O zaman çavuş olmaya bak.',['worry|İki haftada mı! …Bir yerden başlayayım.']],['joke','Pastayı bekleyelim önce.',['joy|Üzümlüymüş!']]],
      then:['warm|Babam cevap yazmış. “Biliyordum” diyor. “Çavuş yazısı öyle olmaz.” Yine de pastayı yollamış.','joy|Çavuş olmadım ama çavuş bana üç kişi verdi, “bunlara bak” dedi! Üç kişi! Küçük bir çavuşum!','joy|Pasta geldi! Size ayırmıştık, sonra… özür dilerim. Üzümü ayırdım, buyurun.']},
    {id:'sigara',say:['calm|Tütünü bırakmak istiyorum. Dört kere bıraktım. Bırakmayı iyi biliyorum yani.'],pick:[
      ['focus','Canın isteyince on dakika bekle, sonra karar ver.',{skill:'focus',hard:1,yes:['joy|On dakika bekliyorum, unutuyorum! Dün altı kere unuttum!'],no:['calm|Sekiz dakika bekledim. Dünden iki dakika fazla ama.']}],['honest','Dört deneme boşa gitmedi. Her seferinde bir şey öğrendin.',['calm|Öğrendim mi? …Evet. Hep kâğıt oynarken başlıyorum. Bunu yeni fark ettim.']],['hard','Ver keseyi bana.',['stern|Buyurun. …Yedeğini de vereyim. Bir de yedeğin yedeği var.']]],
      then:[['joy|Dokuz gün oldu {call}! Dokuz! Koku almaya başladım! Çadır kokuyormuş, haberim yoktu!','calm|Bir tane içtim, dün. Yalnız bir tane. Eskiden bir tane içince hepsini içerdim. Bugün içmedim.'],'calm|Kâğıt oynamayı bıraktım, tütün kendi gitti. Neredeyse. Fındık yiyorum şimdi, cebim hışırdıyor.','sly|Keseyi geri istemeye üç kere geldim, kapınızdan döndüm. Üçünde de. Sayılır mı?']},
    {id:'atkorku',say:['worry|Ata binmem gerekiyor. Atlardan korkuyorum. Süvari yanında söyleyemem bunu.'],pick:[
      ['kind','Önce bir atı fırçala. Binme, yalnız fırçala.',['calm|Fırça mı? Uzun saplı fırça var mı?']],['honest','Ben de ilk seferde düştüm.',['warm|Siz mi! Bunu duyduğuma sevindim. Yani düştüğünüze değil.']],['power','Gel, önüne bineyim, arkama tutun.',{skill:'power',hard:1,yes:['joy|Koştu! AT KOŞTU! Gözüm kapalıydı ama KOŞTU!'],no:['calm|İkimiz de çamurdaydık. At bize baktı. Artık korkmuyorum, utanıyorum.']}]],
      then:['joy|Her sabah aynı atı fırçalıyorum. Dün başını omzuma koydu. Kıpırdamadım. Yarım saat.','calm|Düştüm {call}. Sizin gibi. Kalktım, bir daha bindim. Yavaş gittik, o da memnundu.',['joy|Süvariye yazıldım! Şaka! Ama artık atın önünden geçebiliyorum!','calm|At beni görünce o çamuru hatırlıyor bence. Birbirimize saygımız var.']]},
    {id:'sokak',say:['sad|Köyde sevdiğim kız başkasıyla nişanlanmış. Kardeşim yazmış. Mektubu yedim. Yani gerçekten yedim.'],pick:[
      ['kind','Otur, anlat onu.',['sad|Kızıl saçlıydı. Fırının önünden geçerdi. Ben o yüzden fırıncı olmak istemiştim.']],['joke','Kâğıt nasıldı?',['joy|…Tuzlu. Güldürdünüz beni, iki gündür ilk.']],['honest','Acır bir süre. Sonra azalır. Azalıyor.',['calm|Azalıyor mu? Kesin mi? Tamam. Beklerim o zaman.']]],
      then:['calm|Anlattıkça küçüldü biraz. Çadırda da anlattım. Üç kişinin de kızılı varmış. Kulüp kurduk.','joy|Kâğıt şakanızı çadırda anlattım, artık bana “Mektup” diyorlar. Kızmıyorum. İyi geldi gülmek.','warm|Haklıydınız. Bugün öğlene kadar aklıma gelmedi. Gelmediği aklıma gelince geldi.']},
    {id:'saat',say:['Dedemin saati durdu. Saatçi üç altın istiyor. Saat bir altın etmez.'],pick:[
      ['kind','Üçünü de ben veririm.',['warm|Olmaz {call}. …Bir kısmını olsa? Kalanını ben koyarım.']],['mind','Aç bakalım arkasını, belki tozdur.',{skill:'mind',hard:1,yes:['joy|Toz! Bir de ekmek kırıntısı! Dedem ne yapıyormuş bu saatle! Çalışıyor!'],no:['calm|Açtık, bir vida düştü, bulamadık. Ama sesi değişti, artık “tak” diyor yalnız.']}],['honest','Bazı şeylerin fiyatı ettiği kadar değildir.',['calm|Ben de öyle düşündüm. Üç altın biriktiririm o zaman.']]],
      then:['joy|Saat çalışıyor! Günde on dakika geri kalıyor, dedem de geri kalırdı! Tam onun saati!',['joy|Hâlâ çalışıyor. Bütün çadırın saatine bakıyorum artık, müşterilerim var!','calm|Vidayı buldum. Çorbamdan çıktı. Saat düzeldi, dişim kırıldı.'],'calm|Bir altın kırk biriktirdim. Az kaldı. Beklemek de güzelmiş, her gün cebime bakıyorum.']},
    {id:'yemin',say:['calm|İlk çatışmada kaçtım. Beş adım. Sonra döndüm. Kimse görmedi. Ben gördüm.'],pick:[
      ['honest','Beş adım gitmişsin, altı adım dönmüşsün.',['warm|Altı mı? …Altı, evet. Biri fazlaydı.']],['kind','Korkmayan zaten yok. Dönen az.',['calm|Bunu bilseydim daha az utanırdım. Yani, iki gece.']],['hard','Bir daha olmasın.',['stern|Olmaz. Ama anlatmasaydım bilmezdiniz. Yine anlattım.']]],
      then:['calm|“Altı adım dönmüşsün” demiştiniz. Yanımdaki yeni ere de öyle dedim dün. O da saymış, onunki sekizmiş.','warm|Çadırda anlattım sonunda. Bir sustular. Sonra teker teker onlar da anlattı. Hepsi kaçmış bir kere.','calm|İkinci çatışma oldu. Durdum yerimde. Bacaklarım titredi ama yerinde titredi.']},
    {id:'horoz',say:['joy|Komşu köyün horozu her sabah bizden önce ötüyor. Trampetçi alındı. Bir çare bulmamızı istiyor.'],pick:[
      ['joke','Horoza rütbe verelim, maaşa bağlayalım.',['joy|Petit Bey “hangi kalemden” diye sordu bile!']],['charm','Köylüyle konuş, horozu içeri alsın.',{skill:'charm',hard:0,yes:['joy|Kabul etti! Karşılığında trampetçi pazar günü kızının düğününde çalacak!'],no:['calm|Köylü dinledi, sonra horoz öttü. İkimiz de sustuk.']}],['firm','Biz de daha erken kalkalım.',['worry|Çadıra bunu ben söylemeyeceğim {call}.']]],
      then:['joy|Horozun nişanı var artık! Kurdele! Sabahları iki kere ötüyor, biri selam!',['joy|Düğünde çaldı trampetçi! Herkes oynadı, horoz bile! Gelin çorba yolladı!','calm|Horozla trampetçi anlaştı. Biri başlıyor, öbürü tamamlıyor. Güzel oldu aslında.'],'calm|İki sabah erken kalktık. Üçüncü sabah horoz da erken kalktı. Bu yarış bitmez.']},
    {id:'okul',say:['calm|Savaş bitince okula gitmek istiyorum. Yirmi üç yaşındayım. Çocukların arasında oturacağım. Komik mi?'],pick:[
      ['firm','Komik değil. Bugünden başla, bir kitap al.',['joy|Bugünden mi? Bitmesini beklemeden? …Beklemem gerektiğini sanıyordum.']],['kind','En arkaya otur, bacakların sığar.',['joy|Haha! Bunu düşünmüştüm! Sıralar küçük!']],['honest','Geç değil. Zor ama geç değil.',['calm|Zoru biliyorum. Geç diyenler vardı, onu soruyordum.']]],
      then:['joy|Doktordan bir kitap aldım. Dört sayfa. Kemiklerin adı. Çadırdakilerin kemiklerini söylüyorum, kaçıyorlar.','warm|Trampetçiyle birlikte çalışıyoruz. O bana notaları, ben ona hesabı. İkimiz de en arkadayız.','calm|Mektup yazdım okula, köydekine. Öğretmen cevap vermiş: “Sıran hazır.” Kâğıt cebimde.']},
    {id:'cadir',say:['angry|Çadırımız akıyor. Yedi kişiyiz, altısı kuru. Hep ben ıslanıyorum.'],pick:[
      ['mind','Yatakları her gece bir yer kaydırın.',{skill:'mind',hard:0,yes:['calm|Haftada bir gün ıslak, altı gün kuru! Herkes sırasını biliyor! Adaletli yağmur!'],no:['calm|Kaydırdık. İki kişi horluyormuş, artık herkes her gece başka horultu dinliyor.']}],['hard','Yarın hep birlikte yamayacaksınız.',['calm|Emir olunca yedisi de iğne buldu.']],['joke','Balık beslesen?',['joy|Kovada bir kurbağa var zaten! Kirasını ödemiyor!']]],
      then:[['calm|Islak gece benim olunca artık kızmıyorum. Sıram diyorum. Garip şey, sıra insanı rahatlatıyor.','calm|Horultu işini de çözdük. Horlayan ikisini ıslak yere verdik. Susmadılar ama ıslandılar.'],'joy|Yama tuttu! Üstüne imza attık, yedi isim! Çadır değil sanki, belge!','joy|Kurbağa sayısı üç oldu. Akşamları ötüyorlar. Trampetçi çok mutlu, horozdan iyi dedi.']},
    {id:'sus',say:['worry|Bir subay erlere kötü davranıyor. Adını söylersem başım derde girer. Söylemesem de içim.'],pick:[
      ['firm','Söyle. Gerisi benim işim.',['calm|…Kulağınıza söyleyeyim. Söyledim. Oh.']],['honest','Zor bir şey istiyorsun kendinden. Sağ ol.',['warm|Siz teşekkür edince söylemesi kolaylaştı. Söyleyeyim.']],['hard','Kanıt getir, gereğini yaparım.',['calm|Üç şahit var. Üçü de benden korkak. Ama gelirler.']]],
      then:['calm|O subay başka yere gitmiş. Kimse bana bakmadı, kimse bilmiyor. Dün gece çadırda herkes daha yüksek sesle gülüyordu.','warm|Bir şey değişti. Dün o subay bir ere “sağ ol” dedi. İlk defa. Ne yaptınız bilmiyorum.','calm|Üç şahit de geldi. En korkak olan en önde. Ben arkada kaldım, hoşuma gitti.']},
    {id:'ari',say:['joy|Ben köyde arıcıydım. Ormanda bir kovan buldum. Bal var. Kimse yanaşamıyor, ben yanaşırım. İzin verirseniz.'],pick:[
      ['kind','Git, dikkatli ol. Balın yarısı revire.',['warm|Yarısı revire, yarısı Margot’ya. Bana arıların sesi yeter.']],['health','Dumanla yaklaş, kollarını sar.',{skill:'health',hard:0,yes:['joy|Tek iğne! Burnumdan! Ama iki kova bal!'],no:['calm|On dört iğne. Yüzüm değişti. Annem tanımaz. Bal güzel ama.']}],['hard','Bal için adam kaybedemem.',['sad|Peki. Uzaktan bakarım o zaman. Güzel uçuyorlar.']]],
      then:['joy|Bal revire gitti! Doktor çayına koymuş, ilk defa gülerken görmüşler!',['joy|Kovanı bir sandığa taşıdım! Artık ordunun arısı var! Petit Bey tek tek saymak istedi!','calm|Yüzüm indi. Çadırdakiler eski hâlimi beğenmişti, üzüldüler.'],'calm|Her gün uzaktan bakıyorum arılara. Dün yeni ana arı çıktı. Üç er daha geldi seyretmeye. Bal almadan da güzelmiş.']},
    {id:'dusman',say:['calm|Nehirden su alırken karşıda bir düşman eri vardı. O da su alıyordu. Bana elma attı. Ben de ona tütün attım. Suç mu bu?'],pick:[
      ['honest','Kâğıtta suç. Bence değil.',['warm|Kâğıda yazmayın o zaman.']],['joke','Elma nasıldı?',['joy|Ekşi! Bizimkiler daha iyi, tütünle ödeşmiş olmadık!']],['hard','Bir daha olmayacak. O nehrin öbür kıyısı düşman.',['calm|Olmaz {call}. Ama gözünü gördüm. Benim kardeşim yaşında.']]],
      then:['calm|Yine gördüm onu. Bu sefer ikimiz de bir şey atmadık. Şapkamızı çıkardık. Sonra suyu aldık, gittik.','joy|Tatlı elma yolladı! Bir de not: “Tütün berbat.” Harfleri ters!','calm|Nehrin başka yerinden su alıyorum artık. Dün bir elma sürüklenip geldi. Tesadüf olabilir.']},
    {id:'terzi',say:['Pantolonum patladı. Törende. Arkadan. Bütün sıra gördü. Bana “Rüzgâr” diyorlar.'],pick:[
      ['joke','Güzel isim. Bayrak da rüzgârsız olmaz.',['joy|Haha! Bunu onlara söyleyeceğim! Bayrak rüzgârsız olmaz!']],['kind','Bende de oldu bir kere.',['warm|Size de mi? Törende mi? …Bana söyleyebilirsiniz, kimseye demem.']],['firm','Güldür onları, sen önce gül. Biter.',['calm|Önce ben gülersem… Evet. Denemedim hiç.']]],
      then:['joy|“Rüzgâr” artık iyi bir isim! Yarışta öne koydular beni! İsim yüzünden! Sonuncu oldum ama öne koydular!','warm|Sırrınızı sakladım. Yalnız “bir komutana da olmuş” dedim. İsim vermedim. Hepsi sizi düşündü.','joy|Kendim anlattım hikâyeyi, taklidini de yaptım! Ağladılar gülmekten! Ertesi gün kimse söylemedi!']},
    {id:'tembel',say:['sly|Doğruyu söyleyeyim, ben tembelim. Hep öyleydim. Bir ilacı var mı, siz bilirsiniz diye sordum.'],pick:[
      ['honest','Ben de tembelim. O yüzden işi küçük tutuyorum.',['joy|Siz de mi! Küçük tutmak… Yani yarısını yapsam olur mu? Olur mu gerçekten?']],['focus','En sevmediğin işi sabah ilk yap, on dakika.',{skill:'focus',hard:0,yes:['joy|Bugün sabah patatesleri soydum, ilk iş! Bütün gün kendimi kahraman gibi hissettim! Patatesle!'],no:['calm|On dakika yaptım. On birincide yattım. Ama on dakika oldu.']}],['hard','İlacı nöbet. Üç tane.',['sad|Sormayaydım. …Yok, iyi oldu, sordum.']]],
      then:['joy|Her işin yarısını yapıyorum, sonra bir bakıyorum bitmiş! Kandırıyorum kendimi! Kandığımı biliyorum, yine kanıyorum!',['joy|Beş gündür patates bende. Artık patatesleri seviyorum galiba. Bu mu yani ilaç?','calm|On dakikaya çıktım, sonra on beşe. Dün yirmiyi gördüm. Yattım ama yirmiden sonra.'],'calm|Üç nöbet bitti. İlk ikisinde uyudum, üçüncüde uyumadım, yıldızlara baktım. Güzelmiş uyanıklık.']},
    {id:'veda',say:['calm|Haftaya terhis oluyorum. Altı yıl. Eve gideceğim. Sevinmem lazım, seviniyorum da. Bir de boğazımda bir şey var.'],pick:[
      ['kind','Bu ateşin başında yerin hep durur.',['warm|Durur mu? Biri oturursa kaldırın ama.']],['honest','İki şeyi birden hissetmek normal.',['calm|İkisi birden. Evet. Biri olsa daha kolaydı.']],['joke','Çorbayı mı özleyeceksin?',['joy|Çorbayı! En çok onu! Nasıl yaşayacağım tuzsuz mercimeksiz!']]],
      then:['warm|Terhis kâğıdım geldi. Yarın gidiyorum. Yerimi yeni gelen bir çocuğa gösterdim. “Burası benim” dedi. “Olsun” dedim.','calm|Yarın yola çıkıyorum {call}. Hâlâ ikisi birden. Ama alıştım, yan yana duruyorlar.','joy|Margot tarifi verdi! Kâğıda yazmış! Altına “tuzu sen koy” demiş! Yarın gidiyorum, çorbayla gidiyorum!']}
  ]
});

// What came of the first matters, in the order of their answers. Two texts where a skill decided.
const came = {
  uyku:['calm|Arkadaşım da ben de ceza aldık. Yan yana bulaşık yıkadık. “İyi ki söyledin” dedi, köpüğün içinden.','warm|Nöbetler kısaldı ya, arkadaşım artık uyumuyor. Dün o beni uyandırdı, ben dalmışım.','calm|Bir daha olmadı. Olsa ilk size gelecektim, yolunu bile hazırlamıştım.'],
  ekmek:['calm|İki öğün bulaşık yıkadım. Üçüncüsünde kendim gittim. Margot ekmeğin kenarını verdi, sormadan.','warm|O çocuk vardı ya, çadırdaki. Köyüne mektup yazılmış. Dayısı gelip aldı. Giderken ekmeğin yarısını bana bıraktı.','calm|Margot’ya söyledim. Kepçeyi kaldırdı, indirmedi. “Bir daha iste” dedi. İstiyorum artık. Zor ama istiyorum.'],
  mektup:[['joy|Nişanlım cevap vermiş! “Sen ne güzel konuşurmuşsun” demiş! Şimdi hep öyle yazmak zorundayım, yardım edin!','calm|Resmî mektuba resmî cevap gelmiş: “Saygılarımla, seni bekliyorum.” Çok güldük çadırda.'],'joy|Altı harf oldu! Adımın yarısını yazıyorum! Öbür yarısı zor, içinde kuyruklu bir harf var!','calm|Alçak sesle okumuştunuz ya. Cevabı da alçak sesle okur musunuz? Gelince getiririm.'],
  cizme:[['calm|Çizmeyi verdiğim adam bana kendi atkısını verdi. Atkı çizmeden iyi çıktı.','calm|Yazı turayı kaybettim. Sonra öğrendik, para çift yazılıymış. Kimse parayı sahiplenmiyor.'],'joy|İkimiz de çizmesiz kaldık, size kızdık, birlikte söylendik. Şimdi en iyi arkadaşım o.','joy|Tek çizme usulünü geliştirdik: gün aşırı! Bugün benim günüm, bakın, ikisi de bende!'],
  delik:[['joy|Yeni çizmelerle on günlük yol yürüdüm. Bir su toplaması yok! Faturayı da saklıyorum, uğurlu.','calm|Sıra geldi sonunda. İki numara küçük. Şimdi değiştirme sırasındayım.'],'warm|Sizin çizmeler hâlâ büyük, ama bezle güzel oldu. İçinde yalnız değilmişim gibi.','calm|Kartonla yürüdüm. Yağmur yağdı. Kartonla yürünmüyormuş yağmurda. Yine de doğruyu söylediniz, onu unutmadım.'],
  korku:['warm|İlk nöbetim geçti. Korktum. “Komutan da korkmuş” dedim kendime, yüksek sesle. Karşıdan biri “ben de” dedi, öbür nöbetçiymiş.','calm|Sesleri saydım. Kırk üç ses. Otuz sekizi kurbağa. Geri kalan beşini bilmiyorum, bilmek de istemiyorum.','joy|“Karanlık benden korksun” dedim, bağırdım. Yarım ordu uyandı. Ama korkmadım!'],
  terfi:['calm|Aynı işleri her gün yapıyorum. On gün oldu. Sıkıcı. Dün çavuş adımı doğru söyledi, ilk defa.','warm|“Aksattım ama bırakmadım” demiştiniz. Bir gün aksattım. Bırakmadım. Söylemeye geldim.','calm|“Yetenek” demiştiniz ya, bir hafta uğraşmadım. Sonra birini gördüm, yeteneksizdi, uğraşıyordu, geçti beni. Yeniden başladım.'],
  ayak:[['calm|Bilek tamam. Artık çadırda herkes ayağını bana gösteriyor, ben de “iki gün bez” diyorum, doktor sandılar.','calm|Doktor üç gün yatırdı. Yatakta kemer örmeyi öğrendim. Buyurun, bu sizin.'],'calm|Doktora gittim, emirle. İki gün geç gelsem kalıcı olurmuş. Emriniz bacağımı kurtardı.','joy|Arabada gittim, atlarla arkadaş oldum. Bileğim geçti, inmek istemedim.'],
  kumar:[['calm|O hesabı cebimde taşıyorum. Kâğıt oynayanlara gösteriyorum. İkisi bıraktı, biri bana küstü.','calm|O gece oynamadım. Ertesi gece de. Borç duruyor ama büyümüyor. Büyümemesi güzel şey.'],'calm|Kâğıtları almıştınız. Şimdi akşamları dama oynuyoruz. Taşlar düğme. Kimse bir şey kaybetmiyor, düğme hariç.','warm|Borcun yarısı bitti. Adamla konuşmuşsunuz, bana “acelesi yok” dedi. Acele ettim, hızlı ödedim.'],
  gures:[['joy|Güreşin hikâyesi dört çadır gezdi! Son hâlinde beni havada iki kere döndürmüşsünüz! Düzeltmedim!','joy|Sizi yendiğime kimse inanmıyor! Şahit var mı? Siz söyleseniz? Söylemezsiniz, anlıyorum!'],'sly|“Yarın güreşelim” demiştim. Yarınlar geçti. Hâlâ yarın diyorum. Omzunuz geniş çünkü.','warm|“Yenersin” demiştiniz. Çadırda söyledim. Kimse sizinle güreşmek istemiyor artık, ayıp olur diyorlar.'],
  bilmece:[['joy|Yeni bilmecem var! Sormayacağım ama, bilirsiniz! Bilmeyen birine soracağım, tadı kaçmasın!','joy|“Borç” cevabınız tuttu! Artık bilmecenin iki cevabı var! Petit Bey ikincisine güldü, sonra ağladı!'],'warm|“Bilmiyorum” demiştiniz ya. Dün çavuş da dedi bana, bir şey sordum. Bulaşıcı galiba.','joy|Bilmeceyi sizin cevabınızla çavuşa sordum! Bir şikâyet etti ki, cevap kendi geldi!'],
  anne:['warm|Döndüm {call}. Dokuzuncu gün. Annem iyi. Ayağa kalktı, bana çorap ördü. Bir çift de size, renkleri ayrı.','warm|Atla iki günde vardım. Beni görünce kalkıp oturdu. “Zayıflamışsın” dedi. İyileşiyor demek. Zamanında döndüm.','sad|Mektup geldi evden. Annem iyileşmiş. Komşular bakmış. Ben orada değildim. Bunu size söylemek istedim, o kadar.'],
  sabah:[['joy|Hâlâ kalkıyorum! Çizme usulü bütün çadıra yayıldı! Sabah yedi kişi birden çizme giyiyor, deprem gibi!','calm|Bağladım çizmeyi. Tekmeledim, bağ dolandı, düştüm, uyandım. Sonuçta kalktım.'],'calm|Düşünmeden kalkıyorum. İki sabah oldu düşündüm, ikisinde de kalamadım. Haklıymışsınız.','stern|Bir sabah kahvaltısız kaldım. Bir. O günden beri trampetten önce ayaktayım, midem uyandırıyor.'],
  kopek:['joy|Süngü artık selam veriyor! Pati kaldırıyor! Yalnız çavuşa! Bize kaldırmıyor, rütbeyi biliyor!','joy|Süngü onbaşı oldu! Boynunda şerit var! Dün devriyede kaybolan iki eri buldu, kokudan!','calm|Süngü’yü köye götürmüştüm. Üç gün sonra kapıdaydı. Tek başına, dokuz saat yol. Bir daha götürebilir miyim, bilmiyorum.'],
  turku:['joy|Türküye kafiye bulduk! Adınız geçmiyor ama “komutan” geçiyor, dört kere!','calm|Son kıta hâlâ boş {call}. Her gece oraya gelince susuyoruz. Güzel bir susma oldu, seyirci bekliyor.','joy|Üçüncü kıtada hepimiz varız! On sekiz isim! Nefes yetmiyor, ikiye böldük!'],
  bahis:['sly|Düğmeler hâlâ güvende mi {call}? Bakmaya korktum, size sorayım dedim. Ceketim açık geziyorum çünkü.','calm|“Bugünü yapacağım” demiştiniz ya, bahsi değiştirdik. Artık gün gün oynuyoruz. Daha heyecanlı.','joy|Kendinize karşı bahis koyduğunuzu anlattım! Şimdi bütün çadır kendine karşı bahis koyuyor! Ben kendime iki düğme borçluyum!'],
  firar:[['warm|Arkadaşım hâlâ burada. Dün bana çorap ördü, daha doğrusu denedi. Ne konuştuğunuzu yine söylemedi.','calm|Mektup geldi ondan. Evine varmış. “Komutana söyle, geri gelirsem yüzüme baksın” yazmış. Söyledim.'],'calm|Tutmuşlar onu. Üç gün konuşmadı benimle. Dördüncü gün geldi, yanıma oturdu. Bir şey demedi. Oturdu.','warm|Babasının borcu işi çözülmüş, çadırca topladık. Artık kaçmayı değil, izin almayı düşünüyor.'],
  yol:[['joy|Artık bütün devriye bana soruyor yönü! Yıldıza bakıp ciddi ciddi susuyorum, sonra söylüyorum!','calm|Ağaca bir işaret koyduk, “buradan geçtiniz” yazıyor. Dün üç kere okuduk.'],'calm|Çavuş o günden sonra bizi hep ay ışığında yolladı devriyeye. “Ağaca selam söyleyin” dedi.','joy|Ağaç nöbeti sürüyor! Raporu bile var: “Olay yok, bir sincap.” En düzgün rapor onunki!'],
  kuyu:[['calm|Su tertemiz şimdi. Kaynatma işi bana kaldı. “Suyun subayı” diyorlar, hoşuma gitti.','calm|Tadı düzeldi biraz. İçine nane attık. Doktor geldi, içti, bir şey demedi, bir bardak daha içti.'],'calm|Dereden taşımak iyi oldu aslında. Yolda konuşuyoruz. En çok orada güldüm bu ay.','joy|Kurbağa hâlâ burada! Doktor bıraktırmadı, “göz önünde olsun” dedi! Adı Kuyu!'],
  yaris:[['joy|Süvariler rövanş istiyor! Şart koştular: çamur olmayacak! Biz çamur arıyoruz!','joy|Kaybettik ama artık “kaplumbağa” demiyorlar, “inatçı” diyorlar! Terfi sayıyorum!'],'calm|Noël her sabah koşuyor şimdi. Yavaş. Dün baktım, ardında altı kişi var. Yavaş yavaş.','joy|Kaplumbağa hikâyesini süvariye anlattık. Sonunu bilmiyorlarmış! Suratlarını görmeliydiniz!'],
  birikim:[['joy|Otuz altın oldu! Yine üçe böldüm! Annem “bana yollama, kendine palto al” demiş, bana da yolladı bir şeyler!','calm|Annem fazlasıyla tavuk almış. İki tane. Birine adımı koymuş. Her gün yumurtluyormuş, gurur duydum.'],'calm|Kutu hâlâ kapalı. Her gece sallıyorum, sesi iyi geliyor. Açmadım.','joy|Petit Bey formu imzaladı! Size borç verebiliyorum! Üç nüsha, iki şahit! Vazgeçtim!'],
  kitap:[['joy|Kitap bitti! Çadırca! Sonunda bir adam eve dönüyordu, kimse konuşmadı bir süre. Yenisi var mı?','calm|Hâlâ sesli okuyorum, hâlâ uyuyorlar. Doktor duydu, hastalara da okumamı istedi. Uyutuyormuşum.'],'joy|O kitabı bıraktım, öbürünü aldım! İçinde korsan var! Üç günde yarıladım! Suç benim değilmiş, kitabınmış!','warm|Birlikte baktığımız sayfayı geçtim {call}. Kırk sayfa oldu. O sayfada bir leke var, sizin çayınız, silmedim.'],
  sonuncu:[['joy|Altmış adım! Hâlâ sonuncuyum, ama önümdeki korkuyor artık, arkasına bakıyor!','calm|Saymayı bıraktım, koşuyorum yalnız. Dün sondan ikinciydim. Birinin ayağı burkulmuş. Olsun.'],'warm|Sizinle koştuktan sonra iki kişi daha katıldı arkaya. Dört sonuncuyuz. En çok biz gülüyoruz.','calm|Erken kalkıp koşuyorum. İlk hafta ölüyordum. Dün bir baktım, nefesim yetiyor. Yetmesi garip geldi.'],
  isteksiz:['warm|“Çoğu gün istemiyor” demiştiniz ya. Bunu kâğıda yazdım, çadırın direğine astım. Altına herkes bir çentik atmış.','calm|Beş dakika usulünü deniyorum. İstemeden başlıyorum. Dün beşinci dakikada unuttum istemediğimi.','calm|“Hep istiyorum” demiştiniz. Ben o gün çok düşündüm. Sonra Morel’e sordum, o “çoğu gün istemem” dedi. Rahatladım.']
};
for (const matter of Words.ranks.matters) matter.then = matter.then || came[matter.id];
})(typeof ArmyWords !== 'undefined' ? ArmyWords : require('./army-words.js'));
if (typeof module !== 'undefined') module.exports = require('./army-words.js');
