'use strict';
const $ = id => document.getElementById(id);
const KEY = 'lifequest.v1';
// Share or number of the day's tasks that keeps the streak, until the user picks another.
const DEFAULT_GOAL = {type:'percent', value:60};
const DAY_START = 4;
const FREEZE_COST = 150;
const MAX_FREEZES = 3;
const FULL_DAY_GOLD = 15;
const FULL_DAY_XP = 20;
const weekdays = ['Paz','Pzt','Sal','Çar','Per','Cum','Cmt'];
const symbols = {water:'Su', shoes:'Ayakkabı', potion:'İksir', gym:'Ağırlık', book:'Kitap', moon:'Ay',
  heart:'Kalp', bolt:'Şimşek', coin:'Altın', jewel:'Mücevher', star:'Yıldız', shield:'Kalkan', flag:'Bayrak'};
const taskPresets = [
  {label:'8 bardak su', name:'8 bardak su iç', time:'', gold:10, skill:'health', effort:'easy', icon:'water', target:8, note:'Gün boyu düzenli su iç'},
  {label:'30 dk odak', name:'30 dakika odaklan', time:'10:00', gold:15, skill:'focus', effort:'mid', icon:'book', target:1, note:'Telefonu sessize al'},
  {label:'Antrenman', name:'Antrenman yap', time:'18:30', gold:30, skill:'power', effort:'hard', icon:'gym', target:1, days:[1,3]},
  {label:'Harcama notu', name:'Günün harcamasını yaz', time:'21:30', gold:10, skill:'money', effort:'easy', icon:'potion', target:1},
  {label:'Tek seferlik', name:'', time:'', gold:10, skill:'focus', effort:'mid', icon:'moon', target:1, once:true}
];
const makeId = () => crypto.randomUUID();
function initialState() {
  return {
    tasks: [
      {id:'water', time:'08:00', name:'Bir bardak su iç', icon:'water', gold:5},
      {id:'walk', time:'12:30', name:'15 dakika yürü', icon:'shoes', gold:15},
      {id:'creatine', time:'17:00', name:'Kreatin al', icon:'potion', gold:10},
      {id:'gym', time:'18:30', name:'Antrenman yap', icon:'gym', gold:30, days:[...GYM_DAYS]},
      {id:'book', time:'22:00', name:'10 sayfa kitap oku', icon:'book', gold:15}
    ],
    rewards: [
      {id:'game', name:'30 dakika oyun', gold:30},
      {id:'film', name:'Film gecesi', gold:75}
    ],
    days: {},
    kept: {},
    bonuses: {},
    counts: {},
    skipped: {},
    owned: [],
    freezes: 0,
    purchases: []
  };
}

function calendarKey(date) {
  return [date.getFullYear(), date.getMonth()+1, date.getDate()].map(n=>String(n).padStart(2,'0')).join('-');
}
// A day lasts until 04:00, so late ticks still belong to the evening before.
function dayKey(date = new Date()) {
  const local = new Date(date);
  if (local.getHours() < DAY_START) local.setDate(local.getDate()-1);
  return calendarKey(local);
}
const isLate = time => Boolean(time) && Number(time.slice(0,2)) < DAY_START;
const weekday = key => new Date(key+'T12:00').getDay();
// Tasks without a day list repeat every day. One-time tasks run on their assigned date.
// A start date keeps new tasks out of the days before it.
function runsOn(task, key) {
  if (task.extra===key) return true;
  if (task.from > key) return false;
  if (task.once) return key === task.once;
  return !task.days || task.days.includes(weekday(key));
}
// A weekly target asks for a number of days, not for particular ones. Once it is reached,
// the task leaves the list until Monday unless the user puts it back for the day.
function weekDone(task, key = day) {
  if (!task.weekly || task.once || task.extra===key) return false;
  const date = new Date(key+'T12:00');
  let count = 0;
  for (let left=(weekday(key)+6)%7; left>0; left--) {
    date.setDate(date.getDate()-1);
    if (satisfiedOn(calendarKey(date),task.id)) count++;
  }
  return count >= task.weekly;
}
const plannedOn = (task, key) => task.once ? task.once <= key : runsOn(task,key) && !weekDone(task,key);
function isSkipped(task, key = day) {
  return Boolean(state.skipped[key]?.[task.id]) && !state.days[key]?.[task.id];
}
function repeatText(task) {
  if (task.from > day) return shortDate(task.from)+' başlıyor';
  if (weekDone(task) && !state.days[day]?.[task.id]) return 'Haftalık hedef tamam';
  if (task.extra===day && task.extra!==task.created) return 'Ertelendi';
  if (task.once) return task.once < day ? 'Dünden kaldı' : 'Tek seferlik';
  if (!task.days) return 'Her gün';
  const picked = [1,2,3,4,5,6,0].filter(d=>task.days.includes(d));
  if (!picked.length) return 'Duraklatıldı';
  const list = picked.join();
  if (list==='1,2,3,4,6,0') return 'Cuma hariç';
  return list==='1,2,3,4,5' ? 'Hafta içi' : list==='6,0' ? 'Hafta sonu' : picked.map(d=>weekdays[d]).join(', ');
}
// Keep a completed task in view even if its days change afterwards.
// Incomplete one-time tasks stay in view until finished or deleted.
function todayTasks() {
  return state.tasks.filter(t=>{
    if (state.days[day]?.[t.id]) return true;
    return !isSkipped(t, day) && plannedOn(t, day);
  });
}
function scheduledTodayCount() {
  return state.tasks.filter(t=>plannedOn(t, day)).length;
}
// Keep the goal of the day on which new main quests arrived.
const streakRule = () => state.streakGoal || DEFAULT_GOAL;
// A fixed number never asks for more tasks than the day has.
function ruleTarget(total,{type,value}) {
  return type==='count' ? Math.min(value,total) : Math.ceil(total * value / 100);
}
function streakTarget(total,key) {
  const target = ruleTarget(total,streakRule());
  return state.mainPlan?.start===key && state.mainPlan.need ? Math.min(state.mainPlan.need,target) : target;
}
// A covered short study counts toward the plan but never creates a second award.
function study60DoneToday() {
  return state.tasks.some(t=>state.days[day]?.[t.id] && typeof isStudy60Task==='function' && isStudy60Task(t));
}
function isStudyCovered(task) {
  return Boolean(task && !state.days[day]?.[task.id] && typeof isStudy20Task==='function' && isStudy20Task(task) && study60DoneToday());
}
function satisfiedOn(key,id) {
  const awards=state.days[key];
  if (awards?.[id]) return true;
  if (!awards || typeof isStudy20Task!=='function') return false;
  const info = keyId => state.tasks.find(t=>t.id===keyId) || {id:keyId,...state.archive[keyId]};
  const task = info(id);
  if (!isStudy20Task(task)) return false;
  if (state.plans[key] ? !state.plans[key].includes(id) : task.created>key || !runsOn(task,key)) return false;
  return Object.keys(awards).some(other=>isStudy60Task(info(other)));
}
const isTaskSatisfied = task => Boolean(state.days[day]?.[task.id]) || isStudyCovered(task);
// Required tasks decide the day on their own. Without any, a share of the list does.
function dayGoal() {
  const tasks = todayTasks();
  const required = tasks.filter(t=>t.required);
  const pool = required.length ? required : tasks;
  const need = required.length || streakTarget(pool.length,day);
  const doneInPool = pool.filter(isTaskSatisfied).length;
  const left = Math.max(0,need - doneInPool);
  const met = need > 0 && !left;
  // A day on leave asks for nothing. A goal met on it still counts.
  const away = !met && state.leave?.[day]?.why || '';
  const skippedAll = !away && !tasks.length && scheduledTodayCount() > 0;
  return {
    left, need, doneInPool,
    required:required.length > 0,
    met, away,
    free:Boolean(away) || state.tasks.length > 0 && !tasks.length && !skippedAll,
    skippedAll
  };
}
function bonusForTask(id) {
  const bonus = state.bonuses[day];
  return bonus?.tasks && !bonus.tasks.includes(id) ? null : bonus;
}
function fullDayEligible() {
  const tasks = todayTasks();
  return tasks.length >= 2 && tasks.every(isTaskSatisfied);
}
// Store the verdict while the day is live. Later task edits never rewrite an old streak.
function recordDay() {
  if (day !== dayKey()) return;
  state.plans[day]=todayTasks().map(t=>t.id);
  const goal = dayGoal();
  if (goal.met) state.kept[day] = true;
  else if (goal.free) state.kept[day] = 'free';
  else delete state.kept[day];
}
function hadActiveStreakBefore(key) {
  const date = new Date(key+'T12:00');
  date.setDate(date.getDate()-1);
  let verdict;
  while ((verdict = state.kept[calendarKey(date)])) {
    if (verdict === true) return true;
    date.setDate(date.getDate()-1);
  }
  return false;
}
// Days without a planned task neither extend nor break the streak. Fill in the
// ones that passed while the app was closed, archive completed one-time quests,
// prune stale daily scratch maps, and spend a streak freeze if needed.
function settleDays() {
  let changed = false, froze = 0;
  const finishedOnce = state.tasks.filter(t=>
    t.once && Object.keys(state.days).some(d=>d < day && state.days[d][t.id])
  );
  if (finishedOnce.length) {
    for (const t of finishedOnce) {
      state.archive[t.id] = {name:t.name, icon:t.icon, skill:t.skill, created:t.created || t.once, deleted:day, once:true};
    }
    const drop = new Set(finishedOnce.map(t=>t.id));
    state.tasks = state.tasks.filter(t=>!drop.has(t.id));
    changed = true;
  }
  // Retain the latest partial steps for unfinished one-offs and explicitly postponed tasks.
  for(const date of Object.keys(state.subticks).sort().reverse()){
    if(date>=day) continue;
    for(const t of state.tasks){
      if((t.once||t.extra===day)&&state.subticks[date][t.id]){
        (state.subticks[day]??={})[t.id]??=state.subticks[date][t.id];
      }
    }
  }
  for (const map of [state.counts, state.skipped,state.subticks]) {
    for (const k of Object.keys(map)) {
      if (k < day) { delete map[k]; changed = true; }
    }
  }
  if (!state.seen) { state.seen = day; changed = true; }
  const date = new Date(state.seen+'T12:00'), missed = [];
  while (state.seen < day) {
    const key = state.seen;
    if (!state.kept[key]) {
      if (state.leave?.[key] || !state.days[key] && state.tasks.length && !state.tasks.some(t=>plannedOn(t,key))) state.kept[key] = 'free';
      else missed.push(key);
    }
    date.setDate(date.getDate()+1);
    state.seen = calendarKey(date);
    changed = true;
  }
  // A freeze only helps when the stock bridges the whole gap. Otherwise the streak ends anyway, so keep it.
  if (missed.length && missed.length <= state.freezes && hadActiveStreakBefore(missed[0])) {
    for (const key of missed) state.kept[key] = 'frozen';
    froze = missed.length;
    state.freezes -= froze;
  }
  const gymUpdated = installGymSchedule();
  if (installMainPlan() || gymUpdated) {
    recordDay();
    changed = true;
  }
  if (ensureSide()) changed = true;
  if (typeof ensureBoss === 'function' && ensureBoss()) changed = true;
  return {changed, froze};
}
function streak() {
  const date = new Date(day+'T12:00');
  let count = 0, verdict;
  const previous = () => date.setDate(date.getDate()-1);
  if (dayGoal().met) count++;
  previous();
  while ((verdict = state.kept[calendarKey(date)])) {
    if (verdict === true) count++;
    previous();
  }
  return count;
}
function taskStreak(task) {
  if (task.once) return 0;
  let count = isTaskSatisfied(task) ? 1 : 0;
  const date = new Date(day+'T12:00');
  const floor = task.created || '2000-01-01';
  for (let i=0;i<365;i++) {
    date.setDate(date.getDate()-1);
    const k = calendarKey(date);
    if (k < floor) break;
    if (state.plans[k] ? !state.plans[k].includes(task.id) : !runsOn(task,k)) continue;
    if (state.leave?.[k] && !satisfiedOn(k,task.id)) continue;
    if (task.weekly && !satisfiedOn(k,task.id) && (k >= monday(day) || weeklyCount(task,k) >= task.weekly)) continue;
    if (satisfiedOn(k,task.id)) count++;
    else if (state.kept[k] === 'frozen') continue;
    else break;
  }
  return count;
}
function bestStreak() {
  const keys = Object.keys(state.kept);
  if (dayGoal().met && !state.kept[day]) keys.push(day);
  if (!keys.length) return 0;
  keys.sort();
  let best = 0, run = 0;
  const cur = new Date(keys[0]+'T12:00');
  const end = keys[keys.length-1];
  while (calendarKey(cur) <= end) {
    const k = calendarKey(cur);
    const verdict = k === day ? (dayGoal().met ? true : state.kept[k]) : state.kept[k];
    if (verdict === true) {
      run++;
      if (run > best) best = run;
    } else if (verdict !== 'free' && verdict !== 'frozen') {
      run = 0;
    }
    cur.setDate(cur.getDate()+1);
  }
  return best;
}
function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return {data:withSkills(initialState()), migrated:false};
    const saved = JSON.parse(raw);
    if (!saved) return {data:withSkills(initialState()), migrated:false};
    const migrated = saved.kept == null;
    // Days finished before the streak goal existed counted with a single task.
    saved.kept ??= Object.fromEntries(Object.keys(saved.days)
      .filter(date=>date < dayKey()).map(date=>[date,true]));
    return {data:withSkills(saved), migrated};
  } catch {
    $('storageError').hidden = false;
    return {data:withSkills(initialState()), migrated:false};
  }
}
const loaded = load();
let state = loaded.data;
let day = dayKey();
let selectedDay = day;
let activeFilter = 'priority';
let filterDay = day;
let justDoneId = null;
let toastTimer;
function toast(message) {
  clearTimeout(toastTimer);
  $('toast').textContent = message;
  $('toast').classList.add('show');
  toastTimer = setTimeout(()=>$('toast').classList.remove('show'),2600);
}
function persistPassive(force = false) {
  const settled = settleDays();
  const goal = dayGoal();
  const needRecord = (goal.met && state.kept[day] !== true) || (goal.free && state.kept[day] !== 'free');
  if (force || settled.changed || needRecord || !state.plans[day]) {
    recordDay();
    if (settled.froze && state._cloud) state._cloud.froze = true;
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
    if (settled.froze) toast('Seri koruma kullanıldı · serin bozulmadı!');
  }
}
persistPassive(loaded.migrated);
// pending: the cloud asks which record to keep when another device saved too. studied: focus sessions join by themselves.
function store(mark) {
  recordDay();
  if (state._cloud) state._cloud[mark] = makeId();
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    $('storageError').hidden = true;
  } catch {
    $('storageError').hidden = false;
  }
}
function save() {
  store('pending');
  render();
  window.dispatchEvent(new Event("questsave"));
}
function saveFocus() {
  store('studied');
  render();
  window.dispatchEvent(new Event("questsave"));
}

