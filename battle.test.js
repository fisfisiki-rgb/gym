'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=name=>fs.readFileSync(__dirname+'/'+name+'.js','utf8');
const {camera,pose,arenaAim,grade,target,path,enemies}=vm.runInNewContext(
  ['art','battle-model','battle-dragon','battle-enemies','battle-fx'].map(source).join('\n')+
  '\n({...BattlePhysics,...BattleModel,...QuestArt,enemies:BattleEnemies})',
  {document:{querySelectorAll:()=>[]}}
);
test('Dört rakipte hedefler büyütülmüş ve normal kadraja sığar, şarj penceresi sınırlıdır',()=>{
  for(const scene of ['ember','snow','spring','night']){
    for(const [w,h,expanded] of [[292,136,false],[1018,424,false],[320,650,true],[390,844,true],[844,390,true],[1440,800,true]]){
      const cam=camera(w,h),frame=arenaAim(scene,w,h);
      assert.ok(frame.left<=.01 && frame.top<=.01 && frame.sw+frame.left>=w-.01 && frame.sh+frame.top>=h-.01);
      const positions=new Set();
      for(let n=0;n<4;n++){
        const spot=target(scene,frame,cam,n),{x,y,r}=spot;
        assert.ok(x>=r&&x<=w-r&&y>=r&&y<=h-r);
        positions.add(x+','+y);
        const result=ms=>grade(scene,frame,spot,x,y,ms);
        assert.equal(result(0),'critical');
        assert.equal(result(559),'critical');
        assert.equal(result(560),'perfect');
        assert.equal(result(900),'perfect');
        assert.equal(result(901),'critical');
      }
      if(expanded)assert.ok(positions.size>=2,scene+' '+w);
      else assert.equal(grade(scene,frame,target(scene,frame,cam,0),w*.1,h*.23,680),'miss');
    }
  }
});
test('Ejderhanın hedefleri gövdeyi takip eder, darbe anında çene ve kanatlar hareket eder',()=>{
  for(const [w,h] of [[292,136],[390,844],[1018,424],[760,760]]){
    const cam=camera(w,h),rest=enemies.rig('ember',cam,900);
    const hit=enemies.rig('ember',cam,900,{time:800,strength:1});
    const part=(m,k)=>m.parts.find(([name])=>name===k);
    const distance=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
    assert.deepEqual(rest.feet,hit.feet);
    assert.ok(distance(rest.spots[0],hit.spots[0])>.1);
    for(const key of ['drakeWing','drakeJaw']){
      assert.ok(distance(part(rest,key)[2].flat(),part(hit,key)[2].flat())>.05);
      assert.ok(distance(part(rest,key)[2].flat(),part(enemies.rig('ember',cam,2300),key)[2].flat())>.05);
    }
    assert.ok(hit.flash>0 && rest.flash===0);
    assert.equal(enemies.trace(rest,w*.08,h*.86),null);
    for(const spot of rest.spots){
      const [x,y]=cam.project(spot),anchor=enemies.trace(rest,x,y);
      assert.ok(anchor);
      const pos=enemies.follow(rest,anchor);
      assert.ok(distance(cam.project(pos),[x,y])<.001);
      assert.ok(distance(pos,enemies.follow(hit,anchor))>.001);
    }
  }
});
test('Üçüncü kişi kamerasında şövalye nefes alır, nişan alır, geri teper ve toparlanır',()=>{
  for(const [w,h] of [[292,136],[932,430],[390,844],[844,390],[600,600]]){
    const cam=camera(w,h);
    const rig=(draw,kick,time,reload)=>pose(cam,.6*w,.34*h,draw,kick,time,reload);
    const rest=rig(0,0,0,0),breath=rig(0,0,580,0),ready=rig(1,0,580,0);
    const recoil=rig(1,1,580,0),reload=rig(0,0,580,1);
    const part=(p,key)=>p.parts.find(([name])=>name===key);
    const distance=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
    for(const p of [rest,breath,ready,recoil,reload]){
      const [x,y]=cam.project(part(p,'knightHelm')[1]);
      assert.ok(x>0 && x<w*.42 && y>0 && y<h*.72);
      assert.equal(p.parts.filter(([key])=>key==='knightGlove').length,2);
      for(const [,point,axes] of p.parts){
        assert.ok(point[2]>.1 && [...point,...axes.flat()].every(Number.isFinite));
      }
    }
    assert.ok(distance(part(rest,'knightHelm')[1],part(breath,'knightHelm')[1])>.01);
    assert.ok(distance(part(breath,'knightJoint')[1],part(ready,'knightJoint')[1])>.05);
    assert.ok(distance(part(ready,'knightChest')[1],part(recoil,'knightChest')[1])>.08);
    assert.ok(distance(part(ready,'knightGlove')[1],part(recoil,'knightGlove')[1])>.05);
    assert.ok(reload.origin[1]<breath.origin[1]-.1);
  }
});
test('Nişan, gerili kiriş ve mermilerin 3B yolları aynı kamera izdüşümünü kullanır',()=>{
  const cam=camera(932,430);
  const from=pose(cam,417,138,1,0).nock;
  assert.ok(from[2]<pose(cam,417,138,0,0).nock[2]);
  const to=cam.point(417,138,7.4);
  for (const style of ['arc','spiral','meteor','spread','slash']){
    const s={from,to,style,arc:.4,bend:.32};
    assert.deepEqual(path(s,0),from);
    const [x,y]=cam.project(path(s,1));
    assert.ok(Math.abs(x-417)<.001 && Math.abs(y-138)<.001);
    assert.ok(path(s,.5)[2]>from[2] && path(s,.5)[2]<to[2]);
  }
});
test('Her silah için atış başlangıç, uçuş ve isabet olayları ayrıdır. Görev verisi değişmez',()=>{
  let now=0, frame, impacts=[],sounds=[],model,dragonFlash;
  const ctx=new Proxy({},{get:()=>()=>ctx});
  const canvas={style:{setProperty(){}},getContext:k=>k==='2d'?ctx:null,removeAttribute(){},addEventListener(){}};
  const arena={clientWidth:390,clientHeight:844,dataset:{sky:'ember'},querySelector:()=>canvas};
  const state=Object.freeze({hits:Object.freeze({}),chests:Object.freeze({})});
  const {weapons,fx,select}=vm.runInNewContext(['art','battle-model','battle-dragon','battle-enemies','battle-fx'].map(source).join('\n')+
    source('adventure').match(/const arsenal=\[[\s\S]*?\n\];/)[0]+
    `\nlet weapon=arsenal[0];
    BattleModel.renderer=()=>({start(){},enemy(d){flash(d.flash);},weapon(p){record(p);},shot(){}});
    ({weapons:arsenal,select:a=>weapon=a,fx:createBattleFx({arena,ammo:()=>weapon,hit,sound,reduce:{matches:false},chargeCue(){}})})`,
    {document:{querySelectorAll:()=>[]},arena,state,window:{devicePixelRatio:1},performance:{now:()=>now},
      requestAnimationFrame:fn=>{frame=fn;return 1;},cancelAnimationFrame:()=>{frame=null;},
      flash:value=>dragonFlash=value,record:p=>model=p,hit:(grade)=>impacts.push(grade),sound:e=>sounds.push(e)});
  const run=t=>{for(let n=0;n<t;n+=20){now+=20;if(frame){const f=frame;frame=null;f(now);}}};
  for(const expanded of [false,true]){
    model=null;
    fx.resize(expanded);run(40);
    const chest=()=>model.parts.find(([key])=>key==='knightChest')[1];
    const z=chest()[2];
    fx.shoot();run(60);
    assert.equal(dragonFlash,0);
    assert.ok(chest()[2]<z-.04);
    run(340);
    assert.ok(dragonFlash>0);
    run(260);
    assert.ok(Math.abs(chest()[2]-z)<.03);
  }
  for(const w of weapons){
    select(w);impacts=[];sounds=[];
    fx.begin(null);run(620);
    assert.deepEqual(sounds,['draw','ready']);
    assert.equal(fx.release(),true);
    assert.equal(fx.release(),false);
    assert.deepEqual(impacts,[]);
    run(1600);
    assert.deepEqual(impacts,['perfect'],w.id);
    assert.deepEqual(sounds,['draw','ready','fire','impact']);
    assert.equal(frame,null);
  }
  impacts=[];
  select(weapons[0]);
  for(let i=0;i<4;i++){fx.shoot();run(325);}
  run(1400);
  assert.deepEqual(impacts,Array(4).fill('critical'));
  impacts=[];fx.shoot(null,0,true);run(2000);
  assert.deepEqual(impacts,['special']);
  fx.begin(null);fx.cancel();
  assert.equal(fx.release(),false);
  fx.shoot();fx.clear();run(500);
  assert.deepEqual(impacts,['special']);
});

