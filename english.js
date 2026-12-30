'use strict';

// The daily English phrase: the card on Bugün, the lesson of about a minute and the notebook (#kalip).
// english-plan.js knows what is due, english-words.js holds the phrases, english-art.js draws the pictures.
(() => {
  const P = EnglishPlan, W = EnglishWords, dialog = $('phraseDialog');
  const data = () => state.english ||= P.fresh();
  const look = () => state.english || P.fresh();
  const el = (tag, cls, ...kids) => {
    const n = node(tag,cls);
    n.append(...kids.flat().filter(k => k !== null && k !== undefined && k !== false && k !== ''));
    return n;
  };
  const icon = path => {const s = el('span','phraseIcon'); s.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`; return s;};
  const icons = {sound:'M4 9v6h4l5 4V5L8 9zM16.500 8.500q3 3.500 0 7M19 6q5 6 0 12', check:'M4 12.500l5 5L20 6.500', book:'M4 5q4-2 8 1 4-3 8-1v14q-4-2-8 1-4-3-8-1zM12 6v14', back:'M15 5l-7 7 7 7'};
  const button = (cls, text, act, ...kids) => {const b = el('button',cls,...kids,text); b.type = 'button'; b.onclick = act; return b;};

  /* Voice. The phone reads aloud, so nothing has to be downloaded. */
  const voices = () => 'speechSynthesis' in window ? speechSynthesis.getVoices().filter(v => /^en\b/i.test(v.lang)) : [];
  const canSpeak = () => 'speechSynthesis' in window && (voices().length > 0 || !speechSynthesis.getVoices().length);
  function speak(text, rate = .95) {
    if (!('speechSynthesis' in window)) return;
    speechSynthesis.cancel();
    const say = new SpeechSynthesisUtterance(text.replace(/[,:]$/,'')), all = voices();
    say.voice = ['Samantha','Ava','Google US English','Microsoft Aria'].map(n => all.find(v => v.name.startsWith(n))).find(Boolean) || all.find(v => v.lang.replace('_','-') === 'en-US') || all[0] || null;
    say.lang = say.voice?.lang || 'en-US';
    say.rate = rate;
    speechSynthesis.speak(say);
  }
  const quiet = () => {if ('speechSynthesis' in window) speechSynthesis.cancel();};
  const soundButtons = x => canSpeak() ? el('span','phraseSound',button('phraseSpeak','Dinle',() => speak(x.plain),icon(icons.sound)),button('phraseSlow','Yavaş',() => speak(x.plain,.6))) : null;

  /* Pieces. */
  // The English sentence with its fixed part marked.
  const marked = x => {const out = el('span','phraseEn'); out.lang = 'en'; x.en.split('*').forEach((t, i) => t && out.append(i % 2 ? el('mark','',t) : t)); return out;};
  const english = text => {const s = el('span','',text); s.lang = 'en'; return s;};
  // The picture with its speech bubbles. What I say stays a question mark until it is time.
  function scene(x, shown, short = false) {
    const box = el('figure','phraseScene' + (short ? ' short' : '') + (x.pic.split('/')[1].trim() === '-' ? ' alone' : ''));
    box.innerHTML = EnglishArt.draw(x.pic,x.sit);
    if (x.cue && !box.classList.contains('alone')) {const b = el('span','bubble theirs',english(x.cue)); box.append(b);}
    const mine = el('span','bubble mine' + (!shown ? ' hidden' : x.plain.length > 24 ? ' long' : ''),shown ? marked(x) : '?');
    if (!shown) mine.setAttribute('aria-label','Senin sıran');
    box.append(mine);
    return box;
  }
  const chips = x => el('div','phraseChips',el('span','',x.own ? 'Benim kalıbım' : W.groups[x.group]),x.own ? null : el('span','tone-' + x.tone,W.tones[x.tone]));
  function explain(x) {
    const out = [];
    if (x.why) out.push(el('p','phraseWhy',x.why));
    if (x.no) out.push(el('p','phraseNo',el('b','','Kelime kelime çevirme: '),(() => {const s = el('s','',x.no); s.lang = 'en'; return s;})()));
    if (x.alt.length) out.push(el('div','phraseAlt',el('b','','Böyle de olur'),el('ul','',x.alt.map(([en, note]) => el('li','',english(en),el('small','',note))))));
    return out;
  }
  const verdicts = {same:['good','Tam tutturdun.'], near:['good','Çok yakın, kalıbı bulmuşsun.'], other:['good','Bu da doğru bir yol.'], far:['far','Farklı olmuş, aşağıdakiyle karşılaştır.']};
  const verdict = (typed, x) => {
    const v = verdicts[P.compare(typed,x)];
    return v ? el('p','phraseVerdict ' + v[0],el('b','',v[1]),el('small','','Sen: ',english(typed))) : null;
  };

  /* The lesson. A queue of steps: a new phrase, the ones due today, the new one once more without its picture. */
  let run = null;
  // The task on today's list that waits for this lesson. Missing it costs a rank.
  const openTask = () => todayTasks().find(t => isEnglishTask(t) && !state.days[day]?.[t.id]) || null;
  const steps = (type, list) => list.map(x => ({type, id:x.id}));
  function lesson(first = '', old = false) {
    if (day !== dayKey()) refreshDay();
    const d = data(), t = d.days[day] || {n:0}, over = P.finished(d,day), queue = [];
    // Closed half way, the lesson goes on where it stopped. It does not start with another new phrase.
    const fresh = !old && t.n < P.NEW_PER_DAY && (first || over || !t.n) ? (first ? P.item(d,first) : P.nextNew(d)) : null;
    if (fresh) queue.push({type:'learn', id:fresh.id});
    if (!over || !fresh) queue.push(...steps('review',P.due(d,day)));
    const half = !over && !fresh && t.n && P.item(d,t.id);
    if (half) queue.push({type:'recall', id:t.id});
    if (!over && !queue.length) queue.push(...steps('practice',P.practice(d,day)));
    if (!queue.length) return toast('Bugünlük bitti. Sıradaki tekrarlar yarın.');
    run = {queue, i:0, taught:half ? [t.id] : [], good:0, asked:0};
    step();
    if (!dialog.open) dialog.showModal();
  }
  function paint(kicker, body, actions, cls = '') {
    dialog.className = 'phraseDialog ' + cls;
    const steps = $('phraseSteps'), total = run?.queue.length || 0;
    steps.replaceChildren(...Array.from({length:total},(_, i) => el('i',i < run.i ? 'past' : i === run.i ? 'now' : '')));
    steps.setAttribute('aria-label',total ? `Adım ${Math.min(run.i + 1,total)} / ${total}` : '');
    $('phraseBody').replaceChildren(...[kicker ? el('p','phraseKicker',kicker) : null,...body].filter(Boolean));
    $('phraseActions').replaceChildren(...actions.filter(Boolean));
    $('phraseBody').scrollTop = 0;
    const title = $('phraseBody').querySelector('h2');
    if (title) {title.id = 'phraseTitle'; title.tabIndex = -1; if (dialog.open) title.focus({preventScroll:true});}
  }
  const next = () => {quiet(); run.i++; step();};
  function step() {
    const s = run.queue[run.i], x = s && P.item(data(),s.id);
    if (!s) return ending();
    if (!x) return next();
    if (s.type === 'learn') return attempt(x);
    return question(x,s);
  }
  function typing(label) {
    const input = el('input','phraseType');
    Object.assign(input,{type:'text', maxLength:120, autocomplete:'off', placeholder:label, lang:'en', spellcheck:false, enterKeyHint:'done'});
    input.setAttribute('autocapitalize','sentences');
    input.setAttribute('autocorrect','off');
    input.setAttribute('aria-label',label);
    return input;
  }
  const knownButton = x => button('phraseQuiet','Bunu zaten biliyorum',() => {
    const d = data();
    P.known(d,x.id,day);
    save();
    const other = P.nextNew(d);
    // Replace it by the next one, so that a known phrase does not cost the day.
    run.queue.splice(run.i,1,...(other ? [{type:'learn', id:other.id}] : run.queue.length > 1 ? [] : steps('practice',P.practice(d,day))));
    toast('Tamam, onu atladım.');
    step();
  });

  // 1. A guess before the answer. Even a wrong one helps to remember what comes next.
  function attempt(x) {
    const input = typing('Aklına ne geliyorsa yaz (istersen)');
    paint(x.own ? 'Senin eklediğin' : 'Önce sen dene',[scene(x,false),el('p','phraseSit',x.sit),el('h2','phraseTr',x.tr),input],
      [button('primary','İngilizcesini göster',() => teach(x,input.value)),knownButton(x)]);
  }
  // 2. The phrase in its picture.
  function teach(x, typed = '') {
    paint('Böyle denir',[scene(x,true),el('h2','phraseBig',marked(x)),el('div','phraseUnder',el('span','phraseSmallTr',x.tr),soundButtons(x)),verdict(typed,x),...explain(x),chips(x)],
      [button('primary','Sesli söyledim, devam',() => build(x)),knownButton(x)]);
  }
  // 3. The wording itself: pictures help with the meaning, putting the words in order helps with the form.
  function build(x) {
    quiet();
    const {right, all} = P.tiles(x), picked = [], slots = el('div','phraseSlots'), pool = el('div','phraseTiles'), note = el('p','phraseNote');
    note.setAttribute('role','status');
    let misses = 0, done = false;
    const go = button('primary','Devam',() => finishNew(x)), help = button('phraseQuiet','Göster',() => {misses = 2; picked.splice(0,picked.length,...answer()); solve();});
    go.disabled = true;
    // Two equal words are two tiles.
    const answer = () => {const used = new Set(); return right.map(w => {const i = all.findIndex((t, k) => t === w && !used.has(k)); used.add(i); return i;});};
    function solve() {done = true; go.disabled = false; help.hidden = true; note.textContent = misses > 1 ? 'Bir de sesli söyle.' : 'Doğru. Bir de sesli söyle.'; note.className = 'phraseNote good'; show(); go.focus({preventScroll:true});}
    function show(wrong = false) {
      slots.className = 'phraseSlots' + (done ? ' good' : wrong ? ' wrong' : '');
      slots.replaceChildren(...right.map((_, i) => picked[i] === undefined ? el('span','slot') : button('tile',all[picked[i]],() => {if (done) return; picked.splice(i,1); show();})));
      pool.replaceChildren(...all.map((w, i) => {const b = button('tile',w,() => put(i)); b.disabled = done || picked.includes(i); b.lang = 'en'; return b;}));
    }
    function put(i) {
      picked.push(i);
      if (picked.length < right.length) return show();
      if (picked.every((k, n) => all[k] === right[n])) return solve();
      misses++;
      note.textContent = 'Sıra farklı. Yanlış yere dokunup geri al.';
      note.className = 'phraseNote';
      // Keep what is right up to the first mistake.
      show(true);
      const keep = picked.findIndex((k, n) => all[k] !== right[n]);
      setTimeout(() => {if (done || picked.length < right.length || !slots.isConnected) return; picked.splice(keep); show();},700);
    }
    show();
    paint('Kelimeleri sıraya koy',[scene(x,false,true),el('h2','phraseTr',x.tr),slots,pool,note],[go,help]);
  }
  function finishNew(x) {
    const d = data();
    if (!P.seen(d,x.id)) P.learn(d,x.id,day);
    run.taught.push(x.id);
    save();
    run.queue.push({type:'recall', id:x.id});
    next();
  }
  // 4. Remember it. Young phrases still get their picture; later only the words of the other person are left, as in life.
  function question(x, s) {
    const card = data().cards[x.id], picture = s.type === 'review' && card && card.s < 2;
    const input = typing('Yaz ya da sesli söyle');
    const plain = el('div','phraseCue',x.cue ? el('p','',english(x.cue)) : null,el('small','',x.sit));
    paint(s.again ? 'Bir daha' : s.type === 'recall' ? 'Son bir kez, resimsiz' : 'Hatırla',[picture ? scene(x,false) : plain,el('h2','phraseTr',x.tr),input],[button('primary','Göster',() => reveal(x,s,input.value))]);
  }
  function reveal(x, s, typed) {
    const found = typed ? P.compare(typed,x) : '', d = data(), card = d.cards[x.id];
    const mark = m => {
      if (s.type === 'review' && !s.again) {
        P.grade(d,x.id,m,day);
        run.asked++;
        if (m) run.good++;
        save();
      } else if (s.type === 'practice' && !s.again) {
        P.practised(d,m,day);
        run.asked++;
        if (m) run.good++;
        save();
      }
      // What was forgotten is asked once more before the end.
      if (!m && (s.tries || 0) < 2) run.queue.push({...s, again:true, tries:(s.tries || 0) + 1});
      next();
    };
    const best = !found ? -1 : found === 'far' ? 0 : 2;
    const graded = s.type === 'review' && !s.again && card;
    const grade = (m, name) => button('grade g' + m + (best === m ? ' best' : ''),'',() => mark(m),el('b','',name),graded ? el('small','',P.gapText(P.after(card,m).gap)) : null);
    const rest = explain(x), more = el('details','phraseMore',el('summary','','Açıklama'),...rest);
    paint('Cevap',[scene(x,true),el('h2','phraseBig',marked(x)),el('div','phraseUnder',el('span','phraseSmallTr',x.tr),soundButtons(x)),verdict(typed,x),rest.length ? more : null],
      [el('div','phraseGrades',grade(0,'Bilemedim'),graded ? grade(1,'Zorlandım') : null,grade(2,'Bildim'))],'grading');
  }
  // 5. The end: one plan for real life, because a phrase that is never used is lost.
  function ending() {
    if (day !== dayKey()) refreshDay();
    const d = data(), task = openTask(), before = totals().level, won = P.finish(d,day,!task), taught = run.taught.map(id => P.item(d,id)).filter(Boolean), x = taught.at(-1);
    let items = [], level = before, paid = won && {gold:won.g, xp:won.x, skill:'mind'};
    // The tick brings its own award, damage and level. It can wait for steps the user added to the task.
    if (won && task) paid = toggle(task) && {gold:state.days[day][task.id], xp:xpOf(day,task.id), skill:task.skill};
    else if (won) {level = totals().level; items = unlock(level);}
    if (!won || !paid || !task) save();
    const t = d.days[day] || {n:0}, days = P.streak(d,day), left = P.waiting(d,day).length, body = [];
    if (x) {
      body.push(scene(x,true,true),el('h2','phraseTr','Bugünün kalıbı cebinde'));
      body.push(el('p','phrasePlan',el('b','','Bugünkü planın: '),'Aklından “' + x.tr + '” geçtiği an “',english(x.plain),'” diyeceksin.'));
    } else body.push(el('h2','phraseTr','Tekrarlar tamam'),el('p','phraseSit',run.asked ? `${run.asked} kalıptan ${run.good} tanesini hatırladın.` : 'Bugün için bu kadar.'));
    body.push(el('div','phraseStats',
      el('span','',el('b','',String(P.learned(d).length)),'öğrenilen kalıp'),
      el('span','',el('b','',String(days)),'gün üst üste'),
      paid ? el('span','won',el('b','',`+${paid.gold} altın`),`+${paid.xp} XP ${skills[paid.skill][0]}`) : null));
    if (openTask()) body.push(el('p','phraseNote',P.finished(d,day) ? 'Listedeki görevin alt adımları açık. Onları bitirip görevi işaretle.' : 'Saat 04.00’ü geçti ve yeni gün başladı. Bugünün dersi seni bekliyor.'));
    if (left) body.push(el('p','phraseNote',`${left} tekrar daha bekliyor. Acelesi yok, yarın yine sorarım.`));
    const more = t.n < P.NEW_PER_DAY && P.nextNew(d);
    run = null;
    paint('Bitti',body,[button('primary','Tamam',() => dialog.close()),more ? button('phraseQuiet','Bir tane daha öğren',() => lesson()) : null],'ending');
    if (won && !task) {
      effects(null,true);
      if (level > before) items.length ? celebrate(items) : levelFlash(level);
    }
  }

  /* One phrase from the notebook. */
  function open(x, shown = P.seen(look(),x.id)) {
    run = null;
    const d = look(), card = d.cards[x.id], body = [scene(x,shown)], actions = [];
    if (!shown) {
      body.push(el('p','phraseSit',x.sit),el('h2','phraseTr',x.tr));
      actions.push(button('primary','İngilizcesini göster',() => open(x,true)));
    } else {
      body.push(el('h2','phraseBig',marked(x)),el('div','phraseUnder',el('span','phraseSmallTr',x.tr),soundButtons(x)),chips(x),el('p','phraseSit',x.sit),...explain(x));
      if (card) {
        body.push(el('p','phraseNote',card.s >= P.DONE ? card.k ? 'Zaten bildiğini söyledin, sorulmuyor.' : 'Yerleşti. Artık sorulmuyor.' : `${card.s + 1}. aşama · ${card.d <= day ? 'bugün sorulacak' : shortDate(card.d) + ' günü sorulacak'}`));
        actions.push(usedButton(x),card.s ? button('phraseQuiet','Yeniden çalış',() => {P.again(data(),x.id,day); save(); toast('Bugünkü tekrarlara eklendi.'); open(x);}) : null);
      } else {
        const can = (d.days[day]?.n || 0) < P.NEW_PER_DAY;
        actions.push(button('primary',can ? 'Bunu bugün öğren' : 'Sıradaki kalıp bu olsun',() => {
          data().next = x.id;
          save();
          if (can) return lesson(x.id);
          dialog.close();
          toast('Yarının kalıbı bu olacak.');
        }));
      }
    }
    paint('',body,actions,'single');
    if (!dialog.open) dialog.showModal();
  }
  function usedButton(x, cls = 'secondary', name = 'Gerçekte kullandım') {
    const usedText = n => name + (n ? ' · ' + n : '');
    const b = button(cls,usedText(look().cards[x.id]?.u || 0),() => {
      const card = data().cards[x.id];
      card.u++;
      save();
      b.lastChild.textContent = usedText(card.u);
      toast(card.u === 1 ? 'İlk gerçek kullanım. Asıl öğrenme bu.' : card.u + '. kullanım yazıldı.');
    },icon(icons.check));
    return b;
  }

  /* The card on Bugün. */
  let peek = false;
  function card() {
    const box = $('phraseCard'), d = look(), t = d.days[day], done = P.finished(d,day), last = t?.id && P.item(d,t.id), half = !done && t?.n ? last : null;
    const fresh = half ? null : P.nextNew(d), due = P.due(d,day), waiting = due.length || fresh || half ? due : P.practice(d,day);
    if (!done) peek = false;
    const x = done ? last : half || fresh || waiting[0];
    box.hidden = !x && !done;
    if (box.hidden) return;
    const art = el('span','phraseThumb');
    if (x) art.innerHTML = EnglishArt.draw(x.pic);
    const nb = el('a','phraseBook',icon(icons.book),'Defter');
    nb.href = '#kalip';
    if (!done) {
      const parts = [fresh ? '1 yeni' : '', waiting.length ? waiting.length + ' tekrar' : '', `yaklaşık ${P.minutes(fresh ? 1 : 0,waiting.length)} dakika`].filter(Boolean);
      const duty = openTask() && state.leave?.[day]?.why !== 'sick' && linesToday().some(l => l.id === 'english') ? el('span','redlineTag',lineRisk(rankNow(),true)) : null;
      box.replaceChildren(art,el('div','phraseText',el('small','',half ? 'Yarım kalan ders' : fresh ? 'Bugünün İngilizce kalıbı' : 'İngilizce tekrar'),el('strong','',half || fresh ? `“${x.tr}”` : waiting.length + ' kalıp seni bekliyor'),el('span','phraseMeta',parts.join(' · '),duty)),
        el('div','phraseGo',button('primary',half ? 'Devam et' : 'Başla',() => lesson()),nb));
      return;
    }
    if (!x) return box.replaceChildren(el('div','phraseText',el('small','','İngilizce'),el('strong','','Bugünkü tekrarlar bitti')),el('div','phraseGo',nb));
    // After the lesson the card asks once more, whenever it is looked at.
    const actions = peek ? [canSpeak() ? button('phraseSpeak','Dinle',() => speak(x.plain),icon(icons.sound)) : null,usedButton(x,'phraseUsed','Kullandım')] : [button('phraseUsed phrasePeek','İngilizcesi neydi?',() => {peek = true; card(); box.querySelector('button')?.focus();})];
    box.replaceChildren(art,el('div','phraseText',el('small','','Bugünün kalıbı'),el('strong','',`“${x.tr}”`),peek ? marked(x) : el('span','','Bugün bir kez kullanmaya çalış')),el('div','phraseGo',actions,nb));
  }

  /* The notebook. */
  const view = {tab:'learned', group:'', text:'', limit:24};
  function book() {
    if ($('phrases').hidden) return;
    const d = look(), all = P.learned(d), t = d.days[day], done = P.finished(d,day), half = !done && t?.n, fresh = P.nextNew(d), waiting = P.due(d,day).length;
    const used = all.reduce((n, [, c]) => n + c.u,0), settled = all.filter(([, c]) => c.s >= P.DONE).length;
    $('phraseSums').replaceChildren(...[[all.length,'öğrenilen'],[settled,'yerleşen'],[P.streak(d,day),'gün üst üste'],[used,'gerçek kullanım']].map(([n, name]) => el('span','',el('b','',String(n)),name)));
    $('phraseStart').hidden = !waiting && done;
    $('phraseStart').textContent = done ? `Kalan ${waiting} tekrarı yap` : half ? 'Derse devam et' : 'Bugünkü dersi başlat';
    $('phraseStart').onclick = () => lesson('',done);
    $('phraseExtra').hidden = !done || t.n >= P.NEW_PER_DAY || !fresh;
    $('phraseTomorrow').textContent = (() => {
      const later = all.filter(([, c]) => c.s < P.DONE && c.d > day).map(([, c]) => c.d).sort()[0];
      return done && !waiting ? later ? `Bugünkü ders bitti. Sıradaki tekrar: ${shortDate(later)}.` : 'Bugünkü ders bitti.' : done ? `Bugünkü ders bitti, ${waiting} tekrar daha yapabilirsin.` : half ? 'Bugünkü ders yarım kaldı.' : waiting ? `Bugün ${fresh ? '1 yeni kalıp ve ' : ''}${waiting} tekrar var.` : fresh ? 'Bugün 1 yeni kalıp var.' : 'Listedeki her kalıbı gördün. Bugün eskilerden üç tane var.';
    })();
    for (const b of $('phraseTabs').children) b.setAttribute('aria-pressed',String(b.dataset.tab === view.tab));
    list();
    mine();
  }
  function list() {
    const d = look(), found = P.search(d,view.text).filter(x => (!view.group || x.group === view.group) && (view.tab === 'all' || P.seen(d,x.id) && !d.cards[x.id].k));
    if (view.tab === 'learned') found.sort((a, b) => d.cards[b.id].a.localeCompare(d.cards[a.id].a));
    const shown = found.slice(0,view.limit), box = $('phraseList');
    box.className = view.tab === 'all' ? 'phraseRows' : 'phraseGallery';
    box.replaceChildren(...shown.map(x => {
      const c = d.cards[x.id];
      if (view.tab === 'all') return button('phraseRow','',() => open(x),el('span','',el('b','',x.tr),el('small','',x.own && !x.en ? 'İngilizcesi eksik' : c ? english(x.plain) : W.groups[x.group] || 'Benim kalıbım')),el('i',c ? c.s >= P.DONE ? 'state settled' : 'state seen' : 'state',c ? c.k ? 'Biliyordum' : c.s >= P.DONE ? 'Yerleşti' : 'Öğreniliyor' : ''));
      const art = el('span','phraseThumb');
      art.innerHTML = EnglishArt.draw(x.pic);
      const dots = el('span','phraseDots',Array.from({length:P.DONE},(_, i) => el('i',i < c.s ? 'on' : '')));
      dots.setAttribute('role','img');
      dots.setAttribute('aria-label',c.s >= P.DONE ? 'Yerleşti' : `${P.DONE} aşamadan ${c.s} tamam`);
      return button('phraseTile','',() => open(x),art,el('b','',x.tr),el('span','phraseTileEn',english(x.plain)),dots);
    }));
    $('phraseEmpty').hidden = found.length > 0;
    $('phraseEmpty').textContent = view.text ? view.tab === 'learned' ? 'Öğrendiklerin arasında yok. “Hepsi”nde ara.' : 'Listede yok. Aşağıdan kendin ekleyebilirsin.' : 'Henüz bir kalıp öğrenmedin. İlk ders bir dakika sürüyor.';
    $('phraseMoreRows').hidden = found.length <= view.limit;
    $('phraseMoreRows').textContent = `Daha fazla göster (${found.length - shown.length})`;
  }
  // Moments in which the words were missing. The Turkish is enough at first; the English can follow.
  const prompt = x => `Türkçede “${x.tr}” diyoruz.${x.when ? ` Durum: ${x.when}` : ''} Aynı durumda günlük Amerikan İngilizcesinde gerçekten ne denir? En doğal tek kalıbı ver, tonunu yaz ve kelime kelime çevirinin neden yanlış olduğunu bir cümleyle açıkla.`;
  function mine() {
    const d = look();
    $('phraseOwnList').replaceChildren(...d.own.map(x => el('div','phraseOwn',
      el('span','',el('b','',x.tr),el('small','',x.en ? english(x.en) : 'İngilizcesi eksik, derse girmez')),
      !x.en ? button('secondary','Soruyu kopyala',async () => {
        try {await navigator.clipboard.writeText(prompt(x)); toast('Soru kopyalandı. Yapay zekâ sohbetine yapıştır.');}
        catch {toast('Kopyalanamadı.');}
      }) : null,
      button('secondary','Düzenle',() => {editing = x.id; $('phraseTrIn').value = x.tr; $('phraseEnIn').value = x.en; $('phraseWhenIn').value = x.when || ''; $('phraseSave').textContent = 'Kaydet'; $('phraseAdd').open = true; (x.en ? $('phraseTrIn') : $('phraseEnIn')).focus();}),
      button('secondary','Sil',() => ask('Bu kalıp silinsin mi?',x.tr,'Sil',() => {const e = data(); e.own = e.own.filter(o => o.id !== x.id); delete e.cards[x.id]; if (e.next === x.id) delete e.next; save(); toast('Silindi');})))));
  }
  let editing = '';
  function similar() {
    const text = $('phraseTrIn').value.trim(), box = $('phraseSimilar'), hits = !editing && text.length > 2 ? P.search({...look(), own:[]},text).slice(0,2) : [];
    box.hidden = !hits.length;
    box.replaceChildren(...(hits.length ? [el('small','','Bu zaten listede olabilir:'),...hits.map(x => button('secondary',x.tr,() => open(x)))] : []));
  }
  $('phraseForm').onsubmit = e => {
    e.preventDefault();
    const tr = $('phraseTrIn').value.trim(), en = $('phraseEnIn').value.trim().replace(/\*/g,''), when = $('phraseWhenIn').value.trim();
    if (!tr) return $('phraseTrIn').focus();
    const d = data(), entry = {id:editing || 'own-' + Date.now().toString(36), tr, en, ...(when ? {when} : {})}, at = d.own.findIndex(x => x.id === entry.id);
    if (at < 0) d.own.push(entry); else d.own[at] = entry;
    editing = '';
    $('phraseForm').reset();
    $('phraseSave').textContent = 'Ekle';
    similar();
    save();
    toast(en ? 'Eklendi. Sıradaki yeni kalıp bu olacak.' : 'Yazıldı. İngilizcesini bulunca ekle.');
  };
  $('phraseTrIn').oninput = similar;
  $('phraseSearch').oninput = e => {view.text = e.target.value; view.limit = 24; list();};
  $('phraseGroup').append(...Object.entries(W.groups).map(([id, name]) => {const o = el('option','',name); o.value = id; return o;}));
  $('phraseGroup').onchange = e => {view.group = e.target.value; view.limit = 24; list();};
  for (const b of $('phraseTabs').children) b.onclick = () => {view.tab = b.dataset.tab; view.limit = 24; book();};
  $('phraseMoreRows').onclick = () => {view.limit += 48; list();};
  $('phraseExtra').onclick = () => lesson();

  // The task on the list opens the lesson as well.
  window.startPhrase = () => {if (!dialog.open) lesson();};

  const draw = () => {card(); book();};
  $('phraseClose').onclick = () => dialog.close();
  dialog.addEventListener('close',() => {quiet(); run = null; $('phraseBody').replaceChildren(); $('phraseActions').replaceChildren(); draw();});
  dialog.addEventListener('keydown',e => {
    if (e.key !== 'Enter' || e.isComposing || ['BUTTON','A','SUMMARY'].includes(e.target.tagName)) return;
    e.preventDefault();
    $('phraseActions').querySelector('.primary:not(:disabled)')?.click();
  });
  addEventListener('questsave',draw);
  addEventListener('hashchange',draw);
  document.addEventListener('visibilitychange',() => {if (document.hidden) quiet();});
  if ('speechSynthesis' in window) speechSynthesis.getVoices();
  draw();
})();
