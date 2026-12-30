'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Cast = require('./army-cast.js');
const Words = require('./army-words-more.js');
const Talk = require('./army-talk.js');
const Model = require('./army-model.js');
const Rights = require('./napoleon-rights.js');

const plus = (day, n) => new Date(Date.parse(day + 'T12:00Z') + n * 864e5).toISOString().slice(0,10);
// The facts army.js collects, for an invented player.
const facts = (more = {}) => {
  const day = more.day || '2026-12-28', index = more.index ?? 6, right = Rights.at(index);
  return {day, yesterday:plus(day,-1), index, rank:right.rank, call:right.call, unit:Rights.unitName(index,''), men:right.men, streak:12, best:20, tobest:9, clean:4, slips:2, limit:4,
    left:3, open:'Kreatin', late:false, leave:null, gone:0, trial:null, clean7:0, need:0, spare:0, y:{known:true, clean:true, creatine:true, teeth:true, lines:0, gym:null, study:null},
    ydone:3, yplan:8, weekDone:30, weekPlan:50, rate:60, cleanDays:4, slipDays:2, strong:'Güç', worst:'Zekâ', apart:true, skip:'Kitap oku', skipN:6, skipOf:9, top:'Kreatin al', gold:220, goldWeek:80, spentWeek:0,
    level:9, levels:{power:12, mind:5, health:8, focus:9, money:3, charm:2}, lvPower:12, lvMind:5, boss:'Erteleme Devi', gymWeek:2, study:1, focus:40, healthDone:5, healthPlan:9, creatineWeek:'6 / 7', teethWeek:'7 / 7',
    linesFull:false, vow:'Düzenimi korurum.', badDay:'Salı', badDayRate:40, badDayOn:'Salı günü', badDayOr:'salı günü', spareless:false, days:90, falls:1, tip:'Puan hazır.', todayClean:false, creatineToday:false, teethToday:true,
    wd:3, season:'winter', phase:'day', near:false, nextRank:'Tümgeneral', record:false, back:false, badToday:false,
    tasks:[{id:'creatine', name:'Kreatin al', due:day},{id:'read', name:'Kitap oku', due:day}], did:() => false, off:() => false, ...more};
};
const texts = x => typeof x === 'string' ? [x] : Array.isArray(x) ? x.flatMap(texts) : x && typeof x === 'object' ? Object.values(x).flatMap(texts) : [];
const talkOnce = (id, a, f, picks) => {
  const talk = Talk.open(id,a,f);
  for (const text of picks) {
    let step = talk.step();
    while (step.choices.length === 1 && step.choices[0].next && step.choices[0].text !== text) step = talk.pick(0);
    // Answers have many wordings, so a pick may name the kind of answer. Questions come three at a time.
    const at = () => step.choices.findIndex(c => typeof text === 'string' ? c.text === text : c.tone === text.tone);
    for (let k = 0; k < 6 && at() < 0 && step.choices.some(c => c.more); k++) step = talk.pick(step.choices.findIndex(c => c.more));
    const i = at();
    assert.ok(i >= 0,'Seçenek yok: ' + JSON.stringify(text) + ' / ' + step.choices.map(c => c.text).join(' | '));
    talk.pick(i);
  }
  return talk;
};

test('Her rütbenin birliği kişi sayısıyla tutar ve her kişi bir rütbede katılır', () => {
  assert.equal(Talk.parts.length,Rights.list.length);
  Talk.parts.forEach((list, i) => assert.equal(list.reduce((n, [, x]) => n + x,0),Rights.at(i).men,Rights.at(i).rank));
  assert.ok(Talk.camp(0).length >= 3);
  for (let i = 1; i < Rights.list.length; i++) assert.ok(Talk.camp(i).length >= Talk.camp(i - 1).length);
  assert.equal(Talk.camp(12).length,Cast.people.length);
  assert.deepEqual(Object.keys(Words).filter(k => k !== 'ranks').sort(),Cast.people.map(p => p.id).sort());
});

