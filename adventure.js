'use strict';

// Daily awards remain the source of truth. Store each hit so later equipment and
// skill changes don't rewrite the week or change the cost of an undo.
const equipment = {
  iron:{name:'Demir Kılıç',slot:'blade',rarity:'Sıradan',price:75,color:'#53657c',bonus:'+%5 hasar',icon:'sword'},
  frost:{name:'Buz Kalkanı',slot:'shield',rarity:'Nadir',price:200,color:'#236481',bonus:'+%10 altın',icon:'shield'},
  crown:{name:'Kral Tacı',slot:'head',rarity:'Destansı',price:350,color:'#754582',bonus:'+%15 XP',icon:'crown'},
  dragon:{name:'Ejderha Kılıcı',slot:'blade',rarity:'Efsanevi',price:500,color:'#944420',bonus:'+%25 hasar',icon:'inferno'}
};
const enemies = [
  {
    name:'Kızıl Ejderha', sky:'ember', light:'#ff6659', dark:'#972946', eye:'#ffd367',
    element:'Ateş', weak:'health', title:'Kül Dağlarının Efendisi',
    lore:'Yanardağların zirvesinde uyuyan kadim ejderha. Her sağlıklı alışkanlık onun alev zırhını çatlatır.',
    quotes:{
      p1:'Küllerimden doğarım! Görevlerini bitirmeden buradan geçemezsin.',
      p2:'Hımm… beklenenden inatçı çıktın. Kanatlarım kızgın!',
      p3:'İmkânsız! Alevim sönüyor, dur artık!',
      fallen:'Yenildim… Sandığı hak ettin kahraman.'
    },
    funQuotes:[
      'Haha, o sadece gıdıkladı!',
      'Zırhım 0 hasar aldı, yine dene!',
      'Sıcak bastı ama canım hâlâ taş gibi.',
      'Gösteri güzel, gerçek darbe görevle gelir!',
      'Bunu saymam, sadece şaka yaptın.',
      'Puf! Bir kıvılcım bile eksiltmedi.'
    ]
  },
  {
    name:'Ay Hayaleti', sky:'night', light:'#a88aff', dark:'#5545b2', eye:'#9ff9ff',
    element:'Gölge', weak:'mind', title:'Gecenin Fısıltısı',
    lore:'Zihin sisinden beslenen sessiz gölge. Okuma ve odaklanma görevleri onun perdesini yırtar.',
    quotes:{
      p1:'Karanlıkta yolunu kaybetmeye hazır mısın?',
      p2:'Zihnin berraklaşıyor… bu ışık gözlerimi yakıyor!',
      p3:'Gölge parçalanıyor! Ay beni artık saklayamıyor…',
      fallen:'Sis dağıldı. Bu hafta sen kazandın.'
    },
    funQuotes:[
      'İçimden geçti, 0 HP!',
      'Hayaletleri zevk atışıyla vuramazsın.',
      'Üşütmedi bile ama havalıydı!',
      'Hâlâ buradayım, canım sabit.',
      'Biraz daha ateş et, ışık gösterisi olsun.',
      'Bu şaka darbesi sayılmaz!'
    ]
  },
  {
    name:'Orman Devi', sky:'spring', light:'#93da73', dark:'#277568', eye:'#ffffb0',
    element:'Doğa', weak:'power', title:'Kadim Köklerin Bekçisi',
    lore:'Asırlık ağaçların ruhunu taşıyan taş-yosun devi. Güç ve hareket görevleri köklerini sarsar.',
    quotes:{
      p1:'Köklerim derinde, beni yerimden oynatamazsın!',
      p2:'Kabuklarım çatlıyor… gerçek bir güç hissediyorum.',
      p3:'Yosunlarım dökülüyor! Son bir hamle kaldı…',
      fallen:'Toprağa dönüyorum. Zafer senin olsun.'
    },
    funQuotes:[
      'Bir yaprak bile düşmedi!',
      'Gövdem kalın, 0 HP hasar.',
      'Odun keser gibi denedin ama bu şaka!',
      'Sincaplar bile daha sert fındık atar.',
      'Köklerim gıdıklandı, devam et!',
      'Isınma hareketi sayalım.'
    ]
  },
  {
    name:'Buz Yarasası', sky:'snow', light:'#65c9f3', dark:'#4865ab', eye:'#fff3b4',
    element:'Buz', weak:'focus', title:'Ayaz Mağarasının Avcısı',
    lore:'Fırtına rüzgârlarıyla süzülen kristal yaratık. Disiplinli rutinler buz kanatlarını eritir.',
    quotes:{
      p1:'Rüzgâr kadar hızlıyım, beni yakalayamazsın!',
      p2:'Kanatlarım ağırlaşıyor… disiplinin beni eritiyor!',
      p3:'Buzlar çatladı! Mağaraya dönemiyorum!',
      fallen:'Eriyip gittim… Pazartesiye kadar hoşça kal.'
    },
    funQuotes:[
      'Buz gibi soğukkanlıyım, 0 HP!',
      'Vızz! Yanımdan geçti… şaka yaptım.',
      'Bu atış kar tanesi gibi hafif.',
      'Kanatlarım parladı, teşekkürler!',
      'Gerçek darbe için günlük görevlere bak.',
      'Ciyak! Tamam tamam, sadece şaka.'
    ]
  }
];
// Weeks without a value of their own, such as those before enemies were sized, keep this one.
const BOSS_HP=1000;
const bossHp = (key=day)=>state.bossHP?.[monday(key)] || BOSS_HP;
function prepareGame(data) {
  for(const key of ['hits','chests','equip','subticks','plans','focus','rituals','bossHP']) data[key] ??= {};
  data.inventory ??= [];
}
function shifted(key,n) {
  const d=new Date(key+'T12:00');
  d.setDate(d.getDate()+n);
  return calendarKey(d);
}
const monday = key=>shifted(key,-((weekday(key)+6)%7));
const shortDate = key=>new Date(key+'T12:00').toLocaleDateString('tr-TR',{day:'numeric',month:'short'});
function weeklyCount(task,key=day) {
  const start=monday(key);
  let n=0;
  for(let i=0;i<7;i++) if(satisfiedOn(shifted(start,i),task.id)) n++;
  return n;
}
function enemyIndex(start) {
  return ((Math.floor(Date.parse(start)/604800000)%enemies.length)+enemies.length)%enemies.length;
}
function currentEnemy(key=day) {
  return enemies[enemyIndex(monday(key))];
}
const strike = task=>({easy:25,mid:50,hard:100}[task.effort]||50)+Math.min(50,Math.floor(skillTotals()[task.skill]/skillStep)*2);
// Damage of a week in which the streak goal is just met on five of seven days. Gear, the weak
// point, one-off and side quests are left out, so each of them brings the win forward.
function weeklyHP(from,days=7) {
  const usual=state.tasks.filter(t=>!t.once), power=new Map(usual.map(t=>[t,strike(t)]));
  let sum=0;
  for(let i=0;i<days;i++) {
    let list=usual.filter(t=>runsOn(t,shifted(from,i)));
    if(list.some(isStudy60Task)) list=list.filter(t=>!isStudy20Task(t));
    const required=list.filter(t=>t.required), pool=required.length?required:list;
    if(!pool.length) continue;
    const share=required.length?1:Math.min(1,ruleTarget(pool.length,streakRule())/pool.length);
    sum+=share*pool.reduce((n,t)=>n+power.get(t)*Math.min(1,(t.weekly||7)/(t.days?.length||7)),0);
  }
  return Math.min(10000,Math.max(500,Math.round(sum*5/7/50)*50));
}
// The size is set once, before the first hit of the week. Later task edits never move the target.
function ensureBoss() {
  const w=monday(day);
  state.bossHP??={};
  if(state.bossHP[w] || !state.tasks.some(t=>!t.once) || Object.keys(state.days).some(k=>k>=w)) return false;
  // Someone who starts on a Friday has only the rest of that week.
  const from=Object.keys(state.days).length?w:day;
  state.bossHP[w]=weeklyHP(from,7-(weekday(from)+6)%7);
  return true;
}
function isBossWeakness(skill,key=day) {
  return currentEnemy(key).weak===skill;
}
function bossPhase(hp,max=bossHp()) {
  if(hp<=0) return {id:'fallen',label:'Yenildi'};
  if(hp<=max*.3) return {id:'p3',label:'Faz 3 · Son Direniş'};
  if(hp<=max*.65) return {id:'p2',label:'Faz 2 · Öfkeli'};
  return {id:'p1',label:'Faz 1 · Uyanış'};
}
function weekCountdown() {
  const nextMon=new Date(shifted(monday(day),7)+'T04:00:00');
  const diff=Math.max(0,nextMon-Date.now());
  const days=Math.floor(diff/86400000);
  const hours=Math.floor((diff%86400000)/3600000);
  const mins=Math.floor((diff%3600000)/60000);
  if(days>0) return days+' gün '+hours+' saat kaldı';
  if(hours>0) return hours+' saat '+mins+' dk kaldı';
  return Math.max(1,mins)+' dk kaldı';
}
function payoff(t) {
  const gold = t.gold + (state.equip.shield ? Math.max(1,Math.round(t.gold*.1)) : 0);
  const base = efforts[t.effort][1];
  return {gold,xp:base+(state.equip.head ? Math.round(base*.15):0)};
}
function calcDamage(task) {
  const weapon=state.equip.blade;
  const raw=strike(task)*
    (weapon==='dragon'?1.25:weapon==='iron'?1.05:1)*
    (isBossWeakness(task.skill)?1.15:1);
  return Math.min(200,Math.round(raw));
}
function hitValue(k,id) {
  return state.hits[k]?.[id] ?? Math.min(100,xpOf(k,id)*5);
}
function weekHits(start) {
  const log=[];
  for(let i=0;i<7;i++) {
    const k=shifted(start,i);
    for (const id of Object.keys(state.days[k]||{})) log.push({date:k,id,amount:hitValue(k,id)});
  }
  return log;
}
const damageSum = hits=>hits.reduce((n,h)=>n+h.amount,0);
function lockedHit(id) {
  const w=monday(day);
  return state.chests[w] && state.days[day]?.[id] && damageSum(weekHits(w))-hitValue(day,id)<bossHp(w);
}
function wonWeeks() {
  const weeks={};
  for (const [k,awards] of Object.entries(state.days)) {
    const w=monday(k);
    weeks[w]=(weeks[w]||0)+Object.keys(awards).reduce((n,id)=>n+hitValue(k,id),0);
  }
  return Object.keys(weeks).filter(w=>weeks[w]>=bossHp(w)).sort().reverse();
}
function loot(start) {
  if (state.chests[start] || damageSum(weekHits(start))<bossHp(start)) return;
  const item=Object.keys(equipment).find(key=>!state.inventory.includes(key));
  const gold=item?100:200;
  if(item) state.inventory.push(item);
  state.chests[start]={gold,item,date:day};
  save();
  effects($('claim'),true);
  toast('Sandık açıldı! +'+gold+' altın'+(item?' · '+equipment[item].name:''));
}
function node(tag,cls,text) {
  const el=document.createElement(tag);
  if(cls) el.className=cls;
  if(text!=null) el.textContent=text;
  return el;
}
function gearCards(store) {
  const result=[];
  for(const [key,item] of Object.entries(equipment)) {
    const owned=state.inventory.includes(key),on=state.equip[item.slot]===key;
    if (!store && !owned) continue;
    const box=node('div','gearItem');
    box.classList.toggle('worn',on);
    box.style.setProperty('--rarity',item.color);
    const canvas=node('canvas');
    QuestArt.icon(canvas,item.icon);
    const body=node('div');
    body.append(node('strong','',item.name),node('p','',item.rarity+' · '+item.bonus));
    const button=node('button','secondary',owned?(on?'Çıkar':'Kuşan'):item.price+' altın');
    button.setAttribute('aria-label',item.name+' · '+button.textContent);
    button.disabled=!owned && totals().gold<item.price;
    button.onclick=()=>{
      if(!owned) {
        ask(item.name,item.price+' altın harcayıp '+item.bonus+' veren bu eşyayı kuşanmak istiyor musun?', 'Satın al',()=>{
          if(state.inventory.includes(key)||totals().gold<item.price) return;
          state.inventory.push(key);
          state.equip[item.slot]=key;
          if(item.slot==='blade') setPreferBlade(true);
          state.purchases.push({id:makeId(),kind:'gear',used:true,date:day,gold:item.price,name:item.name});
          save();
          toast(item.name+' kuşanıldı');
        });
      } else {
        if(on) delete state.equip[item.slot];
        else state.equip[item.slot]=key;
        if(item.slot==='blade') setPreferBlade(!on);
        save();
      }
    };
    box.append(canvas,body,button);
    result.push(box);
  }
  if(!result.length){
    const link=node('a','emptyGear','Market → İlk ekipmanını seç');
    link.href='#market';
    result.push(link);
  }
  return result;
}

