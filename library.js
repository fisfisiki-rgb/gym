'use strict';
// Main quests are installed once as normal, editable tasks, never as side quests.
// First wave: each skill has three recurring quests that share the seven days.
const mainQuests = [
  {id:'balance', skill:'power', icon:'shield', effort:'easy', gold:10, name:'Tek ayak üzerinde dengede kal', days:[1,3,5],
    steps:['Destek alarak sol ayakta 20 saniye dur','Sağ ayakta tekrarla']},
  {id:'mobility', skill:'power', icon:'shoes', effort:'easy', gold:10, name:'5 dakika eklem hareketleri yap', days:[2,6],
    note:'Omuzlarını, kalçanı ve ayak bileklerini rahat bir aralıkta döndür.'},
  {id:'formcheck', skill:'power', icon:'gym', effort:'mid', gold:15, name:'Bir hareketin tekniğini çalış', days:[4,0],
    steps:['Bir egzersiz seç ve doğru formunu incele','Ağırlıksız 5 yavaş tekrar yap']},

  {id:'recall', skill:'mind', icon:'book', effort:'mid', gold:15, name:'Hafızanı 3 soruyla sına', days:[1,4],
    steps:['Çalıştığın konudan 3 soru yaz','Notlarına bakmadan cevapla','Yanıtlarını kontrol et']},
  {id:'sketch', skill:'mind', icon:'star', effort:'mid', gold:15, name:'Bir fikrin zihin haritasını çiz', days:[2,5,0],
    note:'Ana fikri ortaya yaz. Önce aklından üç dal ve birer örnek çiz, sonra kaynağa bakıp eksikleri ekle.'},
  {id:'puzzle', skill:'mind', icon:'jewel', effort:'easy', gold:10, name:'Bir mantık bulmacası çöz', days:[3,6],
    note:'Sudoku, satranç problemi veya bir bilmece seç.'},

  {id:'eyes', skill:'health', icon:'heart', effort:'easy', gold:5, name:'Gözlerini dinlendir', target:3, days:[1,3,6],
    note:'Her molada ekrandan uzaklaş ve 20 saniye uzağa bak.'},
  {id:'snack', skill:'health', icon:'potion', effort:'easy', gold:10, name:'İki malzemeli bir ara öğün hazırla', days:[2,5],
    note:'Yoğurt ve meyve ya da salatalık ve peynir deneyebilirsin.'},
  {id:'winddown', skill:'health', icon:'moon', effort:'easy', gold:10, name:'Uyku ortamını hazırla', days:[4,0],
    steps:['Odayı havalandır','Işığı azalt','Telefonu sessize al']},

  {id:'clearspace', skill:'focus', icon:'star', effort:'easy', gold:5, name:'5 eşyayı yerine kaldır', target:5, days:[1,4,6],
    note:'Masandan veya çantandan başla.'},
  {id:'firststep', skill:'focus', icon:'bolt', effort:'mid', gold:15, name:'Zor bir işe 10 dakika ayır', days:[2,5],
    steps:['En küçük ilk adımı yaz','10 dakikalık sayaç kur ve başla','Sıradaki adımı not et']},
  {id:'quiet', skill:'focus', icon:'shield', effort:'easy', gold:5, name:'Dikkatini dağıtan bir bildirimi kapat', days:[3,0],
    note:'Bir uygulamanın gereksiz uyarılarını veya bir sohbeti sessize al.'},

  {id:'unitprice', skill:'money', icon:'coin', effort:'mid', gold:15, name:'İki ürünün birim fiyatını karşılaştır', days:[1,5],
    note:'Aynı ürünün farklı paketlerini kilo, litre veya adet başına hesapla.'},
  {id:'wishlist', skill:'money', icon:'flag', effort:'easy', gold:5, name:'Bir isteğin fiyatını not et', days:[2,4,6],
    note:'Almadan önce ihtiyacını ve ne sıklıkla kullanacağını düşün.'},
  {id:'pantry', skill:'money', icon:'coin', effort:'easy', gold:10, name:'Evdekilerle bir öğün planla', days:[3,0],
    steps:['Önce tüketmen gereken bir malzeme seç','Alışveriş yapmadan hazırlayabileceğin bir yemek yaz']},

  {id:'voice', skill:'charm', icon:'jewel', effort:'easy', gold:10, name:'Bir dakikalık ses kaydıyla konuşmanı çalış', days:[1,4],
    steps:['Günün bir anını anlatıp kaydet','Dinle ve daha net söyleyebileceğin bir cümleyi tekrarla']},
  {id:'question', skill:'charm', icon:'heart', effort:'easy', gold:5, name:'Birine açık uçlu bir soru sor', days:[2,5,0],
    note:'Örneğin “Bugün seni en çok ne güldürdü?” diye sor.'},
  {id:'memory', skill:'charm', icon:'star', effort:'easy', gold:10, name:'Bir arkadaşınla güzel bir anını paylaş', days:[3,6],
    note:'Eski bir fotoğraf veya ikinizi güldüren bir olayı hatırlatan bir mesaj gönder.'}
];
// Second wave: each skill has a different quest for every weekday, so none repeats within a week.
// Every day mixes easy and medium quests with a single hard one.
const weekQuests = [
  // Pazartesi
  {id:'pyramid', skill:'power', icon:'gym', effort:'hard', gold:25, name:'Squat piramidini tamamla', days:[1],
    steps:['10 squat','15 squat','20 squat','15 squat','10 squat']},
  {id:'concept', skill:'mind', icon:'star', effort:'easy', gold:10, name:'Yeni bir kavramı kendi cümlenle açıkla', days:[1],
    note:'Bugün karşına çıkan ve tam bilmediğin bir kelime ya da fikir seç.'},
  {id:'standup', skill:'health', icon:'shoes', effort:'easy', gold:5, name:'Otururken kalk ve 2 dakika hareket et', target:4, days:[1],
    note:'Molaları güne yay.'},
  {id:'weekthree', skill:'focus', icon:'flag', effort:'mid', gold:15, name:'Haftanın 3 önceliğini belirle', days:[1],
    steps:['Üç önceliği yaz','Her birine bir gün ver','Bu hafta yapmayacağın bir işi listeden çıkar']},
  {id:'daylimit', skill:'money', icon:'shield', effort:'mid', gold:15, name:'Günlük harcama sınırı koy', days:[1],
    steps:['Bugün için bir üst sınır yaz','Günün sonunda gerçek harcamanla karşılaştır']},
  {id:'byname', skill:'charm', icon:'jewel', effort:'easy', gold:10, name:'Konuşurken 3 kişiye adıyla seslen', target:3, days:[1]},
  // Salı
  {id:'carry', skill:'power', icon:'gym', effort:'mid', gold:15, name:'Ağır çantayla yürü', target:4, days:[2],
    note:'Bir çantayı doldur ve dik durarak 30 adım at. Her turda el değiştir.'},
  {id:'onepage', skill:'mind', icon:'book', effort:'mid', gold:15, name:'Bir konuyu tek sayfada özetle', days:[2],
    steps:['Kaynağa bakmadan aklındakileri yaz','Eksikleri kaynaktan tamamla','En önemli cümlenin altını çiz']},
  {id:'nosugar', skill:'health', icon:'water', effort:'easy', gold:10, name:'Şekerli içecek içme', days:[2],
    note:'Yerine su, maden suyu veya şekersiz çay iç.'},
  {id:'twominutes', skill:'focus', icon:'bolt', effort:'easy', gold:5, name:'2 dakikada biten bir işi hemen yap', target:3, days:[2],
    note:'Çöpü at, bir formu doldur veya bardağı yıka.'},
  {id:'sellitem', skill:'money', icon:'coin', effort:'mid', gold:15, name:'Satabileceğin bir eşya bul', days:[2],
    steps:['Kullanmadığın bir eşya seç','Benzer ilanların fiyatlarına bak','Fotoğrafını çek ve bir fiyat yaz']},
  {id:'longtalk', skill:'charm', icon:'jewel', effort:'hard', gold:25, name:'Biriyle 10 dakika kesintisiz sohbet et', days:[2],
    note:'Telefonu kaldır. Anlattığı şeyle ilgili en az iki soru sor.'},
  // Çarşamba
  {id:'calves', skill:'power', icon:'shoes', effort:'easy', gold:10, name:'15 tekrar baldır yükselişi yap', target:3, days:[3],
    note:'Duvardan destek al. Yukarıda bir saniye bekle, yavaş in.'},
  {id:'documentary', skill:'mind', icon:'star', effort:'mid', gold:15, name:'Bir belgeselden 3 bilgi çıkar', days:[3],
    steps:['En az 20 dakika izle','Öğrendiğin üç bilgiyi yaz']},
  {id:'neckback', skill:'health', icon:'heart', effort:'easy', gold:10, name:'Boynunu ve sırtını gevşet', days:[3],
    steps:['Boynunu her iki yana 20 saniye eğ','Omuzlarını 10 kez geriye çevir','Sırtın duvardayken kollarını 10 kez yukarı kaydır']},
  {id:'drawer', skill:'focus', icon:'star', effort:'mid', gold:15, name:'Bir çekmeceyi baştan düzenle', days:[3],
    steps:['İçindekilerin hepsini çıkar','Kullanmadıklarını ayır','Kalanları yerleştir']},
  {id:'earnskill', skill:'money', icon:'bolt', effort:'hard', gold:25, name:'Para kazandıracak bir beceriye 30 dakika ayır', days:[3],
    note:'Tasarım, yazılım, çeviri, video kurgu ya da seçtiğin başka bir alan.'},
  {id:'mirror', skill:'charm', icon:'shield', effort:'easy', gold:10, name:'Aynada duruşunu ve göz temasını çalış', days:[3],
    steps:['Omuzların geride 1 dakika dik dur','Gözünü kaçırmadan kendini tanıt']},
  // Perşembe
  {id:'slowpush', skill:'power', icon:'gym', effort:'hard', gold:25, name:'6 tekrar yavaş inişli şınav çek', target:4, days:[4],
    note:'Her tekrarda 4 saniyede in. Zorlanırsan dizlerini yere koy.'},
  {id:'mistake', skill:'mind', icon:'book', effort:'mid', gold:15, name:'Eski bir hatanı yeniden çöz', days:[4],
    steps:['Yanlış yaptığın bir soru veya iş seç','Çözüme bakmadan tekrar dene','Hatanın nedenini bir cümleyle yaz']},
  {id:'colors', skill:'health', icon:'heart', effort:'mid', gold:15, name:'3 farklı renkte sebze veya meyve ye', target:3, days:[4]},
  {id:'apps', skill:'focus', icon:'bolt', effort:'easy', gold:5, name:'Kullanmadığın bir uygulamayı sil', target:3, days:[4]},
  {id:'moneyterm', skill:'money', icon:'book', effort:'easy', gold:10, name:'Bir finans terimini öğren', days:[4],
    note:'Bileşik faiz, enflasyon veya likidite ile başlayabilirsin.'},
  {id:'feedback', skill:'charm', icon:'star', effort:'mid', gold:15, name:'Birinden dürüst bir eleştiri iste', days:[4],
    note:'“Sence neyi daha iyi yapabilirim?” diye sor ve savunmaya geçmeden dinle.'},
  // Cuma
  {id:'bridge', skill:'power', icon:'gym', effort:'easy', gold:10, name:'15 tekrar kalça köprüsü yap', target:3, days:[5],
    note:'Yukarıda iki saniye sık.'},
  {id:'otherside', skill:'mind', icon:'shield', effort:'mid', gold:15, name:'Kendi görüşünün karşıtını savun', days:[5],
    steps:['İnandığın bir görüşü yaz','Ona karşı en güçlü iki argümanı bul','Fikrinde neyin değiştiğini not et']},
  {id:'legsup', skill:'health', icon:'moon', effort:'easy', gold:10, name:'Bacaklarını duvara uzatıp dinlen', days:[5],
    note:'Sırtüstü yat ve 5 dakika telefonsuz kal.'},
  {id:'phonefree', skill:'focus', icon:'shield', effort:'hard', gold:25, name:'90 dakika telefona dokunma', days:[5],
    note:'Uçak moduna al ve gözünün önünden kaldır.'},
  {id:'weekendcash', skill:'money', icon:'flag', effort:'easy', gold:10, name:'Hafta sonu bütçeni belirle', days:[5],
    note:'Yemek, ulaşım ve eğlence için ayrı tutarlar yaz.'},
  {id:'fulllisten', skill:'charm', icon:'heart', effort:'mid', gold:15, name:'Birini sözünü kesmeden dinle', days:[5],
    note:'Cevap vermeden önce anladığını kendi cümlenle söyle.'},
  // Cumartesi
  {id:'newmove', skill:'power', icon:'gym', effort:'mid', gold:15, name:'Hiç yapmadığın bir egzersizi dene', days:[6],
    steps:['Bir hareket seç','Doğru formunu izle','Hafif ağırlıkla veya ağırlıksız 3 set yap']},
  {id:'research', skill:'mind', icon:'book', effort:'hard', gold:25, name:'Merak ettiğin bir soruyu araştır', days:[6],
    steps:['Soruyu yaz','Üç farklı kaynağa bak','Cevabını beş cümleyle yaz']},
  {id:'recipe', skill:'health', icon:'potion', effort:'mid', gold:20, name:'Yeni bir tarif dene', days:[6],
    steps:['Protein içeren bir tarif seç','Malzemeleri hazırla','Pişir ve 10 üzerinden puan ver']},
  {id:'deepclean', skill:'focus', icon:'water', effort:'mid', gold:15, name:'Evin bir köşesini iyice temizle', days:[6],
    note:'Masa altı, banyo lavabosu veya buzdolabının bir rafı.'},
  {id:'repair', skill:'money', icon:'shield', effort:'mid', gold:15, name:'Yenisini almak yerine bir eşyanı onar', days:[6],
    note:'Kopan düğme, gevşek vida veya kirli ayakkabı da sayılır.'},
  {id:'combo', skill:'charm', icon:'jewel', effort:'easy', gold:10, name:'Yeni bir kombin dene', days:[6],
    note:'Dolabındaki iki parçayı ilk kez birlikte giy.'},
  // Pazar
  {id:'hips', skill:'power', icon:'shoes', effort:'easy', gold:10, name:'Kalçanı ve arka bacağını esnet', days:[0],
    steps:['Kalça esnetme, her taraf 1 dakika','Arka bacak esnetme, her taraf 1 dakika','Çocuk pozu, 1 dakika']},
  {id:'verse', skill:'mind', icon:'book', effort:'mid', gold:15, name:'Bir şiirden 8 dize ezberle', days:[0],
    note:'Şarkı sözü de olur. Son denemende bakmadan söyle.'},
  {id:'offline', skill:'health', icon:'heart', effort:'hard', gold:25, name:'2 saat ekransız vakit geçir', days:[0],
    note:'Dışarı çık, yemek yap ya da birileriyle otur.'},
  {id:'weekreview', skill:'focus', icon:'flag', effort:'mid', gold:15, name:'Haftanı değerlendir', days:[0],
    steps:['İyi giden üç şeyi yaz','Aksayan bir şeyi ve nedenini yaz','Gelecek hafta değiştireceğin tek şeyi seç']},
  {id:'yearcost', skill:'money', icon:'coin', effort:'mid', gold:15, name:'Bir alışkanlığının yıllık maliyetini bul', days:[0],
    steps:['Sık yaptığın bir harcama seç','Haftalık tutarını 52 ile çarp','O parayla başka ne alabileceğini yaz']},
  {id:'reconnect', skill:'charm', icon:'heart', effort:'easy', gold:10, name:'Uzun süredir konuşmadığın birine yaz', days:[0]}
];
const studyQuests = [
  {id:'study20', skill:'mind', icon:'book', effort:'mid', gold:15, name:'20 dakika ders çalışma',
    note:'Yapılırsa +8 rütbe puanı · yapılmazsa −12. 1 saat yaparsan yerine geçer.'},
  {id:'study60', skill:'mind', icon:'book', effort:'hard', gold:30, name:'1 saat ders çalışma',
    note:'Yapılırsa +22 rütbe puanı · yapılmazsa ceza yok. 20 dk ile çift sayılmaz.'}
];
// Missing it costs a rank, like kreatin and teeth. The lesson in english.js ticks it.
const englishQuests = [
  {id:'english', skill:'mind', icon:'book', effort:'mid', gold:15, time:'20:00', name:'İngilizce kalıbını öğren',
    note:'Dersi bitirince kendiliğinden işaretlenir.'}
];
// Append later additions as a new wave. Saves then receive only the waves they lack.
const mainWaves = [mainQuests, weekQuests, studyQuests, englishQuests];
const GYM_DAYS = [0,1,2,3,4,6];
// Tasks marked with side can also be drawn as a side quest, so they must be doable at any hour.
const library = [
  // Güç
  {id:'warmup', skill:'power', icon:'bolt', effort:'easy', gold:10, name:'5 dakikalık ısınma yap', note:'Hafif yürüyüşle başla, kol ve bacaklarını hareket ettir.'},
  {id:'logset', skill:'power', icon:'book', effort:'easy', gold:5, name:'Son antrenmanındaki setleri kaydet', note:'Hareket, ağırlık ve tekrar sayısını yaz.'},
  {id:'circuit', skill:'power', icon:'gym', effort:'hard', gold:25, name:'Vücut ağırlığıyla bir tur çalış', target:3, note:'Her turda 8 squat, 5 duvar şınavı ve 20 saniye yerinde yürüyüş yap.'},
  {id:'pushup', skill:'power', icon:'gym', effort:'mid', gold:15, name:'30 şınav çek', note:'Setlere bölebilirsin', side:true},
  {id:'squat', skill:'power', icon:'gym', effort:'mid', gold:15, name:'40 squat yap', note:'Setlere bölebilirsin', side:true},
  {id:'plank', skill:'power', icon:'shield', effort:'easy', gold:10, name:'2 dakika plank yap', side:true},
  {id:'stretch', skill:'power', icon:'gym', effort:'easy', gold:10, name:'10 dakika esneme yap', side:true},
  {id:'stairs', skill:'power', icon:'shoes', effort:'easy', gold:5, name:'Asansör yerine merdiven kullan'},
  {id:'train', skill:'power', icon:'gym', effort:'hard', gold:30, name:'Antrenman yap', time:'18:30', days:GYM_DAYS},
  {id:'core', skill:'power', icon:'gym', effort:'mid', gold:15, name:'Karın antrenmanı yap', days:[1,3,5]},
  {id:'run', skill:'power', icon:'shoes', effort:'hard', gold:30, name:'20 dakika koş', time:'17:00', days:[2,4,6]},
  {id:'protein', skill:'power', icon:'potion', effort:'mid', gold:15, name:'Her öğünde protein ye'},
  {id:'trainplan', skill:'power', icon:'book', effort:'easy', gold:5, name:'Yarınki antrenmanı planla', time:'21:30'},
  // Zekâ
  {id:'cards', skill:'mind', icon:'book', effort:'mid', gold:15, name:'Soru kartı hazırla', target:5, note:'Bir yüzüne soruyu, arkasına cevabı yaz.'},
  {id:'listen', skill:'mind', icon:'star', effort:'mid', gold:15, name:'Bir podcast bölümünden not çıkar', steps:['10 dakika dinle','İki yeni bilgi yaz']},
  {id:'story', skill:'mind', icon:'book', effort:'hard', gold:25, name:'200 kelimelik bir öykü yaz', note:'İlk cümlede kahramanın kaybettiği bir şeyi anlat.'},
  {id:'study', skill:'mind', icon:'book', effort:'hard', gold:30, name:'1 saat ders çalış', time:'15:00', note:'Telefonu başka odaya koy'},
  {id:'pomodoro', skill:'mind', icon:'bolt', effort:'mid', gold:20, name:'Pomodoro tamamla', target:3, note:'25 dakika çalış, 5 dakika ara'},
  {id:'review', skill:'mind', icon:'book', effort:'mid', gold:15, name:'Günün ders notlarını tekrar et', time:'20:30', days:[1,2,3,4,5]},
  {id:'solve', skill:'mind', icon:'star', effort:'mid', gold:15, name:'5 soru çöz', side:true},
  {id:'words', skill:'mind', icon:'book', effort:'mid', gold:15, name:'Bir İngilizce kalıbı gerçekten kullan', note:'Konuşurken, mesajda ya da kendi kendine: bir cümle yeter.', side:true},
  {id:'video', skill:'mind', icon:'star', effort:'easy', gold:10, name:'İngilizce bir video izle', side:true},
  {id:'article', skill:'mind', icon:'book', effort:'mid', gold:15, name:'Bir makale oku', side:true},
  {id:'read15', skill:'mind', icon:'book', effort:'mid', gold:15, name:'15 dakika kitap oku', side:true},
  {id:'pages', skill:'mind', icon:'book', effort:'mid', gold:20, name:'20 sayfa kitap oku', time:'22:00'},
  {id:'learned', skill:'mind', icon:'star', effort:'easy', gold:10, name:'Bugün öğrendiğin bir şeyi yaz', side:true},
  {id:'code', skill:'mind', icon:'bolt', effort:'hard', gold:25, name:'30 dakika kod yaz'},
  {id:'exams', skill:'mind', icon:'flag', effort:'easy', gold:5, name:'Sınav ve teslim tarihlerini kontrol et', time:'10:00', days:[1]},
  // Sağlık
  {id:'slowmeal', skill:'health', icon:'heart', effort:'easy', gold:10, name:'Bir öğünü ekransız ye'},
  {id:'bottle', skill:'health', icon:'water', effort:'easy', gold:5, name:'Mataranı yıka ve doldur'},
  {id:'prepmeal', skill:'health', icon:'heart', effort:'mid', gold:20, name:'Sonraki öğününü hazırla', steps:['Malzemeleri seç','Yemeği hazırla','Uygun bir kapta sakla']},
  {id:'water8', skill:'health', icon:'water', effort:'easy', gold:10, name:'8 bardak su iç', target:8},
  {id:'breakfast', skill:'health', icon:'heart', effort:'easy', gold:10, name:'Kahvaltı yap', time:'09:00'},
  {id:'greens', skill:'health', icon:'heart', effort:'easy', gold:10, name:'Bir öğünde sebze ye', side:true},
  {id:'fruit', skill:'health', icon:'heart', effort:'easy', gold:5, name:'Bir meyve ye', side:true},
  {id:'walk30', skill:'health', icon:'shoes', effort:'mid', gold:20, name:'30 dakika yürü'},
  {id:'outside', skill:'health', icon:'shoes', effort:'easy', gold:10, name:'10 dakika temiz hava al', side:true},
  {id:'brisk', skill:'health', icon:'shoes', effort:'mid', gold:15, name:'15 dakika tempolu yürü', side:true},
  {id:'breath', skill:'health', icon:'heart', effort:'easy', gold:10, name:'5 dakika nefes egzersizi yap', side:true},
  {id:'posture', skill:'health', icon:'shield', effort:'easy', gold:5, name:'Ayağa kalkıp omuzlarını aç', side:true},
  {id:'teeth', skill:'health', icon:'heart', effort:'easy', gold:5, name:'Dişlerini fırçala', target:2},
  {id:'caffeine', skill:'health', icon:'potion', effort:'mid', gold:15, name:'Akşam kafein alma'},
  {id:'sleep', skill:'health', icon:'moon', effort:'hard', gold:25, name:'Gece yarısından önce yat', time:'23:45'},
  // Disiplin
  {id:'downloads', skill:'focus', icon:'shield', effort:'easy', gold:5, name:'İndirilenler klasöründe 5 dosyayı düzenle'},
  {id:'calendar', skill:'focus', icon:'flag', effort:'easy', gold:10, name:'Takviminde odaklanmak için zaman ayır', note:'Tek bir iş seç ve başlangıç ile bitiş saatini belirle.'},
  {id:'inbox', skill:'focus', icon:'bolt', effort:'mid', gold:15, name:'Bekleyen bir mesaja yanıt ver', target:3},
  {id:'wake', skill:'focus', icon:'bolt', effort:'mid', gold:15, name:'Alarmı ertelemeden kalk', time:'08:00'},
  {id:'bed', skill:'focus', icon:'moon', effort:'easy', gold:5, name:'Yatağını topla', time:'08:15'},
  {id:'top', skill:'focus', icon:'flag', effort:'hard', gold:30, name:'Günün en önemli işini bitir'},
  {id:'late', skill:'focus', icon:'bolt', effort:'mid', gold:20, name:'Ertelediğin bir işi bitir', side:true},
  {id:'deep', skill:'focus', icon:'bolt', effort:'mid', gold:15, name:'25 dakika telefonsuz çalış', side:true},
  {id:'social', skill:'focus', icon:'shield', effort:'hard', gold:25, name:'Sosyal medyada en fazla 30 dakika geçir'},
  {id:'screen', skill:'focus', icon:'moon', effort:'hard', gold:25, name:'Yatmadan 1 saat önce telefonu bırak', time:'22:45'},
  {id:'room', skill:'focus', icon:'star', effort:'easy', gold:10, name:'Odanı 10 dakika topla', side:true},
  {id:'plan', skill:'focus', icon:'flag', effort:'easy', gold:10, name:'Yarını planla', time:'22:30', side:true},
  {id:'journal', skill:'focus', icon:'book', effort:'easy', gold:10, name:'Günlüğüne üç cümle yaz', time:'22:30', side:true},
  {id:'mail', skill:'focus', icon:'star', effort:'easy', gold:10, name:'Mail kutunu temizle', days:[1,4], side:true},
  {id:'photos', skill:'focus', icon:'star', effort:'easy', gold:5, name:'Telefonundan 20 gereksiz fotoğraf sil', days:[0], side:true},
  {id:'laundry', skill:'focus', icon:'water', effort:'mid', gold:15, name:'Çamaşırları yıka', days:[0]},
  // Finans
  {id:'savinggoal', skill:'money', icon:'flag', effort:'mid', gold:15, name:'Birikim hedefini aylara böl', steps:['Hedef tutarı yaz','Mevcut birikimini çıkar','Kalan tutarı ay sayısına böl']},
  {id:'freefun', skill:'money', icon:'jewel', effort:'easy', gold:5, name:'Ücretsiz bir etkinlik bul', note:'Parkları, kütüphaneleri veya çevrim içi etkinlikleri araştır.'},
  {id:'receipt', skill:'money', icon:'coin', effort:'easy', gold:10, name:'Son fişindeki harcamaları gruplandır', note:'İhtiyaçlar ve istekler için ayrı toplamlar çıkar.'},
  {id:'spend', skill:'money', icon:'coin', effort:'easy', gold:10, name:'Günün harcamasını yaz', time:'21:30', side:true},
  {id:'nospend', skill:'money', icon:'shield', effort:'mid', gold:15, name:'Gereksiz harcama yapma'},
  {id:'homefood', skill:'money', icon:'heart', effort:'mid', gold:15, name:'Dışarıdan yemek söyleme'},
  {id:'save', skill:'money', icon:'coin', effort:'mid', gold:20, name:'Kenara biraz para ayır', days:[5]},
  {id:'budget', skill:'money', icon:'coin', effort:'mid', gold:15, name:'Haftalık bütçeni gözden geçir', time:'18:00', days:[0]},
  {id:'subs', skill:'money', icon:'coin', effort:'easy', gold:10, name:'Kullanmadığın bir aboneliği ara', days:[0], side:true},
  {id:'bills', skill:'money', icon:'flag', effort:'easy', gold:5, name:'Yaklaşan ödemeleri kontrol et', days:[1], side:true},
  {id:'finance', skill:'money', icon:'book', effort:'easy', gold:10, name:'Para yönetimi üzerine 10 dakika oku', side:true},
  {id:'idea', skill:'money', icon:'star', effort:'easy', gold:10, name:'Bir iş fikri yaz', side:true},
  {id:'weekspend', skill:'money', icon:'coin', effort:'mid', gold:15, name:'Son 7 günün harcamasını topla', side:true},
  {id:'project', skill:'money', icon:'bolt', effort:'hard', gold:25, name:'30 dakika kendi projende çalış'},
  // Karizma
  {id:'intro', skill:'charm', icon:'jewel', effort:'mid', gold:15, name:'30 saniyelik bir tanışma konuşması hazırla', steps:['Kendini ve bir ilgi alanını anlat','Sohbeti açacak bir soru ekle','Sesli prova yap']},
  {id:'favor', skill:'charm', icon:'heart', effort:'easy', gold:10, name:'Birine küçük bir işte yardım teklif et'},
  {id:'readaloud', skill:'charm', icon:'book', effort:'easy', gold:10, name:'Bir paragrafı iki farklı tonla sesli oku', note:'İkinci okuyuşta vurguları ve duraklamaları değiştir.'},
  {id:'family', skill:'charm', icon:'heart', effort:'easy', gold:10, name:'Aileni ara', days:[0,3], side:true},
  {id:'friend', skill:'charm', icon:'jewel', effort:'easy', gold:5, name:'Bir arkadaşına hâlini sor', side:true},
  {id:'kind', skill:'charm', icon:'jewel', effort:'easy', gold:10, name:'Birine içten bir iltifat et', side:true},
  {id:'thanks', skill:'charm', icon:'heart', effort:'easy', gold:5, name:'Birine teşekkür et', side:true},
  {id:'stranger', skill:'charm', icon:'jewel', effort:'hard', gold:25, name:'Tanımadığın biriyle sohbet et'},
  {id:'meet', skill:'charm', icon:'flag', effort:'mid', gold:15, name:'Biriyle buluşma planla', days:[4], side:true},
  {id:'speak', skill:'charm', icon:'jewel', effort:'mid', gold:15, name:'5 dakika sesli İngilizce konuş', note:'Kendi kendine de olur', side:true},
  {id:'explain', skill:'charm', icon:'star', effort:'mid', gold:15, name:'Bir konuyu 2 dakika sesli anlat', note:'Kaydedip dinle', side:true},
  {id:'present', skill:'charm', icon:'shield', effort:'mid', gold:10, name:'Sohbet ederken telefona bakma'},
  {id:'outfit', skill:'charm', icon:'jewel', effort:'easy', gold:5, name:'Yarının kıyafetini hazırla', time:'22:00', side:true},
  {id:'skin', skill:'charm', icon:'water', effort:'easy', gold:5, name:'Cilt bakımını yap', time:'22:15', side:true},
  ...mainWaves.flat()
];
const packs = [
  ['Antrenman günü',['warmup','circuit','logset','bottle']],
  ['Yaratıcı mola',['listen','cards','story','readaloud']],
  ['Akıllı alışveriş',['receipt','savinggoal','freefun']],
  ['İletişim pratiği',['intro','favor','inbox']],
  ['Ders düzeni',['study','review','top','plan']],
  ['Uyku düzeni',['wake','bed','screen','sleep']],
  ['Güç ve beslenme',['train','protein','water8','stretch']],
  ['Para düzeni',['spend','nospend','save','budget']],
  ['Sosyal hayat',['family','friend','meet','present']]
];
const SIDE_COUNT = 4;
const SIDE_SWAPS = 3;
const SIDE_PREFIX = 'side-';

