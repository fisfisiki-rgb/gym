'use strict';

// What every rank opens: people under command, one right in LifeQuest and one on the battle table of
// the Napoleon game. Both pages read this list. The order is that of NAPOLEON_RANKS in napoleon.js.
// A right rests while its rank is lost and returns with it. Nothing the user wrote is deleted.
const Rights = (() => {
  const list = [
    {rank:'Teğmen', call:'Teğmenim', unit:'Takım', of:'Takımı', men:30,
      app:{id:'unit', name:'Birlik adı', text:'Birliğine bir ad verirsin. Adı burada ve Napolyon’un savaş masasında yazar.'}},
    {rank:'Üsteğmen', call:'Üsteğmenim', unit:'Takım', of:'Takımı', men:60,
      app:{id:'flag', name:'Sancak', text:'Birliğinin sancak rengini seçersin.'},
      game:{id:'devriye', name:'Öncü devriye', text:'Bir keşif hakkın daha olur.'}},
    {rank:'Yüzbaşı', call:'Yüzbaşım', unit:'Bölük', of:'Bölüğü', men:120,
      app:{id:'seal', name:'Demir Mühür', text:'Bir görevini kırmızı çizgi yaparsın. Kaçırırsan ihtar gelir, 7 günlük savunma başlar.'},
      game:{id:'hucum', name:'İlk hücum', text:'İlk turda bütün birliklerin +1 güç alır.'}},
    {rank:'Binbaşı', call:'Binbaşım', unit:'Tabur', of:'Taburu', men:800, vow:'Canım istemese de günün hedefini tutarım.',
      app:{id:'rest', name:'Dinlenme emri', text:'30 günde 1 dinlenme günü alırsın. O gün seriye ve sicile işlenmez, kreatin ve diş yine şart.'},
      game:{id:'topcu', name:'Topçu hazırlığı', text:'Topçun her tur +1 güç alır.'}},
    {rank:'Yarbay', call:'Yarbayım', unit:'Tabur', of:'Taburu', men:1200,
      app:{id:'report', name:'Kurmay raporu', text:'Son 7 günün altı bölüme ayrılır. En zayıf bölüm için bugünün işi önerilir.'},
      game:{id:'akinci', name:'Akıncı kolu', text:'Süvarin her tur +1 güç alır.'}},
    {rank:'Albay', call:'Albayım', unit:'Alay', of:'Alayı', men:2000,
      app:{id:'order', name:'Haftanın emri', text:'Her hafta bir bölümü öne alırsın. O bölümün görevleri ayrıca sayılır.'},
      game:{id:'sancak', name:'Alay sancağı', text:'Piyaden her tur +1 güç alır.'}},
    {rank:'Tuğgeneral', call:'Generalim', unit:'Tugay', of:'Tugayı', men:5000, vow:'Kötü bir gün olabilir, kötü bir hafta olmaz.',
      app:{id:'seal2', name:'İkinci mühür', text:'Bir görevini daha kırmızı çizgi yaparsın. Dinlenme hakkın 2 güne çıkar.'},
      game:{id:'canta', name:'Kurmay çantası', text:'Elinde bir emir kartı fazla olur.'}},
    {rank:'Tümgeneral', call:'Generalim', unit:'Tümen', of:'Tümeni', men:10000,
      app:{id:'motto', name:'Günlük emir', text:'Kendi yazdığın emir her gün Bugün sayfasının başında durur.'},
      game:{id:'taze', name:'Taze kuvvet', text:'Birliklerin hiç yorulmaz.'}},
    {rank:'Korgeneral', call:'Generalim', unit:'Kolordu', of:'Kolordusu', men:25000,
      app:{id:'campaign', name:'Kişisel sefer', text:'Bir görev için 30 günlük hedef koyarsın. Kazandığın sefer hizmet defterine geçer.'},
      game:{id:'agirlik', name:'Ağırlık merkezi', text:'Yıldızlı cephedeki birliğin +1 güç alır.'}},
    {rank:'Orgeneral', call:'Generalim', unit:'Ordu', of:'Ordusu', men:40000,
      app:{id:'honor', name:'Nişan', text:'Ayda bir, gurur duyduğun bir işe nişan verirsin. Hizmet defterinde kalır.'},
      game:{id:'ihtiyat', name:'İhtiyat kolordusu', text:'Bir yedeğin daha olur.'}},
    {rank:'Mareşal', call:'Mareşalim', unit:'Büyük Ordu', of:'Büyük Ordusu', men:100000, vow:'Kimse bakmazken de aynı düzeni korurum.',
      app:{id:'letter', name:'Mühürlü mektup', text:'Rütbesi düşmüş haline bir mektup yazarsın. Yalnızca o gün açılır. Dinlenme hakkın 3 güne çıkar.'},
      game:{id:'muhafiz', name:'Muhafız hücumu', text:'Son turda bütün birliklerin +2 güç alır.'}},
    {rank:'Başkonsül', call:'Başkonsülüm', unit:'Konsüllük orduları', of:'Orduları', men:300000,
      app:{id:'law', name:'Kanunname', text:'Üç maddelik kendi kanununu yazarsın. Her gün bir maddesi Bugün sayfasında görünür.'},
      game:{id:'casus', name:'Casus ağı', text:'Sis hiç çökmez, yıldızlı cephede düşman 1 güç kaybeder.'}},
    {rank:'İmparator', call:'İmparatorum', unit:'İmparatorluk ordusu', of:'İmparatorluk Ordusu', men:600000, vow:'Düzenimi hiçbir bahaneye teslim etmem.',
      app:{id:'crown', name:'Taç', text:'Taç giyersin. Bundan sonra rütbeni yalnızca sen düşürebilirsin.'},
      game:{id:'cift', name:'İki yetki', text:'Muharebeye iki yetkiyle birden girersin.'}}
  ];
  // Banner colours a unit can carry.
  const flags = {
    navy:['Lacivert','#2f4f80'], red:['Kızıl','#a93c2d'], gold:['Altın','#bd851b'], green:['Zümrüt','#236b4c'],
    purple:['Mor','#70448a'], teal:['Turkuaz','#1f7a84'], wine:['Bordo','#7c293d'], black:['Siyah','#3b362f']
  };
  const flagColor = flag => (Object.keys(flags).includes(flag) ? flags[flag] : flags.navy)[1];
  const at = index => list[Math.max(0,Math.min(list.length - 1,Number(index) || 0))];
  const unitName = (index, name) => name ? name + ' ' + at(index).of : at(index).unit;
  const people = index => at(index).men.toLocaleString('tr-TR') + ' kişi';

  // On the battle table: rights open at this rank, how many go into one battle and which are taken along.
  const open = index => list.slice(0,index + 1).map(r => r.game).filter(g => g && g.id !== 'cift');
  const slots = index => index >= list.length - 1 ? 2 : Number(index > 0);
  // The newest right fills a place the player has not chosen for.
  function chosen(index, ids) {
    const free = open(index).map(g => g.id), picked = (Array.isArray(ids) ? ids : []).filter(id => free.includes(id));
    return [...new Set([...picked.slice(0,slots(index)),...free.reverse()])].slice(0,slots(index));
  }
  const known = list.map(r => r.game?.id).filter(id => id && id !== 'cift');
  const named = id => list.map(r => r.game).find(g => g?.id === id);
  return { list, flags, flagColor, at, unitName, people, open, slots, chosen, known, named };
})();
if (typeof module !== 'undefined') module.exports = Rights;
