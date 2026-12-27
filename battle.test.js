'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=name=>fs.readFileSync(__dirname+'/'+name+'.js','utf8');
const {camera,pose,arenaAim,grade,target,path}=vm.runInNewContext(
  ['art','battle-model','battle-fx'].map(source).join('\n')+
  '\n({...BattlePhysics,...BattleModel,...QuestArt})',
  {document:{querySelectorAll:()=>[]}}
);
test('Dört rakipte hedefler büyütülmüş ve normal kadraja sığar, şarj penceresi sınırlıdır',()=>{
  for(const scene of ['ember','snow','spring','night']){
    for(const [w,h,first] of [[292,136,false],[1018,424,false],[320,650,true],[390,844,true],[844,390,true],[1440,800,true]]){
      const cam=camera(w,h),frame=arenaAim(scene,w,h,first);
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
      if(first)assert.ok(positions.size>=2,scene+' '+w);
      else assert.equal(grade(scene,frame,target(scene,frame,cam,0),w*.1,h*.23,680),'miss');
    }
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
  let now=0, frame, impacts=[],sounds=[];
  const ctx=new Proxy({},{get:()=>()=>ctx});
  const canvas={style:{},getContext:k=>k==='2d'?ctx:null,removeAttribute(){},addEventListener(){}};
  const arena={clientWidth:390,clientHeight:844,dataset:{sky:'ember'},querySelector:()=>canvas};
  const state=Object.freeze({hits:Object.freeze({}),chests:Object.freeze({})});
  const {weapons,fx,select}=vm.runInNewContext(['art','battle-model','battle-fx'].map(source).join('\n')+
    source('adventure').match(/const arsenal=\[[\s\S]*?\n\];/)[0]+
    `\nlet weapon=arsenal[0];
    BattleModel.renderer=()=>({start(){},weapon(){},shot(){}});
    ({weapons:arsenal,select:a=>weapon=a,fx:createBattleFx({arena,ammo:()=>weapon,hit,sound,reduce:{matches:false},chargeCue(){}})})`,
    {document:{querySelectorAll:()=>[]},arena,state,window:{devicePixelRatio:1},performance:{now:()=>now},
      requestAnimationFrame:fn=>{frame=fn;return 1;},cancelAnimationFrame:()=>{frame=null;},
      hit:(grade)=>impacts.push(grade),sound:e=>sounds.push(e)});
  const run=t=>{for(let n=0;n<t;n+=20){now+=20;if(frame){const f=frame;frame=null;f(now);}}};
  fx.resize(true);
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
  impacts=[];fx.shoot(null,0,true);run(2000);
  assert.deepEqual(impacts,['special']);
  fx.begin(null);fx.cancel();
  assert.equal(fx.release(),false);
  fx.shoot();fx.clear();run(500);
  assert.deepEqual(impacts,['special']);
});