const sameName = (a, b) => a.trim().toLocaleLowerCase('tr') === b.trim().toLocaleLowerCase('tr');
// The original task, the library entry and the old quick preset share this schedule.
const isGymTask = task => task.id==='gym' || task.lib==='train' ||
  sameName(task.name,'Antrenman yap') || sameName(task.name,'Gym');
const gymRestDay = (task,key) => !task.once && weekday(key)===5 && isGymTask(task) && !runsOn(task,key);
const inList = item => state.tasks.some(t=>t.lib===item.id || sameName(t.name,item.name));
function libraryTask(item, from, id = makeId()) {
  const {name,time='',gold,skill,effort,icon,note,target,days,steps} = item;
  return {id, lib:item.id, name, time, gold, skill, effort, icon, required:false, note, target,
    days:days && [...days], steps:steps && [...steps], created:from, from};
}

// Migrate existing schedules once, so later manual weekday edits always win.
function installGymSchedule() {
  if (state.gymScheduleUpdated) return false;
  state.gymScheduleUpdated = true;
  for (const task of state.tasks) {
    if (task.once || !isGymTask(task)) continue;
    task.days = task.days ? task.days.filter(d=>d!==5) : [...GYM_DAYS];
    if (task.weekly > task.days.length) task.weekly = task.days.length || undefined;
    if (task.extra >= day && weekday(task.extra)===5) delete task.extra;
    if (weekday(day)===5 && state.skipped[day]) delete state.skipped[day][task.id];
  }
  return true;
}

