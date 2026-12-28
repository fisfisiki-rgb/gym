'use strict';

// The Napoleon game keeps its own localStorage key. LifeQuest's backups read, check and
// merge that save here, so neither page has to know how the other one stores its data.
const NapoleonSave = (() => {
  const KEY = 'napoleon.sim.v1', KEEP_DAYS = 120;
  const known = {
    cities: ['paris','lyon','brussels','frankfurt','hamburg','berlin','prague','zurich','munich','milan','venice','vienna'],
    maps: ['toulon','italya','misir','austerlitz','rusya','leipzig','waterloo'],
    officers: ['marmont','berthier','lannes','massena','murat','davout','ney','soult'],
    endings: ['prague','elba','supreme','peace','exile','winter','revolt','collapse'],
    phases: ['step','field','cards','event','camp','result','ending'],
    cards: ['sungu','akin','baraj','siper','sahte','gedik','ihtiyat','casus','yuruyus','sancak','karsi','arazi','takip','batarya','hedef','muhafiz'],
    rights: ['devriye','hucum','topcu','akinci','sancak','canta','taze','agirlik','ihtiyat','muhafiz','casus'],
    types: ['inf','cav','art'],
    pillars: ['army','treasury','people','prestige']
  };
  const object = v => Boolean(v) && typeof v === 'object' && !Array.isArray(v);
  const whole = (v, max = 1e6) => Number.isInteger(v) && v >= 0 && v <= max;
  const three = (list, ok) => Array.isArray(list) && list.length === 3 && list.every(ok);
  const texts = list => Array.isArray(list) && list.length <= 500 && list.every(l => object(l) && typeof l.text === 'string');
  const pick = (list, from) => Array.isArray(list) ? from.filter(v => list.includes(v)) : [];
  const deck = list => Array.isArray(list) && list.every(id => known.cards.includes(id)) && new Set(list).size === list.length;
  const numbers = ['bestScore','bestRankIdx','runs','battlesWon','bestWins','hardWins','bestWatch','perfectDays','discipline','marchBest','europeBest','europeHard'];
  const ranks = Array.from({ length:13 },(_,i) => i);
  // Sorted keys, so two devices agree on whether they hold the same save.
  const print = v => JSON.stringify(v,(k,x) => object(x) ? Object.fromEntries(Object.entries(x).sort(([a],[b]) => a < b ? -1 : 1)) : x);

  function validField(f) {
    return object(f) && known.maps.includes(f.map) && object(f.base) && known.types.every(t => Number.isInteger(f.base[t])) &&
      whole(f.round,2) && three(f.order,t => known.types.includes(t)) && new Set(f.order).size === 3 &&
      (f.reserve === null || whole(f.reserve,2)) && Array.isArray(f.history) && f.history.length <= 3 && f.history.length >= f.round &&
      f.history.every(h => object(h) && whole(h.points,4)) &&
      (f.officer == null || known.officers.includes(f.officer)) &&
      (f.rights === undefined || Array.isArray(f.rights) && f.rights.length <= 2 && pick(f.rights,known.rights).length === f.rights.length) &&
      (f.hand === undefined || deck(f.hand) && (f.card == null || object(f.card) && known.cards.includes(f.card.id) && (f.card.at === null || whole(f.card.at,2)))) &&
      (f.waves === undefined || three(f.waves,w => object(w) && whole(w.objective,2) && three(w.enemy,u => object(u) && known.types.includes(u.type) && whole(u.power,99))) &&
        three(f.fog,g => object(g) && whole(g.front,2) && known.types.includes(g.decoy)) && Array.isArray(f.scouted));
  }
  function validRun(r) {
    return object(r) && known.phases.includes(r.phase) && whole(r.chapterIdx,9) && whole(r.stepIdx,9) && whole(r.rankIdx,12) &&
      Number.isFinite(r.year) && whole(r.wins,99) && Number.isFinite(r.score) &&
      object(r.pillars) && known.pillars.every(k => Number.isFinite(r.pillars[k])) &&
      object(r.units) && known.types.every(t => whole(r.units[t])) && texts(r.log) &&
      (r.staff === undefined || Array.isArray(r.staff) && r.staff.every(o => known.officers.includes(o))) &&
      (r.deck === undefined || deck(r.deck)) && (r.phase !== 'cards' || deck(r.offer)) &&
      (r.phase !== 'field' || validField(r.field)) &&
      (r.phase !== 'result' || object(r.pendingResult) && typeof r.pendingResult.text === 'string') &&
      (r.phase !== 'ending' || known.endings.includes(r.endingId));
  }
  const reward = o => object(o) && (known.cards.includes(o.card) || known.officers.includes(o.officer) || known.types.includes(o.train) || o.rest === true);
  function validMarch(m) {
    return object(m) && whole(m.born,Number.MAX_SAFE_INTEGER) && typeof m.seed === 'string' && ['ready','offer','field','over'].includes(m.phase) &&
      whole(m.stage,9999) && whole(m.wins,9999) && whole(m.points,99999) && whole(m.morale,9) && (m.morale > 0 || m.phase === 'over') && deck(m.deck) &&
      object(m.army) && known.types.every(t => whole(m.army[t],999)) && (m.officer === null || known.officers.includes(m.officer)) &&
      (m.last === null || object(m.last) && known.maps.includes(m.last.map) && whole(m.last.points,12)) &&
      (m.phase !== 'offer' || Array.isArray(m.offer) && m.offer.every(reward)) && (m.phase !== 'field' || validField(m.field));
  }
  function validEurope(g) {
    return object(g) && whole(g.born,Number.MAX_SAFE_INTEGER) && typeof g.seed === 'string' && typeof g.hard === 'boolean' &&
      whole(g.turn,g.hard ? 8 : 10) && g.turn > 0 && whole(g.stock,40) && whole(g.points,120) &&
      Array.isArray(g.owned) && pick(g.owned,known.cities).length === g.owned.length &&
      (g.tired === null || known.officers.includes(g.tired)) && typeof g.guard === 'boolean' &&
      [null,'capital','victory','timeout'].includes(g.outcome) && (g.outcome === 'capital') === !g.owned.includes('paris') &&
      Array.isArray(g.log) && g.log.length === g.turn - Number(!g.outcome) && g.log.every(l => typeof l === 'string') &&
      (g.field === null ? g.target === null : !g.outcome && known.cities.includes(g.target) && !g.owned.includes(g.target) &&
        validField(g.field) && !!g.field.waves && deck(g.field.hand) && known.officers.includes(g.field.officer) &&
        whole(g.field.scouts,3) && whole(g.field.extra,6) && g.field.history.length <= g.field.round+1 &&
        g.field.history.every(h => three(h.order,t => known.types.includes(t)) && three(h.won,w => typeof w === 'boolean')));
  }
  function mergeEurope(a,b,last) {
    const x = a.europe, y = b.europe;
    if (!x || !y) return x || y || null;
    const progress = g => g.field ? 1 + g.field.round + g.field.history.length : 0;
    const diff = x.born - y.born || x.turn - y.turn || Number(!!x.outcome) - Number(!!y.outcome) || progress(x) - progress(y);
    return diff ? (diff > 0 ? x : y) : last.europe;
  }
  // The march started last wins, and within one march the device that got further.
  const reach = m => [m.born,Number(m.phase === 'over'),m.stage,['ready','field'].indexOf(m.phase),m.field ? m.field.round * 2 + m.field.history.length : 0];
  function further(a, b) {
    if (!a || !b) return a || b || null;
    const x = reach(a), y = reach(b), i = x.findIndex((n,k) => n !== y[k]);
    return (i < 0 ? print(a) > print(b) : x[i] > y[i]) ? a : b;
  }
  function cleanMeta(raw) {
    const m = object(raw) ? raw : {}, days = {}, drills = {};
    for (const [date,d] of Object.entries(object(m.days) ? m.days : {}))
      if (/^\d{4}-\d{2}-\d{2}$/.test(date) && object(d) && whole(d.score,12) && whole(d.best,12)) days[date] = { score:d.score, best:d.best };
    for (const map of known.maps) for (const level of ['normal','hard']) {
      const id = map + '-' + level;
      if (whole(m.drills?.[id],12)) drills[id] = m.drills[id];
    }
    const sums = {};
    for (const k of numbers) sums[k] = whole(m[k],k === 'bestRankIdx' ? 12 : 1e6) ? m[k] : 0;
    return { ...sums, cardsPlayed:pick(m.cardsPlayed,known.cards), days, drills, unlockedRanks:pick(m.unlockedRanks,ranks), endings:pick(m.endings,known.endings),
      officersWon:pick(m.officersWon,known.officers), rights:pick(m.rights,known.rights), hard:m.hard === true, sound:m.sound !== false };
  }
  // A damaged campaign is dropped, the records next to it survive.
  function clean(raw) {
    if (!object(raw) || !object(raw.meta)) return null;
    return {
      at: whole(raw.at,Number.MAX_SAFE_INTEGER) ? raw.at : 0,
      meta: cleanMeta(raw.meta),
      run: validRun(raw.run) ? raw.run : null,
      drill: validField(raw.drill) ? raw.drill : null,
      daily: object(raw.daily) && typeof raw.daily.date === 'string' && validField(raw.daily.field) ? raw.daily : null,
      europe: validEurope(raw.europe) ? raw.europe : null,
      march: validMarch(raw.march) ? raw.march : null
    };
  }

  // Which of two saves was played last. Saves from before the time stamp compare by progress.
  function later(a, b) {
    const steps = s => s.run && s.run.phase !== 'ending' ? 1 + s.run.chapterIdx * 10 + s.run.stepIdx : 0;
    return (a.at - b.at || steps(a) - steps(b) || (print(a) < print(b) ? -1 : 1)) > 0;
  }
  // Records only ever improve. The campaign, exercise and settings come from the save played last.
  function merge(a, b) {
    if (!a || !b) return a || b || null;
    const last = later(a,b) ? a : b, m = a.meta, o = b.meta, meta = { ...last.meta };
    for (const k of numbers) meta[k] = Math.max(m[k],o[k]);
    meta.unlockedRanks = pick([...m.unlockedRanks,...o.unlockedRanks],ranks);
    meta.endings = pick([...m.endings,...o.endings],known.endings);
    meta.officersWon = pick([...m.officersWon,...o.officersWon],known.officers);
    meta.cardsPlayed = pick([...m.cardsPlayed,...o.cardsPlayed],known.cards);
    meta.drills = { ...m.drills };
    for (const [id,n] of Object.entries(o.drills)) meta.drills[id] = Math.max(n,meta.drills[id] ?? 0);
    const days = { ...m.days };
    for (const [date,d] of Object.entries(o.days)) if (!days[date] || d.score > days[date].score) days[date] = d;
    meta.days = Object.fromEntries(Object.entries(days).sort(([x],[y]) => x < y ? -1 : 1).slice(-KEEP_DAYS));
    // Days won on two devices can join into one longer watch.
    let watch = 0, before = 0;
    for (const [date,d] of Object.entries(meta.days)) {
      const noon = Date.parse(date + 'T12:00Z');
      watch = d.score < 7 ? 0 : noon - before === 864e5 ? watch + 1 : 1;
      before = noon;
      meta.bestWatch = Math.max(meta.bestWatch,watch);
    }
    meta.perfectDays = Math.max(meta.perfectDays,Object.values(meta.days).filter(d => d.score >= d.best).length);
    // One attempt per day also holds across devices.
    const daily = last.daily && !meta.days[last.daily.date] ? last.daily : null;
    return { at:last.at, meta, run:last.run, drill:last.drill, daily, europe:mergeEurope(a,b,last), march:further(a.march,b.march) };
  }

  function read() {
    try { return clean(JSON.parse(localStorage.getItem(KEY))); } catch { return null; }
  }
  function describe(save) {
    if (!save) return '';
    const { meta, run } = save;
    return 'Napolyon · en yüksek skor ' + meta.bestScore + ' · ' + meta.endings.length + '/8 son · ' +
      (run && run.phase !== 'ending' ? run.year + ' yılında süren sefer' : 'süren sefer yok') +
      (save.europe && !save.europe.outcome ? ' · Avrupa Harekâtı ' + save.europe.turn + '. hamle' : '');
  }
  // Takes a save from a backup into this device. restore also brings back the backup's campaign,
  // and stamps it as the newest so other devices follow.
  function absorb(raw, restore = false) {
    const save = clean(raw);
    if (!save) return;
    const here = read();
    if (restore) save.at = Math.max(Date.now(),(here?.at || 0) + 1);
    const next = merge(here,save);
    if (!here || print(next) !== print(here)) localStorage.setItem(KEY,JSON.stringify(next));
  }
  const same = (a, b) => print(clean(a)) === print(clean(b));
  // Changes with every move in the game. 0 means there is nothing to back up.
  const mark = () => {
    const save = read();
    return save ? save.at || 1 : 0;
  };
  return { known, validEurope, clean, merge, read, absorb, same, mark, describe };
})();

if (typeof module !== 'undefined') module.exports = NapoleonSave;
