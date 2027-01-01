'use strict';

// “Zorla beni”: the page (#zorla), its card on Bugün and the full screen that gets the user off the chair.
// A session lives on this device until it is finished or given up. Its result goes into state.force.
// force-plan.js knows the rules and the words.
(() => {
  const F = ForcePlan, LOCAL = 'lifequest.force.v1', COUNT = 5, GRACE = 10000, AWAY = 20000, LONG = 7200000;
  const dialog = $('forceDialog'), body = $('forceBody'), actions = $('forceActions');
  const scale = ['çok kolay','kolay','orta','zor','çok zor'];

  /* quiet: no sound. stake: the last choice. active: the running session, see begin(). */
  function read() {
    try {return {stake:10, ...JSON.parse(localStorage.getItem(LOCAL))};} catch {return {stake:10};}
  }
  let local = read();
  const keep = () => {try {localStorage.setItem(LOCAL,JSON.stringify(local));} catch {}};
  // pick: the chosen task (id) or free: a job that is not on the list. plea: the talk before the countdown.
  let pick = '', free = null, plea = null, quitting = 0, asked = null, result = null, timer = 0, all = false;
  const turns = {}; // Lines already used in this visit, so a second look brings another one.

  const book = () => state.force ??= {log:[], moves:{}};
  const log = () => state.force?.log || [];
  const el = (tag, cls, ...kids) => {
    const n = node(tag,cls);
    n.append(...kids.filter(k => k !== null && k !== undefined && k !== false && k !== '' && k !== 0));
    return n;
  };
  function button(cls, text, act) {
    const b = node('button',cls,text);
    b.type = 'button';
    b.onclick = act;
    return b;
  }

  /* The jobs. */
  const open = () => {
    const late = currentClockKey(), marks = todayPicks().map(p => p.id);
    // What costs most when it is missed comes first. A task that already got its first tick today can wait.
    const rank = t => (isRedline(t) ? taskCount(t) ? 3 : 0 : t.required ? 1 : marks.includes(t.id) ? 2 : isStudy20Task(t) || isStudy60Task(t) ? 4 : t.time && clockOrder(t.time) < late ? 5 : 6);
    return todayTasks().filter(t => !isTaskSatisfied(t)).map((t, i) => [rank(t),i,t]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2]);
  };
  const taskOf = id => id && state.tasks.find(t => t.id === id) || null;
  function planFor(task, name, minutes, why) {
    const own = {...task && state.force?.moves[task.id]}, step = task?.steps?.find((_, i) => !state.subticks[day]?.[task.id]?.includes(i));
    if (!own.m && step) own.m = step.slice(0,120);
    return F.plan({name, minutes, lesson:isEnglishTask(task)},{own, why});
  }
  const untilEnd = () => {
    const now = new Date(), end = new Date(now);
    end.setHours(DAY_START,0,0,0);
    if (end <= now) end.setDate(end.getDate() + 1);
    return Math.max(60,Math.floor((end - now) / 1000));
  };
  function past(task) {
    let done = 0, missed = 0;
    for (let i = 1; task && i <= 14; i++) {
      const k = shifted(day,-i);
      if (state.leave[k] || !plannedIds(k).includes(task.id)) continue;
      satisfiedOn(k,task.id) ? done++ : missed++;
    }
    return {done, missed};
  }
  /* What it costs not to do it and what it brings. Only what the rules of the app really do. */
  function losses(task, seen) {
    if (!task) return ['Bunun için kimse ceza kesmez. Ortaya koyduğun altın hariç.'];
    const st = rankNow(), goal = dayGoal(), list = [], why = state.leave[day]?.why, run = taskStreak(task);
    if (why !== 'sick' && isRedline(task) && (!why || isHardTask(task))) {
      const risk = lineRisk(st,isHardTask(task));
      list.push(risk === '−1 rütbe' ? 'Bu gece 04.00’te rütben düşer: ' + NAPOLEON_RANKS[st.index].name + ' → ' + NAPOLEON_RANKS[Math.max(0,st.index - 1)].name + '.' :
        risk === 'Puan sıfırlanır' ? 'Bu gece rütbe puanın sıfırlanır.' : 'Kırmızı çizgi kırılır, 7 günlük savunma başlar.');
    }
    if (!why && isStudy20Task(task)) list.push('Rütbe puanından ' + STUDY20_PENALTY + ' gider.');
    if (!why && !goal.met && !goal.free && streak() > 0 && (!goal.required || task.required))
      list.push(streak() + ' günlük serin açıkta. Bugün ' + goal.left + ' görev daha lazım' + (state.freezes ? ', yoksa 1 Seri Koruma gider.' : '.'));
    if (run >= 3) list.push('Bu görevi ' + run + ' gün üst üste yaptın. Sayı sıfırlanır.');
    if (seen.missed >= 2) list.push('Son 14 günde bunu ' + seen.missed + ' kez kaçırdın. Bugün bir tane daha olur.');
    if (!list.length) list.push(task.once ? 'Yarına kalır. Yarın da canın istemeyecek.' : 'Bugünün kaydına yapılmadı diye geçer.');
    return list.slice(0,3);
  }
  function gains(task, p) {
    const list = [];
    if (task) {
      const {gold, xp} = rewardFor(task), target = task.target || 1, now = taskCount(task) + 1;
      list.push((target > now ? 'Bu ' + now + '/' + target + '. Hepsi bitince ' : '') + '+' + gold + ' altın, +' + xp + ' XP.');
      if (isStudy60Task(task)) list.push('+' + STUDY60_BONUS + ' rütbe puanı.');
      else if (isStudy20Task(task)) list.push('+' + STUDY20_BONUS + ' rütbe puanı.');
    } else if (p.desk) list.push('5 dakikayı geçersen odak süresine ve altınına yazılır.');
    const own = log().filter(x => task && x.t === task.id), g = F.gap(own) || F.gap(log());
    if (g) list.push((F.gap(own) ? 'Bu görevde ' : '') + (F.gap(own) ? F.gapText(g)[0].toLocaleLowerCase('tr-TR') + F.gapText(g).slice(1) : F.gapText(g)));
    return list;
  }

  /* Sound: starts with the tap on the scale, so the browser allows it. */
  function beep(notes, loud = .2) {
    if (local.quiet || !window.AudioContext) return;
    try {
      audioCtx ||= new AudioContext();
      audioCtx.resume().catch(() => {});
      notes.forEach(([hz, at, long = .16]) => {
        const t = audioCtx.currentTime + at, osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
        osc.type = 'square';
        osc.frequency.value = hz;
        gain.gain.setValueAtTime(loud * .6,t);
        gain.gain.setValueAtTime(loud * .6,t + long * .7);
        gain.gain.exponentialRampToValueAtTime(.0001,t + long);
        osc.connect(gain).connect(audioCtx.destination);
        osc.start(t);
        osc.stop(t + long + .02);
      });
    } catch {}
  }
  const buzz = pattern => {if (!local.quiet && navigator.vibrate) try {navigator.vibrate(pattern);} catch {}};
  function speak(text) {
    const s = window.speechSynthesis;
    if (local.quiet || !s) return;
    const voice = s.getVoices().find(v => /^tr/i.test(v.lang));
    // Another voice would read Turkish as noise.
    if (!voice) return;
    s.cancel();
    const u = new SpeechSynthesisUtterance(text);
    Object.assign(u,{voice, lang:voice.lang, rate:1.05});
    s.speak(u);
  }
  const hush = () => {window.speechSynthesis?.cancel();if (navigator.vibrate) try {navigator.vibrate(0);} catch {}};

  let lock = null;
  async function awake() {
    const wanted = local.active && ['place','work'].includes(local.active.phase) && !document.hidden;
    if (!wanted) {lock?.release().catch(() => {});lock = null;return;}
    if (lock || !navigator.wakeLock) return;
    try {
      const mine = lock = await navigator.wakeLock.request('screen');
      mine.addEventListener('release',() => {if (lock === mine) lock = null;});
    } catch {lock = null;}
  }
  function notify(title, text) {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    navigator.serviceWorker?.getRegistration('./quest.html').then(r => r?.showNotification(title,{body:text, icon:'./quest192.png', tag:'lifequest-force'})).catch(() => {});
  }

  /* One of the soldiers puts in a word. Their faces come from the camp, drawn once into one picture. */
  const crowd = () => ArmyTalk.camp(rankNow().index).map(p => p.id);
  function bubble(when, why, turn, who, p, more) {
    const v = F.voice(crowd(),{when, why, turn, who});
    if (!v) return null;
    const person = ArmyTalk.person(v.who), face = node('i','forceFace');
    face.style.backgroundPositionX = ArmyCast.people.findIndex(x => x.id === v.who) / (ArmyCast.people.length - 1) * 100 + '%';
    const box = el('figure','forceVoice',face,el('div','',node('p','',F.fill(v.text,{call:Rights.at(rankNow().index).call, time:F.spoken(p.min)})),
      el('figcaption','',node('span','',person.short + ', ' + person.role.toLocaleLowerCase('tr-TR')),more)));
    return {box, who:v.who};
  }

  /* Before the countdown: the excuse, the bill and the first movement. Leaving is still free here. */
  function start(why) {
    if (day !== dayKey()) refreshDay();
    if (local.active) return show();
    try {
      if (JSON.parse(localStorage.getItem('lifequest.camp.v1'))?.active?.since != null) {
        toast('Odak seansın zaten sürüyor.');
        location.hash = '#odak';
        return;
      }
    } catch {}
    const task = free ? null : taskOf(pick);
    if (!task && !free?.name) return toast('Önce bir görev seç.');
    const used = log().filter(x => x.w === why).length + (turns[why] = (turns[why] ?? -1) + 1);
    plea = {why, task:task?.id || '', name:task ? task.name : free.name, minutes:free?.minutes || 0, used, turn:log().length + turns[why]};
    show();
  }
  function showPlea() {
    const task = taskOf(plea.task), p = planFor(task,plea.name,plea.minutes,plea.why), seen = past(task), wallet = Math.max(0,totals().gold);
    const facts = {...seen, left:F.spoken(untilEnd() - untilEnd() % 60), time:F.spoken(p.min), whole:F.spoken(p.full || p.min)};
    head(plea.name,false);
    if (plea.why === 'sick') {
      const leave = state.leave[day]?.why === 'sick';
      body.replaceChildren(title('Hastaysan zorlamam'),node('p','forceText',leave ? 'Bugün zaten hastalık iznindesin. Yat, bu ekranı kapat.' : F.answer('sick',facts)));
      actions.replaceChildren(leave ? button('primary','Kapat',() => dialog.close()) : button('primary','İzin bildir',() => {dialog.close();$('recoverySick').onclick();}),
        button('forceQuiet','Hasta değilim, zorla',() => {plea.why = 'lazy';show();}));
      return focusHead();
    }
    const fix = F.fix(plea.why,p), low = plea.why === 'low' ? F.lowDays(log(),shifted(day,-13)) : 0;
    const voice = bubble('push',plea.why,plea.turn,'',p,button('','Başkası konuşsun',() => {plea.turn++;show();}));
    plea.who = voice?.who || '';
    const won = gains(task,p), bill = el('dl','forceBill',
      el('div','bad',node('dt','','Yapmazsan'),...losses(task,seen).map(x => node('dd','',x))),
      won.length && el('div','good',node('dt','','Yaparsan'),...won.map(x => node('dd','',x))));
    body.replaceChildren(title(F.answer(plea.why,facts,plea.used)),...[
      fix && node('p','forceText',fix),
      low >= 4 && node('p','forceNote','Son iki haftada ' + low + ' ayrı gün moralinin bozuk olduğunu yazdın. Neredeyse her gün sürüyorsa bu tembellik değil, bir doktora anlatılacak şey.'),
      firstMove(task,p), bill, voice?.box].filter(Boolean));
    const choices = F.STAKES.filter(n => n <= wallet), stake = Math.max(...choices.filter(n => n <= local.stake));
    const bets = el('div','forceStake',node('span','','Pes edersen giden altın'),el('div','',...choices.map(n => {
      const b = button('',n ? String(n) : 'Yok',() => {local.stake = n;keep();show();});
      b.setAttribute('aria-pressed',String(n === stake));
      b.setAttribute('aria-label',n ? n + ' altın' : 'Altın koyma');
      return b;
    })));
    actions.replaceChildren(...choices.length > 1 ? [bets] : [],node('p','forceAsk','Şu an ne kadar zor geliyor? Dokununca geri sayım başlar.'),grades(n => begin(n,stake,p)));
    focusHead();
  }
  function firstMove(task, p) {
    const box = el('div','forceMove',node('small','','İlk hareketin'),node('p','',p.move));
    if (!task || p.lesson) return box;
    if (!plea.edit) {
      box.append(button('','Değiştir',() => {plea.edit = true;show();body.querySelector('.forceMove input').focus();}));
      return box;
    }
    const input = node('input'), own = state.force?.moves[task.id] || {}, form = el('form','');
    Object.assign(input,{value:own.m || '', placeholder:p.move, maxLength:120, autocomplete:'off', enterKeyHint:'done'});
    input.setAttribute('aria-label','İlk hareketini kendin yaz');
    const time = node('select');
    time.setAttribute('aria-label','Süre');
    time.append(new Option('Süre: kendiliğinden','0'),...[2,5,10,15,20,25,30,45,60,90].map(n => new Option(n + ' dakika',n)));
    time.value = String(own.f || 0);
    if (!time.value) time.value = '0';
    form.append(input,time,button('secondary','Kaydet',() => form.requestSubmit()));
    form.onsubmit = e => {
      e.preventDefault();
      const item = {...input.value.trim() && {m:input.value.trim()}, ...Number(time.value) && {f:Number(time.value)}}, moves = book().moves;
      if (Object.keys(item).length) moves[task.id] = item;
      else delete moves[task.id];
      plea.edit = false;
      save();
      show();
    };
    box.replaceChildren(node('small','','İlk hareketin'),form);
    return box;
  }

  /* The session: count → place → work → rate. Every step is stored, so closing the app does not end it. */
  function begin(fear, stake, p) {
    const {why, task, name, minutes, who} = plea;
    local.active = {id:makeId(), day, task, name, minutes, why, who, fear, stake, phase:'count', at:Date.now(), since:null, spent:0, kept:false, got:'won',
      plan:{kind:p.kind, move:p.move, hand:p.hand, do:p.do, min:p.min, full:p.full, desk:p.desk, cues:p.cues, lesson:p.lesson}};
    plea = null;
    keep();
    beep([[520,0,.1]]);
    speak('Beş');
    show();
  }
  // Without a length of its own a job counts for two hours at most. Longer means the app was forgotten.
  const spent = a => Math.min(a.plan.full * 1000 || LONG,a.spent + (a.since == null ? 0 : Math.max(0,Date.now() - a.since)));
  function go(phase) {
    const a = local.active;
    a.phase = phase;
    a.at = Date.now();
    if (phase === 'work' && a.since == null) a.since = Date.now();
    if (phase === 'rate') {a.spent = spent(a);a.since = null;}
    quitting = 0;
    keep();
    show();
  }
  function arrived() {
    const a = local.active;
    hush();
    if (a.plan.lesson) {go('work');return startPhrase();}
    go(a.plan.min ? 'work' : 'rate');
  }
  function stop(got) {
    local.active.got = got;
    go('rate');
  }
  // Another tab may have ended the session meanwhile. Its result counts.
  function mine() {
    const now = read().active;
    if (now?.id === local.active?.id) return true;
    local = read();
    show();
    return false;
  }
  function tick(task) {
    if (isTaskSatisfied(task)) return;
    if (pendingSteps(task)) (state.subticks[day] ??= {})[task.id] = task.steps.map((_, i) => i);
    if ((task.target || 1) > 1) stepTask(task,1);
    else toggle(task);
  }
  function finish(found) {
    if (!mine()) return;
    const a = local.active, task = taskOf(a.task), seconds = Math.min(4 * 3600,Math.round(a.spent / 1000)), over = a.day !== day;
    local.active = null;
    keep();
    const before = totals().gold;
    F.add(book(),{id:a.id, d:a.day, ...a.task && {t:a.task}, n:a.name, w:a.why, b:a.fear, a:found, s:seconds, r:a.got});
    const hold = a.plan.kind === 'avoid' && !a.plan.full;
    if (a.plan.desk && seconds >= 300) creditFocus({id:a.id, date:a.day, task:a.task},Math.min(3600,seconds));
    if (task && a.got === 'won' && !over && !hold) tick(task);
    save();
    result = {a, found, gold:totals().gold - before, over, hold, done:task && !over && isTaskSatisfied(task)};
    show();
  }
  function giveUp() {
    if (!mine()) return;
    const a = local.active, cost = Math.min(a.stake,Math.max(0,totals().gold));
    local.active = null;
    keep();
    hush();
    F.add(book(),{id:a.id, d:a.day, ...a.task && {t:a.task}, n:a.name, w:a.why, b:a.fear, s:Math.min(4 * 3600,Math.round(spent(a) / 1000)), r:'quit', ...cost && {g:cost}});
    if (cost) state.purchases.push({id:makeId(), name:('Pes etme bedeli · ' + a.name).slice(0,60), gold:cost, date:day, kind:'stake', used:true});
    save();
    quitting = 0;
    result = {a, quit:true, cost};
    show();
  }
  // The day is over, its tasks are closed. What was promised and kept still counts as work.
  function settle() {
    const a = local.active;
    if (!a || a.day === day) return;
    if (a.phase === 'rate') return;
    if (a.kept) {a.got = 'part';go('rate');}
    else giveUp();
  }

  /* The screens. */
  const ui = {};
  const title = text => Object.assign(node('h2','',text),{id:'forceHead', tabIndex:-1});
  const focusHead = () => $('forceHead')?.focus({preventScroll:true});
  function head(text, running) {
    $('forceKicker').textContent = text;
    $('forceClose').hidden = running;
    $('forceMute').hidden = !running;
    $('forceMute').setAttribute('aria-pressed',String(Boolean(local.quiet)));
    $('forceMute').setAttribute('aria-label',local.quiet ? 'Sesi aç' : 'Sesi kapat');
    $('forceMute').title = local.quiet ? 'Sesi aç' : 'Sesi kapat';
  }
  function grades(act) {
    return el('div','forceScale',...scale.map((name, i) => {
      const b = button('','',() => act(i + 1));
      b.append(node('b','',String(i + 1)),node('small','',name));
      return b;
    }));
  }
  const quitButton = text => button('forceQuiet',text,() => {quitting = Date.now();show();});
  function show() {
    settle();
    const a = local.active;
    dialog.dataset.phase = result && !a ? 'end' : !a ? 'plea' : quitting ? 'quit' : asked ? 'asked' : a.phase;
    if (!a && !plea && !result) {if (dialog.open) dialog.close();return draw();}
    const fresh = !dialog.open;
    for (const key of Object.keys(ui)) delete ui[key];
    if (fresh) dialog.showModal();
    if (!a) result ? showEnd() : showPlea();
    else if (quitting) showQuit(a);
    else if (asked) showAsked(a);
    else ({count:showCount, place:showPlace, work:showWork, rate:showRate})[a.phase](a);
    body.scrollTop = 0;
    clearInterval(timer);
    if (a) timer = setInterval(frame,200);
    awake();
    frame();
    draw();
  }
  function showCount(a) {
    head(a.name,true);
    ui.big = node('strong','forceBig','5');
    ui.big.setAttribute('aria-hidden','true');
    body.replaceChildren(ui.big,title(a.plan.lesson ? 'Sıfırda başlıyorsun.' : 'Sıfırda kalkıyorsun.'),node('p','forceText',a.plan.move));
    actions.replaceChildren();
    focusHead();
  }
  function showPlace(a) {
    head(a.name,true);
    ui.nag = node('p','forceNag');
    ui.nag.setAttribute('aria-live','polite');
    body.replaceChildren(node('strong','forceShout',a.plan.lesson ? 'Başla.' : 'Kalk.'),title(a.plan.move),ui.nag);
    actions.replaceChildren(button('forceYes',a.plan.hand,arrived),quitButton('Pes et'));
    focusHead();
  }
  function showWork(a) {
    const p = a.plan, free = a.kept || !p.min;
    head(a.name,true);
    if (p.lesson) {
      body.replaceChildren(title('Ders yarım duruyor'),node('p','forceText','Ders bitince görev kendiliğinden işaretlenir, bu ekran da biter.'));
      actions.replaceChildren(button('forceYes','Dersi aç',() => startPhrase()),quitButton('Pes et'));
      return focusHead();
    }
    ui.big = node('strong','forceBig clock');
    ui.label = node('small','forceLabel');
    ui.bar = node('progress');
    ui.bar.max = 1;
    ui.bar.setAttribute('aria-label','Geçen süre');
    ui.cue = p.cues.length ? node('p','forceCue') : null;
    const rest = p.full - p.min;
    const text = !a.kept ? '' : rest > 0 ? 'Sözünü tuttun: ' + F.spoken(p.min) + ' doldu. Sayaç sürüyor, istersen burada bırak.' :
      'Sözünü tuttun: ' + F.spoken(p.min) + ' doldu. Bitirdiysen işaretle, bitmediyse devam et.';
    body.replaceChildren(...[ui.label,ui.big,ui.bar,ui.cue,title(a.kept ? 'Devam' : p.do),text && node('p','forceText',text)].filter(Boolean));
    actions.replaceChildren(...!free ? [quitButton('Pes et')] : rest > 0 ? [button('forceQuiet','Burada bırak',() => stop('part'))] :
      [button('forceYes',p.kind === 'avoid' ? 'Dayandım' : 'Bitirdim',() => stop('won')),button('forceQuiet','Bitmedi ama burada bırak',() => stop('part'))]);
    if (!dialog.contains(document.activeElement) || document.activeElement === dialog) focusHead();
  }
  function showAsked(a) {
    head(a.name,true);
    const answer = add => {
      if (add) {a.spent += asked;keep();}
      asked = null;
      show();
    };
    body.replaceChildren(title('Uygulamadan ' + F.spoken(Math.max(60,Math.round(asked / 1000))) + ' uzaktaydın'),node('p','forceText','O sırada çalışıyor muydun? Sayacı kandırmak kolay, sınavı kandırmak zor.'));
    actions.replaceChildren(button('forceYes','Çalışıyordum, say',() => answer(true)),button('forceQuiet','Telefona baktım, sayma',() => answer(false)));
    focusHead();
  }
  function showQuit(a) {
    head(a.name,true);
    const cost = Math.min(a.stake,Math.max(0,totals().gold)), left = a.phase === 'work' && !a.plan.lesson ? a.plan.min * 1000 - spent(a) : 0;
    const voice = bubble('stay',a.why,0,a.who,a.plan,null);
    ui.quit = button('forceQuiet','',giveUp);
    ui.quit.disabled = true;
    body.replaceChildren(...[title('Pes mi ediyorsun?'),
      node('p','forceText',(cost ? cost + ' altının gider. ' : '') + 'Kayda “pes etti” diye geçer' + (a.task ? ', görev de açık kalır' : '') + '.'),
      left > 0 && node('p','forceText','Söz verdiğin sürenin bitmesine ' + F.clock(Math.ceil(left / 1000)) + ' var.'),voice?.box].filter(Boolean));
    actions.replaceChildren(button('forceYes','Devam ediyorum',() => {quitting = 0;show();}),ui.quit);
    focusHead();
  }
  function showRate(a) {
    head(a.name,true);
    const lie = Math.min(a.stake,Math.max(0,totals().gold));
    body.replaceChildren(title(a.got === 'part' ? 'Yaptığın kadarı nasıldı?' : 'Bitti. Gerçekte ne kadar zordu?'),node('p','forceText','Başlamadan ' + a.fear + ' (' + scale[a.fear - 1] + ') demiştin.'));
    actions.replaceChildren(grades(finish),...a.plan.lesson ? [] : [button('forceQuiet','Aslında yapmadım' + (lie ? ' (' + lie + ' altın gider)' : ''),giveUp)]);
    focusHead();
  }
  function showEnd() {
    const {a, found, quit, cost, gold, over, hold, done} = result, next = open()[0];
    head(a.name,false);
    const diff = a.fear - found;
    const text = quit ? [cost ? cost + ' altın gitti.' : '', a.day !== day ? 'Gün kapandı, seans yarım kalmıştı.' : 'Görev hâlâ açık. Hazır olunca aynı yerden başla.'] :
      [diff > 0 ? a.fear + ' sandın, ' + found + ' çıktı. Gözünde büyütmüşsün.' : diff < 0 ? a.fear + ' sandın, ' + found + ' çıktı. Zormuş, yine de yaptın.' : 'Tahminin tuttu: ' + found + '. İstemeden de oluyormuş.',
        a.got === 'part' ? (a.spent < LONG ? F.spoken(Math.max(60,Math.floor(a.spent / 1000))) + ' çalıştın. ' : '') + (a.task ? 'Görev açık duruyor.' : '') : '',
        hold ? 'Bu görevi gün bitince kendin işaretle.' : over && a.task && a.got === 'won' ? 'Gün kapandığı için işaretlenemedi.' : '',
        gold > 0 ? '+' + gold + ' altın.' : ''];
    const voice = quit || a.got === 'part' ? null : bubble('won',a.why,0,a.who,a.plan,null);
    body.replaceChildren(...[title(quit ? 'Bu sefer olmadı' : a.got === 'part' ? 'Başladın ve sözünü tuttun' : done || !a.task || hold || over ? 'Yapıldı' : 'Bu tur yapıldı'),
      ...text.filter(Boolean).map(t => node('p','forceText',t)),voice?.box].filter(Boolean));
    const again = quit ? [button('primary','Yeniden dene',() => {const why = a.why;result = null;choose(a);start(why);})] :
      next ? [button('primary','Sıradaki: ' + next.name,() => {const why = a.why;result = null;free = null;pick = next.id;start(why);})] : [];
    actions.replaceChildren(...again,button('forceQuiet',next || quit ? 'Yeter, kapat' : 'Kapat',() => dialog.close()));
    focusHead();
  }
  function choose(a) {
    pick = taskOf(a.task) ? a.task : '';
    free = pick ? null : {name:a.name, minutes:a.minutes};
  }

  let second = -1;
  function frame() {
    const a = local.active;
    if (!a) return clearInterval(timer);
    if (day !== a.day && a.phase !== 'rate') return show();
    const now = Date.now();
    if (quitting) {
      const left = F.WAIT - Math.floor((now - quitting) / 1000);
      // Sitting here is no way around the alarm.
      if (left < -40) {quitting = 0;return show();}
      ui.quit.disabled = left > 0;
      ui.quit.textContent = 'Pes ediyorum' + (left > 0 ? ' (' + left + ')' : '');
    } else if (a.phase === 'count') {
      const left = COUNT - Math.floor((now - a.at) / 1000);
      if (left <= 0) {
        beep([[880,0,.2],[880,.25,.2],[1175,.5,.45]],.3);
        buzz([200,80,200,80,400]);
        go('place');
        return speak((a.plan.lesson ? 'Başla. ' : 'Kalk. ') + a.plan.move);
      }
      if (ui.big.textContent !== String(left)) {
        ui.big.textContent = left;
        beep([[520,0,.1]]);
        buzz(40);
        speak(['','Bir','İki','Üç','Dört','Beş'][left]);
      }
    } else if (a.phase === 'place') {
      const late = Math.floor((now - a.at) / 1000);
      if (late === second || now - a.at < GRACE || asked) return;
      second = late;
      // It starts mildly and gets worse. After three minutes only now and then, or the phone ends up in a drawer.
      const every = late < 180 ? 4 : 15;
      if (late % every && ui.nag.textContent) return;
      const line = F.nags[Math.floor(late / (every * 2)) % F.nags.length];
      if (ui.nag.textContent !== line) {ui.nag.textContent = line;speak(line);}
      beep([[988,0,.14],[988,.2,.14],[988,.4,.14]],Math.min(.5,.18 + late / 200));
      buzz([250,100,250]);
    } else if (a.phase === 'work' && a.plan.lesson) {
      const task = taskOf(a.task);
      if (!task || isTaskSatisfied(task)) stop('won');
    } else if (a.phase === 'work') {
      const {min, full, cues} = a.plan, ms = spent(a), goal = (a.kept ? full : min) * 1000;
      if (!asked && full && ms >= full * 1000) {
        a.kept = true;
        beep([[784,0,.2],[988,.25,.2],[1319,.5,.5]],.3);
        buzz([300,100,300,100,500]);
        if (document.hidden) notify('Süre doldu',a.name + ' için sayaç bitti.');
        a.spent = full * 1000;
        a.since = null;
        return stop('won');
      }
      if (!asked && !a.kept && ms >= min * 1000) {
        a.kept = true;
        keep();
        beep([[659,0,.15],[784,.2,.3]],.25);
        buzz([120,60,120]);
        return show();
      }
      if (!ui.big) return;
      const up = a.kept && !full, text = F.clock(up ? Math.floor(ms / 1000) : Math.ceil(Math.max(0,goal - ms) / 1000));
      if (ui.big.textContent !== text) ui.big.textContent = text;
      const label = up ? 'Geçen süre' : a.kept ? 'Kalan' : full > min ? 'Söz verdiğin ilk ' + F.spoken(min) + (a.why === 'big' ? '' : ' · toplam ' + F.spoken(full)) : 'Kalan';
      if (ui.label.textContent !== label) ui.label.textContent = label;
      ui.bar.value = up ? 1 : Math.min(1,a.kept ? ms / (full * 1000) : ms / goal);
      if (ui.cue) {
        const i = Math.min(cues.length - 1,Math.floor(ms / (full * 1000 / cues.length)));
        if (ui.cue.textContent !== cues[i]) {
          if (ui.cue.textContent) {beep([[784,0,.12]]);buzz(80);speak(cues[i]);}
          ui.cue.textContent = cues[i];
        }
      }
    }
  }

  /* The page. */
  function risk(task) {
    if (isRedline(task)) return lineRisk(rankNow(),isHardTask(task));
    if (isStudy20Task(task)) return '−' + STUDY20_PENALTY + ' puan';
    return task.required ? 'Zorunlu' : '';
  }
  function draw() {
    const tasks = open(), card = $('forceCard'), a = local.active;
    if (!free && !tasks.some(t => t.id === pick)) pick = tasks[0]?.id || '';
    card.hidden = !tasks.length && !a;
    $('forceCardText').textContent = a ? 'Sürüyor: ' + a.name : 'Üşengeçlik, yorgunluk, ne varsa söyle. Seni kaldırırım.';
    if ($('force').hidden) return;
    const shown = all ? tasks : tasks.slice(0,3);
    if (!free && pick && !shown.some(t => t.id === pick)) shown.push(taskOf(pick));
    const row = (name, sub, tag, on, act) => {
      const b = button('forceTask','',act);
      b.append(el('span','',node('strong','',name),sub && node('small','',sub)));
      if (tag) b.append(node('em','',tag));
      b.setAttribute('aria-pressed',String(on));
      return b;
    };
    $('forceTasks').replaceChildren(...shown.map(t => {
      const p = planFor(t,t.name,0,''), target = t.target || 1;
      return row(t.name,[target > 1 ? taskCount(t) + '/' + target : '',p.lesson ? 'kısa ders' : p.full ? F.spoken(p.full) : p.min ? 'en az ' + F.spoken(p.min) : 'bir dakika'].filter(Boolean).join(' · '),risk(t),!free && pick === t.id,() => {free = null;pick = t.id;draw();});
    }),...tasks.length ? [] : [node('p','recordHint','Bugünkü görevlerin bitti. Listede olmayan bir iş varsa aşağıya yaz.')]);
    $('forceMore').hidden = all || tasks.length <= shown.length;
    $('forceMore').textContent = tasks.length - shown.length + ' görev daha';
    drawRecord();
  }
  function drawRecord() {
    const s = F.stats(log()), box = $('forceRecord');
    box.hidden = !s.all;
    if (!s.all) return;
    const tile = (n, name) => el('span','',node('b','',String(n)),name);
    $('forceSums').replaceChildren(tile(s.all,'başlattığın'),tile(s.won,'bitirdiğin'),tile(s.part,'yarıda bıraktığın'),tile(s.quit,'pes ettiğin'));
    const lines = [s.gap ? F.gapText(s.gap) : 'Üç kayıttan sonra, zor sandığın işlerin gerçekte ne kadar zor çıktığı burada yazar.',
      'En sık bahanen: ' + F.reason(s.top.id).name.toLocaleLowerCase('tr-TR') + '. ' + s.top.n + ' kez söyledin, ' + (s.top.won ? s.top.won + ' seferinde yine de yaptın.' : 'hiçbirinde yapmadın.'),
      s.lost ? 'Pes etmek şimdiye kadar ' + s.lost.toLocaleString('tr-TR') + ' altına mal oldu.' : ''];
    $('forceFacts').replaceChildren(...lines.filter(Boolean).map(t => node('p','',t)));
    const word = {won:'Yapıldı', part:'Yarıda', quit:'Pes'};
    $('forceLog').replaceChildren(...[...log()].sort((x, y) => x.d < y.d ? -1 : Number(x.d > y.d)).slice(-6).reverse().map(x => el('li',x.r,el('span','',node('strong','',x.n),node('small','',shortDate(x.d) + ' · ' + F.reason(x.w).name + (x.a ? ' · ' + x.b + ' sandın, ' + x.a + ' çıktı' : ''))),node('b','',word[x.r]))));
  }
  $('forceReasons').replaceChildren(...F.reasons.map(r => button(r.id === 'sick' ? 'sick' : '',r.name,() => start(r.id))));
  $('forceMore').onclick = () => {all = true;draw();};
  const typed = () => {
    const name = $('forceName').value.trim().slice(0,60);
    free = name ? {name, minutes:Number($('forceMinutes').value)} : null;
    draw();
  };
  $('forceName').oninput = $('forceMinutes').onchange = typed;
  $('forceFree').ontoggle = () => {if (!$('forceFree').open) {free = null;draw();} else typed();};
  $('forceMute').onclick = () => {
    local.quiet = !local.quiet;
    if (local.quiet) hush();
    keep();
    head($('forceKicker').textContent,true);
  };

  /* Once the countdown has started the screen only closes with a result. */
  $('forceClose').onclick = () => dialog.close();
  dialog.addEventListener('cancel',e => {if (local.active) e.preventDefault();});
  dialog.addEventListener('close',() => {
    hush();
    if (local.active) return setTimeout(show);
    clearInterval(timer);
    plea = result = null;
    awake();
    draw();
  });
  document.addEventListener('visibilitychange',() => {
    const a = local.active;
    if (!a) return;
    if (document.hidden) {
      a.left = Date.now();
      keep();
      if (a.phase === 'place') notify('Kaçtın',a.name + ' duruyor. Geri dön.');
      return;
    }
    back();
  });
  // Time outside the app does not count as work at the desk until the user says so.
  function back() {
    const a = local.active, left = a?.left;
    if (!left) return awake();
    delete a.left;
    if (a.phase === 'work' && a.plan.desk && a.since != null && Date.now() - left > AWAY) {
      a.spent += Math.max(0,left - a.since);
      asked = (asked || 0) + Date.now() - left;
      a.since = Date.now();
      keep();
      return show();
    }
    keep();
    awake();
  }
  window.addEventListener('pagehide',() => {if (local.active && !local.active.left) {local.active.left = Date.now();keep();}});
  window.addEventListener('storage',e => {
    if (e.key !== LOCAL) return;
    const was = local.active?.id;
    local = read();
    if (was && !local.active) {quitting = 0;asked = null;dialog.close();}
    else if (local.active) show();
  });
  window.addEventListener('questrender',draw);
  window.addEventListener('hashchange',() => {free = null;all = false;$('forceFree').open = false;$('forceName').value = '';draw();});
  window.speechSynthesis?.getVoices(); // Some browsers load the voices only after the first question.
  draw();
  if (local.active) {
    back();
    if (!dialog.open) show();
  }
})();
