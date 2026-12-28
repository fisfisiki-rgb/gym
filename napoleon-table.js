'use strict';

const Table = (() => {
  const { maps, corps, officers, cards, medal, outlook, score, settled, waveOf, starOf, fogOf, reserves } = Field;
  const node = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };
  const button = (cls, label, action) => {
    const b = node('button',cls,label);
    b.type = 'button';
    b.onclick = action;
    return b;
  };
  const link = (href, label) => {
    const a = node('a','textLink',label);
    a.href = href;
    return a;
  };
  // The rank and the unit come from LifeQuest. They are read here, never written.
  function rankHere() {
    try {
      const n = Number(localStorage.getItem('lifequest.napoleon.rank'));
      return Rights.list[n] ? n : 0;
    } catch { return 0; }
  }
  const granted = () => Rights.chosen(rankHere(),store.meta.rights);
  function drawFlag(color) {
    const t = node('template');
    t.innerHTML = '<svg viewBox="0 0 34 40" class="unitFlag" aria-hidden="true"><path d="M5 4v34" stroke="#9a7738" stroke-width="2.6"/><circle cx="5" cy="3.6" r="2.2" fill="#e9bf55" stroke="none"/>' +
      '<path d="M6.3 6.5c7-4 12 3.5 24.5-.4v16.5c-12.5 3.9-17.5-3.6-24.5.4z" fill="' + color + '" stroke="none"/><path d="m18.4 9.6 1.5 3 3.3.4-2.4 2.3.6 3.3-3-1.6-3 1.6.6-3.3-2.4-2.3 3.3-.4z" fill="#f7d471" stroke="none"/></svg>';
    return t.content.firstElementChild;
  }
  function unitLine(rights = []) {
    const { unit, flag } = questState().command || {}, rank = rankHere(), row = node('div','unitLine');
    row.append(drawFlag(Rights.flagColor(flag)),node('b','',Rights.unitName(rank,unit)),...(unit && rights.length ? [] : [node('span','',Rights.people(rank))]));
    for (const id of rights) row.append(node('i','',Rights.named(id).name));
    return row;
  }
  // One right goes into a battle, two for an emperor. The choice waits here for the next battle.
  function privileges(officer = () => null, changed = () => {}) {
    const rank = rankHere(), slots = Rights.slots(rank), next = Rights.list[rank + 1];
    if (!slots) return node('p','questLink','LifeQuest rütben Teğmen. Üsteğmen olunca muharebeye bir yetkiyle girersin. İlki ' + next.game.name + ': ' + next.game.text);
    const box = node('details','rightsBox');
    box.refresh = () => {
      const on = granted(), summary = node('summary'), text = node('span','rightsNow'), list = node('div','staffRow');
      text.append(node('small','','LifeQuest rütben · ' + Rights.at(rank).rank));
      for (const right of on.map(Rights.named)) {
        const line = node('span');
        line.append(node('b','',right.name),' ',Field.idle(right.id,officer()) ? node('em','',officers[officer()].name + ' komutasında etkisi yok.') : right.text);
        text.append(line);
      }
      summary.append(drawFlag(Rights.flagColor(questState().command?.flag)),text);
      list.setAttribute('role','group');
      list.setAttribute('aria-label',slots > 1 ? 'İki yetki seç' : 'Bir yetki seç');
      list.append(...Rights.open(rank).map(right => {
        const b = button('staffBtn','',() => {
          if (!on.includes(right.id)) {
            store.meta.rights = [...on,right.id].slice(-slots);
            saveStore();
            changed();
          }
          if (slots === 1) box.open = false;
          box.refresh();
          (slots === 1 ? box.firstChild : [...box.querySelectorAll('.staffBtn')].find(n => n.dataset.right === right.id)).focus({ preventScroll:true });
        });
        b.dataset.right = right.id;
        b.setAttribute('aria-pressed',on.includes(right.id));
        b.append(node('b','',right.name),node('small','',right.text));
        return b;
      }));
      box.replaceChildren(summary,list,...(next ? [node('p','questLink',next.rank + ' olunca · ' + next.game.name + ': ' + next.game.text)] : []));
    };
    box.refresh();
    return box;
  }
  const recordKey = (id, veteran) => id + (veteran ? '-hard' : '-normal');
  // A small engraved map, drawn once per board. Its geographic features
  // remain visible between the counters as the player changes orders.
  function cartography(map) {
    const canvas = node('canvas','atlas');
    canvas.setAttribute('aria-hidden','true');
    canvas.width=900;
    canvas.height=460;
    const ctx=canvas.getContext('2d');
    let seed=map.year;
    const rand=()=> (seed=seed*16807%2147483647)/2147483647;
    const sand=map.theme==='sand', frost=map.theme==='frost';
    const ink='#624723';
    const paper=ctx.createLinearGradient(0,0,820,430);
    const colors=sand?['#c58c48','#f9d98b','#daaa5f']:frost?['#879a9a','#ece3cb','#a5b3a3']:['#bc955b','#e6d09d','#bd995e'];
    colors.forEach((c,i)=>paper.addColorStop(i/2,c));
    ctx.fillStyle=paper;
    ctx.fillRect(0,0,900,460);
    for(let i=0;i<7800;i++){
      ctx.fillStyle=rand()>.45?'#ffe8a939':'#58390d18';
      ctx.fillRect(rand()*900,rand()*460,1+rand()*3,1+rand()*2);
    }
    function path(d,fill,stroke,width=2) {
      const shape=new Path2D(d);
      if(fill){ctx.fillStyle=fill;ctx.fill(shape);}
      if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke(shape);}
    }
    for(let i=0;i<22;i++){
      const x=rand()*900, y=rand()*460;
      ctx.save();
      ctx.translate(x,y);
      ctx.rotate(rand()*Math.PI);
      for(let j=0;j<5;j++){
        ctx.scale(.83,.83);
        path('M-120 0 Q-80 -84 36 -53 Q122 -40 114 9 Q92 38 26 50 Q-131 99 -120 0Z',null,'#6f543128',1.6);
      }
      ctx.restore();
    }
    ctx.setLineDash([9,5]);
    for (const road of ['M-20 345 Q220 307 336 235 T680 170 L910 65','M20 -5 Q190 205 425 230 T781 469','M510 -10 Q380 95 458 208 T377 465'])
      path(road,null,'#8b572cb0',4);
    ctx.setLineDash([]);
    if(map.theme==='river' || map.theme==='forest'){
      const water=map.theme==='river'?'M-20 162 C270 48 300 382 529 270 S818 161 924 322':'M618 -25 C535 80 710 103 633 226 S578 383 715 480';
      path(water,null,'#726848',43);
      path(water,null,'#669497',39);
      path(water,null,'#a6c4b8',22);
      ctx.save();ctx.translate(map.theme==='river'?331:628,map.theme==='river'?257:238);ctx.rotate(map.theme==='river' ? .5 : -1);
      path('M-21 -39H21V39H-21Z','#986039',ink,4);
      for(let i=-32;i<=32;i+=8) path('M-20 '+i+'h40',null,'#efbd7c',4);
      ctx.restore();
    }
    if(map.theme==='port'||frost){
      path('M-10 -10H215 Q143 36 201 92 T143 187 Q81 222 127 343 L52 479H-10Z',frost?'#8daeb8':'#79a6a2','#4c706d',4);
      for(let i=0;i<55;i++) path('M'+rand()*85+' '+rand()*460+'q10 4 19 0',null,'#e2e9cf8c');
    }
    if(sand) {
      [[209,199,76],[310,187,55],[696,331,90]].forEach(([x,y,w])=>{
        ctx.save();ctx.translate(x,y);ctx.scale(w/80,w/80);
        path('M-73 0 L0 -88 L81 -5 L16 14Z','#efc778','#8c542b',3);
        path('M0 -88 L81 -5 L16 14Z','#ae6633');
        ctx.restore();
      });
    } else {
      for(const [x,y] of [[230,96],[772,171],[517,427],[89,411],[377,314],[830,345],[570,65]]){
        for(let i=0;i<16;i++){
          ctx.save();ctx.translate(x+rand()*94-48,y+rand()*53-26);
          path('M0 -23l-9 14h4l-6 10h22L5 -9h4Z',frost?'#8b967a':'#767a43','#444e2f',1.6);
          path('M0 -20L0 6',null,'#50512b',2);
          ctx.restore();
        }
      }
      for(const [x,y] of [[304,174],[611,329]]){
        ctx.save();ctx.translate(x,y);
        path('M-30 0 V-39H-14V-25H14V-39H30V0Z','#b38b56',ink,3);
        path('M-34 -39l12 -12 12 12Z M10 -39l12 -12 12 12Z','#96442d',ink);
        path('M-6 0V-9Q0 -21 6 -9V0Z',ink);
        ctx.restore();
      }
    }
    for(let x=300;x<900;x+=300) {
      ctx.setLineDash([5,6]);path('M'+x+' 0v460',null,'#5636168a',3);
    }
    ctx.setLineDash([]);
    const shade=ctx.createRadialGradient(450,230,70,450,230,510);
    shade.addColorStop(0,'#38201200');shade.addColorStop(1,'#481e0f70');
    ctx.fillStyle=shade;ctx.fillRect(0,0,900,460);
    return canvas;
  }

  // Distinct symbols and text keep the board legible without relying on color.
  function counter(type, value, side) {
    const box=node('span','counter '+side);
    const icon=document.createElementNS('http://www.w3.org/2000/svg','svg');
    icon.setAttribute('viewBox','0 0 32 28');
    icon.setAttribute('aria-hidden','true');
    const shape=document.createElementNS(icon.namespaceURI,'path');
    shape.setAttribute('d',{
      inf:'M5 3L28 25M27 3L4 25M2 21L8 27M24 27L30 21M5 3L6 9M27 3L26 9',
      cav:'M4 25H28M7 21L13 14L13 10L6 14L3 11L12 3L11 1L18 4Q28 7 26 21ZM13 7h1',
      art:'M4 14L28 4L30 9L7 18ZM4 17L2 24M21 20A6 6 0 1 1 9 20A6 6 0 1 1 21 20ZM15 16V24M11 20H19'
    }[type]);
    icon.append(shape);
    box.append(icon,node('b',String(value).includes('–')?'range':'',value),node('small','',corps[type].name));
    return box;
  }
  function fogged(line) {
    const box=node('span','counter red fogged');
    box.append(node('b','','?'),node('b','',line.opposing),node('small','',line.suspects.map(t=>corps[t].name).join(' / ')));
    return box;
  }

  let veteran=false;
  function lobby() {
    $('drillScreen').hidden=false;
    $('drillExit').textContent=store.run?'Sefere dön':'Ana menü';
    const records=Object.keys(maps).map(id=>store.meta.drills[recordKey(id,veteran)] || 0);
    $('drillProgress').textContent=records.filter(n=>n>=7).length+' / 7 zafer · '+
      records.filter(n=>medal(n,veteran)==='Altın').length+' altın madalya';
    $('drillNormal').setAttribute('aria-pressed',!veteran);
    $('drillVeteran').setAttribute('aria-pressed',veteran);
    $('drillNormal').onclick=()=>{veteran=false;lobby();};
    $('drillVeteran').onclick=()=>{veteran=true;lobby();};
    $('drillGuide').textContent=veteran?'Yıldızlı cephede düşman +1 güç alır. Bronz 7 · Gümüş 8 · Altın 9':'Her turda bir cephe çift puan verir. Bronz 7 · Gümüş 9 · Altın 10';
    $('drillMaps').replaceChildren(...Object.entries(maps).map(([id,map])=>{
      const best=store.meta.drills[recordKey(id,veteran)];
      const b=button('mapTile','',()=>{
        store.drill=Field.begin(id,veteran);
        saveStore();
        render();
        window.scrollTo(0,0);
      });
      b.append(cartography(map),node('small','',map.year),node('b','',map.name),node('span','',map.title));
      b.append(node('em',best>=7?'earned':'',best==null?'Talime başla  ›':(medal(best,veteran)||'Rekor')+' · '+best+'/12'));
      return b;
    }));
  }
  function battleLabel(mode,field,map) {
    if (mode==='drill') return 'Talim · '+(field.veteran?'Mareşal':'Subay');
    if (mode==='daily') return 'Günün Muharebesi';
    if (mode==='europe') return 'Avrupa · '+store.europe.turn+'. hamle';
    if (mode==='march') return 'Uzun Yürüyüş · '+(store.march.stage+1)+'. muharebe';
    return 'Sefer · '+map.year;
  }
  function finalHint(mode,earned) {
    if (mode==='drill') return 'En iyi sonuç bu harita ve zorluk için kaydedildi.';
    if (mode==='daily') return 'Bugünkü sonucun kaydedildi.';
    if (mode==='europe') return earned>=7?'Şehri ele geçirdin.':'Şehir düşmanın elinde kaldı.';
    if (mode==='march') return earned>=7?'Ödülünü seçebilirsin.':'Bir moral kaybettin.';
    return 'Sefer skoruna +'+earned*10+' puan.';
  }
  let clash=false;
  function show(field, mode) {
    const stage=$('fieldScreen');
    stage.hidden=false;
    const map=maps[field.map], drill=mode==='drill', live=Boolean(field.waves);
    const lead=officers[field.officer], reserveGain=field.officer==='ney'?5:3;
    if (drill) veteran=field.veteran;
    const over=settled(field), last=over && field.round===2;
    const animate=clash && !matchMedia('(prefers-reduced-motion: reduce)').matches;
    clash=false;
    const head=node('div','stageBadgeRow');
    head.append(node('span','stageType',battleLabel(mode,field,map)),
      node('b','stageYear','Tur '+(field.round+1)+' / 3'));
    const title=node('div','battleTitle');
    title.append(node('h1','',mode==='europe'?Europe.cities[store.europe.target].name:map.name),node('b','',score(field)+' / 12 puan'));
    const history=node('div','roundHistory');
    for (let i=0;i<3;i++) {
      const item=node('div',i===field.round?'current':'');
      item.append(node('span'),
        node('b','',field.history[i] ? '+'+field.history[i].points : ''));
      history.append(item);
    }
    // A card can move the star, so the current label follows every order.
    const nameRounds=()=>[...history.children].forEach((item,i)=>{
      const star=field.history[i]?.star ?? (i===field.round?starOf(field):waveOf(field,i).objective);
      item.firstChild.textContent=(i+1)+'. tur · '+map.lines[star].name;
    });
    const track=node('div','fieldTrack');
    const board=node('div','warBoard');
    board.append(cartography(map));
    const fronts=node('div','fronts');
    board.append(fronts);
    // The triangle is the one rule players keep forgetting, so it stays on screen.
    const cycle=node('p','cycle');
    cycle.append(node('b','','Piyade'),' › ',node('b','','Süvari'),' › ',node('b','','Topçu'),' › ',node('b','','Piyade'),node('span','','üstünlük +3'));
    const status=node('div','battleStatus');
    status.setAttribute('role','status');
    const hand=node('div','hand');
    hand.setAttribute('role','group');
    hand.setAttribute('aria-label','Emir kartların');
    const orders=node('div','orders');
    const guide=node('details','fieldGuide');
    guide.open=!drill && !field.round && !store.meta.runs && !store.meta.battlesWon;
    guide.append(node('summary','','Savaş kuralları ve gelecek turlar'),
      node('p','','İki mavi birliğe sırayla dokunarak yerlerini değiştir. Kırmızı düşmanın gücüne eşit veya daha güçlüysen cepheyi alırsın. Yıldızlı cephe 2, diğerleri 1 puan verir. Üç turda 7 puanla kazanırsın.'),
      node('p','','Piyade süvariye, süvari topçuya, topçu piyadeye karşı +3 alır. Araziye uygun birlik +'+(field.officer==='soult'?3:2)+' alır. '+
        (field.officer==='davout'?'Davout’nun birlikleri yorulmaz. ':Field.granted(field,'taze')?'':'Aynı cephede üst üste kalan birlik 1 güç kaybeder. ')+'Bir turda tek cepheye yedek gönderebilirsin.'),
      ...(live?[node('p','','Her turda bir cephe sis altındadır. Gözcüler iki birlik bildirir, yalnızca biri gerçektir. Her keşif hakkı bir turun sisini kaldırır.')]:[]),
      ...(field.rights || []).map(Rights.named).map(right=>node('p','','Rütbe yetkin · '+right.name+': '+right.text)),
      ...(field.hand?[node('p','','Her tur bir emir kartı oynayabilirsin, her kart muharebede bir kez kullanılır. Kartı emri verene kadar geri alabilirsin. Hemen etki eden kartlar geri alınmaz.')]:[]),
      node('p','','Temel güç · '+Field.types.map(t=>corps[t].name+' '+field.base[t]).join(' · ')));
    if (mode==='run') guide.append(node('p','','7 piyade, 3 süvari veya 3 topçu kendi sınıfına +1 verir. 14 piyade, 6 süvari veya 6 topçu bir +1 daha ekler. Hiç birliğin kalmadıysa o sınıf −1 alır. Ordu 25’in altındayken tüm birlikler −1 alır.'));
    for (let round=field.round+1;round<3;round++) {
      const wave=waveOf(field,round), fog=fogOf(field,round);
      guide.append(node('p','',(round+1)+'. tur · '+wave.enemy.map((u,i)=>{
        const names=fog?.front===i ? Field.types.filter(t=>t===u.type||t===fog.decoy).map(t=>corps[t].name).join(' veya ') : corps[u.type].name;
        return (i===wave.objective?'★ ':'')+names+' '+(u.power+Field.starred(field,i===wave.objective));
      }).join(' / ')));
    }
    let selected=null, aim=null, note='';
    // Aimed cards wait for a front, instant ones for a second tap.
    function play(id) {
      const reason=Field.blocked(field,id);
      if (field.card?.id===id) Field.command(field,null);
      else if (reason) {note=cards[id].name+' · '+reason;selected=aim=null;return paint();}
      else if (aim===id && cards[id].instant) {Field.command(field,id);aim=null;playSfx('click');}
      else if (cards[id].aim && selected!==null) {Field.command(field,id,selected);selected=aim=null;}
      else if (cards[id].aim || cards[id].instant) {aim=aim===id?null:id;selected=null;return paint();}
      else {Field.command(field,id);aim=null;}
      saveStore();
      paint();
    }
    function paintHand() {
      if (!field.hand) return;
      const held=over ? [] : field.hand;
      const used=field.card && (over || cards[field.card.id].instant) ? field.card.id : null;
      const face=id=>{
        const on=field.card?.id===id, reason=Field.blocked(field,id);
        const b=button('orderCard '+cards[id].kind,'',()=>{
          play(id);
          [...hand.children].find(c=>c.dataset.card===id)?.focus({preventScroll:true});
        });
        b.dataset.card=id;
        b.classList.toggle('aiming',aim===id);
        b.classList.toggle('shut',!on && Boolean(reason));
        b.setAttribute('aria-pressed',on);
        b.append(node('b','',cards[id].name),node('span','',aim===id ? (cards[id].aim?'Bir cepheye dokun.':'Oynamak için yeniden dokun. Geri alınmaz.') :
          on && cards[id].aim ? map.lines[field.card.at].name+' cephesine verildi.' : cards[id].text));
        return b;
      };
      hand.replaceChildren(...held.map(face));
      if (used) hand.append(node('p','usedCard','Bu turun emri · '+cards[used].name));
      hand.hidden=!hand.childElementCount;
    }
    function paint() {
      const {lines,low,high}=outlook(field);
      const earned=score(field), points=over?field.history[field.round].points:low;
      const tiles=lines.map((line,i)=>{
        const land=map.lines[i], mist=!line.enemy;
        const tile=button('front','',()=>{
          if (aim && cards[aim].aim) {
            Field.command(field,aim,i);
            aim=null;
            saveStore();
          } else if (selected===null) selected=i;
          else if (selected===i) selected=null;
          else {
            [field.order[selected],field.order[i]]=[field.order[i],field.order[selected]];
            selected=null;
            saveStore();
          }
          paint();
          fronts.children[i].focus({preventScroll:true});
        });
        tile.disabled=over;
        tile.classList.toggle('selected',selected===i);
        tile.classList.toggle('target',Boolean(aim && cards[aim].aim));
        tile.classList.toggle('marked',field.card?.at===i);
        tile.style.setProperty('--n',i);
        tile.setAttribute('aria-pressed',selected===i);
        const power=mist && line.range[0]!==line.range[1] ? line.range.join('–') : mist ? line.range[0] : line.power;
        const verdict=line.won===null ? 'belirsiz' : line.won ? line.points+' puan' : '0 puan';
        tile.setAttribute('aria-label',land.name+' · '+corps[land.fav].name+' arazisi · '+line.points+' puanlık cephe · Düşman '+
          (mist?'sis altında, '+line.suspects.map(t=>corps[t].name).join(' veya '):corps[line.enemy].name)+' '+line.opposing+
          ' · Senin birliğin '+corps[line.type].name+' '+power+' · '+verdict);
        const location=node('span','location');
        location.append(node('b','',(line.points===2?'★ ':'')+land.name),node('small','',corps[land.fav].name+' +'+(field.officer==='soult'?3:2)));
        const mine=counter(line.type,power,'blue');
        if (line.reserve) mine.append(node('i','','+'+line.reserve));
        tile.append(mist?fogged(line):counter(line.enemy,line.opposing,'red'),location,mine,
          node('span','verdict '+(line.won===null?'open':line.won?'hold':'lost'),line.left?'Bırakıldı':line.won===null?'? '+line.points+' puan':line.won?'✓ +'+line.points+' puan':'× 0 puan'));
        if (over) tile.classList.add(line.won?'taken':'given');
        return tile;
      });
      fronts.replaceChildren(...tiles);
      paintHand();
      nameRounds();
      track.replaceChildren(...Array.from({length:12},(_,i)=>node('i',i<earned?'filled':over?'':i<earned+low?'forecast':i<earned+high?'maybe':'')));
      const range=low===high?'+'+low:'+'+low+' ile +'+high+' arası';
      const caption=last ? (earned>=7?'Zafer':'Yenilgi')+(drill && earned>=7?' · '+medal(earned,field.veteran)+' madalya':'') :
        over ? 'Tur sonucu · +'+points+' puan' : 'Bu dizilişle '+range+' puan';
      const need=7-earned;
      const hint=last ? finalHint(mode,earned) :
        over ? (need>0?'Zafer için '+need+' puan daha gerekiyor. ':'Zafer garanti. ')+(field.officer==='davout' || Field.granted(field,'taze')?'':'Aynı yerde kalan birlikler 1 güç kaybeder.') :
        note ? note :
        aim ? cards[aim].name+' · '+(cards[aim].aim?'etkileyeceği cepheye dokun.':'hemen etki eder, geri alınmaz.') :
        field.hand && !field.card && !store.meta.cardsPlayed?.length ? 'Haritanın altındaki emir kartlarından her tur birini oynayabilirsin. Düşman kartsız geçilemeyecek kadar güçlü.' :
        selected===null ? (fogOf(field)?'Sisli cephede iki birlikten biri var. ':'')+'Yer değiştirmek için iki mavi birliğe sırayla dokun.' :
        !reserves(field) || field.reserve!==null ? 'Yer değiştirmek için diğer mavi birliğe dokun.' :
        'Başka bir birlikle değiştir veya seçili cepheye yedek gönder.';
      status.replaceChildren(node('b','',caption),node('span','',hint));
      note='';
      if (selected!==null) {
        const l=lines[selected];
        const parts=[corps[l.type].name+' '+field.base[l.type]];
        if (l.counter) parts.push('üstünlük +3');
        if (l.terrain) parts.push('arazi +'+l.terrain);
        if (l.command) parts.push(lead.name+' +1');
        if (l.fatigue) parts.push('yorgunluk −1');
        if (l.reserve) parts.push('yedek +'+l.reserve);
        if (l.order) parts.push(cards[field.card.id].name+' '+(l.order<0?'−'+-l.order:'+'+l.order));
        if (l.march) parts.push('yürüyüş +'+l.march);
        for (const a of l.aid) parts.push(Rights.named(a.id).name+' +'+a.power);
        if (l.range && l.range[0]!==l.range[1]) parts.push('üstünlük varsa +3');
        status.append(node('small','',parts.join(' · ')+' = '+(l.range?l.range[0]===l.range[1]?l.range[0]:l.range.join('–'):l.power)));
      }
      if (!over) {
        const stock=reserves(field);
        const reserve=button('btnSecondary',field.reserve!==null?'Yedeği geri çek':!stock?'Yedek bitti':'Yedek +'+reserveGain+(stock>1?'\u00a0·\u00a0'+stock:''),()=>{
          if (field.reserve!==null) field.reserve=null;
          else if (selected===null) return showToast('Önce destek vereceğin mavi birliği seç.');
          else field.reserve=selected;
          selected=null;
          saveStore();
          paint();
        });
        reserve.disabled=!stock && field.reserve===null;
        const send=button('btnPrimary','Emri ver',()=>{
          if (settled(field)) return;
          const card=field.card?.id;
          if (card) store.meta.cardsPlayed=[...new Set([...(store.meta.cardsPlayed||[]),card])];
          Field.resolve(field);
          if (drill && field.round===2) {
            const key=recordKey(field.map,field.veteran);
            store.meta.drills[key]=Math.max(score(field),store.meta.drills[key]||0);
          }
          if (mode==='daily' && field.round===2) Daily.finish(field);
          saveStore();
          clash=true;
          for (let i=0;i<3;i++) setTimeout(()=>playSfx('cannon'),i*240);
          render();
          $('fieldScreen').querySelector('.orders .btnPrimary')?.focus({preventScroll:true});
        });
        orders.replaceChildren(reserve,send);
        if (live && field.officer!=='murat') {
          const eye=button('btnSecondary',field.scouts>1?'Keşif ×'+field.scouts:field.scouts?'Keşif':'Keşif bitti',()=>{
            Field.scout(field);
            saveStore();
            playSfx('click');
            paint();
          });
          eye.disabled=!field.scouts || !fogOf(field);
          reserve.after(eye);
        }
      } else if (!last) {
        orders.replaceChildren(button('btnPrimary',(field.round+2)+'. tura geç ›',()=>{
          Field.advance(field);
          saveStore();
          render();
        }));
      } else if (drill) {
        orders.replaceChildren(button('btnSecondary','Haritalar',leaveDrill),button('btnPrimary','Tekrar oyna',()=>{
          store.drill=Field.begin(field.map,field.veteran);
          saveStore();
          render();
        }));
      } else if (mode==='daily') {
        orders.replaceChildren(button('btnPrimary','Sonucu gör ›',()=>{
          store.daily=null;
          saveStore();
          render();
          window.scrollTo(0,0);
        }));
      } else if (mode==='europe') {
        orders.replaceChildren(button('btnPrimary','Haritaya dön ›',()=>Atlas.finish(field)));
      } else if (mode==='march') {
        orders.replaceChildren(button('btnPrimary','Yürüyüşe devam et ›',()=>March.finish(field)));
      } else {
        orders.replaceChildren(button('btnPrimary','Sefere devam et ›',()=>{
          const r=store.run;
          const battle=CHAPTERS[r.chapterIdx].steps[r.stepIdx];
          runBattle(battle,{label:lead?lead.name+' komutasında':'Saha komutası',officer:field.officer,loot:battle.tactics[0].loot},earned);
          window.scrollTo(0,0);
        }));
      }
    }
    function leaveDrill() {
      store.drill=null;
      saveStore();
      render();
      window.scrollTo(0,0);
    }
    const footer=node('div','stageBadgeRow');
    footer.append(node('small','','Zafer hedefi · 7 puan'),link(drill?'#sefer':'#menu',drill && store.run?'Sefere dön':'Ana menü'));
    if (drill && !last) footer.append(button('textLink','Talimi bırak',()=>{
      if (confirm('Bu talimi bırakıp haritalara dönmek istiyor musun?')) leaveDrill();
    }));
    const command=node('p','commander');
    if (lead) command.append(node('b','',lead.name),' '+lead.text);
    paint();
    stage.replaceChildren(head,title,track,unitLine(field.rights),...(lead?[command]:[]),board,cycle,...(field.hand?[hand]:[]),status,orders,history,guide,footer);
    if (over) board.classList.add('settled');
    if (animate) board.classList.add('clash');
  }
  return { render:show, lobby, cartography, counter, node, button, granted, privileges, rankHere };
})();
