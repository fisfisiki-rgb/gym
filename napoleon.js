'use strict';

// Napoleon Bonaparte discipline & rank progression.
// Purely derived from state.kept, state.bonuses, state.days, state.tasks, and dayGoal()
// so cloud sync and existing backups remain 100% compatible.
// Climbing is intentionally harder than falling, and missing creatine or tooth brushing
// on a past due day drops 1 full rank each (even on a kept or frozen day).
const NAPOLEON_RANKS = [
  {id:'tegmen',name:'Teğmen',fr:'Sous-Lieutenant',era:'1785 · Topçu Okulu',min:0,uniform:0,motto:'Her imparatorluk ilk disiplinli günle başlar.'},
  {id:'ustegmen',name:'Üsteğmen',fr:'Lieutenant',era:'1791 · Garnizon',min:60,uniform:0,motto:'İlk terfi! Düzenin fark edilmeye başladı.'},
  {id:'yuzbasi',name:'Yüzbaşı',fr:'Capitaine',era:'1792 · Bölük Komutanı',min:140,uniform:1,motto:'Artık bir bölüğe komuta edecek iraden var.'},
  {id:'binbasi',name:'Binbaşı',fr:'Chef de Bataillon',era:'1793 · Toulon',min:240,uniform:1,motto:'Toulon surları disiplinle düşer.'},
  {id:'yarbay',name:'Yarbay',fr:'Lieutenant-Colonel',era:'1793 · Kurmay',min:360,uniform:2,motto:'Kararlılığın seni üst subaylığa taşıdı.'},
  {id:'albay',name:'Albay',fr:'Colonel',era:'1793 · Alay Komutanı',min:500,uniform:2,motto:'Alayın gözü sende; tempo düşmemeli.'},
  {id:'tuggeneral',name:'Tuğgeneral',fr:'Général de Brigade',era:'1793 · Generallik',min:660,uniform:3,motto:'Genç yaşta general apoleti takıldı!'},
  {id:'tumgeneral',name:'Tümgeneral',fr:'Général de Division',era:'1795 · Tümen',min:840,uniform:3,motto:'Sarsılmaz düzenin orduları harekete geçiriyor.'},
  {id:'korgeneral',name:'Korgeneral',fr:'Général de Corps',era:'1796 · İtalya Seferi',min:1040,uniform:4,motto:'Hız, odak ve disiplin zaferi getirir.'},
  {id:'orgeneral',name:'Orgeneral',fr:'Général en Chef',era:'1797 · Başkomutan',min:1260,uniform:4,motto:'Orduların başkomutanı olarak zirveye yakınsın.'},
  {id:'maresal',name:'Mareşal',fr:'Maréchal d’Empire',era:'Büyük Ordu',min:1510,uniform:5,motto:'Mareşal asası yalnızca en istikrarlı olanlara verilir.'},
  {id:'baskonsul',name:'Başkonsül',fr:'Premier Consul',era:'1799 · Konsüllük',min:1800,uniform:6,motto:'Devletin dizginleri elinde; taca bir adım kaldı.'},
  {id:'imparator',name:'İmparator',fr:'Empereur des Français',era:'1804 · Notre-Dame',min:2150,uniform:7,motto:'Mutlak disiplin. Taç senin, ama korumak için düzeni bırakma!'}
];

const NAPOLEON_KEY = 'lifequest.napoleon.rank';

const trLower = s => String(s || '').toLocaleLowerCase('tr-TR');
const isCreatineTask = t => Boolean(t && (t.id === 'creatine' || /kreatin|creatine/.test(trLower(t.name))));
const isTeethTask = t => Boolean(t && (t.id === 'teeth' || /diş.*fırça|diş.*firca|dis.*firca|fırçala|dişlerini|(?<![a-zçğıöşü])diş(?![a-zçğıöşü])/.test(trLower(t.name))));

function taskDueOn(t, k) {
  const created = t.created || '2000-01-01';
  if (k < created) return false;
  if (state.plans?.[k]) return state.plans[k].includes(t.id);
  return typeof runsOn === 'function' ? runsOn(t, k) : true;
}

function redlineMissedOn(tasks, k) {
  return tasks.some(t => taskDueOn(t, k)) && !tasks.some(t => state.days?.[k]?.[t.id]);
}

