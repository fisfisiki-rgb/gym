'use strict';

const Table = (() => {
  const { maps, corps, medal, preview, gain, score, settled } = Field;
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
    box.append(icon,node('b','',value),node('small','',corps[type].name));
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
  function show(field, drill) {
    const stage=$('fieldScreen');
    stage.hidden=false;
    const map=maps[field.map];
    if (drill) veteran=field.veteran;
    const over=settled(field), last=over && field.round===2;
    const head=node('div','stageBadgeRow');
    head.append(node('span','stageType',drill?'Talim · '+(field.veteran?'Mareşal':'Subay'):'Sefer · '+map.year),
      node('b','stageYear','Tur '+(field.round+1)+' / 3'));
    const title=node('div','battleTitle');
    title.append(node('h1','',map.name),node('b','',score(field)+' / 12 puan'));
    const history=node('div','roundHistory');
    map.waves.forEach((wave,i)=>{
      const item=node('div',i===field.round?'current':'');
      item.append(node('span','', (i+1)+'. tur · '+map.lines[wave.objective].name),
        node('b','',field.history[i] ? '+'+field.history[i].points : ''));
      history.append(item);
    });
    const track=node('div','fieldTrack');
    const board=node('div','warBoard');
    board.append(cartography(map));
    const fronts=node('div','fronts');
    board.append(fronts);
    const status=node('div','battleStatus');
    status.setAttribute('role','status');
    const orders=node('div','orders');
    const guide=node('details','fieldGuide');
    guide.append(node('summary','','Savaş kuralları ve gelecek turlar'),
      node('p','','İki mavi birliğe sırayla dokunarak yerlerini değiştir. Kırmızı düşmanın gücüne eşit veya daha güçlüysen cepheyi alırsın. Yıldızlı cephe 2, diğerleri 1 puan verir. Üç turda 7 puanla kazanırsın.'),
      node('p','','Piyade süvariye, süvari topçuya, topçu piyadeye karşı +3 alır. Araziye uygun birlik +2 alır. Aynı cephede üst üste kalan birlik 1 güç kaybeder. Yedeği muharebe başına yalnızca bir tur kullanabilirsin.'),
      node('p','','Temel güç · '+Field.types.map(t=>corps[t].name+' '+field.base[t]).join(' · ')));
    if (!drill) guide.append(node('p','','7 piyade, 3 süvari veya 3 topçu kendi sınıfına +1 verir. Hiç birliğin kalmadıysa o sınıftaki muhafızlar −1 alır. Ordu 25’in altındayken tüm birlikler −1 alır.'));
    map.waves.slice(field.round+1).forEach((wave,j)=>{
      guide.append(node('p','', (field.round+j+2)+'. tur · '+wave.enemy.map((u,i)=>
        (i===wave.objective?'★ ':'')+corps[u.type].name+' '+(u.power+Number(field.veteran && i===wave.objective))).join(' / ')));
    });
    let selected=null;
    function paint() {
      const lines=preview(field);
      const points=gain(lines);
      const earned=score(field);
      const tiles=lines.map((line,i)=>{
        const land=map.lines[i];
        const tile=button('front','',()=>{
          if (selected===null) selected=i;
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
        tile.setAttribute('aria-pressed',selected===i);
        tile.setAttribute('aria-label',land.name+' · '+corps[land.fav].name+' artı iki · '+line.points+' puanlık cephe · Düşman '+corps[line.enemy].name+' '+line.opposing+
          ' · Senin birliğin '+corps[line.type].name+' '+line.power+' · '+(line.won?line.points+' puan':'0 puan'));
        const location=node('span','location');
        location.append(node('b','',(line.points===2?'★ ':'')+land.name),node('small','',corps[land.fav].name+' +2'));
        const mine=counter(line.type,line.power,'blue');
        if (line.reserve) mine.append(node('i','','+3'));
        tile.append(counter(line.enemy,line.opposing,'red'),location,mine,
          node('span','verdict '+(line.won?'hold':'lost'),line.won?'✓ +'+line.points+' puan':'× 0 puan'));
        return tile;
      });
      fronts.replaceChildren(...tiles);
      track.replaceChildren(...Array.from({length:12},(_,i)=>node('i',i<earned?'filled':!over&&i<earned+points?'forecast':'')));
      const caption=last ? (earned>=7?'Zafer':'Yenilgi')+(drill && earned>=7?' · '+medal(earned,field.veteran)+' madalya':'') :
        over ? 'Tur sonucu · +'+points+' puan' : 'Bu dizilişle +'+points+' puan';
      const hint=last ? (drill?'En iyi sonuç bu harita ve zorluk için kaydedildi.':'Sefer skoruna +'+earned*10+' puan.') :
        over ? 'Sonraki turda aynı yerde kalan birlikler 1 güç kaybeder.' :
        selected===null ? 'Yer değiştirmek için iki mavi birliğe sırayla dokun. ★ çift puan.' :
        field.spent || field.reserve!==null ? 'Yer değiştirmek için diğer mavi birliğe dokun.' :
        'Başka bir birlikle değiştir veya seçili cepheye yedek gönder.';
      status.replaceChildren(node('b','',caption),node('span','',hint));
      if (selected!==null) {
        const l=lines[selected];
        const parts=[corps[l.type].name+' '+field.base[l.type]];
        if (l.counter) parts.push('üstünlük +3');
        if (l.terrain) parts.push('arazi +2');
        if (l.fatigue) parts.push('yorgunluk −1');
        if (l.reserve) parts.push('yedek +3');
        status.append(node('small','',parts.join(' · ')+' = '+l.power));
      }
      if (!over) {
        const reserve=button('btnSecondary',field.spent?'Yedek kullanıldı':field.reserve!==null?'Yedeği geri çek':'Yedek +3',()=>{
          if (field.reserve!==null) field.reserve=null;
          else if (selected===null) return showToast('Önce destek vereceğin mavi birliği seç.');
          else field.reserve=selected;
          selected=null;
          saveStore();
          paint();
        });
        reserve.disabled=field.spent;
        const send=button('btnPrimary','Emri ver',()=>{
          if (settled(field)) return;
          Field.resolve(field);
          if (drill && field.round===2) {
            const key=recordKey(field.map,field.veteran);
            store.meta.drills[key]=Math.max(score(field),store.meta.drills[key]||0);
          }
          saveStore();
          playSfx('cannon');
          render();
          $('fieldScreen').querySelector('.orders .btnPrimary').focus({preventScroll:true});
        });
        orders.replaceChildren(reserve,send);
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
      } else {
        orders.replaceChildren(button('btnPrimary','Sefere devam et ›',()=>{
          const r=store.run;
          const battle=CHAPTERS[r.chapterIdx].steps[r.stepIdx];
          runBattle(battle,{label:'Saha komutası',loot:battle.tactics[0].loot},earned);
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
    paint();
    stage.replaceChildren(head,title,track,board,status,orders,history,guide,footer);
    if (over) board.classList.add('settled');
  }
  return { render:show, lobby };
})();
