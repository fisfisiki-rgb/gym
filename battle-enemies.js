'use strict';

// Meshes stay in local coordinates. Rendering and ray tests use the same poses.
const BattleEnemies=(()=>{
  const {add,sub,mul,unit,lerp,basis,local,builder}=BattleModel;
  const isEnemy=key=>key.startsWith('drake')||key.startsWith('foe');
  const shapes=new Map(),bounds=new Map();
  function mesh(key){
    if(!shapes.has(key)){
      const data=key.startsWith("drake")?BattleDragon.build(key):build(key),extent=[0,0,0];
      for(let i=0;i<data.length;i+=10)for(let j=0;j<3;j++)
        extent[j]=Math.max(extent[j],Math.abs(data[i+j]));
      bounds.set(key,extent);
      shapes.set(key,data);
    }
    return shapes.get(key);
  }
  function stage(w,h){
    const span=Math.min(h,w*.93);
    const portrait=Math.min(1,Math.max(0,(1.65-w/h)*1.23));
    return {span,portrait,horizon:h*(.358-.076*portrait)};
  }
  function ground(w,h){
    const {span,horizon}=stage(w,h);
    return horizon+span*.46;
  }
  // Intersect the shot ray with the rendered triangles once at release.
  // A local contact point then follows that part while the projectile flies.
  function trace(model,x,y){
    const {cam,parts}=model,dx=(x-cam.w/2)/cam.f,dy=(cam.h/2-y)/cam.f;
    let depth=Infinity,contact=null;
    const px=[],py=[],z=[];
    for(let index=0;index<parts.length;index++){
      const [key,o,[a,b,c]]=parts[index],data=mesh(key);
      // Reject entire limbs outside the ray before testing their triangles.
      const [rx,ry,rz]=bounds.get(key);
      const outside=(axis,d)=>Math.abs(o[axis]-d*o[2])>
        rx*Math.abs(a[axis]-d*a[2])+ry*Math.abs(b[axis]-d*b[2])+rz*Math.abs(c[axis]-d*c[2]);
      if(outside(0,dx)||outside(1,dy))continue;
      for(let i=0;i<data.length;i+=30){
        for(let j=0;j<3;j++){
          const k=i+j*10,u=data[k],v=data[k+1],w=data[k+2];
          z[j]=o[2]+a[2]*u+b[2]*v+c[2]*w;
          px[j]=o[0]+a[0]*u+b[0]*v+c[0]*w-dx*z[j];
          py[j]=o[1]+a[1]*u+b[1]*v+c[1]*w-dy*z[j];
        }
        const A=px[1]*py[2]-px[2]*py[1],B=px[2]*py[0]-px[0]*py[2],C=px[0]*py[1]-px[1]*py[0];
        if(Math.min(A,B,C)<0 && Math.max(A,B,C)>0)continue;
        const area=A+B+C;
        if(Math.abs(area)<1e-10)continue;
        const d=(A*z[0]+B*z[1]+C*z[2])/area;
        if(d<=0||d>=depth)continue;
        depth=d;
        contact={index,point:[0,1,2].map(k=>(A*data[i+k]+B*data[i+10+k]+C*data[i+20+k])/area)};
      }
    }
    return contact;
  }
  function follow(model,contact){
    const [,o,axes]=model.parts[contact.index];
    return local(o,axes,contact.point);
  }

  const shadow=[.035,.025,.073,0],indigo=[.156,.113,.313,2],silk=[.29,.236,.54,2],
    plum=[.376,.254,.65,2],silver=[.59,.60,.78,1],bone=[.69,.62,.59,0],
    bark=[.37,.181,.076,2],wood=[.58,.317,.127,2],root=[.186,.092,.044,2],
    leaf=[.29,.51,.091,0],fern=[.54,.69,.11,0],pine=[.075,.24,.069,0],
    fur=[.55,.65,.86,0],snow=[.89,.95,1,0],blue=[.224,.324,.55,0],
    ice=[.45,.76,1,1],rose=[.65,.33,.54,0],gem=[1,1,1,3];
  function build(key){
    const m=builder(),{tri,quad,ball,shaft}=m;
    // Elliptical courses from base to crown. Slight fluting makes cloth folds and bark.
    function shell(rows,colors,fold=0,n=20){
      let previous;
      for(const [y,x,z,shift=0] of rows){
        const ring=Array.from({length:n},(_,i)=>{
          const a=i*2*Math.PI/n,k=1+fold*Math.cos(a*8+y*7);
          return [x*k*Math.sin(a),y,z*k*Math.cos(a)+shift];
        });
        if(previous)for(let i=0;i<n;i++){
          const j=(i+1)%n;
          quad(previous[i],previous[j],ring[j],ring[i],colors[i%colors.length]);
        }
        previous=ring;
      }
    }
    function taper(path,r,color,tip=color,end=0){
      const step=(r-end)/(path.length-1);
      for(let i=1;i<path.length;i++)
        shaft(path[i-1],path[i],r-step*(i-1),r-step*i,i===path.length-1?tip:color,7);
    }
    function eyes(x,y,z,len){
      for(const s of [-1,1]){
        const p=(a,b,c)=>[s*a,b,c];
        const a=p(x-len,y-.012,z+.008),b=p(x+len,y+.015,z-.006);
        shaft(add(a,[0,0,-.014]),add(b,[0,0,-.014]),.012,.016,shadow);
        const c=p(x,y,z+.017);
        const lo=p(x,y-.012,z+.015),hi=p(x,y+.011,z+.013);
        tri(a,lo,c,gem);tri(a,c,hi,gem);tri(b,hi,c,gem);tri(b,c,lo,gem);
      }
    }
    if(key==='foeHood'){
      // Recessed face inside an open cowl. The rim projects above the eyes.
      const rim=(i,t)=>{
        const a=i*Math.PI/16,v=Math.cos(a);
        return [Math.sin(a)*(.14-.038*t)*(1-.17*v),v*(.166-.04*t)-.009,
          .079+.051*v+.038*t+.014*Math.cos(5*a)];
      };
      for(let i=0;i<32;i++){
        const outer=rim(i,0),inner=rim(i,1),u=rim(i+1,0),v=rim(i+1,1);
        const back=p=>[p[0]*.79,p[1]*1.02,-.084];
        quad(outer,u,v,inner,i%4?indigo:silk);
        shaft(inner,v,.004,.004,plum,5);
        quad(outer,u,back(u),back(outer),i%3?indigo:silk);
        tri(back(outer),back(u),[0,.061,-.174],indigo);
        tri(inner,v,[0,0,.012],shadow);
      }
      eyes(.044,.002,.103,.026);
      taper([[0,-.022,.08],[0,-.084,.098],[0,-.151,.055]],.024,shadow,indigo);
    }else if(key==='foeMantle'){
      shell([[-.402,.008,.013,-.39],[-.328,.088,.07,-.205],[-.12,.176,.135,-.06],
        [.012,.25,.135],[.089,.219,.114],[.117,.095,.091],[.13,0,0]],
        [indigo,shadow,indigo,silk],.123,32);
      for(const s of [-1,1]){
        for(let j=0;j<4;j++){
          const y=.122-.028*j;
          taper([[s*.231,y,-.045],[s*.17,y-.021,.098],[s*.08,y-.073,.142],
            [0,y-.105,.129]],.028,silk,j%2?indigo:plum,.013);
        }
        taper([[0,-.048,.15],[s*.049,-.105,.161],[0,-.166,.133]],.008,silver,plum,.008);
      }
      shaft([0,-.066,.158],[0,-.102,.17],0,.026,gem,5);
      shaft([0,-.102,.17],[0,-.148,.148],.026,0,gem,5);
      for(let j=0;j<18;j++){
        const a=j*Math.PI/9;
        const hem=(u,v)=>{
          const r=a+v*.23+u*.53;
          return [.148*Math.sin(r)*(1-.6*u)+u*u*.12,
            -.103-u*(.259+.09*Math.sin(7*a))+.022*Math.sin(8*u+a),
            .121*Math.cos(r)-.05-.31*u*u];
        };
        for(let k=0;k<6;k++){
          const u=k/6,v=(k+1)/6;
          quad(hem(u,-1+u),hem(u,1-u),hem(v,1-v),hem(v,-1+v),[indigo,silk,shadow][j%3]);
        }
      }
    }else if(key==='foeVeil'){
      // Wind-swept, tapered ribbons along +Z.
      for(let j=0;j<5;j++){
        const p=(u,s)=>[.016*j+.038*Math.sin(8*u+j*.75),.027*j+.041*Math.cos(u*8+j)+s*.032*(1-u),
          u*(.48+.11*Math.cos(j*4))];
        for(let i=0;i<10;i++){
          const a=i/10,b=(i+1)/10;
          quad(p(a,-1),p(a,1),p(b,1),p(b,-1),[silk,indigo,plum,indigo,shadow][j]);
        }
      }
    }else if(key==='foeSleeve'||key==='foeTrunk'){
      const ghost=key==='foeSleeve';
      for(let j=0;j<6;j++){
        const r=ghost?.088-.008*j:.119-.006*j;
        shaft([0,0,j*.04],[0,0,(j+1)*.04],r,r-.006,ghost?indigo:bark,12);
        shaft([0,0,j*.04],[0,0,j*.04+.013],r+.009,r,ghost?silk:root,12);
      }
      for(let j=0;j<10;j++){
        const path=Array.from({length:6},(_,i)=>{
          const a=j*.628+i*.21,r=ghost?.09-i*.009:.115-.005*i;
          return [Math.sin(a)*r,Math.cos(a)*r,.048*i];
        });
        taper(path,ghost?.015:.024,ghost?(j%2?plum:indigo):(j%3?wood:leaf),ghost?silver:bark,.005);
      }
    }else if(key==='foeClaw'){
      ball([0,0,.024],.043,indigo,10);
      for(let j=-2;j<=2;j++){
        const x=j*.022,z=.139-.014*Math.abs(j);
        const p=[x*1.42,.023,z*.75],q=[x*1.73,.009,z];
        shaft([x*.42,.008,.017],p,.014,.01,silver);
        ball(p,.013,bone,6);
        shaft(p,q,.012,.008,silver);
        taper([q,[x*1.79,-.019,z+.019],[x*1.73,-.047,z+.022]],.01,bone,silver);
      }
    }else if(key==='foeOak'){
      shell([[-.308,.195,.176],[-.203,.167,.145],[-.041,.22,.191],
        [.063,.263,.181],[.148,.191,.141],[.163,0,0]],[root,bark,wood,bark],.097,28);
      for(const s of [-1,1])for(let j=0;j<6;j++){
        taper([[s*.214,.109-j*.026,.061],[s*(.1+j*.014),-.078,.175],
          [s*.054,-.202,.132],[s*(.117+j*.016),-.306,.109]],.026,j%2?bark:wood,root,.01);
      }
      for(let j=0;j<17;j++){
        const a=j*2.4,x=.16*Math.sin(a);
        ball([x,.045-.07*Math.cos(a),.161-.08*Math.abs(x)],.048,[pine,leaf,fern][j%3],6,.21);
      }
    }else if(key==='foeRoots'){
      for(let j=0;j<12;j++){
        const a=j*Math.PI/6;
        const p=(r,y)=>[r*Math.sin(a),y,r*Math.cos(a)];
        taper([p(.126,.136),p(.189,.048),p(.241,-.015),p(.287,-.021)],.054,bark,wood);
      }
    }else if(key==='foeCrown'){
      shell([[-.132,0,0],[-.093,.099,.096],[-.015,.137,.119],[.067,.154,.111],
        [.122,.121,.083],[.127,0,0]],[root,bark,wood,bark],.089,28);
      eyes(.058,.014,.13,.028);
      taper([[0,.031,.083],[0,-.024,.165],[0,-.047,.172]],.036,wood,root);
      for(const s of [-1,1]){
        const p=(x,y,z)=>[s*x,y,z];
        taper([p(.013,.029,.139),p(.091,.061,.108),p(.165,.11,.033),p(.217,.117,-.04)],.028,wood,root);
        taper([p(.07,.061,.01),p(.133,.133,-.01),p(.208,.15,-.035),p(.256,.206,-.073)],.047,bark,wood);
        taper([p(.147,.13,-.011),p(.15,.198,.007),p(.19,.25,.026)],.021,wood,bark);
        taper([p(.202,.15,-.036),p(.269,.141,-.04),p(.293,.173,-.047)],.016,bark,wood);
        for(let j=0;j<11;j++){
          const x=.041+.022*j,y=.136+.052*Math.sin(4*j);
          ball(p(x,y,-.024),.042-.008*Math.sin(j),[pine,leaf,fern][j%3],6,.24);
        }
        for(let j=0;j<8;j++){
          const x=.011+j*.014;
          taper([p(x,-.041,.105),p(x+.012,-.076+.019*Math.cos(j),.134),p(x*.81,-.118,.146),
            p(x*.59,-.211+.008*j+.028*Math.sin(5*j),.172)],.027,[pine,leaf,bark][j%3],j%2?leaf:fern);
        }
      }
    }else if(key==='foeBoulder'){
      ball([0,0,0],.134,root,10,.086);
      for(let i=0;i<13;i++){
        const a=i*2.4;
        ball([Math.cos(a)*.092,i*.014-.042,.076*Math.sin(a)],.065,i>7?(i%2?leaf:pine):bark,6,.15);
      }
    }else if(key==='foeFist'){
      ball([0,.008,0],.095,bark,10,.067);
      for(let j=-2;j<=2;j++){
        const x=j*.038,z=.118-.01*Math.abs(j);
        taper([[.53*x,.037,0],[x,.038,z*.62],[x*1.15,-.006,z],[x*1.17,-.082,z+.014]],.033,wood,bark,.021);
        ball([x,.038,z*.62],.032,j%2?leaf:pine,6,.117);
      }
    }else if(key==='foeLeg'){
      shaft([0,0,0],[0,0,.24],.069,.036,blue,10);
      for(let i=0;i<14;i++){
        const a=i*2.4,z=i*.009;
        const p=(r,t)=>[r*Math.sin(a),r*Math.cos(a),t];
        taper([p(.039,z+.07),p(.061,z+.02),p(.085,z-.044)],.022,fur,i%2?blue:snow);
      }
    }else if(key==='foeFrost'){
      shell([[-.139,0,0],[-.06,.147,.167],[.052,.157,.189],[.124,.107,.128],[.148,0,0]],
        [blue,fur,blue,fur],.082);
      for(let i=0;i<24;i++){
        const a=i*2.4,x=Math.sin(a),z=Math.cos(a);
        taper([[.111*x,.087,.132*z],[.136*x,.012,.148*z],[.182*x,-.11+.032*Math.sin(i),.158*z]],
          .037,fur,i%2?blue:snow);
      }
    }else if(key==='foeBat'){
      ball([0,.032,-.029],.126,fur,14,.055);
      ball([0,-.041,.076],.077,shadow,10);

      for(let j=0;j<18;j++){
        const a=j*Math.PI/9;
        taper([[.094*Math.sin(a),.033+.094*Math.cos(a),.019],
          [.138*Math.sin(a),.03+.135*Math.cos(a),-.015],
          [.191*Math.sin(a),.014+.154*Math.cos(a),-.126]],.041,j%2?snow:fur,blue);
      }
      eyes(.055,.048,.104,.023);
      for(const s of [-1,1]){
        const p=(x,y,z)=>[s*x,y,z];
        taper([p(.017,.067,.108),p(.083,.085,.086),p(.149,.119,.017)],.016,blue,snow);
        ball(p(.039,.011,.116),.036,snow,8);
        taper([p(.051,-.003,.135),p(.054,-.042,.147),p(.045,-.084,.144)],.014,snow,ice);

        taper([p(.014,.016,.144),p(.03,.043,.145),p(.026,.046,.167)],.021,rose,shadow);
      }
    }else if(key==='foeMuzzle'){
      ball([0,-.074,.08],.052,blue,10);
      shaft([-.029,-.081,.13],[.029,-.081,.13],.016,.016,rose,8);
      for(const s of [-1,1])shaft([s*.029,-.092,.126],[s*.024,-.059,.14],.009,0,snow);
    }else if(key==='foeEar'){
      shell([[-.028,0,0],[.035,.062,.043],[.126,.046,.033],[.254,0,0,-.041]],[blue,fur,snow],.075,12);
      tri([-.046,.041,.03],[.046,.041,.03],[0,.215,.004],rose);
      shaft([0,.016,.042],[0,.162,.021],.013,0,fur);
    }else if(key==='foeWing'){
      const wrist=[.262,.255,.028];
      const tips=[[.826,-.019,-.214],[.674,-.19,-.23],[.45,-.202,-.189],[.24,-.176,-.168],[0,-.083,-.084]];
      const rib=(i,u)=>add(lerp(wrist,tips[i],u),mul([.088,.42-i*.071,.23],u*(1-u)));
      shaft([0,0,0],wrist,.057,.021,blue);
      taper([wrist,[.29,.315,.052],[.321,.332,.078]],.02,fur,ice);
      for(let j=0;j<tips.length;j++){
        for(let k=0;k<7;k++){
          const u=k/7,v=(k+1)/7;
          shaft(rib(j,u),rib(j,v),.014*(1-u)+.003,.014*(1-v)+.003,j?blue:fur,6);
          if(!j)continue;
          const web=(t,d)=>add(lerp(rib(j-1,t),rib(j,t),d),[0,Math.sin(d*Math.PI)*t*t*.083,-.061*Math.sin(d*Math.PI)*t]);
          for(let i=0;i<6;i++){
            const a=i/6,b=(i+1)/6;
            quad(web(u,a),web(u,b),web(v,b),web(v,a),i===0||i===5?blue:k<4?fur:ice);
            if(k===6&&i%2)shaft(web(v,a),add(web(v,a),[0,-.033-.017*Math.sin(j+i),0]),.009,0,snow,5);
          }
        }
      }
      quad(wrist,[0,0,0],tips[4],rib(4,.5),blue);
    }else throw new Error('Unknown enemy part '+key);
    return m.data();
  }

  function rig(scene,cam,time=0,impact=null,knight=null){
    if(scene==='ember'){
      const dragon=BattleDragon.rig(cam,time,impact,knight);
      dragon.tint=[1,.57,.075];
      return dragon;
    }
    const {span,portrait,horizon}=stage(cam.w,cam.h);
    const t=time*.001,parts=[],feet=[],unitSize=span*7.55/cam.f;
    const age=impact?Math.max(0,time-impact.time):1000;
    const recoil=age>=540?0:Math.sin(Math.PI*Math.sqrt(age/540))*Math.exp(-age*.0035)*impact.strength;
    const ghost=scene==='night',oak=scene==='spring';
    const drift=Math.sin(t*1.67),breath=Math.sin(t*2.08),flap=Math.sin(t*5.8);
    const reach=Math.max(0,Math.sin(t*1.55))**4;
    const bob=ghost?.052*drift:oak?.013*breath:.034*flap;
    const at=(x,y,z)=>cam.point(x*cam.w,horizon+y*span,z);
    const head=at(.643+.015*drift+.047*recoil,(oak?-.068:ghost?-.06:.01)+bob-.068*recoil,7.54+.64*recoil-.27*reach);
    const toward=unit(sub(knight||at(.18,.21,1.6),head));
    const face=basis([-.249+.52*toward[0],toward[1]*.46+.05*breath+.22*recoil,-.69+.36*toward[2]],.057*drift-.23*recoil);
    const chest=at(.745+.021*recoil,.111+bob*.76-.029*recoil,8.72+.41*recoil);
    const axis=basis([-.436,.049*breath-.16*recoil,-1],.028*drift-.095*recoil);
    function part(key,o,axes,k=1){
      const mat=axes.map(v=>mul(v,k*unitSize));
      parts.push([key,o,mat]);
      return (...p)=>local(o,mat,p);
    }
    function arm(start,end,k){
      const axes=basis(sub(end,start));
      axes[2]=mul(sub(end,start),1/(unitSize*k*.24));
      part(ghost?'foeSleeve':'foeTrunk',start,axes,k);
    }
    const torso=part(ghost?'foeMantle':oak?'foeOak':'foeFrost',chest,axis,(oak?1.21:1.29)+.028*breath);
    if(oak){
      // Keep the root base planted as the shoulders heave.
      part('foeRoots',at(.765,.415,8.72),basis([-.436,0,-1]),1.21);
    }
    const skull=part(ghost?'foeHood':oak?'foeCrown':'foeBat',head,face,ghost?1.1:1);
    if(scene==='snow'){
      const gape=.19*reach+.27*recoil+.048*breath;
      const jaw=add(mul(face[2],Math.cos(gape)),mul(face[1],-Math.sin(gape)));
      part('foeMuzzle',head,basis(jaw,.057*drift-.23*recoil));
    }
    const eyes=[-1,1].map(s=>ghost?skull(s*.044,.002,.11):oak?skull(s*.058,.014,.137):skull(s*.055,.048,.114));
    const spots=[lerp(...eyes,.5),torso(0,ghost?-.099:.025,ghost?.164:.139)];
    for(const s of [-1,1]){
      const near=s===1;
      const shoulder=torso(-s*.177,.052,.027);
      if(ghost){
        const elbow=at(near?.883:.564,.157+bob+.041*Math.sin(t*2+s),8);
        const hand=at((near?.765:.477)-.028*reach+.094*recoil,
          (near?.231:.099)+bob-.061*reach-.046*recoil,6.95-.79*reach);
        arm(shoulder,elbow,1.27);
        arm(elbow,hand,1.08);
        part('foeClaw',hand,basis([-.781,-.32+.24*reach,-1],s*.47),1.21);
        for(let j=0;j<2;j++){
          const a=j?elbow:shoulder;
          part('foeVeil',a,basis([j?.58:1,(j?-.99:.24)+.34*Math.sin(t*2.89+s+j)+.65*recoil,.38],s*.21),j?.87:1.25);
        }
        spots.push(lerp(hand,elbow,.35));
      }else if(oak){
        const elbow=at(near?.944:.57,.204+.017*breath,8.15);
        const fist=at(near?.816:.529,near?.361:.347,near?7.36:7.92);
        part('foeBoulder',shoulder,axis,1.15);
        arm(shoulder,elbow,1.16);
        arm(elbow,fist,1.02);
        const grip=part('foeFist',fist,basis([-.27,0,-1]),1.11);
        feet.push(cam.project(grip(0,-.082,.124)));
        spots.push(fist);
      }else{
        part('foeEar',skull(-s*.079,.103,-.04),basis(face[2],s*(.412+.097*breath+.22*recoil)),.85);
        const wing=basis([-.07,0,1],s*(.09+.47*flap+.38*recoil));
        wing[0]=mul(wing[0],s*(1-.25*portrait));
        part('foeWing',torso(-s*.066,.053,0),wing,1.16);
        const claw=at(near?.785:.555,.235+bob-.034*reach,7.35-.34*reach);
        part('foeClaw',claw,basis([-.36,-.75,-1],s*.39),.97);
        const link=basis(sub(claw,shoulder));
        link[2]=mul(sub(claw,shoulder),1/(unitSize*.24*.72));
        part('foeLeg',shoulder,link,.72);
        spots.push(lerp(shoulder,claw,.6));
      }
    }
    return {cam,parts,spots,eyes,span,feet:oak?feet:null,
      flash:impact?Math.max(0,1-age/160)*impact.strength:0,
      tint:oak?[1,.59,.026]:[.16,.91,1],glowColor:oak?'#ff9d0a':'#36eaff'};
  }
  return {mesh,isEnemy,rig,stage,ground,trace,follow};
})();
