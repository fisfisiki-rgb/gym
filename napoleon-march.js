'use strict';

// An endless march. The enemy grows with every battle, the army only with the rewards you pick.
const March = (() => {
  const { maps, corps, officers, cards, types, score, random, shuffled, deploy } = Field;
  const MORALE = 3, PRESSURE = 2, GROWTH = 0.8, SURGE = 0.04;
  // Every fifth battle the starred enemy gets one more point of strength.
  const grand = stage => stage % 5 === 4;
  // The surge outgrows every reward in the end, so each march has a limit.
  const pressure = stage => Math.floor(PRESSURE + stage * GROWTH + stage * stage * SURGE);
  function mapOf(m, stage = m.stage) {
    // Seven fields in a new order each round, never the same one twice in a row.
    const lap = n => shuffled(Object.keys(maps),random(m.seed + ':harita:' + n)), n = Math.floor(stage / 7), order = lap(n);
    if (n && order[0] === lap(n - 1)[6]) order.push(order.shift());
    return order[stage % 7];
  }
  function create(seed, bonus = false, born = Date.now()) {
    return { born, seed, stage:0, wins:0, points:0, morale:MORALE + Number(bonus), deck:openingDeck(seed), army:{ inf:5, cav:5, art:5 },
      officer:null, phase:'ready', offer:null, field:null, last:null };
  }
  function field(m, rights = [], spare = []) {
    const id = mapOf(m), f = Field.begin(id,grand(m.stage),null,{ officer:m.officer, rights, deck:Field.deal(m.deck,m.seed + ':el:' + m.stage,rights,spare),
      ...deploy(id,m.seed + ':' + m.stage,pressure(m.stage)) });
    f.base = { ...m.army };
    return f;
  }
  // Three rewards after a victory: officers every third win, otherwise two cards and one for the troops.
  function offers(m, open) {
    const rand = random(m.seed + ':ödül:' + m.stage);
    const type = types[Math.floor(rand() * 3)], drill = { train:type }, rest = { rest:true };
    if (m.wins % 3 === 0) return [...shuffled(Object.keys(officers).filter(o => o !== m.officer),rand).slice(0,2).map(officer => ({ officer })),drill];
    const list = shuffled(open.filter(id => !m.deck.includes(id)),rand).slice(0,2).map(card => ({ card }));
    // Once every open card is in the deck, training takes the empty places.
    for (let i = 1; list.length < 2; i++) list.push({ train:types[(types.indexOf(type) + i) % 3] });
    return [...list,m.morale < MORALE && rand() < .5 ? rest : drill];
  }
  function settle(m, points, open) {
    const won = points >= 7;
    m.points += points;
    if (won) m.wins++;
    if (!won) m.morale--;
    else if (points >= 10) m.morale = Math.max(m.morale,Math.min(MORALE,m.morale + 1));
    m.field = null;
    m.last = { points, map:mapOf(m) };
    m.offer = won ? offers(m,open) : null;
    m.stage++;
    m.phase = m.morale <= 0 ? 'over' : won ? 'offer' : 'ready';
  }
  function take(m, reward) {
    if (reward.card) m.deck.push(reward.card);
    if (reward.officer) m.officer = reward.officer;
    if (reward.train) m.army[reward.train]++;
    if (reward.rest) m.morale = Math.max(m.morale,Math.min(MORALE,m.morale + 1));
    m.offer = null;
    m.phase = 'ready';
  }

  const active = () => store.march?.phase === 'field' ? store.march.field : null;
  function commit() {
    saveStore();
    render();
    window.scrollTo(0,0);
  }
  function start() {
    // Always born after the march it replaces, even if another device's clock runs ahead.
    store.march = create(newSeed(),disciplined(),Math.max(Date.now(),(store.march?.born || 0) + 1));
    playSfx('click');
    commit();
  }
  function enter() {
    const m = store.march;
    m.field = field(m,Table.granted(),openCards());
    m.phase = 'field';
    playSfx('click');
    commit();
  }
  function finish(f) {
    const m = store.march, before = store.meta.marchBest || 0;
    settle(m,score(f),openCards());
    if (m.wins > before) {
      store.meta.marchBest = m.wins;
      m.record = true;
    }
    if (score(f) >= 7) playSfx('fanfare');
    commit();
  }
  function describe(reward, m) {
    if (reward.card) return { label:cards[reward.card].name, desc:cards[reward.card].text, kind:cards[reward.card].kind, tag:'Emir kartı' };
    if (reward.officer) return { label:officers[reward.officer].name, desc:officers[reward.officer].text, tag:m.officer ? officers[m.officer].name + ' yerine' : 'Komutan' };
    if (reward.train) return { label:corps[reward.train].name + ' talimi', desc:'Temel gücü kalıcı olarak ' + m.army[reward.train] + ' yerine ' + (m.army[reward.train] + 1) + ' olur.', tag:'Ordu' };
    return { label:'Dinlen', desc:'Bir moral geri gelir.', tag:'Moral' };
  }
  function lobby() {
    const { node, button, cartography } = Table;
    const m = store.march, best = store.meta.marchBest || 0, over = !m || m.phase === 'over';
    openCards();
    const head = node('div','stageBadgeRow'), exit = node('a','textLink','Ana menü'), kids = [head];
    exit.href = '#menu';
    head.append(node('span','stageType','Uzun Yürüyüş'),exit);
    if (m) {
      const bar = node('div','marchBar'), flags = node('div','morale');
      flags.setAttribute('role','img');
      flags.setAttribute('aria-label',m.morale + ' moral kaldı');
      flags.append(...Array.from({ length:Math.max(MORALE,m.morale) },(_,i) => node('i',i < m.morale ? 'on' : '')));
      bar.append(node('b','',m.wins + ' zafer'),node('span','',over ? 'Toplam ' + m.points + ' puan' : (m.stage + 1) + '. muharebe'),flags);
      kids.push(bar);
    }
    const loss = m?.last ? maps[m.last.map].name + ' · ' + m.last.points + ' / 12 puan. ' : '';
    if (over) {
      if (m) kids.push(node('h1','',m.record ? 'Yeni rekor' : 'Yürüyüş bitti'),
        node('p','stageText',loss + (m.record ? m.wins + ' zaferle en uzun yürüyüşün.' : 'Rekorun ' + best + ' zafer.')),deckList(m.deck));
      else kids.push(node('h1','','Yenilene kadar ilerle'),
        node('p','stageText','Her muharebede düşman biraz daha güçlenir, her beşincisi büyük muharebedir. Zaferden sonra üç ödülden birini seçersin: emir kartı, komutan veya talim. Yenilgi bir moral götürür, 10 puan ve üstü bir moral geri getirir. Moral bitince yürüyüş biter.'));
      const bonus = disciplined();
      kids.push(node('p','questLink' + (bonus ? ' on' : ''),bonus ? 'Disiplin ödülü: bugünkü LifeQuest hedefini tuttun, dört moralle başlarsın.' :
        'Bugünkü LifeQuest hedefini tuttuktan sonra başlarsan üç yerine dört moralin olur.'),
        button('btnPrimary',m ? 'Yeni yürüyüş' : 'Yürüyüşe başla',start));
    } else if (m.phase === 'offer') {
      kids.push(node('h1','','Zafer'),node('p','stageText',loss + 'Bir ödül seç.'));
      const list = node('div','choicesList');
      list.append(...m.offer.map(reward => {
        const d = describe(reward,m), b = button('choiceBtn' + (d.kind ? ' cardFace ' + d.kind : ''),'',() => {
          if (m.phase !== 'offer') return;
          take(m,reward);
          playSfx('click');
          commit();
        });
        const top = node('div','choiceHead');
        top.append(node('b','',d.label),node('small','',d.tag));
        b.append(top,node('div','choiceDesc',d.desc));
        return b;
      }));
      kids.push(list,deckList(m.deck));
    } else {
      const map = maps[mapOf(m)], tile = node('div','mapTile dailyMap');
      tile.append(cartography(map),node('small','',grand(m.stage) ? 'Büyük muharebe · yıldızlı düşman +1' : 'Düşman gücü +' + pressure(m.stage)),node('b','',map.name),node('span','',map.title));
      if (m.last?.points < 7) kids.push(node('p','stageText',loss + 'Bir moral kaybettin, yürüyüş sürüyor.'));
      kids.push(tile,node('p','commander',types.map(t => corps[t].name + ' ' + m.army[t]).join(' · ') + (m.officer ? ' · ' + officers[m.officer].name : ' · komutan yok')));
      kids.push(Table.privileges(() => m.officer),button('btnPrimary','Muharebeye gir',enter),deckList(m.deck),button('textLink','Yürüyüşü bitir',() => {
        if (!confirm('Bu yürüyüş burada bitsin mi? ' + m.wins + ' zaferin kayıtlı kalır.')) return;
        m.phase = 'over';
        commit();
      }));
    }
    $('marchScreen').hidden = false;
    $('marchScreen').replaceChildren(...kids);
  }
  return { active, finish, lobby, create, field, settle, take, offers, mapOf, pressure };
})();
