'use strict';
// Ready-made tasks. The fields after the gold are optional: time, days, target and note.
// Tasks marked with side can also be drawn as a side quest, so they must be doable at any hour.
const library = [
  // Güç
  {id:'pushup', skill:'power', icon:'gym', effort:'mid', gold:15, name:'30 şınav çek', note:'Setlere bölebilirsin', side:true},
  {id:'squat', skill:'power', icon:'gym', effort:'mid', gold:15, name:'40 squat yap', note:'Setlere bölebilirsin', side:true},
  {id:'plank', skill:'power', icon:'shield', effort:'easy', gold:10, name:'2 dakika plank yap', side:true},
  {id:'stretch', skill:'power', icon:'gym', effort:'easy', gold:10, name:'10 dakika esneme yap', side:true},
  {id:'stairs', skill:'power', icon:'shoes', effort:'easy', gold:5, name:'Asansör yerine merdiven kullan'},
  {id:'train', skill:'power', icon:'gym', effort:'hard', gold:30, name:'Antrenman yap', time:'18:30'},
  {id:'core', skill:'power', icon:'gym', effort:'mid', gold:15, name:'Karın antrenmanı yap', days:[1,3,5]},
  {id:'run', skill:'power', icon:'shoes', effort:'hard', gold:30, name:'20 dakika koş', time:'17:00', days:[2,4,6]},
  {id:'protein', skill:'power', icon:'potion', effort:'mid', gold:15, name:'Her öğünde protein ye'},
  {id:'trainplan', skill:'power', icon:'book', effort:'easy', gold:5, name:'Yarınki antrenmanı planla', time:'21:30'},
  // Zekâ
  {id:'study', skill:'mind', icon:'book', effort:'hard', gold:30, name:'1 saat ders çalış', time:'15:00', note:'Telefonu başka odaya koy'},
  {id:'pomodoro', skill:'mind', icon:'bolt', effort:'mid', gold:20, name:'Pomodoro tamamla', target:3, note:'25 dakika çalış, 5 dakika ara'},
  {id:'review', skill:'mind', icon:'book', effort:'mid', gold:15, name:'Günün ders notlarını tekrar et', time:'20:30', days:[1,2,3,4,5]},
  {id:'solve', skill:'mind', icon:'star', effort:'mid', gold:15, name:'5 soru çöz', side:true},
  {id:'words', skill:'mind', icon:'book', effort:'mid', gold:15, name:'10 İngilizce kelime öğren', side:true},
  {id:'video', skill:'mind', icon:'star', effort:'easy', gold:10, name:'İngilizce bir video izle', side:true},
  {id:'article', skill:'mind', icon:'book', effort:'mid', gold:15, name:'Bir makale oku', side:true},
  {id:'read15', skill:'mind', icon:'book', effort:'mid', gold:15, name:'15 dakika kitap oku', side:true},
  {id:'pages', skill:'mind', icon:'book', effort:'mid', gold:20, name:'20 sayfa kitap oku', time:'22:00'},
  {id:'learned', skill:'mind', icon:'star', effort:'easy', gold:10, name:'Bugün öğrendiğin bir şeyi yaz', side:true},
  {id:'code', skill:'mind', icon:'bolt', effort:'hard', gold:25, name:'30 dakika kod yaz'},
  {id:'exams', skill:'mind', icon:'flag', effort:'easy', gold:5, name:'Sınav ve teslim tarihlerini kontrol et', time:'10:00', days:[1]},
  // Sağlık
  {id:'water8', skill:'health', icon:'water', effort:'easy', gold:10, name:'8 bardak su iç', target:8},
  {id:'breakfast', skill:'health', icon:'heart', effort:'easy', gold:10, name:'Kahvaltı yap', time:'09:00'},
  {id:'greens', skill:'health', icon:'heart', effort:'easy', gold:10, name:'Bir öğünde sebze ye', side:true},
  {id:'fruit', skill:'health', icon:'heart', effort:'easy', gold:5, name:'Bir meyve ye', side:true},
  {id:'walk30', skill:'health', icon:'shoes', effort:'mid', gold:20, name:'30 dakika yürü'},
  {id:'outside', skill:'health', icon:'shoes', effort:'easy', gold:10, name:'10 dakika temiz hava al', side:true},
  {id:'brisk', skill:'health', icon:'shoes', effort:'mid', gold:15, name:'15 dakika tempolu yürü', side:true},
  {id:'breath', skill:'health', icon:'heart', effort:'easy', gold:10, name:'5 dakika nefes egzersizi yap', side:true},
  {id:'posture', skill:'health', icon:'shield', effort:'easy', gold:5, name:'Ayağa kalkıp omuzlarını aç', side:true},
  {id:'teeth', skill:'health', icon:'heart', effort:'easy', gold:5, name:'Dişlerini fırçala', target:2},
  {id:'caffeine', skill:'health', icon:'potion', effort:'mid', gold:15, name:'Akşam kafein alma'},
  {id:'sleep', skill:'health', icon:'moon', effort:'hard', gold:25, name:'Gece yarısından önce yat', time:'23:45'},
  // Disiplin
  {id:'wake', skill:'focus', icon:'bolt', effort:'mid', gold:15, name:'Alarmı ertelemeden kalk', time:'08:00'},
  {id:'bed', skill:'focus', icon:'moon', effort:'easy', gold:5, name:'Yatağını topla', time:'08:15'},
  {id:'top', skill:'focus', icon:'flag', effort:'hard', gold:30, name:'Günün en önemli işini bitir'},
  {id:'late', skill:'focus', icon:'bolt', effort:'mid', gold:20, name:'Ertelediğin bir işi bitir', side:true},
  {id:'deep', skill:'focus', icon:'bolt', effort:'mid', gold:15, name:'25 dakika telefonsuz çalış', side:true},
  {id:'social', skill:'focus', icon:'shield', effort:'hard', gold:25, name:'Sosyal medyada en fazla 30 dakika geçir'},
  {id:'screen', skill:'focus', icon:'moon', effort:'hard', gold:25, name:'Yatmadan 1 saat önce telefonu bırak', time:'22:45'},
  {id:'room', skill:'focus', icon:'star', effort:'easy', gold:10, name:'Odanı 10 dakika topla', side:true},
  {id:'plan', skill:'focus', icon:'flag', effort:'easy', gold:10, name:'Yarını planla', time:'22:30', side:true},
  {id:'journal', skill:'focus', icon:'book', effort:'easy', gold:10, name:'Günlüğüne üç cümle yaz', time:'22:30', side:true},
  {id:'mail', skill:'focus', icon:'star', effort:'easy', gold:10, name:'Mail kutunu temizle', days:[1,4], side:true},
  {id:'photos', skill:'focus', icon:'star', effort:'easy', gold:5, name:'Telefonundan 20 gereksiz fotoğraf sil', days:[0], side:true},
  {id:'laundry', skill:'focus', icon:'water', effort:'mid', gold:15, name:'Çamaşırları yıka', days:[0]},
  // Finans
  {id:'spend', skill:'money', icon:'coin', effort:'easy', gold:10, name:'Günün harcamasını yaz', time:'21:30', side:true},
  {id:'nospend', skill:'money', icon:'shield', effort:'mid', gold:15, name:'Gereksiz harcama yapma'},
  {id:'homefood', skill:'money', icon:'heart', effort:'mid', gold:15, name:'Dışarıdan yemek söyleme'},
  {id:'save', skill:'money', icon:'coin', effort:'mid', gold:20, name:'Kenara biraz para ayır', days:[5]},
  {id:'budget', skill:'money', icon:'coin', effort:'mid', gold:15, name:'Haftalık bütçeni gözden geçir', time:'18:00', days:[0]},
  {id:'subs', skill:'money', icon:'coin', effort:'easy', gold:10, name:'Kullanmadığın bir aboneliği ara', days:[0], side:true},
  {id:'bills', skill:'money', icon:'flag', effort:'easy', gold:5, name:'Yaklaşan ödemeleri kontrol et', days:[1], side:true},
  {id:'finance', skill:'money', icon:'book', effort:'easy', gold:10, name:'Para yönetimi üzerine 10 dakika oku', side:true},
  {id:'idea', skill:'money', icon:'star', effort:'easy', gold:10, name:'Bir iş fikri yaz', side:true},
  {id:'weekspend', skill:'money', icon:'coin', effort:'mid', gold:15, name:'Son 7 günün harcamasını topla', side:true},
  {id:'project', skill:'money', icon:'bolt', effort:'hard', gold:25, name:'30 dakika kendi projende çalış'},
  // Karizma
  {id:'family', skill:'charm', icon:'heart', effort:'easy', gold:10, name:'Aileni ara', days:[0,3], side:true},
  {id:'friend', skill:'charm', icon:'jewel', effort:'easy', gold:5, name:'Bir arkadaşına hâlini sor', side:true},
  {id:'kind', skill:'charm', icon:'jewel', effort:'easy', gold:10, name:'Birine içten bir iltifat et', side:true},
  {id:'thanks', skill:'charm', icon:'heart', effort:'easy', gold:5, name:'Birine teşekkür et', side:true},
  {id:'stranger', skill:'charm', icon:'jewel', effort:'hard', gold:25, name:'Tanımadığın biriyle sohbet et'},
  {id:'meet', skill:'charm', icon:'flag', effort:'mid', gold:15, name:'Biriyle buluşma planla', days:[4], side:true},
  {id:'speak', skill:'charm', icon:'jewel', effort:'mid', gold:15, name:'5 dakika sesli İngilizce konuş', note:'Kendi kendine de olur', side:true},
  {id:'explain', skill:'charm', icon:'star', effort:'mid', gold:15, name:'Bir konuyu 2 dakika sesli anlat', note:'Kaydedip dinle', side:true},
  {id:'present', skill:'charm', icon:'shield', effort:'mid', gold:10, name:'Sohbet ederken telefona bakma'},
  {id:'outfit', skill:'charm', icon:'jewel', effort:'easy', gold:5, name:'Yarının kıyafetini hazırla', time:'22:00', side:true},
  {id:'skin', skill:'charm', icon:'water', effort:'easy', gold:5, name:'Cilt bakımını yap', time:'22:15', side:true}
];
const packs = [
  ['Ders düzeni',['study','review','top','plan']],
  ['Uyku düzeni',['wake','bed','screen','sleep']],
  ['Güç ve beslenme',['train','protein','water8','stretch']],
  ['Para düzeni',['spend','nospend','save','budget']],
  ['Sosyal hayat',['family','friend','meet','present']]
];
const SIDE_COUNT = 4;
const SIDE_SWAPS = 3;
const SIDE_PREFIX = 'side-';

