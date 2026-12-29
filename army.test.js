'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Cast = require('./army-cast.js');
const Words = require('./army-words.js');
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
    tasks:[{id:'creatine', name:'Kreatin al', due:day},{id:'read', name:'Kitap oku', due:day}], did:() => false, off:() => false, ...more};
};
const texts = x => typeof x === 'string' ? [x] : Array.isArray(x) ? x.flatMap(texts) : x && typeof x === 'object' ? Object.values(x).flatMap(texts) : [];
const talkOnce = (id, a, f, picks) => {
  const talk = Talk.open(id,a,f);
  for (const text of picks) {
    let step = talk.step();
    while (step.choices.length === 1 && step.choices[0].next && step.choices[0].text !== text) step = talk.pick(0);
    const i = step.choices.findIndex(c => c.text === text);
    assert.ok(i >= 0,'Seçenek yok: ' + text + ' / ' + step.choices.map(c => c.text).join(' | '));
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
  const f = {...facts(), promise:'Kitap oku', morale:'iyi', kept:1, broken:1, promises:2, name:'x', home:'x', trade:'x'};
  const topics = ['up','down','away','sick','rest','both','creatine','teeth','trial','streak','bad','good','done','night','kept','broken','small'];
  for (const {id} of Cast.people) {
    const w = Words[id];
    for (const key of ['word','like','first','on','did','didnt','to','hub','bye','ask','story','quiz','me','trait','gossip']) assert.ok(w[key],id + '.' + key);
    for (const topic of topics) assert.ok(w.on[topic]?.length,id + '.on.' + topic);
    for (const tag of ['honest','excuse','firm','lie','joke','grim','proud','humble','cut','kind','hard']) assert.ok(w.to[tag]?.length,id + '.to.' + tag);
    for (const nature of Object.keys(Talk.natures)) assert.ok(w.trait[nature],id + '.trait.' + nature);
    assert.equal(w.story.length,Talk.STORY.length);
    assert.equal(w.quiz.length,2);
    for (const more of [{},{trial:{}, spareless:true, slips:9, streak:0, best:0, gymWeek:0, study:0, skip:null, badDay:null, linesFull:true, vow:null, worst:null, falls:0, spentWeek:200},{slips:0, gymWeek:4, study:6, spentWeek:10}])
      for (const line of texts(w.ask[1]({...f,...more}))) assert.ok(Talk.fill(line,{...f,...more}));
  }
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
      day = plus(day,1);
      index = Math.max(0,Math.min(12,index + any([0,0,0,0,1,-1])));
      const known = bit(.9), creatine = any([true,true,true,false,null]), teeth = any([true,true,true,false,null]), lines = Number(creatine === false) + Number(teeth === false), trial = bit(.12);
      const clean = !lines && bit(.7), has = bit(.8);
      const f = facts({day, index, late:bit(.2), leave:any([null,null,null,null,null,'sick','rest']), gone:bit(.08) ? 4 : 0, trial:trial ? {} : null, clean7:2, need:5, spare:1, streak:Math.floor(rnd() * 40), gold:Math.floor(rnd() * 900),
        y:{known, clean, creatine, teeth, lines, gym:any([null,true,false]), study:any([null,true,false])}, vow:has ? 'Söz.' : undefined, boss:has ? 'Dev' : null, skip:has ? 'Oku' : null, badDay:has ? 'Salı' : null,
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
      assert.ok(a.heard.length <= 12 && a.promises.length <= 14);
      const saved = JSON.parse(JSON.stringify(a));
      assert.deepEqual(JSON.parse(JSON.stringify(Talk.clean(saved))),saved);
      if (bit(.2)) a = Talk.clean(saved);
    }
  }
  assert.ok(steps > 20000);
  for (const topic of ['first','up','down','kept','broken','away','sick','rest','both','creatine','teeth','trial','streak','gym','nogym','study','nostudy','rich','poor','boss','vow','done','night','good','bad','small']) assert.ok(topics.has(topic),'Hiç açılmayan konu: ' + topic);
});

test('Konuşmanın konusu yapılanlara göre seçilir', () => {
  const a = Talk.blank(), morel = Talk.person('morel');
  assert.equal(Talk.calls(morel,a,facts()),'first');
  talkOnce('morel',a,facts(),['O sayı artmayacak.']);
  const next = (more, day = '2026-12-29') => {
    const b = JSON.parse(JSON.stringify(a)), f = facts({day, ...more});
    Talk.dawn(b,f);
    return Talk.subject(morel,b,f);
  };
  const y = (creatine, teeth) => ({known:true, clean:false, creatine, teeth, lines:1});
  assert.equal(next({y:y(false,true)}),'creatine');
  assert.equal(next({y:y(true,false)}),'teeth');
  assert.equal(next({y:y(false,false)}),'both');
  assert.equal(next({index:7, y:y(false,true)}),'up');
  assert.equal(next({index:5, y:y(false,true)}),'down');
  assert.equal(next({gone:5}),'away');
  assert.equal(next({leave:'sick'}),'sick');
  assert.equal(next({trial:{}}),'trial');
  assert.equal(next({streak:30}),'streak');
  assert.equal(next({late:true}),'night');
  assert.equal(next({y:y(true,true)}),'bad');
  assert.equal(next({}),'good');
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
  assert.match(Talk.open('morel',a,facts()).step().lines[0].text,/Kreatin al.*demiştiniz/);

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
  talkOnce('morel',a,facts({day:'2026-12-29', y:miss}),['Bugün önce onu yapacağım.']);
  const done = JSON.parse(JSON.stringify(a)), not = JSON.parse(JSON.stringify(a));
  assert.equal(Talk.open('morel',done,facts({day:'2026-12-30'})).step().lines[0].text,Words.morel.did.split('|')[1]);
  assert.equal(Talk.open('morel',not,facts({day:'2026-12-30', y:miss})).step().lines[0].text,Words.morel.didnt.split('|')[1]);
});

test('Söylenen söz ordugâhta dolaşır ve kişilik cevaplardan çıkar', () => {
  const a = Talk.blank(), miss = {known:true, clean:false, creatine:false, teeth:true, lines:1};
  talkOnce('morel',a,facts(),['O sayı artmayacak.']);
  talkOnce('morel',a,facts({y:miss}),['Bir günden bir şey olmaz.']);
  const talk = talkOnce('dupin',a,facts({y:miss}),['Öncekine ne oldu?','Ordugâhta ne konuşuluyor?']);
  assert.match(talk.step().lines[0].text,/Morel anlattı.*Bir günden bir şey olmaz/);
  assert.equal(Talk.character(a).main,null,'Üç cevap kimseyi tanıtmaz');
  a.me = {slick:6, honest:2};
  assert.equal(Talk.character(a).main,'slick');
  a.met.dupin.n = 3;
  const view = talkOnce('dupin',a,facts({day:'2027-01-02', late:false}),[]);
  view.pick(0);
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
  assert.ok(seen.size > 20);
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
