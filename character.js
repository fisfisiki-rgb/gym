'use strict';
const skills = {
  power: ['Güç','gym','#a14434','Antrenman yap'],
  mind: ['Zekâ','book','#285987','Kitap oku'],
  health: ['Sağlık','heart','#216645','Yürüyüş yap'],
  focus: ['Disiplin','bolt','#875011','Erken kalk'],
  money: ['Finans','coin','#755807','Birikim yap'],
  charm: ['Karizma','jewel','#754882','Bir arkadaşını ara']
};
// Everything a level or shop purchase can open.
const collection = {
  armor: [
    {id:'steel',level:1,name:'Çelik Şövalye'},{id:'ice',level:3,name:'Buz Şövalyesi'},
    {id:'gold',level:5,name:'Altın Muhafız'},{id:'star',level:10,name:'Yıldız Şampiyonu'},
    {id:'flame',level:15,name:'Kor Şövalyesi'},{id:'shadow',level:25,name:'Gölge Lordu'},
    {id:'emerald',price:600,name:'Zümrüt Şövalye'},{id:'royal',price:2000,name:'Kraliyet Şövalyesi'}
  ],
  scene: [
    {id:'dusk',level:1,name:'Gün Batımı'},{id:'night',level:4,name:'Yıldızlı Gece'},
    {id:'snow',level:7,name:'Kar Vadisi'},{id:'spring',level:12,name:'Bahar Sabahı'},
    {id:'ember',level:20,name:'Yanardağ'},
    {id:'aurora',price:800,name:'Kuzey Işıkları'},{id:'sakura',price:1200,name:'Ay Bahçesi'}
  ],
  title: [
    {id:'apprentice',level:1,name:'Çırak'},{id:'wanderer',level:2,name:'Gezgin'},
    {id:'explorer',level:6,name:'Kâşif'},{id:'hero',level:9,name:'Kahraman'},
    {id:'master',level:14,name:'Usta'},{id:'legend',level:18,name:'Efsane'},
    {id:'immortal',level:30,name:'Ölümsüz'}
  ]
};
const kinds = {armor:'zırh', scene:'manzara', title:'unvan'};
const skillStep = 50;
const efforts = {easy:['Kolay',5], mid:['Orta',10], hard:['Zor',25]};
// Every award was worth this much before tasks had an effort.
const LEGACY_XP = 10;
// The first level takes this much XP. Every later one takes a bit more than the last.
const LEVEL_XP = 100;
const LEVEL_GROWTH = 20;
const levelCost = level => LEVEL_XP + (level-1) * LEVEL_GROWTH;
function levelAt(xp) {
  let level = 1;
  while (xp >= levelCost(level)) xp -= levelCost(level++);
  return {level, xp, need:levelCost(level)};
}
// Every level used to take 100 XP. Return the XP an older save needs on top of its own
// to keep its level and its progress in that level on the steeper curve.
function headStart(data) {
  let xp = 0;
  for (const [date,awards] of Object.entries(data.days))
    for (const id of Object.keys(awards)) xp += data.earnedXP[date]?.[id] ?? LEGACY_XP;
  for (const bonus of Object.values(data.bonuses)) xp += bonus.xp || 0;
  const done = Math.floor(xp / LEVEL_XP);
  return LEVEL_GROWTH * done * (done-1) / 2;
}
const select = document.getElementById('taskSkill');
for (const [key,[name]] of Object.entries(skills)) select.add(new Option(name,key));

// Older saves contain only gold. Freeze the inferred skill for each existing award
// and fill in the fields that later versions added to tasks.
function withSkills(data) {
  data.earnedSkills ??= {};
  data.look ??= {};
  prepareGame(data);
  data.earnedXP ??= {};
  data.archive ??= {};
  data.bonuses ??= {};
  data.owned ??= [];
  data.freezes ??= 0;
  data.counts ??= {};
  data.skipped ??= {};
  data.headStart ??= headStart(data);
  // Days on leave and the rank as an office. The record starts with the first day not yet settled.
  data.leave ??= {};
  data.command ??= {};
  data.command.since ??= data.seen || dayKey();
  const assigned = {water:'health',walk:'health',creatine:'power',gym:'power',book:'mind'};
  const icons = {water:'health',shoes:'health',book:'mind',gym:'power',potion:'power'};
  for (const task of data.tasks) {
    task.skill ??= assigned[task.id] || icons[task.icon] || 'focus';
    assigned[task.id] = task.skill;
    task.effort ??= {water:'easy',walk:'mid',creatine:'easy',gym:'hard',book:'mid'}[task.id] ||
      (task.gold < 10 ? 'easy' : task.gold < 25 ? 'mid' : 'hard');
    task.created ??= Object.keys(data.days).filter(date=>data.days[date][task.id]).sort()[0] || dayKey();
  }
  for (const [date,awards] of Object.entries(data.days)) {
    const earned = data.earnedSkills[date] ??= {};
    for (const id of Object.keys(awards)) earned[id] ??= assigned[id] || 'focus';
  }
  return data;
}

