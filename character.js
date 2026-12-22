'use strict';
const skills = {
  power: ['Güç','gym','#ff9986','Antrenman yap'],
  mind: ['Zekâ','book','#81c1ff','Kitap oku'],
  health: ['Sağlık','heart','#72e4b0','Yürüyüş yap'],
  focus: ['Disiplin','bolt','#ffc773','Erken kalk'],
  money: ['Finans','coin','#ffe27c','Birikim yap'],
  charm: ['Karizma','jewel','#d5abff','Bir arkadaşını ara']
};
const outfits = [[1,'Çelik Şövalye'],[3,'Buz Şövalyesi'],[5,'Altın Muhafız'],[10,'Yıldız Şampiyonu']];
const skillStep = 50;
const select = document.getElementById('taskSkill');
for (const [key,[name]] of Object.entries(skills)) select.add(new Option(name,key));

// Older saves contain only gold. Freeze the inferred skill for each existing award.
function withSkills(data) {
  data.earnedSkills ??= {};
  const assigned = {water:'health',walk:'health',creatine:'power',gym:'power',book:'mind'};
  const icons = {water:'health',shoes:'health',book:'mind',gym:'power',potion:'power'};
  for (const task of data.tasks) {
    task.skill ??= assigned[task.id] || icons[task.icon] || 'focus';
    assigned[task.id] = task.skill;
  }
  for (const [date,awards] of Object.entries(data.days)) {
    const earned = data.earnedSkills[date] ??= {};
    for (const id of Object.keys(awards)) earned[id] ??= assigned[id] || 'focus';
  }
  return data;
}

function skillCounts() {
  const counts = Object.fromEntries(Object.keys(skills).map(key=>[key,0]));
  for (const earned of Object.values(state.earnedSkills)) {
    for (const skill of Object.values(earned)) counts[skill]++;
  }
  return counts;
}

let dressed = -1;
function renderCharacter(level) {
  const tier = outfits.findLastIndex(([threshold])=>threshold<=level);
  if (tier!==dressed) {
    pixelArt.dress(tier);
    dressed = tier;
  }
  $('armorLevel').textContent = 'Seviye ' + level;
  $('charTitle').textContent = outfits[tier][1];
  const next = outfits[tier+1];
  $('upgrade').textContent = next ? next[0]+'. seviyede '+next[1]+' görünümünü açacaksın.' : 'Tüm zırhları açtın!';
  const counts = skillCounts();
  $('abilities').replaceChildren(...Object.entries(skills).map(([key,[name,icon,color,example]])=>{
    const xp = counts[key]*XP_PER_TASK;
    const level = 1+Math.floor(xp/skillStep);
    const tasks = state.tasks.filter(t=>t.skill===key);
    const item = document.createElement('div');
    item.className = 'ability';
    item.dataset.skill = key;
    item.style.setProperty('--tint',color);
    item.innerHTML = '<canvas aria-hidden="true"></canvas><div><div class="skillHead"><strong></strong><span></span></div><progress></progress><p></p></div><button>+</button>';
    pixelArt.icon(item.querySelector('canvas'),icon);
    item.querySelector('strong').textContent = name+' · Sv. '+level;
    item.querySelector('span').textContent = (xp % skillStep)+' / '+skillStep+' XP';
    const bar = item.querySelector('progress');
    bar.setAttribute('aria-label',name);
    bar.max = skillStep;
    bar.value = xp % skillStep;
    const names = tasks.map(t=>t.name).join(' · ');
    item.querySelector('p').textContent = names || 'Örn. '+example;
    const add = item.querySelector('button');
    add.setAttribute('aria-label',name+' görevi ekle');
    add.onclick = ()=>openEditor(null,key);
    return item;
  }));
}

function showPage() {
  const tab = ['#karakter','#bulut'].includes(location.hash) ? location.hash : '#gorevler';
  document.querySelectorAll('.pages a').forEach(a=>{
    if (a.hash===tab) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  });
  document.getElementById('character').hidden = tab!=='#karakter';
  document.getElementById('cloudPage').hidden = tab!=='#bulut';
  document.getElementById('daily').hidden = tab!=='#gorevler';
  if (tab!=='#bulut') {
    document.getElementById('secretCode').hidden = true;
    document.getElementById('secretCode').textContent = '';
    document.getElementById('reveal').textContent = 'Kodu göster';
    document.getElementById('codeIn').value = '';
  }
  if (location.hash.startsWith('#task-')) document.getElementById(location.hash.slice(1))?.scrollIntoView();
}
window.addEventListener('hashchange',showPage);
showPage();
