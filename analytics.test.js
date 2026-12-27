'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const Science = require('./analytics.js');

const code = file => fs.readFileSync(path.join(__dirname, file), 'utf8');

const shifted = (k, n) => {
  const d = new Date(k + 'T12:00');
  d.setDate(d.getDate() + n);
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(x => String(x).padStart(2, '0')).join('-');
};
const monday = k => shifted(k, -((new Date(k + 'T12:00').getDay() + 6) % 7));

test('Alışkanlık gücü 66 tekrarda %95’e ulaşır, tek aksama az düşürür, sık aksama ulaşılan düzeyi sınırlar', () => {
  const strength = (history, effort = 'mid') => Science.habitStrength(history, effort).strength;
  const done = n => Array(n).fill('done');
  assert.ok(strength(done(30), 'easy') > strength(done(30)) && strength(done(30)) > strength(done(30), 'hard'));

  // Lally et al. (2010): a median of 66 days to 95 % of the plateau.
  for (const [effort, n] of Object.entries(Science.REPS)) {
    assert.equal(strength(done(n), effort), 95);
    assert.equal(Science.habitStrength(done(n), effort).stage, 'Oturmuş');
  }
  assert.ok(strength(done(21)) < 65, '21 gün bir alışkanlığı oturtmaya yetmez');

  const base = strength(done(66));
  assert.ok(base - strength([...done(66), 'missed']) <= 5, 'Tek boş gün yalnızca hafif düşüş vermeli');
  assert.ok(base - strength([...done(66), ...Array(4).fill('missed')]) >= 10, 'Ardışık kopmalar birikmeli');
  // Misses need not be consecutive to lower the level that is reached.
  const half = strength(Array.from({ length: 300 }, (_, i) => i % 2 ? 'done' : 'missed'));
  assert.ok(half > 45 && half < 55);

  // Frozen / off / free days preserve strength without false decay
  const withOff = Science.habitStrength([...Array(20).fill('done'), 'off', 'frozen', 'free'], 'mid').strength;
  const withoutOff = Science.habitStrength(Array(20).fill('done'), 'mid').strength;
  assert.equal(withOff, withoutOff);

  // Trend detection between recent 14 and prior 14
  const rising = Science.habitStrength([...Array(14).fill('missed'), ...Array(14).fill('done')], 'mid');
  assert.equal(rising.trend, 'up');
  const falling = Science.habitStrength([...Array(14).fill('done'), ...Array(14).fill('missed')], 'mid');
  assert.equal(falling.trend, 'down');
});

test('Hareketli ortalama boş günleri hariç tutar ve kümülatif XP doğru hesaplanır', () => {
  const day = '2026-12-26';
  const state = {
    days: { '2026-12-24': { a: 10 }, '2026-12-26': { a: 10, b: 15 } },
    bonuses: { '2026-12-26': { gold: 15, xp: 20 } },
    focus: { '2026-12-26': [{ m: 25, g: 5, x: 10, s: 'mind' }] },
    rituals: { '2026-12-26': { closed: true, mood: 5, chest: 15 } },
    kept: { '2026-12-24': true, '2026-12-25': 'free' },
    plans: { '2026-12-24': ['a'], '2026-12-25': [], '2026-12-26': ['a', 'b'] }
  };
  const series = Science.buildSeries({
    day,
    state,
    shifted,
    plannedIds: k => state.plans[k] || [],
    satisfiedOn: (k, id) => Boolean(state.days[k]?.[id]),
    focusMinutes: k => (state.focus[k] || []).reduce((n, f) => n + f.m, 0),
    xpOf: () => 10,
    ritualOf: k => state.rituals[k] || {},
    dayGoal: () => ({ met: true, free: false }),
    napoleonHistory: () => []
  }, 3);
  assert.equal(series[0].pct, 100);
  assert.equal(series[1].pct, null);
  assert.equal(series[1].rollingPct, 100);
  assert.equal(series[2].pct, 100);
  assert.equal(series[2].rollingPct, null, 'Süren gün ortalamayı çarpıtmamalı');
  assert.equal(series[2].xp, 50); // 10 + 10 + 20 bonus + 10 focus
  assert.equal(series[2].gold, 60); // 10 + 15 + 15 bonus + 15 chest + 5 focus
  assert.equal(series[2].cumXP, 60);
  assert.equal(series[2].mood, 5);
});

