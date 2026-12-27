'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

// Run the page's own rules for weekly targets, streak freezes and the weekly enemy.
const code = file => fs.readFileSync(path.join(__dirname, file), 'utf8');
const rules = [
  code('napoleon.js'),
  code('adventure.js').split('function node(')[0],
  code('quest.js').split('const loaded = load()')[0]
].join('\n');
// 21 December 2026 is a Monday.
const check = body => vm.runInNewContext(rules + `
  let day = '2026-12-21';
  dayKey = () => day;
  const skillStep = 50, installGymSchedule = () => false, installMainPlan = () => false, ensureSide = () => false;
  let xp = {};
  const skillTotals = () => ({power:0, mind:0, ...xp}), xpOf = () => 10;
  const state = {tasks:[], days:{}, skipped:{}, kept:{}, plans:{}, archive:{}, bonuses:{}, rituals:{}, counts:{},
    subticks:{}, hits:{}, chests:{}, equip:{}, inventory:[], bossHP:{}, freezes:0};
  const add = (id, more) => { const t = {id, name:id, skill:'mind', effort:'mid', gold:10, ...more}; state.tasks.push(t); return t; };
  const tick = (date, ...ids) => { for (const id of ids) (state.days[date] ??= {})[id] = 10; };
  const settle = date => { day = date; return settleDays(); };
` + body, { assert });

test('Haftalık hedefi dolan görev pazartesiye kadar listeden çıkar, istenirse o güne geri gelir', () => check(`
  const run = add('run', {weekly:2}), read = add('read');
  tick('2026-12-20','run');
  tick('2026-12-21','run');
  day = '2026-12-22';
  assert.ok(todayTasks().includes(run), 'Önceki haftanın tiki sayılmamalı');
  tick('2026-12-22','run');
  assert.ok(todayTasks().includes(run), 'Hedefi dolduran gün listede kalmalı');
  day = '2026-12-23';
  assert.deepEqual(todayTasks().map(t=>t.id), ['read']);
  assert.equal(repeatText(run),'Haftalık hedef tamam');
  assert.equal(dayGoal().need, 1);
  run.extra = day;
  assert.ok(todayTasks().includes(run));
  day = '2026-12-24';
  assert.equal(todayTasks().includes(run), false);
  day = '2026-12-28';
  assert.ok(todayTasks().includes(run));
`));

test('Hedefe ulaşılan haftadaki boş günler görevin serisini bozmaz', () => check(`
  const run = add('run', {weekly:2, created:'2026-12-07'});
  tick('2026-12-08','run'); tick('2026-12-11','run');
  tick('2026-12-15','run'); tick('2026-12-20','run');
  tick('2026-12-22','run');
  day = '2026-12-24';
  assert.equal(taskStreak(run), 5);
  delete state.days['2026-12-15'];
  assert.equal(taskStreak(run), 2);
`));

test('Seri Koruma yalnızca boşluğun tamamını kapatabiliyorsa harcanır', () => {
  const gap = (freezes, back) => check(`
    add('read');
    state.kept = {'2026-12-20':true};
    state.seen = '2026-12-21';
    state.freezes = ${freezes};
    const froze = settle('${back}').froze;
    globalThis.result = [froze, state.freezes, streak()];
    result;
  `);
  assert.deepEqual([...gap(2, '2026-12-23')], [2, 0, 1]);
  assert.deepEqual([...gap(3, '2026-12-22')], [1, 2, 1]);
  assert.deepEqual([...gap(2, '2026-12-24')], [0, 2, 0], 'Üç günlük boşlukta iki koruma boşa gitmemeli');
  assert.deepEqual([...gap(0, '2026-12-22')], [0, 0, 0]);
});

test('Düşmanın canı hafta başında plana göre belirlenir ve hafta içinde değişmez', () => check(`
  for (let i = 0; i < 20; i++) add('t'+i);
  tick('2026-12-15','t0');
  settle('2026-12-21');
  // 20 tasks x 50 damage x 60 % x 5 of 7 days
  assert.equal(bossHp(), 3000);
  add('late', {effort:'hard'});
  settle('2026-12-24');
  assert.equal(bossHp(), 3000);
  assert.equal(bossHp('2026-12-15'), BOSS_HP, 'Eski haftalar 1.000 canda kalmalı');

  // The streak goal on five days is exactly enough.
  for (const d of [21,22,23,24]) tick('2026-12-'+d, ...Array.from({length:12},(_,i)=>'t'+i));
  assert.equal(wonWeeks().length, 0);
  tick('2026-12-25', ...Array.from({length:12},(_,i)=>'t'+i));
  assert.deepEqual([...wonWeeks()], ['2026-12-21']);
  assert.equal(bossPhase(900,3000).id, 'p3');
  assert.equal(bossPhase(1950,3000).id, 'p2');
  assert.equal(bossPhase(1951,3000).id, 'p1');
`));

test('Güncelleme süren haftanın hedefini değiştirmez, küçük ve büyük planlar sınırda kalır', () => check(`
  add('a');
  tick('2026-12-21','a');
  settle('2026-12-23');
  assert.equal(state.bossHP['2026-12-21'], undefined);
  assert.equal(bossHp(), BOSS_HP);
  settle('2026-12-28');
  assert.equal(bossHp(), 500);

  xp = {mind:5000};
  for (let i = 0; i < 99; i++) add('b'+i, {effort:'hard'});
  assert.equal(weeklyHP('2027-01-04'), 10000);
  // Required tasks decide the streak on their own, so only they count.
  state.tasks[0].required = true;
  assert.equal(weeklyHP('2027-01-04'), 500);
  state.tasks.length = 0;
  settle('2027-01-04');
  assert.equal(state.bossHP['2027-01-04'], undefined);
`));

test('İlk hafta yalnızca kalan günlere göre hesaplanır, 1 saatlik ders 20 dakikayı iki kez saydırmaz', () => check(`
  state.streakGoal = {type:'percent', value:100};
  for (let i = 0; i < 10; i++) add('t'+i);
  settle('2026-12-24');
  // Thursday to Sunday: 4 days x 500 x 5 of 7
  assert.equal(bossHp(), 1450);
  const both = weeklyHP('2026-12-28');
  add('main-study60'); add('main-study20');
  assert.equal(weeklyHP('2026-12-28') - both, 250);
`));

test('JSON yedeği düşman canını taşır, geçersiz değerleri atar', () => {
  const cloud = code('cloud.js');
  const line = cloud.match(/data\.bossHP=\{\};\s+for[^\n]+\n[^\n]+/)[0];
  const data = vm.runInNewContext(`
    const isObject = v => v !== null && typeof v === 'object' && !Array.isArray(v);
    const validDate = v => /^\\d{4}-\\d{2}-\\d{2}$/.test(v);
    const data = {}, raw = {bossHP:{'2026-12-21':3000,'2026-12-14':20,'2026-12-07':'3000',x:3000,'2026-11-30':10001}};
    ${line}
    JSON.stringify(data.bossHP);
  `);
  assert.equal(data, '{"2026-12-21":3000}');
});
