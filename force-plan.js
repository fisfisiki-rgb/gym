'use strict';

// The rules and words of “Zorla beni”: what a task asks for first, how long it takes, what is said to an excuse
// and what the record shows. No page and no storage in here. force.js hands over the facts of the day.
const ForcePlan = (() => {
  const LOG = 400, STAKES = [0,10,25,50], WAIT = 20;
  const low = s => String(s || '').toLocaleLowerCase('tr-TR');

  /* What kind of job is it? The first match wins.
     move: the first movement. hand: the button that confirms it. do: what stands on the screen during the work.
     min: the block that is promised. full: the usual length. Neither: one movement and it is done.
     desk: looking at another app means the work stopped. cues: what to do in which part of the time. */
  const kinds = {
    avoid:{test:/(?:içme|yeme|kullanma|dokunma|bakma|harcama yapma|girme|açma|söyleme| alma)$|ekransız vakit|uzak dur|telefonu bırak|en fazla|en çok/, move:'Ayağa kalk, seni çeken şeyden iki oda uzağa git.', hand:'Uzaklaştım', do:'Geri dönme. İstek gelip geçerken başka bir şeyle oyalan.', min:600},
    teeth:{test:/(?:^| )diş(?!.*(?:hekim|doktor|randevu))|fırçala/, move:'Banyoya git, fırçayı eline al, macunu sür.', hand:'Fırça elimde', do:'Fırçala. Her bölüm 30 saniye.', min:120, full:120, timed:true, cues:['Üst sağ','Üst sol','Alt sol','Alt sağ']},
    pill:{test:/kreatin|creatine|vitamin|ilaç|ilac|hap(?![a-zçğıöşü])|omega|takviye/, move:'Mutfağa git, suyu doldur, ölçüyü al ve iç.', hand:'İçtim'},
    water:{test:/ su (iç|bardağı)|bardak su|^su iç|su iç$/, move:'Mutfağa git, bardağı doldur ve olduğun yerde iç.', hand:'İçtim'},
    sleep:{test:/(?:^| )uyu|yatağa|yatakta|uykuya|(?:^| )yat(?: |$)/, move:'Işığı kapat, telefonu şarja uzakta tak, yatağa gir.', hand:'Yataktayım'},
    wake:{test:/uyan|alarm|erken kalk|yatağı topla|yatağını topla/, move:'Yorganı aç, iki ayağını yere bas, ayağa kalk.', hand:'Ayaktayım'},
    shower:{test:/duş|banyo yap|yüzünü yıka|yüz yıka|cilt bakım/, move:'Banyoya git ve suyu aç.', hand:'Su akıyor', do:'Suyun altına gir. Gerisi zaten olur.', min:120},
    study:{test:/ders|pomodoro|sınav|ödev|çöz$|soru kart|telefonsuz çalış|projende|üzerinde çalış|tekrar et|çalışma notu|kod yaz|odaklan|ezberle|özetle|araştır|hafızanı/, move:'Masaya otur, kitabı veya defteri aç, kaldığın satırı bul.', hand:'Masadayım, açık', do:'Yalnızca önündeki satır. Başka sekme, başka uygulama yok.', min:300, desk:true},
    call:{test:/(?:^| )ara(?:$| ve)|telefon et|mesaj|birine yaz|sohbet|ile konuş|(?:^| )birine |arkadaşına|hâlini sor|iltifat/, move:'Rehberi aç, kişiyi bul, ara ya da ilk cümleyi yazıp gönder.', hand:'Aradım ya da yazdım'},
    write:{test:/(?:^| )yaz(?:$| )|kaydet|not (?:al|et|çıkar)|planla|belirle|hesapla|karşılaştır|değerlendir|bütçe|çiz/, move:'Kâğıdı veya notu aç, ilk cümleyi yaz. Kötü olsun.', hand:'İlk cümle yazıldı', do:'Devam et. Düzeltmek sonraya kalsın.', min:180},
    file:{test:/mail|e-posta|dosya|klasör|fotoğraf|uygulamayı sil|abonelik|ödeme|fiş|harcama/, move:'Uygulamayı veya klasörü aç, ilk öğeye dokun.', hand:'İlk öğe tamam', do:'Sıradaki öğe. Kalsın mı gitsin mi, üç saniyede karar ver.', min:180},
    read:{test:/oku|kitap|sayfa/, move:'Kitabı eline al, otur, kaldığın sayfayı aç.', hand:'Kitap açık', do:'Oku. Anlamadığın cümlede durma, geç.', min:300, desk:true},
    floor:{test:/squat|şınav|plank|mekik|esne|gevşet|ısınma|eklem|köprü|baldır|dengede|duvara uzat|nefes|vücut ağırlığ/, move:'Ayağa kalk, yerde kendine bir yer aç.', hand:'Yer açık', do:'İlk hareketi yap. Keskin bir ağrı olursa dur.', min:120},
    gym:{test:/antrenman|barfiks|ağırlık|spor|egzersiz|(?:^| )koş/, move:'Kalk, spor ayakkabını giy, yeri aç.', hand:'Ayakkabı ayağımda', do:'İlk hareketi yap. Keskin bir ağrı olursa dur.', min:300},
    walk:{test:/yürü|dışarı çık|hava al/, move:'Ayakkabını giy, anahtarı al, kapıdan çık.', hand:'Kapının dışındayım', do:'Yürü. Yön önemli değil.', min:300},
    tidy:{test:/temizle|topla|düzenle|yerine kaldır|bulaşık|çamaşır|süpür|ütü|çöp|toz al/, move:'Ayağa kalk, gözüne ilk çarpan eşyayı eline al ve yerine koy.', hand:'İlk eşya yerinde', do:'Sıradaki eşya. Karar verme, kaldır.', min:180},
    cook:{test:/yemek yap|tarif|öğün|kahvaltı|pişir|sebze|meyve| ye$/, move:'Mutfağa git, ilk malzemeyi tezgâha koy.', hand:'Malzeme tezgâhta', do:'Sıradaki malzeme.', min:180}
  };
  const other = {move:'Ayağa kalk, işin yapılacağı yere git, ilk gereken eşyayı eline al.', hand:'Elimde', do:'Yalnızca sıradaki hareket.', min:180};
  const english = {move:'Dersi aç, ilk soruyu yanıtla.', hand:'Dersi aç', lesson:true};

  const SPAN = /(\d{1,3})\s*(dakika|dk|saat|sa)(?![a-zçğıöşü]*\s*(?:önce|sonra))(?=[a-zçğıöşü]*(?:[\s.,)]|$))/;
  // Seconds named in the title of the task.
  function span(name) {
    const text = low(name);
    // A limit is no amount of work.
    if (/en fazla|en çok/.test(text)) return 0;
    if (/yarım saat/.test(text)) return 1800;
    const [, n, unit] = text.match(SPAN) || [];
    if (!n) return 0;
    const s = Number(n) * (unit[0] === 's' ? 3600 : 60);
    return s >= 60 && s <= 3 * 3600 ? s : 0;
  }
  function kindOf(name) {
    const text = low(name).trim();
    return Object.keys(kinds).find(id => kinds[id].test.test(text)) || 'other';
  }
  // own: {m: first movement, f: minutes} as the user changed them. why: a tired person promises a shorter block.
  function plan({name, lesson = false, minutes = 0}, {own = {}, why = ''} = {}) {
    if (lesson) return {kind:'english', ...english, min:0, full:0, timed:false, desk:false, cues:[]};
    const kind = kindOf(name), base = kinds[kind] || other, named = kind === 'sleep' || kind === 'wake' ? 0 : span(name);
    const asked = (own.f || minutes) * 60 || named, full = asked || base.full || 0;
    let min = asked ? Math.min(asked,base.min || 300) : base.min || 0;
    if (why === 'tired' && min > 120) min = 120;
    return {kind, move:own.m || base.move, hand:own.m ? 'Yaptım' : base.hand, do:base.do || other.do, min, full, timed:full > 0, desk:Boolean(base.desk), cues:full === base.full && base.cues || [], lesson:false};
  }
  const pad = n => String(n).padStart(2,'0');
  const clock = s => s >= 3600 ? Math.floor(s / 3600) + ':' + pad(Math.floor(s % 3600 / 60)) + ':' + pad(s % 60) : pad(Math.floor(s / 60)) + ':' + pad(s % 60);
  const spoken = s => s >= 3600 ? Math.floor(s / 3600) + ' saat' + (s % 3600 >= 60 ? ' ' + Math.floor(s % 3600 / 60) + ' dakika' : '') : s >= 60 ? Math.round(s / 60) + ' dakika' : 'bir dakika';

  /* The excuses. A line may be a function: it speaks only when the record has something to say. */
  const reasons = [
    {id:'want', name:'Canım istemiyor', say:[
      'İstemeyerek de yapılır. İşin senin keyfinden haberi yok.',
      f => 'Canının istemesini beklersen gün biter. ' + f.left + ' kaldı.',
      f => f.done >= 2 && 'Son 14 günde bunu ' + f.done + ' kez yaptın. Hepsinde canın istiyor muydu?',
      'Dişini, dersini, işini isteyerek yapan az. Yapanlar istemeden yapıyor.']},
    {id:'lazy', name:'Üşeniyorum', say:[
      'Üşenmek, rahatını bozmamak için bulduğun kelime. Rahatın birazdan bozulacak.',
      'Üşeniyorsun, hepsi bu. Ortada seni tutan başka bir şey yok.',
      f => 'Burada üşenerek geçirdiğin süre de gidiyor. İşin tamamı ' + f.whole + '.']},
    {id:'tired', name:'Yorgunum', say:[
      f => 'Yorgunsun, kabul. O yüzden senden yalnızca ' + f.time + ' istiyorum.',
      'Yorgunluk işi yavaşlatır. Yavaş yap, ama yap.',
      'Bu uygulamayı açıp derdini seçecek gücün vardı. Gerisi de oradan çıkacak.']},
    {id:'bored', name:'Çok sıkıcı', say:[
      'Evet, sıkıcı. Eğlenceli olsaydı buraya gelmezdin.',
      f => f.time[0].toLocaleUpperCase('tr-TR') + f.time.slice(1) + ' sıkılacaksın. Dayanılır bir şey.',
      'Sıkıcı işler ertelenince ilginçleşmiyor. Yarın da aynı olacak.']},
    {id:'big', name:'Gözümde büyüyor', say:[
      f => 'Tamamına bakma. Senden şu an istenen tek şey ' + f.time + '.',
      'Büyük olabilir. Yine de bir ilk hareketi var, o da aşağıda yazıyor.',
      'Bütününü düşündükçe büyüyor. Düşünmeyi kes, ilk parçayı yap.']},
    {id:'unclear', name:'Nereden başlayacağımı bilmiyorum', say:[
      'Buradan başlayacaksın. Aşağıda yazıyor, beğenmezsen değiştir.',
      'Doğru başlangıcı aramak da erteleme. Kötü bir başlangıç yeter.',
      'Yanlış yerden başlasan bile hiç başlamayandan ileridesin.']},
    {id:'phone', name:'Telefonu bırakamıyorum', say:[
      'Telefon seni bırakmaz, öyle tasarlandı. Sen bırakacaksın.',
      f => 'Akış ' + f.time + ' sonra da orada olacak. Hiçbir şey kaçmıyor.',
      'Telefon şu andan itibaren sayaç. Ekranı açık kalsın, elinden çıksın.']},
    {id:'low', name:'Moralim bozuk', say:[
      f => 'Moralin bozuk olabilir. Bu iş moral istemiyor, ' + f.time + ' istiyor.',
      'Yapınca moralin düzelmeyebilir. Ama listede bir dert eksilir, bu kesin.',
      'İyi hissetmeyi bekleme. Kötü hissederken de el çalışıyor.']},
    {id:'later', name:'Sonra yaparım', say:[
      f => f.missed >= 2 && '“Sonra” dediğin iş son 14 günde ' + f.missed + ' kez hiç olmadı.',
      f => 'Gün 04.00’te kapanıyor, ' + f.left + ' kaldı. “Sonra” dediğin yer o aralık.',
      'Sonra yapacak kişi de sensin. Onun da canı istemeyecek.']},
    {id:'other', name:'Başka bir şey', say:[
      'Sebebin ne olursa olsun yapılacak hareket aynı.',
      'Sebebini sonra düşünürsün. Önce ilk hareket.']},
    {id:'sick', name:'Hastayım', say:['Hastalık izni yaz, o gün seriye ve sicile sayılmaz. Sonra yat.']}
  ];
  const reason = id => reasons.find(r => r.id === id);
  // turn: how many times this excuse was used, so the same line does not come twice in a row.
  function answer(id, facts, turn = 0) {
    const lines = (reason(id) || reason('other')).say.map(s => typeof s === 'function' ? s(facts) : s).filter(Boolean);
    return lines[turn % lines.length];
  }
  // One thing to do about the excuse itself.
  const fixes = {
    bored:p => p.desk || p.lesson ? '' : 'Kulağına müzik veya podcast tak. Kulağın oyalansın, elin çalışsın.',
    phone:p => p.desk ? 'Başlayınca telefonu uzanamayacağın bir yere koy. Ses buradan gelir.' : 'Telefonu yanında taşı ama başka uygulama açma.',
    tired:p => p.min ? 'Söz verdiğin süre ' + spoken(p.min) + '. Dolunca bırakabilirsin, ceza yok.' : 'Tek hareket. Sonra otur.',
    big:p => p.full > p.min ? 'Sayaç yalnızca ilk ' + spoken(p.min) + ' kadarını gösterecek.' : '',
    unclear:() => 'Bir kez değiştirirsen bir dahaki sefere de senin yazdığın çıkar.'
  };
  const fix = (id, p) => fixes[id]?.(p) || '';

  /* What the camp says. A small voice next to the facts: persuading (push), when giving up (stay) and at the end (won).
     by: words for one excuse. Only people who serve under the user's rank speak. {call} {time} are filled in. */
  const voices = {
    morel:{push:['Kalk borusu çaldı {call}. Tartışma bölümü yok.','On dokuz yılda nöbete isteyerek kalkan er görmedim. Nöbet yine de tutuldu.','Defterde “canı istemedi” diye bir sütun yok. Yapıldı var, yapılmadı var.'],
      by:{tired:'Yorgun adam yavaş yürür. Durmak başka şeydir.', later:'“Sonra” dediğiniz saatte ben defteri kapatmış oluyorum.'},
      stay:'Yüksek sesle sayın {call}. Sayarken bacaklar yürüyor, denedim.', won:'Yazdım. Güzel oldu demiyorum, oldu diyorum.'},
    luc:{push:['Ben çalıyorum, siz kalkıyorsunuz. Anlaşma böyleydi {call}!','Beş vuruş var, beşincide ayaktasınız!','Bu sabah ben de kalkmak istemedim. Çavuş battaniyeyi aldı. İsterseniz sizinkini de alır.'],
      by:{bored:'Aynı ritmi günde iki yüz kere çalıyorum. Sıkıcı! Ama el öğrenince çabuk bitiyor.'},
      stay:'Trampeti yarıda kesersem çavuş kulağımı çeker. Siz de yarıda kesmeyin!', won:'Çentik attım! Bir tane daha!'},
    dupin:{push:['Ben olsam kalkmazdım. Ama apolet bende değil, sizde.','Kalkmayacağınıza iki düğme koydum. Beni zengin etmeyin.','Bu iş şikâyet etmeden de yapılmıyor mu? Edin, ama ayakta edin.'],
      by:{lazy:'Bu ordunun en iyi üşeneni benim. Şunu diyeyim: yapıp yatmak, düşünüp yatmaktan rahat.'},
      stay:'Pes edecek diye bahse girdim. Kazanmak üzereyim, haberiniz olsun.', won:'İki düğmem gitti. Tebrikler, sinir bozucusunuz.'},
    margot:{push:['Kalk hadi. Çorba da kendiliğinden kaynamıyor.','Her akşam bir yığın kap beni bekliyor. Yıkamayı seven yok, yıkayan var.','Kalk, önce bir bardak su iç. Bak, kalktın bile.'],
      by:{low:'Moralin bozuk, görüyorum. Tencerenin bundan haberi yok. Kalk, elin oyalansın.'},
      stay:'Yarım iş ocakta unutulmuş tencere gibidir. Yatınca aklına gelir.', won:'Aferin. Şimdi otur, hak ettin.'},
    renaud:{push:['Muayene ettim: istek yok, engel de yok. Kalkabilirsiniz.','Ağrınız varsa durun. İsteksizlikse devam edin. İkisi ayrı teşhis.','Reçete: {time}. Yan etkisi can sıkıntısı, geçer.'],
      by:{tired:'Yorgunluğun ilacı uyku, erteleme değil. İşi bitirin, erken yatın.', low:'Moral ilacım yok. Hareket var, yan etkisi az.'},
      stay:'Nabzınız yerinde. Tıbben bırakmanız için sebep bulamadım.', won:'Hasta ayakta. Dosyayı kapatıyorum.'},
    petit:{push:['İşin maliyeti: {time}. Düşünmenin maliyetini yazamadım, sütun taştı.','Bu görev defterde alacak olarak duruyor. Ben alacağımı unutmam.','Ertelenen iş faiz işler. Faizi uykunuzdan kesiyorum.'],
      by:{later:'“Sonra” diye bir tarih yok {call}. Takvime baktım.'},
      stay:'Bırakırsanız harcanan dakikaları gidere yazacağım. Karşılığı boş kalacak.', won:'Kalem kapandı. Bugün ilk kez rahat nefes aldım.'},
    valcourt:{push:['Plan hazır. Eksik olan, komutanın yerinden kalkması.','Düşman istemenizi beklemezdi. Saat de beklemiyor.','İlk hamle aşağıda yazılı. İkincisini düşünmeyin.'],
      by:{unclear:'Haritanın tamamına bakmayın. İlk kavşağa kadar yürüyün, oradan tekrar bakarız.', big:'Büyük sefer de ilk kavşaktan geçer. Oraya kadar yürüyün.'},
      stay:'Geri çekilme de bir hamledir, ama bir sebebi olur. Sizinkini göremiyorum.', won:'Uygulama plana uydu. Nadir görüyorum.'},
    etienne:{push:['Sancak ağırdır {call}. Kimse kolumun keyfini sormaz.','Rüzgâr yokken de taşınır.','Arkadakiler öndekinin kalkışına bakar. Öndeki sizsiniz.'],
      by:{low:'Üzgün günlerimde de taşıdım. Üzüntü geçmedi, sancak da düşmedi.'},
      stay:'Sancak bir kere elimden düştü. Kaldırmak taşımaktan ağır geldi.', won:'Dik durdu. Gördüm.'},
    armand:{push:['At da her sabah eyer istemez! Binersin, yürür!','Hücum borusuna “bir dakika” diyen süvari gördüm. Şimdi piyade.','Kalk yahu! {time} dediğin kısa bir dörtnal!'],
      by:{big:'Uçurum sandığın hendek! Atla, görürsün!'},
      stay:'Yarı yolda attan inilmez, canın yanar!', won:'İşte bu! Bağırsana biraz!'},
    lambert:{push:['Hedef görünüyor. Süre {time}. Ateş serbest.','İstek hesapta yok. Barut, açı, ateş.','Fitil yanınca top fikir değiştirmez. Siz de başlayınca değiştirmeyin.'],
      by:{big:'Hedef büyük görünüyor. Ölçtüm, ilk atış {time}.'},
      stay:'Nişan alınmış, barut konmuş. Şimdi bırakmak israf.', won:'İsabet. Sapma sıfır.'},
    sylvie:{push:['Bahanenizi inceledim. İyi kurulmuş, yine de bahane.','Gözlem raporu: işten değil, ilk dakikasından kaçıyorsunuz.','Kimse bakmıyor sanıyorsunuz. Ben bakıyorum, mesleğim bu.'],
      by:{phone:'O ekranı yapanlar benden iyi casus. Sizi elinizden yakalamışlar.'},
      stay:'Bırakırsanız rapora “kendi isteğiyle” yazacağım.', won:'Hedef tamamlandı. Tanık benim.'},
    krause:{push:['Ordum sizi durduramadı. Bir koltuk durdurursa alınırım.','Karşınızda olsaydım bugün kalkmamanız için dua ederdim.','Bizde general ilk emri kendine verirdi. Sizde nasıl, görelim.'],
      by:{lazy:'Bu rahatlıkla karşıma çıksaydınız esir olan siz olurdunuz.'},
      stay:'Teslim şartlarını iyi bilirim. Bu iş teslim olmaya değmeyecek kadar küçük.', won:'Yine kazandınız. Bu sefer beni değil, koltuğu yendiniz.'},
    jacques:{push:['Kalk evlat. Kırk yıl istemeden kalktım, hepsi sayıldı.','Az konuş. Çizmeni giy, gerisi gelir.','Bekleyen üşür, yürüyen ısınır. Yürü.'],
      by:{tired:'Yorgunken küçük adım atılır evlat. Ama atılır.'},
      stay:'Son adımlar hep uzun gelir. Ben çok saydım, bitiyorlar.', won:'Oldu evlat. Pipomu yakayım.'}
  };
  // crowd: ids of the people in the camp. turn moves on to the next person and the next line.
  function voice(crowd, {when = 'push', why = '', turn = 0, who = ''} = {}) {
    const here = crowd.filter(id => voices[id]);
    if (!here.length) return null;
    const expert = when === 'push' ? here.filter(id => voices[id].by[why]) : [];
    // Who has something to say about this very excuse speaks first, then everybody else.
    const order = [...expert,...here.filter(id => !expert.includes(id))], id = here.includes(who) ? who : order[turn % order.length], v = voices[id];
    const round = Math.floor(turn / order.length), lines = when === 'push' ? [v.by[why],...v.push].filter(Boolean) : [v[when]];
    return {who:id, text:lines[(round + (expert.includes(id) ? 0 : turn)) % lines.length]};
  }
  const fill = (text, f) => text.replace(/\{(\w+)\}/g,(_, k) => f[k]).replace(/(^|[.!?] )([a-zçğıöşü])/g,(_, a, b) => a + b.toLocaleUpperCase('tr-TR'));

  /* What the phases say. */
  const nags = ['Hâlâ oturuyorsan kalk.','Telefona bakıyorsun. Kalk.','Bu ses sen kalkana kadar susmaz.','Düğmeye basman için oraya gitmen lazım.','Oturarak geçen her saniye de sayılıyor.','Kalk. Şimdi.'];

  /* The record. */
  const DATE = /^\d{4}-\d\d-\d\d$/, results = ['won','part','quit'];
  const isObject = x => Boolean(x) && typeof x === 'object' && !Array.isArray(x);
  const whole = (n, min, max) => Number.isInteger(n) && n >= min && n <= max;
  const text = (x, max) => typeof x === 'string' && x.trim() ? x.trim().slice(0,max) : '';
  const id = x => typeof x === 'string' && /^[\w-]{1,80}$/.test(x);
  // {log:[{id, d: day, t: task, n: name, w: excuse, b: feared 1–5, a: found 1–5, s: seconds, r: result, g: gold lost}], moves:{task:{m,f}}}
  function clean(raw) {
    if (!isObject(raw)) return undefined;
    const seen = new Set(), log = (Array.isArray(raw.log) ? raw.log : []).filter(x => isObject(x) && id(x.id) && !seen.has(x.id) && seen.add(x.id) &&
      DATE.test(x.d) && !Number.isNaN(Date.parse(x.d)) && text(x.n,60) && reason(x.w) && whole(x.b,1,5) && whole(x.s,0,4 * 3600) && results.includes(x.r)).slice(-LOG)
      .map(x => ({id:x.id, d:x.d, ...id(x.t) && {t:x.t}, n:text(x.n,60), w:x.w, b:x.b, ...whole(x.a,1,5) && {a:x.a}, s:x.s, r:x.r, ...whole(x.g,1,50) && {g:x.g}}));
    const moves = {};
    for (const [key, v] of Object.entries(isObject(raw.moves) ? raw.moves : {})) {
      const item = isObject(v) && id(key) ? {...text(v.m,120) && {m:text(v.m,120)}, ...whole(v.f,1,180) && {f:v.f}} : {};
      if (Object.keys(item).length) moves[key] = item;
    }
    return {log, moves};
  }
  const add = (book, entry) => {book.log = [...book.log,entry].slice(-LOG);};

  // How the work felt against how it was feared. Three answers are the least that says anything.
  function gap(log) {
    const both = log.filter(x => x.a && x.b), mean = key => both.reduce((n, x) => n + x[key],0) / both.length;
    return both.length >= 3 ? {n:both.length, before:mean('b'), after:mean('a')} : null;
  }
  const num = n => n.toFixed(1).replace('.',',');
  function gapText(g) {
    const diff = g.before - g.after;
    return 'Başlamadan ' + num(g.before) + ' dedin, yapınca ' + num(g.after) + ' çıktı' +
      (diff >= .3 ? '. Gözünde büyütüyorsun.' : diff <= -.3 ? '. Zor diyorsan gerçekten zor, ama yapabiliyorsun.' : '. Tahminin doğru, yine de yapıyorsun.');
  }
  function stats(log) {
    const count = r => log.filter(x => x.r === r).length, per = {};
    for (const x of log) {const p = per[x.w] ??= {id:x.w, n:0, won:0}; p.n++; p.won += Number(x.r !== 'quit');}
    return {all:log.length, won:count('won'), part:count('part'), quit:count('quit'), seconds:log.reduce((n, x) => n + x.s,0), lost:log.reduce((n, x) => n + (x.g || 0),0),
      gap:gap(log), top:Object.values(per).sort((a, b) => b.n - a.n)[0] || null};
  }
  // Low spirits on many days are no laziness. Counted in days, not in taps.
  const lowDays = (log, from) => new Set(log.filter(x => x.w === 'low' && x.d >= from).map(x => x.d)).size;

  return {STAKES, WAIT, LOG, kinds, reasons, reason, voices, nags, span, kindOf, plan, clock, spoken, answer, fix, voice, fill, clean, add, gap, gapText, stats, lowDays};
})();
if (typeof module !== 'undefined') module.exports = ForcePlan;