test('Haftalık hedefi olan görevde yalnızca eksik kalan gün sayısı aksama olur', () => {
  // Monday 14 December to Friday 25 December 2026. The target is three days a week.
  const ticks = new Set(['2026-12-14', '2026-12-16', '2026-12-22']);
  const rows = Science.taskHistory({
    task: { weekly: 3 }, from: '2026-12-14', day: '2026-12-25', shifted, monday,
    planned: () => true, done: k => ticks.has(k), frozen: () => false
  });
  const count = (week, status) => rows.filter(r => monday(r.date) === week && r.status === status).length;
  assert.equal(count('2026-12-14', 'done'), 2);
  assert.equal(count('2026-12-14', 'missed'), 1);
  assert.equal(count('2026-12-21', 'missed'), 0, 'Süren haftada hedef hâlâ tutabilir');
  assert.equal(rows.at(-1).status, 'pending');
  const daily = Science.taskHistory({
    task: {}, from: '2026-12-14', day: '2026-12-25', shifted, monday,
    planned: () => true, done: k => ticks.has(k), frozen: k => k === '2026-12-15'
  });
  assert.equal(daily.filter(r => r.status === 'missed').length, 7);
  assert.equal(daily[1].status, 'frozen');
});

test('Haftalık özet bugünü ve ilk kayıttan önceki günleri hesaba katmaz', () => {
  const day = '2026-12-26';
  const series = (length, pct) => Array.from({ length }, (_, i) => ({
    date: shifted(day, i - length + 1), done: 1, total: 2, pct, focus: 10, xp: 10, gold: 10, mood: null, kept: true
  }));
  const rows = series(20, 80);
  Object.assign(rows.at(-1), { pct: 0, focus: 0, xp: 0, kept: false });
  const review = Science.weeklyReview(rows, rows[0].date);
  assert.equal(review.pctNow, 80);
  assert.equal(review.pctDelta, 0);
  assert.equal(review.focusDelta, 0);
  assert.equal(review.keptNow, 7);
  assert.equal(review.missed, 0);

  // Ten finished days are not two weeks, so there is nothing to compare with yet.
  const fresh = Science.weeklyReview(rows, shifted(day, -10));
  assert.equal(fresh.pctNow, 80);
  assert.equal(fresh.pctDelta, null);
  assert.equal(fresh.xpDelta, null);
  assert.equal(Science.finishedDays(rows, shifted(day, -3)).length, 3);
  assert.equal(Science.finishedDays(rows, undefined).length, 0);

  // Consecutive misses are counted. A day off ends the run.
  for (const i of [-2, -3, -5]) rows.at(i).kept = false;
  assert.equal(Science.missedRun(rows), 2);
  assert.equal(Science.weeklyReview(rows, rows[0].date).missed, 2);
  Object.assign(rows.at(-2), { total: 0, kept: 'free' });
  assert.equal(Science.missedRun(rows), 0);
});

test('Engel analizi plan yazılan akşamları kapatılmayan akşamlarla karşılaştırır', () => {
  const day = '2026-12-26';
  const rituals = {};
  // Even days back closed with a plan, odd days back not closed.
  for (let i = 2; i <= 24; i += 2) rituals[shifted(day, -i)] = { closed: true, block: 'phone', coping: 'Telefon salonda' };
  rituals[shifted(day, -6)] = { closed: true, block: 'none' };
  const info = Science.obstacleAnalysis({
    day, shifted,
    ritualOf: k => rituals[k] || {},
    plannedIds: () => ['a', 'b'],
    satisfiedOn: (k, id) => id === 'a' || Boolean(rituals[shifted(k, -1)]?.coping),
    obstacles: { none: ['Yok', ''], phone: ['Telefon', 'Uzağa koy'] }
  }, 60);
  assert.equal(info.totalBlocks, 11);
  assert.deepEqual(info.copingCompare, { withPlan: 100, withoutPlan: 50, nWith: 11, nWithout: 11 });
});

