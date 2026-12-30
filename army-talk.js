'use strict';

// The conversations of the camp as plain rules: who is there, what they bring up, how they answer and what they remember.
// No page and no storage in here. army.js hands over the facts of the day (f) and the memory of the camp (a, state.army).
const ArmyTalk = ((Cast, Words) => {
  const START = 15, STORY = [25,40,58,72,86], GAIN = 7;
  const skillNames = {power:'Güç', mind:'Zekâ', health:'Sağlık', focus:'Disiplin', money:'Finans', charm:'Karizma'};
  const moods = ['calm','warm','angry','sad','sly','proud','worry','stern','joy'];
  // What an answer says about the player.
  const nature = {honest:'honest', cut:'honest', firm:'firm', hard:'hard', kind:'kind', proud:'proud', joke:'witty', grim:'witty', excuse:'slick', lie:'slick', humble:'humble'};
  const natures = {honest:'Dürüst', firm:'Kararlı', hard:'Sert', kind:'Merhametli', proud:'Gururlu', witty:'Esprili', slick:'Bahaneci', humble:'Alçakgönüllü'};
  const usual = {honest:2, firm:2, hard:0, kind:2, proud:0, joke:1, grim:-1, excuse:-2, lie:-4, humble:1, cut:2};

  /* What the player can answer. It belongs to a subject and not to a person: a kind of answer and the ways to say it. */
  const answers = {
    up:{firm:['Asıl iş şimdi, bunu korumak.','Yarın sabah aynı saatte buradayım.','Kutlama kısa sürsün, iş uzun.'], humble:['Bunu tek başıma yapmadım.','Payı olan çok, ben sadece öndeydim.','Büyütmeyelim, her gün biraz oldu.'],
      proud:['Hak ettim.','Söylemiştim, olacak diye.','Geç bile kaldı bu apolet.'], joke:['Maaş da artıyor mu?','Apolet omzumu kaşındırıyor.','Artık kime şikâyet edeceğim?'], honest:['Biraz korkutuyor, saklamayacağım.','Hâlâ inanamıyorum.','Buraya yakışıp yakışmadığımı bilmiyorum.']},
    down:{honest:['Hak ettim. Sebebini biliyorum.','Gevşedim, bedeli bu.','Suç bende, başkasında aramayın.'], firm:['Geri alacağım.','Bugünden başlıyorum, o basamak geri gelecek.','Aynı işi bugün eksiksiz yapacağım.'],
      excuse:['Şanssız bir haftaydı.','Kurallar da biraz sertti.','Herkesin başına gelir.'], grim:['Eski apolet daha rahattı zaten.','Yükseklik başımı döndürüyordu.','Aşağıda manzara daha sakin.'], humble:['Demek daha öğreneceklerim varmış.','Bana iyi bir ders oldu.']},
    away:{honest:['Bıraktım gittim. Açıklaması bu.','Kaçtım. Lafı uzatmayacağım.','Bir gün aksadı, sonra dönmek zor geldi.'], firm:['Döndüm. Kaldığımız yerden devam.','Buradayım, bugünden sayın.','Sıfırdan değil, bugünden başlıyorum.'],
      excuse:['İşlerim vardı.','Hayat araya girdi.','Yoğundum, vakit kalmadı.'], joke:['Yolumu kaybettim, çadırlar hep aynı.','Beni özleyin diye gittim.'], kind:['Ben döndüm, sen nasılsın?','Sizi yalnız bıraktım. Sen nasılsın?']},
    sick:{kind:['Beni boş ver, sen nasılsın?','Ben yatıyorum işte. Senin keyfin nasıl?'], firm:['Toparlanınca kaldığım yerden devam edeceğim.','Yatıyorum, sonra döneceğim.'], joke:['Bu ordunun en iyi yatanı benim bugün.','Yatakta da rütbem geçiyor mu?'], honest:['Yatmak zor geliyor, aklım işlerde.','İyi değilim, saklamayacağım.']},
    rest:{kind:['Ben dinleniyorum. Sen nasılsın?','Bugün vaktim var. Senin günün nasıl?'], firm:['Bugün dinleniyorum, yarın buradayım.','Dinlenmeyi de ciddiye alıyorum.'], joke:['Hiçbir şey yapmamak da zormuş.','En sevdiğim emir buydu.'], honest:['Dinlenirken suçlu hissediyorum.','Buna ihtiyacım varmış.']},
    miss:{honest:['Unuttum. Bahanem yok.','Aklıma geldi, üşendim.','Yatağa girdim, bir daha kalkmadım.'], excuse:['Bir günden bir şey olmaz.','Çok geç olmuştu.','Başka işler araya girdi.'], firm:['Bugün önce onu yapacağım.','Bugün akşama bırakmayacağım.','Bugün ilk iş o.'],
      lie:['Yapmıştım ya.','Yaptım, yazmayı unuttum.','Defter yanlış olmasın?'], grim:['Rütbe ağır geliyordu zaten.','En pahalı uykumdu.','İki dakikayı rütbeyle ödedim.']},
    fixed:{honest:['Unuttum. Bahanem yok.','Aklıma geldi, üşendim.'], firm:['Bugünkünü yaptım bile.','Bugün hiç beklemedim, yaptım.'], excuse:['Bir günden bir şey olmaz.','Çok geç olmuştu.'], grim:['Rütbe ağır geliyordu zaten.','En pahalı uykumdu.']},
    trial:{firm:['Bu yedi günü temiz geçeceğim.','Bugün açık vermeyeceğim.','Kalan günleri tek tek alacağım.'], honest:['Zor geçiyor, saklamayacağım.','Geriliyorum, uykum kaçıyor.','Her gün sınavda gibiyim.'], proud:['Bu rütbe benim, kimse alamaz.','Yedi gün bana az gelir.'],
      grim:['Omzum da kaşınıyordu zaten.','En azından sıkılmıyoruz.'], humble:['Hatamı ödüyorum, olması gereken bu.','Bir kere tökezledim, daha dikkatliyim.']},
    streak:{humble:['Büyütecek bir şey yok, her gün biraz.','Sayı büyüyor, ben aynıyım.','Bir gün bir gün geldi.'], proud:['Daha yeni başlıyorum.','Bunu herkes yapamaz.','Kendimle gurur duyuyorum.'], joke:['Artık bırakmaya üşeniyorum.','Durmayı unuttum.','Takvim beni takip ediyor.'],
      honest:['Bazı günler kıl payı tuttum.','Kırılacak diye korkuyorum.'], firm:['Yarın bir fazlası.','Sayıya değil bugüne bakıyorum.']},
    bad:{honest:['Kötü bir gündü. Suç bende.','Dün kendimi bıraktım.','Başladım, sonunu getirmedim.'], firm:['Bugün telafi ediyorum.','Bugün eksik bırakmayacağım.','Bugünü baştan sıkı tutacağım.'], cut:['O görevlerin çoğu beni ilgilendirmiyor.','Listem kalabalık, yarısı gereksiz.','Bana göre olmayan işleri sileceğim.'],
      excuse:['Vakit olmadı.','Günüm karışıktı.','Çok yorulmuştum.'], joke:['Dün hiç yaşanmadı sayalım.','Yarın adında bir düşmanım var.']},
    good:{humble:['Olması gereken buydu.','Büyütmeyin, sıradan bir gündü.','İşler kolaydı, ondan.'], firm:['Bugün de aynısı.','Bir gün yetmez, bugün de var.','Dün bitti, bugüne bakıyorum.'], proud:['Dün iyiydim, kabul edelim.','Böyle günler için kalkıyorum.','Kimse açığımı bulamaz.'],
      joke:['Ben de şaşırdım.','Yanlışlıkla oldu.','Yorgunluktan itiraz edemedim.'], honest:['Az kalsın bırakıyordum.','Sonuna zor geldim.']},
    night:{firm:['Şimdi gidip bitiriyorum.','İki dakikaya hallediyorum.','Yatmadan bitecek.'], honest:['Aklımdan çıkmıştı.','Erteleyip duruyordum.','Yorgunum, üşeniyorum.'], excuse:['Yarın yaparım.','Bugünlük bu kadar yeter.'], joke:['Gece benim, gündüzler başkasının.','Uyumadan sayılmıyor mu?']},
    small:{kind:['Sen nasılsın?','Keyfin nasıl?','İyi misin?','Senin günün nasıl geçiyor?'], hard:['Rapor ver.','Durum nedir?','Lafı uzatma, durum ne?'], joke:['Ben de seni özledim.','Beni görünce yüzün düştü.','Bugün en önemli toplantım sensin.','Bunu tarih kitaplarına yazsınlar.'],
      honest:['Bugün biraz dağınığım.','Kafam dolu bugün.','Canım bir şey yapmak istemiyor.'], firm:['Bugünü eksiksiz kapatacağım.','Az laf, çok iş. Bugün öyle.'], humble:['Sizden öğreneceğim çok şey var.','Ben de herkes gibi biriyim.']},
    kept:{humble:['Söz sözdür.','Küçük bir işti zaten.','Unutmayasın diye söyledim, kendim unutmadım.'], proud:['Ben söz verdim mi tutarım.','Şüphen mi vardı?'], joke:['Ben de inanmıyordum.','Tutmasam yüzüne bakamazdım.'], firm:['Yenisini de verebilirim.','Bir sonrakini de tutarım.']},
    broken:{honest:['Tutamadım. Özür dilerim.','Söz verdim, yapmadım. Bu kadar.'], firm:['Bugün tutacağım.','Bugün borcumu kapatacağım.'], excuse:['Araya iş girdi.','Unutmuşum, çok yoğundum.'], joke:['Sözüm biraz geç geliyor.','Faiziyle öderim.']},
    gym:{humble:['Kısa sürdü, büyütme.','Olması gereken buydu.'], firm:['Bir sonraki de takvimde.','Haftayı tamamlayacağım.'], proud:['Omuzlarıma bak, anlarsın.','Demir bana yalvardı.'], joke:['Merdivenler düşmanım artık.','Kollarım kalkmıyor, selam veremem.'], honest:['Yarısında çıkacaktım, kaldım.','Giderken hiç istemiyordum.']},
    nogym:{honest:['Canım istemedi, gitmedim.','Üşendim. Süsü yok bunun.'], firm:['Bugün gideceğim.','Bugün kısa da olsa yapacağım.'], excuse:['Vakit olmadı.','Kaslarım dinleniyordu.'], joke:['Koltukta bacak çalıştım.','Demir beni özlesin istedim.']},
    study:{humble:['Az oturdum, ama oturdum.','Olması gereken buydu.'], firm:['Bugün de oturacağım.','Aynı saat, aynı masa.'], proud:['Kafam bugün keskin.','Kitap benden korktu.'], joke:['Sandalye benden şikâyetçi.','Üç sayfa sonra dünyayı anladım.'], honest:['Yarısında aklım başka yerdeydi.','Başlamak bir saat sürdü.']},
    nostudy:{honest:['Oturmadım, doğru.','Masanın yanından geçtim, durmadım.'], firm:['Bugün oturacağım.','Bugün önce masa, sonra başka şey.'], excuse:['Kafam yorgundu.','Ortalık çok gürültülüydü.'], joke:['Kitaplar da dinlensin dedim.','Yastığın altına koydum, geçer belki.']},
    vow:{firm:['Hatırlıyorum. Hâlâ geçerli.','O cümle hâlâ benim.'], honest:['Bazı günler unutuyorum.','Söylerken kolaydı, şimdi zor.'], humble:['Tutmaya çalışıyorum.','Her gün biraz tutuyorum.'], proud:['Ben o yemini boşuna etmedim.','Bozulmadı, bozulmayacak.']},
    rich:{firm:['Biriktirmeye devam.','Hedefim var, dokunmuyorum.'], honest:['Bir kısmıyla ödül alacağım.','Harcamamak için zor tutuyorum kendimi.'], joke:['Hepsini çoraba yatırıyorum.','Altınla yatak dolduracağım.'], proud:['Her birini hak ettim.','Kasayı ben doldurdum.']},
    poor:{honest:['Biraz fazla harcadım.','Ödülleri peş peşe aldım.'], firm:['Bu hafta toplayacağım.','Görevlerle doldururum.'], joke:['Zenginlik kalpte.','Hırsız gelse üstüne para bırakır.'], humble:['Az da olsa benim.','Yeniden biriktirmeyi öğreniyorum.']},
    boss:{firm:['Her gün bir darbe vuruyorum.','Bu hafta onu indireceğim.'], honest:['Beni zorluyor.','Bazen ona yeniliyorum.'], joke:['Tek seferde alnından vuracağım.','Onu da akşam yemeğine çağıralım.'], proud:['Benden daha büyüğünü görmedi.','O beni düşünsün.']},
    edge:{firm:['Bugün hiçbir şey kaçmayacak.','Bugün bir santim açık vermeyeceğim.'], honest:['Farkındayım. Buraya kendim getirdim.','Korkuyorum biraz, evet.'], excuse:['O kadar da sıkı değil.','Son anda hep toparlıyorum.'], joke:['İnce buzda yürümeyi severim.','Adrenalin iyi geliyor.'], humble:['Uyardığın iyi oldu.','Hatırlatman lazımmış.']},
    near:{firm:['Acele yok, bugünü yapıyorum.','Son adımda hızlanmayacağım.'], humble:['Gelirse gelir, ben işime bakıyorum.','Daha olmadı, konuşmayalım.'], proud:['Kapıyı açın, geliyorum.','Apoleti dikmeye başlayın.'], joke:['Şapkamı büyüttüm bile.','Sizi yanıma terfi ettiririm.'], honest:['Heyecandan elim ayağıma dolaşıyor.','Son anda bozarım diye korkuyorum.']},
    record:{humble:['Rakam işte, yarın yine kalkacağız.','Hiç fark etmemiştim.'], firm:['Yarın bir tane daha.','Eski rekoru unutun, yenisi bu.'], proud:['Kendi rekorumu ancak ben kırarım.','Bunu bir yere yazın.'], joke:['Bundan sonrası bilinmeyen arazi.','Haritada burası boş.'], honest:['Her gün kırılacak sandım.','Buraya geleceğimi düşünmezdim.']},
    back:{honest:['Bir gün düştüm, bir gün kalktım.','Dün kalkmak zor oldu.'], firm:['Bugün ikincisini koyuyorum.','Üst üste iki kere düşmem.'], humble:['Mecburdum, büyütme.','Geç oldu ama oldu.'], joke:['Düşüşü alışkanlık yapmayayım dedim.','Yeri kontrol ettim, sertmiş.'], proud:['Benim kalkışım meşhurdur.','Beni yerde tutamazlar.']},
    long:{honest:['Haklısın, ihmal ettim.','Aklıma geldin, uğramadım.'], kind:['Geç kaldım. Sen nasılsın?','Onu bırak, sen iyi misin?'], excuse:['Vakit bulamadım.','Ordu büyük, herkese yetişemiyorum.'], joke:['Özletmek istedim.','Çadırını bulamadım.']},
    skip:{honest:['Kaçıyorum, doğru.','O işi sevmiyorum.'], cut:['O görev bana göre değil, sileceğim.','İşime yaramıyor, listeden çıkacak.'], firm:['Bugün ilk ona bakacağım.','Beş dakikayla başlayacağım.'], excuse:['Zamanı gelince yaparım.','Hep yanlış saate denk geliyor.'], joke:['O da benden kaçıyor.','Aramızda soğukluk var.']},
    badday:{firm:['Bugün o sayıyı bozacağım.','Bugün daha erken başlayacağım.'], honest:['Bu gün bana hep ağır geliyor.','Farkında bile değildim.'], joke:['Takvimden silelim bu günü.','Gün bana küs.'], excuse:['O günün kendisi kötü.','Denk geliyor işte.']},
    monday:{firm:['Bu haftayı baştan sıkı tutacağım.','Bugün ne yaparsam hafta öyle gider.'], honest:['Pazartesiler bana ağır.','Haftaya hazır değilim.'], joke:['Pazartesiyi kim icat etti?','Haftayı salıdan başlatalım.'], kind:['Senin haftan nasıl başladı? İyi misin?','Sen nasılsın bu sabah?'], humble:['Küçük başlayacağım, sessizce.','Büyük laf etmeyeceğim bu hafta.']},
    sunday:{honest:['Daha iyi olabilirdi.','Bazı günleri boş geçtim.'], firm:['Gelecek hafta bir tık yukarı.','Yarın yeniden başlıyorum.'], humble:['Elimden gelen buydu.','Fena değil, o kadar.'], proud:['İyi haftaydı.','Hakkını verdim bu haftanın.'], joke:['Bugün pazar, rakamlar da dinlensin.','Haftayı ben değil, hafta beni bitirdi.']},
    echo:{honest:['Hâlâ öyle düşünüyorum.','Söylerken de emin değildim.'], humble:['Fikrim biraz değişti galiba.','Haklı olabilirsin, tekrar düşüneceğim.'], joke:['Söylediğim her şeyi not mu alıyorsun?','Ben mi dedim onu?'], firm:['Aynı yerdeyim.','O cümlenin arkasındayım.']}
  };
  const group = {creatine:'miss', teeth:'miss', english:'miss', both:'miss', done:'good'};
  // The same subject comes with other answers next time. The first two kinds are always among them.
  function options(name, from) {
    const kinds = Object.entries(answers[name]), rest = kinds.slice(2);
    while (rest.length > (name === 'miss' ? 3 : 2)) rest.splice(from % rest.length,1);
    return [...kinds.slice(0,2),...rest].map(([tag, ways], i) => [tag,ways[(from + i) % ways.length]]);
  }
  const serious = new Set(['down','both','creatine','teeth','english','trial','broken','edge']);
  // Here "I will" is a promise for today. The next talk checks it.
  const vows = new Set(['down','miss','bad','night','trial','nogym','nostudy','broken','edge','badday']);

  /* Chance that does not change when the page is opened again. */
  function roll(text) {
    let h = 2166136261;
    for (const c of text) h = Math.imul(h ^ c.charCodeAt(0),16777619);
    h = Math.imul(h ^ h >>> 15,2246822507);
    h = Math.imul(h ^ h >>> 13,3266489909);
    return ((h ^ h >>> 16) >>> 0) / 4294967296;
  }
  const choose = (list, text) => list[Math.floor(roll(text) * list.length)];
  const shuffled = (list, text) => list.map((x, i) => [roll(text + i),x]).sort((a, b) => a[0] - b[0]).map(([, x]) => x);
  // Everybody goes through their lines in an order of their own. Nothing comes back before the rest had its turn, and nothing comes twice in a row.
  function order(n, key, round) {
    const deal = r => shuffled([...Array(n).keys()],key + r + '.');
    if (n < 3) return deal(0);
    const list = deal(round);
    if (round && list[0] === deal(round - 1).at(-1)) list.splice(0,2,list[1],list[0]);
    return list;
  }
  function pull(p, id, name, source, ok = () => true) {
    const list = [source].flat(), n = list.length, at = p.c?.[name] || 0;
    if (n > 1) for (let k = at; k < at + 2 * n; k++) {
      const x = list[order(n,id + name,Math.floor(k / n))[k % n]];
      if (!ok(x)) continue;
      (p.c ??= {})[name] = k + 1;
      return x;
    }
    return list.find(ok) || list[0];
  }
  // Something of a pool that this person has not said yet?
  const fresh = (p, name, source) => (p.c?.[name] || 0) < [source].flat().length;
  const clamp = (n, a, b) => Math.max(a,Math.min(b,n));

  /* Memory. */
  const blank = () => ({met:{}, me:{}, said:{}, heard:[], promises:[], sum:{}, spirit:0, past:[]});
  const ready = a => Object.assign(a,{...blank(),...a});
  const known = (a, id) => a.met[id] ??= {t:START, n:0, s:0};
  const bump = (p, n) => {p.t = clamp(Math.round(p.t + n),0,100);};
  // Talk alone wins a limited amount of trust a day. Deeds and kept promises have no such limit.
  function charm(p, n, day) {
    if (n <= 0) return bump(p,n);
    if (p.g?.d !== day) p.g = {d:day, n:0};
    const gain = Math.min(n,GAIN - p.g.n);
    p.g.n += gain;
    bump(p,gain);
  }
  const camp = index => Cast.people.filter(p => p.from <= index);
  const person = id => Cast.people.find(p => p.id === id);
  const total = a => Object.values(a.me).reduce((n, v) => n + v,0);
  function character(a) {
    const all = total(a), list = Object.entries(a.me).filter(([k, v]) => natures[k] && v > 0).sort((x, y) => y[1] - x[1]);
    return {all, list:list.map(([id, n]) => ({id, n, name:natures[id], share:n / all})), main:all >= 4 && list[0]?.[1] / all >= .24 ? list[0][0] : null};
  }
  const trustWord = t => t >= 80 ? 'Canını emanet eder' : t >= 58 ? 'Güveniyor' : t >= 40 ? 'Saygı duyuyor' : t >= 25 ? 'Alışıyor' : t >= 10 ? 'Tartıyor' : 'Güvenmiyor';
  function morale(a, f) {
    const met = Object.values(a.met), trust = met.length ? met.reduce((n, p) => n + p.t,0) / met.length : START;
    const n = clamp(Math.round(50 + 6 * f.cleanDays - 8 * f.slipDays + (trust - START) * .3 + a.spirit * 2 - (f.trial ? 8 : 0)),4,98);
    return {n, word:n >= 85 ? 'sarsılmaz' : n >= 68 ? 'yüksek' : n >= 48 ? 'iyi' : n >= 30 ? 'dalgalı' : 'düşük'};
  }

  /* A new day: deeds move trust, words given are weighed. Returns true if something changed. */
  function dawn(a, f) {
    ready(a);
    let changed = false;
    for (const w of a.promises) {
      if (w.res) continue;
      const res = f.did(w.task,w.due) ? 'kept' : w.due >= f.day ? null : f.off(w.due) ? 'void' : 'broken';
      if (!res) continue;
      w.res = res;
      a.sum[res] = (a.sum[res] || 0) + 1;
      if (res !== 'void') bump(known(a,w.who),res === 'kept' ? 8 : -10);
      changed = true;
    }
    if (a.day?.d === f.day) return changed;
    const y = f.y, deed = !y.known ? 0 : y.clean ? 1 : y.lines === 2 ? -3 : y.lines ? -2 : -1;
    // Words are cheap: whoever knows the player judges by the day before.
    if (a.day && deed) for (const p of Object.values(a.met)) bump(p,deed);
    a.spirit = clamp(a.spirit - Math.sign(a.spirit),-10,10);
    a.past = a.past.filter(x => daysOld(f,x.d) <= 14);
    a.day = {d:f.day, talk:{}, met:[]};
    return true;
  }
  const today = (a, id) => a.day.talk[id] ??= [];

  /* Text. "mood|line|line" becomes lines with a face. */
  const fill = (text, f) => text.replace(/\{(\w+)\}/g,(_, key) => {
    if (f[key] === undefined || f[key] === null) throw new Error('Eksik bilgi: ' + key);
    return typeof f[key] === 'number' ? f[key].toLocaleString('tr-TR') : f[key];
  });
  function lines(source, f, mood) {
    return [source].flat().filter(Boolean).flatMap(text => {
      const parts = text.split('|'), face = moods.includes(parts[0]) ? parts.shift() : mood;
      return parts.map(part => ({mood:face, text:fill(part,f)}));
    });
  }
  // Nobody talks about people who have not joined yet.
  function around(f) {
    const absent = Cast.people.filter(p => p.from > f.index).map(p => p.id === 'jacques' ? 'Jacques' : p.id === 'renaud' ? 'Doktor' : p.short);
    return x => {
      const text = typeof x === 'string' ? x : JSON.stringify(x);
      return !absent.some(name => text.includes(name));
    };
  }

  /* Skill checks: the player's real levels decide. The answer of a day stays the same. */
  function check({skill, hard}, f, key) {
    const have = f.levels[skill], need = Math.round([3,6,10][hard] * (1 + .45 * f.index)), chance = have >= need ? 1 : clamp((have / need) ** 1.4,.08,.95);
    return {skill, name:skillNames[skill], have, need, chance, pass:have >= need || roll(f.day + key) < chance};
  }

  const daysOld = (f, key) => Math.round((new Date(f.day + 'T12:00') - new Date(key + 'T12:00')) / 864e5);
  const round = [7,10,14,21,30,40,50,60,75,90,100,125,150,200,250,300,365];
  // An answer to an earlier question that the person has not come back to yet.
  const echo = (id, a) => Words[id].quiz.find(q => a.said[id + '.' + q.id] && !known(a,id).c?.['echo.' + q.id]);
  /* What the person brings up, most pressing first. */
  function subject(who, a, f) {
    const on = Words[who.id].on, p = known(a,who.id), used = today(a,who.id), y = f.y;
    const word = a.promises.find(w => w.who === who.id && !w.told && (w.res === 'kept' || w.res === 'broken'));
    // These can wait. Everybody looks at something else on a day, so the camp does not speak with one voice.
    const own = [
      ['near',Boolean(f.near)], ['record',Boolean(f.record)], ['back',Boolean(f.back)], ['long',p.d !== undefined && daysOld(f,p.d) >= 7], ['skip',Boolean(f.skip)],
      ['badday',Boolean(f.badToday)], ['monday',f.wd === 1], ['sunday',f.wd === 0], ['echo',p.qd !== undefined && daysOld(f,p.qd) >= 2 && Boolean(echo(who.id,a))],
      ['gym',y.gym === true], ['nogym',y.gym === false], ['study',y.study === true], ['nostudy',y.study === false],
      ['rich',f.gold >= 500], ['poor',f.gold < 40], ['boss',Boolean(f.boss)], ['vow',Boolean(f.vow)]
    ].filter(([id, ok]) => ok && roll(f.day + who.id + id) < (id === 'echo' || on[id] && fresh(p,id,on[id]) ? .35 : .005 * (on[id]?.length || 0) ** 2));
    // An evening or an ordinary day is worth a word as long as there is a new one. After that it is mostly small talk.
    const plain = id => fresh(p,id,on[id]) || roll(f.day + who.id + 'plain') < .3;
    const list = [
      ['up',p.r !== undefined && f.index > p.r], ['down',p.r !== undefined && f.index < p.r],
      ['kept',word?.res === 'kept'], ['broken',word?.res === 'broken'],
      ['away',f.gone >= 3], ['sick',f.leave === 'sick'], ['rest',f.leave === 'rest'],
      ['both',y.known && y.creatine === false && y.teeth === false], ['creatine',y.known && y.creatine === false], ['teeth',y.known && y.teeth === false], ['english',y.known && y.english === false],
      ['trial',Boolean(f.trial)], ['edge',!f.trial && f.spareless], ['streak',round.includes(f.streak)],
      ['night',f.late && Boolean(f.open) && plain('night')],
      ...shuffled(own,f.day + who.id),
      ['done',f.todayClean && plain('done')], ['bad',y.known && !y.clean && plain('bad')], ['good',y.known && y.clean && plain('good')]
    ];
    const both = used.includes('both');
    return list.find(([id, ok]) => ok && (on[id] || id === 'echo') && !used.includes(id) && !(both && (id === 'creatine' || id === 'teeth')))?.[0] || 'small';
  }

  /* One conversation. step() gives {lines, choices, mood}, pick(i) moves on. The memory is changed along the way. */
  function open(id, a, f) {
    dawn(a,f);
    return id.startsWith('er') ? openGuest(id,a,f) : openPerson(id,a,f);
  }
  function machine(who) {
    let current;
    const api = {
      who,
      step:() => current,
      pick(i) {
        const c = current.choices[i];
        if (!c || c.off) return current;
        return c.go();
      },
      show(said, choices, end = false) {
        current = {lines:said, choices, end};
        return current;
      }
    };
    return api;
  }
  const mark = (a, tag) => {const n = nature[tag]; if (n) a.me[n] = Math.min(999,(a.me[n] || 0) + 1);};
  const optionText = (c, f) => ({
    text:fill(c.text,f), check:c.check && {name:c.check.name, skill:c.check.skill, have:c.check.have, need:c.check.need, chance:Math.round(c.check.chance * 100)}, leave:c.leave, more:c.more, off:c.off, tone:c.tone, go:c.go
  });

  function openPerson(id, a, f0) {
    const who = person(id), w = Words[id], p = known(a,id), first = !p.n, mood = who.mood;
    const f = {...f0, ...tally(a), morale:morale(a,f0).word, since:p.d ? daysOld(f0,p.d) : 0};
    const talk = machine(who), seed = f.day + id + p.n, asked = new Set(), here = around(f), used = today(a,id);
    const fits = x => here(x) && (!x.if || x.if(f)), next = (name, source, ok = here) => pull(p,id,name,source,ok);
    let fixed = false, page = 0;
    const say = source => lines(source,f,mood);
    const like = tag => w.like[tag] ?? usual[tag] ?? 0;
    const later = (said, more) => talk.show(said,[{text:'Devam', go:more, next:true}]);

    // An answer in a certain tone: the reply, the trust it wins or costs and what others will hear about it.
    function reply(tag, text, topic, own) {
      mark(a,tag);
      charm(p,own ? clamp(like(tag),-3,3) : like(tag),f.day);
      if (own) return say(own);
      a.heard = [{who:id, tag, text, day:f.day},...a.heard.filter(h => !(h.who === id && h.day === f.day))].slice(0,12);
      if (tag === 'firm' && vows.has(group[topic] || topic) && !fixed) p.w = f.day;
      const key = w.to[tag] ? tag : tag === 'grim' ? 'joke' : 'honest';
      return say(next('to.' + key,w.to[key]));
    }
    function toned(list, topic, then) {
      return list.map(([tag, text, own], i) => {
        // The person asks back.
        if (own?.pick) return optionText({text, tone:tag, go:() => talk.show(reply(tag,text,topic,own.say),toned(own.pick,topic + '.' + i,then))},f);
        if (own?.skill) {
          const c = check(own,f,id + topic + i);
          return optionText({text, check:c, go() {
            charm(p,c.pass ? 4 : 0,f.day);
            if (c.pass) mark(a,'kind');
            const said = say(c.pass ? own.yes : own.no);
            said[0].result = c.pass ? 'pass' : 'fail';
            said[0].check = c.name;
            return then(said);
          }},f);
        }
        return optionText({text, tone:tag, go:() => then(reply(tag,text,topic,own))},f);
      });
    }

    function begin() {
      const before = [], old = p.d;
      if (!first && p.d !== f.day) charm(p,2,f.day);
      if (first) {
        Object.assign(p,{n:1, d:f.day, r:f.index});
        used.push('first');
        return talk.show(say(w.first.say),toned(w.first.pick,'first',hub));
      }
      // Yesterday's "I will do it" is checked before anything else.
      if (p.w === f.yesterday && f.y.known) {
        before.push(...say(f.y.clean ? next('did',w.did) : next('didnt',w.didnt)));
        charm(p,f.y.clean ? 3 : -3,f.day);
      }
      if (p.w && p.w !== f.day) delete p.w;
      const topic = subject(who,a,f), word = a.promises.find(x => x.who === id && !x.told && x.res === topic);
      if (word) word.told = true;
      used.push(topic);
      Object.assign(p,{n:p.n + 1, d:f.day, r:f.index});
      const kind = topic === 'small' ? small() : topic;
      if (kind === 'chat') return scene(before);
      const said = [...before,...lines(opener(kind),word ? {...f, promise:word.name} : f,mood)];
      fixed = group[topic] === 'miss' && (topic === 'both' ? f.creatineToday && f.teethToday : f[topic + 'Today']);
      const list = options(fixed ? 'fixed' : group[topic] || topic,p.n + Math.floor(roll(id) * 60));
      return talk.show(said,toned(list.map(([tag, text]) => [tag === 'joke' && serious.has(topic) ? 'grim' : tag,text]),topic,hub));
    }
    function opener(topic) {
      if (topic === 'echo') {
        const q = echo(id,a);
        (p.c ??= {})['echo.' + q.id] = 1;
        return w.echo[q.id][a.said[id + '.' + q.id]];
      }
      return next(topic,w.air[topic] || w.on[topic],x => here(x) && (Boolean(f.left) || !x.includes('{left}')));
    }
    // Small talk is about the camp, the season, the hour or a scene of their own. What was not said yet comes first.
    function small() {
      const pools = [['small',w.on.small],['chat',mind() ? w.chat : []],...[f.season,f.phase].map(key => [key,w.air[key] || []])].map(([name, list]) => {
        const open = list.length - (p.c?.[name] || 0);
        return [name,open > 0 ? open * 4 : list.length ? list.length / 4 : 0];
      });
      let at = roll(seed + 'small') * pools.reduce((n, [, x]) => n + x,0);
      return pools.find(([, x]) => (at -= x) < 0)[0];
    }
    // A little scene: something of their own that wants an answer. One a day.
    const mind = () => !used.includes('chat') && w.chat.some(fits);
    function scene(lead) {
      const s = next('chat',w.chat,fits);
      used.push('chat');
      return talk.show([...lead,...say(s.say)],toned(s.pick,'chat.' + s.id,hub));
    }

    function hub(said) {
      const list = [], add = (key, text, go) => {if (!asked.has(key)) list.push(optionText({text, go() {asked.add(key);return go();}},f));};
      // One thing of their own at a time: a chapter of their story, a question to the player or what is on their mind.
      const chapter = w.story[p.s], quiz = w.quiz.find(q => !a.said[id + '.' + q.id]);
      if (chapter && p.t >= STORY[p.s] && p.sd !== f.day) add('story',chapter.open,() => {
        const stage = p.s;
        p.s++;
        p.sd = f.day;
        return later(say(chapter.say),() => talk.show([],toned(chapter.pick,'story' + stage,hub)));
      });
      else if (quiz && p.qd !== f.day && p.n > 1) add('quiz','Bana sormak istediğin bir şey var mı?',() => {
        p.qd = f.day;
        return talk.show(say(quiz.say),quiz.pick.map(([key, tag, text, own]) => optionText({text, tone:tag, go() {
          a.said[id + '.' + quiz.id] = key;
          return hub(reply(tag,text,quiz.id,own));
        }},f)));
      });
      else if (p.n > 1 && mind()) add('chat',choose(['Aklında ne var?','Sende ne var ne yok?','Bir derdin mi var?','Anlatacak bir şeyin var gibi.'],seed),() => scene([]));
      if (!a.promises.some(x => x.who === id && !x.res) && a.promises.filter(x => !x.res).length < 3 && f.tasks.length) add('word','Sana bir söz vereceğim.',() =>
        talk.show(say(next('what',w.what)),[...f.tasks.slice(0,5).map(t => ({text:'“' + t.name + '” ' + (t.due === f.day ? 'bugün' : 'yarın') + ' yapılacak.', go() {
          a.promises = [...a.promises.filter(x => !x.res || !x.told && x.res !== 'void').slice(-11),{who:id, task:t.id, name:t.name, made:f.day, due:t.due}];
          return hub(say(next('word',w.word)));
        }})),{text:'Vazgeçtim.', go:() => hub(say(next('hub',w.hub)))}]));
      const open = questions().filter(([key]) => !asked.has(key)), from = page < open.length ? page : 0;
      for (const q of open.slice(from,from + 3)) add(...q);
      if (open.length > 3) list.push(optionText({text:'Başka bir şey soracağım.', more:true, go() {
        page = from + 3;
        return hub(say(next('hub',w.hub)));
      }},f));
      list.push(optionText({text:'Sonra görüşürüz.', leave:true, go:() => talk.show(say(next('bye',w.bye)),[],true)},f));
      return talk.show(said,list);
    }
    // What the player can ask. The order changes from talk to talk.
    let questionList;
    function questions() {
      if (questionList) return questionList;
      const others = shuffled(camp(f.index).filter(x => w.view[x.id]),seed + 'view').slice(0,2);
      return questionList = shuffled([
        ...[w.ask,...w.asks].map(([text, tell], i) => ['ask' + i,text,() => hub(say(tell(f)))]),
        ['news','Ordugâhta ne konuşuluyor?',() => hub(news())],
        ['tip','Bir tavsiyen var mı?',() => hub(say(next('tip',w.tip)))],
        ['tale','Bir şey anlat.',() => hub(say(next('tale',w.tale)))],
        ...others.map(x => ['view.' + x.id,x.short + ' hakkında ne dersin?',() => hub(say(next('view.' + x.id,w.view[x.id])))]),
        ...p.n > 1 ? [['me','Benim hakkımda ne düşünüyorsun?',() => hub(opinion())]] : []
      ],seed + 'ask');
    }

    // Word gets around: what was told to someone else comes back here.
    function news() {
      const old = a.heard.find(h => h.who !== id && camp(f.index).some(x => x.id === h.who) && daysOld(f,h.day) <= 3 && !(h.by || []).includes(id));
      if (!old) return say(next('gossip',w.gossip));
      (old.by ??= []).push(id);
      const {short} = person(old.who), told = '“' + old.text + '” ' + (informal(id) ? 'demişsin' : 'demişsiniz');
      return [...say(choose([short + ' anlattı. ' + told + '.','Senin adın geçti.|' + short + ' söyledi, ' + told + '.',told + '.|' + short + ' herkese anlatıyor.'].map(x => informal(id) ? x : x.replace('Senin adın','Adınız')),seed + 'heard')),
        ...say(trait(nature[old.tag]))];
    }
    const trait = key => next('trait.' + key,w.trait[key]);
    function opinion() {
      const c = character(a), level = p.t >= 58 ? 'high' : p.t >= 30 ? 'mid' : 'low', week = f.rate >= 65 ? 'good' : 'bad';
      return say([next('me.' + level,w.me[level]),f.weekPlan && next('me.' + week,w.me[week]),c.main && trait(c.main)]);
    }
    begin();
    return talk;
  }
  const informal = id => ['margot','armand','jacques'].includes(id);

  /* Three soldiers a day. Sometimes one of them comes back to tell how it went. */
  const looks = Cast.soldiers;
  function three(day, f) {
    const R = Words.ranks, date = Math.round(Date.parse(day) / 864e5);
    // Names and matters go round, one half of the list after the other, so that nothing comes back within days.
    const next = (list, key) => {
      const days = Math.floor(list.length / 6), turn = Math.floor(date / days), half = list.length >> 1, at = date % days * 3;
      return shuffled(turn % 2 ? list.slice(half) : list.slice(0,half),key + turn).slice(at,at + 3);
    };
    const names = next(R.names,'name'), matters = next(R.matters.filter(around(f)),'matter'), faces = shuffled(looks.map((_, i) => i),day + 'look');
    return [1,2,3].map(n => {
      const name = names[n - 1], look = faces[n - 1];
      return {id:'er' + n, guest:n, name, short:name.split(' ')[0], role:'Er', mood:'calm', matter:matters[n - 1], kind:'er-' + look, look:looks[look],
        home:choose(R.homes,day + 'home' + n), trade:choose(R.trades,day + 'trade' + n)};
    });
  }
  function guests(f, a) {
    const list = three(f.day,f), past = a?.past || [];
    const old = past.find(x => x.s === f.day) || roll(f.day + 'again') < .7 && past.find(x => !x.s && daysOld(f,x.d) >= 3 && daysOld(f,x.d) <= 12);
    const back = old && three(old.d,f)[old.n - 1];
    if (!back || list.slice(0,2).some(g => g.name === back.name || g.kind === back.kind || g.matter.id === old.m)) return list;
    return [...list.slice(0,2),{...back, matter:Words.ranks.matters.find(m => m.id === old.m), id:'er3', guest:3, back:old}];
  }
  function openGuest(id, a, f0) {
    const who = guests(f0,a).find(g => g.id === id), R = Words.ranks, f = {...f0, ...tally(a), morale:morale(a,f0).word, name:who.name, home:who.home, trade:who.trade};
    const talk = machine(who), say = source => lines(source,f,who.mood), done = a.day.met.includes(id), c = character(a), {matter} = who;
    const bye = said => talk.show(said,[{text:'Kolay gelsin.', leave:true, go:() => talk.show([],[],true)}]);
    const finish = (said, n) => {
      a.day.met.push(id);
      a.spirit = clamp(a.spirit + n,-10,10);
      return bye(said);
    };
    const leave = {text:'Şimdi vaktim yok.', leave:true, go:() => talk.show(say(choose(R.wait,f.day + id)),[],true)};
    if (done) {
      bye(say(choose(R.again,f.day + id + 'again')));
      return talk;
    }
    if (who.back) {
      const {k, ok, d} = who.back, end = matter.then[k];
      talk.show(say([choose(R.back.hello,d + id),Array.isArray(end) ? end[ok ? 0 : 1] : end]),[...shuffled(R.back.pick,d + 'pick').slice(0,3).map(([tag, text, replies]) => optionText({text, tone:tag, go() {
        mark(a,tag);
        who.back.s = f.day;
        return finish(say(choose(replies,d + tag)),1);
      }},f)),leave]);
      return talk;
    }
    // The three of a day never open with the same sentence.
    const turn = key => shuffled([0,1,2],f.day + key)[who.guest - 1];
    const news = [f.trial && 'trial',f.news,f.streak >= 7 && 'streak',f.y.known && (f.y.clean ? 'good' : 'bad'),'calm'].filter(Boolean).flatMap(key => shuffled(R.about[key],f.day + key).slice(0,key === 'calm' ? 3 : 2));
    const intro = say([shuffled(R.hello,f.day + 'hello')[who.guest - 1],news[turn('about')]]);
    if (c.main && !turn('called')) intro.push(...say(choose([R.called[c.main]].flat(),f.day)));
    const tell = () => talk.show(say(matter.say),matter.pick.map(([tag, text, own], i) => {
      const keep = ok => {a.past = [...a.past,{d:f.day, n:who.guest, m:matter.id, k:i, ...ok !== undefined && {ok}}].slice(-12);};
      if (own.skill) {
        const c = check(own,f,id + matter.id + i);
        return optionText({text, check:c, go() {
          a.me.kind = Math.min(999,(a.me.kind || 0) + 1);
          const said = say(c.pass ? own.yes : own.no);
          said[0].result = c.pass ? 'pass' : 'fail';
          said[0].check = c.name;
          keep(c.pass);
          return finish(said,c.pass ? 2 : 0);
        }},f);
      }
      return optionText({text, tone:tag, go() {
        mark(a,tag);
        keep();
        return finish(say(own),{kind:2, honest:1, firm:1, joke:1, humble:1, hard:-1, proud:-1}[tag] || 0);
      }},f);
    }));
    talk.show(intro,[{text:choose(['Anlat, dinliyorum.','Söyle bakalım.','Vaktim var, anlat.'],f.day + id), go:tell},leave]);
    return talk;
  }

  const tally = ({sum}) => ({kept:sum.kept || 0, broken:sum.broken || 0, promises:(sum.kept || 0) + (sum.broken || 0)});
  // Trust at which the next chapter of a person opens, or null.
  const nextStory = (id, p) => p.s < STORY.length ? STORY[p.s] : null;

  /* Who a unit consists of. The numbers add up to the men of the rank. */
  const parts = [
    [['Çavuş',1],['Onbaşı',3],['Trampetçi',1],['Er',25]], [['Çavuş',2],['Onbaşı',6],['Trampetçi',2],['Er',50]],
    [['Subay',3],['Çavuş',5],['Onbaşı',8],['Trampetçi',2],['Er',102]], [['Subay',24],['Çavuş ve onbaşı',96],['Trampetçi',14],['Piyade',560],['Avcı',106]],
    [['Subay',32],['Çavuş ve onbaşı',140],['Piyade',780],['Avcı',130],['Humbaracı',118]], [['Subay',60],['Çavuş ve onbaşı',230],['Piyade',1310],['Avcı',200],['Humbaracı',200]],
    [['Piyade',4100],['Süvari',500],['Topçu',240],['Kurmay ve geri hizmet',160]], [['Piyade',8000],['Süvari',900],['Topçu',700],['Kurmay ve geri hizmet',400]],
    [['Piyade',19000],['Süvari',3000],['Topçu',1800],['Kurmay ve geri hizmet',1200]], [['Piyade',29500],['Süvari',5500],['Topçu',3000],['Kurmay ve geri hizmet',2000]],
    [['Piyade',68000],['Süvari',16000],['Topçu',7500],['Muhafız',4000],['Kurmay ve geri hizmet',4500]], [['Piyade',214000],['Süvari',45000],['Topçu',20000],['Muhafız',9000],['Kurmay ve geri hizmet',12000]],
    [['Piyade',420000],['Süvari',95000],['Topçu',40000],['Muhafız',20000],['Kurmay ve geri hizmet',25000]]
  ];
  /* A saved camp from another device or a backup. What does not fit is left out. */
  function clean(raw) {
    const isObject = x => Boolean(x) && typeof x === 'object' && !Array.isArray(x), date = x => typeof x === 'string' && /^\d{4}-\d\d-\d\d$/.test(x) && !Number.isNaN(Date.parse(x));
    const whole = (n, min, max) => Number.isInteger(n) && n >= min && n <= max, text = (x, max) => typeof x === 'string' && x.trim().length > 0 && x.length <= max;
    const ids = Cast.people.map(p => p.id), list = x => Array.isArray(x) ? x : [], topics = ['first','small','chat','echo',...Object.values(Words).flatMap(w => Object.keys(w.on || {}))];
    if (!isObject(raw)) return undefined;
    const a = blank();
    for (const id of ids) {
      const p = isObject(raw.met) && raw.met[id];
      if (!isObject(p) || !whole(p.t,0,100) || !whole(p.n,0,99999) || !whole(p.s,0,STORY.length)) continue;
      const q = a.met[id] = {t:p.t, n:p.n, s:p.s};
      for (const key of ['d','w','qd','sd']) if (date(p[key])) q[key] = p[key];
      if (whole(p.r,0,parts.length - 1)) q.r = p.r;
      const c = isObject(p.c) ? Object.entries(p.c).filter(([key, n]) => /^[a-z0-9.]{1,24}$/i.test(key) && whole(n,1,99999)).slice(0,160) : [];
      if (c.length) q.c = Object.fromEntries(c);
      if (isObject(p.g) && date(p.g.d) && whole(p.g.n,0,GAIN)) q.g = {d:p.g.d, n:p.g.n};
    }
    for (const key of Object.keys(natures)) if (isObject(raw.me) && whole(raw.me[key],1,999)) a.me[key] = raw.me[key];
    for (const id of ids) for (const quiz of Words[id].quiz) {
      const key = id + '.' + quiz.id, value = isObject(raw.said) && raw.said[key];
      if (quiz.pick.some(([k]) => k === value)) a.said[key] = value;
    }
    a.heard = list(raw.heard).filter(h => isObject(h) && ids.includes(h.who) && nature[h.tag] && text(h.text,120) && date(h.day)).slice(0,12)
      .map(h => ({who:h.who, tag:h.tag, text:h.text, day:h.day, ...Array.isArray(h.by) && {by:h.by.filter(id => ids.includes(id)).slice(0,20)}}));
    a.promises = list(raw.promises).filter(w => isObject(w) && ids.includes(w.who) && text(w.task,80) && text(w.name,60) && date(w.made) && date(w.due)).slice(-14)
      .map(w => ({who:w.who, task:w.task, name:w.name, made:w.made, due:w.due, ...['kept','broken','void'].includes(w.res) && {res:w.res}, ...w.told === true && {told:true}}));
    for (const key of ['kept','broken','void']) if (isObject(raw.sum) && whole(raw.sum[key],1,99999)) a.sum[key] = raw.sum[key];
    if (whole(raw.spirit,-10,10)) a.spirit = raw.spirit;
    a.past = list(raw.past).filter(x => isObject(x) && date(x.d) && whole(x.n,1,3) && whole(x.k,0,2) && Words.ranks.matters.some(m => m.id === x.m)).slice(-12)
      .map(x => ({d:x.d, n:x.n, m:x.m, k:x.k, ...typeof x.ok === 'boolean' && {ok:x.ok}, ...date(x.s) && {s:x.s}}));
    if (isObject(raw.day) && date(raw.day.d)) a.day = {d:raw.day.d, met:list(raw.day.met).filter(x => /^er[123]$/.test(x)).slice(0,3),
      talk:Object.fromEntries(ids.filter(id => isObject(raw.day.talk) && Array.isArray(raw.day.talk[id])).map(id => [id,raw.day.talk[id].filter(x => topics.includes(x)).slice(0,30)]))};
    return a;
  }
  // Has somebody something to say that should not wait?
  const urgent = new Set(['first','up','down','kept','broken','away','sick','both','creatine','teeth','english','trial','edge','streak']);
  function calls(who, a, f) {
    if (!a.met[who.id]?.n) return 'first';
    const topic = subject(who,a,f);
    return urgent.has(topic) ? topic : null;
  }
  return {open, dawn, clean, calls, blank, ready, known, camp, person, guests, character, morale, trustWord, nextStory, natures, skillNames, parts, tally, subject, START, STORY, fill};
})(typeof ArmyCast !== 'undefined' ? ArmyCast : require('./army-cast.js'), typeof ArmyWords !== 'undefined' ? ArmyWords : require('./army-words-more.js'));
if (typeof module !== 'undefined') module.exports = ArmyTalk;
