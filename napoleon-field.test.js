'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const field = require('./napoleon-field.js');
const Rights = require('./napoleon-rights.js');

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

const armed = (id, hand, seed = 'kart') => field.begin(id,false,null,{ ...field.deploy(id,seed,3), officer:null, deck:hand });
const powers = f => field.preview(f).map(l => l.power);

test('Bir turda tek emir oynanır, emir verilene kadar geri alınır ve kart bir kez kullanılır',() => {
  const f = armed('italya',['baraj','sungu','ihtiyat','gedik','akin']), plain = powers(f);
  assert.equal(f.hand.length,field.HAND);
  field.command(f,'baraj');
  assert.deepEqual(powers(f),plain.map((n,i) => n + (f.order[i] === 'art' ? 2 : 0)));
  field.command(f,'sungu');
  assert.deepEqual(powers(f),plain.map((n,i) => n + (f.order[i] === 'inf' ? 2 : 0)));
  field.command(f,null);
  assert.deepEqual(powers(f),plain);
  field.command(f,'akin');
  assert.equal(f.card,null,'elde olmayan kart oynanmaz');
  field.command(f,'gedik');
  assert.equal(f.card,null,'hedefsiz oynanmaz');
  const foe = field.preview(f)[2].opposing;
  field.command(f,'gedik',2);
  assert.equal(field.preview(f)[2].opposing,foe - 3);
  field.resolve(f);
  field.advance(f);
  assert.deepEqual(f.hand,['baraj','sungu','ihtiyat']);
  field.command(f,'ihtiyat');
  assert.equal(field.reserves(f),2);
  field.command(f,null);
  field.command(f,'baraj');
  assert.equal(f.card.id,'ihtiyat','hemen etki eden kart geri alınmaz');
  field.resolve(f);
  assert.deepEqual(f.hand,['baraj','sungu']);
});

test('Tura bağlı kartlar yalnız zamanında oynanır ve etkisini gösterir',() => {
  const start = hand => { const f = armed('misir',hand); f.waves.forEach(w => w.enemy.forEach(u => { u.power = 50; })); return f; };
  const next = f => { field.resolve(f); field.advance(f); return f; };
  const swap = f => { f.order = [f.order[1],f.order[2],f.order[0]]; return f; };
  for (const id of ['siper','karsi','takip']) assert.ok(field.blocked(start([id]),id));
  assert.ok(field.blocked(start(['muhafiz']),'muhafiz'));
  const march = start(['yuruyus','karsi','muhafiz','casus']);
  field.command(march,'yuruyus');
  next(march);
  const f = swap(march), rested = swap(next(start([])));
  assert.deepEqual(powers(f),powers(rested).map(n => n + 3));
  field.command(f,'karsi');
  assert.deepEqual(powers(f),powers(rested).map(n => n + 7),'kaybedilen üç cephede +4');
  next(f);
  assert.equal(field.blocked(f,'muhafiz'),'');
  field.command(f,'casus');
  assert.equal(field.fogOf(f),null);
});

test('Yıldızı taşıyan ve cephe bırakan kartlar puanı değiştirir',() => {
  const f = armed('rusya',['hedef','sahte']);
  const at = (field.waveOf(f).objective + 1) % 3;
  field.command(f,'hedef',at);
  assert.deepEqual(field.preview(f).map(l => l.points),[0,1,2].map(i => i === at ? 2 : 1));
  field.command(f,'sahte',at);
  for (const u of field.waveOf(f).enemy) u.power = 0;
  assert.deepEqual(field.preview(f).map(l => l.won),[0,1,2].map(i => i !== at));
  assert.equal(field.starOf(f),field.waveOf(f).objective);
});

test('Sis altındaki tahmin kart oynanınca da gerçeği içerir ve sızdırmaz',() => {
  for (const id of Object.keys(field.cards)) for (const seed of ['a','b','c']) {
    const f = armed('leipzig',[id],seed);
    if (field.blocked(f,id) || id === 'casus') continue;
    field.command(f,id,field.cards[id].aim ? 0 : null);
    const at = f.fog[0].front, mirror = structuredClone(f);
    [mirror.waves[0].enemy[at].type,mirror.fog[0].decoy] = [f.fog[0].decoy,f.waves[0].enemy[at].type];
    const view = field.outlook(f), truth = field.gain(field.preview(f));
    assert.ok(view.low <= truth && truth <= view.high);
    assert.deepEqual([view.low,view.high],[field.outlook(mirror).low,field.outlook(mirror).high],id);
  }
});

test('Kartlar disiplinli gün sayısıyla sırayla açılır, talimde kart yoktur',() => {
  const ids = Object.keys(field.cards);
  assert.deepEqual(field.open(999),ids);
  assert.equal(field.open(0).length,8);
  for (let days = 0; days < 80; days++) assert.deepEqual(field.open(days),ids.slice(0,field.open(days).length));
  assert.equal(field.begin('toulon').hand,undefined);
  assert.equal(field.daily(dates[0]).plan.deck.length,3);
});

