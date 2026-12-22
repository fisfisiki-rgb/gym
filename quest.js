'use strict';
const $ = id => document.getElementById(id);
const KEY = 'lifequest.v1';
const XP_PER_TASK = 10;
const XP_PER_LEVEL = 100;
const STREAK_PERCENT = 60;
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

// Use the local calendar, including when the page stays open past midnight.
function dayKey(date = new Date()) {
  return [date.getFullYear(), date.getMonth()+1, date.getDate()].map(n=>String(n).padStart(2,'0')).join('-');
}
// Required tasks decide the day on their own. Without any, a share of the list does.
function dayGoal() {
  const awards = state.days[day] || {};
  const required = state.tasks.filter(t=>t.required);
  const pool = required.length ? required : state.tasks;
  const need = required.length || Math.ceil(pool.length * STREAK_PERCENT / 100);
  const left = Math.max(0,need - pool.filter(t=>awards[t.id]).length);
  return {left, required:required.length > 0, met:need > 0 && !left};
}
// Store the verdict while the day is live. Later task edits never rewrite an old streak.
function recordDay() {
  if (day !== dayKey()) return;
  if (dayGoal().met) state.kept[day] = true;
  else delete state.kept[day];
}
function streak() {
  const date = new Date();
  let count = 0;
  const previous = () => date.setDate(date.getDate()-1);
  const kept = () => dayKey(date) === day ? dayGoal().met : state.kept[dayKey(date)];
  if (!kept()) previous();
  while (kept()) {
    count++;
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
  for (const awards of Object.values(state.days)) {
    for (const award of Object.values(awards)) {
      gold += award;
      xp += XP_PER_TASK;
    }
  }
  for (const purchase of state.purchases) gold -= purchase.gold;
  return {gold, xp:xp % XP_PER_LEVEL, level:1 + Math.floor(xp / XP_PER_LEVEL)};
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
  let message;
  if (awards[task.id]) {
    const amount = awards[task.id];
    if (before.gold < amount) {
      toast('Altını harcadığın için bu tiki kaldıramazsın.');
      render();
      return;
    }
    const key = state.earnedSkills[day][task.id];
    delete state.earnedSkills[day][task.id];
    if (!Object.keys(state.earnedSkills[day]).length) delete state.earnedSkills[day];
    delete awards[task.id];
    if (!Object.keys(awards).length) delete state.days[day];
    message = 'Geri alındı · −' + amount + ' altın · −' + XP_PER_TASK + ' XP · ' + skills[key][0];
  } else {
    awards[task.id] = task.gold;
    (state.earnedSkills[day] ??= {})[task.id] = task.skill;
    const skillXP = skillCounts()[task.skill] * XP_PER_TASK;
    const skillNotice = skills[task.skill][0] + (skillXP%skillStep===0 ? ' Sv. '+(skillXP/skillStep+1)+'!' : '');
    const level = totals().level;
    message = (level > before.level ? 'Seviye ' + level + '! ' : '') +
      '+' + task.gold + ' altın · +' + XP_PER_TASK + ' XP · ' + skillNotice +
      (!counted && dayGoal().met ? ' · Seriye sayıldı' : '');
  }
  save();
  toast(message);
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
  row.querySelector('.must').hidden = !task.required;
  row.querySelector('b').textContent = '+' + (earned || task.gold);
  pixelArt.icon(row.querySelector('label canvas'), task.icon);
  pixelArt.icon(row.querySelector('.reward canvas'), 'coin');
  const checkbox = row.querySelector('input');
  checkbox.checked = Boolean(earned);
  checkbox.setAttribute('aria-label', task.name + ', ' + task.time + (task.required ? ', zorunlu' : ''));
  checkbox.onchange = () => {
    toggle(task);
    const index = state.tasks.indexOf(task);
    $('tasks').children[index]?.querySelector('input').focus({preventScroll:true});
  };
  const edit = row.querySelector('.edit');
  edit.setAttribute('aria-label',task.name + ' görevini düzenle');
  edit.onclick = () => openEditor(task);
  return row;
}
function render() {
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
    'Seri için bugün ' + goal.left + (goal.required ? ' zorunlu' : '') + ' görev daha';
  $('today').dateTime = day;
  $('today').textContent = new Date().toLocaleDateString('tr-TR',{day:'numeric',month:'long',weekday:'long'});
  const awards = state.days[day] || {};
  state.tasks.sort((a,b)=>a.time.localeCompare(b.time));
  const count = state.tasks.filter(t=>awards[t.id]).length;
  const total = state.tasks.length;
  $('progress').textContent = count + '/' + total + ' görev';
  $('tasks').replaceChildren(...state.tasks.map(task=>taskRow(task,awards[task.id])));
  $('note').textContent = !total ? 'Başlamak için ilk günlük görevini ekle.' :
    count === total ? 'Bugünün tüm görevlerini tamamladın!' :
    'Her görev +' + XP_PER_TASK + ' XP kazandırır. Görevler gece yarısında yenilenir.';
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
  $('taskRequired').checked = Boolean(task?.required);
  $('remove').hidden = !task;
  $('repeat').textContent = task && state.days[day]?.[task.id]
    ? 'Bugünkü ödülünü aldın. Ödül ve yetenek değişikliği sonraki tamamlamada geçerli.'
    : 'Her gün tekrarlanır. Bildirimler için görev listesindeki zil simgesine dokun.';
  $('editor').showModal();
}
$('add').onclick = () => openEditor();
$('taskForm').onsubmit = event => {
  event.preventDefault();
  const name = $('taskName').value.trim();
  if (!name) return $('taskName').focus();
  const task = editing || {id:makeId()};
  Object.assign(task,{name,time:$('taskTime').value,gold:$('taskGold').valueAsNumber,
    skill:$('taskSkill').value,icon:$('taskForm').elements.icon.value,required:$('taskRequired').checked});
  if (!editing) state.tasks.push(task);
  $('editor').close();
  save();
  if (!editing && location.hash==='#karakter') toast('Görev eklendi · '+skills[task.skill][0]);
};
$('remove').onclick = () => ask('Görev silinsin mi?',editing.name +
  ' günlük listeden kaldırılacak. Kazandığın altın ve XP sende kalacak.','Sil',()=>{
    state.tasks = state.tasks.filter(t=>t.id!==editing.id);
    $('editor').close();
    save();
  });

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
