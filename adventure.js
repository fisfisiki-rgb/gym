'use strict';

// Legacy internal keys and slots are preserved so existing saves and cloud backups keep every item.
const equipment = {
  iron:{name:'Kurmay Pusulası',slot:'blade',rarity:'Sıradan',price:75,color:'#53657c',bonus:'+%5 altın',icon:'flag'},
  frost:{name:'Hazine Mührü',slot:'shield',rarity:'Nadir',price:200,color:'#236481',bonus:'+%10 altın',icon:'shield'},
  crown:{name:'Altın Defne Tacı',slot:'head',rarity:'Destansı',price:350,color:'#754582',bonus:'+%15 XP',icon:'crown'},
  dragon:{name:'Légion d’Honneur',slot:'blade',rarity:'Efsanevi',price:500,color:'#944420',bonus:'+%15 altın · +%10 XP',icon:'star'}
};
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
function payoff(t) {
  const goldBonus = (state.equip.shield ? .10 : 0) +
    (state.equip.blade === 'dragon' ? .15 : state.equip.blade === 'iron' ? .05 : 0);
  const xpBonus = (state.equip.head ? .15 : 0) +
    (state.equip.blade === 'dragon' ? .10 : 0);
  const gold = t.gold + (goldBonus ? Math.max(1, Math.round(t.gold * goldBonus)) : 0);
  const base = efforts[t.effort][1];
  return {gold, xp: base + (xpBonus ? Math.round(base * xpBonus) : 0)};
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
    const link=node('a','emptyGear','Market → İlk donanımını seç');
    link.href='#market';
    result.push(link);
  }
  return result;
}
function renderBadges() {
  const values=Object.values(state.days);
  const counts=values.reduce((n,a)=>n+Object.keys(a).length,0);
  const mind=Object.values(state.earnedSkills).reduce((n,s)=>n+Object.values(s).filter(x=>x==='mind').length,0);
  const best=bestStreak();
  const list=[
    ['İlk Adım','görev',counts,1,'flag'],
    ['Durdurulamaz','günlük seri',best,7,'fire'],
    ['Demir İrade','günlük seri',best,30,'shield'],
    ['Bilge','zekâ görevi',mind,100,'book'],
    ['Büyük Ordu','rütbe',typeof rankNow==='function'?rankNow().index+1:1,typeof NAPOLEON_RANKS!=='undefined'?NAPOLEON_RANKS.length:13,'crown'],
    ['Kusursuz','tam gün',Object.keys(state.bonuses).length,10,'star'],
    ['Kor Bekçisi','dakika odak',totalFocus(),670,'fire'],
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
function renderAdventure() {
  renderBadges();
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
function drawHero(sky) {
  QuestArt.landscape($('scene'),sky);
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
  if(document.hidden) return;
  renderCharacter(totals().level);
},60000);