const sameName = (a, b) => a.trim().toLocaleLowerCase('tr') === b.trim().toLocaleLowerCase('tr');
const inList = item => state.tasks.some(t=>t.lib===item.id || sameName(t.name,item.name));
// Awards of side quests are stored next to the others under a prefixed id.
function sideQuest(id) {
  const item = id.startsWith(SIDE_PREFIX) && library.find(i=>SIDE_PREFIX+i.id===id);
  return item ? {id, name:item.name, note:item.note, icon:item.icon, gold:item.gold,
    effort:item.effort, skill:item.skill, time:'', side:true} : null;
}
// Order by a hash of the seed, so every device draws the same quests for a day.
function shuffled(items, seed) {
  const rank = text => {
    let h = 2166136261;
    for (const c of seed + text) h = Math.imul(h ^ c.charCodeAt(0),16777619);
    h = Math.imul(h ^ (h >>> 15),2246822507);
    return (h ^ (h >>> 13)) >>> 0;
  };
  return items.map(item=>[rank(item.id),item]).sort((a,b)=>a[0]-b[0]).map(pair=>pair[1]);
}
// Pick one quest for a slot: another skill than the rest, not on the list, not just seen.
function drawSide(effort, taken, avoid, seed) {
  const used = taken.map(id=>library.find(i=>i.id===id).skill);
  const pool = shuffled(library.filter(i=>i.side && i.effort===effort && !taken.includes(i.id)),seed);
  return (pool.find(i=>!used.includes(i.skill) && !avoid.includes(i.id) && !inList(i)) ||
    pool.find(i=>!avoid.includes(i.id) && !inList(i)) || pool.find(i=>!inList(i)) || pool[0]).id;
}
// Keep today's draw in the save. Later edits to the list must not reshuffle it.
function ensureSide() {
  if (state.side?.day === day) return false;
  const last = state.side?.ids || [], ids = [];
  for (let i=0;i<SIDE_COUNT;i++) ids.push(drawSide(i<SIDE_COUNT/2 ? 'easy' : 'mid',ids,last,day+i));
  state.side = {day, ids, swaps:0};
  return true;
}
function replaceSide(index) {
  const {ids, swaps} = state.side;
  const old = library.find(i=>i.id===ids[index]);
  const taken = ids.filter((_,i)=>i!==index);
  ids[index] = drawSide(old.effort,taken,[old.id],day+'swap'+swaps+index);
}
function swapSide(index) {
  if (day !== dayKey()) return refreshDay();
  if (state.side.swaps >= SIDE_SWAPS || state.days[day]?.[SIDE_PREFIX+state.side.ids[index]]) return;
  replaceSide(index);
  state.side.swaps++;
  save();
  const left = SIDE_SWAPS - state.side.swaps;
  toast(left ? 'Yan görev değişti · ' + left + ' hakkın kaldı' : 'Yan görev değişti · Bugünlük hakkın bitti');
}
function renderSide() {
  const awards = state.days[day] || {};
  const quests = state.side.ids.map(id=>sideQuest(SIDE_PREFIX+id));
  const done = quests.filter(q=>awards[q.id]).length;
  $('sideCount').textContent = done + '/' + quests.length;
  $('sideHint').textContent = done===quests.length ? 'Hepsi bitti! Yarın yenileri gelecek.' :
    'Yapmazsan serin bozulmaz. Her gün değişir.';
  $('sideTasks').replaceChildren(...quests.map((quest,index)=>{
    const row = taskRow(quest,awards[quest.id]);
    row.classList.add('side');
    const swap = row.querySelector('.edit');
    swap.className = 'swap';
    swap.textContent = '⇄';
    swap.title = 'Başka görev ver';
    swap.setAttribute('aria-label',quest.name + ' yan görevini değiştir');
    swap.disabled = Boolean(awards[quest.id]) || state.side.swaps >= SIDE_SWAPS;
    swap.onclick = () => swapSide(index);
    return row;
  }));
}