let showAllLog=false;
function dayLabel(k) {
  if(k===day) return 'Bugün';
  if(k===shifted(day,-1)) return 'Dün';
  return weekdays[weekday(k)];
}
let tauntUntil=0;
function bossIdleLine(boss,hp) {
  return boss.name+': “'+boss.quotes[bossPhase(hp).id]+'”';
}
function renderBattle(level,wins) {
  const w=monday(day), index=enemyIndex(w), boss=enemies[index];
  const max=bossHp(w), log=weekHits(w), dealt=damageSum(log), hp=Math.max(0,max-dealt), chest=state.chests[w];
  const pct=Math.floor(Math.min(max,dealt)/max*100);
  const phase=bossPhase(hp);
  const weakSkill=skills[boss.weak];
  const arena=$('arena');
  arena.dataset.phase=phase.id;
  const sky=$('arenaSky');
  if (arena.dataset.sky!==boss.sky) {
    arena.dataset.sky=boss.sky;
    sky.setAttribute('aria-label','Şövalye ve '+boss.name+' karşı karşıya');
    QuestArt.arena(sky,boss.sky);
    QuestArt.enemy($('miniArt'),index);
  }

  const vic=$('arenaVictory');
  if(vic) {
    vic.hidden=hp>0;
    if(hp===0) {
      vic.querySelector('strong').textContent=boss.name+' yenildi';
      vic.querySelector('small').textContent=chest?'Haftanın zaferi kazanıldı':'Zafer sandığı hazır';
    }
  }

  const bubble=$('bossBubble');
  if(bubble) {
    bubble.style.setProperty('--boss-accent',boss.light);
    if(Date.now()>tauntUntil) {
      bubble.classList.remove('active');
      bubble.textContent=bossIdleLine(boss,hp);
    }
  }

  $('bossName').textContent=boss.name;
  $('bossTitle').textContent=boss.title;
  $('bossDate').textContent=shortDate(w)+' – '+shortDate(shifted(w,6));
  $('bossCountdown').textContent=weekCountdown();
  const phaseEl=$('bossPhase');
  phaseEl.textContent=phase.label;
  phaseEl.dataset.phase=phase.id;
  $('bossWeakBadge').textContent='Zayıflık: '+weakSkill[0]+' +%15';

  $('miniName').textContent=hp?boss.name:chest?'Haftanın zaferi':'Sandığın hazır!';
  $('miniText').textContent=hp+' / '+max+' HP';
  $('hpText').textContent=hp+' / '+max+' HP · %'+Math.ceil(100*hp/max);
  $('miniHP').max=$('hp').max=max;
  $('miniHP').value=$('hp').value=hp;
  $('lootDot').hidden=!wins.some(k=>!state.chests[k]);
  syncArsenal(level);

  // Boss dossier card
  const dossier=$('bossDossier');
  const tags=node('div','dossierTags');
  const elemTag=node('span','dossierTag',boss.element+' elementi');
  elemTag.style.setProperty('--tag',boss.dark);
  const weakTag=node('span','dossierTag weak','Zayıf nokta: '+weakSkill[0]+' (+%15 hasar)');
  weakTag.style.setProperty('--tag',weakSkill[2]);
  tags.append(elemTag,weakTag);
  const quote=node('p','bossQuote','“'+boss.quotes[phase.id]+'”');
  dossier.replaceChildren(tags,node('p','dossierLore',boss.lore),quote);

  // Weekly combat summary cards
  const activeDays=new Set(log.map(h=>h.date)).size;
  const monIdx=((weekday(day)+6)%7);
  const daysLeft=Math.max(1,7-monIdx);
  let bestHit=null;
  for(const h of log) if(!bestHit || h.amount>bestHit.amount) bestHit=h;
  const bestTask=bestHit?(state.tasks.find(t=>t.id===bestHit.id)||sideQuest(bestHit.id)||state.archive[bestHit.id]):null;
  const summaryData=[
    ['Verilen hasar',dealt+' / '+max,'%'+pct+' tamamlandı'],
    ['Günlük tempo',hp===0?'Zafer!':'~'+Math.ceil(hp/daysLeft)+' HP/gün',hp===0?(chest?'Sandık açıldı':'Sandık hazır'):daysLeft+' gün kaldı'],
    ['Bu hafta saldırı',String(log.length),activeDays+' gün aktif'],
    ['En güçlü darbe',bestHit?bestHit.amount+' HP':'0 HP',bestTask?bestTask.name:(bestHit?'Eski görev':'Henüz saldırı yok')]
  ];
  $('battleSummary').replaceChildren(...summaryData.map(([label,val,sub])=>{
    const card=node('div','statCard');
    card.append(node('small','',label),node('strong','',val),node('span','',sub));
    return card;
  }));

  // 7-day weekly damage chart
  const dayTotals=[];
  let maxDayDmg=100;
  for(let i=0;i<7;i++){
    const k=shifted(w,i);
    const sum=Object.keys(state.days[k]||{}).reduce((n,id)=>n+hitValue(k,id),0);
    if(sum>maxDayDmg) maxDayDmg=sum;
    dayTotals.push({key:k,label:['Pzt','Sal','Çar','Per','Cum','Cmt','Paz'][i],sum});
  }
  $('weekTotalNote').textContent=dealt+' HP toplam';
  $('weekBars').replaceChildren(...dayTotals.map(d=>{
    const col=node('div','weekBarCol');
    if(d.key===day) col.classList.add('today');
    if(d.key>day) col.classList.add('future');
    const val=node('small','weekBarVal',d.sum?String(d.sum):'·');
    const track=node('div','weekBarTrack');
    const fill=node('div','weekBarFill');
    fill.style.height=(d.sum?Math.max(8,Math.round(d.sum/maxDayDmg*100)):0)+'%';
    track.append(fill);
    col.append(val,track,node('span','weekBarLabel',d.label));
    col.title=shortDate(d.key)+': '+d.sum+' HP';
    return col;
  }));

  // Chest card
  $('claim').hidden=!!hp||!!chest;
  $('claim').onclick=()=>loot(w);
  $('chestTitle').textContent=chest?'Sandık açıldı':hp?'Haftanın sandığı':'Zafer! Sandığın hazır';
  $('chestInfo').textContent=chest?'+'+chest.gold+' altın'+(chest.item?' · '+equipment[chest.item].name:''):
    (state.inventory.length<4?'100 altın ve yeni bir ekipman':'200 altın')+' · Pazartesi 04.00’te yeni düşman gelir.';

  // Chests of earlier weeks wait at the end of a long page.
  const waiting=wins.filter(k=>k!==w&&!state.chests[k]).length;
  $('pastChests').hidden=!waiting;
  $('pastChests').textContent='Geçmiş haftalardan '+waiting+' sandık seni bekliyor ↓';
  $('pastChests').onclick=()=>$('trophyTitle').scrollIntoView({block:'start'});

  // Damage breakdown chips
  const blade=state.equip.blade;
  const bladeMult=blade==='dragon'?1.25:blade==='iron'?1.05:1;
  const chips=[
    ['Kolay',Math.round(25*bladeMult)+' HP',''],
    ['Orta',Math.round(50*bladeMult)+' HP',''],
    ['Zor',Math.round(100*bladeMult)+' HP',''],
    [weakSkill[0],'+%15','weak']
  ];
  $('damageChips').replaceChildren(...chips.map(([lbl,val,cls])=>{
    const chip=node('div','damageChip'+(cls?' '+cls:''));
    chip.append(node('small','',lbl),node('b','',val));
    return chip;
  }));
  $('damageInfo').textContent=(state.bossHP?.[w]?'Düşmanın '+max+' canı hafta başında görev planına göre belirlendi. Seri hedefini 5 gün tutturan yener, ekipman ve yan görevler bunu hızlandırır. ':'')+
    'Temel hasar zorluğa göre 25 / 50 / 100 HP. İlgili yeteneğin her ek seviyesi +2 hasar ekler (en fazla +50). '+
    boss.name+' bu hafta '+weakSkill[0]+' görevlerinden +%15 hasar alır.'+
    (blade?' '+equipment[blade].name+' kuşanılı ('+equipment[blade].bonus+').':' Marketten kılıç alarak hasarını artırabilirsin.');
  $('gearLink').textContent=blade?'Ekipman':'Kılıç seç';

  // Attack log (expandable)
  const reversed=log.slice().reverse();
  const limit=showAllLog?reversed.length:6;
  const visible=reversed.slice(0,limit);
  $('logCount').textContent=log.length?log.length+' kayıt':'';
  $('attackLog').replaceChildren(...visible.map(h=>{
    const row=node('div','logLine');
    const task=state.tasks.find(t=>t.id===h.id)||sideQuest(h.id)||state.archive[h.id];
    const iconCanvas=node('canvas','logIcon');
    QuestArt.icon(iconCanvas,task?.icon||'sword');
    const info=node('div','logInfo');
    info.append(node('span','',task?.name||'Eski görev'));
    const meta=node('small','',dayLabel(h.date));
    const earnedSkill=state.earnedSkills[h.date]?.[h.id]||task?.skill;
    if(earnedSkill===boss.weak){
      meta.append(' ',node('em','weakTag','Zayıf!'));
    }
    info.append(meta);
    row.append(iconCanvas,info,node('b','','−'+h.amount+' HP'));
    return row;
  }));
  if(!log.length) $('attackLog').textContent='İlk saldırın için bir görev tamamla.';
  const toggleBtn=$('toggleLog');
  toggleBtn.hidden=reversed.length<=6;
  toggleBtn.textContent=showAllLog?'Daha az göster':'Tümünü göster ('+reversed.length+')';
  toggleBtn.onclick=()=>{showAllLog=!showAllLog;renderBattle(level,wins);};

  // Bestiary (4 bosses)
  const winCounts={};
  for(const k of wins){
    const idx=enemyIndex(k);
    winCounts[idx]=(winCounts[idx]||0)+1;
  }
  $('winTotal').textContent=wins.length+' zafer';
  $('bestiary').replaceChildren(...enemies.map((b,i)=>{
    const card=node('div','bestiaryCard'+(i===index?' active':''));
    card.style.setProperty('--boss-accent',b.light);
    const cv=node('canvas');
    cv.width=164;cv.height=164;
    cv.setAttribute('aria-hidden','true');
    QuestArt.enemy(cv,i);
    const body=node('div','bestiaryBody');
    const head=node('div','bestiaryHead');
    head.append(node('strong','',b.name));
    if(i===index) head.append(node('span','activePill','Bu hafta'));
    body.append(
      head,
      node('small','',b.element+' · Zayıflık: '+skills[b.weak][0]),
      node('span','winCount',(winCounts[i]||0)+' kez yenildi')
    );
    card.append(cv,body);
    return card;
  }));

  // Past victories / chests
  const past=wins.filter(k=>k!==w);
  $('trophies').replaceChildren(...past.map(k=>{
    const row=node('div','logLine');
    const button=node('button','secondary',state.chests[k]?'Alındı':'Sandığı aç');
    button.disabled=!!state.chests[k];
    button.onclick=()=>loot(k);
    row.append(node('span','',shortDate(k)+' · '+enemies[enemyIndex(k)].name),button);
    return row;
  }));
  if(!past.length) $('trophies').textContent='Geçen haftalardaki zaferlerin burada görünür.';
}
function renderBadges(wins) {
  const values=Object.values(state.days);
  const counts=values.reduce((n,a)=>n+Object.keys(a).length,0);
  const mind=Object.values(state.earnedSkills).reduce((n,s)=>n+Object.values(s).filter(x=>x==='mind').length,0);
  const best=bestStreak();
  const list=[
    ['İlk Adım','görev',counts,1,'flag'],
    ['Durdurulamaz','günlük seri',best,7,'fire'],
    ['Demir İrade','günlük seri',best,30,'shield'],
    ['Bilge','zekâ görevi',mind,100,'book'],
    ['Canavar Avcısı','zafer',wins.length,10,'inferno'],
    ['Kusursuz','tam gün',Object.keys(state.bonuses).length,10,'crown'],
    ['Kor Bekçisi','dakika odak',totalFocus(),670,'inferno'],
    ['Gün Ustası','tam tur',Object.keys(state.rituals).filter(k=>ritualSteps(k).every(Boolean)).length,10,'moon']
  ];
  $('badgeTotal').textContent=list.filter(b=>b[2]>=b[3]).length+' / '+list.length;
  $('badges').replaceChildren(...list.map(([name,label,n,max,icon])=>{
    const card=node('div','badgeItem'+(n>=max?' earned':''));
    const art=node('canvas');
    QuestArt.icon(art,icon);
    const body=node('div');
    body.append(node('strong','',name),node('p','',Math.min(n,max)+' / '+max+' '+label));
    const bar=node('progress');
    bar.max=max;bar.value=n;
    body.append(bar);card.append(art,body);
    return card;
  }));
}
function renderAdventure(level) {
  const wins=wonWeeks();
  renderBattle(level,wins);
  renderBadges(wins);
  $('gear').replaceChildren(...gearCards(false));
  $('storeGear').replaceChildren(...gearCards(true));
}