// Install after settling past days. The wave number outlives edits and deletions.
function installMainPlan() {
  const have = state.mainPlan ? state.mainPlan.wave || 1 : 0;
  if (have >= mainWaves.length) return false;
  const goal = dayGoal();
  const plan = {start:day, wave:mainWaves.length};
  // Quests that arrive in the middle of a day must not raise that day's streak goal.
  if (goal.need && !goal.required && Object.keys(state.days).length) plan.need = goal.need;
  state.mainPlan = plan;
  if (state.bonuses[day]) state.bonuses[day].tasks ??= todayTasks().map(t=>t.id);
  for (const item of mainWaves.slice(have).flat()) {
    const id = 'main-' + item.id;
    if (inList(item) || state.tasks.some(t=>t.id===id) || state.archive[id]) continue;
    if (item.id === 'study60' && typeof isStudy60Task === 'function' && state.tasks.some(isStudy60Task)) continue;
    if (item.id === 'study20' && typeof isStudy20Task === 'function' && state.tasks.some(isStudy20Task)) continue;
    state.tasks.push(libraryTask(item,day,id));
    // Today's lesson may be over already. Then its award moves to the task and nothing is paid twice.
    const lesson = item.id === 'english' && state.english?.days?.[day];
    if (!lesson?.x) continue;
    (state.days[day] ??= {})[id] = lesson.c;
    (state.earnedSkills[day] ??= {})[id] = item.skill;
    (state.earnedXP[day] ??= {})[id] = lesson.x;
    delete lesson.c;
    delete lesson.x;
    lesson.e = 1;
  }
  return true;
}
// Awards of side quests are stored next to the others under a prefixed id.
function sideQuest(id) {
  const item = id.startsWith(SIDE_PREFIX) && library.find(i=>SIDE_PREFIX+i.id===id);
  return item ? {id, name:item.name, note:item.note, icon:item.icon, gold:item.gold,
    effort:item.effort, skill:item.skill, time:'', side:true} : null;
}
// Order by a hash of the seed, so every device draws the same quests for a day.
function shuffled(items, seed) {
  const rank = text => {
    let h = 2166136261;
    for (const c of seed + text) h = Math.imul(h ^ c.charCodeAt(0),16777619);
    h = Math.imul(h ^ (h >>> 15),2246822507);
    return (h ^ (h >>> 13)) >>> 0;
  };
  return items.map(item=>[rank(item.id),item]).sort((a,b)=>a[0]-b[0]).map(pair=>pair[1]);
}
// Pick one quest for a slot: another skill than the rest, not on the list, not just seen.
function drawSide(effort, taken, avoid, seed) {
  const used = taken.map(id=>library.find(i=>i.id===id).skill);
  const pool = shuffled(library.filter(i=>i.side && i.effort===effort && !taken.includes(i.id)),seed);
  return (pool.find(i=>!used.includes(i.skill) && !avoid.includes(i.id) && !inList(i)) ||
    pool.find(i=>!avoid.includes(i.id) && !inList(i)) || pool.find(i=>!inList(i)) || pool[0]).id;
}
// Keep today's draw in the save. Later edits to the list must not reshuffle it.
function ensureSide() {
  if (state.side?.day === day) return false;
  const last = state.side?.ids || [], ids = [];
  for (let i=0;i<SIDE_COUNT;i++) ids.push(drawSide(i<SIDE_COUNT/2 ? 'easy' : 'mid',ids,last,day+i));
  state.side = {day, ids, swaps:0};
  return true;
}
function replaceSide(index) {
  const {ids, swaps} = state.side;
  const old = library.find(i=>i.id===ids[index]);
  const taken = ids.filter((_,i)=>i!==index);
  ids[index] = drawSide(old.effort,taken,[old.id],day+'swap'+swaps+index);
}
function swapSide(index) {
  if (day !== dayKey()) return refreshDay();
  if (state.side.swaps >= SIDE_SWAPS || state.days[day]?.[SIDE_PREFIX+state.side.ids[index]]) return;
  replaceSide(index);
  state.side.swaps++;
  save();
  const left = SIDE_SWAPS - state.side.swaps;
  toast(left ? 'Yan görev değişti · ' + left + ' hakkın kaldı' : 'Yan görev değişti · Bugünlük hakkın bitti');
}
function renderSide() {
  const awards = state.days[day] || {};
  const quests = state.side.ids.map(id=>sideQuest(SIDE_PREFIX+id));
  const done = quests.filter(q=>awards[q.id]).length;
  $('sideCount').textContent = done + '/' + quests.length;
  $('sideHint').textContent = done===quests.length ? 'Hepsi bitti! Yarın yenileri gelecek.' :
    'Yapmazsan serin bozulmaz. Her gün değişir.';
  $('sideTasks').replaceChildren(...quests.map((quest,index)=>{
    const row = taskRow(quest,awards[quest.id]);
    row.classList.add('side');
    const swap = row.querySelector('.edit');
    swap.className = 'swap';
    swap.textContent = '⇄';
    swap.title = 'Başka görev ver';
    swap.setAttribute('aria-label',quest.name + ' yan görevini değiştir');
    swap.disabled = Boolean(awards[quest.id]) || state.side.swaps >= SIDE_SWAPS;
    swap.onclick = () => swapSide(index);
    return row;
  }));
}

