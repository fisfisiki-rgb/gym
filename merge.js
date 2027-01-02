'use strict';

// Two devices that changed the same cloud record: base is the copy both started from. What only one
// of them changed is taken as it is, so ticks, tasks and purchases of both devices stay.
const Merge = (() => {
  const isObject = v => Boolean(v) && typeof v==='object' && !Array.isArray(v);
  // Sorted keys, so the order in which a device wrote its fields is no difference.
  const print = v => JSON.stringify(v,(k,x) => isObject(x) ? Object.fromEntries(Object.entries(x).sort(([a],[b]) => a<b ? -1 : 1)) : x);
  const same = (a,b) => a===b || print(a)===print(b);
  const copy = v => JSON.parse(JSON.stringify(v));

  const most = (_,a,b) => a>b ? a : b;
  const both = (base,a,b) => a+b-(base || 0);
  const mine = (_,a) => a;
  const later = rank => (_,a,b) => rank(b)>rank(a) ? b : a;
  // Only asked where both devices changed the same place in different ways. Everything else in it is one unit.
  const rules = Object.entries({
    'kept/*':(_,a,b) => [true,'free','frozen'].find(v => v===a || v===b),
    'counts/*/*':both, seen:most, read:most, headStart:most, 'look/best':most, 'command/told':most,
    'army/met/*/t':(...n) => Math.max(0,Math.min(100,both(...n))), 'army/met/*/n':most, 'army/met/*/s':most, 'army/met/*/c/*':most,
    'army/me/*':most, 'army/sum/*':most,
    'english/cards/*':later(c => c.a+String(c.n).padStart(6,'0')), 'english/days/*/n':most, 'english/days/*/r':most, 'english/days/*/g':most,
    'wisdom/cards/*':later(c => String(c.n).padStart(6,'0')+c.d), 'wisdom/days/*/n':most, 'wisdom/days/*/r':most, 'wisdom/days/*/g':most,
    side:later(s => s.day+s.swaps), mainPlan:later(p => p.wave || 1),
    'chests/*':mine, 'bonuses/*':mine, 'leave/*':mine, 'archive/*':mine, streakGoal:mine,
    'command/order':mine, 'command/campaign':mine, 'command/letter':mine, 'command/vows/*':mine, 'command/law':mine,
    'rituals/*/picks':mine, 'tasks/*/days':mine, 'tasks/*/steps':mine
  }).map(([path,rule]) => [path.split('/'),rule]);
  const ruleFor = path => rules.find(([parts]) => parts.length===path.length && parts.every((p,i) => p==='*' || p===path[i]))?.[1];
  // Lists of things, by what makes one of them the same thing on both devices.
  const names = {
    'army/promises':x => [x.who,x.task,x.made], 'army/heard':x => [x.who,x.text,x.day], 'army/past':x => [x.d,x.n,x.m],
    'command/campaigns':x => [x.name,x.from], 'command/honors':x => [x.date,x.text]
  };

  function list(path,base,a,b) {
    const name = names[path.join('/')] || ([base,a,b].flat().every(x => isObject(x) && x.id) ? x => x.id : [base,a,b].flat().some(isObject) ? null : x => x);
    if (!name) return a;
    const map = items => new Map(items.map(x => [print(name(x)),x])), [was,here,there] = [base,a,b].map(map), result = [];
    for (const key of new Set([...there.keys(),...here.keys()])) {
      const old = was.get(key), x = here.get(key), y = there.get(key);
      // Removed on one device: it goes, unless the other one has changed it since.
      if (x===undefined || y===undefined) {
        const left = x===undefined ? y : x;
        if (old===undefined || !same(left,old)) result.push(left);
      } else result.push(three([...path,'*'],old,x,y));
    }
    return result.every(x => typeof x==='number') ? result.sort((x,y) => x-y) : result;
  }
  function three(path,base,a,b) {
    if (same(a,base)) return b;
    if (same(b,base)) return a;
    const rule = ruleFor(path);
    // Equal changes are one change, except glasses: one counted here and one there are two.
    if (same(a,b) && !isObject(a) && path[0]!=='counts') return b;
    if (rule) return a===undefined ? b : b===undefined ? a : rule(base,a,b);
    if (Array.isArray(a) || Array.isArray(b)) return list(path,base || [],a || [],b || []);
    if (!isObject(a || b)) return a===undefined ? b : a;
    // An empty day is not stored at all. Read a missing one as empty, or its last removal would be lost.
    const [was,here,there] = [base,a,b].map(v => isObject(v) ? v : {}), result = {};
    for (const key of new Set([...Object.keys(there),...Object.keys(here)])) {
      const value = three([...path,key],was[key],here[key],there[key]);
      if (value!==undefined) result[key] = value;
    }
    return !Object.keys(result).length && (a===undefined || b===undefined) ? undefined : result;
  }

  // Focus sessions are left as the cloud has them. Study.join adds those of this device.
  function records(base,here,there,maxFreezes = 3) {
    [base,here,there] = [base,here,there].map(copy);
    const all = three([],base,here,there), dates = [];
    all.focus = there.focus || {};
    if (there.focusGone) all.focusGone = there.focusGone;
    else delete all.focusGone;
    for (const date of Object.keys(all.days)) {
      if (!same(here.days[date],base.days[date]) && !same(there.days[date],base.days[date])) dates.push(date);
      for (const book of [all.counts,all.skipped]) for (const id of Object.keys(all.days[date])) if (book?.[date]) delete book[date][id];
    }
    for (const book of [all.counts,all.skipped]) for (const date of Object.keys(book || {})) if (!Object.keys(book[date]).length) delete book[date];
    // Glasses counted on both devices add up, but the last one is ticked by hand.
    for (const [date,map] of Object.entries(all.counts || {})) for (const id of Object.keys(map)) {
      const task = all.tasks.find(t => t.id===id);
      if (task) map[id] = Math.min(map[id],Math.max((task.target || 1)-1,1));
    }
    // A task deleted on one device and ticked on the other stays: without it the tick would have no name.
    for (const task of [...there.tasks,...here.tasks])
      if (!all.archive?.[task.id] && !all.tasks.some(t => t.id===task.id) && Object.values(all.days).some(d => d[task.id])) all.tasks.push(task);
    for (const task of all.tasks) if (all.archive) delete all.archive[task.id];
    // The same single piece bought on both devices is paid once.
    const single = p => ['gear','cosmetic'].includes(p.kind);
    all.purchases = all.purchases.filter((p,i) => !single(p) || all.purchases.findIndex(q => q.kind===p.kind && q.name===p.name)===i);
    // Every freeze is either in stock or lies on a day. One spent on both devices for the same day is spent once.
    const frozen = d => Object.values(d.kept || {}).filter(v => v==='frozen').length, stock = d => (d.freezes || 0)+frozen(d);
    all.freezes = Math.max(0,Math.min(maxFreezes,stock(here)+stock(there)-stock(base)-frozen(all)));
    return {data:all,dates};
  }
  return {same,records};
})();
if (typeof module!=='undefined') module.exports = Merge;
