'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const F = require('./force-plan.js');
const Cast = require('./army-cast.js');
const Merge = require('./merge.js');

const read = file => fs.readFileSync(path.join(__dirname,file),'utf8');
const plan = (name, extra, more) => F.plan({name, ...extra},more);
const entry = (id, extra) => ({id, d:'2026-12-30', t:'teeth', n:'Dişlerini fırçala', w:'lazy', b:4, a:2, s:120, r:'won', ...extra});

test('Görevin adı ilk hareketi ve süreyi belirler', () => {
  const kinds = {'Dişlerini fırçala':'teeth', 'Kreatin al':'pill', '8 bardak su iç':'water', '20 dakika ders çalışma':'study', '30 dakika kod yaz':'study', '10 sayfa kitap oku':'read', 'Antrenman yap':'gym',
    '15 dakika yürü':'walk', 'Odanı 10 dakika topla':'tidy', 'Aileni ara':'call', 'Günün harcamasını yaz':'write', 'Yarınki antrenmanı planla':'write', '30 şınav çek':'floor', 'Gece yarısından önce yat':'sleep',
    'Şekerli içecek içme':'avoid', 'Diş hekimini ara':'call', 'Endişelerini yaz':'write', 'Merak ettiğin bir soruyu araştır':'study', 'Kedinin mamasını değiştir':'other'};
  for (const [name, kind] of Object.entries(kinds)) assert.equal(plan(name).kind,kind,name);
  const sizes = {'20 dakika ders çalışma':[300,1200], '1 saat ders çalış':[300,3600], 'Dişlerini fırçala':[120,120], 'Kreatin al':[0,0], 'Antrenman yap':[300,0], '2 dakika plank yap':[120,120], 'Yarım saat yürü':[300,1800]};
  for (const [name, [min, full]] of Object.entries(sizes)) assert.deepEqual([plan(name).min,plan(name).full],[min,full],name);
  // A limit or a time of day is no amount of work.
  for (const name of ['Sosyal medyada en fazla 30 dakika geçir','Yatmadan 1 saat önce telefonu bırak','8 saat uyu']) assert.equal(plan(name).full,0,name);
});

test('Her iş türünün bir ilk hareketi, düğmesi ve tutulabilir bir süresi vardır', () => {
  for (const [id, k] of [...Object.entries(F.kinds),['other',plan('Bilinmeyen')]]) {
    assert.ok(k.move && k.hand,id);
    assert.ok(!k.min || k.do,id);
  }
  // The promised block is never longer than the job.
  for (const minutes of [1,2,5,60]) {const p = plan('ders',{minutes}); assert.ok(p.min <= p.full && p.min > 0);}
  assert.equal(plan('20 dakika ders çalışma',{},{why:'tired'}).min,120,'Yorgunken daha kısa söz');
  const own = plan('20 dakika ders çalışma',{},{own:{m:'Lambayı yak', f:10}});
  assert.deepEqual([own.move,own.full,own.min],['Lambayı yak',600,300]);
  assert.deepEqual([plan('x',{lesson:true}).lesson,plan('x',{lesson:true}).min],[true,0]);
});

test('Bahanelerin cevabı döner, bilinmeyen bilgiyle konuşmaz', () => {
  const facts = {left:'3 saat', time:'5 dakika', whole:'20 dakika', done:0, missed:0};
  for (const r of F.reasons) {
    const said = Array.from({length:6},(_, i) => F.answer(r.id,facts,i));
    assert.ok(said.every(s => typeof s === 'string' && s && !/undefined|false|—/.test(s)),r.id);
    if (r.say.length > 2) assert.notEqual(said[0],said[1],r.id);
    for (const p of [plan('Kreatin al'),plan('20 dakika ders çalışma'),plan('x',{lesson:true})]) assert.equal(typeof F.fix(r.id,p),'string');
  }
  assert.ok(!Array.from({length:6},(_, i) => F.answer('later',facts,i)).some(s => s.includes('hiç olmadı')),'Kaçırılmamış göreve kaçırdın demez');
  assert.ok(Array.from({length:6},(_, i) => F.answer('later',{...facts, missed:6},i)).some(s => s.includes('6 kez')));
});

test('Yalnızca ordugâhtaki askerler konuşur', () => {
  const ids = Cast.people.map(p => p.id), names = Cast.people.map(p => p.id === 'jacques' ? 'Jacques' : p.id === 'renaud' ? 'Renaud' : p.short);
  assert.deepEqual(Object.keys(F.voices),ids);
  const crowd = Cast.people.filter(p => p.from === 0).map(p => p.id);
  for (const why of F.reasons.map(r => r.id)) for (const when of ['push','stay','won']) for (let turn = 0; turn < 30; turn++) {
    const v = F.voice(crowd,{when, why, turn});
    assert.ok(crowd.includes(v.who) && v.text,why);
    if (when === 'push') assert.notDeepEqual(F.voice(crowd,{why, turn:turn + 1}),v,'Aynı söz arka arkaya gelmez');
  }
  // Who knows this excuse best begins, and everybody gets a turn.
  assert.equal(F.voice(crowd,{why:'lazy'}).who,'dupin');
  assert.equal(new Set(crowd.map((_, turn) => F.voice(crowd,{why:'lazy', turn}).who)).size,crowd.length);
  assert.equal(F.voice([],{}),null);
  for (const [id, v] of Object.entries(F.voices)) for (const text of [...v.push,...Object.values(v.by),v.stay,v.won]) {
    const full = F.fill(text,{call:'Teğmenim', time:'beş dakika'});
    assert.ok(!/[{}—]|undefined/.test(full),full);
    assert.match(full,/^[A-ZÇĞİÖŞÜ“]/,full);
    for (const other of names) assert.ok(!text.includes(other),id + ' henüz katılmamış birini anıyor: ' + text);
  }
  for (const v of Object.values(F.voices)) for (const why of Object.keys(v.by)) assert.ok(F.reason(why),why);
});

