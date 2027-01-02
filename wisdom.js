'use strict';

// “Fikirsel dersler” (#fikir): the card on Bugün, the questions and the stones.
// wisdom-plan.js knows what is due, wisdom-words.js holds the lessons. Each right answer cuts the sentence deeper into its stone.
(() => {
  const P = WisdomPlan, W = WisdomWords, dialog = $('wisdomDialog');
  const data = () => state.wisdom ||= P.fresh();
  const look = () => state.wisdom || P.fresh();
  const el = (tag, cls, ...kids) => {
    const n = node(tag,cls);
    n.append(...kids.flat().filter(k => k !== null && k !== undefined && k !== false && k !== ''));
    return n;
  };
  const button = (cls, text, act) => {const b = el('button',cls,text); b.type = 'button'; b.onclick = act; return b;};
  const depths = ['Tebeşirle yazıldı','Çizildi','Oyuluyor','Derinleşti','İyice derin','Taşa kazındı'];

  /* The chisel: one short knock for every word. */
  function knock(hit = true) {
    if (prefs.buzz && navigator.vibrate) navigator.vibrate(hit ? [14,30,14] : 40);
    if (!prefs.sound || !window.AudioContext) return;
    try {
      audioCtx ||= new AudioContext();
      audioCtx.resume().catch(() => {});
      for (const at of hit ? [0,.11] : [0]) {
        const t = audioCtx.currentTime + at, long = .07, size = Math.round(audioCtx.sampleRate * long), sound = audioCtx.createBuffer(1,size,audioCtx.sampleRate), wave = sound.getChannelData(0);
        for (let i = 0; i < size; i++) wave[i] = (Math.random() * 2 - 1) * (1 - i / size) ** 5;
        const src = audioCtx.createBufferSource(), filter = audioCtx.createBiquadFilter(), gain = audioCtx.createGain();
        src.buffer = sound;
        Object.assign(filter,{type:'bandpass'});
        filter.frequency.value = hit ? 2600 : 320;
        filter.Q.value = 1.2;
        gain.gain.value = hit ? .5 : .7;
        src.connect(filter).connect(gain).connect(audioCtx.destination);
        src.start(t);
      }
    } catch {}
  }

  /* The stone. With gaps it returns the empty places too. */
  function stone(x, {depth = 0, gaps = false, cls = '', notches = true} = {}) {
    const text = el('p','',P.parts(x).map(p => p.k === undefined ? p.t : gaps ? Object.assign(el('span','gap'),{ariaLabel:'boşluk'}) : el('span','key',p.t)));
    const box = el('figure','stone ' + cls,text);
    box.dataset.depth = depth;
    if (notches) {
      const row = el('figcaption','notches',Array.from({length:P.DONE},(_, i) => el('i',i < depth ? 'on' : '')));
      row.setAttribute('role','img');
      row.setAttribute('aria-label',depths[depth] + ', ' + P.DONE + ' basamaktan ' + depth);
      box.append(row);
    }
    return box;
  }
  const depthOf = x => look().cards[x.id]?.s || 0;
  const section = (name, text, cls = '') => text ? el('div','wisdomPart ' + cls,el('b','',name),el('p','',text)) : null;
  const explain = x => [section('Neden',x.w),section(x.c ? x.c : 'O an',x.a,'do'),!x.a && x.c ? section('Ne zaman',x.c,'do') : null,section('Nerede geçmez',x.l,'limit')];

  /* One sitting: the lessons due today, then a new one. */
  let run = null;
  function lesson(pick = '', extra = false) {
    if (day !== dayKey()) refreshDay();
    const d = data(), t = d.days[day] || {n:0, r:0}, queue = [];
    const x = pick ? P.item(d,pick) : !t.n || extra && t.n < P.NEW_PER_DAY ? P.nextNew(d) : null;
    if (!pick && !extra) queue.push(...P.due(d,day).map(y => ({type:'ask', id:y.id})));
    if (x && !P.seen(d,x.id)) queue.push({type:'new', id:x.id});
    run = {queue, i:0, whole:!pick && !extra, learned:[], good:0, asked:0, paid:null, before:totals().level, items:[]};
    if (!queue.length) {
      if (P.finished(d,day) || !t.n && !t.r) {run = null; return toast('Bugünlük bitti.' + (P.later(d,day) ? ' Sıradaki soru: ' + shortDate(P.later(d,day)) + '.' : ''));}
      pay();
    }
    step();
    if (!dialog.open) dialog.showModal();
  }
  function practice() {
    const list = P.practice(look(),String(Date.now()));
    if (!list.length) return toast('Önce bir ders kazı.');
    run = {queue:list.map(x => ({type:'ask', id:x.id, free:true})), i:0, whole:false, free:true, learned:[], good:0, asked:0, paid:null, before:0, items:[]};
    step();
    if (!dialog.open) dialog.showModal();
  }
  // Paid as soon as the last thing of the day is done, so that closing the window costs nothing.
  function pay() {
    const d = data(), left = run.queue.slice(run.i + 1).some(s => !s.again);
    if (left || !run.whole && P.waiting(d,day).length || run.free) return;
    const won = P.finish(d,day);
    if (!won) return;
    run.paid = won;
    run.items = unlock(totals().level);
  }
  function paint(kicker, body, actions, cls = '') {
    dialog.className = 'wisdomDialog ' + cls;
    const bar = $('wisdomSteps'), total = run?.queue.length || 0;
    bar.replaceChildren(...Array.from({length:total},(_, i) => el('i',i < run.i ? 'past' : i === run.i ? 'now' : '')));
    bar.setAttribute('aria-label',total ? `Adım ${Math.min(run.i + 1,total)} / ${total}` : '');
    $('wisdomBody').replaceChildren(...[kicker ? el('p','phraseKicker',kicker) : null,...body.flat()].filter(Boolean));
    $('wisdomActions').replaceChildren(...actions.filter(Boolean));
    $('wisdomBody').scrollTop = 0;
    const title = $('wisdomBody').querySelector('h2') || $('wisdomBody').querySelector('.stone p');
    if (title) {title.id = 'wisdomHead'; title.tabIndex = -1; if (dialog.open) title.focus({preventScroll:true});}
  }
  const next = () => {run.i++; step();};
  function step() {
    const s = run.queue[run.i], x = s && P.item(data(),s.id);
    if (!s) return ending();
    if (!x) return next();
    if (s.type === 'new') return x.q.length ? guess(x) : show(x);
    const form = s.again ? 'gap' : P.form(data(),x);
    if (form === 'gap') return carve(x,s.again ? 'Bir kez daha' : 'Eksik kelimeyi yerine koy',m => marked(x,s,m),s.free ? 'free' : '');
    if (form === 'case') return happen(x,P.event(data(),x),'Sen olsan?',right => marked(x,s,right ? 2 : 0));
    return say(x,s);
  }
  // m: 0 forgot, 1 with difficulty, 2 knew it.
  function marked(x, s, m) {
    const d = data();
    if (!s.again) {
      run.asked++;
      if (m) run.good++;
      if (!s.free) P.grade(d,x.id,m,day);
    }
    // What was forgotten is carved once more before the end.
    if (!m && (s.tries || 0) < 2) run.queue.push({...s, again:true, tries:(s.tries || 0) + 1});
    if (!s.free) {pay(); save();}
    next();
  }

  // An event with three ways out. The answer is explained by what happens, and the lesson stands below it.
  function happen(x, q, ask, done, hide = false) {
    const options = el('div','wisdomOptions'), note = el('div','wisdomAfter'), go = button('primary',hide ? 'Dersi göster' : 'Devam',() => done(right));
    let right = false;
    go.hidden = true;
    note.setAttribute('aria-live','polite');
    options.append(...P.shuffled(q.o.map((text, i) => ({text, ok:!i})),day + q.s).map(o => {
      const b = button('wisdomOption',o.text,() => {
        right = o.ok;
        for (const other of options.children) {other.disabled = true; if (other.ok) other.classList.add('right');}
        if (!right) b.classList.add('wrong');
        knock(right);
        note.replaceChildren(...[el('p','wisdomVerdict ' + (right ? 'good' : 'bad'),el('b','',right ? 'Doğru. ' : 'Yanlış. '),q.y),hide ? null : stone(x,{depth:depthOf(x), cls:'mini', notches:false}),
          !hide && q === x.q[2] ? el('p','wisdomHint','Bu, dersin geçmediği yerdi. Kural ezberlemek yetmez, nerede duracağını da bil.') : null].filter(Boolean));
        go.hidden = false;
        go.focus({preventScroll:true});
        note.scrollIntoView({block:'nearest', behavior:reduce.matches ? 'auto' : 'smooth'});
      });
      b.ok = o.ok;
      return b;
    }));
    paint(hide ? 'Önce sen karar ver' : 'Başına geldi',[el('h2','wisdomEvent',q.s),el('p','wisdomAsk',ask),options,note],[go]);
  }
  // 1. A decision before the lesson. Even a wrong one makes the answer stick.
  const guess = x => happen(x,x.q[0],'Sen olsan?',() => show(x),true);
  // 2. The lesson itself.
  function show(x) {
    paint(x.own ? 'Senin dersin' : W.groups[x.g],[stone(x,{cls:'fresh'}),explain(x)],[
      button('primary','Taşa kazı',() => carve(x,'Şimdi kendin kazı',() => learned(x),'new')),
      x.own ? null : button('phraseQuiet','Katılmıyorum, atla',() => {
        P.skip(data(),x.id,day);
        save();
        const other = P.nextNew(data());
        run.queue.splice(run.i,1,...(other ? [{type:'new', id:other.id}] : []));
        toast('Atladım. Listeden geri alabilirsin.');
        step();
      })]);
  }
  // 3. The sentence with holes in it. Every right word is cut into the stone.
  function carve(x, kicker, done, mode = '') {
    const teaching = mode === 'new';
    const {right, all} = P.tiles(x,day), slab = stone(x,{gaps:true, depth:teaching ? 0 : depthOf(x), notches:false, cls:'work'}), gaps = [...slab.querySelectorAll('.gap')], words = P.parts(x).filter(p => p.k !== undefined);
    const note = el('p','wisdomNote'), go = button('primary','Devam',() => done(misses ? misses > 1 ? 0 : 1 : 2)), help = button('phraseQuiet','Hatırlamıyorum, göster',() => {misses = 2; while (at < right.length) cut(); finishCut();});
    let at = 0, misses = 0;
    note.setAttribute('role','status');
    go.hidden = true;
    const aim = () => gaps.forEach((g, i) => g.classList.toggle('now',i === at));
    function cut() {
      const g = gaps[at];
      g.className = 'key cut';
      g.removeAttribute('aria-label');
      g.textContent = words[at].t;
      at++;
      aim();
    }
    function finishCut() {
      pool.hidden = help.hidden = true;
      go.hidden = false;
      note.textContent = misses > 1 && !mode ? 'Yarın yine sorulacak. Bir kez sesli oku.' : 'Bir kez sesli oku.';
      note.className = 'wisdomNote good';
      go.focus({preventScroll:true});
    }
    const pool = el('div','wisdomTiles',all.map(w => {
      const b = button('wisdomTile',w,() => {
        if (w === right[at]) {
          b.disabled = true;
          knock();
          cut();
          note.textContent = '';
          if (at === right.length) finishCut();
          return;
        }
        misses++;
        knock(false);
        note.textContent = right.includes(w) ? 'O kelime var ama burası değil.' : 'O değil.';
        b.classList.remove('no');
        void b.offsetWidth;
        b.classList.add('no');
      });
      return b;
    }));
    aim();
    paint(kicker,[slab,pool,note],[go,teaching ? null : help],'carving');
  }
  // 4. An own memory. What belongs to oneself is remembered best, and it becomes the question of the next times.
  function learned(x) {
    const d = data();
    if (!P.seen(d,x.id)) {P.learn(d,x.id,day); run.learned.push(x.id);}
    pay();
    save();
    if (d.mine[x.id]) return next();
    const box = memo('Örneğin: 300 liraya kulaklık aldım, ikinci gün bozuldu.',300);
    paint('Son adım',[el('h2','wisdomEvent','Bunu sen nerede yaşadın?'),el('p','wisdomAsk','Bir iki cümle yeter. Sonraki sorular buradan gelecek: kendi olayın, benim uydurduğumdan daha çok iz bırakır.'),box],[
      button('primary','Kaydet',() => {const text = box.value.trim(); if (!text) return box.focus(); data().mine[x.id] = text; save(); next();}),
      button('phraseQuiet','Aklıma gelen yok',next)]);
  }
  function memo(hint, max, value = '') {
    const box = el('textarea','wisdomMemo');
    Object.assign(box,{rows:4, maxLength:max, placeholder:hint, value});
    box.setAttribute('aria-label','Ne oldu?');
    return box;
  }

  // From memory. The user is the judge: nobody else hears what was said.
  // The own memory asks most of the time, once it is the general moment: the lesson has to hold for both.
  function say(x, s) {
    const own = look().cards[x.id].s === 3 && x.c ? '' : look().mine[x.id], ask = own ? [el('p','phraseKicker','Bunu sen yazdın'),el('blockquote','wisdomMine',own),el('h2','wisdomEvent','O gün kendine ne demen gerekirdi?')] : [el('h2','wisdomEvent',x.c + '…'),el('p','wisdomAsk','Kendine ne diyorsun?')];
    const blank = el('div','stone back','?');
    blank.setAttribute('aria-hidden','true');
    paint(own ? '' : 'Ezberden',[ask,blank,el('p','wisdomHint','Önce sesli söyle, sonra taşı çevir.')],[button('primary','Taşı çevir',() => {
      const card = look().cards[x.id], grade = (m, name) => {const b = button('wisdomGrade g' + m,'',() => marked(x,s,m)); b.append(el('b','',name),s.free ? '' : el('small','',P.gapText(P.after(card,m).gap))); return b;};
      knock();
      paint('Ders buydu',[stone(x,{depth:card.s, cls:'turned'}),section(x.c ? x.c : 'O an',x.a,'do')],[el('div','wisdomGrades',grade(0,'Bilemedim'),grade(1,'Zorlandım'),grade(2,'Bildim'))]);
    })]);
  }

  function ending() {
    const d = data(), x = run.learned.length && P.item(d,run.learned.at(-1)), {paid, items, before, asked, good, free} = run, level = totals().level, all = P.active(d), body = [];
    if (x) body.push(el('h2','wisdomEvent','Taşa yazıldı'),stone(x),el('p','wisdomAsk','Şimdilik tebeşir gibi, silinir. Yarın sorduğumda hatırlarsan derinleşmeye başlar.'));
    else body.push(el('h2','wisdomEvent',asked ? `${asked} dersten ${good} tanesi aklında` : 'Bugünlük bitti'),asked > good && !free ? el('p','wisdomAsk','Kalanı yarın yine soracağım.') : null);
    body.push(el('div','wisdomSums',tile(all.length,'taş'),tile(all.filter(([, c]) => c.s >= P.DONE).length,'kazınan'),paid ? tile('+' + paid.g,'altın, +' + paid.x + ' XP') : null));
    const left = P.waiting(d,day).length, t = d.days[day] || {n:0};
    if (left) body.push(el('p','wisdomHint',`${left} ders daha sırada. Bugün bitirmek zorunda değilsin.`));
    const more = run.whole && t.n < P.NEW_PER_DAY && P.nextNew(d);
    run = null;
    paint('',body.filter(Boolean),[button('primary','Tamam',() => dialog.close()),more ? button('phraseQuiet','Bir ders daha',() => lesson('',true)) : null]);
    if (paid) {
      effects(null,true);
      if (level > before) items.length ? celebrate(items) : levelFlash(level);
    }
  }
  const tile = (n, name) => el('span','',el('b','',String(n)),name);

  /* One stone. */
  function open(x) {
    run = null;
    const d = look(), card = d.cards[x.id], has = card && !card.k, body = [stone(x,{depth:has ? card.s : 0, notches:has})], actions = [];
    if (has) body.push(el('p','wisdomState',depths[card.s] + ' · ' + (card.d <= day ? 'bugün sorulacak' : shortDate(card.d) + ' günü sorulacak')));
    body.push(...explain(x));
    if (has) {
      const own = d.mine[x.id], lives = P.lives(d,x.id);
      body.push(el('div','wisdomPart mine',el('b','','Senin olayın'),el('p','',own || 'Henüz yazmadın.'),button('wisdomLink',own ? 'Değiştir' : 'Yaz',() => remember(x))));
      if (lives.length) body.push(el('div','wisdomPart',el('b','',`Hayatta: ${lives.filter(l => l.k).length} kez uyguladın, ${lives.filter(l => !l.k).length} kez düştün`),
        el('ul','wisdomLives',lives.slice(-5).reverse().map(l => el('li',l.k ? 'used' : 'fell',el('span','',shortDate(l.d)),l.t || (l.k ? 'Uyguladın' : 'Yine düştün'))))));
      actions.push(el('div','wisdomPair',button('secondary','Uyguladım',() => live(x,1)),button('secondary fell','Yine düştüm',() => live(x,0))),
        card.d > day ? button('phraseQuiet','Bugün sor',() => {P.again(data(),x.id,day); save(); toast('Bugünkü sorulara eklendi.'); open(x);}) : null);
    } else {
      const can = (d.days[day]?.n || 0) < P.NEW_PER_DAY || x.own;
      actions.push(button('primary',can ? 'Bunu şimdi kazı' : 'Yarının dersi bu olsun',() => {
        const e = data();
        delete e.cards[x.id];
        e.next = x.id;
        save();
        if (can) return lesson(x.id);
        dialog.close();
        toast('Yarının dersi bu olacak.');
      }));
    }
    if (x.own) actions.push(el('div','wisdomPair',button('phraseQuiet','Düzenle',() => {dialog.close(); edit(x.id);}),button('phraseQuiet','Sil',() => ask('Bu ders silinsin mi?',P.plain(x),'Sil',() => {P.forget(data(),x.id); save(); dialog.close(); toast('Silindi');}))));
    paint('',body.filter(Boolean),actions,'single');
    if (!dialog.open) dialog.showModal();
  }
  function remember(x) {
    const box = memo('Ne oldu, sonunda ne kaybettin ya da kazandın?',300,look().mine[x.id] || '');
    paint('',[el('h2','wisdomEvent','Bunu sen nerede yaşadın?'),stone(x,{depth:depthOf(x), cls:'mini', notches:false}),box],[
      button('primary','Kaydet',() => {const text = box.value.trim(), d = data(); if (text) d.mine[x.id] = text; else delete d.mine[x.id]; save(); open(x);}),button('phraseQuiet','Vazgeç',() => open(x))]);
    box.focus();
  }
  // Used or fallen for again. The second one sends the lesson back to its first day.
  function live(x, k) {
    const box = memo(k ? 'Örneğin: kapora istediler, göndermedim.' : 'Örneğin: yine ucuz diye aldım, pil yarım gün gitmiyor.',200);
    paint('',[el('h2','wisdomEvent',k ? 'Nerede işine yaradı?' : 'Ne oldu?'),stone(x,{depth:depthOf(x), cls:'mini', notches:false}),el('p','wisdomAsk',k ? 'Yazmak zorunda değilsin.' : 'Cümleyi bilmek yetmemiş. Ders ilk basamağa döner ve yarın sorulur.'),box],[
      button('primary','Kaydet',() => {
        const text = box.value.trim();
        P.lived(data(),{id:makeId(), l:x.id, d:day, k, ...(text ? {t:text} : {})});
        save();
        toast(k ? 'Yazıldı. Asıl kazınma bu.' : 'Yazıldı. Yarın baştan.');
        open(x);
      }),button('phraseQuiet','Vazgeç',() => open(x))]);
    box.focus();
  }

  /* The card on Bugün: what is waiting, afterwards the sentence of the day. */
  function card() {
    const d = look(), done = P.finished(d,day), t = d.days[day], due = P.due(d,day).length, fresh = !t?.n && P.nextNew(d), open = !done && Boolean(due || fresh || t), line = open ? null : P.ofDay(d,day);
    $('wisdomCard').classList.toggle('carved',Boolean(line));
    $('wisdomCardText').textContent = line ? P.plain(line) : 'Fikirsel dersler';
    $('wisdomCardLine').textContent = line ? 'Bugünün dersi' : sums(fresh,due) || 'Bugünkünü bitir';
    $('wisdomCardGo').hidden = !open;
  }
  const sums = (fresh, due) => [fresh ? '1 yeni ders' : '', due ? due + ' soru' : ''].filter(Boolean).join(', ');
  $('wisdomCardGo').onclick = () => lesson();

  /* The page. */
  const view = {tab:'mine', all:false};
  function page() {
    if ($('wisdom').hidden) return;
    const d = look(), all = P.active(d), t = d.days[day], done = P.finished(d,day), due = P.due(d,day).length, fresh = !t?.n && P.nextNew(d), later = P.later(d,day);
    $('wisdomSums').replaceChildren(tile(all.length,'taş'),tile(all.filter(([, c]) => c.s >= P.DONE).length,'kazınan'),tile(d.log.filter(x => x.k).length,'uyguladığın'),tile(d.log.filter(x => !x.k).length,'yine düştüğün'));
    $('wisdomStart').hidden = !due && !fresh && (done || !t);
    $('wisdomStart').textContent = done && due ? `${due} soru daha` : 'Başla';
    $('wisdomExtra').hidden = !done || (t?.n || 0) >= P.NEW_PER_DAY || !P.nextNew(d);
    $('wisdomMix').hidden = all.length < 3;
    $('wisdomNext').textContent = due || fresh ? 'Bugün: ' + sums(fresh,due) + '.' :
      'Bugünlük bitti.' + (later ? ' Sıradaki soru: ' + shortDate(later) + '.' : '');
    for (const b of $('wisdomTabs').children) b.setAttribute('aria-pressed',String(b.dataset.tab === view.tab));
    wall();
  }
  function wall() {
    const d = look(), box = $('wisdomList');
    box.className = view.tab === 'mine' ? 'wisdomWall' : 'wisdomRows';
    if (view.tab === 'mine') {
      // The newest first: those are the ones one still looks for.
      const list = P.active(d).sort(([, a],[, b]) => b.a.localeCompare(a.a)).map(([id]) => P.item(d,id)), shown = view.all || list.length < 17 ? list : list.slice(0,12);
      box.replaceChildren(...shown.map(x => {const b = button('wisdomStone','',() => open(x)); b.append(stone(x,{depth:depthOf(x), cls:'slab'})); return b;}));
      $('wisdomEmpty').hidden = list.length > 0;
      $('wisdomMore').hidden = list.length <= shown.length;
      $('wisdomMore').textContent = `Hepsini göster (${list.length})`;
      return;
    }
    const rest = [...d.own.map(o => P.item(d,o.id)),...W.all].filter(x => !P.seen(d,x.id) || d.cards[x.id].k), names = {own:'Kendi yazdıkların', ...W.groups}, up = P.nextNew(d)?.id;
    box.replaceChildren(...Object.entries(names).flatMap(([g, name]) => {
      const list = rest.filter(x => x.g === g);
      return !list.length ? [] : [el('h3','',name),...list.map(x => {const b = button('wisdomRow','',() => open(x)); b.append(el('span','',P.plain(x)),el('small','',d.cards[x.id]?.k ? 'Atladın' : x.id === up ? 'Sıradaki' : '')); return b;})];
    }));
    $('wisdomEmpty').hidden = true;
    $('wisdomMore').hidden = true;
    if (!rest.length) box.append(el('p','recordHint','Listedeki derslerin hepsini kazıdın. Yenilerini sen yaz.'));
  }

  /* Own lessons. */
  let editing = '';
  const fields = {t:'wisdomT', c:'wisdomC', a:'wisdomA', l:'wisdomL'};
  function warn() {
    const word = P.absolute($('wisdomT').value);
    $('wisdomWarn').hidden = !word || Boolean($('wisdomL').value.trim());
    $('wisdomWarn').textContent = word ? `“${word[0].toLocaleUpperCase('tr-TR') + word.slice(1)}” dedin. Tekrarlanan cümle yanlış olsa da doğru gelmeye başlar, o yüzden nerede geçmediğini de yaz.` : '';
  }
  function reset() {
    editing = '';
    $('wisdomForm').reset();
    $('wisdomSave').textContent = 'Kaydet ve kazı';
    $('wisdomMineLabel').hidden = false;
    warn();
  }
  function edit(id) {
    const x = look().own.find(o => o.id === id);
    if (!x) return;
    editing = id;
    for (const [key, field] of Object.entries(fields)) $(field).value = x[key] || '';
    $('wisdomMineLabel').hidden = true;
    $('wisdomSave').textContent = 'Kaydet';
    $('wisdomAdd').open = true;
    warn();
    $('wisdomT').focus();
  }
  $('wisdomForm').onsubmit = e => {
    e.preventDefault();
    const entry = P.ownEntry({id:editing || 'own-' + Date.now().toString(36), ...Object.fromEntries(Object.entries(fields).map(([key, field]) => [key,$(field).value]))}), d = data(), memory = $('wisdomM').value.trim(), old = editing;
    if (!entry) return $('wisdomT').focus();
    const at = d.own.findIndex(x => x.id === entry.id);
    if (at < 0) d.own.push(entry); else d.own[at] = entry;
    if (!old && memory) d.mine[entry.id] = memory.slice(0,300);
    reset();
    $('wisdomAdd').open = false;
    save();
    if (old) toast('Kaydedildi'); else lesson(entry.id);
  };
  $('wisdomT').oninput = $('wisdomL').oninput = warn;
  $('wisdomAdd').ontoggle = () => {if (!$('wisdomAdd').open && editing) reset();};

  for (const b of $('wisdomTabs').children) b.onclick = () => {view.tab = b.dataset.tab; page();};
  $('wisdomMore').onclick = () => {view.all = true; wall();};
  $('wisdomStart').onclick = () => lesson();
  $('wisdomExtra').onclick = () => lesson('',true);
  $('wisdomMix').onclick = practice;
  const draw = () => {card(); page();};
  $('wisdomClose').onclick = () => dialog.close();
  dialog.addEventListener('close',() => {run = null; $('wisdomBody').replaceChildren(); $('wisdomActions').replaceChildren(); draw();});
  addEventListener('questrender',draw);
  addEventListener('hashchange',draw);
  draw();
})();
