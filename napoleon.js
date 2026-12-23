'use strict';

// Napoleon Bonaparte discipline & rank progression.
// Purely derived from state.kept, state.bonuses, state.days, and dayGoal()
// so cloud sync and existing backups remain 100% compatible.
const NAPOLEON_RANKS = [
  {id:'tegmen',name:'Teğmen',fr:'Sous-Lieutenant',era:'1785 · Topçu Okulu',min:0,uniform:0,motto:'Her imparatorluk ilk disiplinli günle başlar.'},
  {id:'ustegmen',name:'Üsteğmen',fr:'Lieutenant',era:'1791 · Garnizon',min:30,uniform:0,motto:'İlk terfi! Düzenin fark edilmeye başladı.'},
  {id:'yuzbasi',name:'Yüzbaşı',fr:'Capitaine',era:'1792 · Bölük Komutanı',min:70,uniform:1,motto:'Artık bir bölüğe komuta edecek iraden var.'},
  {id:'binbasi',name:'Binbaşı',fr:'Chef de Bataillon',era:'1793 · Toulon',min:120,uniform:1,motto:'Toulon surları disiplinle düşer.'},
  {id:'yarbay',name:'Yarbay',fr:'Lieutenant-Colonel',era:'1793 · Kurmay',min:180,uniform:2,motto:'Kararlılığın seni üst subaylığa taşıdı.'},
  {id:'albay',name:'Albay',fr:'Colonel',era:'1793 · Alay Komutanı',min:250,uniform:2,motto:'Alayın gözü sende; tempo düşmemeli.'},
  {id:'tuggeneral',name:'Tuğgeneral',fr:'Général de Brigade',era:'1793 · Generallik',min:330,uniform:3,motto:'Genç yaşta general apoleti takıldı!'},
  {id:'tumgeneral',name:'Tümgeneral',fr:'Général de Division',era:'1795 · Tümen',min:420,uniform:3,motto:'Sarsılmaz düzenin orduları harekete geçiriyor.'},
  {id:'korgeneral',name:'Korgeneral',fr:'Général de Corps',era:'1796 · İtalya Seferi',min:520,uniform:4,motto:'Hız, odak ve disiplin zaferi getirir.'},
  {id:'orgeneral',name:'Orgeneral',fr:'Général en Chef',era:'1797 · Başkomutan',min:640,uniform:4,motto:'Orduların başkomutanı olarak zirveye yakınsın.'},
  {id:'maresal',name:'Mareşal',fr:'Maréchal d’Empire',era:'Büyük Ordu',min:780,uniform:5,motto:'Mareşal asası yalnızca en istikrarlı olanlara verilir.'},
  {id:'baskonsul',name:'Başkonsül',fr:'Premier Consul',era:'1799 · Konsüllük',min:940,uniform:6,motto:'Devletin dizginleri elinde; taca bir adım kaldı.'},
  {id:'imparator',name:'İmparator',fr:'Empereur des Français',era:'1804 · Notre-Dame',min:1120,uniform:7,motto:'Mutlak disiplin. Taç senin, ama korumak için düzeni bırakma!'}
];

const NAPOLEON_KEY = 'lifequest.napoleon.rank';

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
      lastDelta: 0, streakDays: 0, missedDays: 0, progressPct: 0
    };
  }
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
      lastDelta: 0, streakDays: 0, missedDays: 0, progressPct: 0
    };
  }

  const floor = typeof shifted === 'function' ? shifted(day, -365) : day;
  const firstKey = pastKeys.length ? (pastKeys[0] < floor ? floor : pastKeys[0]) : day;
  const cur = new Date(firstKey + 'T12:00');
  let score = 0, bestScore = 0, run = 0, missed = 0, lastDelta = 0, todayGain = 0;

  while (true) {
    const k = typeof calendarKey === 'function' ? calendarKey(cur) : day;
    if (k > day) break;

    if (k === day) {
      if (todayMet) {
        run++;
        missed = 0;
        const gain = 15 + Math.min(15, (run - 1) * 2) + (state.bonuses?.[k] ? 10 : 0);
        score += gain;
        todayGain = gain;
        lastDelta = gain;
      }
      // Today still in progress: no penalty until the day closes.
    } else {
      const v = state.kept?.[k];
      if (v === true) {
        run++;
        missed = 0;
        const gain = 15 + Math.min(15, (run - 1) * 2) + (state.bonuses?.[k] ? 10 : 0);
        score += gain;
        lastDelta = gain;
      } else if (v === 'free' || v === 'frozen') {
        missed = 0;
        lastDelta = 0;
      } else {
        run = 0;
        missed++;
        const loss = Math.min(50, 10 + missed * 10);
        const before = score;
        score = Math.max(0, score - loss);
        lastDelta = score - before;
      }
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
    streakDays: run, missedDays: missed, progressPct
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
          else toast('Disiplin düştü! Napoleon ' + st.rank.name + ' rütbesine geriledi.');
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
    } else if (st.score > 0 || st.missedDays === 0 && Object.keys(state.kept || {}).length) {
      deltaText = 'Korundu';
    }
    metaEl.replaceChildren(
      makeChip('Disiplin puanı', String(st.score)),
      makeChip('En yüksek rütbe', st.bestRank.name),
      makeChip('Son etki', deltaText, deltaCls)
    );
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
