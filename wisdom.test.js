'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const P = require('./wisdom-plan.js'), W = require('./wisdom-words.js'), Merge = require('./merge.js');
const D = '2027-01-02', read = f => fs.readFileSync(path.join(__dirname,f),'utf8');
const started = (ids = ['ucuz'], day = D) => {const d = P.fresh(); ids.forEach(id => P.learn(d,id,day)); return d;};

test('every lesson is complete and can be asked in each form',() => {
  assert.equal(W.all.length,40);
  assert.equal(W.byId.size,40);
  assert.equal(W.all[0].id,'ucuz');
  for (const x of W.all) {
    assert.ok(W.groups[x.g] && x.t && x.w && x.c && x.a && x.l,x.id);
    assert.ok(P.plain(x).length <= 62,x.id);
    const keys = P.keys(x);
    assert.ok(keys.length >= 2 && keys.length <= 3 && keys.every(Boolean) && new Set(keys).size === keys.length,x.id);
    assert.equal(x.q.length,3,x.id);
    for (const q of x.q) assert.ok(q.s && q.y && q.o.length === 3 && new Set(q.o).size === 3 && q.o.every(Boolean),x.id + ': ' + q.s);
    const {right, all} = P.tiles(x,D);
    assert.ok(right.every(w => all.includes(w)) && new Set(all).size === all.length && all.length >= 5,x.id);
    assert.ok(!/[—–]|\.\.\./.test(JSON.stringify(x)),x.id);
  }
});
test('the right answer is not given away by its length or its place',() => {
  const events = W.all.flatMap(x => x.q.map(q => [x,q])), longest = events.filter(([, q]) => q.o[0].length > Math.max(q.o[1].length,q.o[2].length)).length;
  assert.ok(longest < events.length * .55,`${longest}/${events.length}`);
  const at = [0,0,0];
  for (const [, q] of events) at[P.shuffled(q.o,D + q.s).indexOf(q.o[0])]++;
  assert.ok(Math.min(...at) > events.length * .2,String(at));
});
test('the sentence comes back after 1, 3, 7, 21 and 60 days, then twice a year',() => {
  const d = started(), gaps = [], forms = [];
  let day = D;
  for (let i = 0; i < 8; i++) {
    const c = d.cards.ucuz;
    gaps.push((Date.parse(c.d) - Date.parse(day)) / 864e5);
    day = c.d;
    assert.deepEqual(P.due(d,day).map(x => x.id),['ucuz']);
    forms.push(P.form(d,W.byId.get('ucuz')));
    P.grade(d,'ucuz',2,day);
  }
  assert.deepEqual(gaps,[1,3,7,21,60,180,180,180]);
  assert.deepEqual(forms.slice(0,5),['gap','say','case','say','case']);
  assert.ok(forms.slice(5).includes('case') && forms.slice(5).includes('say'));
  assert.equal(d.cards.ucuz.s,P.DONE);
});
test('forgotten comes back tomorrow and two steps lower, with difficulty at half the gap',() => {
  assert.deepEqual(P.after({s:4},0),{s:2,gap:1});
  assert.deepEqual(P.after({s:0},0),{s:0,gap:1});
  assert.deepEqual(P.after({s:3},1),{s:3,gap:11});
  assert.deepEqual(P.after({s:5},1),{s:5,gap:90});
});
test('both events of a lesson are asked, and the exception is not always the last',() => {
  let early = 0;
  for (const x of W.all) {
    const d = started([x.id]), asked = [2,4].map(s => {d.cards[x.id].s = s; return x.q.indexOf(P.event(d,x));});
    assert.deepEqual([...asked].sort(),[1,2],x.id);
    early += asked[0] === 2;
  }
  assert.ok(early > 10 && early < 30,String(early));
});
test('a year with a lesson a day stays short',() => {
  const d = P.fresh();
  let day = D, most = 0;
  for (let i = 0; i < 365; i++, day = P.plus(day,1)) {
    const due = P.due(d,day);
    most = Math.max(most,due.length);
    due.forEach((x, n) => P.grade(d,x.id,(i * 7 + n) % 9 ? 2 : 0,day));
    const x = P.nextNew(d);
    if (x) P.learn(d,x.id,day);
  }
  assert.ok(most <= 7,String(most));
  assert.equal(P.nextNew(d),null);
  assert.ok(P.active(d).filter(([, c]) => c.s >= 4).length > 30);
});
test('a long break comes back in small portions',() => {
  const d = started(W.all.map(x => x.id));
  assert.equal(P.due(d,'2027-06-01').length,12);
  assert.equal(P.waiting(d,'2027-06-01').length,40);
});
test('who fell for it again starts from the beginning',() => {
  const d = started();
  Object.assign(d.cards.ucuz,{s:4,d:'2027-03-01',n:4});
  P.lived(d,{id:'a',l:'ucuz',d:'2027-02-01',k:1,t:'Kapora atmadım.'});
  assert.equal(d.cards.ucuz.s,4);
  P.lived(d,{id:'b',l:'ucuz',d:'2027-02-02',k:0});
  assert.deepEqual([d.cards.ucuz.s,d.cards.ucuz.d],[0,'2027-02-03']);
  assert.equal(P.lives(d,'ucuz').length,2);
});
test('an own lesson finds its words and is asked without events',() => {
  assert.equal(P.mark('Eğer bir şey ucuzsa kanma, bir şeyi kesin vardır'),'Eğer bir şey *ucuzsa* *kanma*, bir şeyi kesin *vardır*');
  assert.equal(P.mark('Sus'),'*Sus*');
  const d = P.fresh();
  d.own.push(P.ownEntry({id:'own-1',t:'  Borçla *tatile*   çıkma ',c:'Kredi bakıyorsam',a:'',l:''}));
  assert.deepEqual(d.own[0],{id:'own-1',t:'Borçla tatile çıkma',c:'Kredi bakıyorsam'});
  const x = P.nextNew(d);
  assert.equal(x.id,'own-1');
  P.learn(d,x.id,D);
  for (const s of [0,1,2,3,4,5]) {d.cards[x.id].s = s; assert.equal(P.form(d,x),s ? 'say' : 'gap');}
  delete d.own[0].c;
  assert.equal(P.form(d,P.item(d,'own-1')),'gap');
  d.mine['own-1'] = 'Geçen yaz.';
  assert.equal(P.form(d,P.item(d,'own-1')),'say');
  P.forget(d,'own-1');
  assert.deepEqual([d.own,d.cards,d.mine],[[],{},{}]);
  assert.equal(P.ownEntry({id:'own-2',t:' ** '}),null);
  assert.equal(P.ownEntry({id:'own-2',t:'…!'}),null);
});
test('big words are noticed',() => {
  assert.equal(P.absolute('Bir şeyi kesin vardır'),'kesin');
  assert.equal(P.absolute('Asla borç verme'),'asla');
  assert.equal(P.absolute('Hepsi bir yana'),'');
  assert.equal(P.absolute('Borçla tatile çıkma'),'');
});
test('skipped lessons are neither asked nor offered, and the chosen one comes first',() => {
  const d = P.fresh();
  P.skip(d,'ucuz',D);
  assert.notEqual(P.nextNew(d).id,'ucuz');
  assert.equal(P.due(d,'2027-02-01').length,0);
  d.next = 'uyku';
  assert.equal(P.nextNew(d).id,'uyku');
  P.learn(d,'uyku',D);
  assert.equal(d.next,undefined);
});
test('the day pays once',() => {
  const d = P.fresh();
  assert.equal(P.finish(d,D),null);
  P.learn(d,'ucuz',D);
  assert.deepEqual(P.finish(d,D),P.REWARD);
  assert.equal(P.finish(d,D),null);
  assert.deepEqual(P.earned(d),{xp:5,gold:5});
  assert.deepEqual(P.earned(undefined),{xp:0,gold:0});
  assert.equal(P.ofDay(d,D).id,'ucuz');
  assert.equal(P.ofDay(d,'2027-01-09').id,'ucuz');
  assert.equal(P.ofDay(P.fresh(),D),null);
});
test('a backup survives as it is, and nonsense does not get in',() => {
  const d = started(['ucuz','uyku']);
  P.grade(d,'ucuz',0,P.plus(D,1));
  P.finish(d,D);
  d.own.push({id:'own-a',t:'Borçla tatile çıkma'});
  d.mine.ucuz = 'Kulaklık aldım.';
  P.lived(d,{id:'x1',l:'ucuz',d:D,k:1,t:'Göndermedim.'});
  d.next = 'own-a';
  assert.deepEqual(P.clean(JSON.parse(JSON.stringify(d))),d);
  for (const bad of [null,3,[],{},{cards:[]},{cards:{yok:{s:1,d:D,a:D}}},{cards:{ucuz:{s:1,d:'2027-02-31',a:D}}},{own:[{id:'x',t:'a'}]}]) assert.equal(P.clean(bad),null,JSON.stringify(bad));
  const c = P.clean({cards:{ucuz:{s:99,d:D,a:D,n:-3,f:'x'}},days:{[D]:{n:1,x:9999,c:9999},bad:{n:1}},mine:{ucuz:'a'.repeat(999),yok:'b'},log:[{id:'1',l:'yok',d:D},{id:'2',l:'ucuz',d:D,k:5},{id:'2',l:'ucuz',d:D}]});
  assert.deepEqual(c.cards.ucuz,{s:P.DONE,d:D,a:D,n:0,f:0});
  assert.deepEqual(c.days,{[D]:{n:1,r:0,g:0,x:5,c:5}});
  assert.equal(c.mine.ucuz.length,300);
  assert.deepEqual(c.log,[{id:'2',l:'ucuz',d:D,k:1}]);
  assert.deepEqual(Object.keys(c.mine),['ucuz']);
  assert.ok(P.clean(JSON.parse('{"cards":{"__proto__":{"s":1}},"own":[{"id":"own-1","t":"Sus artık"}]}')));
});
test('two devices keep both lessons, and the later answer wins',() => {
  const base = {days:{},focus:{},tasks:[],purchases:[],freezes:0,wisdom:started()}, a = structuredClone(base), b = structuredClone(base);
  P.grade(a.wisdom,'ucuz',2,P.plus(D,1));
  P.learn(b.wisdom,'uyku',D);
  P.lived(a.wisdom,{id:'1',l:'ucuz',d:D,k:1});
  P.lived(b.wisdom,{id:'2',l:'uyku',d:D,k:1});
  const m = Merge.records(base,a,b,3).data.wisdom;
  assert.equal(m.cards.ucuz.s,1);
  assert.ok(m.cards.uyku);
  assert.deepEqual(m.log.map(x => x.id).sort(),['1','2']);
});
test('the page, the totals and the cloud know the section',() => {
  const html = read('quest.html'), js = read('wisdom.js');
  for (const id of new Set([...js.matchAll(/\$\('(wisdom\w*)'\)/g)].map(m => m[1]))) assert.ok(html.includes(`id="${id}"`),id);
  assert.match(read('character.js'),/'wisdom'\)\.hidden=tab!=='#fikir'/);
  for (const f of ['quest.js','character.js','analytics.js','cloud.js']) assert.match(read(f),/wisdom/i,f);
});
