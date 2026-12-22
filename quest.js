'use strict';
const $ = id => document.getElementById(id);
const KEY = 'lifequest.v1';
const XP_PER_LEVEL = 100;
const STREAK_PERCENT = 60;
const DAY_START = 4;
const FREEZE_COST = 50;
const MAX_FREEZES = 3;
const FULL_DAY_GOLD = 15;
const FULL_DAY_XP = 20;
const weekdays = ['Paz','Pzt','Sal','Çar','Per','Cum','Cmt'];
const symbols = {water:'Su', shoes:'Ayakkabı', potion:'İksir', gym:'Ağırlık', book:'Kitap', moon:'Ay'};
const makeId = () => crypto.randomUUID();
function initialState() {
  return {
    tasks: [
      {id:'water', time:'08:00', name:'Bir bardak su iç', icon:'water', gold:5},
      {id:'walk', time:'12:30', name:'15 dakika yürü', icon:'shoes', gold:15},
      {id:'creatine', time:'17:00', name:'Kreatin al', icon:'potion', gold:10},
      {id:'gym', time:'18:30', name:'Antrenman yap', icon:'gym', gold:30},
      {id:'book', time:'22:00', name:'10 sayfa kitap oku', icon:'book', gold:15}
    ],
    rewards: [
      {id:'game', name:'30 dakika oyun', gold:30},
      {id:'film', name:'Film gecesi', gold:75}
    ],
    days: {},
    kept: {},
    bonuses: {},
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
// Tasks without a day list repeat every day.
function runsOn(task, key) {
  return !task.days || task.days.includes(weekday(key));
}
function repeatText(task) {
  if (!task.days) return 'Her gün';
  const picked = [1,2,3,4,5,6,0].filter(d=>task.days.includes(d));
  const list = picked.join();
  return list==='1,2,3,4,5' ? 'Hafta içi' : list==='6,0' ? 'Hafta sonu' : picked.map(d=>weekdays[d]).join(', ');
}
// Keep a completed task in view even if its days change afterwards.
function todayTasks() {
  return state.tasks.filter(t=>runsOn(t,day) || state.days[day]?.[t.id]);
}
// Required tasks decide the day on their own. Without any, a share of the list does.
function dayGoal() {
  const awards = state.days[day] || {};
  const tasks = todayTasks();
  const required = tasks.filter(t=>t.required);
  const pool = required.length ? required : tasks;
  const need = required.length || Math.ceil(pool.length * STREAK_PERCENT / 100);
  const left = Math.max(0,need - pool.filter(t=>awards[t.id]).length);
  return {left, required:required.length > 0, met:need > 0 && !left, free:state.tasks.length > 0 && !tasks.length};
}
function fullDayEligible() {
  const tasks = todayTasks();
  return tasks.length >= 2 && tasks.every(t=>state.days[day]?.[t.id]);
}
// Store the verdict while the day is live. Later task edits never rewrite an old streak.
function recordDay() {
  if (day !== dayKey()) return;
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
// ones that passed while the app was closed, and spend a streak freeze if needed.
function settleDays() {
  let changed = false, froze = 0;
  if (!state.seen) { state.seen = day; changed = true; }
  const date = new Date(state.seen+'T12:00');
  while (state.seen < day) {
    const key = state.seen;
    if (!state.kept[key]) {
      if (!state.days[key] && state.tasks.length && !state.tasks.some(t=>runsOn(t,key))) {
        state.kept[key] = 'free';
        changed = true;
      } else if (state.freezes > 0 && hadActiveStreakBefore(key)) {
        state.freezes--;
        state.kept[key] = 'frozen';
        froze++;
        changed = true;
      }
    }
    date.setDate(date.getDate()+1);
    state.seen = calendarKey(date);
    changed = true;
  }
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
  if (force || settled.changed || needRecord) {
    recordDay();
    if (settled.froze && state._cloud) state._cloud.pending = makeId();
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
    if (settled.froze) toast('Seri koruma kullanıldı · serin bozulmadı!');
  }
}
persistPassive(loaded.migrated);
function save() {
  recordDay();
  if (state._cloud) state._cloud.pending = makeId();
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    $('storageError').hidden = true;
  } catch {
    $('storageError').hidden = false;
  }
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
  for (const purchase of state.purchases) gold -= purchase.gold;
  return {gold, totalXP:xp, xp:xp % XP_PER_LEVEL, level:1 + Math.floor(xp / XP_PER_LEVEL)};
}

// Undo today's award for a task, including the records that belong to it.
function takeBack(id) {
  for (const book of [state.days,state.earnedSkills,state.earnedXP]) {
    if (!book[day]) continue;
    delete book[day][id];
    if (!Object.keys(book[day]).length) delete book[day];
  }
}
function toggle(task) {
  if (day !== dayKey()) {
    refreshDay();
    toast('Yeni gün başladı. Görevleri yeniden kontrol et.');
    return;
  }
  const awards = state.days[day] ??= {};
  const before = totals();
  const counted = dayGoal().met;
  let message, unlocked = [];
  if (awards[task.id]) {
    const amount = awards[task.id];
    const bonus = state.bonuses[day];
    const bonusGold = bonus?.gold || 0;
    if (before.gold < amount + bonusGold) {
      toast('Altını harcadığın için bu tiki kaldıramazsın.');
      render();
      return;
    }
    message = 'Geri alındı · −' + amount + ' altın · −' + xpOf(day,task.id) + ' XP · ' +
      skills[state.earnedSkills[day][task.id]][0] +
      (bonus ? ' · Tam gün bonusu geri alındı' : '');
    takeBack(task.id);
    if (bonus) delete state.bonuses[day];
  } else {
    const xp = efforts[task.effort][1];
    awards[task.id] = task.gold;
    (state.earnedSkills[day] ??= {})[task.id] = task.skill;
    (state.earnedXP[day] ??= {})[task.id] = xp;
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
    message = (level > before.level ? 'Seviye ' + level + '! ' : '') +
      '+' + task.gold + ' altın · +' + xp + ' XP · ' + skillNotice +
      (bonusEarned ? ' · Tam gün bonusu +' + FULL_DAY_GOLD + ' altın +' + FULL_DAY_XP + ' XP!' :
        !counted && dayGoal().met ? ' · Seriye sayıldı' : '');
  }
  save();
  toast(message);
  if (unlocked.length) celebrate(unlocked);
}
function taskRow(task, earned) {
  const row = $('row').content.firstElementChild.cloneNode(true);
  row.id = 'task-' + task.id;
  row.classList.toggle('done', Boolean(earned));
  row.querySelector('strong').textContent = task.name;
  row.querySelector('time').textContent = task.time || 'Gün içinde';
  const skill = skills[state.earnedSkills[day]?.[task.id] ?? task.skill];
  row.querySelector('.skillTag').textContent = skill[0];
  row.querySelector('.skillTag').style.color = skill[2];
  row.querySelector('.repeat').hidden = !task.days;
  row.querySelector('.repeat').textContent = '· ' + repeatText(task);
  row.querySelector('.mutedTag').hidden = !(task.time && task.notify === false);
  row.querySelector('.must').hidden = !task.required;
  row.querySelector('b').textContent = '+' + (earned || task.gold);
  row.querySelector('.xpTag').textContent = (earned ? xpOf(day,task.id) : efforts[task.effort][1]) + ' XP';
  pixelArt.icon(row.querySelector('label canvas'), task.icon);
  pixelArt.icon(row.querySelector('.reward canvas'), 'coin');
  const checkbox = row.querySelector('input');
  checkbox.checked = Boolean(earned);
  checkbox.setAttribute('aria-label', task.name + (task.time ? ', ' + task.time : ', gün içinde') + (task.required ? ', zorunlu' : ''));
  checkbox.onchange = () => {
    toggle(task);
    $('task-' + task.id)?.querySelector('input').focus({preventScroll:true});
  };
  const edit = row.querySelector('.edit');
  edit.setAttribute('aria-label',task.name + ' görevini düzenle');
  edit.onclick = () => openEditor(task);
  return row;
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
    verdict === 'free' ? 'Boş gün (seri korundu)' : 'Seriye sayılmadı';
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
    empty.textContent = verdict === 'free' ? 'Bu gün için planlı görev yoktu.' : 'Bu gün tamamlanan görev yok.';
    list.append(empty);
  } else {
    for (const [id,gold] of entries) {
      const info = state.tasks.find(t=>t.id===id) || state.archive[id];
      const skillKey = state.earnedSkills[key]?.[id] || info?.skill || 'focus';
      const skill = skills[skillKey] || skills.focus;
      const line = document.createElement('div');
      line.className = 'detailRow';
      const icon = document.createElement('canvas');
      icon.setAttribute('aria-hidden','true');
      pixelArt.icon(icon, info?.icon && symbols[info.icon] ? info.icon : 'star');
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
  box.replaceChildren(head,list);
}
function renderHistory(totalXP) {
  if (!$('heatmap')) return;
  if (selectedDay > day) selectedDay = day;
  const current = streak(), best = bestStreak();
  const totalDone = Object.values(state.days).reduce((n,d)=>n+Object.keys(d).length,0);
  let kept30 = 0, planned30 = 0;
  const probe = new Date(day+'T12:00');
  for (let i=0;i<30;i++) {
    const k = calendarKey(probe);
    const v = k === day ? (dayGoal().met ? true : dayGoal().free ? 'free' : state.kept[k]) : state.kept[k];
    if (v !== 'free') planned30++;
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
  const end = new Date(day+'T12:00');
  end.setDate(end.getDate() + ((7 - end.getDay()) % 7));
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

  // Per-task completion rate over the last 30 days (since task creation).
  const start30 = new Date(day+'T12:00');
  start30.setDate(start30.getDate() - 29);
  const floor30 = calendarKey(start30);
  const rows = state.tasks.map(task=>{
    const from = task.created && task.created > floor30 ? task.created : floor30;
    let scheduled = 0, done = 0;
    const d = new Date(from+'T12:00');
    while (calendarKey(d) <= day) {
      const k = calendarKey(d);
      const completed = Boolean(state.days[k]?.[task.id]);
      if (runsOn(task,k) || completed) {
        scheduled++;
        if (completed) done++;
      }
      d.setDate(d.getDate()+1);
    }
    const pct = scheduled ? Math.round(done / scheduled * 100) : 0;
    const item = document.createElement('div');
    item.className = 'rateRow';
    const icon = document.createElement('canvas');
    icon.setAttribute('aria-hidden','true');
    pixelArt.icon(icon, task.icon);
    const body = document.createElement('div');
    const head = document.createElement('div');
    head.className = 'rateHead';
    const name = document.createElement('strong');
    name.textContent = task.name;
    const num = document.createElement('span');
    num.textContent = done + '/' + scheduled + ' · %' + pct;
    head.append(name,num);
    const bar = document.createElement('progress');
    bar.max = 100;
    bar.value = pct;
    bar.setAttribute('aria-label',task.name + ' son 30 gün başarı oranı');
    body.append(head,bar);
    item.append(icon,body);
    return item;
  });
  if (!rows.length) {
    const empty = document.createElement('p');
    empty.textContent = 'İstatistik için önce görev ekle.';
    $('taskStats').replaceChildren(empty);
  } else {
    $('taskStats').replaceChildren(...rows);
  }
}
function render() {
  const settled = settleDays();
  if (settled.changed) {
    if (settled.froze && state._cloud) state._cloud.pending = makeId();
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
    if (settled.froze) toast('Seri koruma kullanıldı · serin bozulmadı!');
  }
  const {gold, totalXP, xp, level} = totals();
  renderCharacter(level);
  $('wallet').textContent = gold;
  $('xp').textContent = xp + ' / ' + XP_PER_LEVEL + ' XP';
  $('level').textContent = level;
  $('next').textContent = 'Seviye ' + (level+1);
  $('bar').max = XP_PER_LEVEL;
  $('bar').value = xp;
  $('streak').textContent = streak() + ' günlük seri';
  const goal = dayGoal();
  $('goal').hidden = !state.tasks.length;
  $('goal').classList.toggle('met',goal.met);
  const freezeNote = state.freezes ? ' · ' + state.freezes + ' koruma' : '';
  $('goalText').textContent = (goal.met ? 'Bugün seriye sayıldı' :
    goal.free ? 'Bugün boş gün, serin bozulmaz' :
    'Seri için bugün ' + goal.left + (goal.required ? ' zorunlu' : '') + ' görev daha') + freezeNote;
  $('today').dateTime = day;
  $('today').textContent = new Date(day+'T12:00').toLocaleDateString('tr-TR',{day:'numeric',month:'long',weekday:'long'});
  const awards = state.days[day] || {};
  const order = task => !task.time ? '2' + task.name : (isLate(task.time) ? '1' : '0') + task.time;
  state.tasks.sort((a,b)=>order(a).localeCompare(order(b)));
  const tasks = todayTasks();
  const count = tasks.filter(t=>awards[t.id]).length;
  const total = tasks.length;
  $('progress').textContent = count + '/' + total + ' görev';
  $('tasks').replaceChildren(...tasks.map(task=>taskRow(task,awards[task.id])));
  const later = state.tasks.filter(t=>!tasks.includes(t));
  $('later').hidden = !later.length;
  $('laterTitle').textContent = 'Bugün olmayan görevler (' + later.length + ')';
  $('laterTasks').replaceChildren(...later.map(task=>{
    const row = taskRow(task);
    row.classList.add('off');
    row.querySelector('label input').remove();
    return row;
  }));
  const bonus = state.bonuses[day];
  $('note').textContent = !state.tasks.length ? 'Başlamak için ilk günlük görevini ekle.' :
    !total ? 'Bugün için planlı görevin yok.' :
    bonus ? 'Bugünün tüm görevlerini tamamladın! (+' + bonus.gold + ' altın · +' + bonus.xp + ' XP bonus)' :
    count === total ? 'Bugünün tüm görevlerini tamamladın!' :
    total >= 2 ? 'Tüm görevleri tamamla: +' + FULL_DAY_GOLD + ' altın · +' + FULL_DAY_XP + ' XP bonus! Gün 04.00’te yenilenir.' :
    'Zor görev daha çok XP kazandırır. Görevler saat 04.00’te yenilenir.';
  renderHistory(totalXP);
  if ($('shop').open) renderShop();
}

for (const [value,name] of Object.entries(symbols)) {
  const label = document.createElement('label');
  const radio = document.createElement('input');
  radio.type = 'radio';
  radio.name = 'icon';
  radio.value = value;
  radio.setAttribute('aria-label',name);
  const canvas = document.createElement('canvas');
  pixelArt.icon(canvas,value);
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
function pickedDays() {
  return [...$('weekdays').querySelectorAll(':checked')].map(box=>Number(box.value)).sort();
}
function checkDays() {
  $('weekdays').querySelector('input').setCustomValidity(pickedDays().length ? '' : 'En az bir gün seç.');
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
let editing;
function openEditor(task,skill='focus') {
  $('taskSkill').value = task?.skill ?? skill;
  editing = task;
  $('editTitle').textContent = task ? 'Görevi düzenle' : 'Yeni görev';
  $('taskName').value = task?.name ?? '';
  $('taskTime').value = task ? (task.time ?? '') : '17:00';
  $('taskGold').value = task?.gold ?? 10;
  $('taskForm').elements.icon.value = task?.icon ?? 'water';
  $('taskForm').elements.effort.value = task?.effort ?? 'mid';
  $('taskRequired').checked = Boolean(task?.required);
  $('taskNotify').checked = Boolean($('taskTime').value) && task?.notify !== false;
  for (const box of $('weekdays').querySelectorAll('input')) box.checked = !task?.days || task.days.includes(Number(box.value));
  checkDays();
  syncTimeFields();
  $('remove').hidden = !task;
  $('repeat').textContent = task && state.days[day]?.[task.id]
    ? 'Bugünkü ödülünü aldın. Ödül, zorluk ve yetenek değişikliği sonraki tamamlamada geçerli.'
    : 'Saati boş bırakırsan görev gün içinde istediğin zaman yapılabilir.';
  $('editor').showModal();
}
$('add').onclick = () => openEditor();
$('taskForm').onsubmit = event => {
  event.preventDefault();
  const name = $('taskName').value.trim();
  if (!name) return $('taskName').focus();
  const task = editing || {id:makeId(),created:day};
  const days = pickedDays();
  const time = $('taskTime').value;
  Object.assign(task,{
    name, time, gold:$('taskGold').valueAsNumber,
    skill:$('taskSkill').value, effort:$('taskForm').elements.effort.value,
    icon:$('taskForm').elements.icon.value, required:$('taskRequired').checked,
    notify:time && !$('taskNotify').checked ? false : undefined,
    days:days.length===7 ? undefined : days
  });
  if (!editing) state.tasks.push(task);
  $('editor').close();
  save();
  if (!todayTasks().includes(task)) toast('Kaydedildi · ' + repeatText(task) + '. Bugün listede yok.');
  else if (!editing && location.hash==='#karakter') toast('Görev eklendi · '+skills[task.skill][0]);
};
// Deleting a task also returns today's award. Otherwise adding it again would pay twice.
$('remove').onclick = () => {
  const {id,name,icon,skill,created} = editing;
  const gold = state.days[day]?.[id] || 0;
  const bonus = gold ? state.bonuses[day] : null;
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
      if (bonus) delete state.bonuses[day];
      if (past) state.archive[id] = {name,icon,skill,created,deleted:day};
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
  if (state.freezes >= MAX_FREEZES) return;
  ask('Seri Koruma', FREEZE_COST + ' altın harcayıp 1 günlük Seri Koruma almak istiyor musun? Hedef tutmayan bir günde otomatik devreye girer.', 'Satın al', () => {
    if (totals().gold < FREEZE_COST || state.freezes >= MAX_FREEZES) return;
    state.freezes++;
    state.purchases.push({id:makeId(), name:'Seri Koruma', gold:FREEZE_COST, date:dayKey(), kind:'freeze', used:true});
    save();
    toast('Seri Koruma eklendi! −' + FREEZE_COST + ' altın');
  });
}
function buy(reward) {
  ask(reward.name, reward.gold + ' altın harcayıp bu ödülü çantana eklemek istiyor musun?', 'Satın al', () => {
    if (totals().gold < reward.gold) return;
    state.purchases.push({id:makeId(), rewardId:reward.id, name:reward.name, gold:reward.gold, date:dayKey(), used:false});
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
    if (kind==='armor') pixelArt.portrait(canvas,tierOf(item));
    else pixelArt.preview(canvas,item.id);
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
      purchase.used = true;
      purchase.usedDate = dayKey();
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
  $('shop').showModal();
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
}
window.addEventListener('storage',event=>{
  if (event.key !== KEY && event.key !== null) return;
  document.querySelectorAll('dialog[open]').forEach(dialog=>dialog.close());
  state = load().data;
  render();
});
document.addEventListener('visibilitychange',refreshDay);
window.addEventListener('pageshow',refreshDay);
setInterval(refreshDay,10000);
render();
