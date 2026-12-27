'use strict';

function levelFlash(level) {
  const banner=node('div','levelFlash','★ Seviye '+level);
  banner.setAttribute('role','status');
  document.body.append(banner);
  setTimeout(()=>banner.remove(),2100);
}
function pendingSteps(task) {
  return task.steps?.some((_,i)=>!state.subticks[day]?.[task.id]?.includes(i));
}
function taskExtras(row,task,earned,off) {
  if (!task.weekly&&!task.deadline&&!task.steps?.length&&!task.extra) return;
  const body=node('div','questExtra');
  if(task.weekly) {
    const n=weeklyCount(task);
    body.append(node('span',n>=task.weekly?'success':'','Bu hafta '+n+'/'+task.weekly+(n>=task.weekly?' ✓':'')));
  }
  if(task.deadline) {
    const overdue=task.deadline<day&&!earned;
    body.append(node('span',overdue?'late':'',(overdue?'Süresi geçti · ':'Son gün · ')+shortDate(task.deadline)));
  }
  if(task.extra>day && task.extra!==task.created) body.append(node('span','','Ertelendi · '+shortDate(task.extra)));
  if(task.steps?.length&&!off) {
    const checks=state.subticks[day]?.[task.id]||[];
    const details=node('details');
    const n=task.steps.length;
    details.open=!!$(row.id)?.querySelector('.questExtra details')?.open;
    details.append(node('summary','','Alt görevler · '+(earned?n:checks.length)+'/'+n));
    task.steps.forEach((name,i)=>{
      const label=node('label'), input=node('input');
      input.type='checkbox';
      input.checked=!!earned||checks.includes(i);
      input.disabled=!!earned;
      input.onchange=()=>{
        if(day!==dayKey()) return refreshDay();
        const latest=state.subticks[day]?.[task.id]||[];
        const next=input.checked?[...new Set([...latest,i])]:latest.filter(j=>j!==i);
        if(next.length) (state.subticks[day]??={})[task.id]=next;
        else if(state.subticks[day]) delete state.subticks[day][task.id];
        save();
        const list=$(row.id)?.querySelector('.questExtra details');
        if(list){
          list.open=true;
          list.querySelectorAll('input')[i].focus({preventScroll:true});
        }
        if(!pendingSteps(task)) toast('Alt görevler bitti. Ana görevi işaretleyebilirsin.');
      };
      label.append(input,node('span','',name));
      details.append(label);
    });
    body.append(details);
  }
  if(body.childElementCount){row.classList.add('withExtra');row.append(body);}
}
function taskNameOf(id){
  return (state.tasks.find(t=>t.id===id)||state.archive[id]||sideQuest(id))?.name||'Eski görev';
}
// A saved plan wins over subsequent changes to a task's schedule. Before
// snapshots were introduced we can only approximate schedules from live tasks.
function plannedIds(k){
  if(k===day) return todayTasks().map(t=>t.id);
  if(state.plans[k]) return state.plans[k];
  const ids=new Set(Object.keys(state.days[k]||{}).filter(id=>!id.startsWith(SIDE_PREFIX)));
  if(state.kept[k]!=='free'){
    for(const task of state.tasks){
      if(task.created>k || state.skipped[k]?.[task.id]) continue;
      if(task.once?task.once<=k:runsOn(task,k)) ids.add(task.id);
    }
  }
  return [...ids];
}
function showStats(){
  const week=monday(day),month=day.slice(0,8)+'01';
  const missed=new Map(),periods=[[week,0,0],[month,0,0]];
  let estimate=false,best=0,date='';
  for(const [k,a] of Object.entries(state.days)){
    const n=Object.keys(a).length;
    if(n>best || (n===best&&k>date)){best=n;date=k;}
  }
  for(let i=0;i<31;i++){
    const k=shifted(day,-i),ids=plannedIds(k);
    if(i&&ids.length&&!state.plans[k]) estimate=true;
    for(const id of ids){
      const done=satisfiedOn(k,id);
      if(i>0&&!done&&state.tasks.some(t=>t.id===id&&!t.once)) missed.set(id,(missed.get(id)||0)+1);
      for(const p of periods) if(k>=p[0]){p[1]+=Number(done);p[2]++;}
    }
  }
  const neglected=[...missed.keys()].sort((a,b)=>missed.get(b)-missed.get(a))[0];
  const sum=totals();
  const gold=state.purchases.reduce((n,p)=>n+p.gold,sum.gold);
  const data=[
    ...periods.map(([,done,n],i)=>[i?'Bu ay':'Bu hafta',n?'%'+Math.round(done*100/n):'—',done+' / '+n+' görev']),
    ['En iyi gün',best?shortDate(date):'—',best+' görev'],
    ['En çok aksayan',neglected?taskNameOf(neglected):'—',neglected?'30 günde '+missed.get(neglected)+' kez':'Son 30 gün'],
    ['Toplam altın',gold,'Harcamalar dahil'],
    ['Toplam XP',sum.totalXP,'Tüm zamanlar']
  ];
  $('periodStats').replaceChildren(...data.map(([title,value,detail])=>{
    const box=node('div','statCard');
    box.append(node('small','',title),node('strong','',value),node('span','',detail));
    return box;
  }));
  if(estimate) $('periodStats').append(node('p','','Planı kaydedilmemiş günlerin oranları mevcut görev programından tahmin edilir.'));
}
function radarChart(){
  const canvas=$('radar');
  if(!canvas) return;
  const ctx=canvas.getContext('2d'),xp=skillTotals();
  const keys=Object.keys(skills), max=Math.max(...Object.values(xp),1);
  const point=(i,r)=>[360+r*Math.sin(i*Math.PI/3),255-r*Math.cos(i*Math.PI/3)];
  ctx.clearRect(0,0,720,510);
  function shape(radius,stroke,fill){
    ctx.beginPath();
    keys.forEach((k,i)=>ctx.lineTo(...point(i,radius(k))));
    ctx.closePath();ctx.lineWidth=3;ctx.strokeStyle=stroke;ctx.stroke();
    if(fill){ctx.fillStyle=fill;ctx.fill();}
  }
  for(let i=1;i<=4;i++)shape(()=>i*42,'#d9cebb');
  const radius=k=>168*xp[k]/max;
  shape(radius,'#b7820f','#ffd06460');
  keys.forEach((k,i)=>{
    const [x,y]=point(i,220);
    ctx.fillStyle=skills[k][2];
    ctx.beginPath();ctx.arc(...point(i,radius(k)),6,0,Math.PI*2);ctx.fill();
    ctx.textAlign='center';ctx.font='bold 28px system-ui';
    ctx.fillText(skills[k][0],x,y-2);ctx.font='24px system-ui';
    ctx.fillText(xp[k]+' XP',x,y+27);
  });
  canvas.setAttribute('aria-label',keys.map(k=>skills[k][0]+' '+xp[k]+' XP').join(', '));
}
function selectHistoryDay(k){
  if(!k||k>day||k.length!==10) return;
  selectedDay=k;
  renderHistory(totals().totalXP);
}
function renderInsights(){
  showStats();
  renderCompare();
  radarChart();
  const input=$('pastDate');
  input.max=day;input.value=selectedDay;
  input.onchange=()=>selectHistoryDay(input.value);
  const grid=$('yearGrid'),scroll=$('yearScroll');
  const start=shifted(monday(day),-52*7), cells=[];
  for(let i=0;i<371;i++){
    const k=shifted(start,i),n=Object.keys(state.days[k]||{}).length;
    const cell=node('button','density'+Math.min(n,4));
    cell.type='button';cell.disabled=k>day;
    cell.setAttribute('aria-pressed',k===selectedDay);
    cell.title=shortDate(k)+' '+k.slice(0,4)+' · '+n+' görev';
    cell.setAttribute('aria-label',cell.title);
    cell.onclick=()=>selectHistoryDay(k);
    cells.push(cell);
  }
  grid.replaceChildren(...cells);
  const current=grid.querySelector('[aria-pressed=true]');
  if(current){
    const x=current.offsetLeft;
    if(x<scroll.scrollLeft||x+16>scroll.scrollLeft+scroll.clientWidth) scroll.scrollLeft=x-scroll.clientWidth/2;
  }
}
window.addEventListener('hashchange',()=>{
  if(location.hash==='#gecmis') renderHistory(totals().totalXP);
});
