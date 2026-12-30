'use strict';
// The daily loop: plan with a cue, focus in the camp, close the day with a review.
// Focus minutes have their own ledger. They are not tasks and never count towards the streak.
const USAGE_KEY = 'lifequest.usage';
const FOCUS_MIN = 5;
// Minutes beyond this still open chapters and count in the statistics but no longer pay.
const FOCUS_CAP = 120;
const PICKS = 3;
const CLOSE_HOUR = 17;
const CHEST_GOLD = [10,10,10,10,15,15,15,25,25,60];
const COMPARE_DAYS = 5;
const cueIdeas = ['Şimdi','Kahvaltıdan sonra','Eve gelince','Yemekten sonra','Yatmadan önce'];
const moods = ['Kötü','Zayıf','Orta','İyi','Çok iyi'];
const obstacles = {
  tired:['Yorgunluk','En zor görevi günün ilk yarısına alırım.'],
  phone:['Telefon','Telefonu başka odaya koyar, 5 dakikalık seansla başlarım.'],
  time:['Vakit yetmedi','Üç görev seçer, kalanını o gün için atlarım.'],
  forgot:['Unuttum','Görevi her gün yaptığım bir işin hemen arkasına koyarım.'],
  will:['İstek yoktu','İsteğin gelmesini beklemeden 5 dakika yaparım.'],
  none:['Engel olmadı','']
};
const nudgeTasks = {plan:['Gününü planla','İlk üç işini seç, bir dakika sürer.','09:00'],
  close:['Günü kapat','Bugünü iki dakikada değerlendir.','21:30']};

const ritualOf = (key = day) => state.rituals[key] || {};
const focusMinutes = key => (state.focus[key] || []).reduce((n,f)=>n+f.m,0);
const totalFocus = () => Object.keys(state.focus).reduce((n,k)=>n+focusMinutes(k),0);
const openChapters = () => chapters.filter(c=>c[0]<=totalFocus()).length;
const canClose = () => {const h = new Date().getHours(); return h>=CLOSE_HOUR || h<DAY_START;};
function ritualSteps(key = day) {
  const r = ritualOf(key);
  return [Boolean(r.planned), focusMinutes(key)>0, Boolean(r.closed)];
}
// Only picks that are still on today's list.
function todayPicks() {
  const tasks = todayTasks();
  return (ritualOf().picks || []).filter(p=>tasks.some(t=>t.id===p.id));
}
function picksFirst(tasks) {
  const ids = todayPicks().map(p=>p.id);
  return ids.length ? [...ids.map(id=>tasks.find(t=>t.id===id)).filter(Boolean),...tasks.filter(t=>!ids.includes(t.id))] : tasks;
}
function markPick(row, task, earned) {
  const index = todayPicks().findIndex(p=>p.id===task.id);
  if (index<0 && (earned || !(task.id==='book' || isStudy20Task(task) || isStudy60Task(task) || isEnglishTask(task)))) return;
  const line = node('div','pickLine');
  if (index>=0) {
    row.classList.add('picked','withExtra');
    line.append(node('span','',(index+1)+'. öncelik · '+todayPicks()[index].cue));
    row.append(line);
  }
  if (!earned) {
    const lesson = isEnglishTask(task), button = node('button','taskFocus',lesson ? 'Başla' : 'Odaklan');
    button.type = 'button';
    button.setAttribute('aria-label',lesson ? 'İngilizce dersini başlat' : task.name+' için odak seansı');
    button.onclick = () => lesson ? startPhrase() : openCamp(task.id);
    (index>=0 ? line : row.querySelector('.gain')).append(button);
  }
}