// Store the actual award at completion. Editing a task never rewrites past earnings.
function totals() {
  let gold = 0, xp = 0;
  for (const [date,awards] of Object.entries(state.days)) {
    for (const [id,award] of Object.entries(awards)) {
      gold += award;
      xp += xpOf(date,id);
    }
  }
  for (const bonus of Object.values(state.bonuses)) {
    gold += bonus.gold || 0;
    xp += bonus.xp || 0;
  }
  for(const chest of Object.values(state.chests)) gold+=chest.gold;
  for (const ritual of Object.values(state.rituals)) gold += ritual.chest || 0;
  for (const f of Object.values(state.focus).flat()) {gold += f.g;xp += f.x;}
  for (const t of [...Object.values(state.english?.days || {}),...Object.values(state.wisdom?.days || {})]) {gold += t.c || 0;xp += t.x || 0;}
  for (const purchase of state.purchases) gold -= purchase.gold;
  return {gold, totalXP:xp, ...levelAt(xp + state.headStart)};
}

// Undo today's award for a task, including the records that belong to it.
function takeBack(id, keepCount = 0) {
  for (const book of [state.days,state.earnedSkills,state.earnedXP,state.hits]) {
    if (!book[day]) continue;
    delete book[day][id];
    if (!Object.keys(book[day]).length) delete book[day];
  }
  if (keepCount > 0) {
    (state.counts[day] ??= {})[id] = keepCount;
  } else if (state.counts[day]) {
    delete state.counts[day][id];
    if (!Object.keys(state.counts[day]).length) delete state.counts[day];
  }
}
// A longer study session can upgrade today's short one. Use the same difference
// for the displayed reward, the battle shortcut and the actual award.
const shortStudyAward = task=>isStudy60Task(task) && state.tasks.find(t=>isStudy20Task(t) && state.days[day]?.[t.id]);
function rewardFor(task) {
  const first=shortStudyAward(task);
  const {gold,xp}=payoff(task);
  return {
    gold:first ? Math.max(1,gold-state.days[day][first.id]) : gold,
    xp:first ? Math.max(0,xp-xpOf(day,first.id)) : xp,
    upgradedFrom20:Boolean(first)
  };
}
function damageFor(task) {
  const first=shortStudyAward(task);
  return Math.max(1,calcDamage(task)-(first ? hitValue(day,first.id) : 0));
}
function taskCount(task) {
  const target = task.target || 1;
  if (state.days[day]?.[task.id]) return target;
  return Math.min(target - 1, state.counts[day]?.[task.id] || 0);
}
function toggle(task, keepCount = 0) {
  if (day !== dayKey()) {
    refreshDay();
    toast('Yeni gün başladı. Görevleri yeniden kontrol et.');
    return false;
  }
  if (lockedHit(task.id)) {
    toast('Açılan sandığın hasarı geri alınamaz.');
    render();
    return false;
  }
  // The daily phrase is ticked by its lesson, never by hand.
  if (isEnglishTask(task) && (state.days[day]?.[task.id] || !EnglishPlan.finished(state.english,day))) {
    const done = Boolean(state.days[day]?.[task.id]);
    render();
    if (done) toast('Dersi bitirdin, bu işaret kalır.');
    else startPhrase();
    return false;
  }
  if(!state.days[day]?.[task.id] && pendingSteps(task)) {
    toast('Önce alt görevleri tamamla.');
    render();
    return false;
  }
  const awards = state.days[day] ??= {};
  const before = totals();
  const counted = dayGoal().met;
  let message, unlocked = [];
  if (awards[task.id]) {
    if (typeof isStudy20Task === 'function' && isStudy20Task(task) && study60DoneToday()) {
      toast('Önce 1 saat ders çalışmanın işaretini kaldır.');
      render();
      return false;
    }
    const amount = awards[task.id];
    // Side quests never earned the full-day bonus, so undoing one keeps it.
    const bonus = task.side ? null : bonusForTask(task.id);
    const bonusGold = bonus?.gold || 0;
    if (before.gold < amount + bonusGold) {
      toast('Altını harcadığın için bu tiki kaldıramazsın.');
      render();
      return false;
    }
    const undoSkill = (skills[state.earnedSkills[day]?.[task.id] || task.skill] || skills.focus)[0];
    message = 'Geri alındı · −' + amount + ' altın · −' + xpOf(day,task.id) + ' XP · ' +
      undoSkill +
      (bonus ? ' · Tam gün bonusu geri alındı' : '');
    takeBack(task.id, keepCount);
    if (bonus) delete state.bonuses[day];
    justDoneId = null;
  } else {
    if (isStudyCovered(task)) {
      toast('1 saat ders çalışma bu görevi zaten kapsıyor.');
      render();
      return false;
    }
    const {xp,gold,upgradedFrom20}=rewardFor(task);
    const hit=damageFor(task);
    (state.hits[day]??={})[task.id]=hit;
    awards[task.id] = gold;
    (state.earnedSkills[day] ??= {})[task.id] = task.skill;
    (state.earnedXP[day] ??= {})[task.id] = xp;
    if (state.counts[day]) {
      delete state.counts[day][task.id];
      if (!Object.keys(state.counts[day]).length) delete state.counts[day];
    }
    if (state.skipped[day]) {
      delete state.skipped[day][task.id];
      if (!Object.keys(state.skipped[day]).length) delete state.skipped[day];
    }
    let bonusEarned = false;
    if (!state.bonuses[day] && fullDayEligible()) {
      state.bonuses[day] = {gold:FULL_DAY_GOLD, xp:FULL_DAY_XP};
      bonusEarned = true;
    }
    const skillXP = skillTotals()[task.skill];
    const skillLevel = Math.floor(skillXP / skillStep);
    const skillNotice = skills[task.skill][0] +
      (skillLevel > Math.floor((skillXP - xp) / skillStep) ? ' Sv. ' + (skillLevel+1) + '!' : '');
    const level = totals().level;
    unlocked = unlock(level);
    effects($('task-'+task.id)?.querySelector('.reward'),level>before.level);
    if(level>before.level && !unlocked.length) levelFlash(level);
    justDoneId = task.id;
    const studyNote = upgradedFrom20
      ? ' · 20 dk yerine 1 saat sayıldı (fark eklendi)'
      : typeof isStudy60Task === 'function' && isStudy60Task(task)
        ? ' · +' + STUDY60_BONUS + ' rütbe puanı (20 dk dahil)'
        : typeof isStudy20Task === 'function' && isStudy20Task(task)
          ? ' · +' + STUDY20_BONUS + ' rütbe puanı'
          : '';
    message = (level > before.level ? 'Seviye ' + level + '! ' : '') +
      '+' + gold + ' altın · +' + xp + ' XP · ' + skillNotice+' · '+hit+' hasar' +
      (isBossWeakness(task.skill) ? ' (Zayıf nokta!)' : '') +
      studyNote +
      (bonusEarned ? ' · Tam gün bonusu +' + FULL_DAY_GOLD + ' altın +' + FULL_DAY_XP + ' XP!' :
        !counted && dayGoal().met ? ' · Seriye sayıldı' : '');
  }
  save();
  toast(message);
  if (unlocked.length) celebrate(unlocked);
  return true;
}
function stepTask(task, delta) {
  if (day !== dayKey()) {
    refreshDay();
    toast('Yeni gün başladı. Görevleri yeniden kontrol et.');
    return;
  }
  const target = task.target || 1;
  if (target <= 1) return;
  if (state.days[day]?.[task.id]) {
    if (delta < 0) toggle(task, target - 1);
    return;
  }
  const cur = taskCount(task);
  const next = Math.max(0, Math.min(target, cur + delta));
  if (next === cur) return;
  if (next >= target) {
    toggle(task);
    return;
  }
  if (next > 0) {
    (state.counts[day] ??= {})[task.id] = next;
  } else if (state.counts[day]) {
    delete state.counts[day][task.id];
    if (!Object.keys(state.counts[day]).length) delete state.counts[day];
  }
  save();
  toast(task.name + ' · ' + next + '/' + target);
}
function skipForToday(task) {
  if (day !== dayKey() || state.days[day]?.[task.id]) return;
  (state.skipped[day] ??= {})[task.id] = true;
  if (state.counts[day]) {
    delete state.counts[day][task.id];
    if (!Object.keys(state.counts[day]).length) delete state.counts[day];
  }
  save();
  toast(task.name + ' bugünlük atlandı.');
}
function unskipForToday(task) {
  if(task.extra===tomorrowKey()) delete task.extra;
  if (!state.skipped[day]?.[task.id]) return;
  delete state.skipped[day][task.id];
  if (!Object.keys(state.skipped[day]).length) delete state.skipped[day];
  save();
  toast(task.name + ' bugüne geri alındı.');
}
// Any other task can join today's list for this one day. Its own schedule stays as it is.
function pullToToday(task) {
  if (day !== dayKey()) return refreshDay();
  if (task.once) task.once = day;
  else task.extra = day;
  save();
  toast(task.name + ' bugünün listesine eklendi.');
}

