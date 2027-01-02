'use strict';

// Napolyon Bonaparte discipline & rank progression.
// Derived from the saved days alone, so cloud sync and old backups need no extra bookkeeping.
// Points lift the rank and never take it away. The record of the last 30 days does: a day is clean
// when its goal was met and no red line was missed. Too many incomplete days, or one missed seal,
// open a seven-day defence. Losing it costs one rank. Sick days and planned rest are not judged.
// Kreatin, teeth and the daily English phrase know no defence: each one missed costs a rank that night, also on a day of rest.
const NAPOLEON_IMG_VER = '33';
const NAPOLEON_STUDY_VER = '1';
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
const rankStudyImg = r => 'napoleon/study/' + r.id + '.webp?v=' + NAPOLEON_STUDY_VER;

const NAPOLEON_KEY = 'lifequest.napoleon.rank';

const STUDY60_BONUS = 22;
const STUDY20_BONUS = 8;
const STUDY20_PENALTY = 12;

const trLower = s => String(s || '').toLocaleLowerCase('tr-TR');
const isCreatineTask = t => Boolean(t && (t.id === 'creatine' || /kreatin|creatine/.test(trLower(t.name))));
// No lookbehind here: iPhones before iOS 16.4 cannot read a file that contains one.
const isTeethTask = t => Boolean(t && (t.id === 'teeth' || /diş.*fırça|diş.*firca|dis.*firca|fırçala|dişlerini|(?:^|[^a-zçğıöşü])diş(?![a-zçğıöşü])/.test(trLower(t.name))));
// Only the lesson can tick this task (see toggle in quest.js). The name finds it in the archive.
const isEnglishTask = t => Boolean(t && (t.id === 'main-english' || t.lib === 'english' || /ingilizce kalıb/.test(trLower(t.name))));
// Each of these costs a rank on the day it is missed and cannot be put off.
const isHardTask = t => isCreatineTask(t) || isTeethTask(t) || isEnglishTask(t);
const isStudy60Task = t => Boolean(t && (t.id === 'main-study60' || t.id === 'study60' || t.lib === 'study60' || t.lib === 'study' || /(1\s*saat|60\s*(dk|dakika)).*ders|ders.*(1\s*saat|60\s*(dk|dakika))/.test(trLower(t.name))));
const isStudy20Task = t => Boolean(t && !isStudy60Task(t) && (t.id === 'main-study20' || t.id === 'study20' || t.lib === 'study20' || /(20\s*(dk|dakika)).*ders|ders.*(20\s*(dk|dakika))/.test(trLower(t.name))));

