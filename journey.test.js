'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const Field=require('./napoleon-field.js');
const tacticsRound=require('./napoleon-tactics.js');

// Run the same rules the page uses, without initialising the browser UI.
const code=file=>fs.readFileSync(path.join(__dirname,file),'utf8');
const quest=code('quest.js');
const section=(from,to)=>quest.slice(quest.indexOf(from),quest.indexOf(to,quest.indexOf(from)));
const rules=[
  code('napoleon.js'),
  quest.split('const loaded = load()')[0],
  code('ritual.js').split('let seenFrom =')[0],
  section('const shortStudyAward =','function taskCount('),
  section('function singleQueue','function showSingle')
].join('\n');
const check=body=>vm.runInNewContext(rules+`
  const day='2026-12-25', short={id:'main-study20'}, long={id:'main-study60'};
  const state={tasks:[short,long],days:{},skipped:{},kept:{},plans:{},archive:{},bonuses:{},rituals:{}};
  state.plans[day]=[short.id,long.id];
`+body,{assert});

test('Uzun ders iki hedefi karşılar ama tek ödül verir, plan dışı geçmiş gün değişmez',()=>check(`
  state.days[day]={[long.id]:30};
  assert.equal(dayGoal().doneInPool,2);
  assert.equal(fullDayEligible(),true);
  assert.ok(satisfiedOn(day,short.id));
  assert.equal(napoleonStatus().score,10 + STUDY60_BONUS);
  assert.equal(Object.keys(state.days[day]).length,1);
  state.days['2026-12-24']={[long.id]:30};
  state.plans['2026-12-24']=[long.id];
  assert.equal(satisfiedOn('2026-12-24',short.id),false);
  state.plans['2026-12-24'].push(short.id);
  assert.ok(satisfiedOn('2026-12-24',short.id));
  delete state.days[day][long.id];
  assert.equal(dayGoal().doneInPool,0);
`));

test('20 dakikadan bir saate geçiş sadece altın, XP ve hasar farkını verir',()=>check(`
  const payoff=()=>({gold:30,xp:25}), xpOf=()=>10, calcDamage=()=>100, hitValue=()=>50;
  assert.equal(damageFor(long),100);
  assert.equal(rewardFor(long).gold,30);
  state.days[day]={[short.id]:15};
  assert.deepEqual(rewardFor(long),{gold:15,xp:15,upgradedFrom20:true});
  assert.equal(damageFor(long),50);
  state.days[day][long.id]=15;
  assert.equal(napoleonStatus().score,10 + STUDY60_BONUS);
`));

test('Odak ödülleri seanslara bölünerek artırılamaz ve günlük sınırı aşmaz',()=>check(`
  const rewards=durations=>{
    const list=[];
    for(const m of durations) list.push({m,...focusReward(list,m)});
    return list.reduce((r,f)=>[r[0]+f.g,r[1]+f.x],[0,0]);
  };
  assert.deepEqual(rewards([8,8,8]),[4,10]);
  assert.deepEqual(rewards([8,8,8]),rewards([24]));
  assert.deepEqual(rewards([60,60,60]),[24,48]);
  assert.deepEqual(rewards(Array(30).fill(5)),[24,48]);
  assert.deepEqual(focusReward([{m:119,g:24,x:48}],5),{g:0,x:0});
`));

test('Tek tek görünümü önceliğe ve zorunlu göreve uyar, bitmiş görevleri sunmaz',()=>check(`
  const currentClockKey=()=> '012:00',clockOrder=t=>'0'+t;
  const later={id:'later',time:'14:00'},due={id:'due',time:'10:00'},must={id:'required',required:true};
  state.tasks.push(later,due,must);
  state.rituals[day]={picks:[{id:later.id}]};
  state.days[day]={[long.id]:30};
  const queue=()=>singleQueue(todayTasks()).map(t=>t.id);
  assert.deepEqual(queue(),['later','required','due']);
  state.skipped[day]={[later.id]:true};
  assert.deepEqual(queue(),['required','due']);
`));