/* Focus Camp owns the timer. A saved session is credited here, inside the game save. */
function focusReward(list,minutes) {
  // Use the day's running total. Previous awards stay fixed after edits or imports.
  const eligible=Math.min(FOCUS_CAP,minutes+list.reduce((n,f)=>n+f.m,0));
  const due=(field,target,max)=>Math.max(0,Math.min(max,target-list.reduce((n,f)=>n+f[field],0)));
  return {g:due('g',Math.floor(eligible/5),Math.ceil(minutes/5)),
    x:due('x',Math.round(eligible*.4),Math.ceil(minutes*.4))};
}
// Sessions below five minutes count in the total time only.
const wholeMinutes = seconds => seconds<FOCUS_MIN*60 ? 0 : Math.floor(seconds/60);
function creditFocus({id,date,task:taskId},seconds) {
  const minutes = wholeMinutes(seconds), list = state.focus[date] ??= [];
  if (list.some(f=>f.id===id)) return toast('Kaydedildi');
  const before = totals().level, known = openChapters();
  const task = state.tasks.find(t=>t.id===taskId);
  const entry = {id, m:minutes, sec:seconds, s:task?.skill || 'focus', ...focusReward(list,minutes)};
  if (task) entry.t = task.id;
  list.push(entry);
  if (!minutes) {
    saveFocus();
    return toast('Kaydedildi. Ödül '+FOCUS_MIN+' dakikadan başlar.');
  }
  const level = totals().level, items = unlock(level);
  saveFocus();
  effects(null,true);
  toast(minutes+' dk'+(entry.x||entry.g ? ' · +'+entry.x+' XP · +'+entry.g+' altın' : ' · günlük ödül sınırı doldu')+
    (openChapters()>known ? ' · Yeni bölüm!' : ''));
  if (level>before) items.length ? celebrate(items) : levelFlash(level);
}
// Deleting a session record takes its reward back too, unless the gold is already spent.
function dropFocus(id) {
  for (const [date,list] of Object.entries(state.focus)) {
    const rest = list.filter(f=>f.id!==id);
    if (rest.length===list.length) continue;
    if (totals().gold<list.find(f=>f.id===id).g) return false;
    if (rest.length) state.focus[date] = rest; else delete state.focus[date];
    (state.focusGone ??= []).push(id);
    saveFocus();
  }
  return true;
}

/* Morning: pick up to three tasks and tie each to a moment. */
let draft = [];
function openPlan() {
  if (day!==dayKey()) refreshDay();
  draft = todayPicks().map(p=>({...p}));
  const last = ritualOf(shifted(day,-1)), blocked = obstacles[last.block];
  const missed = plannedIds(shifted(day,-1)).length && !state.kept[shifted(day,-1)] && state.plans[shifted(day,-1)];
  $('planNote').textContent = [
    last.coping ? 'Dünkü engelin: '+blocked[0]+'. Bugün için yanıtın: “'+last.coping+'”' : '',
    missed ? 'Dün hedef tutmadı. Bugün kolay bir görev seçip ne zaman başlayacağını yazabilirsin.' : ''
  ].filter(Boolean).join(' ');
  $('planNote').hidden = !$('planNote').textContent;
  renderPlan();
  $('planDialog').showModal();
  $('planDialog').scrollTop = 0;
}
function renderPlan() {
  const open = picksFirst(todayTasks()).filter(t=>!isTaskSatisfied(t) || draft.some(p=>p.id===t.id));
  $('planCount').textContent = open.length ? draft.length+' / '+PICKS+' seçildi' : 'Bugün açık görevin kalmadı.';
  $('planSave').disabled = open.length>0 && !draft.length;
  $('planList').replaceChildren(...open.map(task=>{
    const pick = draft.find(p=>p.id===task.id);
    const row = node('div','planRow'+(pick?' on':'')), label = node('label'), box = node('input'), art = node('canvas');
    box.type = 'checkbox';
    box.checked = Boolean(pick);
    box.disabled = !pick && draft.length>=PICKS;
    box.onchange = () => {
      draft = box.checked ? [...draft,{id:task.id,cue:''}] : draft.filter(p=>p.id!==task.id);
      renderPlan();
      if (box.checked) $('cue-'+task.id)?.focus({preventScroll:true});
    };
    art.setAttribute('aria-hidden','true');
    QuestArt.icon(art,task.icon);
    label.append(box,art,node('span','',task.name));
    row.append(label);
    if (pick) {
      const input = node('input'), ideas = node('div','ideas');
      input.id = 'cue-'+task.id;
      input.required = true;
      input.maxLength = 60;
      input.value = pick.cue;
      input.placeholder = 'Ne zaman, neyin ardından?';
      input.autocomplete = 'off';
      input.setAttribute('aria-label',task.name+' için zaman veya an');
      input.oninput = () => {pick.cue = input.value;};
      ideas.append(...cueIdeas.map(text=>{
        const button = node('button','',text);
        button.type = 'button';
        button.onclick = () => {input.value = pick.cue = text;};
        return button;
      }));
      row.append(input,ideas);
    }
    return row;
  }));
}
function savePlan() {
  if (day!==dayKey()) {$('planDialog').close();return refreshDay();}
  const picks = draft.map(p=>({id:p.id,cue:p.cue.trim()}));
  const empty = picks.find(p=>!p.cue);
  if (empty) return $('cue-'+empty.id).focus();
  Object.assign(state.rituals[day] ??= {},{picks,planned:true});
  $('planDialog').close();
  resetTaskView();
  save();
  toast(picks.length ? 'Plan hazır · Önceliklerin en üstte' : 'Plan kapandı');
}