const prefs=(()=>{
  try {return JSON.parse(localStorage.getItem('lifequest.fx'))||{};} catch {return {};}
})();
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let audioCtx;
function skyName(fallback) {
  if (!($('autoSky').checked=prefs.autoSky??!state.look.scene)) return fallback;
  const h=new Date().getHours();
  return h<6||h>=20?'night':h<17?'spring':'dusk';
}
function storePrefs() {
  try {localStorage.setItem('lifequest.fx',JSON.stringify(prefs));} catch {}
}
function setAutoSky(value) {prefs.autoSky=value;storePrefs();dressed='';}
function drawHero(sky,tier) {
  QuestArt.landscape($('scene'),sky,{tier,equip:heroEquip(false),x:.86});
}
function effects(origin,big=false) {
  if (prefs.buzz && navigator.vibrate) navigator.vibrate(big?[35,35,55]:24);
  if(prefs.sound && window.AudioContext) {
    try {
      audioCtx ||= new AudioContext();
      audioCtx.resume().catch(()=>{});
      (big?[523,659,784,1047]:[784,1047]).forEach((hz,i)=>{
        const t=audioCtx.currentTime+i*.075;
        const osc=audioCtx.createOscillator(),gain=audioCtx.createGain();
        osc.type='triangle';osc.frequency.value=hz;
        gain.gain.setValueAtTime(.08,t);
        gain.gain.exponentialRampToValueAtTime(.0001,t+.22);
        osc.connect(gain).connect(audioCtx.destination);osc.start(t);osc.stop(t+.23);
      });
    }catch{}
  }
  if(reduce.matches||!document.body.animate) return;
  const rect=origin?.getBoundingClientRect();
  const x=rect?.width?rect.left+rect.width/2:innerWidth/2;
  const y=rect?.height?rect.top+rect.height/2:innerHeight*.6;
  const dest=$('wallet').getBoundingClientRect();
  for(let i=0;i<(big?12:5);i++){
    const c=node('canvas','coinFx');QuestArt.icon(c,'coin');document.body.append(c);
    const anim=c.animate([
      {transform:'translate('+x+'px,'+y+'px) scale(.4)'},
      {transform:'translate('+(x+Math.random()*100-50)+'px,'+(y-60)+'px) scale(1.3)',offset:.35},
      {transform:'translate('+(dest.left||innerWidth*.8)+'px,'+(dest.top||30)+'px) scale(.45)',opacity:0}
    ],{duration:680,fill:'both',delay:i*38,easing:'ease-out'});
    anim.onfinish=()=>c.remove();
  }
}
function syncBattleSound() {
  const btn=document.getElementById('battleSound');
  if(!btn) return;
  const on=!!prefs.sound;
  btn.textContent=on?'Ses açık':'Ses kapalı';
  const inRange=document.getElementById('rangeAudio');
  inRange.textContent=btn.textContent;
  inRange.setAttribute('aria-pressed',String(on));
  btn.classList.toggle('on',on);
  btn.setAttribute('aria-pressed',String(on));
}
for(const name of ['sound','buzz','autoSky']){
  const input=document.getElementById(name);
  input.checked=!!prefs[name];
  input.onchange=()=>{
    prefs[name]=input.checked;storePrefs();
    if(name==='autoSky'){dressed='';renderCharacter(totals().level);}
    if(name==='sound'){
      syncBattleSound();
      if(input.checked) effects(input);
    }
    if(name==='buzz' && input.checked && !navigator.vibrate) toast('Bu tarayıcı titreşimi desteklemiyor.');
  };
}
syncBattleSound();
setInterval(()=>{
  if(document.hidden) return;
  renderCharacter(totals().level);
  const battleSec=document.getElementById('battle');
  const cd=document.getElementById('bossCountdown');
  if(battleSec && !battleSec.hidden && cd && typeof day==='string') cd.textContent=weekCountdown();
},60000);