const xpOf = (date, id) => state.earnedXP[date]?.[id] ?? LEGACY_XP;
function skillTotals() {
  const xp = Object.fromEntries(Object.keys(skills).map(key=>[key,0]));
  for (const [date,earned] of Object.entries(state.earnedSkills)) {
    for (const [id,skill] of Object.entries(earned)) xp[skill] += xpOf(date,id);
  }
  for (const f of Object.values(state.focus).flat()) xp[f.s] += f.x;
  for (const t of [...Object.values(state.english?.days || {}),...Object.values(state.wisdom?.days || {})]) xp.mind += t.x || 0;
  return xp;
}

function isUnlocked(item, level) {
  return item.price ? state.owned.includes(item.id) : item.level <= level;
}
// Wear the picked item. Without a valid pick, the newest level-unlocked one is shown.
function wearing(kind, level) {
  const open = collection[kind].filter(item=>isUnlocked(item,level));
  return open.find(item=>item.id && item.id===state.look[kind]) ||
    open.filter(item=>!item.price).at(-1) || open[0];
}
const tierOf = armor => collection.armor.indexOf(armor);
// Return what a new best level opens and put it on. Regained levels stay silent.
function unlock(level) {
  const best = state.look.best;
  if (level <= best) return [];
  state.look.best = level;
  const items = [];
  for (const kind of Object.keys(kinds)) {
    for (const item of collection[kind]) {
      if (item.price || item.level <= best || item.level > level) continue;
      delete state.look[kind];
      items.push({kind,...item});
    }
  }
  if (typeof arsenal !== 'undefined') {
    for (const w of arsenal) {
      if (w.level > best && w.level <= level) items.push({kind:'weapon',id:w.id,name:w.label,icon:w.icon,swap:w.swap,level:w.level});
    }
  }
  return items;
}
function celebrate(items) {
  $('unlockTitle').textContent = 'Seviye ' + state.look.best + '!';
  $('unlockItems').replaceChildren(...items.map(item=>{
    const row = document.createElement('div');
    if (item.kind==='weapon') {
      const canvas = document.createElement('canvas');
      canvas.className = 'weaponIcon';
      QuestArt.icon(canvas,item.icon,item.swap);
      row.append(canvas);
    } else if (item.kind!=='title') {
      const canvas = document.createElement('canvas');
      canvas.className = item.kind;
      if (item.kind==='armor') QuestArt.portrait(canvas,collection.armor.findIndex(a=>a.id===item.id));
      else QuestArt.preview(canvas,item.id);
      row.append(canvas);
    }
    const label = document.createElement('p');
    label.textContent = item.kind==='weapon' ? 'Yeni saldırı ekipmanı' : 'Yeni ' + kinds[item.kind];
    const name = document.createElement('strong');
    name.textContent = item.name;
    row.append(label,name);
    return row;
  }));
  $('unlock').showModal();
}
function buyCosmetic(kind, item) {
  if (typeof dayKey === 'function' && typeof day === 'string' && day !== dayKey() && typeof refreshDay === 'function') refreshDay();
  if (state.owned.includes(item.id)) return;
  if (totals().gold < item.price) {
    toast(item.price + ' altın gerekli.');
    return;
  }
  ask(item.name, item.price + ' altın harcayıp bu ' + kinds[kind] + ' görünümünü açmak istiyor musun?', 'Satın al', () => {
    if (typeof dayKey === 'function' && typeof day === 'string' && day !== dayKey() && typeof refreshDay === 'function') refreshDay();
    if (totals().gold < item.price || state.owned.includes(item.id)) return;
    state.owned.push(item.id);
    state.look[kind] = item.id;
    if (kind==='scene') setAutoSky(false);
    state.purchases.push({id:makeId(), name:'Koleksiyon · ' + item.name, gold:item.price, date:day, kind:'cosmetic', used:true});

    save();
    toast(item.name + ' açıldı! −' + item.price + ' altın');
  });
}
const cards = [];
for (const kind of ['armor','scene']) {
  for (const item of collection[kind]) {
    const card = document.createElement('button');
    card.type = 'button';
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden','true');
    if (kind==='armor') QuestArt.portrait(canvas,tierOf(item));
    else QuestArt.preview(canvas,item.id);
    const name = document.createElement('b');
    name.textContent = item.name;
    const status = document.createElement('small');
    card.append(canvas,name,status);
    card.onclick = () => {
      if (item.price && !state.owned.includes(item.id)) return buyCosmetic(kind,item);
      state.look[kind] = item.id;
      if (kind==='scene') setAutoSky(false);
      save();
    };
    document.getElementById(kind+'List').append(card);
    cards.push({kind,item,card,status});
  }
}
const titleButtons = [];
for (const item of collection.title) {
  const button = document.createElement('button');
  button.type = 'button';
  const name = document.createElement('b');
  name.textContent = item.name;
  const status = document.createElement('small');
  button.append(name,status);
  button.onclick = () => {
    state.look.title = item.id;
    save();
  };
  document.getElementById('titleList').append(button);
  titleButtons.push({item,button,status});
}