/* Evening: rate the day, name the obstacle and answer it for tomorrow. */
function openClose() {
  if (day!==dayKey()) refreshDay();
  if (!canClose()) return toast('Günü '+CLOSE_HOUR+'.00’den sonra kapatabilirsin.');
  const r = ritualOf(), goal = dayGoal(), tasks = todayTasks(), focus = focusMinutes(day);
  $('closeSum').textContent = tasks.filter(isTaskSatisfied).length+' / '+tasks.length+' görev · '+focus+' dk odak · '+
    (goal.met ? 'Seri hedefi tuttu' : goal.free ? 'Boş gün' : goal.skippedAll ? 'Bütün görevler atlandı, gün seriye sayılmaz' : 'Seri için '+goal.left+' görev kaldı');
  const form = $('closeForm').elements;
  form.mood.value = r.mood ? String(r.mood) : '';
  form.block.value = r.block || '';
  $('closeWin').value = r.win || '';
  $('closeCoping').value = r.coping || '';
  syncCoping();
  $('closeDialog').showModal();
  $('closeDialog').scrollTop = 0;
}
function syncCoping() {
  const block = $('closeForm').elements.block.value, idea = obstacles[block]?.[1];
  $('copingField').hidden = !idea;
  $('closeCoping').required = Boolean(idea);
  $('copingIdea').textContent = idea ? 'Öneriyi kullan: '+idea : '';
  $('copingIdea').onclick = () => {$('closeCoping').value = idea;};
}
function saveClose() {
  if (day!==dayKey()) {$('closeDialog').close();return refreshDay();}
  const form = $('closeForm').elements, block = form.block.value;
  const text = value => value.trim() || undefined;
  Object.assign(state.rituals[day] ??= {},{mood:Number(form.mood.value), block, closed:true,
    win:text($('closeWin').value), coping:block==='none' ? undefined : text($('closeCoping').value)});
  $('closeDialog').close();
  save();
  toast('Gün kapandı'+(ritualSteps().every(Boolean) && !ritualOf().chest ? ' · Sandığın hazır!' : ''));
}
// A seeded draw. Reloading or a second device cannot roll again.
function openDayChest() {
  if (day!==dayKey()) return refreshDay();
  if (!ritualSteps().every(Boolean) || ritualOf().chest) return;
  const order = shuffled(CHEST_GOLD.map((gold,i)=>({id:'chest'+i,gold})),day);
  state.rituals[day].chest = order[0].gold;
  save();
  effects($('dayChest'),true);
  toast('Günün sandığı: +'+order[0].gold+' altın!');
}
function renderRitual() {
  const steps = ritualSteps(), r = ritualOf(), done = steps.filter(Boolean).length, picks = todayPicks();
  // The camp writes the status of the middle step, since only it knows the timer.
  const status = [
    r.planned ? picks.filter(p=>satisfiedOn(day,p.id)).length+' / '+picks.length+' öncelik' : 'İlk 3 işini seç',
    r.closed ? moods[r.mood-1]+' bir gün' : canClose() ? '2 dakika' : CLOSE_HOUR+'.00’den sonra'
  ];
  const ready = [true,steps[0],steps[1]&&canClose()];
  [...$('ritualSteps').children].forEach((step,i)=>{
    step.classList.toggle('done',steps[i]);
    step.classList.toggle('now',!steps[i] && ready[i]);
  });
  $('planStatus').textContent = status[0];
  $('closeStatus').textContent = status[1];
  $('ritualCount').textContent = r.chest ? 'Sandıktan +'+r.chest+' altın çıktı' : done===3 ? 'Sandığın hazır' : done+' / 3 · sonunda sandık var';
  $('dayChest').hidden = done<3 || Boolean(r.chest);
  const open = openChapters(), next = chapters[open], total = totalFocus(), unread = open>(state.read||0);
  const chestReady = !$('dayChest').hidden;
  const ritualBadge = $('ritualBadge');
  if (ritualBadge) {
    ritualBadge.hidden = !chestReady && !unread;
    ritualBadge.textContent = chestReady ? 'Sandık hazır' : 'Yeni bölüm';
    ritualBadge.classList.toggle('gold', chestReady);
  }
  const ritualEl = $('ritual');
  if (ritualEl && chestReady) ritualEl.open = true;
  for (const row of document.querySelectorAll('.tale')) {
    row.querySelector('i').hidden = !unread;
    row.querySelector('small').textContent = unread ? ((state.read||0)+1)+'. bölüm · '+chapters[state.read||0][2] :
      next ? (open+1)+'. bölüme '+(next[0]-total)+' dk odak kaldı' : 'Hikâye tamamlandı';
    const bar = row.querySelector('progress');
    bar.max = next ? next[0]-chapters[open-1][0] : 1;
    bar.value = next ? total-chapters[open-1][0] : 1;
  }
}

