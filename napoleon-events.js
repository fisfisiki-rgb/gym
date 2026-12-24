'use strict';

// What happens between two campaigns. Each chapter with a camp has one slot:
// either a courier with one of three events, or two officers who want to join the staff.
const STAFF_OFFERS = {
  toulon: ['marmont','berthier'],
  italya: ['lannes','massena'],
  paris: ['murat','davout'],
  austerlitz: ['ney','soult']
};
const COURIERS = {
  brienne: [
    { id:'tuileries', year:1792, title:'Tuileries’de Bir Ağustos Günü',
      text:'Kalabalık saraya giriyor, kralın İsviçreli muhafızları dağıldı. Sen sivil kıyafetle kenardasın. Yanında yaralı bir muhafız yere düştü.',
      choices:[
        { label:'Muhafızı kalabalığın elinden al', desc:'Bir subay gibi davran.', fx:{ people:8, prestige:6, army:-4 }, result:'“Bu zavallıyı bırakalım” dedin ve seni dinlediler. Kalabalığa da emir verilebildiğini o gün öğrendin.' },
        { label:'Uzaktan izle ve not al', desc:'Savunma nerede çöktü?', fx:{ army:9, people:-4 }, units:{ art:1 }, result:'Birkaç top doğru yerde dursaydı sonuç değişirdi. Bunu unutmayacaksın.' }
      ] },
    { id:'korsika', year:1793, title:'Korsika’dan Kaçış',
      text:'Paoli ile yolların ayrıldı ve ailenin evi yağmalandı. Annen kardeşlerinle Marsilya’ya parasız indi.',
      choices:[
        { label:'Maaşının çoğunu ailene ver', desc:'Aylarca tek öğünle idare edeceksin.', fx:{ people:10, prestige:3, treasury:-7 }, result:'Küçük bir ev tuttular. Alayda da adın “ailesine bakan yüzbaşı” oldu.' },
        { label:'Hemen birliğine dön', desc:'Terfi edersen hepsini kurtarırsın.', fx:{ army:7, treasury:4, people:-5 }, units:{ inf:1 }, result:'Yola aynı gece çıktın. Annen bir şey demedi, yalnızca başını salladı.' }
      ] },
    { id:'beaucaire', year:1793, title:'Beaucaire’de Akşam Yemeği',
      text:'Bir handa dört tüccarla iç savaşı tartıştın. Konuşmayı küçük bir kitap hâline getirebilirsin.',
      choices:[
        { label:'Kitabı bastır', desc:'Paris’te okunabilir.', fx:{ prestige:11, treasury:-6 }, result:'Kitap doğru masalara ulaştı. Robespierre’in kardeşi adını bir kenara yazdı.' },
        { label:'Yazma, yola devam et', desc:'Barut konvoyu gecikmesin.', fx:{ army:8, treasury:4, prestige:-3 }, units:{ art:1 }, result:'Konvoy zamanında vardı. Toulon’a giden yolda işe yarayacak iki top da senin oldu.' }
      ] }
  ],
  misir: [
    { id:'nil', year:1798, title:'Filo Yandı',
      text:'Nelson, Abukir Koyu’nda Fransız filosunu yok etti. Fransa’ya dönüş yolu kapandı ve ordu bunu henüz bilmiyor.',
      choices:[
        { label:'Askerlere gerçeği söyle', desc:'Gemi yok, burada kalıp düzen kuracağız.', fx:{ people:9, prestige:6, army:-5 }, result:'Önce uzun bir sessizlik oldu. Sonra ambarları ve atölyeleri kurmaya başladılar.' },
        { label:'Haberi sakla, yerel vergiyi artır', desc:'Zaman kazan ve kasayı doldur.', fx:{ treasury:13, army:3, people:-9 }, result:'Kasa doldu, ama haber çarşıdan kışlaya üç günde ulaştı.' }
      ] },
    { id:'yafa', year:1799, title:'Yafa’da Veba',
      text:'Hastane koğuşları dolu. Doktorlar içeri girmemeni istiyor, askerler ise unutulduklarını düşünüyor.',
      choices:[
        { label:'Koğuşa gir, hastalarla konuş', desc:'Büyük bir risk ve büyük bir jest.', fx:{ people:10, army:7, treasury:-7 }, result:'Bir askerin kaldırılmasına kendi elinle yardım ettin. Bu sahne yıllarca anlatılacak.' },
        { label:'Hastaneyi tecrit et', desc:'Sağlam birlikleri koru.', fx:{ army:9, prestige:-5, people:-4 }, units:{ inf:1 }, result:'Salgın birliklere yayılmadı. Ama kimse o günden söz etmek istemiyor.' }
      ] },
    { id:'bilgin', year:1799, title:'Enstitünün İsteği',
      text:'Kahire’deki bilginler Yukarı Mısır’ı çizmek için muhafız ve para istiyor. Generallerin bunu israf sayıyor.',
      choices:[
        { label:'İstediklerini ver', desc:'Kılıçtan uzun ömürlü bir eser.', fx:{ prestige:13, treasury:-9 }, result:'Çizimler sandık sandık geldi. Avrupa bu kitabı yıllarca konuşacak.' },
        { label:'Askeri haritalar çizsinler', desc:'Bilimi seferin hizmetine ver.', fx:{ army:8, prestige:2, people:-3 }, units:{ art:1 }, result:'Kuyuların ve geçitlerin yeri artık belli. Topçu geçebileceği yolları biliyor.' }
      ] }
  ],
  tac: [
    { id:'boulogne', year:1804, title:'Boulogne Kampı',
      text:'Manş kıyısında büyük bir ordu bekliyor. İngiltere sisin ardında. Kışı nasıl geçireceksin?',
      choices:[
        { label:'Her gün talim', desc:'Tümenler birlikte hareket etmeyi öğrensin.', fx:{ army:12, treasury:-9 }, units:{ inf:1 }, result:'Aylar sonra bu askerler Ren’e şaşırtıcı bir hızla yürüyecek.' },
        { label:'Çıkarma tekneleri yaptır', desc:'Limanlar iş görsün, Londra korksun.', fx:{ prestige:9, people:7, treasury:-10 }, result:'İki bin tekne limanı doldurdu. Londra’da kilise çanları nöbet tutuyor.' }
      ] },
    { id:'nisan', year:1804, title:'Légion d’honneur',
      text:'İlk nişanlar dağıtılacak. Danışmanların bunlara “oyuncak” diyor. Sen insanların böyle oyuncaklarla yönetildiğini söylüyorsun.',
      choices:[
        { label:'Nişanı herkese aç', desc:'Er de alsın, bilgin de.', fx:{ people:9, army:6, treasury:-8 }, result:'Bir davulcu ile bir kimyager aynı sırada durdu.' },
        { label:'Yalnız subaylara ver', desc:'Az ve değerli kalsın.', fx:{ prestige:9, army:4, people:-5 }, units:{ cav:1 }, result:'Subaylar göğüslerini gere gere dolaşıyor. Erler ise saymayı bıraktı.' }
      ] },
    { id:'donanma', year:1805, title:'Trafalgar',
      text:'Villeneuve’ün filosu Nelson’a yenildi. Nelson öldü, ama denizler artık İngiltere’nin.',
      choices:[
        { label:'Donanmayı yeniden kur', desc:'Uzun ve pahalı bir iş.', fx:{ prestige:9, people:4, treasury:-12 }, result:'Tersaneler doldu. Meyvesini görmek yıllar alacak.' },
        { label:'Denizi bırak, karaya dön', desc:'Denizcileri topçu yap.', fx:{ army:7, prestige:-5, treasury:4 }, units:{ art:1 }, result:'Gemi topçuları kara bataryalarına geçti. Bütün dikkatin artık Viyana yolunda.' }
      ] }
  ],
  rusya: [
    { id:'malet', year:1812, title:'Paris’te Sahte Haber',
      text:'General Malet öldüğünü duyurup birkaç saatliğine Paris’i ele geçirdi. Kimse oğlunu tahta çağırmayı akıl etmedi.',
      choices:[
        { label:'Hemen Paris’e dön', desc:'Orduyu mareşallere bırak.', fx:{ prestige:9, people:6, army:-9 }, result:'Kızakla on üç günde geldin. Ertesi sabah bakanlar seni masanda buldu.' },
        { label:'Bir bildiriyle yetin', desc:'Askerin yanında kal.', fx:{ army:9, prestige:-7 }, result:'Asker gitmediğini gördü. Paris’teki fısıltılar ise sürüyor.' }
      ] },
    { id:'berezina', year:1812, title:'Berezina', marched:true,
      text:'Köprü yok, nehir buz parçalarıyla dolu. General Eblé’nin istihkâmcıları suya girmeye hazır.',
      choices:[
        { label:'Köprüyü kurdur, herkesi bekle', desc:'Geride kalanlar da geçsin.', fx:{ people:11, prestige:4, army:-7 }, result:'İstihkâmcıların çoğu dönmedi. Binlerce insan onların sayesinde geçti.' },
        { label:'Muharip birlikleri geçir, köprüyü yak', desc:'Orduyu kurtar.', fx:{ army:8, people:-11 }, units:{ inf:1 }, result:'Çekirdek kadro kurtuldu. Karşı kıyıda kalanları kimse unutmayacak.' }
      ] },
    { id:'marie', year:1813, title:'Marie-Louise’ler',
      text:'Boş kalan alaylar için yaşı gelmemiş gençler çağrılıyor. Çoğu tüfek doldurmayı yürürken öğrenecek.',
      choices:[
        { label:'Gençleri çağır', desc:'Alaylar dolsun.', fx:{ people:-11, army:4 }, units:{ inf:3 }, result:'Sakalsız askerler geldi. İlk ateşte kaçmayacaklarını kimse beklemiyordu.' },
        { label:'Çağrıyı ertele', desc:'Köyler nefes alsın.', fx:{ people:11, army:-5, prestige:2 }, result:'Hasat kalkana kadar kimse alınmadı. Saflar seyrek, köyler minnettar.' }
      ] }
  ],
  leipzig: [
    { id:'altigun', year:1814, title:'Altı Gün',
      text:'Blücher’in kolları birbirinden kopuk ilerliyor. Elinde yorgun ve küçük bir ordu var, ama aradaki yolları biliyorsun.',
      choices:[
        { label:'Kollara tek tek saldır', desc:'Altı günde dört muharebe.', fx:{ prestige:12, army:-8, people:3 }, result:'Champaubert, Montmirail, Château-Thierry, Vauchamps. Avrupa hâlâ bitmediğini gördü.' },
        { label:'Gücünü Paris önünde topla', desc:'Asker dinlensin.', fx:{ army:9, treasury:-5, prestige:-3 }, units:{ inf:1 }, result:'Siperler derinleşti. Koalisyon acele etmiyor, ama artık sen de etmiyorsun.' }
      ] },
    { id:'talleyrand', year:1814, title:'Talleyrand’ın Ziyareti',
      text:'Eski dışişleri bakanı herkesle görüşüyor. Sana da nazik bir gülümsemeyle geldi. Kimin adına konuştuğunu söylemiyor.',
      choices:[
        { label:'Onu yeniden işe al', desc:'Tehlikeli, ama kapı açar.', fx:{ treasury:11, prestige:5, army:-6 }, result:'Londra’dan ve Viyana’dan mektuplar gelmeye başladı. Kaçının sana gösterilmediğini bilmiyorsun.' },
        { label:'Kapıyı göster', desc:'Mareşaller memnun olur.', fx:{ army:8, people:4, treasury:-6 }, result:'Topallayarak çıktı. Kapıda bekleyen araba senin araban değildi.' }
      ] },
    { id:'koyluler', year:1814, title:'Köylüler Silahlanıyor',
      text:'Champagne köylüleri yabancı kollara saldırıyor. Düzenli ordu değiller, ama yolları çok iyi biliyorlar.',
      choices:[
        { label:'Onlara subay ve barut gönder', desc:'Düşmanın arkası karışsın.', fx:{ people:9, army:4, treasury:-9 }, units:{ cav:1 }, result:'Kazak devriyeleri artık gruplar hâlinde geziyor. Geceleri hiç çıkmıyorlar.' },
        { label:'Evlerinde kalmalarını söyle', desc:'Misillemeden koru.', fx:{ people:6, prestige:4, army:-4 }, result:'Köyler yanmadı. Bazıları silahını yine de gömdüğü yerde tuttu.' }
      ] }
  ]
};
// The draw follows the campaign seed. A slot never asks about something that did not happen.
function courierFor(run, chapterId) {
  const deck = (COURIERS[chapterId] || []).filter(e => !e.marched || run.marched);
  return deck.length ? Field.shuffled(deck,Field.random(run.seed + ':' + chapterId))[0] : null;
}

