'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const Field = require('./napoleon-field.js');
const E = require('./napoleon-europe.js');
const Save = require('./napoleon-save.js');

const deck=['gedik','akin','baraj','sungu'];
function start(g,id,guard=false,extra=false) {
  assert.ok(E.begin(g,id,E.leaders(g).find(n=>n!==g.tired),guard,extra,deck));
}
// Prescribe the three rounds' results to exercise strategic decisions independently of Field.
function settle(g,points) {
  const f=g.field;
  for (let i=0;i<3;i++) {
    Field.resolve(f);
    f.history[i].points=Math.min(4,points);
    points-=f.history[i].points;
    Field.advance(f);
  }
  assert.ok(E.finish(g));
  assert.ok(!E.finish(g));
  assert.ok(Save.validEurope(g));
}
test('Yollar iki yönlüdür, ilk hamlede yalnızca komşu şehirler açıktır',()=>{
  assert.deepEqual(Object.keys(E.cities),Save.known.cities);
  for (const [a,b] of E.roads) {
    assert.ok(E.neighbours(a).includes(b) && E.neighbours(b).includes(a));
    assert.ok(Field.maps[E.cities[a].map] && Field.maps[E.cities[b].map]);
  }
  const g=E.create('yol');
  assert.deepEqual(E.targets(g),['brussels','frankfurt','zurich','milan']);
  for (const id of ['paris','berlin','vienna']) assert.ok(!E.begin(g,id,'ney',false,true,deck));
  assert.ok(!E.begin(g,'milan','murat',false,true,deck));
  assert.ok(!E.begin(g,'milan','ney',true,false,deck));
  assert.equal(g.stock,2);
  start(g,'milan',false,true);
  assert.equal(Field.reserves(g.field),2);
  assert.ok(!E.finish(g));
  settle(g,7);
  assert.ok(E.leaders(g).includes('murat'));
  assert.ok(!E.begin(g,'venice',g.tired,false,false,deck));
  assert.ok(!E.begin(g,'venice','murat',true,true,deck));
  assert.equal(g.stock,2);
});
test('Düşman üssünü almak veya tahkimat kurmak karşı saldırıyı durdurur',()=>{
  const initial=E.create('savunma');
  start(initial,'frankfurt');
  settle(initial,9);
  const hit=E.threat(initial);
  assert.deepEqual(E.threat(JSON.parse(JSON.stringify(initial))),hit);
  for (const [guard,points,safe] of [[true,0,true],[false,6,false],[false,7,true]]) {
    const g=structuredClone(initial);
    start(g,hit.from,guard);
    settle(g,points);
    assert.equal(g.owned.includes(hit.to),safe);
    assert.equal(g.stock,4-2*Number(guard)+Number(hit.from==='brussels' && points>=7));
  }
});
test('Bağlantı kesilirse şehirler komutan ve ikmal vermez, yol açılınca geri döner',()=>{
  const g=E.create('ikmal');
  g.owned.push('milan','venice');
  g.owned.splice(1,1);
  assert.deepEqual([...E.connected(g)],['paris']);
  assert.ok(!E.leaders(g).includes('murat'));
  assert.ok(!E.targets(g).includes('vienna'));
  start(g,'lyon');
  assert.equal(Field.reserves(g.field),1);
  settle(g,9);
  assert.ok(E.targets(g).includes('vienna'));
  assert.ok(E.leaders(g).includes('murat'));
  start(g,'vienna');
  assert.equal(Field.reserves(g.field),2);
});
test('Şehirler kuşatmayı, ikmali, keşfi ve orduyu güçlendirir',()=>{
  const g=E.create('bonus');
  start(g,'brussels');
  settle(g,10);
  assert.equal(g.stock,5);
  start(g,'frankfurt');
  assert.deepEqual(g.field.base,{inf:6,cav:6,art:6});
  settle(g,12);
  g.owned.push('zurich','munich','hamburg');
  start(g,'prague');
  assert.deepEqual(g.field.base,{inf:7,cav:7,art:7});
  assert.equal(g.field.scouts,2);
});
test('Paris düşünce harekât biter ve ikinci kez puan verilmez',()=>{
  const g=E.create('başkent');
  for (let n=0;n<3;n++) {
    start(g,'frankfurt',n===1);
    settle(g,0);
  }
  assert.equal(E.threat(g).to,'paris');
  start(g,'frankfurt');
  settle(g,0);
  assert.equal(g.outcome,'capital');
  assert.equal(g.turn,4);
  assert.equal(E.threat(g),null);
  assert.ok(!E.begin(g,'lyon','ney',false,false,deck));
});
test('Her iki seviyede son hamle dâhil zafer mümkündür',()=>{
  for (const hard of [true,false]) for (const win of [true,false]) {
    const g=E.create('süre',hard);
    for (const id of ['frankfurt','prague','berlin']) {
      start(g,id,!!E.threat(g));
      settle(g,10);
    }
    assert.ok(E.leaders(g).includes('davout'));
    while (!g.outcome) {
      start(g,'vienna',!!E.threat(g));
      settle(g,win && g.turn===E.limit(g)?7:6);
    }
    assert.equal(g.outcome,win?'victory':'timeout');
    assert.equal(g.turn,hard?8:10);
  }
});
test('Yedekler muharebe ortasında birleşir, bozuk harita diğer kayıtları etkilemez',()=>{
  const g=E.create('kayıt',false,100);
  const save=(at,europe,meta={})=>Save.clean(structuredClone({meta,at,europe}));
  const old=save(30,null,{bestScore:85});
  start(g,'frankfurt');
  const early=save(20,g,{europeBest:1200});
  Field.scout(g.field);
  Field.command(g.field,'gedik',1);
  Field.resolve(g.field);
  Field.advance(g.field);
  const late=save(10,g,{europeHard:930});
  for (const merged of [Save.merge(early,late),Save.merge(late,early)]) {
    assert.deepEqual(merged.europe,g);
    assert.equal(merged.meta.europeBest,1200);
    assert.equal(merged.meta.europeHard,930);
    assert.deepEqual(Save.merge(merged,old).europe,g);
  }
  const restart=E.create('yeni',true,101);
  assert.deepEqual(Save.merge(late,save(1,restart)).europe,restart);
  g.owned.push('yok');
  const invalid=save(1,g,{bestScore:20});
  assert.equal(invalid.europe,null);
  assert.equal(invalid.meta.bestScore,20);
});
test('Rütbe yetkisi harekâta girer ve kayıtta geçerli kalır',()=>{
  const all={...E.create('yetki'),stock:9,turn:9,owned:['paris','lyon','brussels','frankfurt','hamburg','berlin','munich','venice'],log:Array(8).fill('Zafer.')};
  all.owned.push('milan');
  for (const [rights,scouts,extra] of [[['devriye','ihtiyat'],3,4],[[],2,3],[['casus'],2,3]]) {
    const g=structuredClone(all);
    assert.ok(E.begin(g,'vienna','ney',false,true,[...deck,'ihtiyat'],rights));
    assert.deepEqual([g.field.scouts,g.field.extra],[scouts,extra]);
    assert.deepEqual(g.field.rights,rights.length?rights:undefined);
    assert.ok(Save.validEurope(g));
    g.field.rights=['yok'];
    assert.ok(!Save.validEurope(g));
    for (const bad of [['topcu','topcu'],['topcu','sancak','akinci'],'topcu',null]) assert.ok(!Save.validEurope({...g,field:{...g.field,rights:bad}}));
  }
});
