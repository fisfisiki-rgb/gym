'use strict';

// The Ordu page: the camp of the user's rank and the conversations in it.
// It collects the facts of the day, shows the camp and keeps its memory in state.army. army-talk.js knows the rules.
(() => {
  const T = ArmyTalk, still = matchMedia('(prefers-reduced-motion: reduce)');
  const canvas = $('armyCanvas'), stage = $('armyStage'), dialog = $('talkDialog');
  const memory = () => state.army = T.ready(state.army || {});
  const el = (tag, cls, ...kids) => {
    const n = node(tag,cls);
    n.append(...kids.filter(k => k !== null && k !== undefined && k !== false));
    return n;
  };
  const back = n => Array.from({length:n},(_, i) => shifted(day,-i - 1));

  /* What the people know about the user. Everything comes from the record, nothing is guessed. */
  function facts() {
    const st = rankNow(), {index} = st, right = Rights.at(index), lines = redLines(), yesterday = shifted(day,-1), hour = new Date().getHours();
    const xp = skillTotals(), levels = Object.fromEntries(Object.keys(skills).map(k => [k,1 + Math.floor(xp[k] / skillStep)]));
    const info = id => state.tasks.find(t => t.id === id) || state.archive[id];
    const week = back(7), bySkill = Object.fromEntries(Object.keys(skills).map(k => [k,{done:0, total:0}]));
    let weekDone = 0, weekPlan = 0;
    for (const k of week) for (const id of plannedIds(k)) {
      const done = Number(satisfiedOn(k,id)), slot = bySkill[info(id)?.skill];
      weekDone += done;
      weekPlan++;
      if (slot) {slot.total++;slot.done += done;}
    }
    const rated = Object.entries(bySkill).filter(([, s]) => s.total >= 3).map(([id, s]) => ({name:T.skillNames[id], rate:s.done / s.total})).sort((a, b) => a.rate - b.rate);
    const apart = rated.length > 1 && rated.at(-1).rate - rated[0].rate > .1;
    const planned = (list, k) => plannedIds(k).filter(id => list(info(id)));
    // null: it was not due on that day.
    const kept = (list, k) => {const ids = planned(list,k); return ids.length ? ids.some(id => satisfiedOn(k,id)) : null;};
    const line = (id, k) => {
      const {tasks} = lines.find(l => l.id === id);
      return redlineMissedOn(tasks,k) ? false : tasks.some(t => state.days[k]?.[t.id]) ? true : null;
    };
    const mark = st.timeline[yesterday]?.mark, plan = plannedIds(yesterday);
    const y = {known:mark === 'clean' || mark === 'slip', clean:mark === 'clean', creatine:line('creatine',yesterday), teeth:line('teeth',yesterday), english:line('english',yesterday),
      gym:kept(t => t && isGymTask({id:'',...t}),yesterday), study:kept(t => isStudy60Task(t) || isStudy20Task(t),yesterday)};
    y.lines = Number(y.creatine === false) + Number(y.teeth === false) + Number(y.english === false);

    const habit = {}, weekdayRate = {};
    back(56).forEach((k, i) => {
      if (state.leave[k]) return;
      const slot = weekdayRate[weekday(k)] ??= {days:0, done:0, total:0}, ids = plannedIds(k);
      if (ids.length) slot.days++;
      for (const id of ids) {
        const done = Number(satisfiedOn(k,id));
        slot.total++;
        slot.done += done;
        if (i < 14) {const h = habit[id] ??= {id, done:0, total:0}; h.total++; h.done += done;}
      }
    });
    const habits = Object.values(habit).filter(h => h.total >= 4 && state.tasks.some(t => t.id === h.id && !t.once)).sort((a, b) => a.done / a.total - b.done / b.total);
    const top = habits.at(-1), weak = habits[0], skip = weak && top !== weak && weak.done / weak.total < .6 && top.done / top.total >= .6 ? weak : null;
    const daysOf = Object.entries(weekdayRate).filter(([, d]) => d.days >= 3), all = daysOf.reduce((n, [, d]) => [n[0] + d.done,n[1] + d.total],[0,0]);
    const low = daysOf.length >= 5 && daysOf.map(([d, x]) => ({d:Number(d), rate:x.done / x.total})).sort((a, b) => a.rate - b.rate)[0];
    const badDay = low && all[0] / all[1] - low.rate >= .1 ? ['Pazar','Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi'][low.d] : null;

    let gone = 0;
    const first = Object.keys(state.days).sort()[0];
    while (first && gone < 60 && shifted(day,-gone - 1) > first && !state.leave[shifted(day,-gone - 1)] && !Object.keys(state.days[shifted(day,-gone - 1)] || {}).length) gone++;
    const goal = dayGoal(), left = todayTasks().filter(t => !isTaskSatisfied(t)), late = hour >= 21 || hour < DAY_START, tomorrow = shifted(day,1);
    const open = [...st.todayOpen.map((name, i) => i ? name.toLocaleLowerCase('tr-TR') : name)];
    const enemy = currentEnemy(), w = monday(day), alive = damageSum(weekHits(w)) < bossHp(w);
    const gold = totals().gold, days8 = [day,...week], best = Math.max(bestStreak(),streak());
    const earned = days8.reduce((n, k) => n + Object.values(state.days[k] || {}).reduce((s, g) => s + g,0),0), spent = state.purchases.filter(p => p.date >= week[6]).reduce((n, p) => n + p.gold,0);
    const ratio = id => {
      const marks = week.map(k => line(id,k)).filter(x => x !== null);
      return [marks.filter(Boolean).length,marks.length];
    };
    const creatine = ratio('creatine'), teeth = ratio('teeth'), vow = Object.entries(state.command.vows || {}).filter(([i]) => Number(i) <= index).sort((a, b) => b[0] - a[0])[0]?.[1].text;
    const important = t => Number(isHardTask(t)) * 2 + Number(Boolean(t.required));
    const due = left.length && hour >= DAY_START ? left.map(t => ({t, due:day})) : state.tasks.filter(t => !t.once && plannedOn(t,tomorrow)).map(t => ({t, due:tomorrow}));
    const taken = new Set((state.army?.promises || []).filter(x => !x.res).map(x => x.task));
    const next = st.next && st.next.min - st.score, news = st.events.filter(e => ['up','down'].includes(e.type) && e.date >= shifted(day,-3)).at(-1)?.type;
    return {
      day, yesterday, index, rank:right.rank, call:right.call, unit:Rights.unitName(index,state.command.unit), men:right.men,
      streak:streak(), best, tobest:Math.max(1,best - streak() + 1), clean:st.cleanRun, slips:st.slips.length, limit:st.tier.limit,
      left:left.length, open:open.length ? open.join(' ve ') : goal.left ? goal.left + ' görev' : '', late, leave:state.leave[day]?.why || null, gone,
      trial:st.trial, clean7:st.trial?.clean ?? 0, need:st.trial?.need ?? 0, spare:st.trial ? st.trial.allowed - st.trial.slips : 0,
      y, ydone:plan.filter(id => satisfiedOn(yesterday,id)).length, yplan:plan.length,
      weekDone, weekPlan, rate:weekPlan ? Math.round(weekDone / weekPlan * 100) : 0,
      cleanDays:week.filter(k => st.timeline[k]?.mark === 'clean').length, slipDays:week.filter(k => st.timeline[k]?.mark === 'slip').length,
      strong:apart ? rated.at(-1).name : 'henüz belli değil', worst:apart ? rated[0].name : 'henüz belli değil', apart,
      skip:skip && info(skip.id).name, skipN:skip && skip.total - skip.done, skipOf:skip && skip.total, top:top && info(top.id).name,
      gold, goldWeek:earned, spentWeek:spent, level:totals().level, levels, lvPower:levels.power, lvMind:levels.mind, boss:alive ? enemy.name : null,
      gymWeek:week.filter(k => kept(t => t && isGymTask({id:'',...t}),k)).length, study:week.filter(k => kept(t => isStudy60Task(t) || isStudy20Task(t),k)).length, focus:week.reduce((n, k) => n + focusMinutes(k),0),
      healthDone:bySkill.health.done, healthPlan:bySkill.health.total, creatineWeek:creatine[1] ? creatine.join(' / ') : 'kayıtta yok', teethWeek:teeth[1] ? teeth.join(' / ') : 'kayıtta yok', linesFull:creatine[0] === creatine[1] && teeth[0] === teeth[1],
      vow, badDay, badDayRate:badDay && Math.round(low.rate * 100), badDayOn:badDay && badDay + ' günü', badDayOr:badDay ? badDay.toLocaleLowerCase('tr-TR') + ' günü' : 'her gün başka yerden',
      wd:weekday(day), season:season(), phase:phase(), near:Boolean(st.next && !st.trial && st.progressPct >= 85), nextRank:st.next?.name || null,
      record:best > 4 && streak() === best, back:y.clean && st.timeline[shifted(day,-2)]?.mark === 'slip', badToday:Boolean(badDay) && low.d === weekday(day) && !(goal.met && !st.todayOpen.length),
      spareless:st.trial ? st.trial.allowed === st.trial.slips : st.slips.length >= st.tier.limit,
      days:Math.max(1,st.since ? Math.round((new Date(day + 'T12:00') - new Date(st.since + 'T12:00')) / 864e5) + 1 : 1), falls:st.events.filter(e => e.type === 'down').length, news,
      tip:st.trial ? 'Savunma sürüyor, terfi ondan sonra.' : !st.next ? 'Üstünüzde rütbe kalmadı.' : next > 0 ? st.next.name + ' için ' + next + ' puan daha.' : st.next.name + ' için puan hazır, temiz gün bekliyor.',
      todayClean:goal.met && !st.todayOpen.length, creatineToday:line('creatine',day) !== false, teethToday:line('teeth',day) !== false, englishToday:line('english',day) !== false,
      tasks:due.filter(x => !taken.has(x.t.id)).sort((a, b) => important(b.t) - important(a.t)).map(x => ({id:x.t.id, name:x.t.name, due:x.due})),
      did:(task, k) => satisfiedOn(k,task), off:k => Boolean(state.leave[k])
    };
  }

  /* The scene. */
  let view, tried = false, talk = null, guests = [], crowd = [], placed = '', seen = true;
  const portraits = new Map();
  const phase = () => {
    const now = new Date(), h = now.getHours() + now.getMinutes() / 60, m = now.getMonth(), long = 1 - Math.abs(m - 5.5) / 5.5, up = 7.8 - 2.4 * long, down = 17.6 + 2.9 * long;
    return h > up - .8 && h < up + 1.4 ? 'dawn' : h >= up + 1.4 && h < down - 1.3 ? 'day' : h >= down - 1.3 && h < down + .8 ? 'dusk' : 'night';
  };
  const season = () => ['winter','winter','spring','spring','spring','summer','summer','summer','autumn','autumn','autumn','winter'][new Date().getMonth()];
  const kindOf = p => p.kind || p.id;
  function scene(f) {
    if (!tried) {
      tried = true;
      try {view = ArmyView.create(canvas);} catch {view = null;}
      stage.classList.toggle('flat',!view);
      stage.hidden = !view;
      if (view) listen();
    }
    if (!view) return;
    const people = [...crowd.map((p, i) => ({...p, place:i})),...guests], key = [f.index,phase(),season(),state.command.flag,people.map(kindOf)].join();
    if (key !== placed) {
      placed = key;
      view.set({index:f.index, men:f.men, season:season(), hour:phase(), flag:Rights.flagColor(state.command.flag), people});
      tags(people);
    }
    const n = view.each();
    $('armyScale').textContent = n > 1 ? '1 figür = ' + n.toLocaleString('tr-TR') + ' kişi' : 'Birliğin karşında';
    run();
  }
  const active = () => !document.hidden && (Boolean(talk) || !$('army').hidden && seen);
  function run() {
    if (!view) return;
    if (!active()) return view.stop();
    view.resize();
    view.start(frame);
  }
  const tagOf = new Map();
  function tags(people) {
    tagOf.clear();
    $('armyTags').replaceChildren(...people.map(p => {
      const b = node('button','armyTag',p.short);
      b.type = 'button';
      // The list below says the same with more detail.
      b.tabIndex = -1;
      b.setAttribute('aria-hidden','true');
      b.onclick = () => openTalk(p.id);
      tagOf.set(p.id,{b, w:0});
      return b;
    }));
  }
  let queue = [];
  function frame() {
    if (talk) return;
    const width = stage.clientWidth, height = stage.clientHeight, set = [];
    for (const {id, top} of view.people().filter(p => p.top).sort((a, b) => a.top[2] - b.top[2])) {
      const tag = tagOf.get(id);
      if (!tag) continue;
      tag.w ||= tag.b.offsetWidth;
      const x = top[0] * width;
      let y = top[1] * height;
      const out = x < tag.w / 2 + 2 || x > width - tag.w / 2 - 2;
      tag.b.style.visibility = out ? 'hidden' : 'visible';
      if (out) continue;
      while (set.some(o => Math.abs(o.x - x) < (o.w + tag.w) / 2 + 3 && Math.abs(o.y - y) < 25)) y -= 5;
      set.push({x, y, w:tag.w});
      tag.b.style.transform = 'translate(' + (x - tag.w / 2).toFixed(1) + 'px,' + (y - 26).toFixed(1) + 'px)';
    }
    const [left, right] = view.edges();
    $('armyLeft').hidden = !left;
    $('armyRight').hidden = !right;
    // Faces for the lists, one per picture so the page never stalls.
    const p = queue.shift();
    if (p) {
      const url = view.portrait(p.id);
      if (url) portraits.set(kindOf(p) + phase(),url);
      for (const img of document.querySelectorAll('img[data-face="' + kindOf(p) + '"]')) {img.src = url;img.hidden = !url;}
    }
  }
  function listen() {
    let from = null, moved = 0, speed = 0, last = 0;
    stage.addEventListener('pointerdown',e => {
      if (e.target.closest('button')) return;
      from = last = e.clientX;
      moved = speed = 0;
    });
    stage.addEventListener('pointermove',e => {
      if (from === null || !e.buttons) return;
      const dx = e.clientX - last;
      last = e.clientX;
      moved += Math.abs(dx);
      speed = dx / stage.clientWidth;
      if (moved > 6 && !stage.hasPointerCapture(e.pointerId)) stage.setPointerCapture(e.pointerId);
      view.drag(speed);
    });
    stage.addEventListener('pointerup',e => {
      if (from === null) return;
      from = null;
      if (moved > 6) return view.fling(speed);
      const box = stage.getBoundingClientRect(), x = e.clientX - box.left, y = e.clientY - box.top;
      const hit = view.people().filter(p => p.top && p.foot).map(p => ({id:p.id, z:p.top[2], d:Math.abs(p.top[0] * box.width - x), up:p.top[1] * box.height - 8, down:p.foot[1] * box.height + 10}))
        .filter(p => p.d < 30 && y > p.up && y < p.down).sort((a, b) => a.d - b.d)[0];
      if (hit) openTalk(hit.id);
    });
    stage.addEventListener('pointercancel',() => {from = null;});
    const step = n => () => view.fling(-n);
    $('armyLeft').onclick = step(-.034);
    $('armyRight').onclick = step(.034);
    new ResizeObserver(() => {if (active()) view.resize();}).observe(stage);
    new IntersectionObserver(([e]) => {seen = e.isIntersecting;run();}).observe(stage);
  }

  /* The page. */
  const subjects = {first:'Seninle tanışmak istiyor', up:'Terfini duydu', down:'Rütbeni duydu', kept:'Sözünü tuttuğunu biliyor', broken:'Tutmadığın sözü konuşacak', away:'Yokluğunu sordu', sick:'Hastalığını duydu',
    both:'Dünü konuşmak istiyor', creatine:'Dünkü kreatini soracak', teeth:'Dünkü dişi soracak', english:'Dünkü İngilizceyi soracak', trial:'Savunma için sözü var', edge:'Seni uyarmak istiyor', streak:'Serin için sözü var'};
  function row(p, title, sub, badge, meter) {
    const face = node('img'), kind = kindOf(p), url = portraits.get(kind + phase()), b = node('button','armyRow');
    b.type = 'button';
    face.alt = '';
    face.dataset.face = kind;
    face.hidden = !url;
    if (url) face.src = url;
    const text = el('span','armyText',node('strong','',title),node('small','',sub));
    if (badge) text.append(node('em','',badge));
    b.append(el('span','armyFace',node('i','',p.short[0]),face),text);
    if (meter) b.append(meter);
    b.onclick = () => openTalk(p.id);
    return b;
  }
  function draw() {
    const page = $('army');
    if (page.hidden || talk) return;
    const a = memory(), f = facts();
    if (T.dawn(a,f)) persistPassive(true);
    crowd = T.camp(f.index);
    guests = T.guests(f,a);
    const spirit = T.morale(a,f), wanted = [];
    $('armyUnit').textContent = f.unit + ' · ' + Rights.people(f.index);
    $('armyMorale').replaceChildren(node('small','','Moral'),node('strong','',spirit.word[0].toLocaleUpperCase('tr-TR') + spirit.word.slice(1)));
    $('armyMorale').dataset.level = spirit.n >= 68 ? 'high' : spirit.n >= 48 ? 'mid' : 'low';
    $('armyPeople').replaceChildren(...crowd.map(p => {
      const m = a.met[p.id], call = T.calls(p,a,f), gate = m && T.nextStory(p.id,m), ready = m && gate !== null && m.t >= gate && m.sd !== day && m.n;
      if (call) wanted.push(p.id);
      let meter = null;
      if (m?.n) {
        const bar = node('progress');
        bar.max = 100;
        bar.value = m.t;
        bar.setAttribute('aria-label','Güven');
        meter = el('span','armyTrust',node('small','',T.trustWord(m.t)),bar);
      }
      return {first:call ? 0 : ready ? 1 : 2, el:row(p,p.name,p.role,call ? subjects[call] : ready ? 'Anlatacak bir hikâyesi var' : '',meter)};
    }).sort((x, y) => x.first - y.first).map(x => x.el));
    $('armyCalls').textContent = wanted.length ? wanted.length + ' kişi seni bekliyor' : '';
    const next = ArmyCast.people.find(p => p.from > f.index);
    $('armyNext').textContent = next ? 'Sıradaki kişi: ' + next.name + ', ' + next.role + '. ' + Rights.at(next.from).rank + ' olunca katılır.' : 'Ordugâhın kadrosu tamam.';
    $('armyGuests').replaceChildren(...guests.map(g => row(g,g.name,g.home + ', ' + g.trade + '.',a.day.met.includes(g.id) ? 'Bugün konuştunuz' : g.back ? 'Sonucunu anlatmaya geldi' : '',null)));

    const c = T.character(a);
    $('armySelf').replaceChildren(...(c.all < 4 ? [node('p','recordHint','Daha seni tanımıyorlar. Konuşmalarda verdiğin cevaplar burada birikir, askerler de sana ona göre davranır.')] :
      c.list.map(t => {
        const bar = node('progress');
        bar.max = 1;
        bar.value = t.share;
        bar.setAttribute('aria-label',t.name);
        return el('div','armyNature',node('span','',t.name),bar,node('b','','%' + Math.round(t.share * 100)));
      })));
    const sum = T.tally(a), open = a.promises.filter(w => !w.res), old = a.promises.filter(w => w.res).slice(-4).reverse();
    $('armyWordSum').textContent = sum.promises ? sum.kept + ' tutuldu · ' + sum.broken + ' tutulmadı' : '';
    const word = w => el('div','armyWord ' + (w.res || 'open'),el('span','',node('strong','',w.name),node('small','',T.person(w.who).short + ' · ' + shortDate(w.due))),
      node('b','',w.res === 'kept' ? 'Tutuldu' : w.res === 'broken' ? 'Tutulmadı' : w.res === 'void' ? 'İzinli gün' : w.due === day ? 'Bugün' : 'Yarın'));
    $('armyWords').replaceChildren(...(open.length || old.length ? [...open,...old].map(word) : [node('p','recordHint','Konuşurken birine söz verebilirsin. Görevi o gün yaparsan güveni artar, yapmazsan azalır.')]));
    $('armyMen').textContent = Rights.people(f.index);
    $('armyParts').replaceChildren(...T.parts[f.index].flatMap(([name, n]) => [node('dt','',name),node('dd','',n.toLocaleString('tr-TR'))]));
    scene(f);
    for (const [id, {b}] of tagOf) b.classList.toggle('call',wanted.includes(id));
    queue = [...crowd,...guests].filter(p => !portraits.has(kindOf(p) + phase()));
    dot(wanted.length > 0);
  }
  const dot = on => {$('armyDot').hidden = !on;};
  // Looks at a copy, so the memory only changes on the page itself.
  function peek() {
    if (!$('army').hidden) return;
    const a = T.ready(JSON.parse(JSON.stringify(state.army || {}))), f = facts();
    T.dawn(a,f);
    dot(T.camp(f.index).some(p => T.calls(p,a,f)));
  }
  // The daily page reminds of a promise that is due.
  window.armyNote = () => {
    const w = state.army?.promises?.find(x => !x.res && x.due === day && !satisfiedOn(day,x.task));
    return w ? 'Söz verdin · ' + T.person(w.who).short + ': “' + w.name + '”' : '';
  };

  /* A conversation on the full screen. */
  let typing = 0, lineAt = 0, finish = null;
  function openTalk(id) {
    if (dialog.open) return;
    if (day !== dayKey()) refreshDay();
    const f = facts();
    talk = T.open(id,memory(),f);
    talk.memory = state.army;
    const {who} = talk;
    $('talkName').textContent = who.name;
    $('talkRole').textContent = who.guest ? who.role + ' · ' + who.home : who.role;
    $('talkTrust').hidden = Boolean(who.guest);
    $('talkGain').textContent = '';
    trust(true);
    if (view) $('talkView').append(canvas);
    dialog.classList.toggle('flat',!view);
    dialog.showModal();
    if (view) {
      view.talk(id);
      run();
    }
    persistPassive(true);
    play();
  }
  let trusted = 0;
  function trust(quiet) {
    const p = state.army.met[talk.who.id];
    if (!p) return;
    const gain = p.t - trusted;
    trusted = p.t;
    $('talkTrustBar').value = p.t;
    $('talkTrustWord').textContent = T.trustWord(p.t);
    if (quiet || !gain) return;
    const mark = $('talkGain');
    mark.textContent = (gain > 0 ? '+' : '−') + Math.abs(gain) + ' güven';
    mark.className = gain > 0 ? 'up' : 'down';
    mark.getAnimations?.().forEach(x => {x.cancel();x.play();});
  }
  // Shows the lines one by one. A tap finishes the line, the next tap moves on.
  function play() {
    const step = talk.step();
    lineAt = 0;
    $('talkChoices').replaceChildren();
    const next = () => {
      const line = step.lines[lineAt++];
      if (!line) return choices(step);
      const last = lineAt >= step.lines.length, check = $('talkCheck');
      check.hidden = !line.result;
      if (line.result) {
        check.textContent = line.check + ' · ' + (line.result === 'pass' ? 'başarılı' : 'başarısız');
        check.className = line.result;
      }
      $('talkLive').textContent = line.text;
      view?.say(line.mood,true);
      const done = () => {
        clearInterval(typing);
        $('talkLine').textContent = line.text;
        view?.hush();
        $('talkSpeech').classList.toggle('more',!last);
        finish = last ? null : next;
        if (last) choices(step);
      };
      $('talkSpeech').classList.remove('more');
      if (still.matches) return done();
      let n = 0;
      clearInterval(typing);
      $('talkLine').textContent = '';
      typing = setInterval(() => {
        n += 2;
        $('talkLine').textContent = line.text.slice(0,n);
        if (n >= line.text.length) done();
      },32);
      finish = done;
    };
    next();
  }
  function choices(step) {
    finish = null;
    const list = step.end || !step.choices.length ? [{text:'Ordugâha dön', leave:true, close:true}] : step.choices;
    $('talkChoices').replaceChildren(...list.map((c, i) => {
      const b = node('button',c.leave ? 'leave' : '');
      b.type = 'button';
      if (c.check) {
        const tag = node('b','',c.check.name + ' ' + c.check.have + '/' + c.check.need);
        tag.className = c.check.chance >= 100 ? 'sure' : '';
        b.append(tag);
      }
      b.append(node('span','',c.text));
      if (c.check) b.append(node('small','',c.check.chance >= 100 ? 'kesin' : '%' + c.check.chance));
      b.onclick = () => {
        if (c.close || talk.memory !== state.army) return dialog.close();
        talk.pick(i);
        trust();
        persistPassive(true);
        // A bare goodbye needs no last word.
        const now = talk.step();
        if (now.end && !now.lines.length) return dialog.close();
        play();
      };
      return b;
    }));
    // Keyboard and switch users land on the first answer.
    if (document.activeElement === document.body || dialog.contains(document.activeElement)) $('talkChoices').firstElementChild?.focus({preventScroll:true});
  }
  $('talkSpeech').onclick = () => finish?.();
  $('talkView').onclick = () => finish?.();
  dialog.addEventListener('keydown',e => {
    if (finish && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      finish();
    }
  });
  $('talkClose').onclick = () => dialog.close();
  dialog.addEventListener('close',() => {
    clearInterval(typing);
    finish = null;
    const {who, memory:mine} = talk;
    talk = null;
    if (view) {
      stage.prepend(canvas);
      view.talk(null);
      view.goTo(who.id);
    }
    if (mine === state.army) save(); // Draws the page as well.
    else draw();
  });

  $('armyDot').hidden = true;
  window.addEventListener('questrender',() => {
    // Another device or a restored backup has replaced the memory this talk belongs to.
    if (talk && talk.memory !== state.army) return dialog.close();
    draw();
    peek();
  });
  window.addEventListener('hashchange',() => {draw();run();});
  document.addEventListener('visibilitychange',() => {if (!document.hidden) draw();run();});
  setInterval(() => {if (!document.hidden && !talk && !$('army').hidden) draw();},120000);
  draw();
  peek();
})();
