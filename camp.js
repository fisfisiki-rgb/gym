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

  // Notes, drafts and timers stay on the device, so typing or ticking the clock never starts
  // cloud sync. The length of every saved session goes into state.focus, shared by all devices.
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
  // Sessions saved here before the time was shared are written into the common ledger once.
  function adopt() {
    const known = new Map(Object.values(state.focus).flat().map(f=>[f.id,f])), gone = new Set(state.focusGone);
    let changed = false;
    for (const e of data.entries) {
      e.id ??= makeId();
      const here = known.get(e.id);
      if (gone.has(e.id) || here?.sec!=null || !Number.isInteger(e.seconds) || !/^\d{4}-\d\d-\d\d$/.test(e.date)) continue;
      const sec = Math.min(3600,Math.max(0,e.seconds));
      if (here) here.sec = Math.max(sec,here.m*60);
      else (state.focus[e.date] ??= []).push({id:e.id,m:wholeMinutes(sec),sec,s:'focus',g:0,x:0});
      changed = true;
    }
    if (!changed) return;
    persist();
    store('studied');
  }
  adopt();
  // A session deleted on another device takes its notes here with it.
  function forget() {
    const gone = new Set(state.focusGone), left = data.entries.filter(e=>!gone.has(e.id));
    if (left.length===data.entries.length) return;
    data.entries = left;
    persist();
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
    const {text,source,date,delay}=Study.quote(epoch);
    const quotation='“'+text+'”';
    const line=$('studyQuote');
    const srcEl=$('studySource');
    const fullCredit=date ? date+' · '+source : source;
    if (line.textContent!==quotation) {
      if (line.textContent && !reduce.matches) line.animate?.([{opacity:.45},{opacity:1}],{duration:500});
      line.textContent=quotation;
      line.title=fullCredit;
    }
    if (srcEl && srcEl.dataset.credit!==fullCredit) {
      srcEl.dataset.credit=fullCredit;
      srcEl.replaceChildren();
      if (date) {
        const d=document.createElement('span');
        d.className='quoteDate';
        d.textContent=date;
        srcEl.append(d,' · ',source);
      } else {
        srcEl.textContent=source;
      }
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
  const longer = seconds => seconds<3600 ? duration(seconds) :
    Math.floor(seconds/3600)+' sa'+(seconds%3600>=60 ? ' '+Math.floor(seconds%3600/60)+' dk' : '');
  const sessions = date => (state.focus[date] || []).filter(f=>!state.focusGone?.includes(f.id));
  const total = date => sessions(date).reduce((sum,f)=>sum+Study.seconds(f),0);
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
  // Optional Web Audio auditory masking (strictly off by default, zero audio files).
  let ambientNode=null, ambientGain=null;
  function stopAmbient() {
    try {
      if (ambientGain && audioCtx) ambientGain.gain.setTargetAtTime(0.0001, audioCtx.currentTime, 0.08);
      if (ambientNode) {
        const ref=ambientNode;
        setTimeout(()=>{ try { ref.stop(); ref.disconnect(); } catch {} }, 180);
      }
    } catch {}
    ambientNode=null;
    ambientGain=null;
  }
  function syncAmbient() {
    const mode=prefs.ambient || 'off';
    const running=data.active?.since!=null && !data.active.rest && !data.active.finished;
    if (!running || mode==='off' || !window.AudioContext) {
      stopAmbient();
      return;
    }
    if (ambientNode && ambientNode._mode===mode) return;
    stopAmbient();
    try {
      audioCtx ||= new AudioContext();
      audioCtx.resume().catch(()=>{});
      const rate=audioCtx.sampleRate, len=rate*4;
      const buf=audioCtx.createBuffer(1,len,rate), out=buf.getChannelData(0);
      if (mode==='brown') {
        let last=0;
        for (let i=0;i<len;i++) {
          const w=Math.random()*2-1;
          last=(last+0.02*w)/1.02;
          out[i]=last*3.1;
        }
      } else {
        let b0=0,b1=0,b2=0;
        for (let i=0;i<len;i++) {
          const w=Math.random()*2-1;
          b0=0.997*b0+w*0.029;
          b1=0.985*b1+w*0.032;
          b2=0.950*b2+w*0.048;
          out[i]=(b0+b1+b2+w*0.05)*1.6;
        }
      }
      const src=audioCtx.createBufferSource();
      src.buffer=buf;
      src.loop=true;
      src._mode=mode;
      const filter=audioCtx.createBiquadFilter();
      filter.type=mode==='brown'?'lowpass':'bandpass';
      filter.frequency.value=mode==='brown'?340:880;
      filter.Q.value=mode==='brown'?0.7:0.45;
      const gain=audioCtx.createGain();
      gain.gain.setValueAtTime(0.0001,audioCtx.currentTime);
      gain.gain.linearRampToValueAtTime(mode==='brown'?0.11:0.065,audioCtx.currentTime+0.5);
      src.connect(filter).connect(gain).connect(audioCtx.destination);
      src.start();
      ambientNode=src;
      ambientGain=gain;
    } catch {}
  }
  const ambientBar=$('ambientPills');
  if (ambientBar) {
    const syncAmbientButtons=()=>{
      const cur=prefs.ambient || 'off';
      for (const b of ambientBar.querySelectorAll('button'))
        b.setAttribute('aria-pressed',String(b.dataset.ambient===cur));
    };
    for (const b of ambientBar.querySelectorAll('button')) {
      b.onclick=()=>{
        prefs.ambient=b.dataset.ambient;
        storePrefs();
        syncAmbientButtons();
        syncAmbient();
      };
    }
    syncAmbientButtons();
  }

  // 1-tap implementation intention presets ("If-Then", Gollwitzer & Sheeran 2006 / 2024 meta-analysis)
  const ifIdeas=[
    'Telefonu başka odaya koyup ilk satıra döneceğim.',
    'Aklıma geleni nota yazıp işime döneceğim.',
    'Zorlanırsam yalnızca 2 dakika daha devam edeceğim.'
  ];
  if ($('ifChips')) {
    $('ifChips').replaceChildren(...ifIdeas.map(text=>{
      const b=node('button','',text);
      b.type='button';
      b.onclick=()=>{$('campIf').value=text;$('campIf').focus();};
      return b;
    }));
  }

  function ring(rest) {
    stopAmbient();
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
    if ((prefs.focusSound!==false || (prefs.ambient && prefs.ambient!=='off')) && window.AudioContext) {
      try {audioCtx ||= new AudioContext();audioCtx.resume().catch(()=>{});} catch {}
    }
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
  // Cyclic sighing guided reset for 3-minute micro-breaks (Balban et al., 2023, Cell Reports Medicine)
  let breathTimer=null, breathActive=false, breathStep=0;
  const BREATH_PHASES=[
    {cls:'in1',text:'1. Burundan nefes al',ms:2200},
    {cls:'in2',text:'2. Kısa bir ek nefes daha al',ms:1100},
    {cls:'out',text:'3. Ağızdan uzun ve yavaşça ver',ms:5500}
  ];
  function stopBreath() {
    clearTimeout(breathTimer);
    breathTimer=null;
    breathActive=false;
    const orb=$('breathOrb'), cue=$('breathCue'), btn=$('breathToggle');
    if (orb) orb.className='breathOrb';
    if (cue) cue.textContent='Fizyolojik iç çekiş · 9 sn döngü';
    if (btn) btn.textContent='Nefes egzersizini başlat';
  }
  function tickBreath() {
    if (!breathActive) return;
    const p=BREATH_PHASES[breathStep%BREATH_PHASES.length];
    const orb=$('breathOrb'), cue=$('breathCue');
    if (orb) orb.className='breathOrb '+p.cls;
    if (cue) cue.textContent=p.text;
    breathStep++;
    breathTimer=setTimeout(tickBreath,p.ms);
  }
  if ($('breathToggle')) {
    $('breathToggle').onclick=()=>{
      if (breathActive) return stopBreath();
      breathActive=true;
      breathStep=0;
      $('breathToggle').textContent='Durdur';
      tickBreath();
    };
  }

  function commit() {
    persist();
    keepAwake();
    syncAmbient();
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
    refreshDay();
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
  $('restEnd').onclick=()=>{stopBreath();data.active=null;commit();};
  $('campDiscard').onclick=()=>{
    const id=data.active.id;
    ask('Seans silinsin mi?','Süre ve odak notları silinir. İşaretlediğin görevler korunur.','Sil',()=>{
      if (data.active?.id===id) {stopAmbient();data.active=null;commit();}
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

  // Expanding spaced repetition intervals (days) grounded in Cepeda et al. (2006, 2008)
  // & overt retrieval practice (Roediger & Karpicke 2006; Yang et al. 2021).
  // Opt-in and device-only. A rating changes the next date, never XP.
  const REVIEW_DAYS=[1,3,7,16,35];
  function renderRecall() {
    const due=data.entries.filter(e=>e.review?.due<=day).sort((a,b)=>a.review.due.localeCompare(b.review.due));
    const scheduled=data.entries.filter(e=>e.review && e.review.due>day).length;
    const mastered=data.entries.filter(e=>e.mastered).length;
    const memStrip=$('memoryStrip');
    if (memStrip) {
      memStrip.hidden=!due.length && !scheduled && !mastered;
      if (!memStrip.hidden) {
        memStrip.replaceChildren(
          node('span','memoryChip'+(due.length?' due':''),'Bugün tekrar: '+due.length),
          node('span','memoryChip','Takvimde: '+scheduled),
          node('span','memoryChip'+(mastered?' mastered':''),'Pekiştirildi: '+mastered)
        );
      }
    }
    const current=due[0];
    $('recallPanel').hidden=!!data.active || !current;
    if (!current) return;
    const stageIdx=Math.max(0,Math.min(REVIEW_DAYS.length-1,current.review.stage||0));
    $('recallDue').textContent=due.length+' not · Tur '+(stageIdx+1)+'/'+REVIEW_DAYS.length;
    $('recallName').textContent=shortDate(current.date)+' · '+current.name;
    const attemptEl=$('recallAttempt');
    if (attemptEl) { attemptEl.value=''; attemptEl.hidden=false; }
    const yoursEl=$('recallYours');
    if (yoursEl) { yoursEl.hidden=true; yoursEl.textContent=''; }
    $('recallCheck').hidden=true;
    $('recallShow').hidden=false;
    $('recallNote').textContent='';
    const nextGoodDays=REVIEW_DAYS[stageIdx+1];
    const hardDays=Math.max(2,Math.round(REVIEW_DAYS[stageIdx]*0.8));
    if ($('recallHardSub')) $('recallHardSub').textContent=hardDays+' gün';
    if ($('recallGoodSub')) $('recallGoodSub').textContent=nextGoodDays ? nextGoodDays+' gün' : 'Pekiştir';

    $('recallShow').onclick=()=>{
      const attempt=(attemptEl?.value || '').trim();
      if (attemptEl) attemptEl.hidden=true;
      if (yoursEl) {
        yoursEl.hidden=!attempt;
        yoursEl.textContent=attempt?'Senin hatırladığın:\n'+attempt:'';
      }
      $('recallNote').textContent=current.answers.filter(a=>a.trim()).join('\n\n');
      $('recallShow').hidden=true;
      $('recallCheck').hidden=false;
      $('recallGood').focus({preventScroll:true});
    };
    function rate(action) {
      if (!current.review || !data.entries.includes(current) || current.review.due>day) return;
      if (action==='stop') {
        delete current.review;
      } else if (action==='again') {
        current.review={stage:0,due:shifted(day,REVIEW_DAYS[0])};
      } else if (action==='hard') {
        current.review={stage:stageIdx,due:shifted(day,hardDays)};
      } else {
        const nextStage=stageIdx+1;
        if (nextStage>=REVIEW_DAYS.length) {
          delete current.review;
          current.mastered=true;
        } else {
          current.review={stage:nextStage,due:shifted(day,REVIEW_DAYS[nextStage])};
        }
      }
      persist();
      renderHistoryPanel();
      toast(current.review
        ? 'Sonraki tekrar · '+shortDate(current.review.due)
        : current.mastered
          ? 'Kalıcı belleğe pekiştirildi! Notun geçmişte duruyor.'
          : 'Tekrar sonlandırıldı. Notun geçmişte duruyor.');
    }
    $('recallAgain').onclick=()=>rate('again');
    if ($('recallHard')) $('recallHard').onclick=()=>rate('hard');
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
    $('campEarlier').disabled=!Object.keys(state.focus).some(date=>date<dates[0]);
    $('campLater').disabled=rangeEnd===day;
    const values=dates.map(total), max=Math.max(...values,data.goal*60);
    const weekCount=dates.reduce((n,date)=>n+sessions(date).length,0), weekTotal=values.reduce((a,b)=>a+b,0);
    const goalDays=values.filter(v=>v>=data.goal*60).length;
    const avgMin=weekCount?Math.round(weekTotal/weekCount/60):0;
    $('campWeek').textContent=duration(weekTotal)+' odak';
    if ($('campStatsLine')) {
      $('campStatsLine').textContent=weekCount
        ? weekCount+' seans · ort. '+avgMin+' dk · hedef tutan '+goalDays+'/7 gün'
        : 'Bu 7 günde henüz kayıtlı odak seansı yok.';
    }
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
    // Newest first. A session from another device has no notes here.
    const entries=sessions(selectedDate).map(f=>({f,e:data.entries.find(e=>e.id===f.id)})).reverse();
    const ids=plannedIds(selectedDate);
    const done=ids.filter(id=>satisfiedOn(selectedDate,id)).length;
    $('campDay').textContent=shortDate(selectedDate)+' · '+entries.length+' seans · '+duration(total(selectedDate))+
      ' · '+done+'/'+ids.length+' ana görev';
    $('campEntries').replaceChildren(...entries.map(({f,e:own})=>{
      const task=state.tasks.find(t=>t.id===f.t) || state.archive[f.t];
      const e=own || {id:f.id,name:task?.name || 'Odak seansı',answers:[]};
      const item=node('details'), guide=guides[e.guide];
      item.append(node('summary','',e.name+' · '+clock(Study.seconds(f)*1000,true)));
      if (!own) item.append(node('p','','Bu seansın notları bu cihazda yok.'));
      if (e.plan) item.append(node('p','','Dikkatim dağılırsa… '+e.plan));
      e.answers.forEach((answer,i)=>{
        if (answer.trim()) item.append(node('b','',guide?.questions[i] || 'Odak notları'),node('p','',answer));
      });
      if (e.next) item.append(node('b','','Sonraki adım'),node('p','',e.next));
      if (e.review) item.append(node('p','',e.review.due<=day?'Tekrar zamanı geldi':'Sonraki tekrar · '+shortDate(e.review.due)));
      else if (e.mastered) item.append(node('p','','Pekiştirildi ✓ (5 aşamalı aralıklı tekrar tamamlandı)'));
      else if (e.answers.some(a=>a.trim())) {
        const enroll=node('button','secondary','Aralıklı tekrara ekle');
        enroll.type='button';
        enroll.style.marginRight='8px';
        enroll.onclick=()=>{
          e.review={due:shifted(day,1),stage:0};
          delete e.mastered;
          persist();
          renderHistoryPanel();
          toast('Yarın hatırlama turuna eklendi.');
        };
        item.append(enroll);
      }
      const remove=node('button','', 'Kaydı sil');
      remove.onclick=()=>{
        const spent=f.g>totals().gold;
        if (spent && !own) return toast('Altınını harcadığın seans silinemez.');
        const message=spent?'Altını harcadığın için süre ve ödül kalır. Yalnızca bu cihazdaki özel notlar ve tekrar planı silinir.':
          e.name+' seansının süresi, notları ve ödülü '+(state._cloud?'tüm cihazlarından ':'')+'silinir.';
        ask(spent?'Özel notlar silinsin mi?':'Bu kayıt silinsin mi?',message,'Sil',()=>{
          if (own ? !data.entries.includes(e) : !sessions(selectedDate).some(x=>x.id===e.id)) return;
          if (spent) {
            Object.assign(e,{name:'Odak seansı',answers:[],plan:'',next:''});
            delete e.review;
            delete e.mastered;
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
  // Every saved second of every device on this profile.
  function renderSum() {
    const c=state._cloud, sum=Study.total(state.focus);
    $('campSum').hidden=!!data.active;
    $('campSumTime').textContent=longer(sum);
    $('campSumNote').textContent=!c ? 'Şu an yalnız bu cihaz' : c.pending || c.studied ? 'Buluta yükleme bekliyor' : 'Tüm cihazların birlikte';
    $('campSumLink').hidden=!!c;
  }
  window.addEventListener('cloudidle',renderSum);
  let lastDay=day;
  function renderCamp() {
    forget();
    if (day!==lastDay) {rangeEnd=day;selectedDate=day;lastDay=day;manualSelection=false;}
    const s=data.active, today=total(day);
    $('campTotal').textContent='Bugün '+Math.floor(today/60)+' / '+data.goal+' dk'+(today>=data.goal*60?' ✓':'');
    $('campGoalEdit').setAttribute('aria-label',$('campTotal').textContent+' · Odak hedefini değiştir');
    $('goalArc').setAttribute('stroke-dasharray',Math.min(100,today*100/(data.goal*60))+' 100');
    if ($('camp').hidden || !s || s.rest || s.finished) quiet(false);
    if (!s?.rest || $('camp').hidden) stopBreath();
    showQuote();
    if ($('camp').hidden) return updateClock();
    renderSum();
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
      $('restTip').textContent=s.finished?'Hazır olduğunda yeni bir seans seçebilirsin.':'Gözlerini ekrandan ayır. Omuzlarını gevşet veya kısa bir nefes sıfırlaması dene.';
      $('restEnd').textContent=s.finished?'Yeni seans':'Molayı bitir';
    } else renderWork(s);
    renderHistoryPanel();
    updateClock();
  }
  window.addEventListener('storage',e=>{
    if (e.key===key || e.key===null) {data=loadCamp();epoch=data.active?.quoteEpoch || epoch;keepAwake();syncAmbient();renderCamp();}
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
  window.addEventListener('pagehide',()=>{stopAmbient();stopBreath();});
  setInterval(()=>{if (data.active?.since!=null) updateClock();},500);
  renderCamp();
  keepAwake();
})();
