'use strict';
const $ = id => document.getElementById(id);
const KEY = 'lifequest.v1';
const XP_PER_LEVEL = 100;
const STREAK_PERCENT = 60;
const DAY_START = 4;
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
const isLate = time => Number(time.slice(0,2)) < DAY_START;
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
// Store the verdict while the day is live. Later task edits never rewrite an old streak.
function recordDay() {
  if (day !== dayKey()) return;
  const goal = dayGoal();
  if (goal.met) state.kept[day] = true;
  else if (goal.free) state.kept[day] = 'free';
  else delete state.kept[day];
}
// Days without a planned task neither extend nor break the streak. Fill in the
// ones that passed while the app was closed, when the task list could not change.
function settleDays() {
  state.seen ??= day;
  const date = new Date(state.seen+'T12:00');
  while (state.seen < day) {
    const key = state.seen;
    if (!state.kept[key] && !state.days[key] && state.tasks.length && !state.tasks.some(t=>runsOn(t,key)))
      state.kept[key] = 'free';
    date.setDate(date.getDate()+1);
    state.seen = calendarKey(date);
  }
}
function streak() {
  const date = new Date(day+'T12:00');
  let count = 0, verdict;
  const previous = () => date.setDate(date.getDate()-1);
  if (dayGoal().met) count++;
  previous();
  while ((verdict = state.kept[calendarKey(date)])) {
    if (verdict !== 'free') count++;
    previous();
  }
  return count;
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
if (loaded.migrated || (dayGoal().met && !state.kept[day])) {
  recordDay();
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
}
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
  for (const purchase of state.purchases) gold -= purchase.gold;
  return {gold, xp:xp % XP_PER_LEVEL, level:1 + Math.floor(xp / XP_PER_LEVEL)};
}

// Undo today's award for a task, including the records that belong to it.
function takeBack(id) {
  for (const book of [state.days,state.earnedSkills,state.earnedXP]) {
    if (!book[day]) continue;
    delete book[day][id];
    if (!Object.keys(book[day]).length) delete book[day];
  }
}

let toastTimer;
function toast(message) {
  clearTimeout(toastTimer);
  $('toast').textContent = message;
  $('toast').classList.add('show');
  toastTimer = setTimeout(()=>$('toast').classList.remove('show'),2400);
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
    if (before.gold < amount) {
      toast('Altını harcadığın için bu tiki kaldıramazsın.');
      render();
      return;
    }
    message = 'Geri alındı · −' + amount + ' altın · −' + xpOf(day,task.id) + ' XP · ' +
      skills[state.earnedSkills[day][task.id]][0];
    takeBack(task.id);
  } else {
    const xp = efforts[task.effort][1];
    awards[task.id] = task.gold;
    (state.earnedSkills[day] ??= {})[task.id] = task.skill;
    (state.earnedXP[day] ??= {})[task.id] = xp;
    const skillXP = skillTotals()[task.skill];
    const skillLevel = Math.floor(skillXP / skillStep);
    const skillNotice = skills[task.skill][0] +
      (skillLevel > Math.floor((skillXP - xp) / skillStep) ? ' Sv. ' + (skillLevel+1) + '!' : '');
    const level = totals().level;
    unlocked = unlock(level);
    message = (level > before.level ? 'Seviye ' + level + '! ' : '') +
      '+' + task.gold + ' altın · +' + xp + ' XP · ' + skillNotice +
      (!counted && dayGoal().met ? ' · Seriye sayıldı' : '');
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
  row.querySelector('time').textContent = task.time;
  const skill = skills[state.earnedSkills[day]?.[task.id] ?? task.skill];
  row.querySelector('.skillTag').textContent = skill[0];
  row.querySelector('.skillTag').style.color = skill[2];
  row.querySelector('.repeat').hidden = !task.days;
  row.querySelector('.repeat').textContent = '· ' + repeatText(task);
  row.querySelector('.must').hidden = !task.required;
  row.querySelector('b').textContent = '+' + (earned || task.gold);
  row.querySelector('.xpTag').textContent = (earned ? xpOf(day,task.id) : efforts[task.effort][1]) + ' XP';
  pixelArt.icon(row.querySelector('label canvas'), task.icon);
  pixelArt.icon(row.querySelector('.reward canvas'), 'coin');
  const checkbox = row.querySelector('input');
  checkbox.checked = Boolean(earned);
  checkbox.setAttribute('aria-label', task.name + ', ' + task.time + (task.required ? ', zorunlu' : ''));
  checkbox.onchange = () => {
    toggle(task);
    $('task-' + task.id)?.querySelector('input').focus({preventScroll:true});
  };
  const edit = row.querySelector('.edit');
  edit.setAttribute('aria-label',task.name + ' görevini düzenle');
  edit.onclick = () => openEditor(task);
  return row;
}
function render() {
  settleDays();
  const {gold, xp, level} = totals();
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
  $('goalText').textContent = goal.met ? 'Bugün seriye sayıldı' :
    goal.free ? 'Bugün boş gün, serin bozulmaz' :
    'Seri için bugün ' + goal.left + (goal.required ? ' zorunlu' : '') + ' görev daha';
  $('today').dateTime = day;
  $('today').textContent = new Date(day+'T12:00').toLocaleDateString('tr-TR',{day:'numeric',month:'long',weekday:'long'});
  const awards = state.days[day] || {};
  const order = task => (isLate(task.time) ? '1' : '0') + task.time;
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
  $('note').textContent = !state.tasks.length ? 'Başlamak için ilk günlük görevini ekle.' :
    !total ? 'Bugün için planlı görevin yok.' :
    count === total ? 'Bugünün tüm görevlerini tamamladın!' :
    'Zor görev daha çok XP kazandırır. Görevler saat 04.00’te yenilenir.';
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
function pickedDays() {
  return [...$('weekdays').querySelectorAll(':checked')].map(box=>Number(box.value)).sort();
}
function checkDays() {
  $('weekdays').querySelector('input').setCustomValidity(pickedDays().length ? '' : 'En az bir gün seç.');
}
function lateHint() {
  $('lateHint').hidden = !$('taskTime').value || !isLate($('taskTime').value);
}
$('taskTime').oninput = lateHint;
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
  $('taskTime').value = task?.time ?? '17:00';
  $('taskGold').value = task?.gold ?? 10;
  $('taskForm').elements.icon.value = task?.icon ?? 'water';
  $('taskForm').elements.effort.value = task?.effort ?? 'mid';
  $('taskRequired').checked = Boolean(task?.required);
  for (const box of $('weekdays').querySelectorAll('input')) box.checked = !task?.days || task.days.includes(Number(box.value));
  checkDays();
  lateHint();
  $('remove').hidden = !task;
  $('repeat').textContent = task && state.days[day]?.[task.id]
    ? 'Bugünkü ödülünü aldın. Ödül, zorluk ve yetenek değişikliği sonraki tamamlamada geçerli.'
    : 'Bildirimler için görev listesindeki zil simgesine dokun.';
  $('editor').showModal();
}
$('add').onclick = () => openEditor();
$('taskForm').onsubmit = event => {
  event.preventDefault();
  const name = $('taskName').value.trim();
  if (!name) return $('taskName').focus();
  const task = editing || {id:makeId(),created:day};
  const days = pickedDays();
  Object.assign(task,{name,time:$('taskTime').value,gold:$('taskGold').valueAsNumber,
    skill:$('taskSkill').value,effort:$('taskForm').elements.effort.value,icon:$('taskForm').elements.icon.value,required:$('taskRequired').checked,
    days:days.length===7 ? undefined : days});
  if (!editing) state.tasks.push(task);
  $('editor').close();
  save();
  if (!todayTasks().includes(task)) toast('Kaydedildi · ' + repeatText(task) + '. Bugün listede yok.');
  else if (!editing && location.hash==='#karakter') toast('Görev eklendi · '+skills[task.skill][0]);
};
// Deleting a task also returns today's award. Otherwise adding it again would pay twice.
$('remove').onclick = () => {
  const {id,name,icon,skill,created} = editing;
  const gold = state.days[day]?.[id];
  if (gold > totals().gold) {
    ask('Bu görev bugün silinemez','Bugün bu görevden kazandığın ' + gold +
      ' altını harcadın. Saat 04.00’ten sonra silebilirsin.','Tamam',()=>{});
    return;
  }
  // Keep what a history view needs. A task without any past is just a mistake.
  const past = created < day || Object.keys(state.days).some(date=>date!==day && state.days[date][id]);
  ask('Görev silinsin mi?',name + ' listeden kaldırılacak.' +
    (gold ? ' Bugün kazandığın ' + gold + ' altın ve ' + xpOf(day,id) + ' XP geri alınacak.' : '') +
    (past ? ' Önceki günlerin kazancı sende kalır, adı geçmiş kayıtlarında saklanır.' : ''),'Sil',()=>{
      takeBack(id);
      if (past) state.archive[id] = {name,icon,skill,created,deleted:day};
      state.tasks = state.tasks.filter(t=>t.id!==id);
      $('editor').close();
      save();
    });
};