const clockOrder = time => (isLate(time) ? '1' : '0') + time;
function currentClockKey() {
  const now = new Date();
  return clockOrder(String(now.getHours()).padStart(2,'0') + ':' + String(now.getMinutes()).padStart(2,'0'));
}
function taskRow(task, earned, {nextUpId = null, nowOrder = null, off = false, prefix = 'task-'} = {}) {
  const row = $('row').content.firstElementChild.cloneNode(true);
  row.id = prefix + task.id;
  row.classList.toggle('done', Boolean(earned));
  if (justDoneId === task.id && earned) row.classList.add('pop');
  const overdue = !off && !earned && task.time && nowOrder && clockOrder(task.time) < nowOrder;
  const isNext = !off && !earned && task.id === nextUpId;
  row.classList.toggle('nextUp', Boolean(isNext));
  row.classList.toggle('overdue', Boolean(overdue));
  row.querySelector('strong').textContent = task.name;
  const noteEl = row.querySelector('.taskNote');
  noteEl.hidden = !task.note;
  // The score is already on the badge. Shorten only the original study hints.
  const studyHint = studyQuests.find(q=>q.id===task.lib && task.note===q.note);
  noteEl.textContent = studyHint ? (studyHint.id==='study20' ? '1 saatlik ders de sayılır.' : '20 dakikalık dersi de karşılar.') : task.note || '';
  row.querySelector('time').textContent = task.time || 'Gün içinde';
  const skill = skills[state.earnedSkills[day]?.[task.id] ?? task.skill];
  row.style.setProperty('--skill-c', skill[2]);
  row.querySelector('.skillTag').textContent = skill[0];
  row.querySelector('.skillTag').style.color = skill[2];
  const covered = !off && !earned && isStudyCovered(task);
  const doneState = Boolean(earned) || covered;
  row.classList.toggle('done', doneState);
  row.classList.toggle('covered', covered);
  const redlineEl = row.querySelector('.redlineTag');
  if (redlineEl) {
    const isRed = !off && typeof isRedline === 'function' && isRedline(task);
    const isS60 = !off && typeof isStudy60Task === 'function' && isStudy60Task(task);
    const isS20 = !off && typeof isStudy20Task === 'function' && isStudy20Task(task);
    redlineEl.classList.remove('studyBoost', 'studyWarn', 'studyCovered');
    if (isRed) {
      redlineEl.hidden = false;
      redlineEl.textContent = lineRisk(rankNow(), isHardTask(task));
    } else if (isS60) {
      redlineEl.hidden = false;
      redlineEl.classList.add('studyBoost');
      redlineEl.textContent = '+' + STUDY60_BONUS + ' rütbe puanı';
    } else if (isS20 && covered) {
      redlineEl.hidden = false;
      redlineEl.classList.add('studyCovered');
      redlineEl.textContent = '1 saat ile tamam';
    } else if (isS20) {
      redlineEl.hidden = false;
      redlineEl.classList.add('studyWarn');
      redlineEl.textContent = '+' + STUDY20_BONUS + ' / −' + STUDY20_PENALTY + ' puan';
    } else {
      redlineEl.hidden = true;
    }
  }
  const repeatEl = row.querySelector('.repeat');
  repeatEl.hidden = !task.days && !task.once && !(task.from > day) && task.extra!==day;
  repeatEl.textContent = '· ' + repeatText(task);
  repeatEl.classList.toggle('onceTag', Boolean(task.once));
  row.querySelector('.mutedTag').hidden = !(task.time && task.notify === false);
  row.querySelector('.must').hidden = !task.required;
  const nextTag = row.querySelector('.nextTag');
  nextTag.hidden = !isNext || covered;
  const tStreak = !off ? taskStreak(task) : 0;
  const streakTag = row.querySelector('.taskStreak');
  streakTag.hidden = tStreak < 2;
  streakTag.textContent = '🔥 ' + tStreak;

  const target = task.target || 1;
  const stepper = row.querySelector('.stepper');
  const bar = row.querySelector('.stepBar');
  if (!off && target > 1) {
    const cur = taskCount(task);
    stepper.hidden = false;
    stepper.querySelector('.stepVal').textContent = cur + '/' + target;
    const dec = stepper.querySelector('.stepDec');
    const inc = stepper.querySelector('.stepInc');
    dec.disabled = cur <= 0;
    inc.disabled = cur >= target;
    dec.setAttribute('aria-label', task.name + ' sayacını azalt');
    inc.setAttribute('aria-label', task.name + ' sayacını artır');
    dec.onclick = () => stepTask(task, -1);
    inc.onclick = () => stepTask(task, 1);
    bar.hidden = false;
    bar.style.setProperty('--pct', Math.round(cur / target * 100) + '%');
  } else {
    stepper.hidden = true;
    bar.hidden = true;
  }

  taskExtras(row,task,earned,off);
  if (!off && prefix==='task-') markPick(row,task,doneState);
  const coinCanvas = row.querySelector('.reward canvas');
  if (covered) {
    row.querySelector('b').textContent = 'Dahil';
    row.querySelector('.xpTag').textContent = '0 ek ödül';
    if (coinCanvas) coinCanvas.hidden = true;
  } else {
    if (coinCanvas) coinCanvas.hidden = false;
    const {gold:showGold,xp:showXp} = earned ? {gold:earned,xp:xpOf(day,task.id)} :
      off ? payoff(task) : rewardFor(task);
    row.querySelector('b').textContent = '+' + showGold;
    row.querySelector('.xpTag').textContent = showXp + ' XP';
  }
  QuestArt.icon(row.querySelector('label canvas'), task.icon);
  QuestArt.icon(coinCanvas, 'coin');
  const checkbox = row.querySelector('input');
  checkbox.checked = doneState;
  checkbox.disabled = covered;
  checkbox.setAttribute('aria-label', task.name + (task.time ? ', ' + task.time : ', gün içinde') +
    (covered ? ', 1 saat ders ile tamamlandı' : '') +
    (target > 1 ? ', ' + taskCount(task) + '/' + target : '') + (task.required ? ', zorunlu' : ''));
  checkbox.onchange = () => {
    toggle(task);
    const updated = $(row.id);
    const closed = updated?.closest('details:not([open])');
    (closed?.querySelector('summary') || updated?.querySelector('input'))?.focus({preventScroll:true});
  };
  const edit = row.querySelector('.edit');
  edit.setAttribute('aria-label',task.name + ' görevini düzenle');
  edit.onclick = () => openEditor(task);
  return row;
}
// Keep the chosen row in view until it is finished or skipped.
let singleId = null;
function singleQueue(tasks) {
  const now=currentClockKey(), picks=todayPicks().map(p=>p.id);
  const rank=t=>picks.includes(t.id) ? picks.indexOf(t.id) : t.required ? 3 :
    t.time && clockOrder(t.time)<=now ? 4 : !t.time ? 5 : 6;
  return tasks.filter(t=>!isTaskSatisfied(t)).sort((a,b)=>rank(a)-rank(b));
}
// This is a view of today's schedule. Never use it to compute streaks or rewards.
function priorityList(tasks, now) {
  const open = tasks.filter(t=>!isTaskSatisfied(t));
  const picks = todayPicks().map(p=>p.id);
  const planned = picks.map(id=>open.find(t=>t.id===id)).filter(Boolean);
  const required = open.filter(t=>t.required);
  const due = open.filter(t=>t.deadline && t.deadline<=day)
    .sort((a,b)=>a.deadline.localeCompare(b.deadline));
  const important = new Set([...planned,...required,...due]);
  // Several tasks may satisfy the same rank rule. Surface only one per rule.
  const seals = linesToday().filter(l=>l.seal).map(l=>l.id);
  const rules=[isCreatineTask,isTeethTask,isStudy20Task,...seals.map(id=>t=>t.id===id)];
  for (const matches of rules) {
    if (matches===isStudy20Task && [...important].some(isStudy60Task)) continue;
    if (tasks.some(t=>matches(t) && (important.has(t) || isTaskSatisfied(t)))) continue;
    const task = open.find(matches);
    if (task) important.add(task);
  }
  const front = [...important].slice(0,PICKS);
  // Pick suggestions before excluding completed tasks. Checking a row or changing
  // a counter should never pull a random task out of the collapsed list.
  if (front.length<PICKS && !picks.length && !tasks.some(t=>t.required || (t.deadline && t.deadline<=day))) {
    // The daily phrase has a card of its own above the list.
    const candidates = tasks.filter(t=>!isEnglishTask(t) && !rules.some(matches=>matches(t)));
    const timed = candidates.filter(t=>t.time);
    const next = candidates.find(t=>t.once && !t.deadline) ||
      timed.find(t=>clockOrder(t.time)>=now) || timed[timed.length-1];
    if (next && !isTaskSatisfied(next)) front.push(next);
    else if (!next && candidates.length===tasks.length) front.push(...tasks.slice(0,PICKS).filter(t=>!isTaskSatisfied(t)));
  }
  const overflow = [...important].slice(PICKS);
  const others = [...overflow,...open.filter(t=>!important.has(t) && !front.includes(t))];
  const must = overflow.filter(t=>t.required).length;
  const late = overflow.filter(t=>!t.required && t.deadline && t.deadline<=day).length;
  const rank = overflow.length-must-late;
  const hint = [must && must+' zorunlu',late && late+' son tarih',rank && rank+' rütbe hedefi'].filter(Boolean).join(' · ');
  return {front,others,hint};
}
function resetTaskView() {
  activeFilter='priority';
  filterDay=day;
  singleId=null;
  for (const id of ['otherTasks','completedTasks']) {
    if ($(id)) $(id).open=false;
  }
}
function showSingle(id) {
  activeFilter='single';
  singleId=id;
  if ($('daily').hidden) location.hash='#gorevler';
  render();
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
    $('tasks').scrollIntoView({block:'center'});
    $('singleTask')?.focus({preventScroll:true});
  }));
}
function renderFilters(tasks) {
  const bar = $('filters');
  if (tasks.length < 2 && activeFilter!=='single') {
    activeFilter = 'priority';
    bar.hidden = true;
    bar.replaceChildren();
    return;
  }
  const done = tasks.filter(isTaskSatisfied).length;
  const required = tasks.filter(t=>t.required).length;
  const options = [
    ['all','Tümü ('+tasks.length+')'],
    ['todo','Kalan ('+(tasks.length-done)+')'],
    ['done','Biten ('+done+')']
  ];
  if (required) options.push(['required','Zorunlu ('+required+')']);
  const presentSkills = new Set(tasks.map(t=>t.skill));
  if (presentSkills.size>=2) {
    for (const sk of presentSkills) if (skills[sk]) options.push(['skill:'+sk,skills[sk][0]]);
  }
  const tabs = [['priority','Öncelikler'],['single','Tek tek']];
  if (![...tabs,...options].some(([id])=>id===activeFilter)) activeFilter='priority';
  function choose(id) {
    if (id==='priority') resetTaskView();
    else {
      activeFilter=id;
      singleId=null;
    }
    render();
    bar.querySelector('[aria-pressed=true],select')?.focus({preventScroll:true});
  }
  const buttons=tabs.map(([id,label])=>{
    const button=node('button','',label);
    button.type='button';
    button.setAttribute('aria-pressed',activeFilter===id);
    button.onclick=()=>choose(id);
    return button;
  });
  const more=node('select','mobileFilters');
  more.setAttribute('aria-label','Görev listesini filtrele');
  more.add(new Option('Filtre',''));
  more.options[0].disabled=true;
  for (const [id,label] of options) more.add(new Option(label,id));
  more.value=options.some(([id])=>id===activeFilter) ? activeFilter : '';
  more.onchange=()=>choose(more.value);
  bar.hidden=false;
  bar.replaceChildren(...buttons,more);
}
function filterTasks(tasks) {
  if (activeFilter === 'todo') return tasks.filter(t=>!isTaskSatisfied(t));
  if (activeFilter === 'done') return tasks.filter(t=>isTaskSatisfied(t));
  if (activeFilter === 'required') return tasks.filter(t=>t.required);
  if (activeFilter.startsWith('skill:')) {
    const sk = activeFilter.slice(6);
    return tasks.filter(t=>t.skill === sk);
  }
  return tasks;
}
function renderDayDetail(key) {
  const box = $('dayDetail');
  if (!box) return;
  const heading = new Date(key+'T12:00').toLocaleDateString('tr-TR',{day:'numeric',month:'long',weekday:'long'});
  const verdict = key === day ? (dayGoal().met ? true : dayGoal().free ? 'free' : state.kept[key]) : state.kept[key];
  const bonus = state.bonuses[key];
  const badge = bonus ? 'Tam gün · +' + bonus.gold + ' altın +' + bonus.xp + ' XP bonus' :
    verdict === true ? 'Seriye sayıldı' :
    verdict === 'frozen' ? 'Seri koruma kullanıldı' :
    verdict === 'free' ? {sick:'Hastalık izni · seri korundu',rest:'Dinlenme günü · seri korundu'}[state.leave[key]?.why] || 'Boş gün (seri korundu)' :
    key===day ? 'Gün devam ediyor' : 'Seriye sayılmadı';
  const head = document.createElement('div');
  head.className = 'detailHead';
  const title = document.createElement('strong');
  title.textContent = heading;
  const tag = document.createElement('span');
  tag.className = 'detailTag ' + (verdict === true ? 'kept' : verdict === 'frozen' ? 'frozen' : verdict === 'free' ? 'free' : 'missed');
  tag.textContent = badge;
  head.append(title,tag);
  const awards = state.days[key] || {};
  const entries = Object.entries(awards);
  const list = document.createElement('div');
  list.className = 'detailList';
  if (!entries.length) {
    const empty = document.createElement('p');
    empty.textContent = verdict === 'free' && state.leave[key] ? 'Bu gün izinliydin.' :
      verdict === 'free' ? 'Bu gün için planlı görev yoktu.' : 'Bu gün tamamlanan görev yok.';
    list.append(empty);
  } else {
    for (const [id,gold] of entries) {
      const info = state.tasks.find(t=>t.id===id) || state.archive[id] || sideQuest(id);
      const skillKey = state.earnedSkills[key]?.[id] || info?.skill || 'focus';
      const skill = skills[skillKey] || skills.focus;
      const line = document.createElement('div');
      line.className = 'detailRow';
      const icon = document.createElement('canvas');
      icon.setAttribute('aria-hidden','true');
      QuestArt.icon(icon, info?.icon && symbols[info.icon] ? info.icon : 'star');
      const name = document.createElement('span');
      name.textContent = info?.name || 'Silinen görev';
      const skillSpan = document.createElement('small');
      skillSpan.textContent = skill[0];
      skillSpan.style.color = skill[2];
      const gain = document.createElement('b');
      gain.textContent = '+' + gold + ' altın · +' + xpOf(key,id) + ' XP';
      line.append(icon,name,skillSpan,gain);
      list.append(line);
    }
  }
  const planned = plannedIds(key);
  const covered = planned.filter(id=>!awards[id] && satisfiedOn(key,id));
  if (covered.length) list.append(node('p','includedStudy',covered.map(taskNameOf).join(', ')+' · 1 saatlik derse dahil'));
  const misses=planned.filter(id=>!satisfiedOn(key,id));
  if(misses.length) list.append(node('p','missedList',(key===day?'Kalanlar':'Yapılmayanlar')+' · '+misses.map(id=>taskNameOf(id)).join(', ')));
  box.replaceChildren(head,list,...ritualDetail(key));
}
function renderHistory(totalXP) {
  if ($('historyPage').hidden) return;
  if (selectedDay > day) selectedDay = day;
  const current = streak(), best = bestStreak();
  const totalDone = Object.values(state.days).reduce((n,d)=>n+Object.keys(d).length,0);
  let kept30 = 0, planned30 = 0;
  const probe = new Date(day+'T12:00');
  for (let i=0;i<30;i++) {
    const k = calendarKey(probe);
    const v = k === day ? (dayGoal().met ? true : dayGoal().free ? 'free' : state.kept[k]) : state.kept[k];
    if (v !== 'free' && (k!==day || v===true) && (v || plannedIds(k).length)) planned30++;
    if (v === true) kept30++;
    probe.setDate(probe.getDate()-1);
  }
  $('statBest').textContent = best + ' gün';
  $('statBestSub').textContent = 'Şu an: ' + current + ' gün' + (state.freezes ? ' · ' + state.freezes + ' koruma' : '');
  $('statTotal').textContent = String(totalDone);
  $('statTotalSub').textContent = totalXP + ' toplam XP';
  $('statMonth').textContent = kept30 + '/' + planned30;
  $('statMonthSub').textContent = planned30 ? '%' + Math.round(kept30 / planned30 * 100) + ' seri oranı' : 'Henüz veri yok';

  // Build 5 complete Monday-Sunday weeks ending on the current week.
  const anchor=selectedDay>=shifted(monday(day),-28)?day:selectedDay;
  const end = new Date(anchor+'T12:00');
  end.setDate(end.getDate() + ((7 - end.getDay()) % 7));
  $('rangeName').textContent=shortDate(shifted(calendarKey(end),-34))+' – '+shortDate(calendarKey(end));
  const cur = new Date(end);
  cur.setDate(cur.getDate() - 34);
  const cells = [];
  for (let i=0;i<35;i++) {
    const k = calendarKey(cur);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = String(cur.getDate());
    const future = k > day;
    let cls = 'dayCell';
    if (future) {
      cls += ' future';
      btn.disabled = true;
    } else {
      const verdict = k === day ? (dayGoal().met ? true : dayGoal().free ? 'free' : state.kept[k]) : state.kept[k];
      const hasDone = Boolean(state.days[k] && Object.keys(state.days[k]).length);
      cls += state.bonuses[k] ? ' full' :
        verdict === true ? ' kept' :
        verdict === 'frozen' ? ' frozen' :
        verdict === 'free' ? ' free' :
        hasDone ? ' partial' : ' missed';
      if (k === day) cls += ' today';
      btn.setAttribute('aria-pressed', k === selectedDay);
      btn.setAttribute('aria-label', new Date(k+'T12:00').toLocaleDateString('tr-TR',{day:'numeric',month:'long'}));
      btn.onclick = () => {
        selectedDay = k;
        renderHistory(totals().totalXP);
      };
    }
    btn.className = cls;
    cells.push(btn);
    cur.setDate(cur.getDate()+1);
  }
  $('heatmap').replaceChildren(...cells);
  renderDayDetail(selectedDay);
  renderInsights();

  window.dispatchEvent(new Event('historyrender'));
}
function taskBucket(task, pickSet) {
  if (pickSet.has(task.id)) return 'picks';
  return skills[task.skill] ? task.skill : 'focus';
}
function render() {
  const settled = settleDays();
  if (settled.changed) {
    if (settled.froze && state._cloud) state._cloud.froze = true;
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
    if (settled.froze) toast('Seri koruma kullanıldı · serin bozulmadı!');
  }
  const {gold, totalXP, xp, level, need} = totals();
  refreshRank();
  renderCharacter(level);
  $('wallet').textContent = gold;
  $('xp').textContent = xp + ' / ' + need + ' XP';
  $('level').textContent = level;
  $('next').textContent = 'Seviye ' + (level+1);
  $('bar').max = need;
  $('bar').value = xp;
  $('streak').textContent = streak() + ' günlük seri';
  const awards = state.days[day] || {};
  const order = task => !task.time ? '2' + task.name : clockOrder(task.time);
  state.tasks.sort((a,b)=>order(a).localeCompare(order(b)));
  const tasks = todayTasks();
  const count = tasks.filter(isTaskSatisfied).length;
  const total = tasks.length;
  const goal = dayGoal();
  const bonus = state.bonuses[day];
  $('goal').hidden = !state.tasks.length;
  $('goal').classList.toggle('met', goal.met);
  $('goal').classList.toggle('full', Boolean(bonus));
  const freezeNote = state.freezes ? ' · ' + state.freezes + ' koruma' : '';
  $('goalText').textContent = (bonus && goal.met ? 'Tam gün bonusu kazanıldı! (+' + bonus.gold + ' altın · +' + bonus.xp + ' XP)' :
    goal.met ? 'Bugün seriye sayıldı' :
    goal.away ? 'Bugün izinlisin, serin ve sicilin korunur' :
    goal.free ? 'Bugün boş gün, serin bozulmaz' :
    goal.skippedAll ? 'Bugünkü tüm görevleri atladın' :
    'Seri için bugün ' + goal.left + (goal.required ? ' zorunlu' : '') + ' görev daha') + freezeNote;
  const goalBar = $('goalBar');
  if (goalBar) {
    const pct = goal.free ? 100 : goal.need ? Math.min(100,Math.round(100 * goal.doneInPool / goal.need)) : 0;
    goalBar.value = pct;
    const goalMeta = $('goalMeta');
    if (goalMeta) {
      goalMeta.textContent = goal.away ? 'İzinli' : goal.free ? 'Boş gün' :
        bonus && goal.met ? '' :
        goal.met && total >= 2 ? 'Tam gün için ' + (total - count) + ' daha' :
        goal.need ? goal.doneInPool + '/' + goal.need : '';
    }
  }
  $('today').dateTime = day;
  $('today').textContent = new Date(day+'T12:00').toLocaleDateString('tr-TR',{day:'numeric',month:'long',weekday:'long'});
  $('progress').textContent = count + '/' + total + ' görev';

  if (filterDay!==day) resetTaskView();
  renderFilters(tasks);
  const nowOrder = currentClockKey();
  const nextTask = tasks.find(t=>!isTaskSatisfied(t) && t.time && clockOrder(t.time) >= nowOrder);
  const visible = activeFilter==='priority' ? tasks : picksFirst(filterTasks(tasks));
  const bucketDefs = [
    ['picks', 'Öncelikler', '#855b0b'],
    ...Object.entries(skills).map(([k, [name, , color]]) => [k, name, color])
  ];
  const categoryOrder = Object.fromEntries(Object.keys(skills).map((k, i) => [k, i]));
  const pickSet = new Set(typeof todayPicks === 'function' ? todayPicks().map(p=>p.id) : []);
  const makeGroupCard = list => {
    const card = document.createElement('div');
    card.className = 'taskGroupCard';
    card.replaceChildren(...list.map(task=>taskRow(task, awards[task.id], {nextUpId:nextTask?.id, nowOrder})));
    return card;
  };
  // Read the old disclosure synchronously so counter and subtask updates keep it open.
  function drawer(id,label,list,hint='') {
    const details=node('details','extraDrawer taskDrawer');
    details.id=id;
    details.open=Boolean($(id)?.open);
    const summary=node('summary','extraSummary');
    const title=node('span','extraTitle');
    title.append(node('b','',label));
    if (hint) title.append(node('small','',hint));
    summary.append(title,node('span','extraBadge',String(list.length)));
    details.append(summary,makeGroupCard(list));
    return details;
  }
  // Keep planning accessible even after the evening review opens.
  const step = quickStep();
  $('quickPlan').hidden = !tasks.length;
  $('quickPlan').textContent = pickSet.size ? 'Planım' : 'Planla';
  $('quickFinish').hidden = step==='plan';
  $('quickFinish').classList.toggle('ready',step==='chest');
  $('quickFinish').textContent = step==='chest' ? 'Sandığı aç' : 'Günü kapat';
  if (activeFilter==='priority' && tasks.length) {
    const {front,others,hint}=priorityList(tasks,nowOrder);
    const done=visible.filter(isTaskSatisfied);
    const groups=[];
    if (front.length) groups.push(makeGroupCard(front));
    else if (others.length) groups.push(node('p','priorityComplete','Öncelikler tamamlandı.'));
    if (others.length) groups.push(drawer('otherTasks','Diğer görevler',others,hint));
    if (done.length) groups.push(drawer('completedTasks','Tamamlananlar',done));
    $('tasks').replaceChildren(...groups);
  } else if (activeFilter==='single') {
    const queue=singleQueue(tasks);
    const chosen=queue.find(t=>t.id===singleId) || queue[0];
    singleId=chosen?.id;
    const group=node('div','singleTask');
    group.id='singleTask';
    group.tabIndex=-1;
    const bar=node('div','singleHead');
    bar.append(node('strong','',chosen ? skills[chosen.skill][0]+' · '+queue.length+' görev kaldı' : 'Bugünün listesi tamamlandı'));
    const next=node('button','',queue.length>1 ? 'Başka görev →' : 'Tümünü gör');
    next.onclick=()=>{
      if (queue.length>1) singleId=queue[(queue.indexOf(chosen)+1)%queue.length].id;
      else activeFilter='all';
      render();
      $('singleTask')?.focus({preventScroll:true});
    };
    bar.append(next);
    group.append(bar);
    if (chosen) group.append(makeGroupCard([chosen]));
    $('tasks').replaceChildren(group);
  } else if (tasks.length && !visible.length) {
    const empty = document.createElement('div');
    empty.className = 'filterEmpty';
    const text = document.createElement('span');
    text.textContent = activeFilter === 'todo' ? 'Bekleyen görev kalmadı!' : 'Bu filtrede görev yok.';
    const reset = document.createElement('button');
    reset.type = 'button';
    reset.textContent = 'Tümünü göster';
    reset.onclick = () => { activeFilter = 'all'; render(); };
    empty.append(text, reset);
    $('tasks').replaceChildren(empty);
  } else if (activeFilter === 'done') {
    const sortedDone = [...visible].sort((a,b)=>(categoryOrder[a.skill] ?? 99) - (categoryOrder[b.skill] ?? 99));
    $('tasks').replaceChildren(makeGroupCard(sortedDone));
  } else {
    const openList = visible.filter(t=>!isTaskSatisfied(t));
    const doneList = visible.filter(isTaskSatisfied)
      .sort((a,b)=>(categoryOrder[a.skill] ?? 99) - (categoryOrder[b.skill] ?? 99));
    const buckets = Object.fromEntries(bucketDefs.map(([k])=>[k,[]]));
    for (const t of openList) buckets[taskBucket(t, pickSet)].push(t);
    const activeGroups = bucketDefs.filter(([k])=>buckets[k].length);
    const frag = [];
    for (const [key, label, color] of activeGroups) {
      const group = document.createElement('div');
      group.className = 'taskGroup';
      if (color) group.style.setProperty('--group-c', color);
      const head = document.createElement('div');
      head.className = 'taskGroupHead';
      const title = document.createElement('span');
      const dot = document.createElement('i');
      dot.className = 'groupDot';
      dot.setAttribute('aria-hidden', 'true');
      title.append(dot, label);
      const cnt = document.createElement('small');
      cnt.textContent = String(buckets[key].length);
      head.append(title, cnt);
      group.append(head, makeGroupCard(buckets[key]));
      frag.push(group);
    }
    if (doneList.length) frag.push(openList.length ? drawer('completedTasks','Tamamlananlar',doneList) : makeGroupCard(doneList));
    $('tasks').replaceChildren(...frag);
  }
  justDoneId = null;

  const skipped = state.tasks.filter(t=>isSkipped(t, day));
  const offDay = state.tasks.filter(t=>!tasks.includes(t) && !skipped.includes(t));
  const later = [...skipped, ...offDay];
  $('later').hidden = !later.length;
  $('laterTitle').textContent = skipped.length && offDay.length
    ? 'Atlanan ve bugün olmayan görevler (' + later.length + ')'
    : skipped.length ? 'Bugün atlanan görevler (' + skipped.length + ')'
    : 'Bugün olmayan görevler (' + offDay.length + ')';
  $('laterTasks').replaceChildren(...later.map(task=>{
    const row = taskRow(task, null, {off:true});
    row.classList.add('off');
    row.querySelector('label input').remove();
    if (isSkipped(task, day)) {
      row.classList.add('skipped');
      const undo = document.createElement('button');
      undo.type = 'button';
      undo.className = 'unskipBtn';
      undo.textContent = 'Geri al';
      undo.onclick = () => unskipForToday(task);
      row.insertBefore(undo, row.querySelector('.edit'));
    } else if (!(task.from > day) && !(task.extra > day)) {
      const pull = document.createElement('button');
      pull.type = 'button';
      pull.className = 'unskipBtn';
      pull.textContent = 'Bugün yap';
      pull.setAttribute('aria-label',task.name + ' görevini bugünün listesine al');
      pull.onclick = () => pullToToday(task);
      row.insertBefore(pull, row.querySelector('.edit'));
    }
    return row;
  }));
  $('note').textContent = !state.tasks.length ? 'Başlamak için ilk görevini ekle.' :
    !total ? (goal.skippedAll ? 'Atladığın görevleri aşağıdan geri alabilirsin.' : 'Bugün için planlı görevin yok.') :
    bonus && count < total ? 'Tam gün bonusun sende. Kalan görevlerden altın ve XP kazanabilirsin.' :
    bonus ? 'Bugünün tüm görevlerini tamamladın! (+' + bonus.gold + ' altın · +' + bonus.xp + ' XP bonus)' :
    count === total ? 'Bugünün tüm görevlerini tamamladın!' :
    total >= 2 ? 'Tüm görevleri tamamla: +' + FULL_DAY_GOLD + ' altın · +' + FULL_DAY_XP + ' XP bonus! Gün 04.00’te yenilenir.' :
    'Zor görev daha çok XP kazandırır. Görevler saat 04.00’te yenilenir.';
  renderRitual();
  renderSide();
  renderHistory(totalXP);
  renderShop();
  renderAdventure(level);
  window.dispatchEvent(new Event("questrender"));
}

