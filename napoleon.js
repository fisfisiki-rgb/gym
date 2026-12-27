'use strict';

// Napolyon Bonaparte discipline & rank progression.
// Purely derived from state.kept, state.bonuses, state.days, state.tasks, and dayGoal()
// so cloud sync and existing backups remain 100% compatible.
// Climbing is intentionally harder than falling, and missing creatine or tooth brushing
// on a past due day drops 1 full rank each (even on a kept or frozen day).
const NAPOLEON_IMG_VER = '33';
const NAPOLEON_RANKS = [
  {id:'tegmen',name:'Teğmen',fr:'Sous-Lieutenant',era:'1785 · Topçu Okulu',min:0,uniform:0,look:'Sade lacivert topçu okulu ceketi, tek omuzda ince altın apolet ve omuza inen gençlik saçları.',motto:'Her imparatorluk ilk disiplinli günle başlar.'},
  {id:'ustegmen',name:'Üsteğmen',fr:'Lieutenant',era:'1791 · Garnizon',min:60,uniform:0,look:'Ensede bağlı dalgalı saçlar, göğüste üç renkli kokart, beyaz kravat ve sol omuzda üsteğmen apoleti.',motto:'İlk terfi! Düzenin fark edilmeye başladı.'},
  {id:'yuzbasi',name:'Yüzbaşı',fr:'Capitaine',era:'1792 · Bölük Komutanı',min:140,uniform:1,look:'Kırmızı kenarlı lacivert topçu üniforması, çift altın yüzbaşı apoleti ve rüzgârda dağılan uzun saçlar.',motto:'Artık bir bölüğe komuta edecek iraden var.'},
  {id:'binbasi',name:'Binbaşı',fr:'Chef de Bataillon',era:'1793 · Toulon',min:240,uniform:1,look:'Toulon kuşatması dumanı içinde dağınık uzun saçlar, kalın altın apolet ve üç renkli bel kuşağı.',motto:'Toulon surları disiplinle düşer.'},
  {id:'yarbay',name:'Yarbay',fr:'Lieutenant-Colonel',era:'1793 · Kurmay',min:360,uniform:2,look:'Kızıl yakalı kurmay ceketi, gümüş şeritli çift altın apolet, çapraz deri çanta kayışı ve omuz boyu saçlar.',motto:'Kararlılığın seni üst subaylığa taşıdı.'},
  {id:'albay',name:'Albay',fr:'Colonel',era:'1793 · Alay Komutanı',min:500,uniform:2,look:'Üç renkli kokartlı ve sorguçlu siyah Cumhuriyet bicorn şapkası, çift altın apolet ve çapraz kuşak.',motto:'Alayın gözü sende; tempo düşmemeli.'},
  {id:'tuggeneral',name:'Tuğgeneral',fr:'Général de Brigade',era:'1793 · Generallik',min:660,uniform:3,look:'Şapkasız uzun dalgalı saçlar, yakada tek sıra altın meşe yaprağı işlemesi ve çift yıldızlı apoletler.',motto:'Genç yaşta general apoleti takıldı!'},
  {id:'tumgeneral',name:'Tümgeneral',fr:'Général de Division',era:'1795 · Tümen',min:840,uniform:3,look:'Altın şeritli bicorn şapka, çift sıra meşe yaprağı işlemeli lacivert ceket ve kızıl-altın kuşak.',motto:'Sarsılmaz düzenin orduları harekete geçiriyor.'},
  {id:'korgeneral',name:'Korgeneral',fr:'Général de Corps',era:'1796 · İtalya Seferi',min:1040,uniform:4,look:'İtalya Seferi’nin savrulan saçları, omuzda koyu sefer pelerini ve yoğun altın işlemeli general ceketi.',motto:'Hız, odak ve disiplin zaferi getirir.'},
  {id:'orgeneral',name:'Orgeneral',fr:'Général en Chef',era:'1797 · Başkomutan',min:1260,uniform:4,look:'Yana takılan klasik siyah bicorn şapka, püsküllü üç renkli kuşak ve başkomutanlık sırma işlemeleri.',motto:'Orduların başkomutanı olarak zirveye yakınsın.'},
  {id:'maresal',name:'Mareşal',fr:'Maréchal d’Empire',era:'Büyük Ordu',min:1510,uniform:5,look:'Kısa öne taralı saçlar, bicorn şapka, Légion d’Honneur yıldızı ve altın kartallı mavi Mareşal asası.',motto:'Mareşal asası yalnızca en istikrarlı olanlara verilir.'},
  {id:'baskonsul',name:'Başkonsül',fr:'Premier Consul',era:'1799 · Konsüllük',min:1800,uniform:6,look:'Kısa düz öne taralı saçlar ve altın meşe yapraklarıyla işlenmiş kızıl kadife Başkonsül ceketi.',motto:'Devletin dizginleri elinde; taca bir adım kaldı.'},
  {id:'imparator',name:'İmparator',fr:'Empereur des Français',era:'1804 · Notre-Dame',min:2150,uniform:7,look:'Altın defne tacı, kakım kürklü ve altın arılı kızıl imparatorluk pelerini, büyük kolye ve kartallı asa.',motto:'Mutlak disiplin. Taç senin, ama korumak için düzeni bırakma!'}
];
const rankImg = r => 'napoleon/' + r.id + '.webp?v=' + NAPOLEON_IMG_VER;

