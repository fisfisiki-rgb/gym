'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Save = require('./napoleon-save.js');
const Field = require('./napoleon-field.js');

const source = name => fs.readFileSync(path.join(__dirname,name),'utf8');
const run = (extra = {}) => ({ revision:3, hard:false, seed:'a', staff:[], tired:null, lead:null, chapterIdx:2, stepIdx:0, phase:'step', rankIdx:6, year:1796,
  wins:1, score:900, pillars:{ army:50, treasury:40, people:60, prestige:70 }, units:{ inf:6, cav:2, art:3 }, deltas:{}, campMoves:2, pendingResult:null, endingId:null,
  log:[{ year:1785, text:'Başlangıç' }], ...extra });
const save = (at, meta = {}, game = null, extra = {}) => Save.clean({ at, meta, run:game, ...extra });

test('Bilinen adlar oyunun kaynaklarıyla aynıdır',() => {
  assert.deepEqual(Save.known.maps,Object.keys(Field.maps));
  assert.deepEqual(Save.known.officers.toSorted(),Object.keys(Field.officers).toSorted());
  assert.deepEqual(Save.known.types,Field.types);
  const sim = source('napoleon-sim.js');
  for (const id of Save.known.endings) assert.match(sim,new RegExp(`['"]?${id}['"]?\\s*:`));
  // A record that the game writes but the backup does not know would vanish on a merge.
  const known = Object.keys(save(1).meta);
  for (const file of ['napoleon-sim.js','napoleon-daily.js','napoleon-table.js','napoleon-events.js'])
    for (const [,name] of source(file).matchAll(/\bmeta\.([a-zA-Z]+)/g)) assert.ok(known.includes(name),file + ' · ' + name);
});

test('Rekorların iyisi kalır, süren sefer son oynanandan gelir',() => {
  const phone = save(200,{ bestScore:900, endings:['elba'], officersWon:['ney'], unlockedRanks:[0,1], drills:{ 'toulon-normal':8 }, sound:false },run({ year:1796 }));
  const desk = save(100,{ bestScore:4000, endings:['supreme'], officersWon:['murat'], unlockedRanks:[0,6], drills:{ 'toulon-normal':12, 'italya-hard':7 } },run({ chapterIdx:8, year:1813 }));
  const both = Save.merge(phone,desk);
  assert.equal(both.run.year,1796);
  assert.equal(both.meta.bestScore,4000);
  assert.deepEqual(both.meta.endings,['elba','supreme']);
  assert.deepEqual(both.meta.officersWon,['murat','ney']);
  assert.deepEqual(both.meta.unlockedRanks,[0,1,6]);
  assert.deepEqual(both.meta.drills,{ 'toulon-normal':12, 'italya-hard':7 });
  assert.equal(both.meta.sound,false);
  assert.equal(both.at,200);
});

test('Birleştirme sırası sonucu değiştirmez ve tekrar edince durur',() => {
  const saves = [save(0,{ bestScore:10 },run()),save(0,{ runs:3 },run({ chapterIdx:5 })),save(0,{ runs:3 }),
    save(50,{ days:{ '2026-12-20':{ score:8, best:9 } } }),save(50,{ days:{ '2026-12-20':{ score:5, best:9 }, '2026-12-21':{ score:9, best:9 } } },run({ year:1800 }))];
  for (const a of saves) for (const b of saves) {
    const ab = Save.merge(a,b);
    assert.ok(Save.same(ab,Save.merge(b,a)));
    assert.ok(Save.same(Save.merge(ab,b),ab));
    assert.ok(Save.same(Save.merge(ab,a),ab));
  }
  assert.equal(Save.merge(saves[0],saves[1]).run.chapterIdx,5);
  assert.equal(Save.merge(null,saves[0]),saves[0]);
  assert.equal(Save.merge(saves[0],null),saves[0]);
});

test('İki cihazda kazanılan günler tek nöbet serisi olur, günlük hak bir kez kullanılır',() => {
  const field = Field.begin('toulon',false,null,{ officer:'ney', ...Field.deploy('toulon','x') });
  const day = score => ({ score, best:9 });
  const phone = save(300,{ bestWatch:1, days:{ '2026-12-30':day(8), '2027-01-01':day(9) } },null,{ daily:{ date:'2027-01-02', field } });
  const desk = save(200,{ bestWatch:1, days:{ '2026-12-31':day(7), '2027-01-02':day(3) } });
  assert.deepEqual(phone.daily.field,field);
  const both = Save.merge(phone,desk);
  assert.equal(both.meta.bestWatch,3);
  assert.equal(both.meta.perfectDays,1);
  assert.equal(both.daily,null);
  const many = Object.fromEntries(Array.from({ length:200 },(_,i) => [new Date(Date.UTC(2026,0,1 + i)).toISOString().slice(0,10),day(2)]));
  assert.equal(Object.keys(Save.merge(save(1,{ days:many }),desk).meta.days).length,120);
});

test('Bozuk sefer atılır, rekorlar kurtulur',() => {
  for (const bad of [{ phase:'x' },{ chapterIdx:10 },{ pillars:{} },{ units:{ inf:-1, cav:0, art:0 } },{ log:'x' },{ phase:'field' },{ phase:'result' },{ phase:'ending', endingId:'x' },{ staff:['x'] },
    { phase:'field', field:{ ...Field.begin('toulon'), order:['inf','inf','art'] } }]) {
    const kept = save(5,{ bestScore:77, endings:['elba','x'], drills:{ 'toulon-hard':99, '__proto__-hard':3 }, days:{ x:1 } },run(bad));
    assert.equal(kept.run,null);
    assert.equal(kept.meta.bestScore,77);
    assert.deepEqual(kept.meta.endings,['elba']);
    assert.deepEqual([kept.meta.drills,kept.meta.days],[{},{}]);
  }
  for (const junk of [null,undefined,3,'x',[],{},{ meta:[] }]) assert.equal(Save.clean(junk),null);
  assert.ok(save(5,{},run({ phase:'field', field:Field.begin('toulon') })).run);
});