for (const [value,name] of Object.entries(symbols)) {
  const label = document.createElement('label');
  const radio = document.createElement('input');
  radio.type = 'radio';
  radio.name = 'icon';
  radio.value = value;
  radio.setAttribute('aria-label',name);
  const canvas = document.createElement('canvas');
  QuestArt.icon(canvas,value);
  label.append(radio,canvas);
  $('symbols').append(label);
}
for (const [value,[name,xp]] of Object.entries(efforts)) {
  const label = document.createElement('label');
  const radio = document.createElement('input');
  radio.type = 'radio';
  radio.name = 'effort';
  radio.value = value;
  const amount = document.createElement('small');
  amount.textContent = xp + ' XP';
  label.append(radio,name,amount);
  $('efforts').append(label);
}
for (const d of [1,2,3,4,5,6,0]) {
  const label = document.createElement('label');
  const box = document.createElement('input');
  box.type = 'checkbox';
  box.name = 'day';
  box.value = d;
  box.onchange = checkDays;
  label.append(box,weekdays[d]);
  $('weekdays').append(label);
}
for (const button of document.querySelectorAll('#dayPresets button')) {
  button.onclick = () => {
    const picked = button.dataset.days.split(',').map(Number);
    for (const box of $('weekdays').querySelectorAll('input')) box.checked = picked.includes(Number(box.value));
    checkDays();
  };
}
function setTaskMode(mode) {
  $('taskForm').elements.mode.value = mode;
  const once = mode === 'once';
  $('daysGroup').hidden = once;
  $('weekField').hidden=$('weekHelp').hidden=once;
  $('dueField').hidden=$('dueHelp').hidden=!once;
  $('weekGoal').disabled=once;
  $('deadline').disabled=!once;
  checkDays();
}
for (const radio of document.querySelectorAll('input[name="mode"]')) {
  radio.onchange = () => setTaskMode(radio.value);
}
if ($('taskTemplates')) {
  $('taskTemplates').replaceChildren(...taskPresets.map(p=>{
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = p.label;
    btn.onclick = () => {
      if (p.name) $('taskName').value = p.name;
      $('taskNote').value = p.note || '';
      $('taskTime').value = p.time;
      $('taskGold').value = p.gold;
      $('taskTarget').value = p.target || 1;
      $('taskSkill').value = p.skill;
      $('taskForm').elements.effort.value = p.effort;
      $('taskForm').elements.icon.value = p.icon;
      setTaskMode(p.once ? 'once' : 'repeat');
      if (p.days) {
        for (const box of $('weekdays').querySelectorAll('input')) box.checked = p.days.includes(Number(box.value));
      } else {
        for (const box of $('weekdays').querySelectorAll('input')) box.checked = true;
      }
      $('taskNotify').checked = Boolean(p.time);
      syncTimeFields();
      checkDays();
      $('taskName').focus();
    };
    return btn;
  }));
}
function pickedDays() {
  return [...$('weekdays').querySelectorAll(':checked')].map(box=>Number(box.value)).sort();
}
function checkDays() {
  const once = $('taskForm').elements.mode?.value === 'once';
  $('weekdays').querySelector('input').setCustomValidity(once || pickedDays().length ? '' : 'En az bir gün seç.');
}
function lateHint() {
  $('lateHint').hidden = !$('taskTime').value || !isLate($('taskTime').value);
}
function syncTimeFields(fromInput = false) {
  const hasTime = Boolean($('taskTime').value);
  $('clearTime').hidden = !hasTime;
  if (!hasTime) {
    $('taskNotify').checked = false;
    $('taskNotify').disabled = true;
  } else {
    if (fromInput && $('taskNotify').disabled) $('taskNotify').checked = true;
    $('taskNotify').disabled = false;
  }
  lateHint();
}
$('taskTime').oninput = () => syncTimeFields(true);
$('clearTime').onclick = () => {
  $('taskTime').value = '';
  syncTimeFields();
};
function ask(title,hint,action,callback) {
  $('prompt').textContent = title;
  $('hint').textContent = hint;
  $('accept').textContent = action;
  $('accept').onclick = () => {
    $('confirm').close();
    callback();
  };
  $('confirm').showModal();
}
// The choice counts from today on. Verdicts of past days are stored and stay as they are.
let goalDraft;
const runningOn = key => state.tasks.filter(t=>t.once ? t.once===key : runsOn(t,key));
const ruleText = ({type,value}) => type==='count' ? value + ' görev' : '%' + value;
const sameRule = (a,b) => a.type===b.type && a.value===b.value;
function renderGoalForm() {
  const {type, value} = goalDraft;
  const totals = Array.from({length:7},(_,i)=>runningOn(shifted(day,i)).length);
  const slider = $('goalValue');
  slider.min = type==='count' ? 1 : 10;
  slider.max = type==='count' ? Math.max(10,value,todayTasks().length,...totals) : 100;
  slider.step = type==='count' ? 1 : 5;
  slider.value = value;
  const text = ruleText(goalDraft);
  $('goalPick').textContent = text;
  slider.setAttribute('aria-valuetext',text);
  const today = todayTasks(), required = today.filter(t=>t.required).length;
  const need = sameRule(goalDraft,streakRule()) ? streakTarget(today.length,day) : ruleTarget(today.length,goalDraft);
  $('goalEffect').textContent = required ?
    'Bugün ' + required + ' zorunlu görevin var. Zorunlu görev olan günlerde seri yalnızca onlara bakar.' :
    today.length ? 'Bugün ' + today.length + ' görevden en az ' + need + ' tanesini bitirmen gerekir.' :
    'Bugün planlı görevin yok, serin bozulmaz.';
  $('goalHelp').hidden = type!=='count';
}
$('goalEdit').onclick = () => {
  goalDraft = {...streakRule()};
  $('goalForm').elements.goalType.value = goalDraft.type;
  renderGoalForm();
  $('goalDialog').showModal();
};
$('goalValue').oninput = () => {
  goalDraft.value = $('goalValue').valueAsNumber;
  renderGoalForm();
};
for (const radio of document.querySelectorAll('#goalForm input[name=goalType]')) radio.onchange = () => {
  // Start from an equal goal in the other unit, so switching alone changes little.
  const total = todayTasks().length || 10, need = Math.max(1,ruleTarget(total,goalDraft));
  goalDraft = radio.value==='count' ? {type:'count', value:need} :
    {type:'percent', value:Math.min(100,Math.max(10,Math.floor(need / total * 20) * 5))};
  renderGoalForm();
};
$('goalForm').onsubmit = event => {
  event.preventDefault();
  $('goalDialog').close();
  if (sameRule(goalDraft,streakRule())) return;
  state.streakGoal = goalDraft;
  // An explicit choice replaces the goal kept for the day new quests arrived.
  if (state.mainPlan) delete state.mainPlan.need;
  save();
  toast('Seri hedefin değişti · ' + ruleText(goalDraft));
};
let editing;
function openEditor(task,skill='focus') {
  $('taskSkill').value = task?.skill ?? skill;
  editing = task;
  $('editTitle').textContent = task ? 'Görevi düzenle' : 'Yeni görev';
  $('templateRow').hidden = Boolean(task);
  $('taskName').value = task?.name ?? '';
  $('taskNote').value = task?.note ?? '';
  $('taskTime').value = task ? (task.time ?? '') : '17:00';
  $('taskGold').value = task?.gold ?? 10;
  $('taskTarget').value = task?.target ?? 1;
  $('taskForm').elements.icon.value = task?.icon ?? 'water';
  $('taskForm').elements.effort.value = task?.effort ?? 'mid';
  $('taskRequired').checked = Boolean(task?.required);
  $('taskNotify').checked = Boolean($('taskTime').value) && task?.notify !== false;
  for (const box of $('weekdays').querySelectorAll('input')) box.checked = !task?.days || task.days.includes(Number(box.value));
  $('advanced').open=!!(task?.steps?.length||task?.weekly||task?.deadline);
  $('subInput').value=task?.steps?.join('\n')||'';
  $('weekGoal').value=task?.weekly||'';
  $('deadline').value=task?.deadline||'';
  setTaskMode(task?.once ? 'once' : 'repeat');
  syncTimeFields();
  $('remove').hidden = !task;
  // Kreatin, teeth and English cannot be put off: a day without them costs a rank.
  const canSkip = Boolean(task && todayTasks().includes(task) && !isTaskSatisfied(task) && (task.once || !isHardTask(task)));
  $('skipToday').hidden = !canSkip;
  $('defer').hidden = !canSkip || gymRestDay(task,tomorrowKey());
  $('repeat').textContent = task && state.days[day]?.[task.id]
    ? 'Bugünkü ödülünü aldın. Ödül, zorluk ve yetenek değişikliği sonraki tamamlamada geçerli.'
    : 'Saati boş bırakırsan görev gün içinde istediğin zaman yapılabilir.';
  for (const radio of $('efforts').querySelectorAll('input')){
    radio.parentElement.querySelector('small').textContent=payoff({gold:1,effort:radio.value}).xp+' XP';
  }
  $('editor').showModal();
  $('editor').scrollTop = 0;
}
const quickStep = () => ritualSteps().every(Boolean) && !ritualOf().chest ? 'chest' :
  canClose() && !ritualOf().closed ? 'close' : 'plan';
