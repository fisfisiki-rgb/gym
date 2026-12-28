'use strict';

const Atlas = (() => {
  const { node,button }=Table;
  const { cities,roads,goals,limit }=Europe;
  const record=g=>g.hard?'europeHard':'europeBest';
  const score=g=>g.points*10+Europe.connected(g).size*30+(limit(g)-g.turn)*150+g.stock*5;

  function finish(field) {
    const g=store.europe;
    if (g?.field!==field || !Europe.finish(g)) return;
    if (g.outcome==='victory') store.meta[record(g)]=Math.max(store.meta[record(g)]||0,score(g));
    saveStore();
    render();
    window.scrollTo(0,0);
  }

  function newGame(hard=false,previous=0) {
    const g=Europe.create(newSeed(),hard,Math.max(Date.now(),previous+1));
    if (disciplined()) g.stock++;
    return g;
  }

  function lobby() {
    const screen=$('europeScreen');
    screen.hidden=false;
    const g=store.europe || newGame(), linked=Europe.connected(g);
    const hit=Europe.threat(g), available=g.outcome?[]:Europe.targets(g);
    const leaders=Europe.leaders(g), fresh=!g.log.length;
    const deck=['gedik',...Field.shuffled(openCards().filter(c=>c!=='gedik'),Field.random(g.seed+':deck:'+g.turn)).slice(0,Field.HAND)];
    let selected=hit?.from || (available.includes('frankfurt')?'frankfurt':available[0]) || 'paris';
    const top=node('div','stageBadgeRow'), home=node('a','textLink','Ana menü ›');
    home.href='#menu';
    top.append(node('h1','','Avrupa Harekâtı'),home);
    const stats=node('div','euStats'), layout=node('div','euLayout');
    const left=node('div','euLeft'), panel=node('div','euPanel');
    layout.append(left,panel);
    const map=node('div','euMap'), key=node('div','euKey');
    key.append(node('span','ally','Fransa'),node('span','enemy','Koalisyon'),node('span','open','Açık cephe'),node('span','','★ Hedef'));
    if (linked.size<g.owned.length) key.append(node('span','cut','İkmal kesik'));
    left.append(map,key);
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 600 470');
    svg.setAttribute('aria-hidden','true');
    map.append(svg);
    const pins={};
    for (const [id,city] of Object.entries(cities)) {
      const own=g.owned.includes(id), open=available.includes(id);
      const pin=button('euCity '+(own?linked.has(id)?'ally':'cut':open?'open':'enemy'),'',()=>{
        selected=id;
        inspect();
      });
      pin.style.left=city.x/6+'%';
      pin.style.top=city.y/4.7+'%';
      const marker=id==='paris'?'♛':goals.includes(id)?'★':own?'⚑':'◆';
      pin.append(node('b','',marker),node('span','',city.name));
      pin.setAttribute('aria-label',city.name+' · '+(own?linked.has(id)?'Fransa':'İkmal kesik':open?'Saldırılabilir':'Koalisyon'));
      if (hit?.to===id) pin.append(node('i','','!'));
      pins[id]=pin;
      map.append(pin);
    }
    function routes() {
      svg.replaceChildren();
      for (const [a,b] of roads) {
        const line=document.createElementNS(svg.namespaceURI,'line');
        for (const k of ['x','y']) {
          line.setAttribute(k+'1',cities[a][k]);
          line.setAttribute(k+'2',cities[b][k]);
        }
        const attack=available.includes(selected) && (a===selected && linked.has(b) || b===selected && linked.has(a));
        const warn=hit && [a,b].includes(hit.from) && [a,b].includes(hit.to);
        line.setAttribute('class',warn?'danger':attack?'attack':linked.has(a)&&linked.has(b)?'safe':'');
        svg.append(line);
      }
      for (const [id,pin] of Object.entries(pins)) pin.setAttribute('aria-pressed',String(id===selected));
    }
    const modes=node('div','drillModes');
    function refresh() {
      stats.replaceChildren();
      for (const [label,value] of [['Hamle',g.turn+' / '+limit(g)],['İkmal',g.stock],['Hedef',goals.filter(id=>linked.has(id)).length+' / 2'],['Rekor',store.meta[record(g)]||'—']]) {
        const stat=node('div');
        stat.append(node('small','',label),node('b','',value));
        stats.append(stat);
      }
      if (!fresh) return;
      modes.replaceChildren();
      for (const hard of [false,true]) {
        const b=button('',hard?'Mareşal · 8':'Subay · 10',()=>{
          g.hard=hard;
          if (store.europe) saveStore();
          refresh();
          modes.children[Number(hard)].focus();
        });
        b.setAttribute('aria-pressed',String(hard===g.hard));
        modes.append(b);
      }
    }
    refresh();
    if (fresh) {
      panel.append(modes);
      if (g.stock===3) panel.append(node('b','euBonus','LifeQuest hedefi · +1 başlangıç ikmali'));
    }
    else panel.append(node('b','euLevel',g.hard?'Mareşal':'Subay'));
    function reset() {
      if (!g.outcome && !confirm('Bu harekât silinecek. Yeni harita açılsın mı?')) return;
      store.europe=newGame(g.hard,g.born);
      saveStore();
      render();
      window.scrollTo(0,0);
    }
    if (g.outcome) {
      const result={victory:'Avrupa senin · '+score(g)+' puan',capital:'Paris düştü',timeout:'Süre doldu'};
      panel.append(node('h2','',result[g.outcome]),node('p','',g.outcome==='victory'?'Berlin ve Viyana artık Paris’e bağlı.':g.outcome==='capital'?'Başkent savunmasız kaldı. Bir sonraki harekâtta tahkimat için 2 ikmal ayır.':'Berlin ve Viyana’yı aynı anda Paris’e bağlayamadın.'),button('btnPrimary','Yeni harekât',reset));
    }
    if (hit) {
      const alert=node('div','euAlert');
      alert.append(node('b','','Karşı saldırı · '+cities[hit.from].name+' → '+cities[hit.to].name),
        node('p','','Bu hamlede '+cities[hit.from].name+' şehrini al veya '+cities[hit.to].name+' için tahkimat kur.'+(hit.to==='paris'?' Paris düşerse kaybedersin.':'')));
      panel.append(alert);
    }
    const info=node('div','euInfo'), controls=node('div','euControls');
    info.setAttribute('aria-live','polite');
    panel.append(info,controls);
    const lead=node('select'), effect=node('p'), title=node('label','euLabel','Komutan');
    title.htmlFor=lead.id='euLead';
    for (const id of leaders) {
      const tired=id===g.tired;
      const option=node('option','',Field.officers[id].name+(tired?' · dinleniyor':''));
      option.disabled=tired;
      option.value=id;
      lead.append(option);
    }
    const orders=node('p','euDeck'), rights=Table.privileges(()=>lead.value,hand);
    function hand() {
      orders.textContent='Emirler · '+deck.slice(0,Field.handSize(Table.granted())).map(id=>Field.cards[id].name).join(' · ');
    }
    hand();
    lead.onchange=()=>{ effect.textContent=Field.officers[lead.value].text; rights.refresh?.(); };
    lead.onchange();
    controls.append(title,lead,effect,rights);
    function choice(label) {
      const row=node('label','euChoice'), check=node('input');
      check.type='checkbox';
      check.onchange=price;
      row.append(check,label);
      controls.append(row);
      return check;
    }
    const guard=hit && choice('Tahkimat · 2 ikmal');
    const extra=choice('Ek yedek · 1 ikmal');
    const launch=button('btnPrimary','',()=>{
      if (!Europe.begin(g,selected,lead.value,!!guard?.checked,extra.checked,deck,Table.granted())) return;
      store.europe=g;
      saveStore();
      render();
      window.scrollTo(0,0);
    });
    controls.append(launch,orders);
    function price() {
      const cost=Europe.cost(!!guard?.checked,extra.checked);
      if (guard) guard.disabled=!guard.checked && g.stock-cost<2;
      extra.disabled=!extra.checked && g.stock-cost<1;
      launch.textContent='Saldır · '+cities[selected].name+(cost?'  (−'+cost+' ikmal)':'');
    }
    function inspect() {
      routes();
      const city=cities[selected], open=available.includes(selected), allies=Europe.neighbours(selected).filter(id=>linked.has(id));
      const state=linked.has(selected)?'Fransa':g.owned.includes(selected)?'İkmal kesik':open?city.power<=3?'Hafif savunma':city.power<=5?'Orta savunma':'Güçlü savunma':'Koalisyon';
      const head=node('div','stageBadgeRow');
      head.append(node('h2','',city.name),node('small','',state));
      info.replaceChildren(head,node('p','',city.reward));
      controls.hidden=!open;
      if (open) {
        if (allies.length>=2) info.append(node('b','euBonus','Kuşatma · Bütün birlikler +1'));
        price();
      } else if (!g.outcome) {
        info.append(node('p','euBonus',linked.has(selected)?'Saldırmak için altın çerçeveli bir şehir seç.':'Önce komşu bir şehri Paris’e bağla.'));
      }
    }
    inspect();
    const guide=node('details','euDetails');
    guide.append(node('summary','','Harekât kuralları'),
      node('p','','Altın çerçeveli bir şehri seç. Üç turda 7 puan alırsan şehir senin. İki veya daha fazla komşusu Paris’e bağlıysa bütün birliklerin +1 güçle başlar. Mareşal’de yıldızlı cephedeki düşman +1 güç alır.'),
      node('p','','Yalnızca Paris’e bağlı şehirler avantaj sağlar. Milano ve Prag yeni komutanlar açar. Her komutan savaştan sonra bir hamle dinlenir.'),
      node('p','','Her çift hamlede koalisyon saldırabilir. Kırmızı hattın geldiği şehri al veya tahkimat kur. İkmal baştan harcanır. Her muharebeden sonra 1 ikmal, 10 puan ve üzerinde 1 ek ikmal kazanırsın.'),
      node('p','','Zaferde her saha puanı 10, bağlı şehir 30, kullanılmayan hamle 150 ve kalan ikmal 5 puan getirir. İki zorluğun rekoru ayrı tutulur.'));
    if (g.log.length) left.append(node('p','euLast',g.log[0]));
    if (g.log.length>1) {
      const log=node('details','euDetails');
      log.append(node('summary','','Önceki muharebeler'));
      g.log.slice(1).forEach((line,i)=>log.append(node('p','',(g.log.length-i-1)+'. '+line)));
      left.append(log);
    }
    if (g.log.length && !g.outcome) {
      const perks=node('details','euDetails');
      perks.append(node('summary','','Şehir avantajları · '+linked.size+' bağlantı'));
      for (const id of linked) perks.append(node('p','',cities[id].name+' · '+cities[id].reward));
      left.append(perks);
    }
    left.append(guide);
    if (!fresh && !g.outcome) left.append(button('textLink','Harekâtı yeniden başlat',reset));
    screen.replaceChildren(top,node('p','euAim','Paris’i koru. Berlin ve Viyana’yı Paris’e bağla.'),stats,layout);
  }
  return { lobby,finish };
})();
