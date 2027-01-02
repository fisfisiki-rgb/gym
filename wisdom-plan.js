'use strict';

// “Fikirsel dersler”: what is asked when, and in which form. No page and no clock in here, so that a year can be tried out in a test.
const WisdomPlan = (() => {
  // Days until the next question after each right answer. After the last one the lesson is carved, and looked at twice a year.
  const GAPS = [1,3,7,21,60], DONE = GAPS.length, LATER = 180, NEW_PER_DAY = 2, REWARD = {x:5, g:5}, LOG = 400;
  // The sentence with gaps, the sentence from memory, or an event in which it has to be used.
  const FORMS = ['gap','say','case','say','case','say'];
  const plus = (day, n) => new Date(Date.parse(day + 'T12:00Z') + n * 864e5).toISOString().slice(0,10);
  const validDay = v => typeof v === 'string' && /^\d{4}-\d\d-\d\d$/.test(v) && !Number.isNaN(Date.parse(v + 'T12:00Z')) && plus(v,0) === v;
  const fresh = () => ({cards:{}, days:{}, own:[], mine:{}, log:[]});
  const words = () => typeof WisdomWords !== 'undefined' ? WisdomWords : require('./wisdom-words.js');
  const lower = text => text.toLocaleLowerCase('tr-TR');
  const bare = w => w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu,'');
  function mix(text) {
    let h = 2166136261;
    for (const c of text) h = Math.imul(h ^ c.charCodeAt(0),16777619);
    h = Math.imul(h ^ h >>> 16,2246822507);
    h = Math.imul(h ^ h >>> 13,3266489909);
    return (h ^ h >>> 16) >>> 0;
  }
  const shuffled = (list, seed) => list.map((x, i) => [mix(seed + ':' + i),x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);

  // The words of an own sentence that carry it: the longest ones, without the small change of the language.
  const small = new Set('bir bu şu o ve veya ya da de ki mi mı mu mü ile için gibi daha çok en her hiç ama eğer sen ben biz siz seni beni sana bana kendi kendine ne nasıl neden diye olan olur olmaz var yok değil değildir sonra önce kadar göre şey şeyi şeyin zaman asla kesin kesinlikle'.split(' '));
  function mark(text) {
    if (/\*[^*]+\*/.test(text)) return text;
    const found = [...text.matchAll(/[\p{L}\p{N}]+(?:[’'][\p{L}]+)?/gu)].map(m => ({w:m[0], at:m.index}));
    const once = list => list.filter((x, i) => list.findIndex(y => lower(y.w) === lower(x.w)) === i);
    const strong = once(found.filter(x => x.w.length > 3 && !small.has(lower(x.w)))), pool = strong.length ? strong : once(found);
    const keys = pool.sort((a, b) => b.w.length - a.w.length || a.at - b.at).slice(0,found.length > 7 ? 3 : 2).sort((a, b) => b.at - a.at);
    return keys.reduce((t, k) => t.slice(0,k.at) + '*' + k.w + '*' + t.slice(k.at + k.w.length),text);
  }
  // An own lesson has no events. What the user wrote about it takes their place.
  const ownItem = x => ({id:x.id, g:'own', t:mark(x.t), w:'', c:x.c || '', a:x.a || '', l:x.l || '', q:[], own:true});
  const item = (data, id) => words().byId.get(id) || data.own.filter(x => x.id === id).map(ownItem)[0] || null;
  const plain = x => x.t.replace(/\*/g,'');
  // The sentence in pieces; k numbers the words that can be asked.
  const parts = x => {let k = 0; return x.t.split('*').map((t, i) => i % 2 ? {t, k:k++} : {t}).filter(p => p.t);};
  const keys = x => parts(x).filter(p => p.k !== undefined).map(p => lower(bare(p.t)));
  const strays = ['dinleme','bekle','ucuz','yalan','zaman','para','söz','sabır','yavaş','kolay'];
  function tiles(x, seed = '') {
    const right = keys(x), other = [...new Set(words().all.filter(y => y.id !== x.id && (y.g === x.g || x.own)).flatMap(keys).concat(strays))].filter(w => !right.includes(w) && !lower(plain(x)).includes(w));
    return {right, all:shuffled([...right,...shuffled(other,seed + x.id).slice(0,right.length > 2 ? 3 : 4)],seed + x.id + 'tiles')};
  }

  const seen = (data, id) => Object.hasOwn(data.cards,id);
  const teachable = data => [...data.own.map(ownItem),...words().all];
  function nextNew(data) {
    if (data.next && !seen(data,data.next) && item(data,data.next)) return item(data,data.next);
    return teachable(data).find(x => !seen(data,x.id)) || null;
  }
  const active = data => Object.entries(data.cards).filter(([id, c]) => !c.k && item(data,id));
  const waiting = (data, day) => active(data).filter(([, c]) => c.d <= day);
  // Five at most, so that it stays short. A longer queue lets a few more in, or it would never shrink.
  const room = n => Math.min(n,12,n <= 5 ? 5 : 5 + Math.ceil((n - 5) / 4));
  const due = (data, day) => {const all = waiting(data,day); return all.sort(([a, x],[b, y]) => x.s - y.s || x.d.localeCompare(y.d) || a.localeCompare(b)).slice(0,room(all.length)).map(([id]) => item(data,id));};
  const later = (data, day) => active(data).map(([, c]) => c.d).filter(d => d > day).sort()[0] || '';
  const today = (data, day) => data.days[day] ||= {n:0, r:0, g:0};

  function form(data, x) {
    const card = data.cards[x.id] || {s:0, n:0}, f = card.s >= DONE && card.n % 2 && x.q.length ? 'case' : FORMS[card.s];
    if (f === 'case' && !x.q.length || f === 'say' && !x.c && !data.mine[x.id]) return x.c || data.mine[x.id] ? 'say' : 'gap';
    return f;
  }
  // One event asks for the lesson in another place, one is its exception. Half of the lessons start with the exception:
  // nobody should be able to tell from the order which one this is.
  const event = (data, x) => x.q[1 + (mix(x.id) + (data.cards[x.id]?.s > 2 ? 1 : 0)) % 2];

  function learn(data, id, day) {
    data.cards[id] = {s:0, d:plus(day,GAPS[0]), a:day, n:0, f:0};
    if (data.next === id) delete data.next;
    Object.assign(today(data,day),{n:today(data,day).n + 1, id});
  }
  function skip(data, id, day) {
    data.cards[id] = {s:0, d:day, a:day, n:0, f:0, k:1};
    if (data.next === id) delete data.next;
  }
  // 0 forgot, 1 with difficulty, 2 knew it.
  function after(card, mark) {
    if (!mark) return {s:Math.max(0,card.s - 2), gap:1};
    const gap = s => GAPS[s] ?? LATER;
    if (mark === 1) return {s:card.s, gap:Math.max(1,Math.round(gap(card.s) / 2))};
    const s = Math.min(DONE,card.s + 1);
    return {s, gap:gap(s)};
  }
  function grade(data, id, mark, day) {
    const card = data.cards[id], next = after(card,mark);
    Object.assign(card,{s:next.s, d:plus(day,next.gap), n:card.n + 1, f:card.f + (mark ? 0 : 1)});
    const t = today(data,day);
    t.r++;
    if (mark) t.g++;
    return card;
  }
  const again = (data, id, day) => {data.cards[id].d = day; delete data.cards[id].k;};
  // What happened outside. Who fell for it again starts from the beginning: knowing the sentence was not enough.
  function lived(data, entry) {
    data.log.push(entry);
    if (data.log.length > LOG) data.log.splice(0,data.log.length - LOG);
    const card = data.cards[entry.l];
    if (card && !entry.k) Object.assign(card,{s:0, d:plus(entry.d,1)});
  }
  const lives = (data, id) => data.log.filter(x => x.l === id);
  function forget(data, id) {
    data.own = data.own.filter(x => x.id !== id);
    data.log = data.log.filter(x => x.l !== id);
    delete data.cards[id];
    delete data.mine[id];
    if (data.next === id) delete data.next;
  }
  const gapText = n => n === 1 ? 'yarın' : n < 14 ? n + ' gün sonra' : n < 60 ? Math.round(n / 7) + ' hafta sonra' : Math.round(n / 30) + ' ay sonra';
  const practice = (data, seed) => shuffled(active(data).map(([id]) => item(data,id)),seed).slice(0,3);

  const finished = (data, day) => Boolean(data?.days[day]?.x);
  // Once a day. The amounts are written down, so a later change of prices does not touch the past.
  function finish(data, day) {
    const t = today(data,day);
    if (t.x || !t.n && !t.r) return null;
    Object.assign(t,{x:REWARD.x, c:REWARD.g});
    return REWARD;
  }
  const earned = data => Object.values(data?.days || {}).reduce((sum, t) => ({xp:sum.xp + (t.x || 0), gold:sum.gold + (t.c || 0)}),{xp:0, gold:0});
  // A word like these makes a lesson too big. Said often enough, even a wrong sentence starts to feel true.
  const absolute = text => lower(text).match(/(?:^|[^\p{L}])(her zaman|hiçbir zaman|hiçbir|hiç kimse|herkes|hep|asla|kesin|kesinlikle|daima|mutlaka)(?=$|[^\p{L}])/u)?.[1] || '';

  // The sentence to show on a day: the one learned on it, else one of the stones in turn.
  function ofDay(data, day) {
    const own = item(data,data.days[day]?.id), all = active(data);
    return own || all.length && item(data,all[mix(day) % all.length][0]) || null;
  }

  // For backups from anywhere: only what makes sense gets through.
  const whole = (v, max) => Number.isInteger(v) && v >= 0 ? Math.min(v,max) : 0;
  const line = (v, max) => typeof v === 'string' ? v.replace(/[\s\u0000-\u001f\u007f]+/g,' ').trim().slice(0,max) : '';
  const isObject = v => !!v && typeof v === 'object' && !Array.isArray(v);
  const LIMITS = {t:120, c:120, a:160, l:240};
  // The stars belong to the marked words.
  function ownEntry(raw) {
    const x = {id:raw.id};
    for (const [key, max] of Object.entries(LIMITS)) {const v = line(raw[key],max).replace(/\*/g,''); if (v) x[key] = v;}
    return x.t && bare(x.t) ? x : null;
  }
  function clean(raw) {
    if (!isObject(raw)) return null;
    const data = fresh();
    for (const x of (Array.isArray(raw.own) ? raw.own : []).slice(0,300)) {
      const o = isObject(x) && /^own-[a-z0-9]{1,20}$/.test(x.id) && !data.own.some(y => y.id === x.id) && ownEntry(x);
      if (o) data.own.push(o);
    }
    for (const [id, c] of Object.entries(isObject(raw.cards) ? raw.cards : {})) {
      if (!isObject(c) || !item(data,id) || !validDay(c.d) || !validDay(c.a)) continue;
      data.cards[id] = {s:whole(c.s,DONE), d:c.d, a:c.a, n:whole(c.n,1e5), f:whole(c.f,1e5), ...(c.k ? {k:1} : {})};
    }
    for (const [day, t] of Object.entries(isObject(raw.days) ? raw.days : {})) {
      if (!validDay(day) || !isObject(t)) continue;
      const d = {n:whole(t.n,99), r:whole(t.r,999), g:whole(t.g,999)};
      if (t.x) Object.assign(d,{x:whole(t.x,REWARD.x), c:whole(t.c,REWARD.g)});
      if (typeof t.id === 'string' && item(data,t.id)) d.id = t.id;
      if (d.n || d.r) data.days[day] = d;
    }
    for (const [id, text] of Object.entries(isObject(raw.mine) ? raw.mine : {})) if (item(data,id) && line(text,300)) data.mine[id] = line(text,300);
    for (const x of (Array.isArray(raw.log) ? raw.log : []).slice(-LOG)) {
      if (!isObject(x) || !line(x.id,60) || typeof x.l !== 'string' || !item(data,x.l) || !validDay(x.d) || data.log.some(y => y.id === x.id)) continue;
      data.log.push({id:line(x.id,60), l:x.l, d:x.d, k:x.k ? 1 : 0, ...(line(x.t,200) ? {t:line(x.t,200)} : {})});
    }
    if (typeof raw.next === 'string' && item(data,raw.next) && !seen(data,raw.next)) data.next = raw.next;
    return Object.keys(data.cards).length || Object.keys(data.days).length || data.own.length || data.next ? data : null;
  }
  return {GAPS, DONE, LATER, NEW_PER_DAY, REWARD, LIMITS, plus, fresh, item, plain, parts, keys, mark, tiles, shuffled, seen, nextNew, active, waiting, due, later, form, event, learn, skip, after, grade, again,
    lived, lives, forget, gapText, practice, finished, finish, earned, ofDay, absolute, ownEntry, clean};
})();
if (typeof module !== 'undefined') module.exports = WisdomPlan;
