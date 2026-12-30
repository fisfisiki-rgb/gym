'use strict';

// The quick links always open the regular task row. They don't award anything.
(() => {
  function taskLink(button, task, caption) {
    button.hidden=!task;
    if (!task) return;
    const icon=node('canvas'), label=node('span'), arrow=node('i','','→');
    icon.setAttribute('aria-hidden','true');
    QuestArt.icon(icon,task.icon);
    label.append(node('small','',caption),node('b','',task.name));
    button.replaceChildren(icon,label,arrow);
    button.onclick=()=>showSingle(task.id);
  }
  function paths() {
    const tasks=singleQueue(todayTasks());
    const hp=Number($('hp').value);
    const target=hp>0 && (tasks.find(t=>isBossWeakness(t.skill)) || tasks[0]);
    if (target) {
      const damage=damageFor(target);
      taskLink($('battleTarget'),target,'Görevi tamamla · '+damage+' hasar'+(isBossWeakness(target.skill)?' · Zayıf nokta':''));
    } else $('battleTarget').hidden=true;

    const xp=skillTotals();
    const left=t=>skillStep-xp[t.skill]%skillStep;
    const closest=tasks.sort((a,b)=>left(a)-left(b))[0];
    taskLink($('skillPath'),closest,closest && (skills[closest.skill][0]+' · Sonraki seviyeye '+left(closest)+' XP'));
  }

  function renderSavings() {
    const gold=totals().gold;
    const options=[];
    for (const [key,item] of Object.entries(equipment)) {
      if (!state.inventory.includes(key)) options.push(['gear:'+key,item.name,item.price]);
    }
    if (state.freezes<MAX_FREEZES) options.push(['freeze','Seri Koruma',FREEZE_COST]);
    for (const item of [...collection.armor,...collection.scene]) {
      if (item.price && !state.owned.includes(item.id)) options.push(['look:'+item.id,item.name,item.price]);
    }
    for (const item of state.rewards) options.push(['reward:'+item.id,item.name,item.gold]);
    const select=$('saveFor');
    select.parentElement.hidden=!options.length;
    const goal=options.find(o=>o[0]===state.savingFor) || options[0];
    if (goal) {
      select.replaceChildren(...options.map(([id,name,price])=>new Option(name+' · '+price+' altın',id)));
      select.value=goal[0];
      $('savingProgress').max=goal[2];
      $('savingProgress').value=Math.min(goal[2],gold);
      $('savingsLeft').textContent=gold>=goal[2]?'Bakiye yeterli':(goal[2]-gold)+' altın kaldı';
    }
    for (const btn of document.querySelectorAll('[data-jump]')) btn.hidden=$(btn.dataset.jump).hidden;
  }
  $('saveFor').onchange=()=>{
    state.savingFor=$('saveFor').value;
    save();
  };
  for (const btn of document.querySelectorAll('[data-jump]')) {
    btn.onclick=()=>$(btn.dataset.jump).scrollIntoView({block:'center'});
  }
  $('saveShortcut').onclick=()=>$('exportJson').click();

  let mode='tasks';
  const buttons=document.querySelectorAll('.plotMode');
  function week() {
    if ($('historyPage').hidden) return;
    const dates=Array.from({length:7},(_,i)=>shifted(day,i-6));
    const stats=dates.map(key=>{
      const ids=plannedIds(key);
      const n=ids.filter(id=>satisfiedOn(key,id)).length;
      return {key,n,total:ids.length,minutes:focusMinutes(key),estimate:!state.plans[key] && ids.length>0};
    });
    const minutes=stats.reduce((n,s)=>n+s.minutes,0);
    const count=stats.reduce((n,s)=>n+s.n,0);
    $('weekSummary').textContent='Son 7 günde '+count+' ana görev · '+minutes+' dk odak';
    let focusGoal=25;
    try {
      const c=JSON.parse(localStorage.getItem('lifequest.camp.v1'));
      if (Number.isFinite(c?.goal) && c.goal>=1) focusGoal=c.goal;
    } catch {}
    const max=Math.max(focusGoal,...stats.map(s=>s.minutes));
    const selected=stats.find(s=>s.key===selectedDay)||stats[stats.length-1];
    const note=s=>shortDate(s.key)+' · '+(s.estimate?'~':'')+s.n+'/'+s.total+' görev · '+s.minutes+' dk';
    $('weekPlot').replaceChildren(...stats.map(s=>{
      const b=node('button'), track=node('span'), fill=node('i');
      const focus=mode==='focus';
      const ratio=focus ? s.minutes/max : s.total ? s.n/s.total : 0;
      fill.style.height=(100*ratio)+'%';
      track.append(fill);
      b.classList.toggle('goalMet',focus ? s.minutes>=focusGoal : s.total>0 && s.n===s.total);
      b.append(node('b','',focus?s.minutes+' dk':s.total?'%'+Math.round(ratio*100):'—'),track,
        node('small','',s.key===day?'Bugün':weekdays[weekday(s.key)]));
      b.setAttribute('aria-pressed',s===selected);
      b.setAttribute('aria-label',note(s));
      b.onclick=()=>{
        selectHistoryDay(s.key);
        $('weekPlot').querySelector('[aria-pressed=true]').focus({preventScroll:true});
      };
      return b;
    }));
    $('weekReadout').textContent=note(selected)+' →';
    $('weekReadout').onclick=()=>{
      if (selectedDay!==selected.key) selectHistoryDay(selected.key);
      showDayDetail();
    };
  }
  for (const button of buttons) button.onclick=()=>{
    mode=button.dataset.mode;
    $('weekHint').hidden=mode!=='focus';
    for(const other of buttons) other.setAttribute('aria-pressed',other===button);
    week();
  };
  function renderPanels() {
    paths();
    renderSavings();
    $('saveSummary').textContent=state.tasks.length+' görev · '+Object.keys(state.days).filter(k=>Object.keys(state.days[k]).length).length+' aktif gün · '+Math.floor(Study.total(state.focus)/60)+' dk odak';
  }
  for (const [id,scene] of [['marketScene','paris'],['historyScene','sakura'],['cloudScene','snow']])
    QuestArt.landscape($(id),scene);
  window.addEventListener('questrender',renderPanels);
  window.addEventListener('historyrender',week);
  // Notification links can target a collapsed group, including on a cold start.
  function revealTask() {
    if (!location.hash.startsWith('#task-')) return;
    const id=location.hash.slice(1);
    if (!state.tasks.some(t=>'task-'+t.id===id)) return;
    if (!$(id)) {
      resetTaskView();
      render();
    }
    const row=$(id);
    if (!row) return;
    const drawer=row.closest('details');
    if (drawer) drawer.open=true;
    row.scrollIntoView({block:'center'});
  }
  window.addEventListener('hashchange',revealTask);
  revealTask();
  renderPanels();
  week();
})();