test('Herkesin her konuda sözü var ve her cümlenin bilgisi dolu', () => {
  const f = {...facts(), promise:'Kitap oku', morale:'iyi', kept:1, broken:1, promises:2, since:9, name:'x', home:'x', trade:'x'};
  const topics = ['up','down','away','sick','rest','both','creatine','teeth','english','trial','streak','bad','good','done','night','kept','broken','small','edge','near','record','back','long','skip','badday','monday','sunday'];
  for (const {id} of Cast.people) {
    const w = Words[id];
    for (const key of ['word','like','first','on','did','didnt','to','hub','bye','ask','story','quiz','me','trait','gossip','what','asks','tip','tale','view','chat','air','echo']) assert.ok(w[key],id + '.' + key);
    for (const topic of topics) assert.ok(w.on[topic]?.length >= 2,id + '.on.' + topic);
    for (const tag of ['honest','excuse','firm','lie','joke','grim','proud','humble','cut','kind','hard']) assert.ok(w.to[tag]?.length,id + '.to.' + tag);
    for (const nature of Object.keys(Talk.natures)) assert.ok(w.trait[nature],id + '.trait.' + nature);
    assert.equal(w.story.length,Talk.STORY.length);
    assert.equal(w.quiz.length,4);
    for (const {id:quiz, pick} of w.quiz) for (const [key] of pick) assert.ok(w.echo[quiz][key],id + '.echo.' + quiz + '.' + key);
    for (const key of ['winter','spring','summer','autumn','dawn','night']) assert.ok(w.air[key]?.length,id + '.air.' + key);
    for (const other of Cast.people) if (other.id !== id) assert.ok(w.view[other.id]?.length,id + '.view.' + other.id);
    for (const [key, least] of Object.entries({did:3, didnt:3, hub:5, bye:5, gossip:7, tip:4, tale:4, chat:6})) assert.ok(w[key].length >= least,id + '.' + key);
    assert.equal(new Set(w.chat.map(c => c.id)).size,w.chat.length,id);
    for (const {id:key, say, pick} of [...w.chat,...w.story,...w.quiz]) assert.ok(say.length && pick.length === 3,id + '.' + key);
    for (const more of [{},{trial:{}, spareless:true, slips:9, streak:0, best:0, gymWeek:0, study:0, skip:null, badDay:null, linesFull:true, vow:null, apart:false, worst:'henüz belli değil', falls:0, spentWeek:200},{slips:0, gymWeek:4, study:6, spentWeek:10}])
      for (const [, tell] of [w.ask,...w.asks]) for (const line of texts(tell({...f,...more}))) assert.ok(Talk.fill(line,{...f,...more}));
  }
  for (const {id, pick, then} of Words.ranks.matters) {
    assert.equal(then?.length,3,id);
    pick.forEach(([, , own], i) => assert.equal(Array.isArray(then[i]) && then[i].length === 2,Boolean(own.skill),id + ' ' + i));
  }
  assert.ok(texts(Words).length > 6000);
  for (const text of texts(Words)) {
    const said = Talk.fill(text,f);
    assert.ok(!/undefined|null|NaN|[{}]/.test(said),said);
    assert.ok(!/ {2}|^ | $|\.\.\.| ,| \.|['"]/.test(said),'Yazım: ' + said);
    assert.ok(!/[—–]/.test(said),'Tire: ' + said);
  }
});

test('Rastgele binlerce konuşma takılmadan yürür ve hafıza yedekten aynen döner', () => {
  let seed = 7;
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, bit = p => rnd() < p, any = list => list[Math.floor(rnd() * list.length)];
  let steps = 0;
  const topics = new Set();
  for (let game = 0; game < 40; game++) {
    let a = Talk.blank(), index = Math.floor(rnd() * 13), day = '2026-0' + (1 + game % 9) + '-03';
    for (let d = 0; d < 28; d++) {
      day = plus(day,bit(.08) ? 9 : 1);
      index = Math.max(0,Math.min(12,index + any([0,0,0,0,1,-1])));
      const known = bit(.9), creatine = any([true,true,true,false,null]), teeth = any([true,true,true,false,null]), english = any([true,true,true,false,null]), lines = Number(creatine === false) + Number(teeth === false) + Number(english === false), trial = bit(.12);
      const clean = !lines && bit(.7), has = bit(.8);
      const f = facts({day, index, late:bit(.2), leave:any([null,null,null,null,null,'sick','rest']), gone:bit(.08) ? 4 : 0, trial:trial ? {} : null, clean7:2, need:5, spare:1, streak:Math.floor(rnd() * 40), gold:any([10,Math.floor(rnd() * 900)]),
        y:{known, clean, creatine, teeth, english, lines, gym:any([null,true,false]), study:any([null,true,false])}, vow:has ? 'Söz.' : undefined, boss:has ? 'Dev' : null, skip:has ? 'Oku' : null, badDay:has ? 'Salı' : null,
        wd:new Date(day + 'T12:00Z').getUTCDay(), season:any(['winter','spring','summer','autumn']), phase:any(['dawn','day','dusk','night']), near:bit(.2), nextRank:index < 12 ? 'Paşa' : null, record:bit(.2), back:clean && bit(.3), badToday:has && bit(.2), spareless:bit(.1),
        open:bit(.5) ? 'Diş fırçalama' : '', left:Math.floor(rnd() * 4), todayClean:bit(.3), did:() => bit(.6), off:() => bit(.1), levels:{power:any([1,30,90]), mind:any([1,30,90]), health:5, focus:20, money:any([1,60]), charm:any([1,30,90])}});
      for (let n = 0; n < 4; n++) {
        const id = bit(.25) ? any(['er1','er2','er3']) : any(Talk.camp(index)).id, talk = Talk.open(id,a,f);
        (a.day.talk[id] || []).forEach(t => topics.add(t));
        for (let k = 0; k < 30; k++) {
          const step = talk.step();
          steps++;
          assert.ok(step.lines.length || step.choices.length || step.end,id);
          for (const {text, mood} of step.lines) assert.ok(text && !/undefined|null|NaN|[{}|]/.test(text) && mood,id + ': ' + text);
          for (const c of step.choices) assert.ok(c.text && !/undefined|null|NaN|[{}|]/.test(c.text),id + ': ' + c.text);
          assert.equal(new Set(step.choices.map(c => c.text)).size,step.choices.length,'Aynı seçenek iki kere');
          if (step.end) break;
          assert.ok(step.choices.length,'Çıkmaz sokak: ' + id);
          talk.pick(Math.floor(rnd() * step.choices.length));
        }
      }
      for (const p of Object.values(a.met)) assert.ok(Number.isInteger(p.t) && p.t >= 0 && p.t <= 100);
      assert.ok(a.heard.length <= 12 && a.promises.length <= 14 && a.past.length <= 12);
      const saved = JSON.parse(JSON.stringify(a));
      assert.deepEqual(JSON.parse(JSON.stringify(Talk.clean(saved))),saved);
      if (bit(.2)) a = Talk.clean(saved);
    }
  }
  assert.ok(steps > 20000);
  for (const topic of ['first','up','down','kept','broken','away','sick','rest','both','creatine','teeth','english','trial','streak','gym','nogym','study','nostudy','rich','poor','boss','vow','done','night','good','bad','small','edge','near','record','back','long','skip','badday','monday','sunday','echo','chat']) assert.ok(topics.has(topic),'Hiç açılmayan konu: ' + topic);
});

test('Konuşmanın konusu yapılanlara göre seçilir', () => {
  const a = Talk.blank(), morel = Talk.person('morel');
  assert.equal(Talk.calls(morel,a,facts()),'first');
  talkOnce('morel',a,facts(),['O sayı artmayacak.']);
  const next = (more, day = '2026-12-29') => {
    const b = JSON.parse(JSON.stringify(a)), f = facts({day, skip:null, boss:null, vow:undefined, ...more});
    Talk.dawn(b,f);
    return Talk.subject(morel,b,f);
  };
  const y = (creatine, teeth) => ({known:true, clean:false, creatine, teeth, lines:1});
  assert.equal(next({y:y(false,true)}),'creatine');
  assert.equal(next({y:y(true,false)}),'teeth');
  assert.equal(next({y:y(false,false)}),'both');
  assert.equal(next({y:{...y(true,true), english:false}}),'english');
  assert.equal(next({index:7, y:y(false,true)}),'up');
  assert.equal(next({index:5, y:y(false,true)}),'down');
  assert.equal(next({gone:5}),'away');
  assert.equal(next({leave:'sick'}),'sick');
  assert.equal(next({trial:{}}),'trial');
  assert.equal(next({streak:30}),'streak');
  assert.equal(next({late:true}),'night');
  assert.equal(next({y:y(true,true)}),'bad');
  assert.equal(next({}),'good');
  assert.equal(next({spareless:true}),'edge');
  // What can wait comes up on some of the days only.
  const often = more => Array.from({length:200},(_, i) => next(more,plus('2027-02-01',i)));
  for (const [topic, more] of Object.entries({near:{near:true}, record:{record:true}, back:{back:true}, skip:{skip:'Kitap oku'}, badday:{badToday:true}, monday:{wd:1}, sunday:{wd:0}, vow:{vow:'Söz.'}, boss:{boss:'Dev'}})) {
    const n = often(more).filter(x => x === topic).length;
    assert.ok(n > 30 && n < 100,topic + ' ' + n);
  }
  assert.ok(often({}).includes('long'));
});

test('Kimse, söyleyecek başka sözü varken aynı sözü tekrar etmez', () => {
  for (const {id} of Cast.people) {
    const a = Talk.blank(), w = Words[id], heard = {bye:[], small:[]};
    for (let i = 0; i < 24; i++) {
      const f = facts({day:plus('2026-03-02',i), index:12, y:{known:false}, streak:3, skip:null, boss:null, vow:undefined, badDay:null, wd:3});
      const talk = Talk.open(id,a,f), first = talk.step();
      if (i) heard.small.push(first.lines.map(l => l.text).join('|'));
      talk.pick(0);
      for (let k = 0; k < 4 && !talk.step().choices.some(c => c.leave); k++) talk.pick(0);
      talk.pick(talk.step().choices.findIndex(c => c.leave));
      heard.bye.push(talk.step().lines.map(l => l.text).join('|'));
    }
    // The goodbyes and the openings that came twice did so only after the whole round.
    const n = w.bye.length;
    for (let i = 0; i + n <= 24; i += n) assert.equal(new Set(heard.bye.slice(i,i + n)).size,n,id + ' veda');
    heard.bye.forEach((x, i) => assert.ok(!i || x !== heard.bye[i - 1],id + ' arka arkaya'));
    assert.ok(new Set(heard.small).size >= 15,id + ' açılış ' + new Set(heard.small).size);
  }
});

test('Dert anlatan er birkaç gün sonra sonucunu söylemeye gelir', () => {
  let came = 0;
  for (let game = 0; game < 30; game++) {
    const a = Talk.blank(), start = plus('2026-04-01',game * 9);
    let told;
    for (const {id, matter} of Talk.guests(facts({day:start}))) {
      const talk = Talk.open(id,a,facts({day:start}));
      talk.pick(0);
      talk.pick(game % 3);
      told = {...told,[matter.id]:{pick:game % 3, said:talk.step().lines}};
    }
    assert.equal(a.past.length,3);
    for (let i = 1; i <= 14; i++) {
      const f = facts({day:plus(start,i)});
      Talk.dawn(a,f);
      const list = Talk.guests(f,a), g = list.find(x => x.back);
      assert.equal(new Set(list.map(x => x.name)).size,3);
      if (!g) continue;
      assert.ok(i >= 3 && i <= 12);
      came++;
      const {pick} = told[g.matter.id], then = Words.ranks.matters.find(m => m.id === g.matter.id).then[pick], ok = [then].flat().map(x => x.split('|').at(-1));
      const talk = Talk.open(g.id,a,f), said = talk.step().lines.at(-1).text;
      assert.ok(ok.some(x => Talk.fill(x,{...f, name:g.name, home:g.home, trade:g.trade}) === said),said);
      talk.pick(0);
      const again = Talk.guests(f,a);
      assert.deepEqual(again.map(x => x.name),list.map(x => x.name),'Gün içinde aynı kişiler kalır');
      assert.ok(Talk.open(g.id,a,f).step().lines.length);
      assert.deepEqual(JSON.parse(JSON.stringify(Talk.clean(JSON.parse(JSON.stringify(a))))).past,JSON.parse(JSON.stringify(a.past)));
    }
  }
  assert.ok(came >= 40,String(came));
});

test('Kimse daha katılmamış birinden söz etmez', () => {
  const later = index => Cast.people.filter(p => p.from > index).map(p => p.id === 'renaud' ? 'Doktor' : p.id === 'jacques' ? 'Jacques' : p.short);
  let seed = 11;
  const rnd = n => (seed = seed * 16807 % 2147483647) % n;
  for (let index = 0; index < 12; index++) for (const {id} of Talk.camp(index)) {
    const a = Talk.blank(), names = later(index);
    for (let i = 0; i < 25; i++) {
      const talk = Talk.open(id,a,facts({day:plus('2026-03-02',i), index, y:{known:Boolean(i % 2), clean:i % 3 > 0, creatine:true, teeth:true, lines:0, gym:true, study:false}}));
      a.met[id].t = 90;
      for (let k = 0; k < 25; k++) {
        const step = talk.step();
        for (const x of [...step.lines,...step.choices]) assert.ok(!names.some(name => x.text.includes(name)),id + ' ' + index + ': ' + x.text);
        if (step.end) break;
        talk.pick(rnd(step.choices.length));
      }
    }
  }
});

test('Verilen söz güne göre tutulur, bozulur veya izinle düşer', () => {
  const day = '2026-12-28', start = () => {
    const a = Talk.blank();
    talkOnce('morel',a,facts(),['O sayı artmayacak.','Sana bir söz vereceğim.','“Kreatin al” bugün yapılacak.']);
    return a;
  };
  let a = start();
  const before = a.met.morel.t;
  assert.equal(a.promises.length,1);
  Talk.dawn(a,facts());
  assert.equal(a.promises[0].res,undefined,'Gün bitmeden bozulmuş sayılmaz');
  Talk.dawn(a,facts({did:(task, k) => task === 'creatine' && k === day}));
  assert.equal(a.promises[0].res,'kept');
  assert.equal(a.met.morel.t,before + 8);
  assert.match(Talk.open('morel',a,facts()).step().lines.map(l => l.text).join(' '),/“Kreatin al”/);

  a = start();
  Talk.dawn(a,facts({day:'2026-12-29', y:{known:false}}));
  assert.equal(a.promises[0].res,'broken');
  assert.equal(a.met.morel.t,before - 10);
  assert.equal(Talk.tally(a).broken,1);

  a = start();
  Talk.dawn(a,facts({day:'2026-12-29', y:{known:false}, off:() => true}));
  assert.equal(a.promises[0].res,'void');
  assert.equal(a.met.morel.t,before);
});

test('Güveni iş kazandırır: lafla günde en çok yedi puan gelir, kötü gün herkesten götürür', () => {
  const a = Talk.blank(), f = facts();
  for (let i = 0; i < 12; i++) {
    const talk = Talk.open('margot',a,f);
    for (let k = 0; k < 8 && !talk.step().end; k++) talk.pick(0);
  }
  assert.ok(a.met.margot.t <= Talk.START + 7,String(a.met.margot.t));
  // A promise made on the way has its own test.
  a.promises = [];
  const was = a.met.margot.t;
  Talk.dawn(a,facts({day:'2026-12-29', y:{known:true, clean:false, creatine:false, teeth:false, lines:2}}));
  assert.equal(a.met.margot.t,was - 3);
});

test('“Yapacağım” ertesi gün sorulur', () => {
  const a = Talk.blank(), miss = {known:true, clean:false, creatine:false, teeth:true, lines:1};
  talkOnce('morel',a,facts(),['O sayı artmayacak.']);
  talkOnce('morel',a,facts({day:'2026-12-29', y:miss}),[{tone:'firm'}]);
  const done = JSON.parse(JSON.stringify(a)), not = JSON.parse(JSON.stringify(a));
  const says = (list, a, f) => {
    const {text} = Talk.open('morel',a,f).step().lines[0];
    assert.ok(list.some(x => x.split('|').some(part => Talk.fill(part,f) === text)),text);
  };
  says(Words.morel.did,JSON.parse(JSON.stringify(done)),facts({day:'2026-12-30'}));
  says(Words.morel.didnt,JSON.parse(JSON.stringify(not)),facts({day:'2026-12-30', y:miss}));
});

test('Söylenen söz ordugâhta dolaşır ve kişilik cevaplardan çıkar', () => {
  const a = Talk.blank(), miss = {known:true, clean:false, creatine:false, teeth:true, lines:1};
  talkOnce('morel',a,facts(),['O sayı artmayacak.']);
  talkOnce('morel',a,facts({y:miss}),[{tone:'excuse'}]);
  const {text:told} = a.heard[0];
  const talk = talkOnce('dupin',a,facts({y:miss}),['Öncekine ne oldu?','Ordugâhta ne konuşuluyor?']);
  const said = talk.step().lines.map(l => l.text).join(' ');
  assert.ok(said.includes('Morel') && said.includes('“' + told + '”'),said);
  assert.equal(Talk.character(a).main,null,'Üç cevap kimseyi tanıtmaz');
  a.me = {slick:6, honest:2};
  assert.equal(Talk.character(a).main,'slick');
  a.met.dupin.n = 3;
  const view = talkOnce('dupin',a,facts({day:'2027-01-02', late:false}),[]);
  while (!view.step().choices.some(c => c.leave)) view.pick(0);
  while (!view.step().choices.some(c => c.text === 'Benim hakkımda ne düşünüyorsun?')) view.pick(view.step().choices.findIndex(c => c.more));
  const step = view.pick(view.step().choices.findIndex(c => c.text === 'Benim hakkımda ne düşünüyorsun?'));
  assert.ok(step.lines.some(l => l.text === Words.dupin.trait.slick));
});

test('Yetenek sınaması seviyeye bakar ve aynı gün değişmez', () => {
  const run = levels => {
    const a = Talk.blank(), f = facts({levels}), id = ['er1','er2','er3'].find(x => {
      const t = Talk.open(x,Talk.blank(),f);
      t.pick(0);
      return t.step().choices.some(c => c.check);
    });
    const talk = Talk.open(id,a,f);
    talk.pick(0);
    const i = talk.step().choices.findIndex(c => c.check), {check} = talk.step().choices[i];
    return {check, result:talk.pick(i).lines[0].result};
  };
  const high = Object.fromEntries(Object.keys(Talk.skillNames).map(k => [k,99])), low = Object.fromEntries(Object.keys(Talk.skillNames).map(k => [k,1]));
  assert.equal(run(high).check.chance,100);
  assert.equal(run(high).result,'pass');
  assert.ok(run(low).check.chance < 40);
  assert.deepEqual(run(low),run(low));
});

test('Her gün üç farklı er gelir', () => {
  const seen = new Set();
  for (let i = 0; i < 60; i++) {
    const list = Talk.guests(facts({day:plus('2026-03-01',i)}));
    assert.equal(new Set(list.map(g => g.name)).size,3);
    assert.equal(new Set(list.map(g => g.kind)).size,3);
    assert.equal(new Set(list.map(g => g.matter.id)).size,3);
    list.forEach(g => seen.add(g.matter.id));
    for (const more of [{},{streak:0, y:{known:false}},{trial:{}},{news:'up'},{news:'down', streak:0}]) {
      const said = list.map(g => Talk.open(g.id,Talk.blank(),facts({day:plus('2026-03-01',i), ...more})).step().lines[1].text);
      assert.equal(new Set(said).size,3,said.join(' / '));
    }
  }
  assert.equal(seen.size,Words.ranks.matters.length);
  // The same matter stays away for days, and none names someone who has not joined.
  for (let index = 0; index < 13; index++) {
    const absent = Cast.people.filter(p => p.from > index).map(p => p.id === 'renaud' ? 'Doktor' : p.id === 'jacques' ? 'Jacques' : p.short), last = {};
    for (let i = 0; i < 200; i++) for (const {matter, name} of Talk.guests(facts({day:plus('2026-03-01',i), index}))) {
      assert.ok(!absent.some(x => JSON.stringify(matter).includes(x)),index + ' ' + matter.id);
      for (const key of [matter.id,name]) {
        assert.ok(!(i - last[key] < 6),index + ' ' + key + ' ' + (i - last[key]));
        last[key] = i;
      }
    }
  }
});

test('Bozuk yedek konuşmaları bozmaz', () => {
  assert.equal(Talk.clean(undefined),undefined);
  assert.equal(Talk.clean([1]),undefined);
  const a = Talk.clean({met:{morel:{t:900, n:1, s:0}, luc:{t:20, n:2, s:1, d:'dün', r:44}, hacker:{t:1, n:1, s:1}}, me:{honest:3, evil:9, firm:-1}, said:{'morel.miss':'ceza', 'luc.why':'yok', __proto__:{x:1}},
    heard:[{who:'morel', tag:'honest', text:5, day:'2026-01-01'},7], promises:[{who:'morel', task:'a', name:'x'.repeat(99), made:'2026-01-01', due:'2026-01-01'}], sum:{kept:-4}, spirit:99, day:{d:'2026-01-01', met:['er9','er1'], talk:{luc:['first','<b>']}}});
  assert.deepEqual(a.met,{luc:{t:20, n:2, s:1}});
  assert.deepEqual(a.me,{honest:3});
  assert.deepEqual(a.said,{'morel.miss':'ceza'});
  assert.deepEqual([a.heard,a.promises,a.sum,a.spirit],[[],[],{},0]);
  assert.deepEqual(a.day,{d:'2026-01-01', met:['er1'], talk:{luc:['first']}});
  assert.ok(Talk.open('luc',a,facts()).step().lines.length);
});

test('Üç boyutlu parçalar geçerli', () => {
  const check = (name, {v, i, n}) => {
    assert.ok(n > 0 && n === i.length,name);
    assert.ok(v.length / 10 < 65536,name);
    assert.ok(v.every(Number.isFinite),name);
    assert.ok(Math.max(...[...i].slice(0,50000)) < v.length / 10,name);
  };
  for (const {id, look, props = []} of [...Cast.people,...Cast.soldiers.map((look, i) => ({id:'er' + i, look}))]) {
    check(id + ' baş',Model.headMesh(look,.5));
    check(id + ' gövde',Model.bodyMesh(look,.5));
    for (const [name] of props) check(id + ' ' + name,Model.props[name](look));
  }
});

test('Sayfa, yedek ve çevrimdışı kabuk ordu dosyalarını tanır', () => {
  const code = file => fs.readFileSync(path.join(__dirname,file),'utf8'), html = code('quest.html');
  const order = ['army-model.js','army-view.js','army-cast.js','army-words.js','army-talk.js','cloud.js','command.js','army.js'].map(f => html.indexOf('src="' + f));
  assert.ok(order.every((n, i) => n > 0 && (!i || n > order[i - 1])));
  assert.match(code('cloud.js'),/ArmyTalk\.clean\(raw\.army\)/);
  assert.match(code('character.js'),/#ordu/);
});

test('Sayfa, konuşmaların istediği her bilgiyi toplar', () => {
  const page = fs.readFileSync(path.join(__dirname,'army.js'),'utf8'), list = page.slice(page.indexOf('    return {\n      day'),page.indexOf('  /* The scene. */'));
  const source = fs.readFileSync(path.join(__dirname,'army-words.js'),'utf8');
  const own = new Set(['promise','morale','kept','broken','promises','name','home','trade','lines']);
  const used = new Set([...[...source.matchAll(/\{(\w+)\}/g)].map(m => m[1]),...[...source.matchAll(/\bf\.(\w+)/g)].map(m => m[1])]);
  assert.ok(used.size > 30);
  for (const key of used) if (!own.has(key)) assert.match(list,new RegExp('[\\s,{]' + key + '[:,]'),key);
});