// === 30-Seviyeli Saldırı Ekipmanları (0 HP · Zevk Atışı) ===
// Level 1 starts with 1 weapon (Taş Sapan); every single level up to 30 unlocks a new one.
const arsenal=[
  {id:'sling',level:1,label:'Taş Sapan',icon:'sling',pattern:'arc',sfx:'stone',desc:'Klasik taş atışı',c1:'#b8c2d6',c2:'#ffffff',glow:'#8195c9',speed:.95},
  {id:'bow',level:2,label:'Ahşap Yay',icon:'bow',pattern:'single',sfx:'arrow',desc:'Hızlı ok',c1:'#e0a96d',c2:'#fff3d1',glow:'#c48442',speed:1.3},
  {id:'dagger',level:3,label:'Fırlatma Hançeri',icon:'sword',swap:{o:'s',y:'a',b:'n'},pattern:'spread',count:2,sfx:'arrow',desc:'2 hızlı hançer',c1:'#c7d7f2',c2:'#ffffff',glow:'#8ea8d8',speed:1.35},
  {id:'spark',level:4,label:'Kıvılcım Asası',icon:'wand',pattern:'single',sfx:'fire',desc:'Sıcak kıvılcım',c1:'#ff8a4c',c2:'#ffe169',glow:'#ff5c38',speed:1.1},
  {id:'ice',level:5,label:'Buz Oku',icon:'water',pattern:'single',sfx:'ice',desc:'Buz kristali',c1:'#59e8ff',c2:'#ffffff',glow:'#338afd',speed:1.25},
  {id:'axe',level:6,label:'Demir Balta',icon:'axe',pattern:'arc',sfx:'heavy',desc:'Dönen ağır balta',c1:'#a4b8d8',c2:'#eef5ff',glow:'#6d86b0',speed:.95},
  {id:'venom',level:7,label:'Zehir Şişesi',icon:'potion',pattern:'arc',sfx:'ice',desc:'Asit sıçraması',c1:'#7be667',c2:'#dcffb8',glow:'#39b879',speed:.95},
  {id:'bolt',level:8,label:'Yıldırım Çağrısı',icon:'bolt',pattern:'bolt',count:1,sfx:'bolt',desc:'Gökten şimşek',c1:'#ffe35b',c2:'#ffffff',glow:'#a88aff',speed:1.0},
  {id:'slash',level:9,label:'Kılıç Dalgası',icon:'sword',swap:{a:'c',s:'t',o:'c',y:'a'},pattern:'slash',count:1,sfx:'slash',desc:'Hilal kesik',c1:'#8ec5ff',c2:'#ffffff',glow:'#4b8cff',speed:1.2},
  {id:'fireball',level:10,label:'Ateş Topu',icon:'fire',pattern:'nova',sfx:'fire',desc:'Alev patlaması',c1:'#ff5c38',c2:'#ffe066',glow:'#ff3d24',speed:1.0},
  {id:'boomerang',level:11,label:'Gümüş Hilal',icon:'moon',pattern:'spiral',count:1,sfx:'magic',desc:'Kavisli enerji',c1:'#d8e4ff',c2:'#ffffff',glow:'#96b2ff',speed:1.1},
  {id:'bomb',level:12,label:'Alaz Bombası',icon:'bomb',pattern:'arc',bigImpact:true,sfx:'heavy',desc:'Geniş patlama',c1:'#ff9d3b',c2:'#fff2a6',glow:'#ff5c38',speed:.88},
  {id:'stars',level:13,label:'Yıldız Yağmuru',icon:'star',pattern:'spread',count:3,sfx:'magic',desc:'3’lü yıldız yaylımı',c1:'#d5abff',c2:'#fff6b0',glow:'#ff99ac',speed:.95},
  {id:'glacier',level:14,label:'Buzul Mızrağı',icon:'trident',pattern:'beam',sfx:'beam',desc:'Dondurucu ışın',c1:'#63e2ff',c2:'#ffffff',glow:'#338afd',speed:1.2},
  {id:'stormhammer',level:15,label:'Fırtına Çekici',icon:'hammer',pattern:'bolt',count:2,sfx:'bolt',desc:'Çift yıldırım',c1:'#ffd666',c2:'#fff7d6',glow:'#f49b30',speed:1.0},
  {id:'shadoworb',level:16,label:'Gölge Küresi',icon:'orb',pattern:'spiral',count:2,sfx:'magic',desc:'Çift gölge küresi',c1:'#b57bff',c2:'#f5dcff',glow:'#7c4dff',speed:1.0},
  {id:'dragonbreath',level:17,label:'Ejderha Nefesi',icon:'inferno',pattern:'beam',sfx:'fire',desc:'Kor alev ışını',c1:'#ff5938',c2:'#ffdf6b',glow:'#ff3b1f',speed:1.1},
  {id:'arrowstorm',level:18,label:'Ok Fırtınası',icon:'bow',swap:{b:'o',o:'y',a:'y',s:'o'},pattern:'rain',count:4,sfx:'arrow',desc:'4’lü ok yağmuru',c1:'#ffbf69',c2:'#fff4d4',glow:'#f49b30',speed:1.25},
  {id:'prismlaser',level:19,label:'Kristal Lazer',icon:'jewel',pattern:'beam',sfx:'beam',desc:'Prizma lazeri',c1:'#ff85d0',c2:'#ffffff',glow:'#d56bff',speed:1.3},
  {id:'meteor',level:20,label:'Meteor Düşüşü',icon:'meteor',pattern:'meteor',sfx:'heavy',desc:'Gökten alev meteoru',c1:'#ff6b35',c2:'#ffe47a',glow:'#ff3d1f',speed:.95},
  {id:'moonblade',level:21,label:'Ay Kılıcı',icon:'moon',swap:{y:'a',o:'c'},pattern:'slash',count:2,sfx:'slash',desc:'Çift ay kesiği',c1:'#a8c7ff',c2:'#ffffff',glow:'#6d9bff',speed:1.25},
  {id:'blizzard',level:22,label:'Kutup Fırtınası',icon:'water',swap:{c:'w',t:'c',u:'t',a:'c'},pattern:'rain',count:5,sfx:'ice',desc:'5’li buz yağmuru',c1:'#74e8ff',c2:'#ffffff',glow:'#338afd',speed:1.15},
  {id:'goldbolt',level:23,label:'Altın Şimşek',icon:'bolt',swap:{o:'r'},pattern:'bolt',count:3,sfx:'bolt',desc:'3’lü altın yıldırım',c1:'#ffda59',c2:'#ffffff',glow:'#f49b30',speed:1.0},
  {id:'phoenix',level:24,label:'Anka Alevi',icon:'fire',swap:{r:'o',o:'y',y:'w'},pattern:'spread',count:4,sfx:'fire',desc:'4’lü anka ateşi',c1:'#ff7043',c2:'#fff08a',glow:'#ff4726',speed:1.05},
  {id:'darkcleave',level:25,label:'Karanlık Kılıç',icon:'inferno',swap:{y:'m',o:'l',r:'v',b:'f'},pattern:'slash',count:2,bigImpact:true,sfx:'slash',desc:'Gölge kesiği',c1:'#c17dff',c2:'#ff9ef2',glow:'#8751ce',speed:1.2},
  {id:'emeraldslam',level:26,label:'Zümrüt Çekiç',icon:'hammer',swap:{y:'g',o:'h',a:'g',s:'h'},pattern:'meteor',sfx:'heavy',desc:'Zümrüt göktaşı',c1:'#5ce69d',c2:'#d9ffea',glow:'#2bb673',speed:1.0},
  {id:'solarbeam',level:27,label:'Güneş Işını',icon:'star',swap:{o:'r'},pattern:'beam',bigImpact:true,sfx:'beam',desc:'Dev güneş ışını',c1:'#ffe066',c2:'#ffffff',glow:'#ffaa2b',speed:1.3},
  {id:'chaosrain',level:28,label:'Kaos Yağmuru',icon:'wand',swap:{y:'p',o:'v',w:'m',b:'f'},pattern:'rain',count:5,bigImpact:true,sfx:'cosmic',desc:'5’li kozmik yağmur',c1:'#ff7eb6',c2:'#ffe87a',glow:'#c49aff',speed:1.1},
  {id:'supernova',level:29,label:'Galaksi Süpernova',icon:'orb',swap:{v:'t',l:'c',f:'u',m:'w'},pattern:'nova',bigImpact:true,sfx:'cosmic',desc:'Kozmik patlama',c1:'#9b8cff',c2:'#9ff9ff',glow:'#6d5cff',speed:1.05},
  {id:'immortal',level:30,label:'Ölümsüz Kıyamet',icon:'crown',pattern:'cataclysm',bigImpact:true,sfx:'cosmic',desc:'Meteor + altın yıldırım',c1:'#ffd859',c2:'#ffffff',glow:'#ff6b4a',speed:1.0}
];
let syncArsenal=()=>{};
let setPreferBlade=()=>{};
function heroEquip() {
  const rank=typeof napoleonStatus==='function'?napoleonStatus().index:0;
  return {...state.equip,inBattle:false,rank};
}