const picked = new Set();
let shelf = 'all';
function tomorrowKey() {
  const date = new Date(day+'T12:00');
  date.setDate(date.getDate()+1);
  return calendarKey(date);
}
const startKey = () => $('libraryForm').elements.start.value==='today' ? day : tomorrowKey();
// Tell what the selection does to the streak before it is added.
function libraryPreview() {
  const items = library.filter(i=>picked.has(i.id));
  const today = $('libraryForm').elements.start.value==='today';
  const button = $('libraryAdd');
  button.disabled = !items.length;
  button.parentElement.classList.toggle('empty',!items.length);
  button.textContent = items.length ? items.length + ' görev ekle' : 'Görev seç';
  if (!items.length) {
    $('libraryEffect').textContent = 'Dokunarak seç. Ayrıntılarını sonra değiştirebilirsin.';
    return;
  }
  const key = startKey();
  const current = today ? todayTasks() : state.tasks.filter(t=>t.once ? t.once<=key && !state.days[day]?.[t.id] : runsOn(t,key));
  const added = items.filter(item=>!gymRestDay(item,key)).length;
  const total = current.length + added;
  $('libraryEffect').textContent = (today ? 'Bugün ' : 'Yarın ') + total + ' görevin olacak. ' +
    (current.some(t=>t.required) ? 'Seri yalnızca zorunlu görevlere bakmaya devam eder.' :
      'Seri için en az ' + streakTarget(total,key) + ' tanesi gerekecek.') +
    (added < items.length ? ' Antrenman cumartesi başlar.' : '');
}
const searchKey = text => text.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ı','i');
function renderLibrary() {
  const options = [['all','Tümü'],...Object.entries(skills).map(([key,[name]])=>[key,name])];
  $('libraryShelves').replaceChildren(...options.map(([key,name])=>{
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-pressed',shelf===key);
    if (skills[key]) {
      const dot = document.createElement('i');
      dot.style.background = skills[key][2];
      button.append(dot);
    }
    button.append(name);
    button.onclick = () => {
      shelf = key;
      renderLibrary();
      $('libraryList').scrollTop = 0;
    };
    return button;
  }));
  $('libraryPacks').replaceChildren(...packs.map(([name,ids])=>{
    const free = ids.filter(id=>!inList(library.find(i=>i.id===id)));
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = name;
    const all = free.length > 0 && free.every(id=>picked.has(id));
    button.setAttribute('aria-pressed',all);
    button.disabled = !free.length;
    button.onclick = () => {
      for (const id of free) all ? picked.delete(id) : picked.add(id);
      shelf = 'all';
      renderLibrary();
    };
    return button;
  }));
  const words=searchKey($('librarySearch').value.trim()).split(/\s+/);
  const items=library.filter(i=>(shelf==='all'||i.skill===shelf) &&
    words.every(word=>searchKey([i.name,i.note,skills[i.skill][0],...(i.steps||[])].join(' ')).includes(word)));
  $('libraryPacks').hidden=!!words[0];
  // After a pack is tapped, show its tasks first.
  if (shelf==='all') items.sort((a,b)=>picked.has(b.id)-picked.has(a.id));
  $('libraryList').replaceChildren(...items.map(item=>{
    const label = document.createElement('label');
    const owned = inList(item);
    const box = document.createElement('input');
    box.type = 'checkbox';
    box.disabled = owned;
    box.checked = owned || picked.has(item.id);
    box.onchange = () => {
      box.checked ? picked.add(item.id) : picked.delete(item.id);
      label.classList.toggle('on',box.checked);
      for (const [i,button] of [...$('libraryPacks').children].entries()) {
        const free = packs[i][1].filter(id=>!inList(library.find(x=>x.id===id)));
        button.setAttribute('aria-pressed',free.length > 0 && free.every(id=>picked.has(id)));
      }
      libraryPreview();
    };
    label.classList.toggle('on',box.checked && !owned);
    label.classList.toggle('owned',owned);
    const icon = document.createElement('canvas');
    icon.setAttribute('aria-hidden','true');
    QuestArt.icon(icon,item.icon);
    const text = document.createElement('span');
    const name = document.createElement('b');
    name.textContent = item.name;
    const info = document.createElement('small');
    const tag = document.createElement('i');
    tag.textContent = skills[item.skill][0];
    tag.style.color = skills[item.skill][2];
    const details = [item.time,item.days && repeatText(item),item.target && '0/'+item.target,item.steps && item.steps.length+' alt görev'].filter(Boolean);
    info.append(tag,...details.map(detail=>' · '+detail));
    text.append(name,info);
    const gain = document.createElement('em');
    gain.textContent = owned ? 'Listende' : '+' + item.gold + ' altın';
    const xp = document.createElement('small');
    xp.textContent = owned ? '' : efforts[item.effort][1] + ' XP';
    gain.append(xp);
    label.append(box,icon,text,gain);
    return label;
  }));
  if (!items.length) $('libraryList').append(node('p','emptySearch','Bu bölümde eşleşme yok. Tümünde aramayı veya daha kısa bir kelimeyi dene.'));
  libraryPreview();
}
function openLibrary() {
  $('librarySearch').value='';
  picked.clear();
  shelf = 'all';
  $('libraryForm').elements.start.value = 'today';
  renderLibrary();
  $('library').showModal();
  $('libraryList').scrollTop = 0;
}
function addFromLibrary() {
  if (day !== dayKey()) refreshDay();
  const from = startKey(), items = library.filter(i=>picked.has(i.id) && !inList(i));
  if (!items.length) return;
  for (const item of items) {
    const task = libraryTask(item,from);
    // A Friday start must not force a one-off workout on the rest day.
    if (!runsOn(task,from) && !gymRestDay(item,from)) task.extra = from;
    state.tasks.push(task);
  }
  resetTaskView();
  // The same quest should not wait in both lists.
  state.side.ids.forEach((id,index)=>{
    if (!state.days[day]?.[SIDE_PREFIX+id] && items.some(i=>i.id===id)) replaceSide(index);
  });
  $('library').close();
  save();
  toast(items.length + ' görev eklendi · ' + (items.some(item=>gymRestDay(item,from))
    ? 'Antrenman cumartesi başlar' : from>day ? 'Yarın başlıyor' : 'Bugünden itibaren'));
}
document.getElementById('libraryForm').onsubmit = event => {
  event.preventDefault();
  addFromLibrary();
};
for (const radio of document.querySelectorAll('#libraryForm input[name=start]')) radio.onchange = libraryPreview;
document.getElementById('packCount').textContent = packs.length;
for (const count of document.querySelectorAll('.libraryCount')) count.textContent = library.length;
document.getElementById('librarySearch').onkeydown = event => {
  if (event.key==='Enter') event.preventDefault();
};
document.getElementById('librarySearch').oninput = () => {
  renderLibrary();
  $('libraryList').scrollTop=0;
};
document.getElementById('browse').onclick = openLibrary;
document.getElementById('allTemplates').onclick = () => {
  $('editor').close();
  openLibrary();
};