function ensureRedlineTask(kind) {
  if (typeof state === 'undefined' || !state) return;
  if (kind === 'creatine' && !state.tasks.some(isCreatineTask)) {
    state.tasks.push({
      id: 'creatine', time: '17:00', name: 'Kreatin al', icon: 'potion',
      gold: 10, skill: 'power', effort: 'easy', target: 1, created: day
    });
    if (typeof save === 'function') save();
    if (typeof toast === 'function') toast('Kreatin al görevlere eklendi');
  } else if (kind === 'teeth' && !state.tasks.some(isTeethTask)) {
    state.tasks.push({
      id: 'teeth', time: '22:30', name: 'Dişlerini fırçala', icon: 'heart',
      gold: 5, skill: 'health', effort: 'easy', target: 2, created: day
    });
    if (typeof save === 'function') save();
    if (typeof toast === 'function') toast('Dişlerini fırçala görevlere eklendi');
  }
}

function rankForScore(score) {
  let index = 0;
  for (let i = 0; i < NAPOLEON_RANKS.length; i++) {
    if (score >= NAPOLEON_RANKS[i].min) index = i;
  }
  return {
    index,
    rank: NAPOLEON_RANKS[index],
    next: NAPOLEON_RANKS[index + 1] || null
  };
}

function napoleonStatus() {
  if (typeof state === 'undefined' || !state || typeof day !== 'string') {
    const base = rankForScore(0);
    return {
      score: 0, rank: base.rank, index: 0, next: base.next,
      bestIndex: 0, bestRank: base.rank, todayGain: 0, todayMet: false,
      lastDelta: 0, streakDays: 0, missedDays: 0, progressPct: 0,
      redlines: {
        creatine: {exists: false, doneToday: false},
        teeth: {exists: false, doneToday: false}
      },
      lastPenalty: null
    };
  }
  const creatineTasks = (state.tasks || []).filter(isCreatineTask);
  const teethTasks = (state.tasks || []).filter(isTeethTask);
  const redlines = {
    creatine: {
      exists: creatineTasks.length > 0,
      doneToday: creatineTasks.some(t => Boolean(state.days?.[day]?.[t.id]))
    },
    teeth: {
      exists: teethTasks.length > 0,
      doneToday: teethTasks.some(t => Boolean(state.days?.[day]?.[t.id]))
    }
  };
  const todayMet = typeof dayGoal === 'function' ? dayGoal().met : false;
  const pastKeys = [
    ...Object.keys(state.kept || {}),
    ...Object.keys(state.days || {})
  ].filter(k => k <= day).sort();

  if (!pastKeys.length && !todayMet) {
    const base = rankForScore(0);
    return {
      score: 0, rank: base.rank, index: 0, next: base.next,
      bestIndex: 0, bestRank: base.rank, todayGain: 0, todayMet: false,
      lastDelta: 0, streakDays: 0, missedDays: 0, progressPct: 0,
      redlines, lastPenalty: null
    };
  }

  const floor = typeof shifted === 'function' ? shifted(day, -365) : day;
  const firstKey = pastKeys.length ? (pastKeys[0] < floor ? floor : pastKeys[0]) : day;
  const cur = new Date(firstKey + 'T12:00');
  let score = 0, bestScore = 0, run = 0, missed = 0, lastDelta = 0, todayGain = 0;
  let lastPenalty = null;

  while (true) {
    const k = typeof calendarKey === 'function' ? calendarKey(cur) : day;
    if (k > day) break;

    let dayDelta = 0;
    const dayReasons = [];

    const dropOneRank = reason => {
      const curIdx = rankForScore(score).index;
      const before = score;
      score = curIdx > 0 ? NAPOLEON_RANKS[curIdx - 1].min : 0;
      dayDelta += (score - before);
      dayReasons.push(reason);
    };

    if (k === day) {
      if (todayMet) {
        run++;
        missed = 0;
        const gain = 10 + Math.min(6, Math.floor((run - 1) / 2)) + (state.bonuses?.[k] ? 5 : 0);
        score += gain;
        todayGain = gain;
        dayDelta = gain;
        lastDelta = dayDelta;
      }
      // Today still in progress: no daily or red-line penalty until the day closes.
    } else {
      const v = state.kept?.[k];
      if (v === true) {
        run++;
        missed = 0;
        const gain = 10 + Math.min(6, Math.floor((run - 1) / 2)) + (state.bonuses?.[k] ? 5 : 0);
        score += gain;
        dayDelta += gain;
      } else if (v === 'free' || v === 'frozen') {
        missed = 0;
      } else {
        run = 0;
        missed++;
        const loss = Math.min(95, 15 + missed * 20);
        const before = score;
        score = Math.max(0, score - loss);
        dayDelta += (score - before);
      }

      // Guaranteed red-line rank drops (evaluated even if kept[k] is true or frozen).
      if (creatineTasks.length && redlineMissedOn(creatineTasks, k)) {
        dropOneRank('Kreatin alınmadı (−1 rütbe)');
      }
      if (teethTasks.length && redlineMissedOn(teethTasks, k)) {
        dropOneRank('Diş fırçalanmadı (−1 rütbe)');
      }
      if (dayReasons.length) {
        run = 0;
        lastPenalty = {date: k, reasons: dayReasons};
      }
      lastDelta = dayDelta;
    }

    if (score > bestScore) bestScore = score;
    cur.setDate(cur.getDate() + 1);
  }

  const {index, rank, next} = rankForScore(score);
  const best = rankForScore(bestScore);
  const progressPct = next
    ? Math.max(0, Math.min(100, Math.round((score - rank.min) / (next.min - rank.min) * 100)))
    : 100;

  return {
    score, rank, index, next,
    bestIndex: best.index, bestRank: best.rank,
    todayGain, todayMet, lastDelta,
    streakDays: run, missedDays: missed, progressPct,
    redlines, lastPenalty
  };
}

