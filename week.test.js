'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

// Run the page's own rules for weekly targets, streak freezes and Napoleon artifact bonuses.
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
  const efforts = {easy:['Kolay',5], mid:['Orta',10], hard:['Zor',25]};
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

test('Napolyon donanım ve nişanlarının altın ve XP bonusları doğru hesaplanır', () => check(`
  const task = {gold:100, effort:'hard'}; // base XP = 25
  assert.deepEqual(JSON.parse(JSON.stringify(payoff(task))), {gold:100, xp:25});

  state.equip = {blade:'iron'}; // Kurmay Pusulası: +%5 altın
  assert.deepEqual(JSON.parse(JSON.stringify(payoff(task))), {gold:105, xp:25});

  state.equip = {shield:'frost'}; // Hazine Mührü: +%10 altın
  assert.deepEqual(JSON.parse(JSON.stringify(payoff(task))), {gold:110, xp:25});

  state.equip = {head:'crown'}; // Altın Defne Tacı: +%15 XP
  assert.deepEqual(JSON.parse(JSON.stringify(payoff(task))), {gold:100, xp:29});

  state.equip = {blade:'dragon'}; // Légion d’Honneur: +%15 altın · +%10 XP
  assert.deepEqual(JSON.parse(JSON.stringify(payoff(task))), {gold:115, xp:28});

  state.equip = {blade:'dragon', shield:'frost', head:'crown'}; // Combined: +%25 altın · +%25 XP
  assert.deepEqual(JSON.parse(JSON.stringify(payoff(task))), {gold:125, xp:31});
`));