const NAPOLEON_KEY = 'lifequest.napoleon.rank';

const STUDY60_BONUS = 22;
const STUDY20_BONUS = 8;
const STUDY20_PENALTY = 12;

const trLower = s => String(s || '').toLocaleLowerCase('tr-TR');
const isCreatineTask = t => Boolean(t && (t.id === 'creatine' || /kreatin|creatine/.test(trLower(t.name))));
// No lookbehind here: iPhones before iOS 16.4 cannot read a file that contains one.
const isTeethTask = t => Boolean(t && (t.id === 'teeth' || /diş.*fırça|diş.*firca|dis.*firca|fırçala|dişlerini|(?:^|[^a-zçğıöşü])diş(?![a-zçğıöşü])/.test(trLower(t.name))));
const isStudy60Task = t => Boolean(t && (t.id === 'main-study60' || t.id === 'study60' || t.lib === 'study60' || t.lib === 'study' || /(1\s*saat|60\s*(dk|dakika)).*ders|ders.*(1\s*saat|60\s*(dk|dakika))/.test(trLower(t.name))));
const isStudy20Task = t => Boolean(t && !isStudy60Task(t) && (t.id === 'main-study20' || t.id === 'study20' || t.lib === 'study20' || /(20\s*(dk|dakika)).*ders|ders.*(20\s*(dk|dakika))/.test(trLower(t.name))));