function renderNapoleon() {
  const st = napoleonStatus();
  const total = NAPOLEON_RANKS.length;

  // Notify on promotion or demotion compared to last seen rank index.
  try {
    const rawPrev = localStorage.getItem(NAPOLEON_KEY);
    if (rawPrev !== null) {
      const prev = Number(rawPrev);
      if (Number.isInteger(prev) && prev >= 0 && prev < total && prev !== st.index) {
        if (typeof toast === 'function') {
          if (st.index > prev) toast('Terfi! Napoleon artık ' + st.rank.name + '!');
          else {
            const extra = st.lastPenalty?.reasons?.length ? ' (' + st.lastPenalty.reasons.join(', ') + ')' : '';
            toast('Disiplin düştü! Napoleon ' + st.rank.name + ' rütbesine geriledi.' + extra);
          }
        }
      }
    }
    localStorage.setItem(NAPOLEON_KEY, String(st.index));
  } catch {}

  // Hero rank pill on #gorevler
  const heroRank = document.getElementById('heroRank');
  if (heroRank) {
    heroRank.textContent = st.rank.name + ' · ' + (st.index + 1) + '/' + total +
      (st.next ? ' → ' + st.next.name : ' · Zirve!');
    heroRank.title = 'Napoleon · ' + st.rank.fr + ' (' + st.score + ' puan)';
  }

  // Napoleon rank card on #karakter
  const eraEl = document.getElementById('napoleonEra');
  if (eraEl) eraEl.textContent = st.rank.fr + ' · ' + st.rank.era;

  const titleEl = document.getElementById('napoleonRankTitle');
  if (titleEl) titleEl.textContent = 'Napoleon · ' + st.rank.name;

  const stepEl = document.getElementById('napoleonStep');
  if (stepEl) {
    stepEl.textContent = (st.index + 1) + ' / ' + total;
    stepEl.classList.toggle('emperor', st.index === total - 1);
  }

  const mottoEl = document.getElementById('napoleonMotto');
  if (mottoEl) mottoEl.textContent = '“' + st.rank.motto + '”';

  const scoreEl = document.getElementById('napoleonScore');
  if (scoreEl) scoreEl.textContent = st.score + ' disiplin puanı';

  const nextEl = document.getElementById('napoleonNext');
  if (nextEl) {
    nextEl.textContent = st.next
      ? 'Sonraki: ' + st.next.name + ' (' + (st.next.min - st.score) + ' puan kaldı)'
      : 'İmparatorluk zirvesi!';
  }

  const barEl = document.getElementById('napoleonBar');
  if (barEl) {
    barEl.max = 100;
    barEl.value = st.progressPct;
  }

  const metaEl = document.getElementById('napoleonMeta');
  if (metaEl) {
    const makeChip = (label, value, cls = '') => {
      const box = document.createElement('div');
      box.className = 'napChip' + (cls ? ' ' + cls : '');
      const sm = document.createElement('small');
      sm.textContent = label;
      const b = document.createElement('strong');
      b.textContent = value;
      box.append(sm, b);
      return box;
    };
    let deltaText = 'Bugün bekliyor';
    let deltaCls = '';
    if (st.lastDelta > 0) {
      deltaText = '+' + st.lastDelta + ' puan';
      deltaCls = 'up';
    } else if (st.lastDelta < 0) {
      deltaText = '−' + Math.abs(st.lastDelta) + ' puan';
      deltaCls = 'down';
    } else if (st.score > 0 || (st.missedDays === 0 && Object.keys(state.kept || {}).length)) {
      deltaText = 'Korundu';
    }
    metaEl.replaceChildren(
      makeChip('Disiplin puanı', String(st.score)),
      makeChip('En yüksek rütbe', st.bestRank.name),
      makeChip('Son etki', deltaText, deltaCls)
    );
  }

  // Red-line penalty alert banner
  const alertEl = document.getElementById('napoleonAlert');
  if (alertEl) {
    if (st.lastPenalty?.reasons?.length) {
      const dateStr = typeof shortDate === 'function' ? shortDate(st.lastPenalty.date) + ' · ' : '';
      alertEl.hidden = false;
      alertEl.textContent = 'Son düşüş (' + dateStr + st.lastPenalty.reasons.join(' · ') + ')';
    } else {
      alertEl.hidden = true;
      alertEl.textContent = '';
    }
  }

  // Live red-line habit cards (Kreatin & Diş fırçalama)
  const redlinesEl = document.getElementById('napoleonRedlines');
  if (redlinesEl) {
    const defs = [
      {key: 'creatine', label: 'Kreatin', rule: 'Kaçarsa −1 rütbe', done: 'Bugün alındı ✓', todo: 'Bugün alınmadı · −1 rütbe riski'},
      {key: 'teeth', label: 'Diş fırçalama', rule: 'Kaçarsa −1 rütbe', done: 'Bugün fırçalandı ✓', todo: 'Bugün fırçalanmadı · −1 rütbe riski'}
    ];
    redlinesEl.replaceChildren(...defs.map(d => {
      const info = st.redlines[d.key];
      const item = document.createElement('div');
      item.className = 'redlineItem ' + (info.exists ? (info.doneToday ? 'ok' : 'warn') : 'missing');
      const head = document.createElement('div');
      head.className = 'redlineHead';
      const strong = document.createElement('strong');
      strong.textContent = d.label;
      const badge = document.createElement('small');
      badge.textContent = d.rule;
      head.append(strong, badge);
      item.append(head);

      if (info.exists) {
        const status = document.createElement('span');
        status.className = 'redlineStatus';
        status.textContent = info.doneToday ? d.done : d.todo;
        item.append(status);
      } else {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'redlineAdd';
        btn.textContent = '+ Görevlere ekle';
        btn.onclick = () => ensureRedlineTask(d.key);
        item.append(btn);
      }
      return item;
    }));
  }

  const summaryEl = document.getElementById('rankSummary');
  if (summaryEl) {
    summaryEl.textContent = 'Rütbe merdiveni (' + (st.index + 1) + ' / ' + total + ' · Teğmen → İmparator)';
  }

  const ladderEl = document.getElementById('rankLadder');
  if (ladderEl) {
    ladderEl.replaceChildren(...NAPOLEON_RANKS.map((r, i) => {
      const status = i === st.index ? 'current' : i < st.index ? 'reached' : 'locked';
      const row = document.createElement('div');
      row.className = 'rankStep ' + status;
      const num = document.createElement('span');
      num.className = 'rankNum';
      num.textContent = String(i + 1);
      const info = document.createElement('div');
      info.className = 'rankInfo';
      const nm = document.createElement('strong');
      nm.textContent = r.name;
      const fr = document.createElement('small');
      fr.textContent = r.fr;
      info.append(nm, fr);
      const req = document.createElement('span');
      req.className = 'rankReq';
      req.textContent = r.min + ' p';
      const tag = document.createElement('span');
      tag.className = 'rankTag';
      tag.textContent = status === 'current' ? 'Mevcut' : status === 'reached' ? 'Geçildi' : 'Kilitli';
      row.append(num, info, req, tag);
      return row;
    }));
  }
}