$('quickPlan').onclick = openPlan;
$('quickFinish').onclick = () => (quickStep()==='chest' ? openDayChest : openClose)();
$('add').onclick = () => openEditor();
$('defer').onclick=()=>{
  if(!editing || day!==dayKey() || state.days[day]?.[editing.id])return;
  editing.extra=tomorrowKey();
  $('editor').close();
  skipForToday(editing);
  toast('Yarına ertelendi · '+shortDate(editing.extra));
};
$('skipToday').onclick = () => {
  if (!editing) return;
  $('editor').close();
  skipForToday(editing);
};
$('taskForm').onsubmit = event => {
  event.preventDefault();
  const name = $('taskName').value.trim();
  if (!name) return $('taskName').focus();
  const task = editing || {id:makeId(),created:day};
  const once = $('taskForm').elements.mode?.value === 'once';
  const days = pickedDays();
  const time = $('taskTime').value;
  const note = $('taskNote').value.trim();
  const target = Math.max(1, Math.min(99, Math.round($('taskTarget').valueAsNumber || 1)));
  const steps=[...new Set($('subInput').value.split(/\n/).map(x=>x.trim()).filter(Boolean))];
  const weekly=once?0:Number($('weekGoal').value);
  if(steps.length>12 || weekly>days.length){
    $('advanced').open=true;
    const field=steps.length>12?$('subInput'):$('weekGoal');
    field.setCustomValidity(steps.length>12?'En çok 12 alt görev eklenebilir.':'Hedef seçili gün sayısını aşamaz.');
    field.reportValidity();
    field.setCustomValidity('');
    return;
  }
  if (JSON.stringify(steps)!==JSON.stringify(task.steps||[]) && state.subticks[day]) delete state.subticks[day][task.id];
  Object.assign(task,{
    steps:steps.length?steps:undefined,weekly:weekly||undefined,
    deadline:once?$('deadline').value||undefined:undefined,
    name, time, gold:$('taskGold').valueAsNumber,
    skill:$('taskSkill').value, effort:$('taskForm').elements.effort.value,
    icon:$('taskForm').elements.icon.value, required:$('taskRequired').checked,
    note:note || undefined,
    target:target > 1 ? target : undefined,
    notify:time && !$('taskNotify').checked ? false : undefined,
    once:once ? (task.once || day) : undefined,
    days:once || days.length===7 ? undefined : days
  });
  if (state.counts[day]?.[task.id]) {
    if (target <= 1) delete state.counts[day][task.id];
    else if (state.counts[day][task.id] >= target) state.counts[day][task.id] = target - 1;
    if (!Object.keys(state.counts[day]).length) delete state.counts[day];
  }
  if (!editing) state.tasks.push(task);
  $('editor').close();
  save();
  if (!todayTasks().includes(task)) toast('Kaydedildi · ' + repeatText(task) + '. Bugün listede yok.');
  else if (!editing && location.hash==='#karakter') toast('Görev eklendi · '+skills[task.skill][0]);
  else if (!editing && $('task-'+task.id)?.closest('#otherTasks')) toast('Eklendi · Diğer görevler');
};
// Deleting a task also returns today's award. Otherwise adding it again would pay twice.
$('remove').onclick = () => {
  const {id,name,icon,skill,created,once} = editing;
  if (day!==dayKey()) { $('editor').close(); return refreshDay(); }
  if (state.days[day]?.[id] && isStudy20Task(editing) && study60DoneToday()) {
    return ask('Önce 1 saatlik dersi geri al','Bu görevlerin ödülü birlikte hesaplandı. İki dersi de korumak için silme işlemini yarına bırakabilirsin.','Tamam',()=>{});
  }
  if(lockedHit(id))return ask('Bugün silinemez','Bu görevin hasarıyla bir sandık açtın. Yarın silebilirsin.','Tamam',()=>{});
  const gold = state.days[day]?.[id] || 0;
  const bonus = gold ? bonusForTask(id) : null;
  const needed = gold + (bonus?.gold || 0);
  if (needed > totals().gold) {
    ask('Bu görev bugün silinemez','Bugün bu görevden kazandığın ' + needed +
      ' altını harcadın. Saat 04.00’ten sonra silebilirsin.','Tamam',()=>{});
    return;
  }
  // Keep what a history view needs. A task without any past is just a mistake.
  const past = created < day || Object.keys(state.days).some(date=>date!==day && state.days[date][id]);
  ask('Görev silinsin mi?',name + ' listeden kaldırılacak.' +
    (gold ? ' Bugün kazandığın ' + gold + ' altın ve ' + xpOf(day,id) + ' XP' +
      (bonus ? ' ile tam gün bonusu' : '') + ' geri alınacak.' : '') +
    (past ? ' Önceki günlerin kazancı sende kalır, adı geçmiş kayıtlarında saklanır.' : ''),'Sil',()=>{
      takeBack(id);
      if (state.skipped[day]) {
        delete state.skipped[day][id];
        if (!Object.keys(state.skipped[day]).length) delete state.skipped[day];
      }
      if (bonus) delete state.bonuses[day];
      if (past) state.archive[id] = {name,icon,skill,created,deleted:day,...once && {once:true}};
      state.tasks = state.tasks.filter(t=>t.id!==id);
      $('editor').close();
      save();
    });
};

