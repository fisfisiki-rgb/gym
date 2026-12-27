'use strict';

// Local training simulation. No access to task completion, saves, XP or weekly HP.
const BattlePhysics=(()=>{
  const clamp=(x,min=0,max=1)=>Math.max(min,Math.min(max,x));
  // Points in the remaining paintings, expressed as fractions of their uncut width/height.
  const marks={
    night:[[.70,.178],[.674,.292],[.77,.28],[.804,.52]],
    spring:[[.663,.217],[.73,.405],[.636,.405],[.775,.265]],
    snow:[[.66,.312],[.699,.38],[.648,.235],[.753,.508]]
  };
  const bodies={
    night:[[.71,.217,.055,.164],[.798,.32,.134,.247],[.615,.34,.116,.086],[.83,.51,.063,.115]],
    spring:[[.666,.258,.081,.19],[.8,.38,.154,.28],[.771,.71,.108,.17],[.49,.63,.097,.17],[.595,.426,.087,.13]],
    snow:[[.665,.334,.065,.149],[.73,.236,.09,.165],[.75,.53,.054,.16],[.598,.435,.056,.13],[.493,.105,.17,.125],[.86,.16,.12,.17]]
  };
  function target(sky,frame,cam,sequence){
    const r=clamp(cam.f*.048,16,42);
    if(sky==='ember'){
      const dragon=frame.dragon ||= BattleDragon.rig(cam);
      const [x,y]=cam.project(dragon.spots[sequence%dragon.spots.length]);
      return {x,y,r,sequence};
    }
    const spots=marks[sky].map(([x,y])=>[frame.left+frame.sw*x,frame.top+frame.sh*y])
      .filter(([x,y])=>x>=r && x<=cam.w-r && y>=Math.max(r,cam.h*.14) && y<=cam.h*.78 && y<=cam.h-r);
    const [x,y]=spots[sequence%spots.length] || [frame.tx,frame.ty];
    return {x,y,r,sequence};
  }
  function grade(sky,frame,mark,x,y,ms,contact){
    if(Math.hypot(x-mark.x,y-mark.y)<=mark.r) return golden(ms)?'perfect':'critical';
    if(sky==='ember'){
      if(contact===undefined)contact=BattleDragon.trace(frame.dragon,x,y);
      return contact?'hit':'miss';
    }
    const u=(x-frame.left)/frame.sw,v=(y-frame.top)/frame.sh;
    return bodies[sky].some(([cx,cy,w,h])=>((u-cx)/w)**2+((v-cy)/h)**2<=1)?'hit':'miss';
  }
  const golden=t=>t>=560 && t<=900;
  function path(p,t){
    const v=BattleModel.lerp(p.from,p.to,t);
    const lift=4*t*(1-t);
    v[1]+=lift*p.arc;
    v[0]+=lift*p.bend;
    if(p.style==='spiral'){
      v[0]+=Math.cos(t*Math.PI*3)*lift*.39;
      v[1]+=Math.sin(t*Math.PI*3)*lift*.39;
    }
    return v;
  }
  return {target,grade,path,clamp,golden};
})();

