'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const field = require('./napoleon-field.js');

const orders = ['012','021','102','120','201','210'].map(order=>[...order].map(n=>field.types[n]));

// At each round try all six formations, with and without spending the reserve.
// Keep a losing path too, to catch accidental automatic wins.
function explore(state, outcomes) {
  for (const order of orders) {
    for (const reserve of state.spent ? [null] : [null,0,1,2]) {
      const next={...state,order,reserve,history:state.history.slice()};
      const lines=field.preview(next);
      const points=field.gain(lines);
      field.resolve(next);
      assert.equal(field.score(next),field.score(state)+points);
      if (next.round === 2) outcomes.add(field.score(next));
      else {
        field.advance(next);
        explore(next,outcomes);
      }
    }
  }
}

for (const map in field.maps) {
  for (const veteran of [false,true]) {
    test(map+' · '+(veteran?'Mareşal':'Subay'),()=>{
      const outcomes=new Set();
      explore(field.begin(map,veteran),outcomes);
      assert.ok(Math.min(...outcomes)<7);
      assert.ok(Math.max(...outcomes)<=12);
      assert.equal(field.medal(Math.max(...outcomes),veteran),'Altın');
    });
  }
}

test('Emir, yedek ve yorgunluk kayıt sonrası korunur',()=>{
  const f=field.begin('toulon');
  field.advance(f);
  assert.equal(f.round,0);
  f.reserve=2;
  const lines=field.preview(f);
  field.resolve(f);
  const saved=JSON.parse(JSON.stringify(f));
  field.resolve(saved);
  assert.deepEqual(saved,f);
  assert.deepEqual(field.preview(saved),lines);
  field.advance(saved);
  assert.equal(saved.spent,true);
  assert.equal(saved.reserve,null);
  assert.ok(field.preview(saved).every(line=>line.fatigue===1 && !line.reserve));
});

test('Seferde birliğin sayısı ve ordu morali gücü değiştirir',()=>{
  const run={units:{inf:7,cav:0,art:3},pillars:{army:25}};
  assert.deepEqual(field.begin('italya',false,run).base,{inf:6,cav:4,art:6});
  run.pillars.army=24;
  assert.deepEqual(field.begin('italya',false,run).base,{inf:5,cav:3,art:5});
});

const dates = Array.from({ length:366 },(_,i) => new Date(Date.UTC(2027,0,1 + i)).toISOString().slice(0,10));

test('Diziliş tohuma bağlıdır ve düşmanın toplam gücünü korur',()=>{
  for (const id in field.maps) {
    assert.deepEqual(field.deploy(id,'a',4),field.deploy(id,'a',4));
    assert.notDeepEqual(field.deploy(id,'a'),field.deploy(id,'b'));
    const power = waves => waves.map(w=>w.enemy.reduce((n,u)=>n+u.power,0));
    const plan = field.deploy(id,'x',2);
    assert.deepEqual(power(plan.waves),power(field.maps[id].waves).map(n=>n+2));
    assert.deepEqual(plan.waves.map(w=>w.objective).sort(),[0,1,2]);
    plan.fog.forEach((f,i)=>assert.notEqual(f.decoy,plan.waves[i].enemy[f.front].type));
  }
});

test('Sis gerçek birliği sızdırmaz, keşif bir kez kaldırır',()=>{
  const plan = field.deploy('italya','sis');
  const f = field.begin('italya',false,null,plan), at = plan.fog[0].front;
  // Swapping truth and decoy must look the same to the player.
  const mirror = structuredClone(f);
  mirror.waves[0].enemy[at].type = plan.fog[0].decoy;
  mirror.fog[0].decoy = plan.waves[0].enemy[at].type;
  const seen = view => ({ ...view, lines:view.lines.map(({ power, ...line }) => line.enemy ? { ...line, power } : line) });
  assert.deepEqual(seen(field.outlook(f)),seen(field.outlook(mirror)));
  const view = field.outlook(f), truth = field.gain(field.preview(f));
  assert.equal(view.lines[at].enemy,null);
  assert.ok(view.low <= truth && truth <= view.high);
  field.scout(f);
  assert.equal(field.outlook(f).lines[at].enemy,plan.waves[0].enemy[at].type);
  assert.equal(field.outlook(f).low,truth);
  field.resolve(f);
  field.advance(f);
  field.scout(f);
  assert.ok(field.fogOf(f));
});

test('Her subay kendi kuralını değiştirir',()=>{
  const plan = field.deploy('leipzig','kurmay');
  const lead = officer => field.begin('leipzig',false,null,{ ...plan, officer });
  const total = f => field.preview(f).reduce((n,l)=>n+l.power,0);
  const plain = total(lead(null));
  assert.equal(total(lead('lannes')),plain+3);
  for (const id of ['marmont','murat','massena']) assert.equal(total(lead(id)),plain+1);
  assert.equal(field.fogOf(lead('murat')),null);
  assert.equal(field.reserves(lead('berthier')),2);
  const ney = lead('ney');
  ney.reserve = 0;
  assert.equal(total(ney),plain+5);
  const soult = lead('soult');
  soult.order = field.maps.leipzig.lines.map(l=>l.fav);
  const usual = { ...lead(null), order:soult.order };
  assert.equal(total(soult),total(usual)+3);
  const davout = lead('davout');
  field.resolve(davout);
  field.advance(davout);
  assert.ok(field.preview(davout).every(l=>!l.fatigue));
});

test('Berthier’nin iki yedeği iki turda biter',()=>{
  const f = field.begin('misir',false,null,{ ...field.deploy('misir','y'), officer:'berthier' });
  for (const left of [1,0]) {
    f.reserve = 1;
    field.resolve(f);
    assert.equal(field.reserves(f),left);
    field.advance(f);
  }
});

test('Yılın her günü aynı ve kazanılabilir bir muharebe gelir',()=>{
  const seen = new Set();
  for (const date of dates) {
    const day = field.daily(date);
    assert.ok(day.best >= 8 && day.best <= 12);
    seen.add(day.id + day.officer);
  }
  assert.deepEqual(field.daily(dates[7]),field.daily(dates[7]));
  assert.ok(seen.size > 45);
});