/* The serial. */
let page = 0;
function openTale() {
  const open = openChapters();
  page = Math.min(open-1,state.read||0);
  renderTale();
  if (!$('taleDialog').open) $('taleDialog').showModal();
}
function renderTale() {
  const [,sky,title,text] = chapters[page], next = chapters[page+1], total = totalFocus();
  if ((state.read||0)<=page) {state.read = page+1;save();}
  $('taleTitle').textContent = (page+1)+'. '+title;
  const read=Math.min(openChapters(),state.read);
  $('chapterCount').textContent=read+' / '+chapters.length+' bölüm okundu';
  $('chapterIndex').hidden=read<2;
  $('chapterIndex').replaceChildren(...chapters.slice(0,read).map((entry,i)=>new Option((i+1)+'. '+entry[2],i)));
  $('chapterIndex').value=String(page);
  $('chapterIndex').onchange=()=>{page=Number($('chapterIndex').value);renderTale();};
  QuestArt.landscape($('taleArt'),sky,{tier:tierOf(wearing('armor',totals().level)),equip:heroEquip(false),x:.1+page*.04});
  $('taleBody').replaceChildren(...text.split('\n').map(line=>node('p','',line)));
  $('talePrev').disabled = !page;
  $('taleNext').disabled = !next || next[0]>total;
  $('taleNext').textContent = 'Sonraki';
  $('taleHint').textContent = !next ? 'Son bölüm buydu.' : next[0]>total ? 'Sıradaki “'+next[2]+'” · '+(next[0]-total)+' dakika odakla açılır.' : '';
  $('taleFocus').hidden = !next || next[0]<=total;
  $('taleDialog').scrollTop = 0;
}