test('Sicil temizlenir, sayılır ve karşılaştırılır', () => {
  assert.equal(F.clean(null),undefined);
  const raw = {log:[entry('a'),entry('a'),entry('b',{w:'yok'}),entry('c',{b:9}),entry('d',{r:'quit', a:undefined, g:10}),entry('e',{d:'dün'}),entry('f',{t:'kötü kimlik', x:1})], moves:{teeth:{m:' Fırçayı al ', f:5}, boş:{m:''}, su:{f:999}}, fazla:1};
  const book = F.clean(raw);
  assert.deepEqual(book.log.map(x => x.id),['a','d','f']);
  assert.ok(!('t' in book.log[2]) && !('x' in book.log[2]) && !('a' in book.log[1]));
  assert.deepEqual(book.moves,{teeth:{m:'Fırçayı al', f:5}});
  assert.deepEqual(F.clean(JSON.parse(JSON.stringify(book))),book);
  for (let i = 0; i < F.LOG + 5; i++) F.add(book,entry('n' + i));
  assert.equal(book.log.length,F.LOG);
  assert.equal(F.gap([entry('a'),entry('b')]),null,'İki kayıt bir şey söylemez');
  const s = F.stats([entry('a'),entry('b'),entry('c'),entry('d',{w:'low', r:'quit', a:undefined, g:25})]);
  assert.deepEqual([s.all,s.won,s.quit,s.lost,s.top.id,s.gap.before,s.gap.after],[4,3,1,25,'lazy',4,2]);
  assert.match(F.gapText(s.gap),/4,0 dedin, yapınca 2,0/);
  assert.equal(F.lowDays([entry('a',{w:'low'}),entry('b',{w:'low'}),entry('c',{w:'low', d:'2026-12-29'}),entry('d',{w:'low', d:'2026-12-01'})],'2026-12-20'),2);
});

test('İki cihazın sicili birleşir', () => {
  const base = {tasks:[], rewards:[], purchases:[], days:{}, kept:{}, counts:{}, focus:{}, freezes:0, force:{log:[entry('a')], moves:{su:{m:'Kalk'}}}};
  const copy = fn => {const d = JSON.parse(JSON.stringify(base)); fn(d); return d;};
  const stake = id => ({id, kind:'stake', name:'Pes etme bedeli · Su', gold:10, date:'2026-12-30', used:true});
  const phone = copy(d => {d.force.log.push(entry('b'));d.force.moves.su = {m:'Bardağı al'};d.purchases.push(stake('p1'));}), desk = copy(d => {d.force.log.push(entry('c'));d.force.moves.ders = {f:10};d.purchases.push(stake('p2'));});
  for (const [x, y] of [[phone,desk],[desk,phone]]) {
    const {data} = Merge.records(base,x,y);
    assert.deepEqual(data.force.log.map(e => e.id).sort(),['a','b','c']);
    assert.deepEqual(data.force.moves,{su:{m:'Bardağı al'}, ders:{f:10}});
    assert.equal(data.purchases.length,2,'İki ayrı pes etme iki kez ödenir');
  }
});

test('Sayfa, yedek ve çevrimdışı liste bölümü tanır', () => {
  const page = read('quest.html'), ids = new Set([...page.matchAll(/ id="([^"]+)"/g)].map(m => m[1])), ui = read('force.js');
  for (const [, id] of ui.matchAll(/\$\('(\w+)'\)/g)) if (id !== 'forceHead') assert.ok(ids.has(id),'Sayfada yok: ' + id);
  const order = ['army-talk.js','force-plan.js','cloud.js','army.js','english.js','force.js'].map(f => page.indexOf(`src="${f}?v=`));
  assert.ok(order.every((at, i) => at > 0 && (!i || at > order[i - 1])),'Dosya sırası');
  assert.match(read('character.js'),/'#zorla'/);
  assert.match(read('cloud.js'),/ForcePlan\.clean\(raw\.force\)/);
  assert.match(read('cloud.js'),/p\.kind === 'stake'/);
  assert.equal(JSON.parse(read('quest.webmanifest')).shortcuts[0].url,'./quest.html#zorla');
  // One picture with a face for everybody in the camp, in the order of the list.
  const picture = read('force.css').match(/assets\/askerler\.webp\?v=\d+/)[0];
  assert.ok(read('reminder.js').includes(`'./${picture}'`));
  for (const f of ['force-plan.js','force.js']) assert.doesNotMatch(read(f),/\(\?<[=!]/,f);
});
