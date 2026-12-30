'use strict';

// What is asked when. No page and no clock in here, so that a year of lessons can be tried out in a test.
const EnglishPlan = (() => {
  // Days until the next question after each right answer. Kim & Webb 2022: later is better for what should last;
  // Cepeda et al. 2008: the longer it should last, the wider the gap.
  const GAPS = [1,4,12,35,100], DONE = GAPS.length, NEW_PER_DAY = 2, REWARD = {x:15, g:10};
  const plus = (day, n) => new Date(Date.parse(day + 'T12:00Z') + n * 864e5).toISOString().slice(0,10);
  const validDay = v => typeof v === 'string' && /^\d{4}-\d\d-\d\d$/.test(v) && !Number.isNaN(Date.parse(v + 'T12:00Z')) && plus(v,0) === v;
  const fresh = () => ({cards:{}, days:{}, own:[]});
  const words = () => typeof EnglishWords !== 'undefined' ? EnglishWords : require('./english-words.js');

  // A phrase of mine looks like the others, only without the lesson around it.
  const ownItem = x => ({id:x.id, group:'own', tr:x.tr, en:x.en, plain:x.en, tone:'h', sit:x.when || 'Bunu kendin ekledin: söylemek isteyip söyleyemediğin bir an.', cue:'', no:'', why:'', alt:[], pic:'rays / - / happy point / bulb@l', own:true});
  const item = (data, id) => words().byId.get(id) || data.own.filter(x => x.id === id).map(ownItem)[0] || null;
  const teachable = data => [...data.own.filter(x => x.en).map(ownItem), ...words().all];
  const seen = (data, id) => Object.hasOwn(data.cards,id);
  // The next new one: picked by hand, then my own, then the list.
  function nextNew(data) {
    if (data.next && !seen(data,data.next) && item(data,data.next)?.en) return item(data,data.next);
    return teachable(data).find(x => !seen(data,x.id)) || null;
  }
  const waiting = (data, day) => Object.entries(data.cards).filter(([id, c]) => c.s < DONE && c.d <= day && item(data,id));
  // Six at most, so that the lesson stays short. A longer queue lets a few more in, or it would never shrink.
  const room = n => Math.min(n,14,n <= 6 ? 6 : 6 + Math.ceil((n - 6) / 4));
  // The youngest first: they are the ones about to be forgotten.
  const due = (data, day) => waiting(data,day).sort(([a, x],[b, y]) => x.s - y.s || x.d.localeCompare(y.d) || a.localeCompare(b)).slice(0,room(waiting(data,day).length)).map(([id]) => item(data,id));
  const today = (data, day) => data.days[day] ||= {n:0, r:0, g:0};

  function learn(data, id, day) {
    data.cards[id] = {s:0, d:plus(day,GAPS[0]), a:day, n:0, f:0, u:0};
    if (data.next === id) delete data.next;
    today(data,day).n++;
    today(data,day).id = id;
  }
  function known(data, id, day) {
    data.cards[id] = {s:DONE, d:day, a:day, n:0, f:0, u:0, k:1};
    if (data.next === id) delete data.next;
  }
  // 0 forgot, 1 with difficulty, 2 knew it.
  function after(card, mark) {
    if (!mark) return {s:0, gap:GAPS[0]};
    if (mark === 1) return {s:card.s, gap:Math.max(1,Math.round(GAPS[card.s] / 2))};
    return {s:card.s + 1, gap:GAPS[card.s + 1] || 0};
  }
  function grade(data, id, mark, day) {
    const card = data.cards[id], next = after(card,mark);
    card.s = next.s;
    card.d = plus(day,next.gap);
    card.n++;
    if (!mark) card.f++;
    const t = today(data,day);
    t.r++;
    if (mark) t.g++;
    return card;
  }
  const again = (data, id, day) => {Object.assign(data.cards[id],{s:0, d:day}); delete data.cards[id].k;};
  const gapText = n => !n ? 'yerleşti' : n === 1 ? 'yarın' : n < 14 ? n + ' gün sonra' : n < 60 ? Math.round(n / 7) + ' hafta sonra' : Math.round(n / 30) + ' ay sonra';
  // The lesson is a duty, so there must always be one: with nothing new and nothing due, three old ones come back.
  function mix(text) {
    let h = 2166136261;
    for (const c of text) h = Math.imul(h ^ c.charCodeAt(0),16777619);
    return (h ^ h >>> 15) >>> 0;
  }
  const practice = (data, day) => Object.keys(data.cards).filter(id => item(data,id)).sort((a, b) => mix(day + a) - mix(day + b)).slice(0,3).map(id => item(data,id));
  function practised(data, mark, day) {
    const t = today(data,day);
    t.r++;
    if (mark) t.g++;
  }
  // x and c: the lesson paid by itself. e: it is over and the task on the list paid.
  const finished = (data, day) => Boolean(data?.days[day]?.x || data?.days[day]?.e);
  // Once a day, for finishing. The amounts are written down, so a later change of prices does not touch the past.
  function finish(data, day, pay = true) {
    const t = today(data,day);
    if (finished(data,day) || !t.n && !t.r) return null;
    if (!pay) t.e = 1;
    else Object.assign(t,{x:REWARD.x, c:REWARD.g});
    return REWARD;
  }
  function streak(data, day) {
    let n = 0, d = finished(data,day) ? day : plus(day,-1);
    while (finished(data,d)) {n++; d = plus(d,-1);}
    return n;
  }
  const learned = data => Object.entries(data.cards).filter(([id, c]) => !c.k && item(data,id));
  const minutes = (fresh, reviews) => Math.max(1,Math.round((fresh * 45 + reviews * 10) / 60));

  // The phrase cut into words, mixed with a few that do not belong.
  const bare = w => w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu,'');
  const split = text => text.split(/\s+/).map(bare).filter(Boolean);
  const label = w => /^I($|’)/.test(w) ? w : w.toLowerCase();
  const strays = ['make','of','to','on','it','for','up','get','with','at','is','take','the','do'];
  function tiles(x, random = Math.random) {
    const right = split(x.plain).map(label), pool = [...split(x.no || '').map(label), ...strays].filter(w => !right.includes(w) && w.length < 12);
    const extra = [];
    while (extra.length < (right.length < 3 ? 3 : 2) && pool.length) {
      const w = pool.splice(Math.floor(random() * pool.length),1)[0];
      if (!extra.includes(w)) extra.push(w);
    }
    const all = [...right,...extra];
    for (let i = all.length - 1; i > 0; i--) {const j = Math.floor(random() * (i + 1)); [all[i],all[j]] = [all[j],all[i]];}
    if (all.slice(0,right.length).join(' ') === right.join(' ')) all.push(all.shift());
    return {right, all};
  }

  // Compare what was typed: 'same', 'near', 'other' (another good way) or 'far'.
  const longer = [[/\bcan’?t\b/g,'can not'],[/\bwon’?t\b/g,'will not'],[/n’t\b/g,' not'],[/\bi’m\b/g,'i am'],[/’re\b/g,' are'],[/’ll\b/g,' will'],[/’ve\b/g,' have'],[/\b(it|that|what|here|there|where|who|how)’s\b/g,'$1 is'],[/\blet’s\b/g,'let us'],[/\bgonna\b/g,'going to'],[/\bwanna\b/g,'want to']];
  const plain = text => longer.reduce((t, [a, b]) => t.replace(a,b),text.toLowerCase().replace(/ı/g,'i').replace(/['`‘]/g,'’').replace(/\b(im|dont|didnt|ive|youre|thats|ill|cant|lets|its|whats|doesnt|wasnt|havent|shouldnt)\b/g,w => ({im:'i’m',dont:'don’t',didnt:'didn’t',ive:'i’ve',youre:'you’re',thats:'that’s',ill:'i’ll',cant:'can’t',lets:'let’s',its:'it’s',whats:'what’s',doesnt:'doesn’t',wasnt:'wasn’t',havent:'haven’t',shouldnt:'shouldn’t'})[w])).replace(/[^\p{L}\p{N} ]+/gu,' ').replace(/\s+/g,' ').trim();
  function distance(a, b) {
    let row = Array.from({length:b.length + 1},(_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const next = [i];
      for (let j = 1; j <= b.length; j++) next[j] = Math.min(next[j - 1] + 1,row[j] + 1,row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      row = next;
    }
    return row[b.length];
  }
  function compare(typed, x) {
    const mine = plain(typed), right = plain(x.plain), key = plain((x.en.match(/\*(.+?)\*/) || [null,x.plain])[1]);
    if (!mine) return '';
    if (mine === right) return 'same';
    const near = (a, b) => distance(a,b) <= Math.max(1,Math.floor(b.length * .2));
    if (near(mine,right) || near(mine,key) || (' ' + mine + ' ').includes(' ' + key + ' ')) return 'near';
    return x.alt.some(([en]) => near(mine,plain(en))) ? 'other' : 'far';
  }
  const fold = text => text.toLocaleLowerCase('tr').replace(/[âî]/g,c => ({â:'a',î:'i'})[c]).replace(/[çğıöşü]/g,c => ({ç:'c',ğ:'g',ı:'i',ö:'o',ş:'s',ü:'u'})[c]).replace(/[’'“”".,!?…()]/g,'').trim();
  function search(data, text) {
    const parts = fold(text).split(/\s+/).filter(Boolean), all = [...data.own.map(ownItem),...words().all];
    return !parts.length ? all : all.filter(x => {const hay = fold([x.tr,x.plain,x.sit,...x.alt.flat()].join(' ')); return parts.every(p => hay.includes(p));});
  }

  // For backups from anywhere: only what makes sense gets through.
  const whole = (v, max) => Number.isInteger(v) && v >= 0 ? Math.min(v,max) : 0;
  const line = (v, max) => typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f]+/g,' ').trim().slice(0,max) : '';
  const isObject = v => !!v && typeof v === 'object' && !Array.isArray(v);
  function clean(raw) {
    if (!isObject(raw)) return null;
    const data = fresh();
    for (const x of (Array.isArray(raw.own) ? raw.own : []).slice(0,300)) {
      if (!isObject(x) || !/^own-[a-z0-9]{1,20}$/.test(x.id) || !line(x.tr,120) || data.own.some(o => o.id === x.id)) continue;
      const o = {id:x.id, tr:line(x.tr,120), en:line(x.en,120).replace(/\*/g,'')};
      if (line(x.when,200)) o.when = line(x.when,200);
      data.own.push(o);
    }
    for (const [id, c] of Object.entries(isObject(raw.cards) ? raw.cards : {})) {
      if (!isObject(c) || !item(data,id) || !validDay(c.d) || !validDay(c.a)) continue;
      data.cards[id] = {s:whole(c.s,DONE), d:c.d, a:c.a, n:whole(c.n,1e5), f:whole(c.f,1e5), u:whole(c.u,1e5), ...(c.k ? {k:1} : {})};
    }
    for (const [day, t] of Object.entries(isObject(raw.days) ? raw.days : {})) {
      if (!validDay(day) || !isObject(t)) continue;
      const d = {n:whole(t.n,99), r:whole(t.r,999), g:whole(t.g,999)};
      if (t.x || t.c) Object.assign(d,{x:whole(t.x,REWARD.x), c:whole(t.c,REWARD.g)});
      else if (t.e) d.e = 1;
      if (typeof t.id === 'string' && item(data,t.id)) d.id = t.id;
      if (d.n || d.r) data.days[day] = d;
    }
    if (typeof raw.next === 'string' && item(data,raw.next) && !seen(data,raw.next)) data.next = raw.next;
    return Object.keys(data.cards).length || Object.keys(data.days).length || data.own.length || data.next ? data : null;
  }
  const earned = data => Object.values(data?.days || {}).reduce((sum, t) => ({xp:sum.xp + (t.x || 0), gold:sum.gold + (t.c || 0)}),{xp:0, gold:0});
  return {GAPS, DONE, NEW_PER_DAY, REWARD, plus, fresh, item, seen, nextNew, waiting, due, learn, known, after, grade, again, gapText, practice, practised, finished, finish, streak, learned, minutes, tiles, compare, search, fold, clean, earned};
})();
if (typeof module !== 'undefined') module.exports = EnglishPlan;