function createBattleFx({arena,ammo,hit,sound,reduce,chargeCue}) {
  const view=arena.querySelector('#arenaView'), sky=arena.querySelector('#arenaSky');
  const solid=arena.querySelector('#arenaSolid'), fx=arena.querySelector('#arenaFx');
  const ctx=fx.getContext('2d'), {clamp,target,grade,path,golden}=BattlePhysics;
  const {add,sub,mul,unit}=BattleModel;
  const tau=Math.PI*2,rand=(a,b)=>a+Math.random()*(b-a);
  let engine,cam,frame,scene,immersive=false,seq=0,raf=0,hold=null,aim=null;
  let shots=[],bursts=[],sparks=[],feedback=null,shake=0,shotTime=-1000,pauseUntil=0;
  let last=0,goldCue=false,releasePower=0,flash=null,tracking=null;
  let reaction=null,knight=null;
  let idleTimer=0,visible=true,releaseDraw=0,shotAim=null;
  if(window.IntersectionObserver){
    new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      if(visible)wake();
    }).observe(arena);
  }
  reduce.addEventListener?.('change',wake);
  const mark=()=>target(scene,frame,cam,seq);
  const tint=a=>a.id==='sling'?'#ffb652':a.c1;
  function startEngine(){
    if(engine!==undefined)return;
    try{engine=BattleModel.renderer(solid);}catch{engine=null;}
    engine ||= BattleModel.software(ctx);
  }
  solid.addEventListener('webglcontextlost',e=>{e.preventDefault();engine=BattleModel.software(ctx);wake();});
  solid.addEventListener('webglcontextrestored',()=>{engine=undefined;startEngine();wake();});

  function cancel(){
    hold=null;goldCue=false;chargeCue('');wake();
  }
  function clear(){
    cancelAnimationFrame(raf);raf=0;
    if(idleTimer)window.clearTimeout(idleTimer);
    reaction=knight=null;
    idleTimer=0;shotAim=null;releaseDraw=0;
    shots=[];sparks=[];bursts=[];hold=aim=feedback=flash=null;
    pauseUntil=last=shake=seq=0;shotTime=-1000;tracking=null;chargeCue('');
    view.style.transform='';
    ctx.clearRect(0,0,fx.width,fx.height);
    if(engine && cam)engine.start(cam,scene);
  }
  function resize(expanded=immersive){
    const w=arena.clientWidth,h=arena.clientHeight, name=arena.dataset.sky;
    if(!w||!h||!name)return false;
    if(cam && w===cam.w && h===cam.h && name===scene && immersive===expanded)return true;
    clear();
    scene=name;immersive=expanded;
    cam=BattleModel.camera(w,h);
    frame=QuestArt.arenaAim(scene,w,h);
    if(scene==='ember'){
      frame.dragon=BattleDragon.rig(cam);
      const {feet,span}=frame.dragon;
      view.style.setProperty('--far-paw',feet[0][1]+span*.093+'px');
      view.style.setProperty('--near-paw',feet[1][1]+span*.12+'px');
    }
    const dpr=Math.min(2,window.devicePixelRatio||1,1900/Math.max(w,h));
    for(const canvas of [fx,solid]){
      canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    }
    ctx.setTransform(dpr,0,0,dpr,0,0);
    const {sw,sh,left,top}=frame;
    Object.assign(sky.style,{width:sw+'px',height:sh+'px',left:left+'px',top:top+'px'});
    startEngine();
    wake();
    return true;
  }
  function wake(){
    if(idleTimer)window.clearTimeout(idleTimer);
    idleTimer=0;
    if(!raf && cam && !document.hidden)raf=requestAnimationFrame(draw);
  }
  function move(point){
    if(!resize())return;
    aim=point;
    if(hold && point){hold.point=point;hold.auto=false;}
    wake();
  }
  function begin(point){
    if(!resize() || hold)return;
    startEngine();
    const spot=point||mark();
    hold={point:spot,auto:!point,start:spot,time:performance.now()};
    chargeCue('Geriliyor');
    aim=point;goldCue=false;
    sound('draw',ammo(),0);
    wake();
  }
  function steer(dx,dy){
    if(!hold)return;
    move({x:clamp(hold.start.x+dx,0,cam.w),y:clamp(hold.start.y+dy,0,cam.h)});
  }
  function release(){
    if(!hold)return false;
    const {point,time,auto}=hold;
    hold=null;
    chargeCue('');
    shoot(auto?null:point,performance.now()-time);
    return true;
  }
  function pose(point,charge,now){
    const age=Math.max(0,now-shotTime);
    const draw=Math.max(charge,releaseDraw*clamp(1-age/155));
    const kick=age<210?Math.sin(Math.PI*Math.sqrt(age/210))*(.69+releasePower*.32):0;
    // Quick shots must settle before the next 325 ms automatic round.
    const reload=Math.sin(Math.PI*clamp((age-122)/(198+205*releaseDraw)))**2*(1-charge);
    return BattleModel.pose(cam,point.x,point.y,draw,reduce.matches?0:kick,
      reduce.matches?0:now,reduce.matches?0:reload);
  }
  function shoot(point=null,ms=0,special=false){
    if(!resize())return;
    startEngine();
    const now=performance.now(),spot=mark(),p=point||spot;
    const a=ammo(),power=special?1.45:golden(ms)?1.16:clamp(ms/650)*.83;
    const contact=frame.dragon?BattleDragon.trace(frame.dragon,p.x,p.y):null;
    const result=special?'special':grade(scene,frame,spot,p.x,p.y,ms,contact);
    const tension=clamp(ms/560);
    const origin=pose(tracking||p,tension,now).nock;
    shotAim=p;releaseDraw=tension;
    const anchor=contact?BattleDragon.follow(frame.dragon,contact):null;
    const depth=anchor?anchor[2]:7.4;
    const volley={result,power,ammo:a,done:false,spot};
    const count=special?7:a.pattern==='cataclysm'?2:a.count||1;
    shotTime=now;releasePower=power;
    sound(special?'special':'fire',a,power);
    flash={time:now,pos:cam.project(origin),color:tint(a),power};
    for(let i=0;i<count;i++){
      const lane=i%2?-(i+1)/2:i/2;
      const style=special?(i===count-1?'meteor':'spiral'):
        a.pattern==='cataclysm'?(i?'bolt':'meteor'):a.pattern;
      const overhead=['rain','meteor','bolt'].includes(style);
      const offset=lane*cam.f*.043;
      const x=clamp(p.x+offset,4,cam.w-4),y=clamp(p.y+Math.abs(offset)*.21,4,cam.h-4);
      const to=cam.point(x,y,depth);
      const from=overhead ? cam.point(x+(style==='bolt'?0:-cam.f*.19)+offset,-cam.h*.13,depth*.82) : origin;
      const beam=style==='beam'||style==='bolt';
      const travel=beam?72:(immersive?328:354)/(a.speed||1);
      const radius=(style==='meteor'?.26:style==='slash'?.17:.12)*(1+power*.56);
      const arc=style==='arc'?.58:style==='spread'?.22:style==='spiral'?.28:0;
      const delay=special && i===count-1?480:i*62;
      shots.push({from,to,style,volley,contact,offset:anchor?sub(to,anchor):null,start:now+delay,duration:reduce.matches?100:travel,
        arc,bend:lane*(special?.62:.35),radius,beam,index:i,
        bolt:style==='bolt'?Array.from({length:15},()=>rand(-.03,.03)*cam.f):null});
    }
    wake();
  }

  function impact(s,now){
    const v=s.volley, a=v.ammo, result=v.result;
    const miss=result==='miss', first=!v.done, big=result==='special' && s.style==='meteor';
    const power=miss?.28:big?2:(.63+v.power*.68+(a.bigImpact?.38:0))*(first?1:.48);
    const color=miss?'#bda590':result==='perfect'||big?'#ffc456':tint(a);
    const [x,y]=cam.project(s.to);
    if(first){
      v.done=true;
      if(!miss && immersive && v.spot.sequence===seq)seq++;
      hit(result,v.power);
      feedback={time:now,x,y,result,color};
    }
    if(first||big){
      sound(miss?'miss':'impact',a,power);
      if(!miss && !reduce.matches){
        if(frame.dragon)reaction={time:now,strength:clamp(.47+power*.53,0,1.53)};
        shake=Math.max(shake,power);
        pauseUntil=now+Math.min(78,26+power*29);
      }
    }
    const n=reduce.matches?0:Math.floor(9+power*24);
    for(let i=0;i<n;i++){
      const t=rand(0,tau), speed=rand(.9,5.7)*Math.sqrt(power);
      sparks.push({origin:s.to,vel:[Math.cos(t)*speed,Math.sin(t)*speed+1,rand(-6.8,1.1)],
        life:rand(.23,.69),age:0,width:rand(.7,2.5),color:i%3?color:'#fff1be',shard:i%5===0});
    }
    if(sparks.length>290)sparks.splice(0,sparks.length-290);
    bursts.push({x,y,power,color,age:0,bolt:s.bolt,beam:s.beam?cam.project(s.from):null,
      mist:Array.from({length:9},()=>[rand(-1,1),rand(-1,1),rand(.25,.85)])});
  }

  // Additive light on the weapon, airborne particles and the contact surface.
  function glow(x,y,r,color,alpha){
    if(r<=0||alpha<=0)return;
    const g=ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color);g.addColorStop(.27,color+'82');g.addColorStop(1,color+'00');
    ctx.globalAlpha=clamp(alpha);ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);
  }
  function line(x,y,u,v,color,width,alpha=1){
    ctx.globalAlpha=clamp(alpha);ctx.strokeStyle=color;ctx.lineWidth=width;
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke();
  }
  function ring(x,y,r,color,width,alpha,start=0,end=tau){
    ctx.globalAlpha=clamp(alpha);ctx.strokeStyle=color;ctx.lineWidth=width;
    ctx.beginPath();ctx.arc(x,y,r,start,end);ctx.stroke();
  }
  function projectile(s,t){
    if(s.beam)return;
    const a=s.volley.ammo, pos=path(s,t),[x,y]=cam.project(pos);
    const dir=unit(sub(path(s,t+.012),path(s,t-.012)));
    const radius=s.radius*(.31+t*.69);
    const size=cam.f*radius/pos[2],color=tint(a);
    if(engine)engine.shot(a,pos,dir,radius,t*10,s.volley.power*.52);
    const slash=s.style==='slash';
    const len=slash?19:13;
    let u=x,v=y;
    for(let i=1;i<=len;i++){
      const k=i/len,[px,py]=cam.project(path(s,Math.max(0,t-k*.52)));
      line(u,v,px,py,color,Math.max(.6,size*1.42*(1-k)),.39*(1-k));
      line(u,v,px,py,a.c2,Math.max(.5,size*.28*(1-k)),.86*(1-k));
      u=px;v=py;
    }
    if(slash){
      ctx.save();ctx.translate(x,y);ctx.rotate(s.index?-.52:.52);
      for(let i=-12;i<12;i++){
        const j=i/12,k=j+1/12;
        line(-j*j*size*2,j*size*4,-k*k*size*2,k*size*4,a.c2,(1.1-j*j)*size*.58);
      }
      ctx.restore();
    }
    glow(x,y,size*3,color,a.sfx==='stone'?.27:.68);
    if(!reduce.matches)glow(x,y,size*4,a.glow,.17);
  }
  function explosion(b){
    const {x,y,age,power,color}=b;
    const t=clamp(age/.5),r=clamp(cam.f*.134,28,125)*Math.sqrt(power);
    const fade=(1-t)**2;
    if(b.beam && t<.52){
      let [u,v]=b.beam;
      const n=b.bolt?.length||1;
      for(let i=1;i<=n;i++){
        const k=i/n,px=b.beam[0]*(1-k)+x*k+(i<n?b.bolt[i]:0),py=b.beam[1]*(1-k)+y*k;
        line(u,v,px,py,color,r*.27,fade*.42);
        line(u,v,px,py,color,r*.1,fade);
        line(u,v,px,py,'#fff8ed',r*.04,fade);
        u=px;v=py;
      }
    }
    if(!reduce.matches){
      ctx.globalCompositeOperation='source-over';
      for(const [dx,dy,scale] of b.mist)
        glow(x+dx*r*t,y+dy*r*t-r*t*.39,r*scale*(.33+t),'#543325',fade*.39);
      ctx.globalCompositeOperation='lighter';
      const size=r*(1-(1-t)**4);
      ring(x,y,size,color,1+fade*2,fade*.7);
      ring(x,y,size*.84,'#fff0b8',1,fade*.55,.6,4.3);
      if(t<.32) {
        for(let i=0;i<4;i++){
          const k=i*Math.PI/2+.34, l=r*(i%2?.58:1.29);
          line(x-Math.cos(k)*l,y-Math.sin(k)*l,x+Math.cos(k)*l,y+Math.sin(k)*l,color,1.6,(1-t*3)*.75);
        }
      }
    }
    glow(x,y,r*1.25,color,fade*(reduce.matches?.3:.86));
    glow(x,y,r*.46,'#fff4ce',fade*.85);
  }
  function particle(p){
    const at=t=>cam.project(add(add(p.origin,mul(p.vel,t)),[0,-5.6*t*t,0]));
    const [x,y]=at(p.age),[u,v]=at(Math.max(0,p.age-.028));
    if(p.shard)ctx.globalCompositeOperation='source-over';
    line(x,y,u,v,p.shard?'#542a15':p.color,p.width*(p.shard?1.9:1),1-(p.age/p.life)**2);
    if(p.shard)ctx.globalCompositeOperation='lighter';
    else if(p.width>1.9)glow(x,y,p.width*3,p.color,.3);
  }
  function reticle(now,p,ms){
    const t=mark(), gold=golden(ms), charging=!!hold;
    ctx.save();ctx.globalCompositeOperation='source-over';
    ctx.shadowColor='#160a02';ctx.shadowBlur=3;
    if(immersive||charging){
      const {x,y,r}=t;
      const a=reduce.matches?0:now*.00032;
      ring(x,y,r,'#241109',3,.66);
      ring(x,y,r,'#ffdf91',1.4,.92);
      for(let i=0;i<4;i++){
        const v=i*tau/4+a;
        ring(x,y,r+4,'#ffe5ab',2,.94,v-.33,v+.33);
        ctx.save();ctx.translate(x,y);ctx.rotate(v);ctx.fillStyle='#fff0bc';
        ctx.beginPath();ctx.moveTo(r-4,0);ctx.lineTo(r+9,3);ctx.lineTo(r+9,-3);ctx.fill();ctx.restore();
      }
    }
    if(aim||charging||immersive){
      const {x,y}=p;
      const col=gold?'#ffda5e':'#fff7de';
      const r=charging?22:9;
      if(charging){
        const fill=clamp(ms/560);
        ring(x,y,r,'#27120d',5,.68);
        ring(x,y,r,col,3,1,-Math.PI/2,-Math.PI/2+tau*fill);
        if(gold)glow(x,y,40,'#ffba28',.45);
      }
      for(let i=0;i<4;i++){
        const k=(i+.5)*tau/4;
        line(x+Math.cos(k)*5,y+Math.sin(k)*5,x+Math.cos(k)*(r-1),y+Math.sin(k)*(r-1),col,1.6);
      }
      ring(x,y,1.3,col,2,1);
    }
    if(feedback){
      const f=feedback, age=now-f.time, k=age/750, miss=f.result==='miss';
      const label={critical:'TAM İSABET',perfect:'KUSURSUZ',hit:'İSABET',miss:'ISKALADIN',special:'ÖZEL ATIŞ'}[f.result];
      const font=clamp(cam.f*.037,12,24);
      ctx.font='800 '+font+'px system-ui,sans-serif';ctx.textAlign='center';
      ctx.globalAlpha=clamp((1-k)*3);
      ctx.lineWidth=3;ctx.strokeStyle='#180f0baf';
      ctx.fillStyle=miss?'#efe0d6':f.result==='hit'?'#fffdee':'#ffdf7d';
      const x=clamp(f.x,font*4,cam.w-font*4);
      const y=clamp(f.y-(t.r+15)-(reduce.matches?0:22*k),font+8,cam.h-12);
      ctx.strokeText(label,x,y);ctx.fillText(label,x,y);
      if(!miss && age<270){
        for(let i=0;i<4;i++){
          const a=(i+.5)*tau/4,d=7+8*k;
          line(f.x+Math.cos(a)*d,f.y+Math.sin(a)*d,f.x+Math.cos(a)*(d+9),f.y+Math.sin(a)*(d+9),'#ffefc9',2,1-k);
        }
      }
      if(k>1)feedback=null;
    }
    ctx.restore();
  }
  function draw(now){
    raf=0;
    if(document.hidden||!arena.clientWidth)return;
    const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;
    const ms=hold ? Math.max(0,now-hold.time) : 0;
    const power=clamp(ms/560),age=now-shotTime;
    if(frame.dragon){
      if(reaction && (reduce.matches || now-reaction.time>=540))reaction=null;
      frame.dragon=BattleDragon.rig(cam,reduce.matches?0:now,reaction,knight);
    }
    const point=hold?.auto?mark():hold?.point||aim||(age<160 && shotAim)||mark();
    if(hold && golden(ms) && !goldCue){
      goldCue=true;chargeCue('Şimdi bırak');sound('ready',ammo(),1);
    } else if(hold && ms>900 && !hold.late){
      hold.late=true;chargeCue('Tam güç');
    }
    const paused=now<pauseUntil;
    if(!paused)shake*=Math.exp(-dt*14);
    if(shake<.012)shake=0;
    const force=reduce.matches?0:shake;
    const dx=force*(paused?-2.5:Math.sin(now*.093)*4),dy=force*(paused?2:Math.cos(now*.068)*3);
    view.style.transform=force?'translate('+dx+'px,'+dy+'px) scale('+(1+force*.042)+')':'';
    ctx.clearRect(0,0,cam.w,cam.h);
    ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
    if(engine)engine.start(cam,scene);
    const blend=reduce.matches||!tracking ? 1 : 1-Math.exp(-dt*23);
    tracking=tracking||{x:point.x,y:point.y};
    tracking.x+=(point.x-tracking.x)*blend;
    tracking.y+=(point.y-tracking.y)*blend;
    const following=Math.hypot(point.x-tracking.x,point.y-tracking.y)>.4;
    const model=pose(tracking,power,now);
    const loaded=reduce.matches?1:clamp((age-155)/(140+70*releaseDraw));
    knight=model.head;
    if(frame.dragon)engine.dragon(frame.dragon);
    engine.weapon(model,ammo(),power,loaded);
    ctx.globalCompositeOperation='lighter';
    if(frame.dragon){
      const {heat,span,mouth,spots}=frame.dragon;
      const [x,y]=cam.project(mouth);
      glow(x,y,span*(.073+.092*heat),'#ff590c',heat*.78);
      glow(...cam.project(spots[0]),span*.04,'#ff9b0a',.38);
      if(!reduce.matches){
        // A brief exhale follows the open jaw, with no damage to the player.
        const flame=clamp((heat-.41)*2.35);
        if(flame>0){
          let a=x,b=y;
          for(let i=1;i<=14;i++){
            const u=i/14,fade=1-u;
            const px=x-span*u*.234*flame;
            const py=y+span*u*flame*(.115-.09*u+.015*Math.sin(u*9-now*.021));
            const width=span*flame*(.01+.026*fade+.009*Math.sin(u*10+now*.017));
            glow(px,py,width*1.62,'#ff4b09',fade*.42);
            line(a,b,px,py,'#ff570c',width,fade*.87);
            line(a,b,px,py,'#ffdb69',width*.5,fade*.97);
            a=px;b=py;
          }
        }
        for(let i=0;i<10;i++){
          const u=(now*.00172+i*.31)%1;
          glow(x-span*heat*u*.214,y+span*u*(.027*Math.sin(4*i)-.026*u),
            span*.012*(1-u),'#ff9618',heat*(1-u));
        }
      }
    }
    if(hold){
      const start=cam.project(model.nock);
      const r=clamp(cam.f*.095,22,80)*(.45+power);
      const color=golden(ms)?'#ffb31b':tint(ammo());
      glow(...start,r,color,.28+.43*power);
      if(!reduce.matches)for(let i=0;i<14;i++){
        const a=tau*i/14+ms*.003,rad=r*(1-(ms/510+i*.17)%1);
        glow(start[0]+Math.cos(a)*rad,start[1]+Math.sin(a)*rad,3.3,color,.93);
      }
    }
    if(immersive && !reduce.matches && (hold || age<900)){
      const color=({night:'#ba97ff',ember:'#ffa538',spring:'#ffe58b',snow:'#d8faff'})[scene];
      const strength=hold?power:clamp(1-age/900);
      for(let i=0;i<26;i++){
        const depth=.32+(i%6)*.19;
        const x=cam.w*((i*.618+.06*Math.sin(i+now*.001*depth)+1)%1);
        const y=cam.h*(1-((i*.387+now*.00031*depth)%1));
        glow(x,y,depth*3.3,color,strength*.7);
      }
    }
    if(flash){
      const t=(now-flash.time)/144;
      if(t>=1)flash=null;
      else glow(...flash.pos,cam.f*.126,flash.color,(1-t)*(reduce.matches?.18:.91));
    }
    shots=shots.filter(s=>{
      const t=(now-s.start)/s.duration;
      if(t<0)return true;
      if(s.contact)s.to=add(BattleDragon.follow(frame.dragon,s.contact),s.offset);
      if(t>=1){impact(s,now);return false;}
      if(!reduce.matches)projectile(s,t);
      return true;
    });
    const scale=paused?.14:1;
    bursts=bursts.filter(b=>{explosion(b);b.age+=dt*scale;return b.age<.5;});
    sparks=sparks.filter(p=>{p.age+=dt*scale;particle(p);return p.age<p.life;});
    engine?.finish?.();
    reticle(now,point,ms);
    if(shots.length||bursts.length||sparks.length||feedback||flash||hold||shake||reaction||(following && (!frame.dragon||aim))||age<540)wake();
    else if(visible && !reduce.matches && window.setTimeout){
      // Lower idle cadence. Input cancels this delay and requests the next frame.
      idleTimer=window.setTimeout(wake,engine.software?76:32);
    }
  }
  return {resize,clear,begin,release,cancel,move,steer,shoot,wake};
}