let editingReward = null;
function resetRewardForm() {
  editingReward = null;
  $('rewardFormTitle').textContent = 'Kendi ödülünü ekle';
  $('rewardSubmit').textContent = 'Ekle';
  $('cancelReward').hidden = true;
  $('rewardForm').reset();
}
function buyFreeze() {
  if (day !== dayKey()) refreshDay();
  if (state.freezes >= MAX_FREEZES) return;
  ask('Seri Koruma', FREEZE_COST + ' altın harcayıp 1 günlük Seri Koruma almak istiyor musun? Hedef tutmayan bir günde otomatik devreye girer.', 'Satın al', () => {
    if (day !== dayKey()) refreshDay();
    if (totals().gold < FREEZE_COST || state.freezes >= MAX_FREEZES) return;
    state.freezes++;
    state.purchases.push({id:makeId(), name:'Seri Koruma', gold:FREEZE_COST, date:day, kind:'freeze', used:true});
    save();
    toast('Seri Koruma eklendi! −' + FREEZE_COST + ' altın');
  });
}
function buy(reward) {
  if (day !== dayKey()) refreshDay();
  ask(reward.name, reward.gold + ' altın harcayıp bu ödülü çantana eklemek istiyor musun?', 'Satın al', () => {
    if (day !== dayKey()) refreshDay();
    if (totals().gold < reward.gold) return;
    state.purchases.push({id:makeId(), rewardId:reward.id, name:reward.name, gold:reward.gold, date:day, used:false});
    save();
    toast('Çantana eklendi! −' + reward.gold + ' altın');
  });
}
function shopItem(reward, gold) {
  const row = document.createElement('div');
  row.className = 'item';
  const name = document.createElement('span');
  name.textContent = reward.name;
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = reward.gold + ' altın';
  button.disabled = reward.gold > gold;
  button.setAttribute('aria-label',reward.name + ' · ' + button.textContent);
  button.onclick = () => buy(reward);
  const edit = document.createElement('button');
  edit.type = 'button';
  edit.className = 'iconAction';
  edit.textContent = '✎';
  edit.setAttribute('aria-label',reward.name + ' ödülünü düzenle');
  edit.onclick = () => {
    editingReward = reward;
    $('rewardFormTitle').textContent = 'Ödülü düzenle';
    $('prize').value = reward.name;
    $('price').value = reward.gold;
    $('rewardSubmit').textContent = 'Kaydet';
    $('cancelReward').hidden = false;
    $('prize').focus();
  };
  const remove = document.createElement('button');
  remove.type = 'button';
  remove.className = 'iconAction';
  remove.textContent = '×';
  remove.setAttribute('aria-label',reward.name + ' ödülünü sil');
  remove.onclick = () => ask('Ödül silinsin mi?',reward.name + ' dükkandan kaldırılacak.','Sil',()=>{
    if (editingReward?.id === reward.id) resetRewardForm();
    state.rewards = state.rewards.filter(r=>r.id!==reward.id);
    save();
  });
  row.append(name,button,edit,remove);
  return row;
}
function renderShop() {
  const {gold} = totals();
  $('balance').textContent = 'Bakiyen ' + gold + ' altın. Kendine bir ödül seç.';
  $('freezeStock').textContent = 'Stok: ' + state.freezes + ' / ' + MAX_FREEZES;
  const buyFreezeBtn = $('buyFreeze');
  buyFreezeBtn.textContent = state.freezes >= MAX_FREEZES ? 'Dolu' : FREEZE_COST + ' altın';
  buyFreezeBtn.disabled = state.freezes >= MAX_FREEZES || gold < FREEZE_COST;
  buyFreezeBtn.onclick = buyFreeze;

  const shopItems = ['armor','scene'].flatMap(kind=>
    collection[kind].filter(item=>item.price && !state.owned.includes(item.id)).map(item=>({kind,item}))
  );
  $('shopCosmeticsSection').hidden = !shopItems.length;
  $('shopCosmetics').replaceChildren(...shopItems.map(({kind,item})=>{
    const row = document.createElement('div');
    row.className = 'item cosmeticItem';
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden','true');
    if (kind==='armor') QuestArt.portrait(canvas,tierOf(item));
    else QuestArt.preview(canvas,item.id);
    canvas.className = kind;
    const label = document.createElement('span');
    label.textContent = item.name + ' (' + kinds[kind] + ')';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = item.price + ' altın';
    btn.disabled = item.price > gold;
    btn.onclick = () => buyCosmetic(kind,item);
    row.append(canvas,label,btn);
    return row;
  }));

  $('items').replaceChildren(...state.rewards.map(reward=>shopItem(reward,gold)));
  const unused = state.purchases.filter(p=>p.used === false);
  $('bagSection').hidden = !unused.length;
  $('bag').replaceChildren(...unused.slice().reverse().map(purchase=>{
    const row = document.createElement('div');
    row.className = 'item bagItem';
    const text = document.createElement('span');
    text.textContent = purchase.name + ' · ' + purchase.date.split('-').reverse().join('.');
    const use = document.createElement('button');
    use.type = 'button';
    use.className = 'useBtn';
    use.textContent = 'Kullan';
    use.onclick = () => {
      if (day !== dayKey()) refreshDay();
      purchase.used = true;
      purchase.usedDate = day;
      save();
      toast('Ödül kullanıldı: ' + purchase.name);
    };
    row.append(text,use);
    return row;
  }));

  $('history').replaceChildren(...state.purchases.slice().reverse().map(purchase=>{
    const line = document.createElement('p');
    const stateTag = purchase.used === false ? ' · Çantada' : purchase.usedDate ? ' · Kullanıldı' : '';
    line.textContent = purchase.date.split('-').reverse().join('.') + ' · ' + purchase.name +
      ' · −' + purchase.gold + ' altın' + stateTag;
    return line;
  }));
  if (!state.purchases.length) $('history').textContent = 'Henüz ödül almadın.';
}
$('openShop').onclick = () => {
  resetRewardForm();
  renderShop();
  window.scrollTo(0,0);
};
$('cancelReward').onclick = resetRewardForm;
$('rewardForm').onsubmit = event => {
  event.preventDefault();
  const name = $('prize').value.trim();
  if (!name) return $('prize').focus();
  const gold = $('price').valueAsNumber;
  if (editingReward) {
    editingReward.name = name;
    editingReward.gold = gold;
    resetRewardForm();
  } else {
    state.rewards.push({id:makeId(),name,gold});
    $('rewardForm').reset();
  }
  save();
};
document.querySelectorAll('.close').forEach(button=>{
  button.onclick = () => button.closest('dialog').close();
});
function refreshDay() {
  if (day === dayKey()) return;
  day = dayKey();
  selectedDay = day;
  persistPassive();
  render();
  window.dispatchEvent(new Event('questsave'));
}
window.addEventListener('storage',event=>{
  if (event.key !== KEY && event.key !== null) return;
  document.querySelectorAll('dialog[open]').forEach(dialog=>dialog.close());
  const nextDay = dayKey();
  if (day !== nextDay) { day = nextDay; selectedDay = nextDay; }
  state = load().data;
  render();
});
document.addEventListener('visibilitychange',refreshDay);
window.addEventListener('pageshow',refreshDay);
setInterval(refreshDay,10000);
render();
window.questStarted = true;