/* Time on screen, kept on this device. It only feeds the comparison below. */
function readUsage() {
  try {return JSON.parse(localStorage.getItem(USAGE_KEY)) || {};} catch {return {};}
}
let seenFrom = document.hidden ? 0 : Date.now();
function countUsage() {
  const now = Date.now();
  // A sleeping device reports one long gap. Do not count it.
  const seconds = seenFrom ? Math.min(60,Math.round((now-seenFrom)/1000)) : 0;
  seenFrom = document.hidden ? 0 : now;
  if (seconds<1) return;
  const usage = readUsage(), key = dayKey();
  usage[key] = (usage[key]||0)+seconds;
  for (const old of Object.keys(usage).sort().slice(0,-120)) delete usage[old];
  try {localStorage.setItem(USAGE_KEY,JSON.stringify(usage));} catch {}
}
setInterval(countUsage,20000);
document.addEventListener('visibilitychange',countUsage);
window.addEventListener('pagehide',countUsage);

// Split finished days in two and compare how much of the plan was done.
function comparisons() {
  const usage = readUsage();
  const first = [...Object.keys(usage),...Object.keys(state.focus),...Object.keys(state.rituals)].sort()[0];
  const days = first ? Object.keys(state.plans).filter(k=>k>=first && k<day && state.plans[k].length) : [];
  const rate = k => state.plans[k].filter(id=>satisfiedOn(k,id)).length/state.plans[k].length;
  const split = (title,on,off,test,pool) => {
    const groups = [pool.filter(test),pool.filter(k=>!test(k))];
    return {title, rows:groups.map((g,i)=>({label:i?off:on, n:g.length, pct:g.length ? Math.round(g.reduce((s,k)=>s+rate(k),0)/g.length*100) : 0}))};
  };
  const timed = days.filter(k=>usage[k]), sorted = timed.map(k=>usage[k]).sort((a,b)=>a-b);
  const middle = sorted[Math.floor(sorted.length/2)] || 0;
  return [
    split('Uygulamada geçen süre','Uzun kaldığın günler','Kısa kaldığın günler',k=>usage[k]>=middle,timed),
    split('Odak seansı','Seans yaptığın günler','Seanssız günler',k=>focusMinutes(k)>0,days),
    split('Sabah planı','Planladığın günler','Plansız günler',k=>Boolean(ritualOf(k).planned),days)
  ];
}
function renderCompare() {
  const usage = readUsage(), week = Array.from({length:7},(_,i)=>shifted(day,-i)), used = week.filter(k=>usage[k]);
  const recent = Array.from({length:30},(_,i)=>ritualOf(shifted(day,-i)).block).filter(b=>b && b!=='none');
  const top = Object.keys(obstacles).map(b=>[recent.filter(x=>x===b).length,b]).sort((a,b)=>b[0]-a[0])[0];
  $('compareSum').textContent = [
    'Son 7 günde '+week.reduce((n,k)=>n+focusMinutes(k),0)+' dk odak',
    used.length ? 'günde ortalama '+Math.max(1,Math.round(used.reduce((n,k)=>n+usage[k],0)/used.length/60))+' dk uygulama' : '',
    top[0] ? 'en sık engel: '+obstacles[top[1]][0].toLocaleLowerCase('tr')+' ('+top[0]+' kez)' : ''
  ].filter(Boolean).join(' · ');
  $('compareRows').replaceChildren(...comparisons().map(({title,rows})=>{
    const box = node('div','compareBox');
    box.append(node('strong','',title));
    if (rows.some(r=>r.n<COMPARE_DAYS)) {
      box.append(node('p','','Karşılaştırma için iki gruptan da '+COMPARE_DAYS+' gün gerekiyor. '+rows.map(r=>r.label+': '+r.n).join(' · ')));
      return box;
    }
    for (const r of rows) {
      const head = node('div','rateHead'), bar = node('progress');
      head.append(node('span','',r.label+' ('+r.n+')'),node('b','','%'+r.pct));
      bar.max = 100;bar.value = r.pct;
      bar.setAttribute('aria-label',r.label+' görev tamamlama oranı');
      box.append(head,bar);
    }
    return box;
  }));
}
function ritualDetail(key) {
  const r = ritualOf(key), minutes = focusMinutes(key);
  const lines = [
    minutes ? minutes+' dakika odak · '+state.focus[key].filter(f=>f.m).length+' seans' : '',
    r.closed ? 'Gün: '+moods[r.mood-1]+(r.block && r.block!=='none' ? ' · Engel: '+obstacles[r.block][0].toLocaleLowerCase('tr') : '') : '',
    r.win ? 'İşe yarayan: '+r.win : '',
    r.coping ? 'Ertesi gün için: '+r.coping : ''
  ].filter(Boolean);
  return lines.length ? [node('p','ritualDetail',lines.join('\n'))] : [];
}

