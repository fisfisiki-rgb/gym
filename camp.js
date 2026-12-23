'use strict';

(() => {
  const guides = {
    plan: {name:'Günü planla', icon:'flag', questions:[
      'Bugün bir tek işi bitirebilsen hangisini seçerdin?',
      'Hangi olaydan hemen sonra, nerede başlayacaksın? İlk adımını da yaz.',
      'Önüne ne çıkabilir? “Eğer … olursa … yapacağım” diye bir plan kur.'
    ]},
    begin: {name:'Ertelemeyi aş', icon:'bolt', questions:[
      'Başlamanı zorlaştıran şey ne?',
      'İki dakikada yapabileceğin en küçük adım ne? Şimdi dene.',
      'Neyi başardın? Devam etmek için önünde ne kaldı?'
    ]},
    recall: {name:'Hafızanı sına', icon:'book', questions:[
      'Notlarını kapat. Öğrendiğin bir konudan aklında kalan üç şeyi yaz.',
      'Konuya yeni başlayan birine nasıl bir örnek verirdin?',
      'Şimdi notlarını aç. Eksik ya da yanlış hatırladığın bilgiyi düzelt.'
    ]},
    reflect: {name:'Günü değerlendir', icon:'moon', questions:[
      'Bugün hangi küçük adımın işe yaradı?',
      'Nerede takıldın? O sırada çevrende ne oluyordu?',
      'Yarın aynı durumla karşılaşırsan neyi farklı yapacaksın?'
    ]}
  };

  // Private drafts and timers stay on the device. Only normal quest actions
  // use the game save, so typing or ticking the clock never starts cloud sync.
  const key = 'lifequest.camp.v1';
  function loadCamp() {
    try {
      const data = JSON.parse(localStorage.getItem(key));
      if (Array.isArray(data?.entries)) return data;
    } catch {}
    return {goal:25, minutes:15, entries:[], active:null};
  }
  let data = loadCamp(), selectedGuide = '', selectedDate = day, rangeEnd = day;
  function persist() {
    try {
      localStorage.setItem(key,JSON.stringify(data));
    } catch {
      toast('Odak kaydı saklanamadı. Tarayıcı depolamasını kontrol et.');
    }
  }
  // Use wall time rather than counting ticks. Sleeping tabs do not lose time.
  function elapsed(s,now=Date.now()) {
    return Math.min(s.limit,s.spent+(s.since==null ? 0 : Math.max(0,now-s.since)));
  }
  function clock(ms) {
    const seconds=Math.ceil(ms/1000);
    return [Math.floor(seconds/60),seconds%60].map(n=>String(n).padStart(2,'0')).join(':');
  }
  const duration = seconds => seconds && seconds<60 ? seconds+' sn' : Math.floor(seconds/60)+' dk';
  const total = date => data.entries.reduce((sum,e)=>sum+(e.date===date?e.seconds:0),0);
  function session(limit) {
    return {since:Date.now(),spent:0,limit,date:day,id:makeId()};
  }
  function updateClock() {
    const s=data.active;
    const limit=s?.limit || data.minutes*60000;
    const spent=s ? elapsed(s) : 0;
    if (s?.since!=null && spent>=limit) {
      s.spent=limit;
      s.since=null;
      s.finished=true;
      persist();
      renderCamp();
      ring(s.rest);
      return;
    }
    const time=clock(s?.finished && !s.rest ? spent : limit-spent);
    $('campTime').textContent=time;
    $('campProgress').value=spent/limit;
    $('campLinkTime').textContent=!s ? (total(day) ? duration(total(day))+' bugün' : '5 dakika yeter') :
      s.finished ? (s.rest?'Mola bitti':'Kaydet') : s.since==null ? 'Duraklatıldı' : (s.rest?'Mola ':'')+time;
    $('campLink').classList.toggle('running',!!s);
    const phase=!s ? 'Odak süresi' : s.rest ? (s.finished?'Mola bitti':'Mola') :
      s.finished ? 'Odaklandığın süre' : s.since==null ? 'Duraklatıldı' : 'Odaklanıyorsun';
    if ($('campPhase').textContent!==phase) $('campPhase').textContent=phase;
  }
  // Keep the screen on while a session runs, so the phone can lie on the desk.
  let lock=null;
  async function keepAwake() {
    const running=data.active?.since!=null && !data.active.rest;
    if (!running) {lock?.release().catch(()=>{});lock=null;return;}
    if (lock || document.hidden) return;
    try {
      lock=await navigator.wakeLock.request('screen');
      lock.addEventListener('release',()=>{lock=null;});
    } catch {lock=null;}
  }
  function ring(rest) {
    if (prefs.focusSound!==false && audioCtx) [659,784,1047].forEach((hz,i)=>{
      const t=audioCtx.currentTime+i*.28, osc=audioCtx.createOscillator(), gain=audioCtx.createGain();
      osc.type='triangle';osc.frequency.value=hz;
      gain.gain.setValueAtTime(.16,t);
      gain.gain.exponentialRampToValueAtTime(.0001,t+.7);
      osc.connect(gain).connect(audioCtx.destination);osc.start(t);osc.stop(t+.75);
    });
    if (prefs.buzz && navigator.vibrate && !document.hidden) navigator.vibrate([60,80,60]);
    if (document.hidden && 'Notification' in window && Notification.permission==='granted')
      navigator.serviceWorker?.getRegistration('./quest.html').then(r=>r?.showNotification(rest?'Mola bitti':'Odak süresi doldu',
        {body:rest?'Yeni bir seansa hazırsın.':'Seansını kaydet, ödülünü al.',icon:'./quest192.png',tag:'lifequest-focus'})).catch(()=>{});
  }
  $('campSound').checked=prefs.focusSound!==false;
  $('campSound').onchange=()=>{prefs.focusSound=$('campSound').checked;storePrefs();};
  function setup() {
    const carry=data.entries[0]?.next;
    $('campCarry').hidden=!carry;
    $('campCarry').querySelector('p').textContent=carry || '';
    const select=$('campTask'), previous=select.value;
    const tasks=todayTasks().filter(t=>!state.days[day]?.[t.id]);
    // Suggest a task suited to a work session, while keeping free focus available.
    const suggested=tasks.find(t=>t.required) || tasks.find(t=>t.skill==='focus' && t.effort!=='easy') ||
      tasks.find(t=>t.skill==='mind');
    select.replaceChildren(new Option('Serbest odak',''),...tasks.map(t=>new Option(t.name,t.id)));
    if (select.dataset.date===day && (!previous || tasks.some(t=>t.id===previous))) select.value=previous;
    else select.value=suggested?.id || '';
    select.dataset.date=day;
    for (const btn of $('campLengths').children) btn.setAttribute('aria-pressed',Number(btn.dataset.min)===data.minutes);
    for (const btn of $('campGuides').children) btn.setAttribute('aria-pressed',btn.dataset.guide===selectedGuide);
    $('campPrompt').textContent=guides[selectedGuide]?.questions[0] || '';
    $('campPrompt').hidden=!selectedGuide;
  }
  let manualSelection=false;
  $('campTask').onchange=()=>{manualSelection=true;};
  for (const [id,guide] of Object.entries(guides)) {
    const button=node('button'), icon=node('canvas');
    button.dataset.guide=id;
    pixelArt.icon(icon,guide.icon);
    icon.setAttribute('aria-hidden','true');
    button.append(icon,guide.name);
    button.onclick=()=>{
      selectedGuide=selectedGuide===id?'':id;
      if (selectedGuide && !manualSelection) $('campTask').value='';
      setup();
    };
    $('campGuides').append(button);
  }
  for (const btn of $('campLengths').children) btn.onclick=()=>{
    data.minutes=Number(btn.dataset.min);
    setup();
    updateClock();
  };
  $('campStart').onclick=()=>{
    if (data.active) return;
    refreshDay();
    const task=todayTasks().find(t=>t.id===$('campTask').value);
    data.active={...session(data.minutes*60000),task:task?.id,guide:selectedGuide,
      name:task?.name || guides[selectedGuide]?.name || 'Serbest odak',
      plan:$('campIf').value.trim(),answers:['','',''],step:0,next:''};
    $('campIf').value='';
    $('campPlan').open=false;
    selectedGuide='';
    // Sound is only allowed after a tap, so prepare it now.
    if (prefs.focusSound!==false && window.AudioContext) try {audioCtx ||= new AudioContext();audioCtx.resume().catch(()=>{});} catch {}
    commit();
    $('camp').scrollIntoView();
  };
  // Task rows and the story start here, with the task already chosen.
  window.openCamp=taskId=>{
    const task=!data.active && todayTasks().find(t=>t.id===taskId);
    if (task) {
      $('campTask').replaceChildren(new Option(task.name,task.id));
      $('campTask').dataset.date=day;
      manualSelection=true;
    }
    location.hash='#odak';
    scrollTo(0,0);
  };
  function commit() {
    persist();
    keepAwake();
    renderCamp();
  }
  $('campPause').onclick=()=>{
    const s=data.active;
    if (!s || s.finished || s.rest) return;
    if (s.since==null) s.since=Date.now();
    else {
      s.spent=elapsed(s);
      s.since=null;
      s.finished=s.spent>=s.limit;
    }
    commit();
  };
  function finish() {
    const s=data.active;
    if (!s || s.rest) return;
    s.spent=elapsed(s);
    s.since=null;
    s.finished=true;
    commit();
    $('campReview').scrollIntoView({block:'nearest'});
  }
  $('campFinish').onclick=finish;
  function renderWork(s) {
    $('campControls').hidden=s.finished;
    $('campPause').textContent=s.since==null?'Devam et':'Duraklat';
    const task=s.date===day && todayTasks().find(t=>t.id===s.task);
    const linked=$('campLinked');
    linked.hidden=!s.task;
    if (task) {
      const row=taskRow(task,state.days[day]?.[task.id],{prefix:'camp-task-'});
      row.querySelector('.edit').remove();
      linked.replaceChildren(row);
    } else if (s.task) linked.textContent=s.name+' · Bu görev artık bugünkü listede yok.';
    $('campIntention').hidden=!s.plan;
    $('campIntention').textContent='Dikkatim dağılırsa… '+s.plan;
    $('campReview').hidden=!s.finished;
    $('campNextAction').value=s.next;
    $('campSave').textContent='Seansı kaydet · '+clock(s.spent);
    showQuestion(s);
  }
  function showQuestion(s) {
    const guide=guides[s.guide];
    $('campGuideTitle').textContent=guide?.name || 'Odak notları';
    $('campStep').textContent=guide ? (s.step+1)+' / '+guide.questions.length : '';
    $('campQuestion').textContent=guide?.questions[s.step] || 'Neyi denedin, ne ilerledi?';
    $('campAnswer').value=s.answers[s.step];
    $('campSteps').hidden=!guide;
    $('campBack').disabled=!s.step;
    $('campNext').hidden=s.step===2 && s.finished;
    $('campNext').textContent=s.step===2?'Seansı bitir':'Sonraki soru';
  }
  $('campAnswer').oninput=e=>{
    const s=data.active;
    s.answers[s.step]=e.target.value;
    persist();
  };
  $('campNextAction').oninput=e=>{
    data.active.next=e.target.value;
    persist();
  };
  function moveStep(delta) {
    const s=data.active;
    if (s.step+delta>=3) return finish();
    s.step+=delta;
    persist();
    showQuestion(s);
    $('campAnswer').focus();
  }
  $('campBack').onclick=()=>moveStep(-1);
  $('campNext').onclick=()=>moveStep(1);
  function record(rest) {
    const s=data.active;
    if (!s?.finished || s.rest) return;
    const seconds=Math.ceil(s.spent/1000);
    data.entries.unshift({id:s.id,date:s.date,seconds,name:s.name,guide:s.guide,plan:s.plan,answers:s.answers,next:s.next});
    rangeEnd=day;
    selectedDate=s.date;
    data.active=rest?{...session(180000),rest:true}:null;
    commit();
    creditFocus(s,seconds);
    if (rest) $('camp').scrollIntoView();
    else $('campTale').scrollIntoView({block:'center'});
  }
  $('campSave').onclick=()=>record(false);
  $('campBreak').onclick=()=>record(true);
  $('restEnd').onclick=()=>{data.active=null;commit();};
  $('campDiscard').onclick=()=>{
    const id=data.active.id;
    ask('Seans silinsin mi?','Süre ve odak notları silinir. İşaretlediğin görevler korunur.','Sil',()=>{
      if (data.active?.id===id) {data.active=null;commit();}
    });
  };
  $('campGoalEdit').onclick=()=>{
    $('campGoal').value=data.goal;
    $('campGoalDialog').showModal();
  };
  $('campGoalForm').onsubmit=e=>{
    e.preventDefault();
    data.goal=$('campGoal').valueAsNumber;
    $('campGoalDialog').close();
    commit();
  };

  function renderHistoryPanel() {
    const dates=Array.from({length:7},(_,i)=>shifted(rangeEnd,i-6));
    if (!dates.includes(selectedDate)) selectedDate=rangeEnd;
    $('campRange').textContent=rangeEnd===day?'Son 7 gün':shortDate(dates[0])+' – '+shortDate(rangeEnd);
    $('campEarlier').disabled=!data.entries.some(e=>e.date<dates[0]);
    $('campLater').disabled=rangeEnd===day;
    const values=dates.map(total), max=Math.max(...values,data.goal*60);
    $('campWeek').textContent=duration(values.reduce((a,b)=>a+b,0))+' odak';
    $('campChart').replaceChildren(...dates.map((date,i)=>{
      const btn=node('button'), bar=node('span'), value=values[i];
      bar.style.setProperty('--fill',100*value/max+'%');
      btn.classList.toggle('reached',value>=data.goal*60);
      btn.setAttribute('aria-pressed',date===selectedDate);
      btn.setAttribute('aria-label',shortDate(date)+' · '+duration(value));
      btn.append(node('b','',value>0 && value<60?'<1':Math.floor(value/60)),bar,
        node('small','',date===day?'Bugün':weekdays[weekday(date)]));
      btn.onclick=()=>{selectedDate=date;renderHistoryPanel();$('campChart').children[i].focus({preventScroll:true});};
      return btn;
    }));
    const entries=data.entries.filter(e=>e.date===selectedDate);
    const ids=plannedIds(selectedDate);
    const done=ids.filter(id=>state.days[selectedDate]?.[id]).length;
    $('campDay').textContent=shortDate(selectedDate)+' · '+entries.length+' seans · '+duration(total(selectedDate))+
      ' · '+done+'/'+ids.length+' ana görev';
    $('campEntries').replaceChildren(...entries.map(e=>{
      const item=node('details'), guide=guides[e.guide];
      item.append(node('summary','',e.name+' · '+clock(e.seconds*1000)));
      if (e.plan) item.append(node('p','','Dikkatim dağılırsa… '+e.plan));
      e.answers.forEach((answer,i)=>{
        if (answer.trim()) item.append(node('b','',guide?.questions[i] || 'Odak notları'),node('p','',answer));
      });
      if (e.next) item.append(node('b','','Sonraki adım'),node('p','',e.next));
      const remove=node('button','', 'Kaydı sil');
      remove.onclick=()=>ask('Bu kayıt silinsin mi?',e.name+' seansının süresi, notları ve ödülü silinir.','Sil',()=>{
        data.entries=data.entries.filter(entry=>entry.id!==e.id);
        commit();
        dropFocus(e.id);
      });
      item.append(remove);
      return item;
    }));
  }
  $('campEarlier').onclick=()=>{rangeEnd=shifted(rangeEnd,-7);renderHistoryPanel();};
  $('campLater').onclick=()=>{rangeEnd=shifted(rangeEnd,7);renderHistoryPanel();};
  let lastDay=day;
  function renderCamp() {
    if (day!==lastDay) {rangeEnd=day;selectedDate=day;lastDay=day;manualSelection=false;}
    const s=data.active, today=total(day);
    $('campTotal').textContent='Bugün '+Math.floor(today/60)+' / '+data.goal+' dk'+(today>=data.goal*60?' ✓':'');
    $('campGoalEdit').setAttribute('aria-label',$('campTotal').textContent+' · Odak hedefini değiştir');
    if ($('camp').hidden) return updateClock();
    $('campSetup').hidden=!!s;
    $('campExercises').hidden=!!s;
    $('campWork').hidden=!s || s.rest;
    $('campRest').hidden=!s?.rest;
    $('campControls').hidden=true;
    $('camp').classList.toggle('resting',!!s?.rest);
    if (!s) setup();
    else if (s.rest) {
      $('restTip').textContent=s.finished?'Hazır olduğunda yeni bir seans seçebilirsin.':'Gözlerini ekrandan ayır. Omuzlarını gevşet veya kısa bir yürüyüş yap.';
      $('restEnd').textContent=s.finished?'Kampa dön':'Molayı bitir';
    } else renderWork(s);
    renderHistoryPanel();
    updateClock();
    drawCamp();
  }
  window.addEventListener('storage',e=>{
    if (e.key===key || e.key===null) {data=loadCamp();renderCamp();}
  });
  window.addEventListener('questrender',renderCamp);
  window.addEventListener('hashchange',()=>{if (!$('camp').hidden) renderCamp();});
  document.addEventListener('visibilitychange',()=>{if (!document.hidden) {updateClock();keepAwake();}});
  setInterval(()=>{if (data.active?.since!=null) updateClock();},500);

  // Pixel campsite. Cache the terrain and repaint only the moving elements.
  const stage=$('campArt'), ctx=stage.getContext('2d');
  const landscape=node('canvas');
  landscape.width=stage.width;
  landscape.height=stage.height;
  const bg=landscape.getContext('2d');
  function paintSky() {
    const sky=bg.createLinearGradient(0,0,0,100);
    ['#10132f','#252454','#634783','#fa947b'].forEach((c,i)=>sky.addColorStop(i/3,c));
    bg.fillStyle=sky;
    bg.fillRect(0,0,240,122);
    let seed=87;
    const rnd=n=>Math.floor(n*(seed=seed*16807%2147483647)/2147483647);
    for(let i=0;i<110;i++){
      const x=rnd(240),y=rnd(65);
      if (x>66 && x<174 && y<50) continue;
      bg.fillStyle=i%3?'#dddfff9c':'#fff4c7';
      bg.fillRect(x,y,1,1);
      if(i%15===0){bg.fillRect(x-1,y,3,1);bg.fillRect(x,y-1,1,3);}
    }
    bg.fillStyle='#ffebba';
    for(let i=-8;i<=8;i++){
      const width=Math.round(Math.sqrt(66-i*i));
      bg.fillRect(198-width,23+i,2*width+1,1);
    }
    for(let layer=0;layer<3;layer++){
      bg.fillStyle=['#795183','#443369','#252550'][layer];
      for(let x=0;x<240;x++){
        const y=Math.round(50+layer*11+8*Math.sin(x/18+2*layer)+6*Math.sin(x/8+layer)+rnd(3));
        bg.fillRect(x,y,1,122-y);
      }
    }
    bg.fillStyle='#8b6899';bg.fillRect(25,77,190,20);
    for(let i=0;i<95;i++){
      bg.fillStyle=i%4?'#5b5083':'#f3a795';
      bg.fillRect(rnd(190)+25,77+rnd(18),rnd(10)+2,1);
    }
    function tree(x,base,h,color) {
      bg.fillStyle=color;
      bg.fillRect(x-1,base-h,2,h);
      for(let n=1;n<h-4;n++){
        const w=Math.floor((n+3)*.21*(n%8<2 ? .65 : 1));
        bg.fillRect(x-w,base-h+n,2*w+1,1);
      }
    }
    for (let x=0;x<240;x+=4) {
      if (x<79 || x>162) tree(x,90,8+rnd(27),'#252346');
    }
    bg.fillStyle='#171932';bg.fillRect(0,92,240,30);
    for(const [x,h] of [[8,88],[27,62],[41,51],[191,43],[213,65],[234,94]]) tree(x,98,h,'#14162d');
    for(let i=0;i<125;i++){
      bg.fillStyle=i%2?'#352846':'#292345';
      bg.fillRect(rnd(240),93+rnd(29),2+rnd(8),1);
    }
    // Canvas tent, with a lit opening facing the fire.
    for (let y=0;y<26;y++){
      const w=Math.floor(y*.69);
      bg.fillStyle='#633555';bg.fillRect(58-w,76+y,27+2*w,1);
      bg.fillStyle='#b44e50';bg.fillRect(58-w,76+y,26,1);
      bg.fillStyle='#f28550';bg.fillRect(82-w,76+y,2*w+1,1);
      bg.fillStyle='#ffcd78';bg.fillRect(82-w,76+y,2,1);
      if (y>6) {
        const d=Math.floor((y-6)*.42);
        bg.fillStyle='#522842';bg.fillRect(82-d,76+y,d*2+1,1);
      }
    }
    bg.fillStyle='#ffba65';bg.fillRect(57,75,27,2);
  }
  paintSky();
  let step=0;
  function drawCamp() {
    ctx.drawImage(landscape,0,0);
    const t=reduce.matches?0:step;
    const glow=ctx.createRadialGradient(132,99,0,132,99,32+t%3);
    glow.addColorStop(0,'#ff984b9c');glow.addColorStop(1,'#ff984b00');
    ctx.fillStyle=glow;ctx.fillRect(96,63,74,59);
    pixelArt.knight(ctx,96,75,heroTier,(typeof heroEquip==='function'?heroEquip(false):state.equip),Math.floor(t/2)%4);
    ctx.fillStyle='#914847';ctx.fillRect(122,102,20,3);
    ctx.fillStyle='#e58157';ctx.fillRect(126,100,17,2);
    for(let j=0;j<3;j++){
      const h=15-4*j+t%3;
      ctx.fillStyle=['#fd5634','#ffac44','#fff3a4'][j];
      for(let i=0;i<h;i++){
        const w=Math.ceil((1-i/h)*h*.45);
        const x=132+Math.round(i/5*Math.sin(t+i/4));
        ctx.fillRect(x-w,101-i,2*w,1);
      }
    }
    ctx.fillStyle='#ffde86';
    for(let i=0;i<6;i++) ctx.fillRect(132+Math.round(6*Math.sin(i+t/3)),90-(t*2+i*7)%23,1,1);
  }
  setInterval(()=>{
    if (document.hidden || $('camp').hidden || reduce.matches) return;
    step++;
    drawCamp();
  },240);
  renderCamp();
  keepAwake();
})();