const ENDING_HINTS = {
  prague:'Leipzig öncesi masaya güçlü bir halk, itibar ve hazineyle otur.',
  elba:'1814’te bir imzayla yetin.',
  supreme:'Son muharebeyi kazan.',
  peace:'Wellington’a elçi yolla. Halk, hazine ve itibar yüksek olsun.',
  exile:'Son muharebeyi kaybet.',
  winter:'Moskova yolunda ordunu tüket.',
  revolt:'Halkın desteğini sıfırla.',
  collapse:'Ordunu, hazineni veya itibarını sıfırla.'
};

// Long goals. Each reads the saved records only.
const HONOURS = [
  { name:'İlk Kan', text:'Seferde bir muharebe kazan.', value:m => m.battlesWon || 0, goal:1 },
  { name:'Yenilmez', text:'Tek seferde 7 zafer kazan.', value:m => m.bestWins || 0, goal:7 },
  { name:'Kalemin Gücü', text:'İki barış sonuna da ulaş.', value:m => ['peace','prague'].filter(e => m.endings.includes(e)).length, goal:2 },
  { name:'Mareşal Asası', text:'Mareşal zorluğunda zafer veya barışla bitir.', value:m => m.hardWins || 0, goal:1 },
  { name:'Tam Kurmay', text:'Sekiz subayın hepsiyle muharebe kazan.', value:m => (m.officersWon || []).length, goal:8 },
  { name:'Talim Ustası', text:'Talimde 14 altın madalya topla.', value:m => Object.entries(m.drills).filter(([k,n]) => Field.medal(n,k.endsWith('-hard')) === 'Altın').length, goal:14 },
  { name:'Nöbetçi', text:'Günün Muharebesi’ni 7 gün üst üste kazan.', value:m => m.bestWatch || 0, goal:7 },
  { name:'Kusursuz Emir', text:'Günün Muharebesi’nde olası en iyi sonucu al.', value:m => m.perfectDays || 0, goal:1 },
  { name:'Emir Ustası', text:'16 emir kartının hepsini en az bir kez oyna.', value:m => (m.cardsPlayed || []).length, goal:16 },
  { name:'Uzun Yürüyüş', text:'Bir yürüyüşte 10 muharebe kazan.', value:m => m.marchBest || 0, goal:10 },
  { name:'Demir Disiplin', text:'LifeQuest hedefini 30 gün tut.', value:m => m.discipline || 0, goal:30 },
  { name:'Bütün Yollar', text:'Sekiz sonun hepsini aç.', value:m => m.endings.length, goal:8 }
];
