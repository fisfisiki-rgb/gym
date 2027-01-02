'use strict';

// Evidence-based progress metrics and crisp interactive SVG charts for LifeQuest.
// Pure calculations live in ScienceMetrics so they can be verified directly in Node tests.
const ScienceMetrics = (() => {
  // Lally et al. (2010) fitted an asymptotic curve per person: 95 % of the plateau took a median of
  // 66 days, one missed opportunity made no material difference, and frequent misses lowered the
  // plateau. A symmetric moving average has all three properties: 66 repetitions reach 95 %, and
  // doing a task on half of its days settles near 50 %. The split by effort is this app's assumption.
  const REPS = { easy: 44, mid: 66, hard: 99 };
  const ALPHA = Object.fromEntries(Object.entries(REPS).map(([k, n]) => [k, 1 - 0.05 ** (1 / n)]));
  const stageOf = score => score >= 85 ? 'Oturmuş' : score >= 55 ? 'Yerleşiyor' : score >= 25 ? 'Gelişiyor' : 'Yeni';

  function habitStrength(history, effort = 'mid') {
    const alpha = ALPHA[effort] || ALPHA.mid;
    let score = 0;
    let scheduled = 0;
    let completed = 0;
    for (const item of history) {
      if (item !== 'done' && item !== 'missed') continue;
      scheduled++;
      score *= 1 - alpha;
      if (item === 'done') {
        completed++;
        score += alpha * 100;
      }
    }
    const recent = history.slice(-14).filter(x => x === 'done' || x === 'missed');
    const prev = history.slice(-28, -14).filter(x => x === 'done' || x === 'missed');
    const rRate = recent.length ? recent.filter(x => x === 'done').length / recent.length : null;
    const pRate = prev.length ? prev.filter(x => x === 'done').length / prev.length : null;
    let trend = 'flat';
    if (rRate !== null && pRate !== null) {
      if (rRate - pRate >= 0.12) trend = 'up';
      else if (pRate - rRate >= 0.12) trend = 'down';
    }
    return {
      strength: Math.max(0, Math.min(100, Math.round(score))),
      scheduled,
      completed,
      rate: scheduled ? Math.round((completed * 100) / scheduled) : 0,
      trend,
      stage: stageOf(score)
    };
  }

  // One status per day for one task. A weekly target asks for a number of days, so an open week has
  // no misses and a finished one has only as many as the target fell short.
  function taskHistory({ task, from, day, shifted, monday, planned, done, frozen }) {
    const rows = [];
    const short = {};
    for (let k = from; k <= day; k = shifted(k, 1)) {
      let status = 'off';
      if (done(k)) status = 'done';
      else if (planned(k)) status = k === day ? 'pending' : frozen(k) ? 'frozen' : 'missed';
      if (status === 'missed' && task.weekly) {
        const week = monday(k);
        short[week] ??= week === monday(day) ? 0
          : task.weekly - Array.from({ length: 7 }, (_, i) => shifted(week, i)).filter(done).length;
        status = short[week]-- > 0 ? 'missed' : 'off';
      }
      rows.push({ date: k, status });
    }
    return rows;
  }

  // Averages use finished days only. Today is still open, and nothing was tracked before the first day.
  const finishedDays = (series, first) => series.slice(0, -1).filter(r => first && r.date >= first);
  const missedGoal = r => r.total > 0 && !r.kept;
  function missedRun(series) {
    let n = 0;
    for (let i = series.length - 2; i >= 0 && missedGoal(series[i]); i--) n++;
    return n;
  }

  function buildSeries(ctx, daysCount = 30) {
    const { day, state, shifted, plannedIds, satisfiedOn, focusMinutes, xpOf, ritualOf, dayGoal, napoleonHistory } = ctx;
    const napList = typeof napoleonHistory === 'function' ? napoleonHistory(daysCount) : [];
    const napByDate = Object.fromEntries(napList.map(n => [n.date, n]));
    const rows = [];
    for (let i = daysCount - 1; i >= 0; i--) {
      const k = shifted(day, -i);
      const ids = plannedIds(k);
      const done = ids.filter(id => satisfiedOn(k, id)).length;
      const total = ids.length;
      const pct = total ? Math.round((done * 100) / total) : null;
      const focus = focusMinutes(k);
      const awards = state.days?.[k] || {};
      let xp = state.bonuses?.[k]?.xp || 0;
      let gold = (state.bonuses?.[k]?.gold || 0) + (state.rituals?.[k]?.chest || 0);
      for (const [id, g] of Object.entries(awards)) {
        gold += g;
        xp += xpOf(k, id);
      }
      for (const f of state.focus?.[k] || []) {
        gold += f.g || 0;
        xp += f.x || 0;
      }
      for (const t of [state.english?.days?.[k],state.wisdom?.days?.[k]]) {
        gold += t?.c || 0;
        xp += t?.x || 0;
      }
      const r = ritualOf(k);
      const mood = r?.closed && Number.isInteger(r.mood) ? r.mood : null;
      const kept = k === day
        ? (dayGoal().met ? true : dayGoal().free ? 'free' : state.kept?.[k])
        : state.kept?.[k];
      const nap = napByDate[k];
      rows.push({
        date: k,
        done,
        total,
        pct,
        focus,
        xp,
        gold,
        mood,
        kept: kept || false,
        napoleon: nap ? nap.score : 0,
        napRank: nap ? nap.rankName : '',
        napPenalty: Boolean(nap?.penalty)
      });
    }
    // 7-day trailing moving averages (free/unplanned days excluded from pct mean)
    let runningXP = 0;
    for (let i = 0; i < rows.length; i++) {
      const win = rows.slice(Math.max(0, i - 6), i + 1);
      const validPct = win.filter(w => w.pct !== null);
      rows[i].rollingPct = validPct.length
        ? Math.round(validPct.reduce((s, w) => s + w.pct, 0) / validPct.length)
        : null;
      rows[i].rollingFocus = Math.round(win.reduce((s, w) => s + w.focus, 0) / win.length);
      rows[i].rollingXP = Math.round(win.reduce((s, w) => s + w.xp, 0) / win.length);
      runningXP += rows[i].xp;
      rows[i].cumXP = runningXP;
    }
    // Today is unfinished and would always bend the line down, so the average ends yesterday.
    Object.assign(rows[rows.length - 1], { rollingPct: null, rollingFocus: null, rollingXP: null });
    return rows;
  }

  function weekdayPattern(series, weekdayFn) {
    const order = [1, 2, 3, 4, 5, 6, 0];
    const labels = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
    const buckets = Object.fromEntries(order.map(d => [d, { day: d, label: labels[d], pctSum: 0, pctN: 0, focusSum: 0, focusN: 0 }]));
    for (const row of series) {
      const b = buckets[weekdayFn(row.date)];
      if (!b) continue;
      if (row.pct !== null) {
        b.pctSum += row.pct;
        b.pctN++;
      }
      b.focusSum += row.focus;
      b.focusN++;
    }
    const list = order.map(d => {
      const b = buckets[d];
      return {
        day: d,
        label: b.label,
        avgPct: b.pctN ? Math.round(b.pctSum / b.pctN) : null,
        avgFocus: b.focusN ? Math.round(b.focusSum / b.focusN) : 0,
        samples: b.pctN
      };
    });
    const measurable = list.filter(x => x.samples >= 3);
    const best = measurable.length >= 2 ? measurable.reduce((a, b) => (b.avgPct > a.avgPct ? b : a)) : null;
    const weak = measurable.length >= 2 ? measurable.reduce((a, b) => (b.avgPct < a.avgPct ? b : a)) : null;
    return { days: list, best, weak };
  }

  function obstacleAnalysis(ctx, daysCount = 60) {
    const { day, shifted, ritualOf, plannedIds, satisfiedOn, obstacles } = ctx;
    const counts = {};
    for (const k of Object.keys(obstacles)) if (k !== 'none') counts[k] = 0;
    let totalBlocks = 0;
    const afterCoping = [];
    const withoutCoping = [];
    // An evening with an obstacle always has a plan, so days after such evenings are compared with
    // days after evenings that were not closed. Evenings without an obstacle belong to neither group.
    let first = null;
    for (let i = daysCount + 1; i > 1 && !first; i--) if (ritualOf(shifted(day, -i))?.closed) first = shifted(day, -i);
    for (let i = 1; i <= daysCount; i++) {
      const k = shifted(day, -i);
      const r = ritualOf(k);
      if (r?.closed && r.block && r.block !== 'none' && counts[r.block] !== undefined) {
        counts[r.block]++;
        totalBlocks++;
      }
      const ids = plannedIds(k);
      if (ids.length) {
        const rate = ids.filter(id => satisfiedOn(k, id)).length / ids.length;
        const eve = shifted(k, -1);
        const prev = ritualOf(eve);
        if (prev?.closed && prev.coping) afterCoping.push(rate);
        else if (!prev?.closed && first && eve > first) withoutCoping.push(rate);
      }
    }
    const ranked = Object.entries(counts)
      .filter(([, n]) => n > 0)
      .sort((a, b) => b[1] - a[1])
      .map(([key, count]) => ({
        key,
        label: obstacles[key][0],
        tip: obstacles[key][1],
        count,
        share: totalBlocks ? Math.round((count * 100) / totalBlocks) : 0
      }));
    const avg = arr => (arr.length ? Math.round((arr.reduce((a, b) => a + b, 0) / arr.length) * 100) : null);
    return {
      totalBlocks,
      ranked,
      copingCompare: afterCoping.length >= 5 && withoutCoping.length >= 5
        ? { withPlan: avg(afterCoping), withoutPlan: avg(withoutCoping), nWith: afterCoping.length, nWithout: withoutCoping.length }
        : null
    };
  }

  function skillAnalysis(ctx, daysCount = 30) {
    const { day, shifted, state, skills, skillStep, skillTotals, xpOf } = ctx;
    const keys = Object.keys(skills);
    const allTime = skillTotals();
    const recent = Object.fromEntries(keys.map(k => [k, 0]));
    const floor = shifted(day, -(daysCount - 1));
    for (const [date, earned] of Object.entries(state.earnedSkills || {})) {
      if (date < floor || date > day) continue;
      for (const [id, sk] of Object.entries(earned)) {
        if (recent[sk] !== undefined) recent[sk] += xpOf(date, id);
      }
    }
    for (const [date, list] of Object.entries(state.focus || {})) {
      if (date < floor || date > day) continue;
      for (const f of list) {
        if (recent[f.s] !== undefined) recent[f.s] += f.x || 0;
      }
    }
    const computeBalance = map => {
      const vals = keys.map(k => Math.max(0, map[k] || 0));
      const sum = vals.reduce((a, b) => a + b, 0);
      if (!sum) return 0;
      let entropy = 0;
      for (const v of vals) {
        if (v > 0) {
          const p = v / sum;
          entropy -= p * Math.log(p);
        }
      }
      return Math.round((entropy / Math.log(keys.length)) * 100);
    };
    const items = keys.map(k => ({
      key: k,
      name: skills[k][0],
      icon: skills[k][1],
      color: skills[k][2],
      totalXP: allTime[k] || 0,
      recentXP: recent[k] || 0,
      level: 1 + Math.floor((allTime[k] || 0) / skillStep)
    }));
    const sortedTotal = [...items].sort((a, b) => b.totalXP - a.totalXP);
    const totalSum = items.reduce((n, x) => n + x.totalXP, 0);
    const recentSum = items.reduce((n, x) => n + x.recentXP, 0);
    return {
      items,
      totalSum,
      recentSum,
      balanceAll: computeBalance(allTime),
      balanceRecent: computeBalance(recent),
      strongest: totalSum ? sortedTotal[0] : null,
      weakest: totalSum ? sortedTotal[sortedTotal.length - 1] : null
    };
  }

  function weeklyReview(series, first) {
    const past = finishedDays(series, first);
    const cur = past.slice(-7);
    const prev = past.length >= 14 ? past.slice(-14, -7) : [];
    const compare = prev.length > 0;
    const avgPct = arr => {
      const valid = arr.filter(x => x.pct !== null);
      return valid.length ? Math.round(valid.reduce((s, x) => s + x.pct, 0) / valid.length) : null;
    };
    const avgMood = arr => {
      const valid = arr.filter(x => x.mood !== null);
      return valid.length ? Number((valid.reduce((s, x) => s + x.mood, 0) / valid.length).toFixed(1)) : null;
    };
    const pctNow = avgPct(cur), pctPrev = avgPct(prev);
    const focusNow = cur.reduce((s, x) => s + x.focus, 0);
    const focusPrev = prev.reduce((s, x) => s + x.focus, 0);
    const xpNow = cur.reduce((s, x) => s + x.xp, 0);
    const xpPrev = prev.reduce((s, x) => s + x.xp, 0);
    const keptNow = cur.filter(x => x.kept === true).length;
    const keptPrev = prev.filter(x => x.kept === true).length;
    const moodNow = avgMood(cur), moodPrev = avgMood(prev);
    const missed = series[series.length - 1]?.kept === true ? 0 : missedRun(series);

    let note = 'İlk haftanı doldurdukça kişisel eğilimlerin burada netleşecek.';
    if (missed === 1) {
      note = 'Dün seri hedefi tutmadı. Tek bir aksama alışkanlık oluşumunu ölçülebilir biçimde değiştirmiyor (Lally ve ark., 2010). Bugünkü listeden en kolay görevle başla.';
    } else if (missed > 1) {
      note = 'Son ' + missed + ' gün seri hedefi tutmadı. Bu artık tek seferlik bir aksama değil. Sık aksama, alışkanlığın ulaşacağı düzeyi düşürür. Hedef bu dönem için yüksekse yüzdesini düşür ya da birkaç görevi duraklat.';
    } else if (compare && pctNow !== null && pctPrev !== null && pctNow - pctPrev >= 10) {
      note = 'Görev tamamlama oranın önceki 7 güne göre ' + (pctNow - pctPrev) + ' puan arttı. Bir haftalık fark kalıcı bir eğilim sayılmaz, yeni görev eklemeden önce bir hafta daha izle.';
    } else if (compare && pctNow !== null && pctPrev !== null && pctPrev - pctNow >= 10) {
      note = 'Görev tamamlama oranın önceki 7 güne göre ' + (pctPrev - pctNow) + ' puan düştü. Listeden 1–2 görev çıkar veya aksayan görevi “kahvaltıdan sonra” gibi belirli bir ana bağla.';
    } else if (pctNow !== null && pctNow >= 80) {
      note = 'Son 7 günde %' + pctNow + ' tamamladın. Alışkanlığı oturtan şey tekrar sayısıdır, bu ritim korunurken listeyi büyütmen gerekmiyor.';
    } else if (compare && focusNow >= 60 && focusNow > focusPrev) {
      note = 'Odak süren önceki 7 günün üzerine çıktı (' + focusNow + ' dk). Seans sonunda tek cümlelik bir not bırakırsan Odak odası onu tekrar takvimine alabilir.';
    } else if (pctNow !== null) {
      note = 'Son 7 günde görevlerin %' + pctNow + ' kadarını tamamladın ve ' + focusNow + ' dk odaklandın.' + (pctNow < 50 ? ' Planladığın işin yarısından azı bitiyor. Sorun büyük olasılıkla listenin uzunluğu.' : '');
    }
    return {
      pctNow, pctPrev, pctDelta: compare && pctNow !== null && pctPrev !== null ? pctNow - pctPrev : null,
      focusNow, focusPrev, focusDelta: compare ? focusNow - focusPrev : null,
      xpNow, xpPrev, xpDelta: compare ? xpNow - xpPrev : null,
      keptNow, keptPrev,
      moodNow, moodPrev,
      days: cur.length,
      missed,
      note
    };
  }

  function bossHistory(ctx, weeksCount = 8) {
    const { day, monday, shifted, weekHits, damageSum, currentEnemy, bossHp } = ctx;
    const thisMon = monday(day);
    const list = [];
    for (let i = weeksCount - 1; i >= 0; i--) {
      const start = shifted(thisMon, -i * 7);
      const dmg = damageSum(weekHits(start));
      const enemy = currentEnemy(start);
      const hp = bossHp(start);
      list.push({
        start,
        damage: dmg,
        hp,
        won: dmg >= hp,
        current: i === 0,
        bossName: enemy.name,
        color: enemy.light
      });
    }
    return list;
  }

  // Expects finished days.
  function averageDailyGold(past, daysWindow = 14) {
    const recent = past.slice(-daysWindow);
    const active = recent.filter(r => r.gold > 0 || r.done > 0 || r.focus > 0);
    if (active.length < 3) return null;
    const total = recent.reduce((s, r) => s + r.gold, 0);
    return Math.round(total / recent.length);
  }

  return {
    REPS,
    stageOf,
    habitStrength,
    taskHistory,
    finishedDays,
    missedRun,
    buildSeries,
    weekdayPattern,
    obstacleAnalysis,
    skillAnalysis,
    weeklyReview,
    bossHistory,
    averageDailyGold
  };
})();