/* Reminders for the first and last step travel with the task notifications. */
const nudgeTime = kind => state.nudges?.[kind] ?? nudgeTasks[kind][2];
function nudgeList() {
  return Object.entries(nudgeTasks).filter(([kind])=>nudgeTime(kind)).map(([kind,[name,body]])=>({
    id:'ritual-'+kind, name, body:typeof rankNudge==='function' ? rankNudge(kind) : body, time:nudgeTime(kind), gold:0,
    done:ritualOf()[kind==='plan' ? 'planned' : 'closed'] ? day : null
  }));
}
function renderNudges() {
  for (const kind of Object.keys(nudgeTasks)) {
    const box = $('nudge-'+kind), time = $('nudgeTime-'+kind);
    box.checked = Boolean(nudgeTime(kind));
    time.value = nudgeTime(kind) || nudgeTasks[kind][2];
    time.disabled = !box.checked;
    box.onchange = time.onchange = () => {
      if (box.checked && !time.value) return;
      state.nudges = {plan:nudgeTime('plan'),close:nudgeTime('close'),[kind]:box.checked ? time.value : ''};
      save();
      renderNudges();
    };
  }
}
function followRitualLink() {
  const step = {'#task-ritual-plan':openPlan,'#task-ritual-close':openClose}[location.hash];
  if (!step) return;
  history.replaceState(null,'','#gorevler');
  if (!document.querySelector('dialog[open]')) step();
}

(() => {
  const by = id => document.getElementById(id);
  by('planStep').onclick = () => openPlan();
  by('closeStep').onclick = () => openClose();
  by('dayChest').onclick = () => openDayChest();
  for (const row of document.querySelectorAll('.tale')) {
    const art = document.createElement('canvas'), body = document.createElement('span'), name = document.createElement('b');
    const fresh = document.createElement('i'), bar = document.createElement('progress');
    art.setAttribute('aria-hidden','true');
    QuestArt.icon(art,'book');
    fresh.textContent = 'Yeni';
    name.append('Yedi Fener ',fresh);
    bar.setAttribute('aria-label','Sıradaki bölüme ilerleme');
    body.append(name,document.createElement('small'),bar);
    row.append(art,body);
    row.onclick = () => openTale();
  }
  by('talePrev').onclick = () => {page--;renderTale();};
  by('taleNext').onclick = () => {page++;renderTale();};
  by('taleFocus').onclick = () => {by('taleDialog').close();openCamp();};
  by('planForm').onsubmit = event => {event.preventDefault();savePlan();};
  by('closeForm').onsubmit = event => {event.preventDefault();saveClose();};
  for (const [value,text] of moods.map((text,i)=>[i+1,text])) {
    const label = document.createElement('label'), radio = document.createElement('input');
    Object.assign(radio,{type:'radio',name:'mood',value,required:true});
    label.append(radio,text);
    by('moodList').append(label);
  }
  for (const [value,[text]] of Object.entries(obstacles)) {
    const label = document.createElement('label'), radio = document.createElement('input');
    Object.assign(radio,{type:'radio',name:'block',value,required:true});
    radio.onchange = syncCoping;
    label.append(radio,text);
    by('blockList').append(label);
  }
  window.addEventListener('hashchange',followRitualLink);
  window.addEventListener('load',followRitualLink);
})();
