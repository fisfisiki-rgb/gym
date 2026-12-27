'use strict';

// One battle and one attempt per LifeQuest day. Everyone gets the same field from the date.
const Daily = (() => {
  const { officers, maps, score } = Field;
  let cached = {};
  const plan = date => cached.date === date ? cached : cached = { date, ...Field.daily(date) };
  const back = (date, n = 1) => {
    const d = new Date(date + 'T12:00');
    d.setDate(d.getDate() - n);
    return [d.getFullYear(),d.getMonth() + 1,d.getDate()].map(v => String(v).padStart(2,'0')).join('-');
  };
  const won = date => store.meta.days[date]?.score >= 7;
  // Days won in a row. Today counts once it is won and breaks nothing before that.
  function watch() {
    let date = questDay(), n = 0;
    if (!store.meta.days[date]) date = back(date);
    while (won(date)) { n++; date = back(date); }
    return n;
  }
  function active() {
    if (store.daily && store.daily.date !== questDay()) {
      store.daily = null;
      saveStore(false);
    }
    return store.daily?.field || null;
  }
  function start() {
    const date = questDay();
    if (store.meta.days[date] || store.daily) return render();
    const { id, plan:orders } = plan(date);
    store.daily = { date, best:plan(date).best, field:Field.begin(id,false,null,{ ...orders, extra:Number(disciplined()) }) };
    playSfx('click');
    saveStore();
    render();
    window.scrollTo(0,0);
  }
  function finish(field) {
    const { date } = store.daily, best = store.daily.best ?? plan(date).best, points = score(field), meta = store.meta;
    if (meta.days[date]) return;
    meta.days[date] = { score:points, best };
    for (const old of Object.keys(meta.days).sort().slice(0,-120)) delete meta.days[old];
    meta.bestWatch = Math.max(meta.bestWatch || 0,watch());
    if (points >= best) meta.perfectDays = (meta.perfectDays || 0) + 1;
    if (points >= 7) setTimeout(() => playSfx('fanfare'),800);
  }
  function lobby() {
    const { node, button, cartography } = Table;
    const date = questDay(), { id, officer, best } = plan(date), map = maps[id], lead = officers[officer];
    const result = store.meta.days[date], bonus = disciplined();
    const head = node('div','stageBadgeRow'), exit = node('a','textLink','Ana menü');
    exit.href = '#menu';
    head.append(node('span','stageType','Günün Muharebesi'),exit);
    const tile = node('div','mapTile dailyMap');
    tile.append(cartography(map),node('small','',new Date(date + 'T12:00').toLocaleDateString('tr-TR',{ day:'numeric', month:'long', weekday:'long' })),
      node('b','',map.name),node('span','',map.title));
    const week = node('div','watchRow');
    week.setAttribute('role','img');
    const days = Array.from({ length:7 },(_,i) => back(date,6 - i));
    week.setAttribute('aria-label','Son 7 günde ' + days.filter(won).length + ' zafer');
    week.append(...days.map(d => {
      const day = store.meta.days[d], cell = node('div',won(d) ? 'won' : day ? 'lost' : d === date ? 'now' : '');
      cell.append(node('b','',day ? day.score : '·'),node('small','',new Date(d + 'T12:00').toLocaleDateString('tr-TR',{ weekday:'short' })));
      return cell;
    }));
    const n = watch(), kids = [head,tile];
    if (result) {
      const ceilingNote = result.score > result.best
        ? 'Ek disiplin yedeğiyle standart tavan olan ' + result.best + ' puanı aştın!'
        : result.score === result.best
          ? 'Sissiz erişilebilecek en yüksek puana (' + result.best + ') ulaştın!'
          : 'Bu savaşta standart yedekle sissiz en çok ' + result.best + ' puan alınabilirdi.';
      kids.push(node('h1','',result.score >= 7 ? 'Zafer' : 'Yenilgi'),
        node('p','stageText',result.score + ' / 12 puan. ' + ceilingNote),
        week,node('p','stageText',(n ? n + ' gündür nöbettesin. ' : '') + 'Yeni muharebe 04.00’te gelir.'));
    } else {
      const command = node('p','commander');
      command.append(node('b','',lead.name),' ' + lead.text);
      kids.push(command,node('p','stageText','Her gün tek muharebe, tek hak. Diziliş, komutan ve üç emir kartı bugüne özel. ' + (n ? n + ' günlük nöbetini sürdür.' : '7 puanla kazan, nöbetini başlat.')),
        node('p','questLink' + (bonus ? ' on' : ''),bonus ? 'Disiplin ödülü: bugünkü LifeQuest hedefini tuttun, bir yedeğin daha var.' :
          'Bugünkü LifeQuest hedefini tuttuktan sonra gelirsen bir yedeğin daha olur.'),
        button('btnPrimary','Muharebeye başla',start),week);
    }
    $('dailyScreen').hidden = false;
    $('dailyScreen').replaceChildren(...kids);
  }
  return { active, finish, lobby, watch };
})();