test('Yetenek denge endeksi eşit dağılımda %100, tek yetenekte %0 verir ve son 30 günü ayırır', () => {
  const skills = {
    power: ['Güç', 'gym', '#a14434'],
    mind: ['Zekâ', 'book', '#285987'],
    health: ['Sağlık', 'heart', '#216645'],
    focus: ['Disiplin', 'bolt', '#875011'],
    money: ['Finans', 'coin', '#755807'],
    charm: ['Karizma', 'jewel', '#754882']
  };
  const balanced = Science.skillAnalysis({
    day: '2026-12-26',
    shifted,
    state: {
      earnedSkills: {
        '2026-12-26': { a: 'power', b: 'mind', c: 'health', d: 'focus', e: 'money', f: 'charm' },
        '2026-10-01': { old: 'power' }
      },
      focus: {}
    },
    skills,
    skillStep: 50,
    skillTotals: () => ({ power: 100, mind: 100, health: 100, focus: 100, money: 100, charm: 100 }),
    xpOf: () => 25
  }, 30);
  assert.equal(balanced.balanceAll, 100);
  assert.equal(balanced.balanceRecent, 100);
  assert.equal(balanced.items.find(i => i.key === 'power').recentXP, 25);

  const skewed = Science.skillAnalysis({
    day: '2026-12-26',
    shifted,
    state: { earnedSkills: {}, focus: {} },
    skills,
    skillStep: 50,
    skillTotals: () => ({ power: 300, mind: 0, health: 0, focus: 0, money: 0, charm: 0 }),
    xpOf: () => 25
  }, 30);
  assert.equal(skewed.balanceAll, 0);
  assert.equal(skewed.strongest.key, 'power');
});

test('Düzeltilen mantık hataları: 1 saat ders 20 dk serisini sayar, en son alt görev taşınır, Napolyon geçmişi skorla eşleşir', () => {
  const quest = code('quest.js');
  const rules = [
    code('napoleon.js'),
    quest.split('const loaded = load()')[0],
    code('ritual.js').split('let seenFrom =')[0]
  ].join('\n');

  vm.runInNewContext(rules + `
    const day = '2026-12-26';
    const short = { id: 'main-study20', created: '2026-12-24' };
    const long = { id: 'main-study60', created: '2026-12-24' };
    const onceTask = { id: 'once1', once: '2026-12-24', created: '2026-12-24', steps: ['A', 'B'] };
    const state = {
      tasks: [short, long, onceTask],
      days: {
        '2026-12-24': { 'main-study20': 15 },
        '2026-12-25': { 'main-study60': 30 },
        '2026-12-26': { 'main-study60': 30 }
      },
      skipped: {},
      kept: { '2026-12-24': true, '2026-12-25': true },
      plans: {
        '2026-12-24': ['main-study20', 'main-study60'],
        '2026-12-25': ['main-study20', 'main-study60'],
        '2026-12-26': ['main-study20', 'main-study60']
      },
      archive: {},
      bonuses: {},
      rituals: {},
      counts: {},
      subticks: {
        '2026-12-24': { once1: [0] },
        '2026-12-25': { once1: [0, 1] }
      },
      seen: '2026-12-26'
    };
    const installGymSchedule = () => false;
    const installMainPlan = () => false;
    const ensureSide = () => false;
    const shifted = (k, n) => {
      const d = new Date(k + 'T12:00');
      d.setDate(d.getDate() + n);
      return calendarKey(d);
    };
    // 1) taskStreak counts today when 20dk study is covered by 1h study
    assert.equal(taskStreak(short), 3);
    // 2) settleDays carries over the latest subticks ([0,1]), not oldest ([0])
    settleDays();
    assert.deepEqual(state.subticks[day].once1, [0, 1]);
    // 3) napoleonHistory final entry matches napoleonStatus().score
    const st = napoleonStatus();
    const hist = napoleonHistory(7);
    assert.equal(hist.length, 7);
    assert.equal(hist[hist.length - 1].score, st.score);
  `, { assert });
});

test('cloud.js parseBackup yükseltilmiş 1 saatlik ders fark XP değerlerini (15, 17, 19) korur', () => {
  const cloudSrc = code('cloud.js');
  assert.ok(!cloudSrc.includes('[5,6,10,12,25,29].includes(xp)'), 'Sabit 6 değerli XP filtresi kaldırılmış olmalı');
  assert.ok(cloudSrc.includes('Number.isInteger(xp) && xp>=0 && xp<=50'), 'Geçerli tamsayı XP değerleri korunmalı');
});