function buy(reward) {
  ask(reward.name, reward.gold + ' altın harcayıp bu ödülü almak istiyor musun?', 'Satın al', () => {
    if (totals().gold < reward.gold) return;
    state.purchases.push({...reward,date:dayKey()});
    $('shop').close();
    save();
    toast('Ödül senin! −' + reward.gold + ' altın');
  });
}
function shopItem(reward, gold) {
  const row = document.createElement('div');
  row.className = 'item';
  const name = document.createElement('span');
  name.textContent = reward.name;
  const button = document.createElement('button');
  button.textContent = reward.gold + ' altın';
  button.disabled = reward.gold > gold;
  button.setAttribute('aria-label',reward.name + ' · ' + button.textContent);
  button.onclick = () => buy(reward);
  const remove = document.createElement('button');
  remove.textContent = '×';
  remove.setAttribute('aria-label',reward.name + ' ödülünü sil');
  remove.onclick = () => ask('Ödül silinsin mi?',reward.name + ' dükkandan kaldırılacak.','Sil',()=>{
    state.rewards = state.rewards.filter(r=>r.id!==reward.id);
    save();
  });
  row.append(name,button,remove);
  return row;
}
function renderShop() {
  const {gold} = totals();
  $('balance').textContent = 'Bakiyen ' + gold + ' altın. Kendine bir ödül seç.';
  $('items').replaceChildren(...state.rewards.map(reward=>shopItem(reward,gold)));
  $('history').replaceChildren(...state.purchases.slice().reverse().map(purchase=>{
    const line = document.createElement('p');
    line.textContent = purchase.date.split('-').reverse().join('.') + ' · ' + purchase.name +
      ' · −' + purchase.gold + ' altın';
    return line;
  }));
  if (!state.purchases.length) $('history').textContent = 'Henüz ödül almadın.';
}
$('openShop').onclick = () => {
  renderShop();
  $('shop').showModal();
};
$('rewardForm').onsubmit = event => {
  event.preventDefault();
  const name = $('prize').value.trim();
  if (!name) return $('prize').focus();
  state.rewards.push({id:makeId(),name,gold:$('price').valueAsNumber});
  $('rewardForm').reset();
  save();
};
document.querySelectorAll('.close').forEach(button=>{
  button.onclick = () => button.closest('dialog').close();
});
function refreshDay() {
  if (day === dayKey()) return;
  day = dayKey();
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