let dressed = '';
function renderCharacter(level) {
  state.look.best = Math.max(state.look.best || 1, level);
  const armor = wearing('armor',level), scene = wearing('scene',level), title = wearing('title',level);
  const sky = skyName(scene.id);
  if (typeof syncArsenal === 'function') syncArsenal(level);
  const eq = typeof heroEquip === 'function' ? heroEquip(false) : state.equip;
  const look = armor.id + sky + JSON.stringify(eq);
  if (look!==dressed) {
    drawHero(sky,tierOf(armor));
    QuestArt.portrait($('portrait'),tierOf(armor),eq);
    dressed = look;
  }
  if (typeof renderNapoleon === 'function') renderNapoleon();
  const nap = typeof rankNow === 'function' ? rankNow() : null;
  $('armorLevel').textContent = nap
    ? 'Napolyon · ' + nap.rank.name + ' · Sv. ' + level
    : 'Seviye ' + level + ' · ' + title.name;
  $('charTitle').textContent = armor.name;
  const next = Object.keys(kinds).flatMap(kind=>collection[kind].map(item=>({kind,...item})))
    .filter(item=>!item.price && item.level>level).sort((a,b)=>a.level-b.level)[0];
  $('upgrade').textContent = next ? next.level+'. seviyede açılacak '+kinds[next.kind]+': '+next.name : 'Tüm seviye ödüllerini açtın!';
  for (const {kind,item,card,status} of cards) {
    const open = isUnlocked(item,level), on = item===(kind==='armor' ? armor : scene) && (kind==='armor'||!$('autoSky').checked);
    card.disabled = !open && !item.price;
    card.classList.toggle('locked',!open);
    card.setAttribute('aria-pressed',on);
    status.textContent = on ? 'Kullanılıyor' : open ? 'Seç' :
      item.price ? item.price + ' altın' : 'Seviye ' + item.level;
  }
  for (const {item,button,status} of titleButtons) {
    const open = item.level <= level, on = item === title;
    button.disabled = !open;
    button.setAttribute('aria-pressed',on);
    status.textContent = on ? 'Seçili' : open ? 'Seç' : 'Sv. ' + item.level;
  }
  const skillXP = skillTotals();
  $('abilities').replaceChildren(...Object.entries(skills).map(([key,[name,icon,color,example]])=>{
    const xp = skillXP[key];
    const level = 1+Math.floor(xp/skillStep);
    const tasks = state.tasks.filter(t=>t.skill===key);
    const item = document.createElement('div');
    item.className = 'ability';
    item.dataset.skill = key;
    item.style.setProperty('--tint',color);
    item.innerHTML = '<canvas aria-hidden="true"></canvas><div><div class="skillHead"><strong></strong><span></span></div><progress></progress><p></p></div><button>+</button>';
    QuestArt.icon(item.querySelector('canvas'),icon);
    item.querySelector('strong').textContent = name+' · Sv. '+level;
    item.querySelector('span').textContent = (xp % skillStep)+' / '+skillStep+' XP';
    const bar = item.querySelector('progress');
    bar.setAttribute('aria-label',name);
    bar.max = skillStep;
    bar.value = xp % skillStep;
    const names = tasks.slice(0,3).map(t=>t.name).join(' · ') + (tasks.length>3 ? ' · +' + (tasks.length-3) + ' görev' : '');
    item.querySelector('p').textContent = names || 'Örn. '+example;
    const add = item.querySelector('button');
    add.setAttribute('aria-label',name+' görevi ekle');
    add.onclick = ()=>openEditor(null,key);
    return item;
  }));
}

function showPage() {
  const tab = ['#odak','#karakter','#gecmis','#bulut','#savas','#market','#ordu','#kalip','#zorla','#fikir'].includes(location.hash) ? location.hash : '#gorevler';
  document.querySelectorAll('.pages a,#cloudLink').forEach(a=>{
    if (a.hash===tab || ['#kalip','#zorla','#fikir'].includes(tab) && a.hash==='#gorevler') a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  });
  document.getElementById('battle').hidden=tab!=='#savas';
  document.getElementById('shop').hidden=tab!=='#market';
  document.getElementById('army').hidden=tab!=='#ordu';
  document.getElementById('phrases').hidden=tab!=='#kalip';
  document.getElementById('force').hidden=tab!=='#zorla';
  document.getElementById('wisdom').hidden=tab!=='#fikir';
  document.querySelector('.hero').hidden=tab!=='#gorevler';
  document.getElementById('character').hidden = tab!=='#karakter';
  document.getElementById('historyPage').hidden = tab!=='#gecmis';
  document.getElementById('cloudPage').hidden = tab!=='#bulut';
  document.getElementById('camp').hidden = tab!=='#odak';
  document.getElementById('daily').hidden = tab!=='#gorevler';
  if (tab!=='#bulut') {
    document.getElementById('secretCode').hidden = true;
    document.getElementById('secretCode').textContent = '';
    document.getElementById('reveal').textContent = 'Kodu göster';
    document.getElementById('codeIn').value = '';
  }
  if (location.hash.startsWith('#task-')) document.getElementById(location.hash.slice(1))?.scrollIntoView();
}
window.addEventListener('hashchange',()=>{showPage(); if (!location.hash.startsWith('#task-')) window.scrollTo(0,0);});
showPage();
