'use strict';

// Independent practice positions use the same combat resolver as the campaign.
// Keep only questions with exactly one correct answer among the choices.
function tacticsRound(engine,seed) {
  const {maps,types,preview,gain,begin,random,shuffled}=engine;
  const rand=random(seed), pool=[[],[],[]];
  const orders=types.flatMap(t=>types.filter(u=>u!==t).map(u=>[t,u,types.find(v=>v!==t && v!==u)]));
  for(const [id,map] of Object.entries(maps)) {
    for(const wave of map.waves) {
      const base={...begin(id),waves:[wave]};
      const assess=(order,reserve=null)=>{
        const lines=preview({...base,order,reserve});
        return {order,reserve,lines,points:gain(lines)};
      };
      const plans=orders.map(order=>assess(order));
      const add=(stage,options,front=null)=>{
        const best=Math.max(...options.map(o=>o.points));
        if(options.filter(o=>o.points===best).length===1) pool[stage].push({id,wave,stage,front,options,best});
      };
      for(let front=0;front<3;front++){
        const options=types.map(type=>{
          const plan=plans.find(p=>p.order[front]===type);
          return {...plan,points:Number(plan.lines[front].won)};
        });
        add(0,options,front);
      }
      for(const order of orders) add(1,types.map((_,i)=>assess(order,i)));
      const sorted=plans.sort((a,b)=>b.points-a.points);
      if(sorted[0].points>sorted[1].points) add(2,shuffled([sorted[0],sorted[1],sorted[3]],rand));
    }
  }
  const used=new Set();
  return pool.map(choices=>{
    const next=shuffled(choices,rand).find(q=>!used.has(q.id)) || choices[0];
    used.add(next.id);
    return next;
  });
}
if(typeof module!=='undefined') module.exports=tacticsRound;
else (() => {
  const {node,button,counter,cartography}=Table;
  const {corps,maps}=Field;
  const dialog=$('tactics'), body=$('tacticsBody'), name=t=>corps[t].name;
  const TACTICS_KEY='napoleon.tactics.v1';
  function loadTactics() {
    try {
      const d=JSON.parse(localStorage.getItem(TACTICS_KEY));
      if(d && Array.isArray(d.byStage) && d.byStage.length===3) return d;
    } catch {}
    return {total:0,correct:0,byStage:[[0,0],[0,0],[0,0]],recent:[]};
  }
  function saveTactics(d) {
    try { localStorage.setItem(TACTICS_KEY,JSON.stringify(d)); } catch {}
    window.dispatchEvent(new Event('napoleontactics'));
  }
  let quiz,index,score,round=0;
  function start() {
    quiz=tacticsRound(Field,questDay()+'-'+round++);
    index=score=0;
    paint();
  }
  function paint() {
    const q=quiz[index],map=maps[q.id],stage=q.stage;
    const head=node('h3','',map.name+' · '+['Birlik seçimi','Yedek kuvvet','Diziliş'][stage]);
    const board=node('div','puzzleMap');
    board.append(cartography(map));
    map.lines.forEach((front,i)=>{
      if(stage===0 && i!==q.front) return;
      const line=node('div');
      const enemy=q.wave.enemy[i];
      line.append(counter(enemy.type,enemy.power,'red'),
        node('b','',(stage && i===q.wave.objective?'★ ':'')+front.name),
        node('span','',name(front.fav)+' +2'));
      if(stage===1) {
        const order=q.options[0].order;
        const plain=Field.preview({...Field.begin(q.id),order,waves:[q.wave]});
        line.append(counter(order[i],plain[i].power,'blue'));
      }
      board.append(line);
    });
    const prompt=node('strong','',[
      'Hangi birlik bu cepheyi alır?',
      'En çok puan için +3 yedeği nereye gönderirsin?',
      'Soldan sağa hangi diziliş en çok puanı alır?'
    ][stage]);
    const help=node('p','puzzleHelp',stage===1?'Mavi güçlere arazi ve birlik üstünlüğü dahil.':
      'Temel güç 5. Arazi +2, birlik üstünlüğü +3. Piyade süvariyi, süvari topçuyu, topçu piyadeyi yener.');
    help.append(' Eşitlik yeterli.'+(stage?' Yıldızlı cephe 2, diğerleri 1 puan.':''));
    const answers=node('div','puzzleChoices'), result=node('div','puzzleResult');
    result.setAttribute('role','status');
    const label=o=>stage===0?name(o.order[q.front]):stage===1?map.lines[o.reserve].name:o.order.map(name).join(' · ');
    function answer(selected) {
      const best=q.options.find(o=>o.points===q.best);
      const correct=selected===best;
      if(correct) score++;
      const stats=loadTactics();
      stats.total++;
      if(correct) stats.correct++;
      stats.byStage[stage][0]+=Number(correct);
      stats.byStage[stage][1]++;
      const more=index<quiz.length-1;
      if(!more) {
        stats.recent=[...(stats.recent||[]),score].slice(-12);
      }
      saveTactics(stats);

      q.options.forEach((o,i)=>{
        const b=answers.children[i];
        b.disabled=true;
        b.classList.toggle('right',o===best);
        b.classList.toggle('wrong',o===selected && !correct);
        b.append(node('small','',stage?o.points+' puan':o.lines[q.front].power+' güç'));
      });
      const lines=stage?best.lines:[best.lines[q.front]];
      const explanation=lines.map(l=>name(l.type)+' '+l.power+(l.won?' ≥ ':' < ')+l.opposing).join('  ·  ');
      const bestLine=lines[0];
      result.append(node('b','',correct?'Doğru hamle':'En iyi seçim · '+label(best)),
        node('p','',stage ? explanation : '5 temel'+(bestLine.terrain?' + 2 arazi':'')+(bestLine.counter?' + 3 üstünlük':'')+' = '+bestLine.power+' güç. Rakibin gücü '+bestLine.opposing+'.'));
      if(!more) {
        const overallPct=Math.round(stats.correct*100/Math.max(1,stats.total));
        result.append(node('strong','','Sonuç · '+score+' / 3 doğru · Genel isabet %'+overallPct+' ('+stats.correct+'/'+stats.total+')'));
      }
      const next=button('btnPrimary',more?'Sonraki soru':'Yeni üç soru',()=>{
        if(more) {index++;paint();} else start();
      });
      result.append(next);
      next.focus({preventScroll:true});
      next.scrollIntoView({block:'nearest'});
    }
    for(const option of q.options) answers.append(button('',label(option),()=>answer(option)));
    $('tacticsCount').textContent=(index+1)+' / 3';
    body.replaceChildren(head,board,prompt,help,answers,result);
    dialog.scrollTop=0;
    if(dialog.open) answers.firstChild.focus({preventScroll:true});
  }
  $('openTactics').onclick=()=>{start();dialog.showModal();};
  $('closeTactics').onclick=()=>dialog.close();
  window.addEventListener('hashchange',()=>dialog.close());
})();