function taskDueOn(t, k) {
  const created = t.created || '2000-01-01';
  if (k < created) return false;
  if (t.gone && (k >= t.deleted || !state.plans?.[k])) return false;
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
  } else if (kind === 'english' && !state.tasks.some(isEnglishTask)) {
    state.tasks.push(libraryTask(englishQuests[0], day, 'main-english'));
    save();
    toast('İngilizce kalıbı görevlere eklendi');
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

// The higher the tier, the less it forgives: incomplete days in 30, slips during a defence, planned rest in 30 days.
const RANK_TIERS = [
  {id:'genc', name:'Genç Subay', from:0, limit:15, allowed:3, rest:0},
  {id:'ust', name:'Üst Subay', from:3, limit:10, allowed:2, rest:1},
  {id:'general', name:'General', from:6, limit:6, allowed:1, rest:2},
  {id:'zirve', name:'Zirve', from:10, limit:3, allowed:0, rest:3}
];
const RECORD_DAYS = 30;
const TRIAL_DAYS = 7;
// This many clean days in a row clear the record at once, so one lost week does not close the top for a month.
const CLEAR_DAYS = 14;
// Ranks at which the user may seal one more task as a red line of their own.
const SEAL_RANKS = [2, 6];
const rankTier = index => RANK_TIERS.filter(t => index >= t.from).pop();

// Kreatin, teeth and English always count once they are on the list. Seals count from the day they were set.
// Deleting a task does not clear the days on which it was still planned.
function redLines() {
  const gone = Object.entries(state.archive || {}).map(([id, t]) => ({...t, id, gone:true}));
  const all = [...(state.tasks || []), ...gone].filter(t => !t.once);
  const lines = [
    {id:'creatine', name:'Kreatin', hard:true, tasks:all.filter(isCreatineTask)},
    {id:'teeth', name:'Diş fırçalama', hard:true, tasks:all.filter(isTeethTask)},
    {id:'english', name:'İngilizce kalıbı', hard:true, tasks:all.filter(isEnglishTask)}
  ];
  for (const seal of state.command?.seals || []) {
    const task = all.find(t => t.id === seal.id);
    if (task) lines.push({id:seal.id, name:task.name, tasks:[task], seal});
  }
  return lines;
}
function activeLines(lines, k, index) {
  const seals = lines.filter(l => l.seal && l.seal.from <= k && (!l.seal.to || k <= l.seal.to) && !(l.tasks[0].gone && k >= l.tasks[0].deleted))
    .slice(0, SEAL_RANKS.filter(r => index >= r).length);
  return lines.filter(l => !l.seal || seals.includes(l));
}

function napoleonStatus() {
  const known = typeof state !== 'undefined' && Boolean(state) && typeof day === 'string';
  const tasks = known ? state.tasks || [] : [];
  const doneOn = (list, k) => list.some(t => Boolean(state.days?.[k]?.[t.id]));
  const study60Tasks = tasks.filter(isStudy60Task);
  const study20Tasks = tasks.filter(isStudy20Task);
  const lines = known ? redLines() : [];
  const oldLines = [{name:'Kreatin', tasks:tasks.filter(isCreatineTask)}, {name:'Diş fırçalama', tasks:tasks.filter(isTeethTask)}];
  const lineInfo = id => {
    const list = (lines.find(l => l.id === id)?.tasks || []).filter(t => !t.gone);
    return {exists:list.length > 0, scheduled:list.some(t => taskDueOn(t, day)), doneToday:doneOn(list, day)};
  };
  const redlines = {creatine:lineInfo('creatine'), teeth:lineInfo('teeth'), english:lineInfo('english')};
  const study = {
    exists60: study60Tasks.some(t => taskDueOn(t, day)),
    exists20: study20Tasks.some(t => taskDueOn(t, day)),
    done60Today: known && doneOn(study60Tasks, day),
    done20Today: known && doneOn(study20Tasks, day)
  };
  const todayMet = known && typeof dayGoal === 'function' ? dayGoal().met : false;
  const since = known && state.command?.since || null;
  const awayOn = k => state.leave?.[k] || null;

  let score = 0, run = 0, missed = 0, lastDelta = 0, todayGain = 0, lastPenalty = null;
  let held = 0, bestIndex = 0, judged = false, slips = [], cleanRun = 0, trial = null, todayOpen = [], todayHard = [];
  const timeline = {}, events = [];

  if (known) {
    const pastKeys = [...Object.keys(state.kept || {}), ...Object.keys(state.days || {})].filter(k => k <= day).sort();
    // The start stays put once the record exists, so no old promotion slides out of the window.
    const floor = typeof shifted === 'function' ? shifted(since && since < day ? since : day, -365) : day;
    const cur = new Date((!pastKeys.length ? day : pastKeys[0] < floor ? floor : pastKeys[0]) + 'T12:00');

    while (true) {
      const k = typeof calendarKey === 'function' ? calendarKey(cur) : day;
      if (k > day) break;
      const live = k === day;
      const v = live ? todayMet : state.kept?.[k];
      const away = awayOn(k);
      // Days before the record was introduced keep the rules they were lived under.
      const modern = Boolean(since) && k >= since;
      if (modern && !judged) {
        judged = true;
        held = rankForScore(score).index;
      }
      const before = score, reasons = [];
      const lose = n => {score = Math.max(modern ? NAPOLEON_RANKS[held].min : 0, score - n);};
      let mark = null;

      if (v === true) {
        run++;
        missed = 0;
        score += 10 + Math.min(6, Math.floor((run - 1) / 2)) + (state.bonuses?.[k] ? 5 : 0);
      } else if (v === 'free' || v === 'frozen' || away) {
        missed = 0;
      } else if (!live) {
        run = 0;
        missed++;
        lose(Math.min(95, 15 + missed * 20));
      }
      // One hour of study covers the 20 minutes: no double bonus and no penalty. An open day never costs points.
      if (doneOn(study60Tasks, k)) score += STUDY60_BONUS;
      else if (doneOn(study20Tasks, k)) score += STUDY20_BONUS;
      else if (!live && !away && study20Tasks.some(t => taskDueOn(t, k))) {
        lose(STUDY20_PENALTY);
        reasons.push('20 dk ders yapılmadı (−' + STUDY20_PENALTY + ' puan)');
      }

      if (!modern) {
        for (const line of live || away ? [] : oldLines.filter(l => redlineMissedOn(l.tasks, k))) {
          const at = rankForScore(score).index;
          score = at > 0 ? NAPOLEON_RANKS[at - 1].min : 0;
          reasons.push(line.name + ' kaçtı (−1 rütbe)');
          run = 0;
        }
        held = rankForScore(score).index;
      } else {
        slips = slips.filter(d => d > shifted(k, -RECORD_DAYS));
        const open = away?.why === 'sick' ? [] : activeLines(lines, k, held).filter(l => (l.hard || !away) && redlineMissedOn(l.tasks, k));
        const hard = open.filter(l => l.hard);
        if (live) {
          todayOpen = open.map(l => l.name);
          todayHard = hard.map(l => l.name);
        }
        const clean = v === true && !open.length;
        mark = clean ? 'clean' : live ? null : !open.length && (v === 'free' || away) ? 'off' : 'slip';
        const fell = !live && held > 0 && hard.length > 0;
        if (!live && hard.length) {
          for (const line of hard) {
            reasons.push(line.name + ' kaçtı' + (held ? ' (−1 rütbe)' : ''));
            if (held) events.push({date:k, type:'down', index:--held, why:[line.name + ' kaçtı'], line:true});
          }
          // The way back is earned again from the floor of the rank that is left.
          score = Math.min(score, NAPOLEON_RANKS[held].min);
        }
        let risen = false;
        // One step a day, and only while nothing is being defended.
        const rise = () => {
          if (risen || trial || held >= rankForScore(score).index || slips.length > rankTier(held + 1).limit) return;
          held++;
          risen = true;
          events.push({date:k, type:'up', index:held});
        };
        const defend = why => {
          const {allowed} = rankTier(held);
          trial = held > 0 ? {from:k, why, clean:0, slips:0, allowed, need:TRIAL_DAYS - allowed} : null;
        };
        if (v === true && !fell) rise();
        if (mark === 'clean') {
          cleanRun++;
          if (trial && ++trial.clean >= trial.need) {
            trial = null;
            events.push({date:k, type:'won', index:held});
          }
          if (cleanRun >= CLEAR_DAYS) slips = [];
          rise();
        } else if (mark === 'slip') {
          cleanRun = 0;
          slips.push(k);
          const why = [...(v === true ? [] : ['Günün hedefi tutmadı']), ...open.map(l => l.name + ' kaçtı')];
          if (fell) {
            if (trial) defend('fall');
          } else if (trial && ++trial.slips > trial.allowed) {
            held--;
            defend('fall');
            reasons.push(...why);
            events.push({date:k, type:'down', index:held, why});
          } else if (!trial && held > 0 && (open.length || slips.length > rankTier(held).limit)) {
            defend(open.length ? 'line' : 'record');
            reasons.push(...why);
            events.push({date:k, type:'warn', index:held, why});
          }
        }
      }

      const delta = score - before;
      if (live) {
        todayGain = delta;
        if (delta) lastDelta = delta;
      } else {
        lastDelta = delta;
        if (reasons.length) lastPenalty = {date:k, reasons};
      }
      bestIndex = Math.max(bestIndex, held);
      timeline[k] = {date:k, score, delta, rankIndex:held, rankName:NAPOLEON_RANKS[held].name, penalty:reasons.length > 0, mark};
      cur.setDate(cur.getDate() + 1);
    }
  }

  const rank = NAPOLEON_RANKS[held], next = NAPOLEON_RANKS[held + 1] || null;
  const earned = rankForScore(score).index;
  // Why the next rank waits although its points are there.
  const waits = !next || earned <= held ? '' : trial ? 'trial' : slips.length > rankTier(held + 1).limit ? 'record' : 'step';
  const days = Object.values(timeline);
  let tenure = 0;
  while (tenure < days.length && days[days.length - 1 - tenure].rankIndex === held) tenure++;
  return {
    score, rank, index:held, next, earned, waits,
    bestIndex, bestRank:NAPOLEON_RANKS[bestIndex],
    todayGain, todayMet, todayOpen, todayHard, lastDelta,
    streakDays:run, missedDays:missed,
    progressPct:!next || waits ? 100 : Math.max(0, Math.min(100, Math.round((score - rank.min) / (next.min - rank.min) * 100))),
    tier:rankTier(held), slips, trial, cleanRun, since, tenure, events,
    redlines, study, lastPenalty, timeline
  };
}

// Rendering reads the status and today's red lines many times. Both are worked out once per render.
let rankCache = null, lineCache = null;
function refreshRank() {
  lineCache = null;
  return rankCache = napoleonStatus();
}
const rankNow = () => rankCache || refreshRank();
const linesToday = () => lineCache ||= activeLines(redLines(), day, rankNow().index)
  .map(l => ({...l, tasks:l.tasks.filter(t => !t.gone)})).filter(l => l.tasks.length);
const isRedline = task => linesToday().some(l => l.tasks.includes(task));

// What missing a red line today would lead to.
const lineRisk = (st, hard) => hard ? st.index ? '−1 rütbe' : 'Puan sıfırlanır' : !st.since || st.trial && st.trial.slips >= st.trial.allowed ? '−1 rütbe' : 'Kırmızı çizgi';

// Words of the two daily reminders. They travel to the phone's notification labels.
function rankNudge(kind) {
  const st = rankNow(), {call, men} = Rights.at(st.index);
  return kind === 'plan' ? call + ', günün ilk emrini ver: en önemli üç işini seç.' :
    st.trial ? call + ', rütben savunmada. Eksiklerini tamamla, günü temiz kapat.' :
    call + ', ' + men.toLocaleString('tr-TR') + ' kişi akşam yoklamasında. Eksiklerini tamamla, günü kapat.';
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

function rankFlash(promoted, text) {
  if (typeof document === 'undefined' || !document.body) return;
  const old = document.querySelector('.rankFlash');
  if (old) old.remove();
  const banner = document.createElement('div');
  banner.className = 'rankFlash ' + (promoted ? 'up' : 'down');
  banner.setAttribute('role', 'status');
  banner.textContent = text;
  document.body.append(banner);
  setTimeout(() => banner.remove(), 3400);
}

function renderNapoleon() {
  const st = rankNow();
  const total = NAPOLEON_RANKS.length;
  const by = id => document.getElementById(id);
  const put = (id, text) => {const el = by(id); if (el) el.textContent = text;};
  const make = (tag, cls, text) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    return el;
  };

  // A first promotion and a fall get their own page in command.js. Only the small steps in between are told here.
  try {
    const rawPrev = localStorage.getItem(NAPOLEON_KEY);
    const prev = rawPrev === null ? st.index : Number(rawPrev);
    if (Number.isInteger(prev) && prev >= 0 && prev < total && prev !== st.index) {
      if (st.index > prev && st.index <= (state.command?.seen ?? -1)) rankFlash(true, '★ Apoletin yerinde: ' + st.rank.name);
      else if (st.index < prev && st.events.at(-1)?.type !== 'down') rankFlash(false, 'Bugünkü terfi geri alındı: ' + st.rank.name);
    }
    localStorage.setItem(NAPOLEON_KEY, String(st.index));
  } catch {}

  // Hero rank pill on #gorevler
  put('heroRankText', st.rank.name + ' · ' + (st.index + 1) + '/' + total);
  put('heroRankNext', st.trial ? ' · Savunmada' : st.next ? ' → ' + st.next.name : ' · Zirve');
  const heroRank = by('heroRank'), heroImg = by('heroNapoleonImg');
  if (heroRank) {
    heroRank.title = 'Napolyon · ' + st.rank.fr + ' (' + st.score + ' puan)';
    heroRank.classList.toggle('risk', Boolean(st.trial));
  }
  if (heroImg) {
    heroImg.src = rankImg(st.rank);
    heroImg.alt = 'Napolyon · ' + st.rank.name;
  }
  const heroBannerImg = by('heroBannerImg');
  if (heroBannerImg) {
    heroBannerImg.src = rankImg(st.rank);
    heroBannerImg.alt = 'Napolyon · ' + st.rank.name;
  }
  put('heroBannerRank', st.rank.name);
  by('heroPortraitCard')?.classList.toggle('emperor', st.index === total - 1);

  // Napoleon rank card on #karakter
  const portraitEl = by('napoleonPortrait');
  if (portraitEl) {
    portraitEl.src = rankImg(st.rank);
    portraitEl.alt = 'Napolyon · ' + st.rank.name;
  }
  const looksPortrait = by('looksPortrait');
  if (looksPortrait) {
    looksPortrait.src = rankImg(st.rank);
    looksPortrait.alt = 'Napolyon · ' + st.rank.name;
    looksPortrait.classList.toggle('emperor', st.index === total - 1);
  }
  // Focus Room rank study painting (#odak)
  const studySrc = rankStudyImg(st.rank);
  const studyArtEl = by('studyArt');
  if (studyArtEl) {
    if (studyArtEl.getAttribute('src') !== studySrc) studyArtEl.src = studySrc;
    studyArtEl.alt = 'Napolyon (' + st.rank.name + ') çalışma masasında kitap okuyup not alıyor.';
  }
  const studyRankTagEl = by('studyRankTag');
  if (studyRankTagEl) {
    const eraHead = st.rank.era ? st.rank.era.split(' · ')[0] : '';
    studyRankTagEl.textContent = eraHead ? st.rank.name + ' · ' + eraHead : st.rank.name;
    studyRankTagEl.classList.toggle('emperor', st.index === total - 1);
  }
  const portraitBtn = by('napoleonPortraitBtn');
  if (portraitBtn) {
    portraitBtn.classList.toggle('emperor', st.index === total - 1);
    portraitBtn.onclick = () => openNapoleonModal(st.index, st.index);
  }
  put('napoleonLook', st.rank.look);
  put('napoleonEra', st.rank.fr + ' · ' + st.rank.era);
  put('napoleonRankTitle', st.rank.name);
  put('napoleonStep', (st.index + 1) + ' / ' + total);
  by('napoleonStep')?.classList.toggle('emperor', st.index === total - 1);
  put('napoleonMotto', '“' + st.rank.motto + '”');
  put('napoleonScore', st.score.toLocaleString('tr-TR') + ' disiplin puanı');
  put('napoleonNext', !st.next ? 'İmparatorluk zirvesi' :
    st.waits === 'trial' ? st.next.name + ' puanı tamam, savunma bitince' :
    st.waits === 'record' ? st.next.name + ' puanı tamam, sicil bekleniyor' :
    st.waits ? st.next.name + ' bir sonraki temiz günde' :
    st.next.name + ' için ' + (st.next.min - st.score) + ' puan');
  const barEl = by('napoleonBar');
  if (barEl) {
    barEl.max = 100;
    barEl.value = st.progressPct;
  }
  by('napoleonMeta')?.replaceChildren(...[
    ['Bu rütbede', st.tenure + '. gün'],
    ['En yüksek', st.bestRank.name],
    ['Bugünkü katkı', '+' + st.todayGain, st.todayGain ? 'up' : '']
  ].map(([label, value, cls]) => {
    const box = make('div', 'napChip' + (cls ? ' ' + cls : ''));
    box.append(make('small', '', label), make('strong', '', value));
    return box;
  }));

  // Why the last warning came. An old one is no news, the record still shows it.
  const alertEl = by('napoleonAlert');
  if (alertEl) {
    const recent = st.lastPenalty && (typeof shifted !== 'function' || st.lastPenalty.date >= shifted(day, -7));
    alertEl.hidden = !recent;
    alertEl.textContent = !recent ? '' : (typeof shortDate === 'function' ? shortDate(st.lastPenalty.date) + ' · ' : '') + st.lastPenalty.reasons.join(' · ');
  }

  // Red lines and study, with today's state
  const card = (label, rule, cls, status) => {
    const item = make('div', 'redlineItem ' + cls), head = make('div', 'redlineHead');
    head.append(make('strong', '', label), make('small', '', rule));
    item.append(head);
    if (status) item.append(make('span', 'redlineStatus', status));
    return item;
  };
  const items = [
    ['creatine', 'Kreatin', 'Bugün alındı ✓', 'Bugün alınmadı'],
    ['teeth', 'Diş fırçalama', 'Bugün fırçalandı ✓', 'Bugün fırçalanmadı'],
    ['english', 'İngilizce kalıbı', 'Bugün öğrenildi ✓', 'Bugün yapılmadı']
  ].map(([key, label, done, todo]) => {
    const info = st.redlines[key];
    if (info.exists) return info.scheduled ? card(label, lineRisk(st, true), info.doneToday ? 'ok' : 'warn', info.doneToday ? done : todo) : null;
    const item = card(label, 'Listende yok', 'missing'), btn = make('button', 'redlineAdd', '+ Görevlere ekle');
    btn.type = 'button';
    btn.onclick = () => ensureRedlineTask(key);
    item.append(btn);
    return item;
  });
  if (st.since) for (const line of linesToday()) {
    if (!line.seal || !taskDueOn(line.tasks[0], day)) continue;
    const done = Boolean(state.days?.[day]?.[line.id]);
    items.push(card(line.name, 'Mühürlü', done ? 'ok' : 'warn', done ? 'Bugün tamam ✓' : 'Bugün bekliyor'));
  }
  const {exists60, exists20, done60Today, done20Today} = st.study;
  if (exists60) items.push(card('1 saat ders', '+' + STUDY60_BONUS + ' p · ceza yok', done60Today ? 'ok' : 'neutral',
    done60Today ? 'Bugün tamamlandı ✓' : 'İsteğe bağlı · 20 dk dersi de karşılar'));
  if (exists20) items.push(card('20 dk ders', '+' + STUDY20_BONUS + ' / −' + STUDY20_PENALTY + ' puan', done60Today || done20Today ? 'ok' : 'warn',
    done60Today ? '1 saat ile karşılandı ✓' : done20Today ? 'Bugün yapıldı ✓' : 'Bugün yapılmadı'));
  by('napoleonRedlines')?.replaceChildren(...items.filter(Boolean));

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
      fr.textContent = Rights.at(i).unit + ' · ' + Rights.people(i);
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
  const curIdx = typeof currentIdx === 'number' ? currentIdx : rankNow().index;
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

  if (typeof renderRankOffer === 'function') renderRankOffer(safeIdx, curIdx);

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
