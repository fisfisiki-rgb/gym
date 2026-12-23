'use strict';

// Daily awards remain the source of truth. Store each hit so later equipment and
// skill changes don't rewrite the week or change the cost of an undo.
const equipment = {
  iron:{name:'Demir Kılıç',slot:'blade',rarity:'Sıradan',price:75,color:'#b5c6e5',bonus:'+%5 hasar',icon:'sword'},
  frost:{name:'Buz Kalkanı',slot:'shield',rarity:'Nadir',price:200,color:'#70daff',bonus:'+%10 altın',icon:'shield'},
  crown:{name:'Kral Tacı',slot:'head',rarity:'Destansı',price:350,color:'#d394ff',bonus:'+%15 XP',icon:'crown'},
  dragon:{name:'Ejderha Kılıcı',slot:'blade',rarity:'Efsanevi',price:500,color:'#ffad60',bonus:'+%25 hasar',icon:'inferno'}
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
const MAX_HP=1000;
function prepareGame(data) {
  for(const key of ['hits','chests','equip','subticks','plans']) data[key] ??= {};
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
  for(let i=0;i<7;i++) if(state.days[shifted(start,i)]?.[task.id]) n++;
  return n;
}
function enemyIndex(start) {
  return ((Math.floor(Date.parse(start)/604800000)%enemies.length)+enemies.length)%enemies.length;
}
function currentEnemy(key=day) {
  return enemies[enemyIndex(monday(key))];
}
function isBossWeakness(skill,key=day) {
  return currentEnemy(key).weak===skill;
}
function bossPhase(hp) {
  if(hp<=0) return {id:'fallen',label:'Yenildi'};
  if(hp<=300) return {id:'p3',label:'Faz 3 · Son Direniş'};
  if(hp<=650) return {id:'p2',label:'Faz 2 · Öfkeli'};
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
  const mastery=Math.floor(skillTotals()[task.skill]/skillStep);
  const weapon=state.equip.blade;
  const raw=({easy:25,mid:50,hard:100}[task.effort]+Math.min(50,mastery*2))*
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
  return state.chests[w] && state.days[day]?.[id] && damageSum(weekHits(w))-hitValue(day,id)<MAX_HP;
}
function wonWeeks() {
  const weeks={};
  for (const [k,awards] of Object.entries(state.days)) {
    const w=monday(k);
    weeks[w]=(weeks[w]||0)+Object.keys(awards).reduce((n,id)=>n+hitValue(k,id),0);
  }
  return Object.keys(weeks).filter(w=>weeks[w]>=MAX_HP).sort().reverse();
}
function loot(start) {
  if (state.chests[start] || damageSum(weekHits(start))<MAX_HP) return;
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
    pixelArt.icon(canvas,item.icon);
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
          state.purchases.push({id:makeId(),kind:'gear',used:true,date:day,gold:item.price,name:item.name});
          save();
          toast(item.name+' kuşanıldı');
        });
      } else {
        if(on) delete state.equip[item.slot];
        else state.equip[item.slot]=key;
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
function renderBattle(level,wins) {
  const w=monday(day), index=enemyIndex(w), boss=enemies[index];
  const log=weekHits(w), dealt=damageSum(log), hp=Math.max(0,MAX_HP-dealt), chest=state.chests[w];
  const pct=Math.round(Math.min(MAX_HP,dealt)/MAX_HP*100);
  const phase=bossPhase(hp);
  const weakSkill=skills[boss.weak];
  const arena=$('arena');
  arena.dataset.phase=phase.id;
  arena.style.setProperty('--boss-accent',boss.light);
  arena.style.setProperty('--boss-dark',boss.dark);

  $('bossName').textContent=boss.name;
  $('bossTitle').textContent=boss.title;
  $('bossDate').textContent=shortDate(w)+' – '+shortDate(shifted(w,6));
  $('bossCountdown').textContent=weekCountdown();
  const phaseEl=$('bossPhase');
  phaseEl.textContent=phase.label;
  phaseEl.dataset.phase=phase.id;
  $('bossWeakBadge').textContent='Zayıflık: '+weakSkill[0]+' +%15';

  $('miniName').textContent=hp?boss.name:chest?'Haftanın zaferi':'Sandığın hazır!';
  $('miniText').textContent=hp+' / '+MAX_HP+' HP';
  $('hpText').textContent=hp+' / '+MAX_HP+' HP · %'+pct;
  $('miniHP').value=$('hp').value=hp;
  $('lootDot').hidden=!wins.some(k=>!state.chests[k]);
  $('enemy').classList.toggle('fallen',hp===0);
  if ($('enemy').dataset.boss!==boss.name) {
    pixelArt.landscape($('arenaSky'),boss.sky);
    drawEnemy(index);
    $('enemy').dataset.boss=boss.name;
  }
  pixelArt.portrait($('fighter'),tierOf(wearing('armor',level)),state.equip);

  // Boss dossier card
  const dossier=$('bossDossier');
  const tags=node('div','dossierTags');
  const elemTag=node('span','dossierTag',boss.element+' elementi');
  elemTag.style.setProperty('--tag',boss.light);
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
    ['Verilen hasar',dealt+' / '+MAX_HP,'%'+pct+' tamamlandı'],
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
  $('damageInfo').textContent='Temel hasar zorluğa göre 25 / 50 / 100 HP. İlgili yeteneğin her ek seviyesi +2 hasar ekler (en fazla +50). '+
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
    pixelArt.icon(iconCanvas,task?.icon||'sword');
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
    cv.width=64;cv.height=50;
    cv.setAttribute('aria-hidden','true');
    drawEnemyTo(cv,i);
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
    ['Kusursuz','tam gün',Object.keys(state.bonuses).length,10,'crown']
  ];
  $('badgeTotal').textContent=list.filter(b=>b[2]>=b[3]).length+' / '+list.length;
  $('badges').replaceChildren(...list.map(([name,label,n,max,icon])=>{
    const card=node('div','badgeItem'+(n>=max?' earned':''));
    const art=node('canvas');
    pixelArt.icon(art,icon);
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

// Mirrored pixel silhouettes at native resolution. Wings, masks and horns differ by week.
function drawEnemyTo(canvas,index) {
  const ctx=canvas.getContext('2d');
  ctx.clearRect(0,0,64,50);
  const {light,dark,eye}=enemies[index];
  const edge='#20192f';
  const colors={k:edge,b:dark,l:light,e:eye,w:'#fff9e9',x:'#422945'};
  function part(x,y,rows){
    rows.forEach((r,j)=>[...r].forEach((p,i)=>{
      if(colors[p]){
        ctx.fillStyle=colors[p];
        ctx.fillRect(x+i,y+j,1,1);
        ctx.fillRect(63-x-i,y+j,1,1);
      }
    }));
  }
  if(index===0||index===3) {
    part(0,index===0?5:0,[
      '.......kk','......klk','.....kllk','....klbbk','...kllbbkk','...klblbllkk',
      '..klbklbblblkk','..klbkblbblbllkk','..klbkbllbblbbllkk','.klbbkbbllbblbbbllk',
      '.klbbkbbblbbllbbbllk','.klbbkbbbllbbllbbbllk','.klbbkkbbbllbbllbbblkk',
      'klbbklkbbbblbbbllbbbllk','klbbklkbbbbllbbbllbbbllk','klbbkbkbbbbblbbbblbbbbllk',
      'klbkkbkbbbbblbbbbllbbbblkk','klbk..kbbbbblbbbbblbbbbblkk','klkk..kkbbbblbbbbblbbbbllkk',
      'klk....kkbbblbbbbblbbbllkk','kk......kkbblbbbblbbbllkk','.........kkblbbblbbbllkk',
      '..........kklbblbbbllkk','...........klblbblkk','...........kllblkk','...........klbkk','...........kkk'
    ]);
  }
  if(index===2)part(6,14,['...kkkkkk','..kllllllkk','..klbblllblkk','.klbbbblllbllkk','klbbkbbbllbbblkk','klbkklbbbbbblbbkk','kbbkklbbbkbbblbbk','kkk.kbbbbkbblbbkk','...kllbbbkklbkkk','..klbbbbkk.kk','..kbbllbk','..klllllk','..kbbbbbk','.kllllllbk','kllkllkllk','kbkklbklbk','kk.kkk.kkk']);
  part(18,20,[
    '........kkkkkk','......kkllllll','.....klbbbbbbb','....klbbblllll','...klbblleeeee',
    '..kllblbeeeeee','..klbblbbbbbbb','.klbbblbbbeeee','.klbbblbeeeeee','klbbbblbbbbbbb',
    'klbbbblbbbeeee','klbkkblbeeeeee','kbkk.kbbbbbbbb','kk..kllbbbeeee','...klllbeeeeee',
    '...klbbblbbbbb','...kbbbkklbbbb','..kbbbkk.kkkkk','..keekek','..kwkwkk','..kk.kk'
  ]);
  if(index===1)part(16,28,['..kkkkkllllbbbbb','.kllllllllllbbbb','.klbbbbbbllllbbb','klbbbkbbbblbbbbb','kbbbk.kbbbblbbbb','kbkk..kbbblbbbbb','kk....kbblbbbkkk','......kblbbkk...','.....klbbkk','.....kbbk','....kbkk','....kk']);
  if(index===0||index===2) part(16,2,['.k','kek','kwk','kwkk','kewk','.kwek..kk','.kewkk.klk','..keewkkllk','...klleellk','...kbblllbk','....kkbbbk','......kkk']);
  if(index===3)part(16,3,['kk','klk','kllk','klllk','klbblk','klbbblk','klbbbbk','.klbbbkk','.klbblkk','..kllkk','..kkk']);
  part(17,10,[
    '.........kkkkkk','.......kkllllll','......klllbbell','..kkkklllbbbeel','..klllllbbbleel',
    '...kllbbblblllb','....kbbbbbllbbb','...kbbbbbbblbbb','..kllbkkbbbllbb',
    '.klllkeekkbbllb','..kbblkewekkbbb','...kbblkkekbbbb','....klbbkkbblll',
    '...klbbblbbllll','..klbbblbblkllb','...kbbblblbbbbb','....kkblkbbbbbb',
    '......kkkwkkkkk','........kwkexxx','.........kkxeee','..........kkkkk'
  ]);
  if(index===2)part(18,5,['...ll...kkkkkk','......kkleelll','....kkllllbbbb','...kllllbbbbll','..kllbbllbblll','...kkbllbbllll','....klbbllllll','....kllbblbbbb','.....kkbbkbbll']);
  if(index===0)part(12,37,['...kkkkkkk','..klbllbbk','.klblbblbbk','kkkkkkkkkkk']);
}
function drawEnemy(index) {
  const canvas=$('enemy');
  drawEnemyTo(canvas,index);
  const mini=$('miniArt').getContext('2d');
  mini.clearRect(0,0,64,50);
  mini.drawImage(canvas,0,0);
}
const prefs=(()=>{
  try {return JSON.parse(localStorage.getItem('lifequest.fx'))||{};} catch {return {};}
})();
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let backdrop, heroTier, frame=0, audioCtx;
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
  backdrop=document.createElement('canvas');
  backdrop.width=384;backdrop.height=96;
  pixelArt.landscape(backdrop,sky);
  heroTier=tier;
  animateKnight();
}
function animateKnight() {
  if (!backdrop) return;
  const ctx=$('scene').getContext('2d');
  ctx.drawImage(backdrop,0,0);
  pixelArt.knight(ctx,309,46,heroTier,state.equip,reduce.matches?0:frame);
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
    const c=node('canvas','coinFx');pixelArt.icon(c,'coin');document.body.append(c);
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
  if(document.hidden||reduce.matches||document.querySelector('.hero').hidden) return;
  frame=(frame+1)%4;
  animateKnight();
},420);
setInterval(()=>{
  if(document.hidden) return;
  renderCharacter(totals().level);
  const battleSec=document.getElementById('battle');
  const cd=document.getElementById('bossCountdown');
  if(battleSec && !battleSec.hidden && cd && typeof day==='string') cd.textContent=weekCountdown();
},60000);

// === Atış Poligonu (0 HP · Zevk Atışı) ===
// Completely decoupled from `state`, `state.hits`, HP, and cloud sync.
(()=>{
  const FUN_KEY='lifequest.funshots';
  const AMMO=[
    {id:'fire',label:'Ateş Topu',icon:'fire',c1:'#ff7a45',c2:'#ffe066',glow:'#ff5c38',speed:1.0},
    {id:'ice',label:'Buz Oku',icon:'water',c1:'#59e8ff',c2:'#ffffff',glow:'#338afd',speed:1.25},
    {id:'bolt',label:'Yıldırım',icon:'bolt',c1:'#ffe35b',c2:'#ffffff',glow:'#a88aff',speed:1.0},
    {id:'star',label:'Yıldız Yağmuru',icon:'star',c1:'#d5abff',c2:'#fff6b0',glow:'#ff99ac',speed:0.92}
  ];
  const ZERO_WORDS=[
    '0 HP · Gıdıklandı!',
    '0 HP · PUF!',
    '0 HP · Sadece şaka!',
    '0 HP · Kalkan!',
    '0 HP · Isınma!',
    '0 HP · Zevk atışı!'
  ];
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
  let ammoId=AMMO.some(a=>a.id===funStore.ammo)?funStore.ammo:'fire';
  let funCombo=0, comboTimer=null, funHype=0, lastShotAt=0, hypeTimer=null;
  let bubbleTimer=null, enemyHitTimer=null, fighterTimer=null, arenaShakeTimer=null;
  let rapidTimer=null, rafId=0, lastFrame=0, superTimers=[];
  let fxW=0, fxH=0, projectiles=[], bolts=[], particles=[], rings=[], popups=[];

  const arenaEl=document.getElementById('arena');
  const fxCanvas=document.getElementById('arenaFx');
  const enemyEl=document.getElementById('enemy');
  const fighterEl=document.getElementById('fighter');
  const bubbleEl=document.getElementById('bossBubble');
  const ammoBar=document.getElementById('ammoBar');
  const fireBtn=document.getElementById('fireBtn');
  const superBtn=document.getElementById('superFireBtn');
  const hypeBar=document.getElementById('hypeBar');
  const hypePct=document.getElementById('hypePct');
  const funCountEl=document.getElementById('funCount');
  const funComboEl=document.getElementById('funCombo');
  const battleSoundBtn=document.getElementById('battleSound');
  if(!arenaEl||!fxCanvas||!ammoBar||!fireBtn) return;

  const fxCtx=fxCanvas.getContext('2d');

  function saveFun(){
    try{localStorage.setItem(FUN_KEY,JSON.stringify({total:funTotal,bestCombo,ammo:ammoId}));}catch{}
  }
  function activeAmmo(){
    return AMMO.find(a=>a.id===ammoId)||AMMO[0];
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
    if(superBtn){
      superBtn.disabled=h<100;
      superBtn.classList.toggle('ready',h>=100);
    }
  }
  function resizeFx(){
    const rect=arenaEl.getBoundingClientRect();
    if(!rect.width||!rect.height) return false;
    const dpr=Math.min(2,window.devicePixelRatio||1);
    const w=Math.round(rect.width), h=Math.round(rect.height);
    if(w!==fxW||h!==fxH||fxCanvas.width!==Math.round(w*dpr)||fxCanvas.height!==Math.round(h*dpr)){
      fxW=w;fxH=h;
      fxCanvas.width=Math.round(w*dpr);
      fxCanvas.height=Math.round(h*dpr);
    }
    fxCtx.setTransform(dpr,0,0,dpr,0,0);
    return true;
  }

  // Build ammo selector buttons
  const ammoButtons=AMMO.map((ammo,idx)=>{
    const btn=node('button','ammoBtn');
    btn.type='button';
    btn.setAttribute('role','radio');
    btn.setAttribute('aria-checked',String(ammo.id===ammoId));
    btn.style.setProperty('--ammo-c',ammo.c1);
    const iconCv=node('canvas');
    iconCv.setAttribute('aria-hidden','true');
    pixelArt.icon(iconCv,ammo.icon);
    const txt=node('span','',ammo.label);
    const keyHint=node('kbd','',String(idx+1));
    btn.append(iconCv,txt,keyHint);
    btn.onclick=()=>selectAmmo(ammo.id);
    ammoBar.append(btn);
    return {ammo,btn};
  });
  function selectAmmo(id){
    if(!AMMO.some(a=>a.id===id)) return;
    ammoId=id;
    for(const {ammo,btn} of ammoButtons){
      btn.setAttribute('aria-checked',String(ammo.id===id));
    }
    saveFun();
  }
  if(battleSoundBtn){
    battleSoundBtn.onclick=()=>{
      const next=!prefs.sound;
      prefs.sound=next;
      storePrefs();
      const chk=document.getElementById('sound');
      if(chk) chk.checked=next;
      syncBattleSound();
      if(next) playShotSfx('star');
    };
  }

  function playShotSfx(type,isSuper=false){
    if(prefs.buzz&&navigator.vibrate) navigator.vibrate(isSuper?[24,20,24,20,40]:10);
    if(!prefs.sound||!window.AudioContext) return;
    try{
      audioCtx||=new AudioContext();
      audioCtx.resume().catch(()=>{});
      const now=audioCtx.currentTime;
      if(isSuper){
        [440,554,659,880,1108].forEach((hz,i)=>{
          const o=audioCtx.createOscillator(),g=audioCtx.createGain();
          const t=now+i*.065;
          o.type='square';
          o.frequency.setValueAtTime(hz,t);
          g.gain.setValueAtTime(.045,t);
          g.gain.exponentialRampToValueAtTime(.0001,t+.24);
          o.connect(g).connect(audioCtx.destination);
          o.start(t);o.stop(t+.25);
        });
        return;
      }
      const o=audioCtx.createOscillator(),g=audioCtx.createGain();
      if(type==='fire'){
        o.type='sawtooth';
        o.frequency.setValueAtTime(340,now);
        o.frequency.exponentialRampToValueAtTime(95,now+.13);
        g.gain.setValueAtTime(.05,now);
        g.gain.exponentialRampToValueAtTime(.0001,now+.14);
      } else if(type==='ice'){
        o.type='sine';
        o.frequency.setValueAtTime(980,now);
        o.frequency.exponentialRampToValueAtTime(520,now+.1);
        g.gain.setValueAtTime(.055,now);
        g.gain.exponentialRampToValueAtTime(.0001,now+.11);
      } else if(type==='bolt'){
        o.type='square';
        o.frequency.setValueAtTime(860,now);
        o.frequency.setValueAtTime(240,now+.035);
        o.frequency.exponentialRampToValueAtTime(120,now+.11);
        g.gain.setValueAtTime(.035,now);
        g.gain.exponentialRampToValueAtTime(.0001,now+.12);
      } else {
        o.type='triangle';
        o.frequency.setValueAtTime(660,now);
        o.frequency.exponentialRampToValueAtTime(1320,now+.11);
        g.gain.setValueAtTime(.055,now);
        g.gain.exponentialRampToValueAtTime(.0001,now+.13);
      }
      o.connect(g).connect(audioCtx.destination);
      o.start(now);o.stop(now+.15);
    }catch{}
  }

  function showBubble(text){
    if(!bubbleEl) return;
    bubbleEl.textContent=text;
    bubbleEl.hidden=false;
    bubbleEl.classList.remove('pop');
    void bubbleEl.offsetWidth;
    bubbleEl.classList.add('pop');
    clearTimeout(bubbleTimer);
    bubbleTimer=setTimeout(()=>{bubbleEl.hidden=true;},3200);
  }
  function bossQuip(isSuper=false){
    const fallen=enemyEl.classList.contains('fallen');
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

  function pulseClass(el,cls,ms,timerKey){
    if(reduce.matches) return;
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
    if(timerKey==='enemy'){clearTimeout(enemyHitTimer);enemyHitTimer=setTimeout(()=>el.classList.remove(cls),ms);}
    else if(timerKey==='fighter'){clearTimeout(fighterTimer);fighterTimer=setTimeout(()=>el.classList.remove(cls),ms);}
    else if(timerKey==='arena'){clearTimeout(arenaShakeTimer);arenaShakeTimer=setTimeout(()=>el.classList.remove(cls),ms);}
  }

  function getBoxRel(el){
    const ar=arenaEl.getBoundingClientRect();
    const r=el.getBoundingClientRect();
    return {x:r.left-ar.left,y:r.top-ar.top,w:r.width,h:r.height};
  }

  function spawnImpact(x,y,ammo,label,big=false){
    const count=big?24:11;
    for(let i=0;i<count;i++){
      const ang=Math.random()*Math.PI*2;
      const spd=(big?70:45)+Math.random()*(big?180:115);
      particles.push({
        x,y,vx:Math.cos(ang)*spd,vy:Math.sin(ang)*spd-(big?40:20),
        size:big?3+Math.random()*4:2+Math.random()*3,
        life:0,max:.38+Math.random()*.32,
        color:i%2?ammo.c1:ammo.c2,
        gravity:ammo.id==='ice'?180:ammo.id==='star'?60:220
      });
    }
    rings.push({x,y,r:4,maxR:big?58:28,life:0,max:big?.46:.28,color:ammo.c1});
    popups.push({
      x:Math.max(46,Math.min(fxW-46,x+(Math.random()*24-12))),
      y:Math.max(24,y-8),
      vy:big?-48:-38,
      text:label,
      color:ammo.c2,
      glow:ammo.glow,
      life:0,max:big?1.25:.85,big
    });
    pulseClass(enemyEl,'hit',150,'enemy');
    if(big||funCombo===10||funCombo===25||funCombo%50===0){
      pulseClass(arenaEl,'shake',big?260:160,'arena');
    }
    ensureLoop();
  }

  function launchProjectile(sx,sy,tx,ty,ammo,label,delay=0,arc=0){
    const dx=tx-sx, dy=ty-sy;
    const dist=Math.hypot(dx,dy);
    const dur=Math.max(.18,Math.min(.42,dist/900/ammo.speed));
    projectiles.push({sx,sy,tx,ty,arc,t:-delay,dur,ammo,label,trail:[]});
    ensureLoop();
  }

  function fireShot(clientX,clientY,overrideAmmo,forcedLabel){
    if(!resizeFx()) return;
    const ammo=overrideAmmo||activeAmmo();
    const f=getBoxRel(fighterEl);
    const e=getBoxRel(enemyEl);
    const sx=f.x+f.w*.68;
    const sy=f.y+f.h*.44;
    let tx,ty;
    if(typeof clientX==='number'&&typeof clientY==='number'){
      const ar=arenaEl.getBoundingClientRect();
      tx=Math.max(20,Math.min(fxW-20,clientX-ar.left));
      ty=Math.max(20,Math.min(fxH-20,clientY-ar.top));
    } else {
      tx=e.x+e.w*(.25+Math.random()*.5);
      ty=e.y+e.h*(.2+Math.random()*.52);
    }

    funTotal++;
    funCombo++;
    if(funCombo>bestCombo) bestCombo=funCombo;
    lastShotAt=Date.now();
    if(!forcedLabel) funHype=Math.min(100,funHype+7);
    clearTimeout(comboTimer);
    comboTimer=setTimeout(()=>{funCombo=0;updateFunUI();},2400);
    saveFun();
    updateFunUI();

    pulseClass(fighterEl,'firing',130,'fighter');
    if(!forcedLabel) playShotSfx(ammo.id);

    const word=forcedLabel||ZERO_WORDS[Math.floor(Math.random()*ZERO_WORDS.length)];
    if(ammo.id==='bolt'){
      const pts=[{x:tx+(Math.random()*36-18),y:0}];
      const steps=6;
      for(let i=1;i<steps;i++){
        const p=i/steps;
        pts.push({x:pts[0].x+(tx-pts[0].x)*p+(Math.random()*28-14),y:ty*p});
      }
      pts.push({x:tx,y:ty});
      bolts.push({pts,life:0,max:.22,color:ammo.c1,core:ammo.c2});
      spawnImpact(tx,ty,ammo,word,false);
    } else if(ammo.id==='star'&&!forcedLabel){
      for(let i=0;i<3;i++){
        const ox=(Math.random()*28-14), oy=(Math.random()*24-12);
        launchProjectile(sx,sy,tx+ox,ty+oy,ammo,i===0?word:'',i*.055,-26-i*14);
      }
    } else {
      launchProjectile(sx,sy,tx,ty,ammo,word,0,ammo.id==='fire'?-18:0);
    }

    if(!forcedLabel && (funCombo===1 || funCombo%6===0)) bossQuip(false);
  }

  function fireSuperShow(){
    if(funHype<100||!resizeFx()) return;
    funHype=0;
    updateFunUI();
    playShotSfx('star',true);
    bossQuip(true);
    for(const t of superTimers) clearTimeout(t);
    superTimers=[];
    const e=getBoxRel(enemyEl);
    for(let i=0;i<10;i++){
      superTimers.push(setTimeout(()=>{
        const a=AMMO[i%AMMO.length];
        const ar=arenaEl.getBoundingClientRect();
        const cx=ar.left+e.x+e.w*(.15+Math.random()*.7);
        const cy=ar.top+e.y+e.h*(.12+Math.random()*.68);
        fireShot(cx,cy,a,i===9?'0 HP · GÖSTERİ ATIŞI!':'0 HP');
        if(i%3===0) spawnImpact(cx-ar.left,cy-ar.top,a,'',true);
      },i*65));
    }
  }

  function ensureLoop(){
    if(rafId) return;
    lastFrame=performance.now();
    rafId=requestAnimationFrame(step);
  }

  function step(now){
    const dt=Math.min(.05,(now-lastFrame)/1000);
    lastFrame=now;
    if(!resizeFx()){rafId=0;return;}
    fxCtx.clearRect(0,0,fxW,fxH);

    // Projectiles
    for(let i=projectiles.length-1;i>=0;i--){
      const p=projectiles[i];
      p.t+=dt;
      if(p.t<0) continue;
      const u=Math.min(1,p.t/p.dur);
      const x=p.sx+(p.tx-p.sx)*u;
      const y=p.sy+(p.ty-p.sy)*u+Math.sin(u*Math.PI)*p.arc;
      p.trail.push({x,y});
      if(p.trail.length>6) p.trail.shift();
      p.trail.forEach((tr,idx)=>{
        const s=2+idx*.9;
        fxCtx.globalAlpha=(idx+1)/p.trail.length*.55;
        fxCtx.fillStyle=p.ammo.c1;
        fxCtx.fillRect(Math.round(tr.x-s/2),Math.round(tr.y-s/2),Math.round(s),Math.round(s));
      });
      fxCtx.globalAlpha=1;
      fxCtx.fillStyle=p.ammo.c2;
      fxCtx.fillRect(Math.round(x-4),Math.round(y-4),8,8);
      fxCtx.fillStyle=p.ammo.c1;
      fxCtx.fillRect(Math.round(x-6),Math.round(y-2),12,4);
      if(u>=1){
        spawnImpact(p.tx,p.ty,p.ammo,p.label,false);
        projectiles.splice(i,1);
      }
    }

    // Lightning bolts
    for(let i=bolts.length-1;i>=0;i--){
      const b=bolts[i];
      b.life+=dt;
      const a=Math.max(0,1-b.life/b.max);
      fxCtx.save();
      fxCtx.globalAlpha=a;
      fxCtx.lineJoin='round';
      fxCtx.strokeStyle=b.color;
      fxCtx.lineWidth=6;
      fxCtx.beginPath();
      b.pts.forEach((pt,j)=>j?fxCtx.lineTo(pt.x,pt.y):fxCtx.moveTo(pt.x,pt.y));
      fxCtx.stroke();
      fxCtx.strokeStyle=b.core;
      fxCtx.lineWidth=2.5;
      fxCtx.stroke();
      fxCtx.restore();
      if(b.life>=b.max) bolts.splice(i,1);
    }

    // Expanding shockwave rings
    for(let i=rings.length-1;i>=0;i--){
      const r=rings[i];
      r.life+=dt;
      const u=Math.min(1,r.life/r.max);
      fxCtx.save();
      fxCtx.globalAlpha=1-u;
      fxCtx.strokeStyle=r.color;
      fxCtx.lineWidth=Math.max(1,3*(1-u));
      fxCtx.beginPath();
      fxCtx.arc(r.x,r.y,r.r+(r.maxR-r.r)*u,0,Math.PI*2);
      fxCtx.stroke();
      fxCtx.restore();
      if(r.life>=r.max) rings.splice(i,1);
    }

    // Pixel particles
    for(let i=particles.length-1;i>=0;i--){
      const pt=particles[i];
      pt.life+=dt;
      pt.vy+=pt.gravity*dt;
      pt.x+=pt.vx*dt;
      pt.y+=pt.vy*dt;
      const a=Math.max(0,1-pt.life/pt.max);
      fxCtx.globalAlpha=a;
      fxCtx.fillStyle=pt.color;
      const sz=Math.max(1,Math.round(pt.size));
      fxCtx.fillRect(Math.round(pt.x-sz/2),Math.round(pt.y-sz/2),sz,sz);
      if(pt.life>=pt.max) particles.splice(i,1);
    }
    fxCtx.globalAlpha=1;

    // Floating 0 HP popups
    fxCtx.textAlign='center';
    fxCtx.textBaseline='middle';
    for(let i=popups.length-1;i>=0;i--){
      const pop=popups[i];
      if(!pop.text){popups.splice(i,1);continue;}
      pop.life+=dt;
      pop.y+=pop.vy*dt;
      pop.vy*=.94;
      const a=Math.max(0,1-Math.pow(pop.life/pop.max,1.7));
      fxCtx.save();
      fxCtx.globalAlpha=a;
      fxCtx.font=(pop.big?'800 15px ':'700 12px ')+'system-ui,-apple-system,sans-serif';
      fxCtx.lineWidth=4;
      fxCtx.strokeStyle='#140e24';
      fxCtx.strokeText(pop.text,pop.x,pop.y);
      fxCtx.fillStyle=pop.color;
      fxCtx.fillText(pop.text,pop.x,pop.y);
      fxCtx.restore();
      if(pop.life>=pop.max) popups.splice(i,1);
    }

    if(projectiles.length||bolts.length||particles.length||rings.length||popups.length){
      rafId=requestAnimationFrame(step);
    } else {
      fxCtx.clearRect(0,0,fxW,fxH);
      rafId=0;
    }
  }

  function stopRapid(){
    if(rapidTimer){clearInterval(rapidTimer);rapidTimer=null;}
  }
  function startRapid(fn){
    stopRapid();
    fn();
    rapidTimer=setInterval(fn,160);
  }

  arenaEl.addEventListener('pointerdown',e=>{
    if(e.button!==0&&e.pointerType==='mouse') return;
    if(e.target.closest('.enemyStats,button,a')) return;
    e.preventDefault();
    const cx=e.clientX, cy=e.clientY;
    startRapid(()=>fireShot(cx,cy));
  });
  fireBtn.addEventListener('pointerdown',e=>{
    if(e.button!==0&&e.pointerType==='mouse') return;
    e.preventDefault();
    startRapid(()=>fireShot());
  });
  fireBtn.addEventListener('keydown',e=>{
    if(e.key==='Enter'){e.preventDefault();fireShot();}
  });
  if(superBtn) superBtn.onclick=fireSuperShow;

  ['pointerup','pointercancel','pointerleave'].forEach(ev=>{
    arenaEl.addEventListener(ev,stopRapid);
    fireBtn.addEventListener(ev,stopRapid);
  });
  window.addEventListener('pointerup',stopRapid);
  window.addEventListener('blur',stopRapid);
  window.addEventListener('hashchange',stopRapid);
  window.addEventListener('resize',()=>{if(!document.getElementById('battle').hidden) resizeFx();});

  document.addEventListener('keydown',e=>{
    const battleSec=document.getElementById('battle');
    if(!battleSec||battleSec.hidden) return;
    if(document.querySelector('dialog[open]')) return;
    const tag=document.activeElement?.tagName;
    if(tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT') return;
    if(e.code==='Space'&&!e.repeat){
      e.preventDefault();
      fireShot();
    } else if(e.key>='1'&&e.key<='4'){
      const idx=Number(e.key)-1;
      if(AMMO[idx]) selectAmmo(AMMO[idx].id);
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