function taskDueOn(t, k) {
  const created = t.created || '2000-01-01';
  if (k < created) return false;
  if (state.plans?.[k]) return state.plans[k].includes(t.id);
  return typeof plannedOn === 'function' ? plannedOn(t, k) : true;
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
      study: {exists60: false, exists20: false, done60Today: false, done20Today: false},
      lastPenalty: null
    };
  }
  const creatineTasks = (state.tasks || []).filter(isCreatineTask);
  const teethTasks = (state.tasks || []).filter(isTeethTask);
  const study60Tasks = (state.tasks || []).filter(isStudy60Task);
  const study20Tasks = (state.tasks || []).filter(isStudy20Task);
  const redlines = {
    creatine: {
      exists: creatineTasks.length > 0,
      scheduled: creatineTasks.some(t=>taskDueOn(t,day)),
      doneToday: creatineTasks.some(t => Boolean(state.days?.[day]?.[t.id]))
    },
    teeth: {
      exists: teethTasks.length > 0,
      scheduled: teethTasks.some(t=>taskDueOn(t,day)),
      doneToday: teethTasks.some(t => Boolean(state.days?.[day]?.[t.id]))
    }
  };
  const study = {
    exists60: study60Tasks.some(t=>taskDueOn(t,day)),
    exists20: study20Tasks.some(t=>taskDueOn(t,day)),
    done60Today: study60Tasks.some(t => Boolean(state.days?.[day]?.[t.id])),
    done20Today: study20Tasks.some(t => Boolean(state.days?.[day]?.[t.id]))
  };
  const todayMet = typeof dayGoal === 'function' ? dayGoal().met : false;
  const pastKeys = [
    ...Object.keys(state.kept || {}),
    ...Object.keys(state.days || {})
  ].filter(k => k <= day).sort();

  if (!pastKeys.length && !todayMet && !study.done60Today && !study.done20Today) {
    const base = rankForScore(0);
    return {
      score: 0, rank: base.rank, index: 0, next: base.next,
      bestIndex: 0, bestRank: base.rank, todayGain: 0, todayMet: false,
      lastDelta: 0, streakDays: 0, missedDays: 0, progressPct: 0,
      redlines, study, lastPenalty: null
    };
  }

  const floor = typeof shifted === 'function' ? shifted(day, -365) : day;
  const firstKey = pastKeys.length ? (pastKeys[0] < floor ? floor : pastKeys[0]) : day;
  const cur = new Date(firstKey + 'T12:00');
  let score = 0, bestScore = 0, run = 0, missed = 0, lastDelta = 0, todayGain = 0;
  let lastPenalty = null;
  const timeline = {};

  while (true) {
    const k = typeof calendarKey === 'function' ? calendarKey(cur) : day;
    if (k > day) break;

    let dayDelta = 0;
    const dayReasons = [];
    let hardPenalty = false;

    const dropOneRank = reason => {
      const curIdx = rankForScore(score).index;
      const before = score;
      score = curIdx > 0 ? NAPOLEON_RANKS[curIdx - 1].min : 0;
      dayDelta += (score - before);
      dayReasons.push(reason);
      hardPenalty = true;
    };

    const done60 = study60Tasks.some(t => Boolean(state.days?.[k]?.[t.id]));
    const done20 = study20Tasks.some(t => Boolean(state.days?.[k]?.[t.id]));

    if (k === day) {
      if (todayMet) {
        run++;
        missed = 0;
        const gain = 10 + Math.min(6, Math.floor((run - 1) / 2)) + (state.bonuses?.[k] ? 5 : 0);
        score += gain;
        todayGain += gain;
        dayDelta += gain;
      }
      // Non-conflicting study boost for today (no penalty until the day closes).
      if (done60) {
        score += STUDY60_BONUS;
        todayGain += STUDY60_BONUS;
        dayDelta += STUDY60_BONUS;
      } else if (done20) {
        score += STUDY20_BONUS;
        todayGain += STUDY20_BONUS;
        dayDelta += STUDY20_BONUS;
      }
      if (dayDelta !== 0) lastDelta = dayDelta;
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

      // Non-conflicting study rule: 1-hour overrides 20-min (no double bonus, no penalty).
      if (done60) {
        score += STUDY60_BONUS;
        dayDelta += STUDY60_BONUS;
      } else if (done20) {
        score += STUDY20_BONUS;
        dayDelta += STUDY20_BONUS;
      } else if (study20Tasks.some(t => taskDueOn(t, k))) {
        const before = score;
        score = Math.max(0, score - STUDY20_PENALTY);
        dayDelta += (score - before);
        dayReasons.push('20 dk ders yapılmadı (−' + STUDY20_PENALTY + ' puan)');
      }

      // Guaranteed red-line rank drops (evaluated even if kept[k] is true or frozen).
      if (creatineTasks.length && redlineMissedOn(creatineTasks, k)) {
        dropOneRank('Kreatin alınmadı (−1 rütbe)');
      }
      if (teethTasks.length && redlineMissedOn(teethTasks, k)) {
        dropOneRank('Diş fırçalanmadı (−1 rütbe)');
      }
      if (hardPenalty) run = 0;
      if (dayReasons.length) {
        lastPenalty = {date: k, reasons: dayReasons};
      }
      lastDelta = dayDelta;
    }

    const rAt = rankForScore(score);
    timeline[k] = {date: k, score, delta: dayDelta, rankIndex: rAt.index, rankName: rAt.rank.name, penalty: dayReasons.length > 0};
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
    redlines, study, lastPenalty, timeline
  };
}

function napoleonHistory(daysCount = 30) {
  const st = napoleonStatus();
  const map = st.timeline || {};
  const list = [];
  for (let i = daysCount - 1; i >= 0; i--) {
    const k = typeof shifted === 'function' ? shifted(day, -i) : day;
    const entry = map[k];
    list.push(entry || {date: k, score: 0, delta: 0, rankIndex: 0, rankName: NAPOLEON_RANKS[0].name, penalty: false});
  }
  return list;
}

function rankFlash(promoted, rankName, extra = '') {
  if (typeof document === 'undefined' || !document.body) return;
  const old = document.querySelector('.rankFlash');
  if (old) old.remove();
  const banner = document.createElement('div');
  banner.className = 'rankFlash ' + (promoted ? 'up' : 'down');
  banner.setAttribute('role', 'status');
  banner.textContent = promoted
    ? '★ Terfi! Napolyon artık ' + rankName
    : 'Napolyon ' + rankName + ' rütbesine geriledi' + (extra ? ' · ' + extra : '');
  document.body.append(banner);
  setTimeout(() => banner.remove(), 3400);
}