if (typeof module !== 'undefined') module.exports = ScienceMetrics;
else (() => {
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const svgEl = (tag, attrs = {}, text) => {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
    if (text != null) el.textContent = text;
    return el;
  };

  let trendMetric = 'pct';
  let trendRange = 30;
  let trendSelectedIdx = -1;
  let weekdayMode = 'pct';
  let radarMode = 'all';
  let habitSort = 'weak';
  let habitAll = false;
  const HABITS_SHOWN = 8;
  const weekdayNames = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
  // One unit is one pixel, so labels keep their size on a phone.
  const chartWidth = (host, max) => {
    const { paddingLeft, paddingRight } = getComputedStyle(host);
    return Math.max(260, Math.min(max, Math.floor(host.clientWidth - parseFloat(paddingLeft) - parseFloat(paddingRight)) || max));
  };
  const firstDay = () => [...Object.keys(state.days), ...Object.keys(state.focus)].sort()[0];
  const shown = host => host && !host.closest('[hidden]');

  function getCtx() {
    return {
      day,
      state,
      shifted,
      weekday,
      monday,
      plannedIds,
      satisfiedOn,
      focusMinutes,
      xpOf,
      ritualOf,
      dayGoal,
      skills,
      skillStep,
      skillTotals,
      obstacles,
      weekHits,
      damageSum,
      currentEnemy,
      bossHp,
      napoleonHistory: typeof napoleonHistory === 'function' ? napoleonHistory : null
    };
  }

  function readFocusGoal() {
    try {
      const camp = JSON.parse(localStorage.getItem('lifequest.camp.v1'));
      if (Number.isFinite(camp?.goal) && camp.goal >= 1) return camp.goal;
    } catch {}
    return 25;
  }

  function buildTaskHabitStats() {
    const oldest = [shifted(day, -364), firstDay() || day].sort().pop();
    const planCache = new Map();
    const getPlan = k => {
      if (!planCache.has(k)) planCache.set(k, new Set(plannedIds(k)));
      return planCache.get(k);
    };
    return state.tasks
      .filter(t => !t.once && !(t.from > day))
      .map(task => {
        const history = ScienceMetrics.taskHistory({
          task, day, shifted, monday,
          from: task.created > oldest ? task.created : oldest,
          planned: k => getPlan(k).has(task.id),
          done: k => satisfiedOn(k, task.id),
          frozen: k => state.kept[k] === 'frozen'
        });
        const month = history.slice(-30);
        const done30 = month.filter(d => d.status === 'done').length;
        const sched30 = done30 + month.filter(d => d.status === 'missed').length;
        const last14 = [...Array(Math.max(0, 14 - history.length)).fill({ status: 'off' }), ...history.slice(-14)];
        const metrics = ScienceMetrics.habitStrength(history.map(d => d.status), task.effort);
        return {
          task,
          ...metrics,
          sched30,
          done30,
          pct30: sched30 ? Math.round((done30 * 100) / sched30) : 0,
          streak: taskStreak(task),
          last14
        };
      });
  }

  function renderWeeklyReview(series, habitStats) {
    const host = $('weeklyReviewCard');
    if (!host) return;
    const rev = ScienceMetrics.weeklyReview(series, firstDay());
    const tracked = habitStats.filter(h => h.scheduled);
    const avgStrength = tracked.length
      ? Math.round(tracked.reduce((s, h) => s + h.strength, 0) / tracked.length)
      : 0;

    const deltaBadge = (delta, unit = '') => {
      if (delta === null || delta === undefined) return node('em', 'deltaPill flat', 'İlk hafta');
      if (delta === 0) return node('em', 'deltaPill flat', 'Aynı');
      return node('em', 'deltaPill ' + (delta > 0 ? 'up' : 'down'), (delta > 0 ? '+' : '−') + Math.abs(delta) + unit);
    };

    const head = node('div', 'between chartHead');
    const titleWrap = node('div');
    titleWrap.append(node('h2', '', 'Haftalık gelişim özeti'), node('small', 'chartSub', rev.pctDelta === null ? 'Bugün hariç son 7 gün' : 'Bugün hariç son 7 gün · önceki 7 günle karşılaştırma'));
    head.append(titleWrap);

    const kpis = node('div', 'reviewGrid');
    const addKpi = (label, val, badge, sub) => {
      const card = node('div', 'reviewKpi');
      const top = node('div', 'between');
      top.append(node('small', '', label), badge);
      card.append(top, node('strong', '', val), node('span', '', sub));
      kpis.append(card);
    };
    addKpi('Görev oranı', rev.pctNow !== null ? '%' + rev.pctNow : '—', deltaBadge(rev.pctDelta, ' p'), rev.keptNow + '/' + (rev.days || 7) + ' gün seriye sayıldı');
    addKpi('Odak süresi', rev.focusNow + ' dk', deltaBadge(rev.focusDelta, ' dk'), rev.focusPrev ? 'Önceki 7 gün ' + rev.focusPrev + ' dk' : 'Hedef ' + readFocusGoal() + ' dk/gün');
    addKpi('Kazanılan XP', String(rev.xpNow), deltaBadge(rev.xpDelta, ' XP'), rev.moodNow ? 'Ort. gün puanı ' + rev.moodNow + '/5' : 'Gün kapanışı ile puanla');
    addKpi('Alışkanlık gücü', '%' + avgStrength, node('em', 'deltaPill ' + (avgStrength >= 55 ? 'up' : 'flat'), ScienceMetrics.stageOf(avgStrength)), tracked.length + ' görevin ortalaması');

    const insight = node('p', 'reviewInsight', rev.note);
    host.replaceChildren(head, kpis, insight);
  }

  function renderMainTrendChart(series90) {
    const host = $('progressTrendCard');
    if (!shown(host)) return;
    const series = series90.slice(-trendRange);
    const meta = {
      pct: { label: 'Tamamlama %', unit: '%', color: '#226646', fill: '#22664622', avgColor: '#84590b', max: 100, ref: streakRule().type === 'percent' ? streakRule().value : null, refLabel: 'Seri hedefi' },
      focus: { label: 'Odak (dk)', unit: ' dk', color: '#285987', fill: '#28598722', avgColor: '#84590b', max: Math.max(readFocusGoal() * 1.25, 30, ...series.map(s => s.focus)), ref: readFocusGoal(), refLabel: 'Günlük hedef' },
      xp: { label: 'Günlük XP', unit: ' XP', color: '#84590b', fill: '#f5c84e38', avgColor: '#226646', max: Math.max(50, ...series.map(s => s.xp)), ref: null, refLabel: '' },
      napoleon: { label: 'Napolyon Puanı', unit: ' p', color: '#754882', fill: '#75488220', avgColor: '#84590b', max: Math.max(100, ...series.map(s => s.napoleon)), ref: typeof rankNow === 'function' ? rankNow().next?.min : null, refLabel: 'Sonraki rütbe' },
      mood: { label: 'Gün Puanı', unit: '/5', color: '#a14434', fill: '#a1443422', avgColor: '#84590b', max: 5, ref: 3, refLabel: 'Orta' }
    }[trendMetric];

    const getVal = row => trendMetric === 'pct' ? row.pct
      : trendMetric === 'focus' ? row.focus
      : trendMetric === 'xp' ? row.xp
      : trendMetric === 'napoleon' ? row.napoleon
      : row.mood;
    const getAvg = row => trendMetric === 'pct' ? row.rollingPct
      : trendMetric === 'focus' ? row.rollingFocus
      : trendMetric === 'xp' ? row.rollingXP
      : null;

    if (trendSelectedIdx < 0 || trendSelectedIdx >= series.length) {
      const match = series.findIndex(s => s.date === selectedDay);
      trendSelectedIdx = match >= 0 ? match : series.length - 1;
    }

    const head = node('div', 'chartHeaderRow');
    const titleGroup = node('div');
    titleGroup.append(node('h2', '', 'Gelişim grafiği'), node('small', 'chartSub', 'Günlük değer ve 7 günlük hareketli ortalama'));
    const rangeWrap = node('div', 'segTabs');
    rangeWrap.setAttribute('role', 'group');
    rangeWrap.setAttribute('aria-label', 'Zaman aralığı');
    for (const r of [14, 30, 90]) {
      const b = node('button', '', r + ' gün');
      b.type = 'button';
      b.setAttribute('aria-pressed', String(trendRange === r));
      b.onclick = () => { trendRange = r; trendSelectedIdx = -1; renderMainTrendChart(series90); };
      rangeWrap.append(b);
    }
    head.append(titleGroup, rangeWrap);

    const metricBar = node('div', 'metricTabs');
    metricBar.setAttribute('role', 'tablist');
    for (const [key, lbl] of [['pct', 'Tamamlama %'], ['focus', 'Odak'], ['xp', 'XP'], ['napoleon', 'Napolyon'], ['mood', 'Ruh Hali']]) {
      const b = node('button', '', lbl);
      b.type = 'button';
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', String(trendMetric === key));
      b.onclick = () => { trendMetric = key; renderMainTrendChart(series90); };
      metricBar.append(b);
    }

    const W = chartWidth(host, 860), H = W < 500 ? 210 : 240, padL = 40, padR = 16, padT = 18, padB = 30;
    const plotW = W - padL - padR, plotH = H - padT - padB;
    const yMax = Math.max(1, meta.max);
    const xAt = i => padL + (series.length === 1 ? plotW / 2 : (i / (series.length - 1)) * plotW);
    const yAt = v => padT + plotH - (Math.max(0, Math.min(yMax, v)) / yMax) * plotH;

    const svg = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, class: 'chartSvg', role: 'img', 'aria-label': meta.label + ' son ' + trendRange + ' gün grafiği' });

    // Horizontal gridlines + Y labels
    const ticks = trendMetric === 'mood' ? [1, 2, 3, 4, 5] : [0, 0.25, 0.5, 0.75, 1].map(f => Math.round(yMax * f));
    for (const tv of ticks) {
      const y = yAt(tv);
      svg.append(svgEl('line', { x1: padL, y1: y, x2: W - padR, y2: y, class: 'gridLine' }));
      svg.append(svgEl('text', { x: padL - 8, y: y + 4, class: 'axisText', 'text-anchor': 'end' }, trendMetric === 'pct' ? '%' + tv : String(tv)));
    }

    // Optional target reference line
    if (meta.ref && meta.ref > 0 && meta.ref <= yMax) {
      const ry = yAt(meta.ref);
      svg.append(svgEl('line', { x1: padL, y1: ry, x2: W - padR, y2: ry, class: 'refLine' }));
    }

    // Bars for daily values (pct, focus, xp) or area+line (napoleon, mood)
    const isLineOnly = trendMetric === 'napoleon' || trendMetric === 'mood';
    if (!isLineOnly) {
      const barW = Math.max(3, Math.min(18, (plotW / series.length) * 0.58));
      series.forEach((row, i) => {
        const v = getVal(row);
        if (v === null || v <= 0) return;
        const x = xAt(i) - barW / 2;
        const y = yAt(v);
        const h = Math.max(2, padT + plotH - y);
        svg.append(svgEl('rect', {
          x: x.toFixed(1), y: y.toFixed(1), width: barW.toFixed(1), height: h.toFixed(1),
          rx: Math.min(4, barW / 2).toFixed(1),
          fill: i === trendSelectedIdx ? meta.color : meta.fill,
          stroke: meta.color,
          'stroke-opacity': i === trendSelectedIdx ? '1' : '0.45',
          'stroke-width': '1'
        }));
      });
    } else {
      const pts = [];
      series.forEach((row, i) => {
        const v = getVal(row);
        if (v !== null) pts.push([xAt(i), yAt(v), i, row]);
      });
      if (pts.length >= 2) {
        const dLine = pts.map((p, idx) => (idx ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
        const dArea = dLine + ` L${pts[pts.length - 1][0].toFixed(1)} ${(padT + plotH).toFixed(1)} L${pts[0][0].toFixed(1)} ${(padT + plotH).toFixed(1)} Z`;
        svg.append(svgEl('path', { d: dArea, fill: meta.fill, stroke: 'none' }));
        svg.append(svgEl('path', { d: dLine, fill: 'none', stroke: meta.color, 'stroke-width': '2.6', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
      }
      for (const [px, py, idx, row] of pts) {
        if ((series.length <= 31 && W / series.length > 14) || idx === trendSelectedIdx || row.napPenalty) {
          svg.append(svgEl('circle', {
            cx: px.toFixed(1), cy: py.toFixed(1),
            r: idx === trendSelectedIdx ? '5.2' : row.napPenalty ? '4' : '2.8',
            fill: row.napPenalty ? '#9b382f' : '#fff',
            stroke: row.napPenalty ? '#9b382f' : meta.color,
            'stroke-width': '2'
          }));
        }
      }
    }

    // Smooth 7-day rolling average line
    const avgPts = [];
    series.forEach((row, i) => {
      const a = getAvg(row);
      if (a !== null) avgPts.push([xAt(i), yAt(a)]);
    });
    if (avgPts.length >= 2) {
      const dAvg = avgPts.map((p, idx) => (idx ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
      svg.append(svgEl('path', { d: dAvg, fill: 'none', stroke: meta.avgColor, 'stroke-width': '2.5', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
    }

    // The label goes over the lines, so that its white edge can keep them apart.
    if (meta.ref && meta.ref > 0 && meta.ref <= yMax)
      svg.append(svgEl('text', { x: padL + 4, y: Math.max(padT + 10, yAt(meta.ref) - 6), class: 'refText' }, meta.refLabel + ' · ' + (trendMetric === 'pct' ? '%' : '') + meta.ref));

    // Selected crosshair marker
    const selRow = series[trendSelectedIdx];
    const selX = xAt(trendSelectedIdx);
    svg.append(svgEl('line', { x1: selX.toFixed(1), y1: padT, x2: selX.toFixed(1), y2: padT + plotH, class: 'crosshair' }));
    const selVal = getVal(selRow);
    if (selVal !== null) {
      svg.append(svgEl('circle', { cx: selX.toFixed(1), cy: yAt(selVal).toFixed(1), r: '5.5', fill: meta.color, stroke: '#fff', 'stroke-width': '2' }));
    }

    // X-axis date ticks (evenly spaced, preventing overlap with the final 'Bugün' tick)
    const lastIdx = series.length - 1;
    const step = Math.max(1, Math.round(lastIdx / (W < 500 ? 3 : 5)));
    const minGap = Math.max(2, Math.ceil(step * 0.65));
    for (let i = 0; i < lastIdx; i += step) {
      if (lastIdx - i < minGap) break;
      svg.append(svgEl('text', { x: xAt(i).toFixed(1), y: H - 8, class: 'axisText', 'text-anchor': i === 0 ? 'start' : 'middle' }, shortDate(series[i].date)));
    }
    svg.append(svgEl('text', { x: xAt(lastIdx).toFixed(1), y: H - 8, class: 'axisText', 'text-anchor': 'end' }, 'Bugün'));

    // Interactive invisible hit bands
    const hitW = plotW / Math.max(1, series.length);
    series.forEach((row, i) => {
      const rect = svgEl('rect', {
        x: Math.max(padL, xAt(i) - hitW / 2).toFixed(1),
        y: padT,
        width: hitW.toFixed(1),
        height: plotH,
        fill: 'transparent',
        stroke: 'none',
        class: 'chartHit'
      });
      rect.addEventListener('pointerenter', e => {
        if (e.pointerType === 'mouse' && trendSelectedIdx !== i) {
          trendSelectedIdx = i;
          renderMainTrendChart(series90);
        }
      });
      rect.addEventListener('click', () => {
        trendSelectedIdx = i;
        renderMainTrendChart(series90);
      });
      svg.append(rect);
    });

    // Legend + Readout footer
    const legend = node('div', 'chartLegend');
    legend.append(
      node('span', '', '● ' + meta.label),
      ...(avgPts.length >= 2 ? [node('span', 'avgLegend', '━ 7g hareketli ortalama')] : [])
    );
    legend.firstChild.style.color = meta.color;

    const readout = node('div', 'chartReadout');
    const valStr = selVal === null ? 'Veri yok'
      : trendMetric === 'pct' ? '%' + selVal + ' (' + selRow.done + '/' + selRow.total + ')'
      : trendMetric === 'mood' ? moods[selVal - 1] + ' (' + selVal + '/5)'
      : trendMetric === 'napoleon' ? selVal + ' puan · ' + (selRow.napRank || 'Teğmen')
      : selVal + meta.unit;
    const avgVal = getAvg(selRow);
    const avgStr = avgVal !== null ? ' · 7g ort: ' + (trendMetric === 'pct' ? '%' + avgVal : avgVal + meta.unit) : '';
    const info = node('span', '', shortDate(selRow.date) + ' · ' + valStr + avgStr);
    const jump = node('button', 'jumpDayBtn', 'Gün detayına git →');
    jump.type = 'button';
    jump.onclick = () => {
      selectHistoryDay(selRow.date);
      showDayDetail();
    };
    readout.append(info, jump);

    const hasAnyData = series.some(r => {
      const v = getVal(r);
      return v !== null && v > 0;
    });
    const emptyNote = !hasAnyData
      ? node('p', 'chartEmptyNote', trendMetric === 'mood'
          ? 'Gün kapanışında ("Günü kapat") gününü puanladıkça ruh hali grafiğin burada çizilir.'
          : 'Görev ve odak seanslarını kaydettikçe gelişim eğrin burada oluşur.')
      : null;

    host.replaceChildren(head, metricBar, svg, ...(emptyNote ? [emptyNote] : []), legend, readout);
  }

  function renderWeekdayCard(series60) {
    const host = $('weekdayChartCard');
    if (!shown(host)) return;
    const pat = ScienceMetrics.weekdayPattern(series60, weekday);
    const head = node('div', 'between chartHead');
    const titleWrap = node('div');
    titleWrap.append(node('h2', '', 'Haftanın günleri ritmi'), node('small', 'chartSub', 'Son 60 günün ortalaması, bugün hariç'));
    const toggle = node('div', 'segTabs');
    for (const [m, lbl] of [['pct', 'Görev %'], ['focus', 'Odak dk']]) {
      const b = node('button', '', lbl);
      b.type = 'button';
      b.setAttribute('aria-pressed', String(weekdayMode === m));
      b.onclick = () => { weekdayMode = m; renderWeekdayCard(series60); };
      toggle.append(b);
    }
    head.append(titleWrap, toggle);

    const maxFocus = Math.max(readFocusGoal(), 15, ...pat.days.map(d => d.avgFocus));
    const bars = node('div', 'weekdayBars');
    for (const d of pat.days) {
      const isPct = weekdayMode === 'pct';
      const val = isPct ? d.avgPct : d.avgFocus;
      const ratio = val === null ? 0 : isPct ? val / 100 : val / maxFocus;
      const col = node('div', 'wdCol' + (isPct && pat.best?.day === d.day ? ' best' : isPct && pat.weak?.day === d.day && pat.weak.avgPct < pat.best.avgPct - 8 ? ' weak' : ''));
      const track = node('div', 'wdTrack');
      const fill = node('div', 'wdFill');
      fill.style.height = Math.max(val ? 6 : 0, Math.round(ratio * 100)) + '%';
      track.append(fill);
      col.append(
        node('b', '', val === null ? '—' : isPct ? '%' + val : String(val)),
        track,
        node('small', '', d.label)
      );
      col.title = d.label + ' · ' + (d.avgPct !== null ? '%' + d.avgPct + ' görev' : 'veri yok') + ' · ' + d.avgFocus + ' dk odak';
      bars.append(col);
    }

    let summary = 'Her haftanın günü için en az üç gün veri biriktikçe güçlü ve zayıf günlerin burada belirginleşir.';
    if (pat.best && pat.weak && pat.best.day !== pat.weak.day) {
      const gap = pat.best.avgPct - pat.weak.avgPct;
      summary = gap >= 12
        ? 'En güçlü günün ' + weekdayNames[pat.best.day] + ' (%' + pat.best.avgPct + '), en zayıf günün ' + weekdayNames[pat.weak.day] + ' (%' + pat.weak.avgPct + '). ' + weekdayNames[pat.weak.day] + ' listesini kısaltmayı dene.'
        : 'Haftanın günleri arasında belirgin bir fark yok (en yüksek ' + weekdayNames[pat.best.day] + ' %' + pat.best.avgPct + ', en düşük ' + weekdayNames[pat.weak.day] + ' %' + pat.weak.avgPct + ').';
    }
    host.replaceChildren(head, bars, node('p', 'chartFoot', summary));
  }

  function renderObstacleCard() {
    const host = $('obstacleChartCard');
    if (!shown(host)) return;
    const info = ScienceMetrics.obstacleAnalysis(getCtx(), 60);
    const head = node('div', 'between chartHead');
    head.append(node('h2', '', 'Engellerin'), node('small', 'chartSub', 'Son 60 gün · Günü kapat kayıtları'));

    if (!info.totalBlocks) {
      host.replaceChildren(head, node('p', 'chartFoot', 'Akşamları “Günü kapat” adımında seni en çok neyin engellediğini işaretledikçe burada engel dağılımın görünür.'));
      return;
    }

    const list = node('div', 'obstacleBars');
    for (const item of info.ranked) {
      const row = node('div', 'obsRow');
      const top = node('div', 'between');
      top.append(node('strong', '', item.label), node('span', '', item.count + ' kez · %' + item.share));
      const track = node('div', 'obsTrack');
      const fill = node('div', 'obsFill');
      fill.style.width = Math.max(6, item.share) + '%';
      track.append(fill);
      row.append(top, track);
      list.append(row);
    }

    const children = [head, list];
    if (info.ranked[0]?.tip) {
      const tipBox = node('div', 'obsTip');
      tipBox.append(node('b', '', 'En sık engelin için hazır plan · ' + info.ranked[0].label), node('p', '', '“' + info.ranked[0].tip + '”'));
      children.push(tipBox);
    }
    if (info.copingCompare) {
      const c = info.copingCompare;
      const diff = c.withPlan - c.withoutPlan;
      const cmp = node('p', 'chartFoot',
        'Akşam engeline çözüm yazdıktan sonraki günlerde görevlerin %' + c.withPlan + ' kadarı bitti (' + c.nWith + ' gün). Günü kapatmadığın akşamların ertesinde bu oran %' + c.withoutPlan + ' (' + c.nWithout + ' gün). ' +
        (Math.abs(diff) < 5 ? 'Arada kayda değer bir fark yok.' : 'Fark, planın işe yaradığını kanıtlamaz: günü kapattığın dönemler zaten daha düzenli olabilir.'));
      children.push(cmp);
    }
    host.replaceChildren(...children);
  }

  function renderSkillRadarAndMomentum() {
    const host = $('skillAnalyticsCard');
    if (!shown(host)) return;
    const analysis = ScienceMetrics.skillAnalysis(getCtx(), 30);
    const items = analysis.items;
    const useRecent = radarMode === 'recent';
    const balance = useRecent ? analysis.balanceRecent : analysis.balanceAll;
    const vals = items.map(x => (useRecent ? x.recentXP : x.totalXP));
    const maxVal = Math.max(10, ...vals);

    const head = node('div', 'between chartHead');
    const titleWrap = node('div');
    titleWrap.append(
      node('h2', '', 'Yetenek dengesi ve ivmesi'),
      node('small', 'chartSub', 'Denge endeksi: %' + balance + (analysis.strongest ? ' · En güçlü: ' + analysis.strongest.name : ''))
    );
    const toggle = node('div', 'segTabs');
    for (const [m, lbl] of [['all', 'Tüm zamanlar'], ['recent', 'Son 30 gün']]) {
      const b = node('button', '', lbl);
      b.type = 'button';
      b.setAttribute('aria-pressed', String(radarMode === m));
      b.onclick = () => { radarMode = m; renderSkillRadarAndMomentum(); };
      toggle.append(b);
    }
    head.append(titleWrap, toggle);

    // Crisp HiDPI SVG radar
    const W = chartWidth(host, 420), cx = W / 2, R = Math.min(104, (W / 2 - 88) / 0.866 - 14), H = Math.round(R * 2 + 92), cy = H / 2;
    const svg = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, class: 'radarSvg', role: 'img', 'aria-label': items.map((x, i) => x.name + ' ' + vals[i] + ' XP').join(', ') });
    const pt = (i, r) => [cx + r * Math.sin((i * Math.PI) / 3), cy - r * Math.cos((i * Math.PI) / 3)];

    for (let ring = 1; ring <= 4; ring++) {
      const r = (R * ring) / 4;
      const pts = items.map((_, i) => pt(i, r).map(n => n.toFixed(1)).join(',')).join(' ');
      svg.append(svgEl('polygon', { points: pts, fill: ring === 4 ? '#fffdf7' : 'none', stroke: '#dfd5c0', 'stroke-width': ring === 4 ? '1.4' : '1' }));
    }
    items.forEach((_, i) => {
      const [x, y] = pt(i, R);
      svg.append(svgEl('line', { x1: cx, y1: cy, x2: x.toFixed(1), y2: y.toFixed(1), stroke: '#e6decd', 'stroke-width': '1' }));
    });

    const dataPts = items.map((_, i) => pt(i, (R * vals[i]) / maxVal).map(n => n.toFixed(1)).join(',')).join(' ');
    svg.append(svgEl('polygon', { points: dataPts, fill: '#f5c84e52', stroke: '#a9740c', 'stroke-width': '2.4', 'stroke-linejoin': 'round' }));

    items.forEach((item, i) => {
      const [px, py] = pt(i, (R * vals[i]) / maxVal);
      svg.append(svgEl('circle', { cx: px.toFixed(1), cy: py.toFixed(1), r: '4.5', fill: item.color, stroke: '#fff', 'stroke-width': '1.6' }));
      const [lx, ly] = pt(i, R + (i % 3 ? 14 : 26));
      const anchor = Math.abs(lx - cx) < 12 ? 'middle' : lx > cx ? 'start' : 'end';
      svg.append(svgEl('text', { x: lx.toFixed(1), y: (ly - 3).toFixed(1), 'text-anchor': anchor, class: 'radarLbl', fill: item.color }, item.name));
      svg.append(svgEl('text', { x: lx.toFixed(1), y: (ly + 12).toFixed(1), 'text-anchor': anchor, class: 'radarVal' }, vals[i] + ' XP · Sv.' + item.level));
    });

    // Momentum bars alongside radar
    const bars = node('div', 'skillMomList');
    const maxRecent = Math.max(10, ...items.map(x => x.recentXP));
    for (const item of items) {
      const row = node('div', 'skillMomRow');
      const top = node('div', 'between');
      const name = node('strong', '', item.name + ' · Sv. ' + item.level);
      name.style.color = item.color;
      top.append(name, node('span', '', '+' + item.recentXP + ' XP (30g) · ' + item.totalXP + ' toplam'));
      const track = node('div', 'obsTrack');
      const fill = node('div', 'obsFill');
      fill.style.width = (item.recentXP ? Math.max(5, Math.round((item.recentXP / maxRecent) * 100)) : 0) + '%';
      fill.style.background = item.color;
      track.append(fill);
      row.append(top, track);
      bars.append(row);
    }

    const layout = node('div', 'skillSplit');
    layout.append(svg, bars);
    host.replaceChildren(head, layout);
  }

  function renderHabitStrengthList(habitStats) {
    const host = $('taskStats');
    if (!shown(host)) return;
    if (!habitStats.length) {
      host.replaceChildren(node('p', '', 'İstatistik için önce tekrarlayan bir görev ekle.'));
      return;
    }

    const controls = node('div', 'habitSortRow');
    controls.append(node('small', 'chartSub', habitStats.length + ' yinelenen görev · noktalar son 14 gün'));
    const tabs = node('div', 'segTabs');
    for (const [id, lbl] of [['weak', 'En zayıf'], ['strong', 'En güçlü'], ['name', 'İsim']]) {
      const b = node('button', '', lbl);
      b.type = 'button';
      b.setAttribute('aria-pressed', String(habitSort === id));
      b.onclick = () => { habitSort = id; renderHabitStrengthList(habitStats); };
      tabs.append(b);
    }
    controls.append(tabs);

    const sorted = [...habitStats].sort((a, b) => {
      if (habitSort === 'strong') return b.strength - a.strength || b.pct30 - a.pct30;
      if (habitSort === 'name') return a.task.name.localeCompare(b.task.name, 'tr');
      return !a.scheduled - !b.scheduled || a.strength - b.strength || a.pct30 - b.pct30;
    });

    const grid = node('div', 'habitGrid');
    for (const h of habitAll ? sorted : sorted.slice(0, HABITS_SHOWN)) {
      const card = node('div', 'habitRowCard');
      const top = node('div', 'habitRowTop');
      const icon = node('canvas');
      icon.setAttribute('aria-hidden', 'true');
      QuestArt.icon(icon, h.task.icon);
      const info = node('div', 'habitRowInfo');
      const titleLine = node('div', 'between');
      titleLine.append(
        node('strong', '', h.task.name),
        node('span', 'habitStrengthPill ' + (h.strength >= 85 ? 'high' : h.strength >= 25 ? 'mid' : 'low'),
          'Güç %' + h.strength + (h.trend === 'up' ? ' ↑' : h.trend === 'down' ? ' ↓' : ''))
      );
      const metaLine = node('div', 'habitMetaLine');
      metaLine.append(
        node('span', '', h.sched30 ? '30 günde ' + h.done30 + '/' + h.sched30 + ' · %' + h.pct30 : 'Henüz biten planlı gün yok'),
        node('span', '', h.stage + (h.streak >= 2 ? ' · 🔥 ' + h.streak : ''))
      );
      info.append(titleLine, metaLine);
      top.append(icon, info);

      const spark = node('div', 'spark14');
      spark.setAttribute('aria-label', 'Son 14 gün durumu');
      for (const d of h.last14) {
        const dot = node('i', 'sp-' + d.status);
        if (d.date) dot.title = shortDate(d.date) + ' · ' + ({ done: 'Tamamlandı', missed: 'Yapılmadı', frozen: 'Korundu', pending: 'Bugün açık', off: 'Plan dışı' }[d.status] || '');
        spark.append(dot);
      }

      const bar = node('progress');
      bar.max = 100;
      bar.value = h.strength;
      bar.setAttribute('aria-label', h.task.name + ' alışkanlık gücü');

      card.append(top, spark, bar);
      grid.append(card);
    }

    const more = node('button', 'secondary habitMore', habitAll ? 'Daha az göster' : 'Tümünü göster (' + sorted.length + ')');
    more.type = 'button';
    more.hidden = sorted.length <= HABITS_SHOWN;
    more.onclick = () => {
      habitAll = !habitAll;
      renderHabitStrengthList(habitStats);
      host.querySelector('.habitMore').focus({ preventScroll: habitAll });
    };
    host.replaceChildren(controls, grid, more);
  }

  // Character tab: 30-day Napoleon Discipline Trend Sparkline + Skill Balance bar
  function renderCharacterCharts() {
    if ($('character').hidden) return;
    const napWrap = $('napoleonTrendWrap');
    if (shown(napWrap) && typeof napoleonHistory === 'function') {
      const hist = napoleonHistory(30);
      const st = rankNow();
      const maxS = Math.max(st.next ? st.next.min : 100, ...hist.map(h => h.score), 60);
      const minS = Math.max(0, Math.min(...hist.map(h => h.score)) - 10);
      const span = Math.max(20, maxS - minS);
      const W = chartWidth(napWrap, 860), H = 94, padX = 8, padY = 12;
      const svg = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, class: 'miniTrendSvg', role: 'img', 'aria-label': 'Son 30 gün Napolyon disiplin puanı grafiği' });
      if (st.next && st.next.min <= maxS) {
        const ry = padY + ((maxS - st.next.min) / span) * (H - padY * 2);
        svg.append(svgEl('line', { x1: padX, y1: ry.toFixed(1), x2: W - padX, y2: ry.toFixed(1), class: 'refLine' }));
      }
      const pts = hist.map((h, i) => [
        padX + (i / Math.max(1, hist.length - 1)) * (W - padX * 2),
        padY + ((maxS - h.score) / span) * (H - padY * 2)
      ]);
      const dLine = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
      const dArea = dLine + ` L${pts[pts.length - 1][0].toFixed(1)} ${H - 6} L${pts[0][0].toFixed(1)} ${H - 6} Z`;
      svg.append(svgEl('path', { d: dArea, fill: '#f5c84e30', stroke: 'none' }));
      svg.append(svgEl('path', { d: dLine, fill: 'none', stroke: '#84590b', 'stroke-width': '2.3', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }));
      const lastPt = pts[pts.length - 1];
      svg.append(svgEl('circle', { cx: lastPt[0].toFixed(1), cy: lastPt[1].toFixed(1), r: '4.5', fill: '#84590b', stroke: '#fff', 'stroke-width': '1.6' }));

      const delta30 = hist[hist.length - 1].score - hist[0].score;
      const head = node('div', 'between miniTrendHead');
      head.append(
        node('small', '', 'Son 30 gün' + (st.next ? ' · kesikli çizgi ' + st.next.name + ' (' + st.next.min + ')' : '')),
        node('b', delta30 > 0 ? 'up' : delta30 < 0 ? 'down' : '', (delta30 > 0 ? '+' : delta30 < 0 ? '−' : '') + Math.abs(delta30) + ' puan')
      );
      napWrap.replaceChildren(head, svg);
    }

    const balWrap = $('skillBalanceStrip');
    if (balWrap) {
      const sk = ScienceMetrics.skillAnalysis(getCtx(), 30);
      const head = node('div', 'between');
      head.append(
        node('strong', '', 'Yetenek dengesi · %' + sk.balanceAll),
        node('small', '', sk.recentSum ? 'Son 30 günde +' + sk.recentSum + ' XP' : 'Görev yaptıkça dolar')
      );
      const strip = node('div', 'balanceBar');
      for (const item of sk.items) {
        const seg = node('span');
        const share = sk.totalSum ? (item.totalXP / sk.totalSum) * 100 : 100 / sk.items.length;
        seg.style.width = share.toFixed(2) + '%';
        seg.style.background = item.color;
        seg.style.opacity = sk.totalSum ? '1' : '0.25';
        seg.title = item.name + ': ' + item.totalXP + ' XP (Sv. ' + item.level + ')';
        strip.append(seg);
      }
      balWrap.replaceChildren(head, strip);
    }
  }

  // Battle tab: Cumulative Boss-Kill Pace Chart + 8-Week Boss History
  function renderBattleCharts() {
    if ($('battle').hidden) return;
    const host = $('battleHistoryChart');
    if (!host) return;
    const w = monday(day);
    const daily = Array.from({ length: 7 }, (_, i) => {
      const k = shifted(w, i);
      const sum = Object.keys(state.days[k] || {}).reduce((n, id) => n + hitValue(k, id), 0);
      return { key: k, label: ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'][i], sum, future: k > day };
    });
    let cum = 0;
    daily.forEach(d => { if (!d.future) { cum += d.sum; d.cum = cum; } else d.cum = null; });

    // Cumulative damage against an even pace to the enemy's full health.
    const max = bossHp(w);
    const W = chartWidth(host, 860), H = 164, padL = 42, padR = 14, padT = 16, padB = 26;
    const plotW = W - padL - padR, plotH = H - padT - padB;
    const maxY = Math.max(max, cum);
    const xAt = i => padL + (i / 6) * plotW;
    const yAt = v => padT + plotH - (Math.min(maxY, v) / maxY) * plotH;

    const svg = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, class: 'chartSvg', role: 'img', 'aria-label': 'Haftalık toplam boss hasarı ve hedef tempo grafiği' });
    // The middle step would run into the others once the damage is far above the health.
    for (const tv of cum > max * 2 ? [0, max, cum] : [0, max / 2, max]) {
      const y = yAt(tv);
      svg.append(svgEl('line', { x1: padL, y1: y, x2: W - padR, y2: y, class: tv === max ? 'refLine' : 'gridLine' }));
      svg.append(svgEl('text', { x: padL - 7, y: y + 4, class: 'axisText', 'text-anchor': 'end' }, String(tv)));
    }
    svg.append(svgEl('line', {
      x1: xAt(0), y1: yAt(max / 7),
      x2: xAt(6), y2: yAt(max),
      stroke: '#b69c6b', 'stroke-dasharray': '4 4', 'stroke-width': '1.6'
    }));
    const pts = daily.map((d, i) => d.cum !== null ? [xAt(i), yAt(d.cum)] : null).filter(Boolean);
    if (pts.length) {
      const dLine = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
      if (pts.length >= 2) {
        const dArea = dLine + ` L${pts[pts.length - 1][0].toFixed(1)} ${padT + plotH} L${pts[0][0].toFixed(1)} ${padT + plotH} Z`;
        svg.append(svgEl('path', { d: dArea, fill: '#cf645222', stroke: 'none' }));
        svg.append(svgEl('path', { d: dLine, fill: 'none', stroke: '#b84b3a', 'stroke-width': '2.6', 'stroke-linecap': 'round' }));
      }
      pts.forEach(p => svg.append(svgEl('circle', { cx: p[0].toFixed(1), cy: p[1].toFixed(1), r: '4', fill: '#b84b3a', stroke: '#fff', 'stroke-width': '1.5' })));
    }
    daily.forEach((d, i) => {
      svg.append(svgEl('text', { x: xAt(i), y: H - 6, class: 'axisText', 'text-anchor': 'middle' }, d.label));
    });

    // 8-week boss damage history
    const hist = ScienceMetrics.bossHistory(getCtx(), 8);
    // Every week has its own enemy health, so bars show the share of it. A long lead is cut off.
    const top = Math.min(1.5, Math.max(1, ...hist.map(h => h.damage / h.hp)));
    const weekGrid = node('div', 'bossWeekHistory');
    for (const item of hist) {
      const col = node('div', 'bwCol' + (item.won ? ' won' : '') + (item.current ? ' now' : ''));
      const track = node('div', 'bwTrack');
      const refLine = node('i', 'bwRef');
      refLine.style.bottom = Math.round(100 / top) + '%';
      const fill = node('div', 'bwFill');
      fill.style.height = (item.damage ? Math.max(5, Math.min(100, Math.round((item.damage / item.hp / top) * 100))) : 0) + '%';
      track.append(refLine, fill);
      col.append(node('b', '', item.damage ? String(item.damage) : '·'), track, node('small', '', item.current ? 'Bu hf' : shortDate(item.start)));
      col.title = shortDate(item.start) + ' · ' + item.bossName + ' · ' + item.damage + ' / ' + item.hp + ' HP' + (item.won ? ' (Zafer)' : '');
      weekGrid.append(col);
    }

    const head1 = node('div', 'boxHead');
    head1.append(node('h2', '', 'Hasar temposu'), node('span', '', cum >= max ? 'Düşman yenildi' : 'Kesikli çizgi eşit tempo'));
    const head2 = node('div', 'boxHead');
    head2.style.marginTop = '14px';
    head2.append(node('h2', '', 'Son 8 hafta'), node('span', '', hist.filter(h => h.won).length + ' / 8 zafer'));
    host.replaceChildren(head1, svg, head2, weekGrid);
  }

  // Daily tab: a short note after days that missed the streak goal.
  function renderDailyRecovery(series) {
    const banner = $('recoveryBanner');
    if (!banner) return;
    const missed = ScienceMetrics.missedRun(series);
    banner.hidden = !missed || dayGoal().met || dayGoal().free;
    if (!banner.hidden) {
      $('recoveryTitle').textContent = missed === 1 ? 'Dün seri hedefi tutmadı' : 'Son ' + (missed > 12 ? '12+' : missed) + ' gün seri hedefi tutmadı';
      $('recoveryText').textContent = missed === 1
        ? 'Tek bir aksama alışkanlık oluşumunu ölçülebilir biçimde değiştirmiyor. Bugün kolay bir görevle devam et.'
        : 'Sık aksama alışkanlığı zayıflatır. Tek bir kolay görevle başla. Hedef sana yüksek geliyorsa seri hedefini düşür.';
      const btn = $('recoveryAction');
      // A day lost to illness is no lapse. It can be written off as leave.
      $('recoverySick').hidden = false;
      if (btn) btn.onclick = () => {
        const easy = todayTasks().filter(t => !isTaskSatisfied(t)).sort((a, b) => (a.effort === 'easy' ? 0 : 1) - (b.effort === 'easy' ? 0 : 1))[0];
        if (easy) showSingle(easy.id);
      };
    }
  }

  // Shop tab: Savings ETA based on 14-day average daily gold earned
  function renderShopEta(series) {
    const eta = $('savingsEta');
    if (!eta || $('shop').hidden) return;
    const goalSelect = $('saveFor');
    if (!goalSelect || !goalSelect.value) { eta.hidden = true; return; }
    const maxVal = Number($('savingProgress')?.max || 0);
    const curVal = Number($('savingProgress')?.value || 0);
    const left = Math.max(0, maxVal - curVal);
    if (!left) { eta.hidden = true; return; }
    const avg = ScienceMetrics.averageDailyGold(ScienceMetrics.finishedDays(series, firstDay()), 14);
    if (!avg || avg <= 0) {
      eta.hidden = true;
      return;
    }
    const daysNeed = Math.max(1, Math.ceil(left / avg));
    eta.textContent = 'Son 14 gün ortalaman günde ~' + avg + ' altın · Bu tempoyla yaklaşık ' + daysNeed + ' günde ulaşırsın.';
    eta.hidden = false;
  }

  // Cloud tab: Storage & Backup Health summary
  function renderStorageHealth() {
    const box = $('storageHealth');
    if (!box || $('cloudPage').hidden) return;
    let questKB = 0, campKB = 0, napKB = 0;
    try {
      questKB = Math.round((localStorage.getItem(KEY) || '').length / 1024);
      campKB = Math.round((localStorage.getItem('lifequest.camp.v1') || '').length / 1024);
      napKB = Math.round((localStorage.getItem('napoleon.sim.v1') || '').length / 1024);
    } catch {}
    const totalSyncKB = questKB + napKB;
    const pct = Math.min(100, Math.round((totalSyncKB / 1416) * 100));
    box.replaceChildren(
      node('span', '', 'Eşitlenen veri: ' + totalSyncKB + ' KB / 1.4 MB (%' + pct + ')'),
      node('span', '', 'Bu cihazdaki odak notları: ' + campKB + ' KB')
    );
  }

  function renderAllHistoryAnalytics() {
    if ($('historyPage').hidden) return;
    const series90 = ScienceMetrics.buildSeries(getCtx(), 90);
    const habitStats = buildTaskHabitStats();
    renderWeeklyReview(series90, habitStats);
    renderMainTrendChart(series90);
    renderWeekdayCard(ScienceMetrics.finishedDays(series90, firstDay()).slice(-60));
    renderObstacleCard();
    renderSkillRadarAndMomentum();
    renderHabitStrengthList(habitStats);
  }

  function renderCrossTabAnalytics() {
    const series = ScienceMetrics.buildSeries(getCtx(), 15);
    renderDailyRecovery(series);
    renderCharacterCharts();
    renderBattleCharts();
    renderShopEta(series);
    renderStorageHealth();
  }

  // Charts are drawn at the width of the screen, so turning the phone redraws them.
  let drawnAt = innerWidth;
  window.addEventListener('resize', () => {
    if (innerWidth === drawnAt) return;
    drawnAt = innerWidth;
    renderCharacterCharts();
    renderBattleCharts();
    renderAllHistoryAnalytics();
  });
  window.addEventListener('sectionchange', renderCharacterCharts);
  window.addEventListener('historyrender', renderAllHistoryAnalytics);
  window.addEventListener('questrender', renderCrossTabAnalytics);
  window.addEventListener('hashchange', renderCrossTabAnalytics);

  renderCrossTabAnalytics();
  renderAllHistoryAnalytics();
})();