// Completely decoupled from `state`, `state.hits`, HP, and cloud sync.
(()=>{
  const FUN_KEY='lifequest.funshots';
  const FALLEN_QUOTES=[
    'Tamam tamam, zaten yenildim!',
    'Yerde yatan bossa da mı 0 HP?',
    'Sandığını aç, beni rahat bırak!',
    'Pazartesiye kadar dinleniyorum…'
  ];

  let funStore=(()=>{
    try{return JSON.parse(localStorage.getItem(FUN_KEY))||{};}catch{return {};}
  })();
  let funTotal=Number.isInteger(funStore.total)&&funStore.total>=0?funStore.total:0;
  let bestCombo=Number.isInteger(funStore.bestCombo)&&funStore.bestCombo>=0?funStore.bestCombo:0;
  let ammoId=arsenal.some(a=>a.id===funStore.ammo)?funStore.ammo:arsenal[0].id;
  let preferBlade=Boolean(funStore.preferBlade);
  let playerLevel=1;
  let lastRenderedLevel=0;
  let funCombo=0, comboTimer=null, funHype=0, lastShotAt=0, hypeTimer=null;
  let bubbleTimer=null;
  const arenaEl=document.getElementById('arena');
  const fxCanvas=document.getElementById('arenaFx');
  const bubbleEl=document.getElementById('bossBubble');
  const ammoBar=document.getElementById('ammoBar');
  const arsenalProgressEl=document.getElementById('arsenalProgress');
  const arsenalNextEl=document.getElementById('arsenalNext');
  const arsenalSummaryEl=document.getElementById('arsenalSummary');
  const arsenalGridEl=document.getElementById('arsenalGrid');
  const fireBtn=document.getElementById('fireBtn');
  const superBtn=document.getElementById('superFireBtn');
  const hypeBar=document.getElementById('hypeBar');
  const hypePct=document.getElementById('hypePct');
  const funCountEl=document.getElementById('funCount');
  const funComboEl=document.getElementById('funCombo');
  const battleSoundBtn=document.getElementById('battleSound');
  if(!arenaEl||!fxCanvas||!ammoBar||!fireBtn) return;


  function unlockedArsenal(){
    return arsenal.filter(w=>w.level<=playerLevel);
  }
  function saveFun(){
    try{localStorage.setItem(FUN_KEY,JSON.stringify({total:funTotal,bestCombo,ammo:ammoId,preferBlade}));}catch{}
  }
  function activeAmmo(){
    const open=unlockedArsenal();
    return open.find(a=>a.id===ammoId)||open[0]||arsenal[0];
  }
  function updateFunUI(){
    if(funCountEl) funCountEl.textContent=funTotal+' atış';
    if(funComboEl){
      funComboEl.hidden=funCombo<2;
      funComboEl.textContent=funCombo+'x seri';
    }
    const h=Math.max(0,Math.min(100,Math.round(funHype)));
    if(hypeBar) hypeBar.value=h;
    if(hypePct) hypePct.textContent=h+'%';
    special.disabled=h<100;
    special.textContent=h===100?'Özel atış':'Özel · %'+h;
    document.getElementById('rangeScore').textContent=funCombo>1?funCombo+'× seri · Rekor '+bestCombo:'';
    if(superBtn){
      superBtn.disabled=h<100;
      superBtn.classList.toggle('ready',h>=100);
    }
  }
  function notifyLocked(w){
    if(typeof toast==='function') toast('Bu ekipman Seviye '+w.level+' olunca açılır: '+w.label);
  }

  function selectAmmo(id,scrollIntoRail=false){
    const open=unlockedArsenal();
    const target=open.find(a=>a.id===id);
    if(!target) return;
    ammoId=target.id;
    ammoBar.querySelectorAll('.ammoBtn[data-id]').forEach(btn=>{
      const on=btn.dataset.id===ammoId;
      btn.setAttribute('aria-checked',String(on));
      if(on&&scrollIntoRail) btn.scrollIntoView({behavior:'smooth',inline:'center',block:'nearest'});
    });
    if(arsenalGridEl){
      arsenalGridEl.querySelectorAll('.arsenalCard[data-id]').forEach(card=>{
        card.setAttribute('aria-pressed',String(card.dataset.id===ammoId));
      });
    }
    syncRange();
    preferBlade=false;
    saveFun();
    if(typeof renderCharacter==='function'&&typeof totals==='function'&&typeof dressed!=='undefined'){
      dressed='';
      renderCharacter(totals().level);
    }
  }

  function unlockText(lv){
    const d=lv%10;
    const suf=d===6||d===9?'’da':d===3||d===4||d===5?'’te':d===0?({10:'’da',20:'’de',30:'’da'}[lv]||'’da'):'’de';
    return 'Sv. '+lv+suf+' açılır';
  }
  function renderArsenalUI(){
    const open=unlockedArsenal();
    const next=arsenal.find(w=>w.level>playerLevel);
    if(!open.some(w=>w.id===ammoId)){
      ammoId=open[0].id;
      saveFun();
    }
    if(arsenalProgressEl){
      arsenalProgressEl.textContent='Saldırı ekipmanların · '+open.length+' / '+arsenal.length;
    }
    if(arsenalNextEl){
      arsenalNextEl.textContent=next?'Sonraki: Sv. '+next.level+' · '+next.label:'Tüm 30 ekipman açık!';
    }
    if(arsenalSummaryEl){
      arsenalSummaryEl.textContent='Tüm saldırı ekipmanları ('+open.length+' / '+arsenal.length+')';
    }

    // Horizontal rail: unlocked weapons + 1 locked teaser
    const railItems=open.map((w,idx)=>{
      const btn=node('button','ammoBtn');
      btn.type='button';
      btn.dataset.id=w.id;
      btn.setAttribute('role','radio');
      btn.setAttribute('aria-checked',String(w.id===ammoId));
      btn.style.setProperty('--ammo-c',w.c1);
      const iconCv=node('canvas');
      iconCv.setAttribute('aria-hidden','true');
      QuestArt.icon(iconCv,w.icon,w.swap);
      const info=node('span','ammoText');
      info.append(node('b','',w.label),node('small','ammoLv','Sv. '+w.level));
      btn.append(iconCv,info);
      if(idx<9) btn.append(node('kbd','',String(idx+1)));
      btn.title=w.label+' — '+w.desc;
      btn.onclick=()=>selectAmmo(w.id);
      return btn;
    });
    if(next){
      const teaser=node('button','ammoBtn locked');
      teaser.type='button';
      teaser.setAttribute('aria-label',next.label+' kilitli, Seviye '+next.level);
      const iconCv=node('canvas');
      iconCv.setAttribute('aria-hidden','true');
      QuestArt.icon(iconCv,next.icon,next.swap);
      const info=node('span','ammoText');
      info.append(node('b','','🔒 '+next.label),node('small','ammoLv',unlockText(next.level)));
      teaser.append(iconCv,info);
      teaser.onclick=()=>notifyLocked(next);
      railItems.push(teaser);
    }
    ammoBar.replaceChildren(...railItems);

    // Full 30-weapon drawer grid
    if(arsenalGridEl){
      arsenalGridEl.replaceChildren(...arsenal.map(w=>{
        const isOpen=w.level<=playerLevel;
        const card=node('button','arsenalCard'+(isOpen?'':' locked'));
        card.type='button';
        card.dataset.id=w.id;
        card.style.setProperty('--ammo-c',w.c1);
        card.setAttribute('aria-pressed',String(isOpen&&w.id===ammoId));
        const top=node('div','arsenalCardTop');
        const iconCv=node('canvas');
        iconCv.setAttribute('aria-hidden','true');
        QuestArt.icon(iconCv,w.icon,w.swap);
        top.append(iconCv,node('span','arsenalLv',isOpen?'Sv. '+w.level:'🔒 Sv. '+w.level));
        card.append(top,node('strong','',w.label),node('small','',isOpen?w.desc:unlockText(w.level)));
        card.onclick=()=>{
          if(!isOpen) return notifyLocked(w);
          selectAmmo(w.id,true);
        };
        return card;
      }));
    }
  }

  setPreferBlade=v=>{preferBlade=Boolean(v);saveFun();};

  syncArsenal=function(level){
    const safeLevel=Math.max(1,Number(level)||1);
    playerLevel=safeLevel;
    if(safeLevel!==lastRenderedLevel){
      lastRenderedLevel=safeLevel;
      renderArsenalUI();
      syncRange();
    }
  };

  if(battleSoundBtn){
    battleSoundBtn.onclick=()=>{
      const next=!prefs.sound;
      prefs.sound=next;
      storePrefs();
      const chk=document.getElementById('sound');
      if(chk) chk.checked=next;
      syncBattleSound();
      if(next) combatSound('ready',activeAmmo(),0);
    };
  }

  function showBubble(text){
    if(!bubbleEl) return;
    const boss=typeof currentEnemy==='function'?currentEnemy():enemies[0];
    tauntUntil=Date.now()+3200;
    bubbleEl.style.setProperty('--boss-accent',boss.light);
    bubbleEl.textContent=boss.name+': “'+text+'”';
    bubbleEl.classList.add('active');
    bubbleEl.classList.remove('pop');
    void bubbleEl.offsetWidth;
    bubbleEl.classList.add('pop');
    clearTimeout(bubbleTimer);
    bubbleTimer=setTimeout(()=>{
      bubbleEl.classList.remove('active');
      const curBoss=typeof currentEnemy==='function'?currentEnemy():enemies[0];
      const curHp=Number(document.getElementById('hp')?.value ?? bossHp());
      bubbleEl.style.setProperty('--boss-accent',curBoss.light);
      bubbleEl.textContent=bossIdleLine(curBoss,curHp);
    },3200);
  }
  function bossQuip(isSuper=false){
    const fallen=arenaEl.dataset.phase==='fallen';
    if(fallen){
      showBubble(FALLEN_QUOTES[Math.floor(Math.random()*FALLEN_QUOTES.length)]);
      return;
    }
    const boss=typeof currentEnemy==='function'?currentEnemy():enemies[0];
    if(isSuper){
      showBubble('Vay canına! Tam bir havai fişek gösterisi… yine de 0 HP!');
      return;
    }
    showBubble(boss.funQuotes[Math.floor(Math.random()*boss.funQuotes.length)]);
  }

  const range=document.getElementById('rangeMode');
  const rangeAmmo=document.getElementById('rangeAmmo');
  const special=document.getElementById('rangeSpecial');
  const trigger=document.getElementById('rangeTrigger');
  const battle=document.getElementById('battle');
  function chargeCue(text){
    trigger.firstChild.data=text||'Ateş et';
    trigger.classList.toggle('perfect',text==='Şimdi bırak');
  }
  const fx=createBattleFx({arena:arenaEl,ammo:activeAmmo,hit:onImpact,sound:combatSound,reduce,chargeCue});
  let noise,pressed=null,spaceHeld=false,rapid=null,drag=null;
  function syncRange(){
    const w=activeAmmo(),open=unlockedArsenal();
    rangeAmmo.disabled=open.length<2;
    rangeAmmo.querySelector('span').textContent=w.label;
    rangeAmmo.setAttribute('aria-label',w.label+(open.length>1?' · Silah değiştir':''));
    QuestArt.icon(rangeAmmo.querySelector('canvas'),w.icon,w.swap);
    fx.wake();
  }
  rangeAmmo.onclick=()=>{
    const list=unlockedArsenal();
    selectAmmo(list[(list.indexOf(activeAmmo())+1)%list.length].id);
  };
  document.getElementById('rangeAudio').onclick=()=>battleSoundBtn.click();

  // Synthesize a short release and a separate, lower impact at time of contact.
  function combatSound(event,a,power){
    const impact=event==='impact', heavy=a.sfx==='heavy'||power>1;
    if(prefs.buzz && navigator.vibrate && (impact || event==='ready'))
      navigator.vibrate(impact?(heavy?[28,24,35]:20):9);
    if(!prefs.sound || !window.AudioContext)return;
    try{
      audioCtx ||= new AudioContext();
      const ac=audioCtx;
      if(ac.state==='suspended')ac.resume().catch(()=>{});
      if(!noise){
        noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);
        const data=noise.getChannelData(0);
        for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
      }
      const now=ac.currentTime;
      function layer(noisy,start,end,volume,duration,delay=0){
        const src=noisy?ac.createBufferSource():ac.createOscillator();
        const tone=noisy?ac.createBiquadFilter():src;
        if(noisy){
          src.buffer=noise;tone.type='bandpass';tone.Q.value=.72;
          src.connect(tone);
        }
        const t=now+delay,amp=ac.createGain();
        tone.frequency.setValueAtTime(start,t);
        tone.frequency.exponentialRampToValueAtTime(end,t+duration);
        amp.gain.setValueAtTime(.0001,t);
        amp.gain.linearRampToValueAtTime(volume,t+.005);
        amp.gain.exponentialRampToValueAtTime(.0001,t+duration);
        tone.connect(amp);amp.connect(ac.destination);
        src.start(t);src.stop(t+duration+.01);
      }
      const metal=['arrow','slash','stone'].includes(a.sfx);
      if(event==='draw')layer(true,520,1940,.082,.17);
      else if(event==='ready')layer(false,1260,1270,.038,.17);
      else if(event==='miss')layer(true,900,240,.11,.23);
      else if(impact){
        layer(false,heavy?134:184,37,.28,heavy?.46:.28);
        layer(true,2800,350,.38,.21);
        layer(true,340,86,.52,.48,.014);
        layer(true,725,185,.14,.41,.083);
        if(metal)layer(false,1220+Math.random()*310,810,.048,.24);
        else layer(true,5800,730,.2,.45);
      }else{
        layer(true,metal?4600:1800,240,.34,.29);
        layer(false,metal?240:406,72,.095,.17);
        if(!metal)layer(true,810,4100,.22,.19,.024);
      }
    }catch{/* Browser audio may be disabled. */}
  }
  function onImpact(result,power){
    clearTimeout(comboTimer);
    if(result==='miss')funCombo=0;
    else {
      funCombo++;
      bestCombo=Math.max(funCombo,bestCombo);
      if(result!=='special'){
        const points=result==='perfect'?28:result==='critical'?16:8;
        funHype=Math.min(100,funHype+points+Math.floor(power*3));
      }
      if(!range.open && (funCombo===1 || funCombo%6===0))bossQuip(result==='special');
    }
    lastShotAt=Date.now();
    saveFun();updateFunUI();
    comboTimer=setTimeout(()=>{funCombo=0;updateFunUI();},3000);
  }
  function fired(){
    funTotal++;lastShotAt=Date.now();
    saveFun();updateFunUI();
  }
  function stop(){
    clearInterval(rapid);rapid=null;pressed=null;spaceHeld=false;drag=null;
    fx.cancel();
  }
  function fireSpecial(){
    if(funHype<100 || !fx.resize())return;
    stop();funHype=0;
    fx.shoot(null,0,true);
    fired();
  }
  special.onclick=superBtn.onclick=fireSpecial;
  function coords(e){
    const b=arenaEl.getBoundingClientRect();
    return {x:Math.max(0,Math.min(b.width,e.clientX-b.left)),y:Math.max(0,Math.min(b.height,e.clientY-b.top))};
  }
  function autoShot(){
    if(!fx.resize())return;
    fx.shoot();fired();
  }
  for(const el of [arenaEl,trigger,fireBtn]){
    el.addEventListener('pointerdown',e=>{
      if(pressed!==null||spaceHeld||!e.isPrimary||e.button!==0)return;
      pressed=e.pointerId;
      // Touch already has implicit capture. Keep its original target until release.
      if(e.pointerType!=='touch')el.setPointerCapture(e.pointerId);
      if(el===trigger)drag=[e.clientX,e.clientY];
      if(el===fireBtn){
        autoShot();
        rapid=setInterval(autoShot,325);
      }else fx.begin(el===arenaEl?coords(e):null);
    });
    el.addEventListener('pointerup',e=>{
      if(pressed!==e.pointerId)return;
      if(el!==fireBtn){
        if(el===arenaEl)fx.move(coords(e));
        if(fx.release())fired();
      }
      stop();
      if(el===arenaEl && e.pointerType!=='mouse')fx.move(null);
    });
    for(const ev of ['pointercancel','lostpointercapture'])el.addEventListener(ev,e=>{
      if(pressed===e.pointerId)stop();
    });
    if(el!==arenaEl)el.onclick=e=>{if(e.detail===0 && !e.pointerType)autoShot();};
  }
  trigger.addEventListener('pointermove',e=>{
    if(drag && pressed===e.pointerId)fx.steer(e.clientX-drag[0],e.clientY-drag[1]);
  });
  arenaEl.addEventListener('pointermove',e=>{
    if(pressed===e.pointerId || (e.pointerType==='mouse' && pressed===null && !spaceHeld))fx.move(coords(e));
  });
  arenaEl.addEventListener('pointerleave',()=>{if(pressed===null)fx.move(null);});
  arenaEl.addEventListener('contextmenu',e=>e.preventDefault());

  function leave(){
    if(range.open)return;
    stop();
    document.getElementById('arenaDock').append(arenaEl);
    fx.resize(false);
    fx.wake();
  }
  document.getElementById('enterRange').onclick=()=>{
    stop();
    document.getElementById('rangeTitle').textContent=document.getElementById('bossName').textContent;
    document.getElementById('rangeStage').append(arenaEl);
    range.showModal();
    trigger.focus({preventScroll:true});
    fx.resize(true);syncRange();updateFunUI();
  };
  document.getElementById('exitRange').onclick=()=>range.close();
  range.addEventListener('close',leave);
  const fitArena=()=>{if(!battle.hidden)fx.resize(range.open);};
  if(window.ResizeObserver)new ResizeObserver(fitArena).observe(arenaEl);
  else window.addEventListener('resize',fitArena);
  window.addEventListener('questrender',()=>{
    if(battle.hidden)return;
    document.getElementById('rangeTitle').textContent=document.getElementById('bossName').textContent;
    fx.resize(range.open);
    fx.wake();
  });
  window.addEventListener('hashchange',()=>{
    if(range.open)range.close();
    stop();fx.clear();
    if(!battle.hidden && !range.open){fx.resize(false);fx.wake();}
  });
  window.addEventListener('blur',stop);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){stop();fx.clear();}
    else if(!battle.hidden)fx.wake();
  });
  document.addEventListener('keydown',e=>{
    if(battle.hidden||e.ctrlKey||e.altKey||e.metaKey||document.querySelector('dialog[open]:not(#rangeMode)'))return;
    const active=document.activeElement;
    if(active?.matches('input,textarea,select'))return;
    if(e.code==='Space' && (active===trigger||active===fireBtn||!active?.closest('button,a,summary'))){
      e.preventDefault();
      if(!e.repeat && !spaceHeld && pressed===null){spaceHeld=true;fx.begin(null);}
    }else if(/^[1-9]$/.test(e.key) && !e.repeat){
      const next=unlockedArsenal()[Number(e.key)-1];
      if(next)selectAmmo(next.id,!range.open);
    }
  });
  document.addEventListener('keyup',e=>{
    if(e.code==='Space' && spaceHeld){
      e.preventDefault();
      if(fx.release())fired();
      spaceHeld=false;
    }
  });

  // Gentle hype decay when idle
  hypeTimer=setInterval(()=>{
    if(funHype>0&&funHype<100&&Date.now()-lastShotAt>4000){
      funHype=Math.max(0,funHype-2);
      updateFunUI();
    }
  },500);

  updateFunUI();
})();