function renderNapoleon() {
  const st = napoleonStatus();
  const total = NAPOLEON_RANKS.length;

  // Notify on promotion or demotion via a dedicated banner so task toasts never overwrite it.
  try {
    const rawPrev = localStorage.getItem(NAPOLEON_KEY);
    if (rawPrev !== null) {
      const prev = Number(rawPrev);
      if (Number.isInteger(prev) && prev >= 0 && prev < total && prev !== st.index) {
        if (st.index > prev) rankFlash(true, st.rank.name);
        else rankFlash(false, st.rank.name, st.lastPenalty?.reasons?.join(', ') || '');
      }
    }
    localStorage.setItem(NAPOLEON_KEY, String(st.index));
  } catch {}

  // Hero rank pill on #gorevler
  const heroRank = document.getElementById('heroRank');
  const heroRankText = document.getElementById('heroRankText');
  const heroRankNext = document.getElementById('heroRankNext');
  const heroNapoleonImg = document.getElementById('heroNapoleonImg');
  const heroBase = st.rank.name + ' · ' + (st.index + 1) + '/' + total;
  const heroTail = st.next ? ' → ' + st.next.name : ' · Zirve!';
  if (heroRankText) heroRankText.textContent = heroBase;
  else if (heroRank) heroRank.textContent = heroBase + heroTail;
  if (heroRankNext) heroRankNext.textContent = heroTail;
  if (heroNapoleonImg) {
    heroNapoleonImg.src = rankImg(st.rank);
    heroNapoleonImg.alt = 'Napolyon · ' + st.rank.name;
  }
  if (heroRank) {
    heroRank.title = 'Napolyon · ' + st.rank.fr + ' (' + st.score + ' puan)';
  }

  // Napoleon rank card on #karakter
  const portraitEl = document.getElementById('napoleonPortrait');
  if (portraitEl) {
    portraitEl.src = rankImg(st.rank);
    portraitEl.alt = 'Napolyon · ' + st.rank.name;
  }
  const portraitBtn = document.getElementById('napoleonPortraitBtn');
  if (portraitBtn) {
    portraitBtn.classList.toggle('emperor', st.index === total - 1);
    portraitBtn.onclick = () => openNapoleonModal(st.index, st.index);
  }
  const lookEl = document.getElementById('napoleonLook');
  if (lookEl) lookEl.textContent = st.rank.look;

  const eraEl = document.getElementById('napoleonEra');
  if (eraEl) eraEl.textContent = st.rank.fr + ' · ' + st.rank.era;

  const titleEl = document.getElementById('napoleonRankTitle');
  if (titleEl) titleEl.textContent = 'Napolyon · ' + st.rank.name;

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
      makeChip('Bugünkü katkı', '+' + st.todayGain),
      makeChip('En yüksek rütbe', st.bestRank.name),
      makeChip('Son etki', deltaText, deltaCls)
    );
  }

  // Red-line penalty alert banner
  const alertEl = document.getElementById('napoleonAlert');
  if (alertEl) {
    // An old slip is no news. The curve above still shows it.
    const recent = st.lastPenalty && (typeof shifted !== 'function' || st.lastPenalty.date >= shifted(day, -7));
    if (recent && st.lastPenalty.reasons.length) {
      const dateStr = typeof shortDate === 'function' ? shortDate(st.lastPenalty.date) + ' · ' : '';
      alertEl.hidden = false;
      alertEl.textContent = 'Son düşüş · ' + dateStr + st.lastPenalty.reasons.join(' · ');
    } else {
      alertEl.hidden = true;
      alertEl.textContent = '';
    }
  }

  // Live red-line & study habit cards
  const redlinesEl = document.getElementById('napoleonRedlines');
  if (redlinesEl) {
    const defs = [
      {key: 'creatine', label: 'Kreatin', rule: 'Kaçarsa −1 rütbe', done: 'Bugün alındı ✓', todo: 'Bugün alınmadı · −1 rütbe riski'},
      {key: 'teeth', label: 'Diş fırçalama', rule: 'Kaçarsa −1 rütbe', done: 'Bugün fırçalandı ✓', todo: 'Bugün fırçalanmadı · −1 rütbe riski'}
    ];
    const items = defs.map(d => {
      const info = st.redlines[d.key];
      if (info.exists && !info.scheduled) return null;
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
    });
    const makeStudyCard = (label, rule, cls, statusText) => {
      const item = document.createElement('div');
      item.className = 'redlineItem ' + cls;
      const head = document.createElement('div');
      head.className = 'redlineHead';
      const strong = document.createElement('strong');
      strong.textContent = label;
      const badge = document.createElement('small');
      badge.textContent = rule;
      head.append(strong, badge);
      const status = document.createElement('span');
      status.className = 'redlineStatus';
      status.textContent = statusText;
      item.append(head, status);
      return item;
    };
    if (st.study?.exists60) {
      items.push(makeStudyCard(
        '1 saat ders',
        '+' + STUDY60_BONUS + ' p · ceza yok',
        st.study.done60Today ? 'ok' : 'neutral',
        st.study.done60Today ? 'Bugün tamamlandı (+' + STUDY60_BONUS + ' puan) ✓' : 'İsteğe bağlı · 20 dk ile çift sayılmaz'
      ));
    }
    if (st.study?.exists20) {
      const done60 = st.study.done60Today;
      const done20 = st.study.done20Today;
      items.push(makeStudyCard(
        '20 dk ders',
        '+' + STUDY20_BONUS + ' / −' + STUDY20_PENALTY + ' puan',
        (done60 || done20) ? 'ok' : 'warn',
        done60 ? '1 saat ile karşılandı ✓' :
          done20 ? 'Bugün yapıldı (+' + STUDY20_BONUS + ' puan) ✓' :
          'Bugün yapılmadı · −' + STUDY20_PENALTY + ' puan riski'
      ));
    }
    redlinesEl.replaceChildren(...items.filter(Boolean));
  }

  const summaryEl = document.getElementById('rankSummary');
  if (summaryEl) {
    summaryEl.textContent = 'Rütbe merdiveni (' + (st.index + 1) + ' / ' + total + ' · Teğmen → İmparator)';
  }

  const ladderEl = document.getElementById('rankLadder');
  if (ladderEl) {
    ladderEl.replaceChildren(...NAPOLEON_RANKS.map((r, i) => {
      const status = i === st.index ? 'current' : i < st.index ? 'reached' : 'locked';
      const row = document.createElement('button');
      row.type = 'button';
      row.className = 'rankStep ' + status;
      row.setAttribute('aria-label', r.name + ' portresini görüntüle');
      row.onclick = () => openNapoleonModal(i, st.index);
      const num = document.createElement('span');
      num.className = 'rankNum';
      num.textContent = String(i + 1);
      const thumb = document.createElement('img');
      thumb.className = 'rankThumb';
      thumb.src = rankImg(r);
      thumb.alt = '';
      thumb.width = 44;
      thumb.height = 44;
      thumb.loading = 'lazy';
      thumb.decoding = 'async';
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
      row.append(num, thumb, info, req, tag);
      return row;
    }));
  }
}