test('Taktik sorularında tek doğru seçim var ve tüm cevaplar gerçek savaş motoruyla uyumlu',()=>{
  const original=JSON.stringify(Field.maps);
  for(let i=0;i<60;i++){
    const set=tacticsRound(Field,'practice-'+i);
    assert.deepEqual(set.map(q=>q.stage),[0,1,2]);
    for(const q of set){
      assert.equal(q.options.length,3);
      assert.equal(q.options.filter(o=>o.points===q.best).length,1);
      for(const o of q.options){
        assert.deepEqual([...o.order].sort(),[...Field.types].sort());
        const field={...Field.begin(q.id),waves:[q.wave],order:o.order,reserve:o.reserve};
        const lines=Field.preview(field);
        assert.equal(o.points,q.stage===0 ? Number(lines[q.front].won) : Field.gain(lines));
      }
    }
  }
  assert.equal(JSON.stringify(Field.maps),original);
});

test('Öncelikler plan sırasını korur, diğer zorunlu görevler ve son tarihler kaybolmaz',()=>check(`
  const a={id:'a'},b={id:'b'},c={id:'c',required:true};
  const d={id:'d',required:true}, late={id:'late',once:day,deadline:day};
  state.tasks.push(a,b,c,d,late);
  state.rituals[day]={picks:[{id:b.id},{id:a.id},{id:c.id}]};
  const before=JSON.stringify(state),goal=dayGoal();
  const {front,others,hint}=priorityList(todayTasks(),'010:00');
  assert.deepEqual(front,[b,a,c]);
  assert.deepEqual(others,[d,late,short,long]);
  assert.equal(hint,'1 zorunlu · 1 son tarih · 1 rütbe hedefi');
  assert.equal(JSON.stringify(state),before);
  assert.deepEqual(dayGoal(),goal);
  assert.equal(goal.need,2);
  state.days[day]={b:10};
  assert.deepEqual(priorityList(todayTasks(),'010:00').front,[a,c,d]);
`));

test('Kısa ders uzun dersle karşılanır, cuma ve atlanan görevler önceliklere girmez',()=>check(`
  state.tasks.push({id:'gym',days:[0,1,2,3,4,6],required:true},{id:'skip',required:true},{id:'book'});
  state.skipped[day]={skip:true};
  state.rituals[day]={picks:[{id:'gym'},{id:long.id}]};
  const view=()=>priorityList(todayTasks(),'012:00');
  assert.deepEqual(view().front,[long]);
  assert.deepEqual(view().others.map(t=>t.id),[short.id,'book']);
  state.days[day]={[long.id]:30};
  assert.deepEqual(view().front,[]);
  assert.deepEqual(view().others.map(t=>t.id),['book']);
  assert.equal(dayGoal().doneInPool,2);
`));

test('Günlük plan bittikten sonra sıradan görevler kendiliğinden öncelik kazanmaz',()=>check(`
  const a={id:'a'},b={id:'b'},c={id:'c'},d={id:'d'};
  state.tasks=[a,b,c,d];
  const view=()=>priorityList(todayTasks(),'012:00');
  assert.deepEqual(view().front,[a,b,c]);
  state.days[day]={a:10};
  assert.deepEqual(view().front,[b,c]);
  state.rituals[day]={picks:[{id:'a'}]};
  assert.deepEqual(view().front,[]);
  assert.deepEqual(view().others,[b,c,d]);
  state.days[day]={a:10,b:10,c:10,d:10};
  assert.deepEqual(view().others,[]);
  assert.equal(fullDayEligible(),true);
`));

test('Rütbe kuralları aynı işi iki kere önermez, gece görevleri 04.00 sınırına uyar',()=>check(`
  const clockOrder=t=>(isLate(t)?'1':'0')+t;
  const night={id:'night',time:'01:00'},morning={id:'morning',time:'08:00'};
  const first={id:'teeth'}, second={id:'second',name:'Dişlerini fırçala'};
  state.tasks=[morning,first,second,short,night];
  const view=()=>priorityList(todayTasks(),'023:00');
  assert.deepEqual(view().front,[first,short,night]);
  state.days[day]={teeth:5};
  assert.deepEqual(view().front,[short,night]);
  assert.deepEqual(view().others,[morning,second]);
`));