test('Her rütbe yetkisi savaş masasında kendi kuralını değiştirir',() => {
  const plan = field.deploy('austerlitz','yetki');
  const deck = ['baraj','sungu','akin','gedik','sahte'];
  const lead = (rights, officer = null) => field.begin('austerlitz',false,null,{ ...plan, officer, deck, rights });
  const next = f => { field.resolve(f); field.advance(f); return f; };
  const total = f => field.preview(f).reduce((n,l) => n + l.power,0);
  // How many points each right adds in the three rounds when every unit stays where it is.
  const gains = id => {
    const f = lead([id]), plain = lead([]);
    return [0,1,2].map(round => {
      if (round) { next(f); next(plain); }
      const sum = (state, pick) => field.preview(state).reduce((n,l) => n + pick(l),0), aid = l => l.aid.reduce((n,a) => n + a.power,0);
      assert.equal(total(f) - total(plain),sum(f,aid) + sum(plain,l => l.fatigue) - sum(f,l => l.fatigue));
      return total(f) - total(plain);
    });
  };
  assert.deepEqual(gains('hucum'),[3,0,0]);
  assert.deepEqual(gains('muhafiz'),[0,0,6]);
  assert.deepEqual(gains('taze'),[0,3,3]);
  for (const id of ['topcu','akinci','sancak','agirlik']) assert.deepEqual(gains(id),[1,1,1],id);
  for (const id of ['devriye','canta','ihtiyat','casus']) assert.deepEqual(gains(id),[0,0,0],id);
  for (const [id,type] of [['topcu','art'],['akinci','cav'],['sancak','inf']]) assert.equal(field.preview(lead([id])).find(l => l.aid.length).type,type);
  assert.equal(field.preview(lead(['agirlik'])).findIndex(l => l.aid.length),field.starOf(lead([])));
  assert.equal(lead(['devriye']).scouts,2);
  assert.equal(field.reserves(lead(['ihtiyat'])),2);
  assert.equal(field.reserves(lead(['ihtiyat'],'berthier')),3);
  assert.deepEqual([lead([]).hand.length,lead(['canta']).hand.length],[4,5]);
  const spy = lead(['casus']);
  assert.deepEqual([0,1,2].map(round => field.fogOf(spy,round)),[null,null,null]);
  const enemy = f => field.preview(f).map(l => l.opposing), star = field.starOf(spy);
  assert.deepEqual(enemy(spy),enemy(lead([])).map((n,i) => n - Number(i === star)));
  // Two rights add up, and a card that moves the star takes the point along.
  assert.equal(total(lead(['hucum','topcu'])),total(lead([])) + 4);
  const moved = field.begin('austerlitz',false,null,{ ...plan, deck:['hedef'], rights:['agirlik'] }), at = (field.starOf(moved) + 1) % 3;
  field.command(moved,'hedef',at);
  assert.equal(field.preview(moved)[at].aid.length,1);
});

test('Yetki listesindeki her ad oyunda bir işe yarar, günlük muharebe ve talim yetki taşımaz',() => {
  const plan = field.deploy('misir','liste');
  const play = rights => {
    const f = field.begin('misir',false,null,{ ...plan, deck:['baraj','sungu','akin','gedik','sahte'], rights }), seen = [f.scouts,f.extra,f.hand.length];
    for (let round = 0; round < 3; round++) {
      seen.push(field.fogOf(f) === null,...field.preview(f).flatMap(l => [l.power,l.opposing]));
      field.resolve(f);
      field.advance(f);
    }
    return seen.join();
  };
  for (const id of Rights.known) assert.notEqual(play([id]),play([]),id);
  assert.equal(field.begin('toulon').rights,undefined);
  const { id, officer, plan:orders } = field.daily(dates[3]);
  assert.equal(field.begin(id,false,null,{ ...orders, officer }).rights,undefined);
  // Some officers already bend the same rule.
  assert.deepEqual(Rights.known.filter(right => field.idle(right,'murat')),['devriye']);
  assert.deepEqual(Rights.known.filter(right => field.idle(right,'davout')),['taze']);
  assert.deepEqual(Rights.known.filter(right => field.idle(right,null)),[]);
});

test('Kurmay çantası küçük desteye açık kartlardan birini katar',() => {
  const small = ['sungu','akin','gedik'], big = field.open(12), open = field.open(0);
  assert.deepEqual(field.deal(small,'t'),field.shuffled(small,field.random('t')));
  const lent = field.deal(small,'t',['canta'],open);
  assert.deepEqual(lent.slice(0,3),field.deal(small,'t'));
  assert.equal(lent.length,4);
  assert.ok(open.includes(lent[3]) && !small.includes(lent[3]));
  assert.deepEqual(field.deal(small,'t',['canta'],open),lent);
  assert.deepEqual(field.deal(big,'t',['canta'],open),field.deal(big,'t'));
  assert.equal(field.deal(small,'t',['canta'],small).length,3);
});