function openNapoleonModal(idx, currentIdx) {
  const modal = document.getElementById('napoleonModal');
  if (!modal) return;
  const total = NAPOLEON_RANKS.length;
  const safeIdx = Math.max(0, Math.min(total - 1, idx));
  const curIdx = typeof currentIdx === 'number' ? currentIdx : napoleonStatus().index;
  const r = NAPOLEON_RANKS[safeIdx];
  const status = safeIdx === curIdx ? 'current' : safeIdx < curIdx ? 'reached' : 'locked';

  const img = document.getElementById('napModalImg');
  if (img) {
    img.src = rankImg(r);
    img.alt = 'Napolyon · ' + r.name;
  }
  const wrap = document.getElementById('napModalImgWrap');
  if (wrap) wrap.classList.toggle('emperor', safeIdx === total - 1);

  const title = document.getElementById('napModalTitle');
  if (title) title.textContent = 'Napolyon · ' + r.name;

  const era = document.getElementById('napModalEra');
  if (era) era.textContent = r.fr + ' · ' + r.era;

  const step = document.getElementById('napModalStep');
  if (step) {
    step.textContent = (safeIdx + 1) + ' / ' + total;
    step.classList.toggle('emperor', safeIdx === total - 1);
  }

  const statusEl = document.getElementById('napModalStatus');
  if (statusEl) {
    statusEl.className = 'napModalStatus ' + status;
    statusEl.textContent = status === 'current'
      ? 'Mevcut rütben'
      : status === 'reached'
        ? 'Açıldı · ' + r.min + ' p'
        : 'Kilitli · ' + r.min + ' p';
  }

  const look = document.getElementById('napModalLook');
  if (look) look.textContent = r.look;

  const motto = document.getElementById('napModalMotto');
  if (motto) motto.textContent = '“' + r.motto + '”';

  const prevBtn = document.getElementById('napModalPrev');
  if (prevBtn) {
    prevBtn.disabled = safeIdx === 0;
    prevBtn.onclick = () => openNapoleonModal(safeIdx - 1, curIdx);
  }
  const nextBtn = document.getElementById('napModalNext');
  if (nextBtn) {
    nextBtn.disabled = safeIdx === total - 1;
    nextBtn.onclick = () => openNapoleonModal(safeIdx + 1, curIdx);
  }

  if (!modal.dataset.backdropBound) {
    modal.dataset.backdropBound = '1';
    modal.addEventListener('click', e => {
      if (e.target === modal) modal.close();
    });
  }
  if (!modal.open) modal.showModal();
}