const picked = new Set();
let shelf = 'all';
function tomorrowKey() {
  const date = new Date(day+'T12:00');
  date.setDate(date.getDate()+1);
  return calendarKey(date);
}
const startKey = () => $('libraryForm').elements.start.value==='today' ? day : tomorrowKey();
// Tell what the selection does to the streak before it is added.
function libraryPreview() {
  const items = library.filter(i=>picked.has(i.id));
  const today = $('libraryForm').elements.start.value==='today';
  const button = $('libraryAdd');
  button.disabled = !items.length;
  button.parentElement.classList.toggle('empty',!items.length);
  button.textContent = items.length ? items.length + ' görev ekle' : 'Görev seç';
  if (!items.length) {
    $('libraryEffect').textContent = 'Dokunarak seç. Ayrıntılarını sonra değiştirebilirsin.';
    return;
  }
  const key = startKey();
  const current = state.tasks.filter(t=>today ? todayTasks().includes(t) : t.once ? t.once<=key && !state.days[day]?.[t.id] : runsOn(t,key));
  const total = current.length + items.filter(i=>runsOn(i,key)).length;
  $('libraryEffect').textContent = (today ? 'Bugün ' : 'Yarın ') + total + ' görevin olacak. ' +
    (current.some(t=>t.required) ? 'Seri yalnızca zorunlu görevlere bakmaya devam eder.' :
      'Seri için en az ' + Math.ceil(total * STREAK_PERCENT / 100) + ' tanesi gerekecek.');
}
function renderLibrary() {
  const options = [['all','Tümü'],...Object.entries(skills).map(([key,[name]])=>[key,name])];
  $('libraryShelves').replaceChildren(...options.map(([key,name])=>{
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-pressed',shelf===key);
    if (skills[key]) {
      const dot = document.createElement('i');
      dot.style.background = skills[key][2];
      button.append(dot);
    }
    button.append(name);
    button.onclick = () => {
      shelf = key;
      renderLibrary();
      $('libraryList').scrollTop = 0;
    };
    return button;
  }));
  $('libraryPacks').replaceChildren(...packs.map(([name,ids])=>{
    const free = ids.filter(id=>!inList(library.find(i=>i.id===id)));
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = name;
    const all = free.length > 0 && free.every(id=>picked.has(id));
    button.setAttribute('aria-pressed',all);
    button.disabled = !free.length;
    button.onclick = () => {
      for (const id of free) all ? picked.delete(id) : picked.add(id);
      shelf = 'all';
      renderLibrary();
    };
    return button;
  }));
  const items = library.filter(i=>shelf==='all' || i.skill===shelf);
  // After a pack is tapped, show its tasks first.
  if (shelf==='all') items.sort((a,b)=>picked.has(b.id)-picked.has(a.id));
  $('libraryList').replaceChildren(...items.map(item=>{
    const label = document.createElement('label');
    const owned = inList(item);
    const box = document.createElement('input');
    box.type = 'checkbox';
    box.disabled = owned;
    box.checked = owned || picked.has(item.id);
    box.onchange = () => {
      box.checked ? picked.add(item.id) : picked.delete(item.id);
      label.classList.toggle('on',box.checked);
      for (const [i,button] of [...$('libraryPacks').children].entries()) {
        const free = packs[i][1].filter(id=>!inList(library.find(x=>x.id===id)));
        button.setAttribute('aria-pressed',free.length > 0 && free.every(id=>picked.has(id)));
      }
      libraryPreview();
    };
    label.classList.toggle('on',box.checked && !owned);
    label.classList.toggle('owned',owned);
    const icon = document.createElement('canvas');
    icon.setAttribute('aria-hidden','true');
    pixelArt.icon(icon,item.icon);
    const text = document.createElement('span');
    const name = document.createElement('b');
    name.textContent = item.name + (item.target ? ' (' + item.target + ' kez)' : '');
    const info = document.createElement('small');
    const tag = document.createElement('i');
    tag.textContent = skills[item.skill][0];
    tag.style.color = skills[item.skill][2];
    info.append(tag,['',item.time,item.days && repeatText(item)].filter(x=>x!=null).join(' · '));
    text.append(name,info);
    const gain = document.createElement('em');
    gain.textContent = owned ? 'Listende' : '+' + item.gold + ' altın';
    const xp = document.createElement('small');
    xp.textContent = owned ? '' : efforts[item.effort][1] + ' XP';
    gain.append(xp);
    label.append(box,icon,text,gain);
    return label;
  }));
  libraryPreview();
}
function openLibrary() {
  picked.clear();
  shelf = 'all';
  // Late in the day or with the goal already met, new tasks should not cost today's streak.
  const hour = new Date().getHours();
  $('libraryForm').elements.start.value = dayGoal().met || hour >= 18 || hour < DAY_START ? 'tomorrow' : 'today';
  renderLibrary();
  $('library').showModal();
  $('libraryList').scrollTop = 0;
}
function addFromLibrary() {
  if (day !== dayKey()) refreshDay();
  const from = startKey(), items = library.filter(i=>picked.has(i.id) && !inList(i));
  if (!items.length) return;
  for (const {id,name,time='',gold,skill,effort,icon,note,target,days} of items) {
    state.tasks.push({id:makeId(), lib:id, name, time, gold, skill, effort, icon, required:false,
      note, target, days:days && [...days], created:from, from:from>day ? from : undefined});
  }
  // The same quest should not wait in both lists.
  state.side.ids.forEach((id,index)=>{
    if (!state.days[day]?.[SIDE_PREFIX+id] && items.some(i=>i.id===id)) replaceSide(index);
  });
  $('library').close();
  save();
  toast(items.length + ' görev eklendi · ' + (from>day ? 'Yarın başlıyor' : 'Bugünden itibaren'));
}
document.getElementById('libraryForm').onsubmit = event => {
  event.preventDefault();
  addFromLibrary();
};
for (const radio of document.querySelectorAll('#libraryForm input[name=start]')) radio.onchange = libraryPreview;
for (const count of document.querySelectorAll('.libraryCount')) count.textContent = library.length;
document.getElementById('browse').onclick = openLibrary;
document.getElementById('allTemplates').onclick = () => {
  $('editor').close();
  openLibrary();
};
