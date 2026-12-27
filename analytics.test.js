'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const Science = require('./analytics.js');

const code = file => fs.readFileSync(path.join(__dirname, file), 'utf8');

test('Alışkanlık gücü asimptotik artar, tek boş gün hafif düşürür, ardışık kopmalar hızlı eritir', () => {
  const easy30 = Science.habitStrength(Array(30).fill('done'), 'easy');
  const mid30 = Science.habitStrength(Array(30).fill('done'), 'mid');
  const hard30 = Science.habitStrength(Array(30).fill('done'), 'hard');
  assert.ok(easy30.strength > mid30.strength && mid30.strength > hard30.strength);
  assert.ok(easy30.strength <= 100 && hard30.strength > 50);

  // Lally et al. (2010): 66 days of mid-complexity habit reaches automaticity plateau (~97%)
  const mid66 = Science.habitStrength(Array(66).fill('done'), 'mid');
  assert.ok(mid66.strength >= 95 && mid66.stage === 'Otomatik');

  // Single isolated miss barely dents automaticity vs 4 consecutive misses
  const base = Science.habitStrength(Array(30).fill('done'), 'mid').strength;
  const singleMiss = Science.habitStrength([...Array(30).fill('done'), 'missed'], 'mid').strength;
  const fourMisses = Science.habitStrength([...Array(30).fill('done'), 'missed', 'missed', 'missed', 'missed'], 'mid').strength;
  assert.ok(base - singleMiss <= 8, 'Tek boş gün yalnızca hafif düşüş vermeli');
  assert.ok(singleMiss - fourMisses >= 30, 'Ardışık kopmalar belirgin düşüş vermeli');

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
  const shifted = (k, n) => {
    const d = new Date(k + 'T12:00');
    d.setDate(d.getDate() + n);
    return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(x => String(x).padStart(2, '0')).join('-');
  };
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
  assert.equal(series[2].xp, 50); // 10 + 10 + 20 bonus + 10 focus
  assert.equal(series[2].gold, 60); // 10 + 15 + 15 bonus + 15 chest + 5 focus
  assert.equal(series[2].cumXP, 60);
  assert.equal(series[2].mood, 5);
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
  const shifted = (k, n) => {
    const d = new Date(k + 'T12:00');
    d.setDate(d.getDate() + n);
    return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map(x => String(x).padStart(2, '0')).join('-');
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
