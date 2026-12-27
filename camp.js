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
      if (Array.isArray(data?.entries)) {
        if (!Study.minutes(data.minutes)) data.minutes=15;
        return data;
      }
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
  const {elapsed,minute}=Study;
  const originalTitle=document.title;
  let epoch=data.active?.quoteEpoch;
  let quoteTimer, pinned=false;
  function showQuote() {
    clearTimeout(quoteTimer);
    if ($('camp').hidden || document.hidden || pinned) return;
    epoch ??= Date.now();
    const {text,source,delay}=Study.quote(epoch);
    const quotation='“'+text+'”';
    const line=$('studyQuote');
    if (line.textContent!==quotation) {
      if (line.textContent && !reduce.matches) line.animate?.([{opacity:.45},{opacity:1}],{duration:500});
      line.textContent=quotation;
      line.title=source.replace(/^B /,'Napoleon in His Own Words · ').replace(/^M /,'Maxims of War · ');
    }
    quoteTimer=setTimeout(showQuote,delay);
  }
  $('pinQuote').onclick=()=>{
    pinned=!pinned;
    $('pinQuote').setAttribute('aria-pressed',String(pinned));
    $('pinQuote').title=pinned?'Söz akışını sürdür':'Sözü sabitle';
    $('pinQuote').setAttribute('aria-label',$('pinQuote').title);
    showQuote();
  };
  function quiet(value) {
    document.body.classList.toggle('reading',value);
    $('campQuiet').setAttribute('aria-pressed',String(value));
    $('campQuiet').querySelector('span').textContent=value?'Normal görünüme dön':'Sade görünüm';
  }
  $('campQuiet').onclick=()=>{
    quiet(!document.body.classList.contains('reading'));
    window.scrollTo(0,0);
  };
  window.addEventListener('keydown',e=>{
    if (e.key==='Escape' && document.body.classList.contains('reading')) quiet(false);
  });
  function clock(ms,completed=false) {
    const seconds=completed?Math.floor(ms/1000):Math.ceil(ms/1000);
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
      commit();
      ring(s.rest);
      return;
    }
    const time=clock(s?.finished && !s.rest ? spent : limit-spent, s?.finished);
    if ($('campTime').textContent!==time) $('campTime').textContent=time;
    const title=s ? (s.finished?(s.rest?'Mola bitti':'Seans bitti'):time+(s.rest?' · Mola':' · Odak'))+' · LifeQuest' : originalTitle;
    if (document.title!==title) document.title=title;
    $('campNav').classList.toggle('ongoing',!!s);
    $('campProgress').value=spent/limit;
    $('campLinkTime').textContent=!s ? (total(day) ? duration(total(day))+' bugün' : '5 dakika yeter') :
      s.finished ? (s.rest?'Mola bitti':'Kaydet') : s.since==null ? 'Duraklatıldı' : (s.rest?'Mola ':'')+time;
    $('campLink').classList.toggle('running',!!s);
    const phase=!s ? 'Odak süresi' : s.rest ? (s.finished?'Mola bitti':'Mola') :
      s.finished ? 'Odaklandığın süre' : s.since==null ? 'Duraklatıldı' : 'Odaklanıyorsun';
    if ($('campPhase').textContent!==phase) $('campPhase').textContent=phase;
  }
  // Keep the screen on while a session runs, so the phone can lie on the desk.
  let lock=null, acquiring=false;
  async function keepAwake() {
    const running=data.active?.since!=null && !data.active.rest;
    if (!running) {lock?.release().catch(()=>{});lock=null;return;}
    if (lock || acquiring || document.hidden || !navigator.wakeLock) return;
    acquiring=true;
    try {
      const current=await navigator.wakeLock.request('screen');
      if (data.active?.since==null || data.active.rest) return current.release().catch(()=>{});
      lock=current;
      current.addEventListener('release',()=>{if(lock===current) lock=null;});
    } catch { /* The timer also works without a wake lock. */ }
    finally {acquiring=false;}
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
    const tasks=picksFirst(todayTasks().filter(t=>!isTaskSatisfied(t)));
    // Suggest a task suited to a work session, while keeping free focus available.
    const suggested=tasks.find(t=>todayPicks().some(p=>p.id===t.id)) || tasks.find(t=>t.required) ||
      tasks.find(t=>t.id==='book') || tasks.find(isStudy20Task) ||
      tasks.find(t=>t.skill==='mind' || t.skill==='focus' && t.icon==='bolt');
    select.replaceChildren(new Option('Serbest odak',''),...tasks.map(t=>new Option(t.name,t.id)));
    if (select.dataset.date===day && (!previous || tasks.some(t=>t.id===previous))) select.value=previous;
    else {
      select.value=suggested?.id || '';
      if (isStudy20Task(suggested)) data.minutes=20;
      if (isStudy60Task(suggested)) data.minutes=60;
    }
    select.dataset.date=day;
    showFree();
    const custom=![5,15,25,45].includes(data.minutes);
    for (const btn of $('campLengths').children)
      btn.setAttribute('aria-pressed',btn.dataset.min?Number(btn.dataset.min)===data.minutes:custom);
    $('customLength').textContent=custom?data.minutes+' dk':'Özel';
    $('campOptions').querySelector('span').textContent=guides[selectedGuide]?.name || ($('campIf').value.trim()?'Plan hazır':'Seans planı');
    for (const btn of $('campGuides').children) btn.setAttribute('aria-pressed',btn.dataset.guide===selectedGuide);
    $('campPrompt').textContent=guides[selectedGuide]?.questions[0] || '';
    $('campPrompt').hidden=!selectedGuide;
  }
  let manualSelection=false;
  function showFree() {
    $('freeTask').hidden=!!$('campTask').value || !!selectedGuide;
  }
  function selectTask(task) {
    manualSelection=true;
    showFree();
    if (isStudy20Task(task)) chooseTime(20);
    if (isStudy60Task(task)) chooseTime(60);
  }
  $('campTask').onchange=()=>selectTask(todayTasks().find(t=>t.id===$('campTask').value));
  function options(open) {
    $('campExtras').hidden=!open;
    $('campOptions').setAttribute('aria-expanded',String(open));
  }
  $('campOptions').onclick=()=>{
    options($('campExtras').hidden);
    if (!$('campExtras').hidden) $('campExtras').scrollIntoView({block:'nearest'});
    else setup();
  };
  for (const [id,guide] of Object.entries(guides)) {
    const button=node('button'), icon=node('canvas');
    button.dataset.guide=id;
    QuestArt.icon(icon,guide.icon);
    icon.setAttribute('aria-hidden','true');
    button.append(icon,guide.name);
    button.onclick=()=>{
      selectedGuide=selectedGuide===id?'':id;
      if (selectedGuide && !manualSelection) $('campTask').value='';
      setup();
    };
    $('campGuides').append(button);
  }
  function chooseTime(minutes) {
    if (data.active || !Study.minutes(minutes)) return;
    data.minutes=minutes;
    persist();
    setup();
    updateClock();
  }
  for (const btn of $('campLengths').querySelectorAll('[data-min]')) btn.onclick=()=>chooseTime(Number(btn.dataset.min));
  $('customLength').onclick=()=>{
    $('lengthInput').value=data.minutes;
    $('lengthDialog').showModal();
    $('lengthInput').select();
  };
  $('lengthForm').onsubmit=e=>{
    e.preventDefault();
    chooseTime($('lengthInput').valueAsNumber);
    $('lengthDialog').close();
  };
  $('campStart').onclick=()=>{
    if (data.active) return;
    refreshDay();
    const task=todayTasks().find(t=>t.id===$('campTask').value);
    data.active={...session(data.minutes*minute),quoteEpoch:epoch,task:task?.id,guide:selectedGuide,reading:task?.icon==='book',
      name:task?.name || guides[selectedGuide]?.name || $('freeTask').value.trim() || 'Serbest odak',
      plan:$('campIf').value.trim(),answers:['','',''],step:0,next:''};
    $('campIf').value='';
    $('freeTask').value='';
    options(false);
    selectedGuide='';
    // Sound is only allowed after a tap, so prepare it now.
    if (prefs.focusSound!==false && window.AudioContext) try {audioCtx ||= new AudioContext();audioCtx.resume().catch(()=>{});} catch {}
    commit();
    window.scrollTo(0,0);
  };
  // Task rows and the story start here, with the task already chosen.
  window.openCamp=taskId=>{
    const task=!data.active && todayTasks().find(t=>t.id===taskId);
    if (task) {
      $('campTask').replaceChildren(new Option(task.name,task.id));
      $('campTask').dataset.date=day;
      selectTask(task);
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
    $('workingOn').textContent=s.name;
    const notes=$('campNotes');
    if (notes.dataset.for!==s.id) {
      notes.dataset.for=s.id;
      notes.open=!!s.guide || s.answers.some(a=>a.trim());
    }
    $('reviewChoice').hidden=!s.finished || !s.answers.some(a=>a.trim());
    $('reviewLater').checked=!!s.review;
    if (s.finished) {
      const seconds=Math.floor(s.spent/1000);
      $('campResult').textContent=s.name+' · '+(seconds>=FOCUS_MIN*60?'Seansın kayda hazır.':'5 dakikadan kısa seanslar ödülsüz kaydedilir.');
    }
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
    if ($('campNextAction').value!==s.next) $('campNextAction').value=s.next;
    $('campSave').textContent='Seansı kaydet · '+clock(s.spent,true);
    showQuestion(s);
  }
  function showQuestion(s) {
    const guide=guides[s.guide];
    $('campGuideTitle').textContent=guide?.name || (s.reading?'Aklında ne kaldı?':'Odak notları');
    $('campStep').textContent=guide ? (s.step+1)+' / '+guide.questions.length : '';
    $('campQuestion').textContent=guide?.questions[s.step] || (s.reading
      ? 'Kitabını veya notlarını kapat. Aklında kalan ana fikri bir cümleyle yaz.'
      : 'Neyi denedin, ne ilerledi?');
    if ($('campAnswer').value!==s.answers[s.step]) $('campAnswer').value=s.answers[s.step];
    $('campSteps').hidden=!guide;
    $('campBack').disabled=!s.step;
    $('campNext').hidden=s.step===2 && s.finished;
    $('campNext').textContent=s.step===2?'Seansı bitir':'Sonraki soru';
  }
  $('reviewLater').onchange=e=>{
    if (!data.active?.finished) return;
    data.active.review=e.target.checked;
    persist();
  };
  $('campAnswer').oninput=e=>{
    const s=data.active;
    s.answers[s.step]=e.target.value;
    $('reviewChoice').hidden=!s.finished || !s.answers.some(a=>a.trim());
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
    const seconds=Math.floor(s.spent/1000);
    data.entries.unshift({id:s.id,date:s.date,seconds,name:s.name,guide:s.guide,plan:s.plan,answers:s.answers,next:s.next});
    if (s.review && s.answers.some(a=>a.trim())) {
      data.entries[0].review={due:shifted(day,1),stage:0};
    }
    rangeEnd=day;
    selectedDate=s.date;
    data.active=rest?{...session(3*minute),quoteEpoch:epoch,rest:true}:null;
    commit();
    creditFocus(s,seconds);
    if (!rest) $('campHistory').open=true;
    window.scrollTo(0,0);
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

  // Review is opt-in and device-only. A rating changes the next date, never XP.
  function renderRecall() {
    const due=data.entries.filter(e=>e.review?.due<=day).sort((a,b)=>a.review.due.localeCompare(b.review.due));
    const current=due[0];
    $('recallPanel').hidden=!!data.active || !current;
    if (!current) return;
    $('recallDue').textContent=due.length+' not';
    $('recallName').textContent=shortDate(current.date)+' · '+current.name;
    $('recallCheck').hidden=true;
    $('recallShow').hidden=false;
    $('recallNote').textContent='';
    $('recallShow').onclick=()=>{
      $('recallNote').textContent=current.answers.filter(a=>a.trim()).join('\n\n');
      $('recallShow').hidden=true;
      $('recallCheck').hidden=false;
      $('recallAgain').focus({preventScroll:true});
    };
    function rate(action) {
      if (!current.review || !data.entries.includes(current) || current.review.due>day) return;
      const stage=action==='again'?0:current.review.stage+1;
      if (action==='stop' || stage>=3) delete current.review;
      else current.review={stage,due:shifted(day,[1,3,7][stage])};
      persist();
      renderRecall();
      toast(current.review?'Sonraki tekrar · '+shortDate(current.review.due):'Tekrar tamamlandı. Notun geçmişte duruyor.');
    }
    $('recallAgain').onclick=()=>rate('again');
    $('recallGood').onclick=()=>rate('good');
    $('stopRecall').onclick=()=>rate('stop');
  }
  $('notesExport').onclick=()=>{
    const notes=data.entries.map(e=>[
      e.date+' · '+e.name+' · '+duration(e.seconds),
      e.plan && 'Dikkatim dağılırsa… '+e.plan,
      ...e.answers.map((a,i)=>a.trim() && [guides[e.guide]?.questions[i],a].filter(Boolean).join('\n')),
      e.next && 'Sonraki adım · '+e.next
    ].filter(Boolean).join('\n')).join('\n\n');
    const link=node('a');
    link.download='odak-notlari-'+day+'.txt';
    link.href=URL.createObjectURL(new Blob([notes],{type:'text/plain;charset=utf-8'}));
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(()=>URL.revokeObjectURL(link.href),60000);
  };
  function renderHistoryPanel() {
    $('notesExport').hidden=!data.entries.length;
    renderRecall();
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
    const done=ids.filter(id=>satisfiedOn(selectedDate,id)).length;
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
      if (e.review) item.append(node('p','',e.review.due<=day?'Tekrar zamanı geldi':'Sonraki tekrar · '+shortDate(e.review.due)));
      const remove=node('button','', 'Kaydı sil');
      remove.onclick=()=>{
        const reward=state.focus[e.date]?.find(f=>f.id===e.id);
        const spent=reward && reward.g>totals().gold;
        const message=spent?'Altını harcadığın için süre ve ödül kalır. Yalnızca bu cihazdaki özel notlar ve tekrar planı silinir.':
          e.name+' seansının süresi, notları ve ödülü silinir.';
        ask(spent?'Özel notlar silinsin mi?':'Bu kayıt silinsin mi?',message,'Sil',()=>{
          if (!data.entries.includes(e)) return;
          if (spent) {
            Object.assign(e,{name:'Odak seansı',answers:[],plan:'',next:''});
            delete e.review;
          } else {
            if (!dropFocus(e.id)) return toast('Bakiye değişti. Tekrar dene.');
            data.entries=data.entries.filter(entry=>entry.id!==e.id);
          }
          commit();
        });
      };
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
    $('goalArc').setAttribute('stroke-dasharray',Math.min(100,today*100/(data.goal*60))+' 100');
    if ($('camp').hidden || !s || s.rest || s.finished) quiet(false);
    showQuote();
    if ($('camp').hidden) return updateClock();
    $('campSetup').hidden=!!s;
    $('camp').dataset.mode=!s?'ready':s.rest?'rest':s.finished?'review':'work';
    $('campReview').hidden=!s?.finished || !!s.rest;
    $('studyFact').hidden=!!s;
    if (!s) {
      const completed=data.entries.filter(e=>e.seconds>=FOCUS_MIN*60).length;
      $('studyHabit').textContent=Study.facts[completed%Study.facts.length];
    }
    $('campHistory').hidden=!!s;
    $('campTale').hidden=!!s;
    $('campWork').hidden=!s || s.rest;
    $('campRest').hidden=!s?.rest;
    $('campControls').hidden=true;

    if (!s) setup();
    else if (s.rest) {
      $('restTip').textContent=s.finished?'Hazır olduğunda yeni bir seans seçebilirsin.':'Gözlerini ekrandan ayır. Omuzlarını gevşet veya kısa bir yürüyüş yap.';
      $('restEnd').textContent=s.finished?'Yeni seans':'Molayı bitir';
    } else renderWork(s);
    renderHistoryPanel();
    updateClock();
  }
  window.addEventListener('storage',e=>{
    if (e.key===key || e.key===null) {data=loadCamp();epoch=data.active?.quoteEpoch || epoch;keepAwake();renderCamp();}
  });
  window.addEventListener('questrender',renderCamp);
  window.addEventListener('hashchange',renderCamp);
  document.addEventListener('visibilitychange',()=>{
    showQuote();
    if (!document.hidden) {updateClock();keepAwake();}
  });
  window.addEventListener('pageshow',e=>{
    if (!e.persisted) return;
    data=loadCamp();
    epoch=data.active?.quoteEpoch || epoch;
    renderCamp();
    keepAwake();
  });
  setInterval(()=>{if (data.active?.since!=null) updateClock();},500);
  renderCamp();
  keepAwake();
})();
