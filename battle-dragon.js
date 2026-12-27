'use strict';

// The red dragon shares the knight's camera, depth buffer and lighting.
const BattleDragon=(()=>{
  const {add,sub,mul,unit,lerp,basis,local,builder}=BattleModel;
  const crimson=[.64,.075,.052,0],ridge=[.86,.145,.074,1],hide=[.39,.038,.044,0],
    wine=[.215,.025,.035,0],soot=[.073,.025,.034,0],bone=[.85,.56,.33,1],
    fang=[1,.84,.59,1],horn=[.31,.15,.113,1],belly=[.92,.39,.12,1],fire=[1,.6,.1,3];
  const shapes=new Map(),bounds=new Map();
  function mesh(key){
    if(!shapes.has(key)){
      const data=build(key),extent=[0,0,0];
      for(let i=0;i<data.length;i+=10)for(let j=0;j<3;j++)
        extent[j]=Math.max(extent[j],Math.abs(data[i+j]));
      bounds.set(key,extent);
      shapes.set(key,data);
    }
    return shapes.get(key);
  }
  function build(key){
    const m=builder(),{tri,quad,shaft,ball}=m;
    // Section rows along local Z: distance, width, bottom, crown.
    function carve(rows,n,colour){
      const point=([z,w,b,t],i)=>{
        const a=2*Math.PI*i/n;
        return [Math.sin(a)*w,(b+t+(t-b)*Math.cos(a))*.5,z];
      };
      for(let j=1;j<rows.length;j++)for(let i=0;i<n;i++){
        const a=rows[j-1],b=rows[j];
        quad(point(a,i),point(a,i+1),point(b,i+1),point(b,i),colour(Math.min(i,n-i-1),j));
      }
    }
    function spike(points,r,base=horn,tip=bone){
      for(let i=1;i<points.length;i++){
        const a=points[i-1],b=points[i],u=(i-1)/(points.length-1),v=i/(points.length-1);
        shaft(a,b,r*(1-u),r*(1-v),v===1?tip:base,7);
        if(i>1)shaft(a,lerp(a,b,.13),r*(1.08-u),r*(1-u),tip,7);
      }
    }
    if(key==='drakeHead'){
      carve([[-.14,0,.025,.025],[-.09,.093,-.049,.101],[-.014,.127,-.05,.118],
        [.043,.107,-.048,.089],[.106,.078,-.042,.062],[.17,.066,-.04,.05],
        [.216,.072,-.032,.065],[.241,.051,-.024,.041],[.25,0,.008,.008]],16,
        (i,j)=>i>=7?wine:i===6?ridge:i===0||j===6?crimson:i===4&&j===3?soot:hide);
      // Brow plates, cheek blades, swept horns and a paired set of fangs.
      for(const s of [-1,1]){
        const v=(x,y,z)=>[s*x,y,z];
        spike([v(.067,.077,-.034),v(.101,.135,-.081),v(.126,.166,-.15),
          v(.127,.19,-.214),v(.115,.276,-.301)],.042);
        spike([v(.075,.075,.091),v(.107,.088,.016),v(.126,.108,-.064),v(.156,.137,-.153)],.028,ridge,crimson);
        for(let j=0;j<4;j++){
          const y=.06-.032*j,z=-.008+.018*j;
          spike([v(.093,y,z),v(.13,y+.012,z-.043),v(.157,y+.038-j*.019,z-.127)],.028,j%2?crimson:ridge,hide);
        }
        ball(v(.101,.042,.048),.028,soot,10);
        ball(v(.113,.045,.059),.019,fire,10);
        shaft(v(.127,.034,.064),v(.126,.056,.064),.003,.002,soot,5);
        shaft(v(.081,.051,.091),v(.127,.079,.005),.015,.023,ridge,7);
        spike([v(.084,.01,.083),v(.115,.019,.046),v(.15,.02,-.05)],.015,crimson,ridge);
        shaft(v(.05,.038,.191),v(.055,.035,.221),.018,.014,soot);
        spike([v(.044,.043,.19),v(.057,.073,.178)],.018,ridge,bone);
        for(let j=0;j<9;j++){
          const z=.072+j*.019,x=.076-.0036*j,y=-.026+.008*j/9;
          const len=j===6?.056:j===1?.041:.021+.007*(j%2);
          shaft(v(x,y,z),v(x*.89,y-len,z-.009),.009,0,fang,6);
        }
      }
      for(let j=0;j<5;j++){
        const z=.165-.054*j,y=.049+.015*j;
        spike([[0,y-.008,z],[0,y+.019,z-.026],[0,y+.024+.014*j,z-.055-.014*j]],.018+.003*j,crimson,ridge);
      }
    }else if(key==='drakeJaw'){
      carve([[-.06,0,-.041,-.041],[0,.091,-.084,-.034],[.088,.072,-.095,-.054],
        [.182,.06,-.08,-.046],[.222,.044,-.066,-.039],[.232,0,-.041,-.041]],12,
        i=>i<2?wine:i>=5?belly:i===2?ridge:hide);
      shaft([0,-.049,.018],[0,-.055,.18],.043,.023,fire,9,.5);
      for(const s of [-1,1]){
        for(let j=0;j<7;j++){
          const z=.087+j*.021,x=s*(.065-.004*j);
          shaft([x,-.059,z],[x,-.035+.012*(j%2),z+.006],.008,0,bone,6);
        }
        spike([[s*.04,-.075,.16],[s*.036,-.107,.13],[s*.03,-.136,.082]],.017,crimson,horn);
      }
    }else if(key==='drakeNeck'){
      carve([[0,.086,-.084,.087],[.054,.11,-.11,.115],[.086,.103,-.108,.108],
        [.13,.086,-.09,.088]],14,(i,j)=>i>4?(j===2?belly:horn):i===0?ridge:j===2?crimson:hide);
      spike([[0,.083,.074],[0,.132,.032],[0,.171,-.032]],.03,hide,ridge);
      for(const s of [-1,1])for(let j=0;j<3;j++){
        const a=.64+j*.52;
        spike([[s*.094*Math.sin(a),.09*Math.cos(a),.086],
          [s*.122*Math.sin(a),.12*Math.cos(a),.033],
          [s*.133*Math.sin(a),.13*Math.cos(a),-.025]],.025,j%2?hide:crimson,ridge);
      }
    }else if(key==='drakeBody'){
      carve([[-.52,0,.02,.02],[-.35,.17,-.14,.17],[-.12,.23,-.193,.209],
        [.1,.245,-.21,.213],[.21,.217,-.16,.17],[.276,.161,-.139,.154],[.318,.088,-.078,.09],[.337,0,.015,.015]],18,
        (i,j)=>i>6?horn:i>5?belly:i>3?hide:crimson);
      for(let i=0;i<7;i++){
        const a=-1.09+i*.27;
        const plate=(v,u)=>{
          const b=a+u*.279-.127*Math.abs(v);
          return [.14*v,.203*Math.sin(b),.355*Math.cos(b)*(1-.24*v*v)+u*.018];
        };
        for(let j=-4;j<4;j++){
          const v=j/4,w=(j+1)/4;
          quad(plate(v,0),plate(w,0),plate(w,.78),plate(v,.78),Math.abs(v)>.7?hide:horn);
          quad(plate(v,.78),plate(w,.78),plate(w,1),plate(v,1),belly);
        }
      }
      for(const s of [-1,1])for(let j=0;j<6;j++){
        const z=.22-j*.063;
        spike([[s*.184,.039,z],[s*.247,.066,z-.047],[s*.255,.083,z-.101]],.04,hide,crimson);
        spike([[s*.16,.122,z],[s*.201,.171,z-.048],[s*.216,.197,z-.127]],.047,crimson,ridge);
      }
      for(let i=0;i<7;i++){
        const z=.139-i*.069;
        spike([[0,.169,z],[0,.239-i*.009,z-.028],[0,.28-i*.011,z-.085]],.037,hide,ridge);
      }
    }else if(key==='drakeArm'){
      carve([[0,.052,-.052,.06],[.04,.084,-.084,.09],[.125,.069,-.067,.073],
        [.216,.046,-.046,.048],[.25,.05,-.049,.055]],12,(i,j)=>i===5?horn:j%2?hide:crimson);
      for(let j=0;j<4;j++){
        const z=.028+j*.044,r=.083-j*.007;
        shaft([0,0,z],[0,0,z+.027],r,r-.007,crimson,10);
        shaft([0,0,z],[0,0,z+.006],r+.002,r,ridge,10);
      }
      for(let j=0;j<4;j++)spike([[0,.05,.068+j*.039],[0,.093-j*.009,.008+j*.042]],.022,ridge,horn);
    }else if(key==='drakePaw'){
      ball([0,.007,0],.071,hide,10);
      for(let j=-1;j<=1;j++){
        const x=j*.048,z=.112-.023*Math.abs(j);
        shaft([x*.68,0,0],[x*1.19,-.018,z],.035,.029,crimson,8);
        ball([x,-.001,z*.67],.033,ridge,8);
        spike([[x*1.19,-.015,z],[x*1.27,-.032,z+.036],[x*1.29,-.056,z+.053],
          [x*1.28,-.09,z+.056]],.024,horn,fang);
      }
    }else if(key==='drakeWing'){
      // Arched membrane between the finger bones, with scalloped trailing edges.
      const wrist=[.28,.455,.042],root=[0,0,0];
      const tips=[[1.07,.108,-.23],[.9,-.121,-.26],[.596,-.166,-.242],[.33,-.169,-.26],[0,-.139,-.18]];
      const rib=(i,t)=>add(lerp(wrist,tips[i],t),mul([.12,.53-i*.069,.29],t*(1-t)));
      for(let j=0;j<tips.length;j++){
        for(let k=0;k<8;k++){
          const t=k/8,u=(k+1)/8;
          shaft(rib(j,t),rib(j,u),.021*(1-t)+.003,.021*(1-u)+.003,j?hide:ridge,6);
          if(!j)continue;
          const web=(v,d)=>add(lerp(rib(j-1,v),rib(j,v),d),[0,Math.sin(d*Math.PI)*v*v*.097,-.052*Math.sin(d*Math.PI)*v]);
          for(let i=0;i<5;i++){
            const a=i/5,b=(i+1)/5;
            quad(web(t,a),web(t,b),web(u,b),web(u,a),i===0||i===4?wine:k<4?hide:crimson);
          }
        }
      }
      quad(wrist,root,tips[4],rib(4,.5),hide);
      shaft(root,[.085,.219,-.038],.062,.042,hide);
      shaft([.085,.219,-.038],wrist,.045,.027,crimson);
      spike([wrist,[.30,.521,.07],[.369,.575,.071]],.029,horn,bone);
    }
    return m.data();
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
  function rig(cam,time=0,impact=null,knight=null){
    const {w,h,f}=cam,parts=[];
    const {span,portrait,horizon}=stage(w,h);
    const t=time*.001,size=span*7.55/f;
    const age=impact?Math.max(0,time-impact.time):1000;
    const recoil=age>=540?0:Math.sin(Math.PI*Math.sqrt(age/540))*Math.exp(-age*.0035)*impact.strength;
    const breath=Math.sin(t*2.25),turn=Math.sin(t*1.44),snarl=Math.max(0,Math.sin(t*1.13-1.15))**6;
    const headX=w*(.611+.012*portrait)+span*(.021*turn+.098*recoil-.048*snarl);
    const headY=horizon+span*(.021*breath-.091*recoil+.031*snarl);
    const head=cam.point(headX,headY,7.55+.45*recoil-.31*snarl);
    const at=(x,y,z)=>cam.point(x*w,horizon+span*y,z);
    const chest=at(.835,.169+.014*breath-.03*recoil,9.29);
    const aimed=unit(sub(knight||cam.point(w*.18,h*.5,1.6),head));
    const gaze=unit([-.63+aimed[0]*.52+.05*turn,-.119+aimed[1]*.32+.048*breath+.33*recoil+.11*snarl,
      -.272+aimed[2]*.42-.05*turn]);
    const tilt=.057*turn-.143*recoil;
    const facing=basis(gaze,tilt),open=.154+.053*breath+.238*snarl+.245*recoil;
    const jaw=basis(add(mul(gaze,Math.cos(open)),mul(facing[1],-Math.sin(open))),tilt);
    const part=(key,o,axes,k=1)=>{
      const mat=axes.map(v=>mul(v,k*size));
      parts.push([key,o,mat]);
      return (...p)=>local(o,mat,p);
    };
    const body=part('drakeBody',chest,basis([-.83,.11,-.56]),1.32+.04*breath);
    const snout=part('drakeHead',head,facing);
    const chin=part('drakeJaw',head,jaw);
    const back=body(0,.085,.112);
    const neckEnd=snout(0,0,-.054);
    const bendA=add(chest,[0,.275*size,0]),bendB=add(head,mul(gaze,-.227*size));
    const neck=u=>{
      const a=lerp(back,bendA,u),b=lerp(bendA,bendB,u),c=lerp(bendB,neckEnd,u);
      return lerp(lerp(a,b,u),lerp(b,c,u),u);
    };
    function link(key,a,b,length,k){
      const axis=basis(sub(b,a));
      axis[2]=mul(sub(b,a),1/(size*k*length));
      part(key,a,axis,k);
    }
    for(let i=0;i<7;i++){
      const a=neck(i/7),b=neck((i+1)/7);
      link('drakeNeck',lerp(a,b,-.32),lerp(a,b,1.32),.13,1.6-i*.109);
    }
    const feet=[];
    for(const side of [-1,1]){
      const near=side===1,flap=.105*Math.sin(t*1.85+side*.3)+.19*recoil+.092*snarl;
      const origin=body(-side*.105,.112,-.042);
      const wing=basis([side*-.12,-.08,.98],side*(flap+(near?.08:.056)));
      wing[0]=mul(wing[0],side*(near?1:.88));
      part('drakeWing',origin,wing,near?1.17:1.21-.09*portrait);
      const shoulder=body(-side*.153,.003,.143);
      const elbow=at(near?.966:.665,.211+.012*breath,near?8.04:9.83);
      const paw=at(near?.823:.563,near?.37:.347,near?7.19:8.65);
      link('drakeArm',shoulder,elbow,.25,1.53);
      link('drakeArm',elbow,paw,.25,1.22);
      part('drakePaw',paw,basis([-.48,0,-1]),near?1.17:1.03);
      feet.push(cam.project(paw));
    }
    const spots=[snout(-.109,.043,.062),body(-.11,.047,.198),neck(.57),snout(0,.035,.195)];
    const mouth=lerp(snout(0,-.048,.21),chin(0,-.044,.21),.5);
    return {cam,parts,spots,feet,mouth,span,heat:.28+.11*breath+.6*snarl,flash:impact?Math.max(0,1-age/160)*impact.strength:0};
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
  return {mesh,rig,ground,trace,follow};
})();
