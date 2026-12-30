'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const W = require('./english-words.js');
const A = require('./english-art.js');
const P = require('./english-plan.js');

const read = file => fs.readFileSync(path.join(__dirname,file),'utf8');
const START = '2026-12-30';
// A learner who is right at a given rate. Returns what each day asked for.
function live(days, perDay, rate, seed = 7) {
  const s = P.fresh(), log = [], random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < days; i++) {
    const day = P.plus(START,i), fresh = [];
    for (let k = 0; k < perDay; k++) {
      const x = P.nextNew(s);
      if (x) {P.learn(s,x.id,day); fresh.push(x.id);}
    }
    const due = P.due(s,day);
    for (const x of due) P.grade(s,x.id,random() < rate ? 2 : random() < .5 ? 1 : 0,day);
    P.finish(s,day);
    log.push({day, fresh, due:due.map(x => x.id), left:P.waiting(s,day).length});
  }
  return {s, log};
}

test('Her kalıp eksiksizdir ve hiçbiri ötekinin tekrarı değildir', () => {
  assert.ok(W.all.length >= 230);
  for (const field of ['id','tr','plain','pic']) assert.equal(new Set(W.all.map(x => x[field])).size,W.all.length,field + ' tekrar ediyor');
  for (const x of W.all) {
    assert.match(x.id,/^[a-z0-9-]{3,50}$/);
    assert.ok(W.groups[x.group] && W.tones[x.tone],x.id);
    assert.match(x.en,/^[^*]*\*[^*]+\*[^*]*$/,x.id + ': vurgu bir tane olmalı');
    for (const part of ['tr','sit','cue','no','why']) assert.ok(x[part].length > 1,x.id + ' ' + part);
    assert.ok(x.plain.length <= 50 && x.sit.length <= 115 && x.why.length <= 135 && x.cue.length <= 60,x.id + ' çok uzun');
    assert.ok(x.alt.length && x.alt.every(a => a.length === 2 && a[0] && a[1]),x.id);
    // Straight quotes would end a string or look foreign in the bubbles.
    assert.doesNotMatch(JSON.stringify([x.en,x.cue,x.sit,x.why,x.alt]),/(?<!\\)'|–|—/,x.id);
  }
});

test('Arka arkaya gelen iki kalıp aynı konudan değildir', () => {
  W.all.forEach((x, i) => i && assert.notEqual(x.group,W.all[i - 1].group,x.id));
  assert.deepEqual(W.all.slice(0,3).map(x => x.tr),['Başın sağ olsun','Yav he he','Öyle saçma şey mi olur?']);
});

test('Her kalıbın çizilebilen, düzgün kapanan bir resmi vardır', () => {
  for (const x of W.all) {
    assert.deepEqual(A.problems(x.pic),[],x.id);
    const svg = A.draw(x.pic,x.sit), open = [];
    assert.doesNotMatch(svg,/NaN|undefined|null|Infinity/,x.id);
    for (const [, end, tag, self] of svg.matchAll(/<(\/?)([a-z]+)[^>]*?(\/?)>/g)) {
      if (end) assert.equal(open.pop(),tag,x.id);
      else if (!self) open.push(tag);
    }
    assert.deepEqual(open,[],x.id);
  }
  assert.ok(A.problems('ay / kimse güler / - / hiç').length >= 3);
  assert.deepEqual(A.problems('home / girl smile down / kind wave / coffee@a'),['el görünmüyor']);
});

test('Doğru bilinen kalıp 1, 4, 12, 35 ve 100 gün arayla sorulur, sonra bırakılır', () => {
  const s = P.fresh(), id = W.all[0].id;
  P.learn(s,id,START);
  const asked = [];
  for (let i = 0; i < 400; i++) {
    const day = P.plus(START,i);
    if (P.due(s,day).some(x => x.id === id)) {asked.push(i); P.grade(s,id,2,day);}
  }
  assert.deepEqual(asked,[1,5,17,52,152]);
  assert.equal(s.cards[id].s,P.DONE);
});

test('Bilinmeyen yarın yeniden sorulur, zorlanılan yarı arayla gelir', () => {
  const s = P.fresh(), id = W.all[0].id;
  P.learn(s,id,START);
  P.grade(s,id,2,P.plus(START,1));
  P.grade(s,id,2,P.plus(START,5));
  assert.equal(s.cards[id].d,P.plus(START,17));
  P.grade(s,id,1,P.plus(START,17));
  assert.deepEqual([s.cards[id].s,s.cards[id].d],[2,P.plus(START,23)]);
  P.grade(s,id,0,P.plus(START,23));
  assert.deepEqual([s.cards[id].s,s.cards[id].d,s.cards[id].f],[0,P.plus(START,24),1]);
  assert.deepEqual([1,4,12,35,100,0].map(P.gapText),['yarın','4 gün sonra','12 gün sonra','5 hafta sonra','3 ay sonra','yerleşti']);
});

test('Günde bir kalıpla ders kısa kalır, tekrarlar yığılmaz ve liste biter', () => {
  const {s, log} = live(W.all.length + 5,1,.9);
  assert.ok(log.every(d => d.due.length <= 10));
  assert.ok(log.reduce((n, d) => n + d.due.length,0) / log.length < 6);
  assert.ok(log.at(-1).left <= 12);
  assert.equal(Object.keys(s.cards).length,W.all.length);
  assert.equal(P.nextNew(s),null);
  assert.equal(P.streak(s,log.at(-1).day),log.length);
  // Even two a day with many mistakes stays within a few minutes.
  assert.ok(live(110,2,.7).log.every(d => d.due.length <= 14));
});

test('Uzun aradan sonra bile bir derste en çok 14 tekrar gelir', () => {
  const {s} = live(100,1,.9), later = P.plus(START,400);
  assert.ok(P.waiting(s,later).length > 40);
  assert.equal(P.due(s,later).length,14);
  assert.equal(P.streak(s,later),0);
});

test('Ödül günde bir kez ve yalnız çalışılan güne yazılır', () => {
  const s = P.fresh();
  assert.equal(P.finish(s,START),null);
  P.learn(s,W.all[0].id,START);
  assert.deepEqual(P.finish(s,START),P.REWARD);
  P.learn(s,W.all[1].id,START);
  assert.equal(P.finish(s,START),null);
  assert.deepEqual(P.earned(s),{xp:15, gold:10});
  assert.deepEqual(P.earned(undefined),{xp:0, gold:0});
  assert.equal(P.streak(s,START),1);
  assert.equal(P.streak(s,P.plus(START,1)),1,'Bugünün dersi daha yapılmadıysa seri durur');
  assert.equal(P.streak(s,P.plus(START,2)),0);
});

test('Görevin ödediği ders de biter, sayılır ve ayrıca ödül yazmaz', () => {
  const s = P.fresh();
  assert.equal(P.finished(undefined,START),false);
  P.learn(s,W.all[0].id,START);
  assert.equal(P.finished(s,START),false);
  assert.ok(P.finish(s,START,false));
  assert.equal(P.finished(s,START),true);
  assert.equal(P.finish(s,START),null);
  assert.deepEqual(P.earned(s),{xp:0, gold:0});
  assert.equal(P.streak(s,START),1);
  assert.deepEqual(P.clean(JSON.parse(JSON.stringify(s))),s);
});

test('Yeni kalıp ve günü gelen tekrar kalmasa da yapılacak bir ders vardır', () => {
  const s = P.fresh();
  assert.deepEqual(P.practice(s,START),[]);
  for (const x of W.all) P.known(s,x.id,START);
  assert.equal(P.nextNew(s),null);
  const days = Array.from({length:40},(_, i) => P.plus(START,i));
  for (const day of days) {
    assert.equal(P.due(s,day).length,0);
    assert.equal(new Set(P.practice(s,day).map(x => x.id)).size,3);
    assert.deepEqual(P.practice(s,day),P.practice(s,day));
  }
  assert.ok(new Set(days.flatMap(day => P.practice(s,day).map(x => x.id))).size > 80,'Hep aynı kalıplar gelmemeli');
  assert.equal(P.finish(s,START,false),null,'Sorulmadan bitmez');
  P.practised(s,2,START);
  P.practised(s,0,START);
  assert.deepEqual(s.days[START],{n:0, r:2, g:1});
  assert.ok(P.finish(s,START,false));
});

// The page's own rules for tasks, with the lesson beside them.
const page = body => vm.runInNewContext([read('napoleon-rights.js'),read('napoleon.js'),read('library.js').split("document.getElementById('libraryForm')")[0],read('quest.js').split('const loaded = load()')[0]].join('\n') + `
  let day = '2026-12-30', opened = 0, said = '';
  dayKey = () => day;
  const state = {...initialState(), plans:{}, archive:{}, subticks:{}, earnedSkills:{}, earnedXP:{}, hits:{}, leave:{}, mainPlan:{start:'2026-12-01', wave:3}, gymScheduleUpdated:true, seen:day};
  const task = () => state.tasks.find(isEnglishTask);
` + body,{assert, EnglishPlan:P, W});

test('Eski kayda görev bir kez eklenir, silinirse geri gelmez', () => page(`
  const goal = dayGoal().need;
  state.days[day] = {water:5};
  settleDays();
  assert.equal(task().id,'main-english');
  assert.equal(task().created,day);
  assert.ok(todayTasks().includes(task()));
  assert.equal(state.tasks.filter(t => t.id.startsWith('main-')).length,1);
  assert.equal(dayGoal().need,goal,'Gün ortasında gelen görev hedefi büyütmez');
  assert.ok(isHardTask(task()));
  settleDays();
  assert.equal(state.tasks.filter(isEnglishTask).length,1);
  state.tasks = state.tasks.filter(t => !isEnglishTask(t));
  settleDays();
  assert.equal(task(),undefined);
`));

test('Ders o gün zaten bitmişse görev işaretli gelir ve ödül iki kere yazılmaz', () => page(`
  state.english = EnglishPlan.fresh();
  EnglishPlan.learn(state.english,W.all[0].id,day);
  EnglishPlan.finish(state.english,day);
  settleDays();
  assert.equal(state.days[day]['main-english'],10);
  assert.equal(state.earnedXP[day]['main-english'],15);
  assert.equal(state.earnedSkills[day]['main-english'],'mind');
  assert.equal(JSON.stringify(EnglishPlan.earned(state.english)),'{"xp":0,"gold":0}');
  assert.ok(EnglishPlan.finished(state.english,day));
`));

test('Görev elle işaretlenemez, dersi açar', () => page(`
  settleDays();
  const render = () => {}, toast = text => {said = text;}, startPhrase = () => {opened++;}, lockedHit = () => false;
  ${read('quest.js').match(/function toggle\(task, keepCount = 0\) \{[\s\S]+?\n\}/)[0]}
  assert.equal(toggle(task()),false);
  assert.equal(opened,1);
  assert.equal(state.days[day],undefined);
  state.days[day] = {'main-english':15};
  assert.equal(toggle(task()),false);
  assert.equal(state.days[day]['main-english'],15);
  assert.match(said,/kalır/);
  assert.equal(opened,1);
`));

test('Seçilen kalıp öne geçer, kendi kalıbı listeden önce gelir, bilinen atlanır', () => {
  const s = P.fresh();
  s.own.push({id:'own-1', tr:'Gözüm yemedi', en:''},{id:'own-2', tr:'Gözüm yemedi', en:'I didn’t have the guts.'});
  assert.equal(P.nextNew(s).id,'own-2','İngilizcesi eksik olan derse girmez');
  s.next = W.all[50].id;
  assert.equal(P.nextNew(s).id,W.all[50].id);
  P.known(s,W.all[50].id,START);
  P.learn(s,'own-2',START);
  assert.equal(P.nextNew(s).id,W.all[0].id);
  P.known(s,W.all[0].id,START);
  assert.equal(P.nextNew(s).id,W.all[1].id);
  assert.equal(P.learned(s).length,1,'Zaten bilinen, öğrenilen sayılmaz');
  for (let i = 1; i < 300; i++) assert.ok(!P.due(s,P.plus(START,i)).some(x => x.id === W.all[0].id));
  P.again(s,W.all[0].id,START);
  assert.ok(P.due(s,START).some(x => x.id === W.all[0].id));
});

test('Kelime taşları her zaman doğru cümleyi kurmaya yeter', () => {
  for (const x of W.all) for (const r of [0,.37,.999]) {
    const {right, all} = P.tiles(x,() => r), rest = [...all];
    for (const w of right) {const i = rest.indexOf(w); assert.ok(i >= 0,x.id + ' ' + w); rest.splice(i,1);}
    assert.ok(rest.length >= 2 && rest.every(w => !right.includes(w)),x.id);
    assert.notDeepEqual(all.slice(0,right.length),right,x.id + ' baştan dizili');
    assert.ok(right.every(w => /^[\p{L}\p{N}’-]+$/u.test(w)),x.id + ' ' + right);
  }
});

test('Yazılan cevap insaflı karşılaştırılır', () => {
  const is = (id, typed) => P.compare(typed,W.byId.get(id));
  assert.equal(is('sorry-for-your-loss','I\'m so sorry for your loss'),'same');
  assert.equal(is('sorry-for-your-loss','im sorry for your loss'),'near');
  assert.equal(is('sorry-for-your-loss','My condolences'),'other');
  assert.equal(is('sorry-for-your-loss','Health to your head'),'far');
  assert.equal(is('cant-complain','I cannot complain'),'near');
  assert.equal(is('yeah-right',''),'');
  // Every phrase is right about itself, and its mistake never passes for it.
  for (const x of W.all) {
    assert.equal(P.compare(x.plain,x),'same',x.id);
    assert.ok(!['same'].includes(P.compare(x.no,x)),x.id + ': yanlış denen doğru sayılıyor');
    for (const [en] of x.alt) assert.notEqual(P.compare(en,x),'far',x.id + ' ' + en);
  }
});

test('Arama Türkçe harfsiz ve İngilizce de çalışır', () => {
  const first = text => P.search(P.fresh(),text)[0]?.tr;
  assert.equal(first('basin sag'),'Başın sağ olsun');
  assert.equal(first('KOLAY GELSİN'),'Kolay gelsin');
  assert.equal(first('blue moon'),'Kırk yılda bir');
  assert.equal(P.search(P.fresh(),'').length,W.all.length);
  assert.equal(P.search(P.fresh(),'qqq').length,0);
});

test('Yedekten yalnız anlamlı kayıt geçer ve gidiş dönüş aynı kalır', () => {
  const {s} = live(40,1,.8);
  s.own.push({id:'own-abc', tr:'Gözüm yemedi', en:'I didn’t have the guts.', when:'Toplantıda'});
  P.known(s,W.all[60].id,P.plus(START,40));
  s.cards[W.all[0].id].u = 3;
  s.next = 'own-abc';
  assert.deepEqual(P.clean(JSON.parse(JSON.stringify(s))),s);
  for (const junk of [null,undefined,5,'x',[],{},{cards:[],days:'a',own:{}}]) assert.equal(P.clean(junk),null);
  const id = W.all[0].id, dirty = P.clean({cards:{[id]:{s:99, d:START, a:START, n:-4, f:'<b>', u:2.5}, yok:{s:1, d:START, a:START}, [W.all[1].id]:{s:1, d:'2026-02-31', a:START}, __proto__:{s:1}},
    days:{[START]:{n:1, r:2, g:1, x:99999, c:99999, id:'yok'}, dün:{n:1}}, own:[{id:'own-1', tr:'  A\u0000 '},{id:'"><img', tr:'B'},{id:'own-1', tr:'C'}], next:'yok'});
  assert.deepEqual(dirty,{cards:{[id]:{s:P.DONE, d:START, a:START, n:0, f:0, u:0}}, days:{[START]:{n:1, r:2, g:1, x:15, c:10}}, own:[{id:'own-1', tr:'A', en:''}]});
});

test('Sayfa, ödül, yedek ve çevrimdışı liste kalıpları tanır', () => {
  const page = read('quest.html'), ids = new Set([...page.matchAll(/ id="([^"]+)"/g)].map(m => m[1]));
  for (const [, id] of read('english.js').matchAll(/\$\('(\w+)'\)/g)) assert.ok(ids.has(id),'Sayfada yok: ' + id);
  const order = ['english-words.js','english-art.js','english-plan.js','cloud.js','english.js'].map(f => page.indexOf(`src="${f}?v=`));
  assert.ok(order.every((at, i) => at > 0 && (!i || at > order[i - 1])),'Dosya sırası');
  assert.match(read('character.js'),/'#kalip'/);
  assert.match(read('character.js'),/xp\.mind \+= t\.x/);
  assert.match(read('quest.js'),/state\.english\?\.days/);
  assert.match(read('analytics.js'),/state\.english\?\.days/);
  assert.match(read('cloud.js'),/EnglishPlan\.clean\(raw\.english\)/);
  for (const f of ['english-words.js','english-art.js','english-plan.js','english.js','english.css']) assert.ok(read('reminder.js').includes('./' + f + '?v='),f + ' çevrimdışı listede yok');
  // Lookbehind stops older iPhones from loading the file at all.
  for (const f of ['english-words.js','english-art.js','english-plan.js','english.js']) assert.doesNotMatch(read(f),/\(\?<[=!]/,f);
});
