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
  ['Kızıl Ejderha','ember','#ff6659','#972946','#ffd367'],
  ['Ay Hayaleti','night','#a88aff','#5545b2','#9ff9ff'],
  ['Orman Devi','spring','#93da73','#277568','#ffffb0'],
  ['Buz Yarasası','snow','#65c9f3','#4865ab','#fff3b4']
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
function payoff(t) {
  const gold = t.gold + (state.equip.shield ? Math.max(1,Math.round(t.gold*.1)) : 0);
  const base = efforts[t.effort][1];
  return {gold,xp:base+(state.equip.head ? Math.round(base*.15):0)};
}
function calcDamage(task) {
  const mastery=Math.floor(skillTotals()[task.skill]/skillStep);
  const weapon=state.equip.blade;
  return Math.round(({easy:25,mid:50,hard:100}[task.effort]+Math.min(50,mastery*2))*
    (weapon==='dragon'?1.25:weapon==='iron'?1.05:1));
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

function renderBattle(level,wins) {
  const w=monday(day), index=enemyIndex(w), [name,sky]=enemies[index];
  const log=weekHits(w), hp=Math.max(0,MAX_HP-damageSum(log)), chest=state.chests[w];
  $('bossName').textContent=name;
  $('bossDate').textContent=shortDate(w)+' – '+shortDate(shifted(w,6));
  $('miniName').textContent=hp?name:chest?'Haftanın zaferi':'Sandığın hazır!';
  $('miniText').textContent=$('hpText').textContent=hp+' / 1000 HP';
  $('miniHP').value=$('hp').value=hp;
  $('lootDot').hidden=!wins.some(k=>!state.chests[k]);
  $('enemy').classList.toggle('fallen',hp===0);
  if ($('enemy').dataset.boss!==name) {
    pixelArt.landscape($('arenaSky'),sky);
    drawEnemy(index);
    $('enemy').dataset.boss=name;
  }
  pixelArt.portrait($('fighter'),tierOf(wearing('armor',level)),state.equip);
  $('claim').hidden=!!hp||!!chest;
  $('claim').onclick=()=>loot(w);
  $('chestTitle').textContent=chest?'Sandık açıldı':hp?'Haftanın sandığı':'Zafer! Sandığın hazır';
  $('chestInfo').textContent=chest?'+'+chest.gold+' altın'+(chest.item?' · '+equipment[chest.item].name:''):
    (state.inventory.length<4?'100 altın ve yeni bir ekipman':'200 altın')+' · Pazartesi 04.00’te yeni düşman gelir.';
  $('damageInfo').textContent='Kolay görev 25, orta 50, zor 100 hasar verir. İlgili yeteneğin her ek seviyesi +2 hasar sağlar (en fazla +50).'+
    (state.equip.blade?' '+equipment[state.equip.blade].name+' '+equipment[state.equip.blade].bonus+' verir.':'');
  $('attackLog').replaceChildren(...log.slice(-5).reverse().map(h=>{
    const row=node('div','logLine');
    const task=state.tasks.find(t=>t.id===h.id)||sideQuest(h.id)||state.archive[h.id];
    row.append(node('span','',task?.name||'Eski görev'),node('b','', '−'+h.amount+' HP'));
    return row;
  }));
  if(!log.length) $('attackLog').textContent='İlk saldırın için bir görev tamamla.';
  const past=wins.filter(k=>k!==w);
  $('trophies').replaceChildren(...past.map(k=>{
    const row=node('div','logLine');
    const button=node('button','secondary',state.chests[k]?'Alındı':'Sandığı aç');
    button.disabled=!!state.chests[k];
    button.onclick=()=>loot(k);
    row.append(node('span','',shortDate(k)+' · '+enemies[enemyIndex(k)][0]),button);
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
function drawEnemy(index) {
  const canvas=$('enemy'), ctx=canvas.getContext('2d');
  ctx.clearRect(0,0,64,50);
  const [,,light,dark,eye]=enemies[index];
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
  $('miniArt').getContext('2d').clearRect(0,0,64,50);
  $('miniArt').getContext('2d').drawImage(canvas,0,0);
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
for(const name of ['sound','buzz','autoSky']){
  const input=document.getElementById(name);
  input.checked=!!prefs[name];
  input.onchange=()=>{
    prefs[name]=input.checked;storePrefs();
    if(name==='autoSky'){dressed='';renderCharacter(totals().level);}
    if(name==='sound' && input.checked) effects(input);
    if(name==='buzz' && input.checked && !navigator.vibrate) toast('Bu tarayıcı titreşimi desteklemiyor.');
  };
}
setInterval(()=>{
  if(document.hidden||reduce.matches||document.querySelector('.hero').hidden) return;
  frame=(frame+1)%4;
  animateKnight();
},420);
setInterval(()=>{if(!document.hidden)renderCharacter(totals().level);},60000);