test('Hayalet, dev ve yarasanın vuruşları hareketli modelde aynı parçaya bağlı kalır',()=>{
  for(const [scene,limb] of [['night','foeClaw'],['spring','foeBoulder'],['snow','foeWing']]){
    for(const [w,h] of [[390,844],[1018,424]]){
      const cam=camera(w,h);
      const pose=t=>enemies.rig(scene,cam,t);
      const idle=pose(670),moving=pose(1310);
      const hit=enemies.rig(scene,cam,670,{time:600,strength:1});
      const joint=m=>m.parts.find(([key])=>key===limb);
      assert.notDeepEqual(joint(idle),joint(moving));
      assert.notDeepEqual(joint(idle),joint(hit));
      assert.ok(hit.flash>0);
      assert.deepEqual(enemies.rig(scene,cam,670,{time:0,strength:1}),idle);
      if(scene==='spring')assert.deepEqual(hit.feet,idle.feet);
      assert.equal(enemies.trace(idle,w*.09,h*.88),null);
      for(const spot of idle.spots){
        const [x,y]=cam.project(spot);
        const anchor=enemies.trace(idle,x,y);
        assert.ok(anchor,scene);
        const [u,v]=cam.project(enemies.follow(idle,anchor));
        assert.ok(Math.hypot(x-u,y-v)<.001);
        assert.equal(idle.parts[anchor.index][0],moving.parts[anchor.index][0]);
        assert.ok(enemies.follow(moving,anchor).every(Number.isFinite));
      }
    }
  }
});
