'use strict';

// Right, up, forward. World units are metres. Projection is shared by the
// solid meshes and the particle pass so a trail stays attached to its tip.
const BattleModel=(()=>{
  const add=(a,b)=>a.map((v,i)=>v+b[i]);
  const mul=(v,k)=>v.map(x=>x*k);
  const sub=(a,b)=>add(a,mul(b,-1));
  const unit=v=>mul(v,1/(Math.hypot(...v)||1));
  const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
  const lerp=(a,b,t)=>add(mul(a,1-t),mul(b,t));
  const Y=[0,1,0],Z=[0,0,1],tau=Math.PI*2;
  const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255);
  function basis(dir,roll=0) {
    const z=unit(dir), x=unit(cross(Math.abs(z[1])>.99?Z:Y,z)), y=cross(z,x);
    const r=add(mul(x,Math.cos(roll)),mul(y,Math.sin(roll)));
    return [r,cross(z,r),z];
  }
  function local(origin,[x,y,z],[a,b,c]){
    return add(origin,add(mul(x,a),add(mul(y,b),mul(z,c))));
  }
  function camera(w,h) {
    const f=Math.min(w*.98,h*1.14);
    return {w,h,f,
      project:([x,y,z])=>[w/2+f*x/z,h/2-f*y/z],
      point:(x,y,z)=>[(x-w/2)*z/f,(h/2-y)*z/f,z]};
  }

  // Surface types: blued iron, brass, walnut, cord, luminous enamel.
  const iron=[.18,.21,.26,1],steel=[.50,.54,.58,1],gold=[.83,.53,.20,1],
    brass=[.52,.29,.10,1],wood=[.34,.13,.055,2],leather=[.16,.074,.042,2],
    cord=[.65,.48,.29,0],gem=[.42,.77,1,3],edge=[.91,.78,.5,1];
  function builder(){
    const verts=[];
    function tri(a,b,c,col) {
      const n=unit(cross(sub(b,a),sub(c,a)));
      for (const p of [a,b,c]) verts.push(...p,...n,...col);
    }
    function quad(a,b,c,d,col){tri(a,b,c,col);tri(c,d,a,col);}
    // Tapered solids between arbitrary endpoints, with optional rectangular section.
    function shaft(a,b,r,s,col,n=8,flat=1) {
      const [u,v]=basis(sub(b,a),n===4?Math.PI/4:0);
      const ring=(p,k,i)=>add(p,add(mul(u,k*Math.cos(i*tau/n)),mul(v,flat*k*Math.sin(i*tau/n))));
      for(let i=0;i<n;i++){
        const p=ring(a,r,i),q=ring(a,r,i+1),t=ring(b,s,i+1),l=ring(b,s,i);
        quad(p,q,t,l,col);
        if(r)tri(a,q,p,col);
        if(s)tri(b,l,t,col);
      }
    }
    function ball(center,r,col,n=10,rough=0){
      function v(i,j) {
        const a=i*tau/n,b=(j/n-.25)*tau;
        const fuzz=1+rough*Math.sin(7*a+3*b)*Math.cos(b);
        return add(center,mul([Math.cos(a)*Math.cos(b),Math.sin(b),Math.sin(a)*Math.cos(b)],r*fuzz));
      }
      for(let i=0;i<n;i++)for(let j=0;j<n/2;j++)
        quad(v(i,j),v(i+1,j),v(i+1,j+1),v(i,j+1),col);
    }
    return {shaft,ball,tri,quad,data:()=>new Float32Array(verts)};
  }

  function arbalest(){
    const m=builder(), {shaft,ball}=m;
    const stock=(a,b,r,s,color)=>shaft([0,0,a],[0,0,b],r,s,color,8,.85);
    stock(-.78,.18,.096,.052,wood);
    stock(-.78,-.44,.10,.087,leather);
    for(let i=0;i<9;i++) stock(-.75+i*.034,-.744+i*.034,.103-i*.0013,.103-i*.0013,brass);
    for(const z of [-.434,-.392,-.25,-.05,.045,.14]){
      const r=.072-z*.055;
      stock(z,z+.018,r,r,brass);
      stock(z,z+.005,r+.002,r+.002,edge);
    }
    for(const s of [-1,1]){
      const p=(x,y,z)=>[x*s,y,z];
      // Recurved paired limbs with an inlaid brass spine and turned finials.
      const curve=[[.032,0,.04],[.145,.014,.065],[.24,.035,.018],[.333,.042,-.091],
        [.396,.063,-.145],[.444,.087,-.13],[.49,.115,-.073]];
      for(let i=1;i<curve.length;i++){
        const a=p(...curve[i-1]),b=p(...curve[i]);
        const r=.043-i*.0047;
        shaft(a,b,r,r*.88,i===1?brass:iron,8);
        for(const side of [-1,1]){
          const shift=([x,y,z])=>[x,y+side*r*.76,z-r*.54];
          shaft(shift(a),shift(b),.005,.005,gold,6);
        }
        shaft(lerp(a,b,.83),b,r*1.12,r*1.08,gold,8);
        shaft(lerp(a,b,.93),lerp(a,b,.97),r*1.14,r*1.14,edge,8);
        if(i<5)shaft(add(a,[0,r*.15,0]),add(b,[0,r*.15,0]),.008,.006,gem);
      }
      shaft(p(.49,.115,-.073),p(.516,.143,.002),.016,0,edge);
      shaft(p(.08,.01,.024),p(.26,.084,.11),.028,0,gold);
      shaft(p(.10,.01,.021),p(.23,.06,.075),.017,0,iron);
      shaft(p(.059,0,-.215),p(.17,0,.045),.017,.025,brass);
      shaft(p(.056,.072,-.58),p(.036,.057,.17),.014,.01,steel);
      shaft(p(.069,.064,-.58),p(.048,.05,.17),.007,.006,gold);
      shaft(p(.042,.079,-.36),p(.027,.065,.16),.004,.002,gem);
      for(const [x,y,z,r] of [[.112,.022,.035,.043],[.424,.08,-.135,.026],[.062,.06,-.278,.024]]){
        shaft(p(x,y-.025,z),p(x,y+.027,z),r,r,iron,12);
        shaft(p(x,y+.02,z),p(x,y+.032,z),r*1.05,r,edge,12);
        shaft(p(x,y+.032,z),p(x,y+.036,z),r*.8,r*.76,brass,12);
        ball(p(x,y+.034,z),r*.49,gem,8);
      }
      // Swept sights on the front of the stock.
      shaft(p(.052,.02,.1),p(.078,.104,.144),.015,.011,brass);
      shaft(p(.078,.104,.144),p(.053,.155,.174),.012,0,edge);
      for(let k=0;k<5;k++){
        const z=-.412+k*.048;
        shaft(p(0,.081,z),p(.034,.081,z+.023),.005,.005,gold);
      }
    }
    return m.data();
  }

  function ammunition(shape){
    const m=builder(),{shaft,ball,quad}=m;
    const along=(z,end,a,b,c)=>shaft([0,0,z],[0,0,end],a,b,c);
    if(shape==='arrow'||shape==='knife'){
      along(-3,1,.145,.12,wood);
      along(.72,1.15,.23,.22,gold);
      along(1,2.45,.58,0,steel);
      for (const s of [-1,1]){
        quad([0,0,1.8],[s*.95,0,.52],[s*.41,0,.76],[0,0,1.1],edge);
        quad([0,0,-3],[s*.47,0,-3.1],[s*.3,0,-2],[0,0,-1.7],gem);
      }
      if(shape==='knife')along(-.95,1.8,.38,.23,steel);
    }else if(shape==='axe'){
      shaft([0,-1.7,0],[0,1.2,0],.14,.14,wood);
      shaft([0,.68,0],[0,.68,1.25],.28,.92,steel,8,.36);
      shaft([0,.68,1.25],[0,.68,1.47],.92,.87,edge,8,.3);
      shaft([0,.68,-.86],[0,.68,.25],.04,.31,brass);
    }else if(shape==='crystal'){
      along(-1.8,0,0,.83,gem);along(0,2.2,.83,0,gem);along(-.3,.3,.76,.76,gold);
    }else{
      ball([0,0,0],1,shape==='rock'?[.35,.31,.3,0]:gem,12,shape==='rock'?.16:.04);
      for(const z of [-.39,.29])along(z,z+.1,1.006,1.006,gold);
      for(let i=0;i<6;i++){
        const a=i*tau/6;
        ball([.96*Math.cos(a),.96*Math.sin(a),0],.1,gem,6);
      }
    }
    return m.data();
  }
  function shape(ammo){
    if(ammo.id==='axe')return 'axe';
    if(ammo.id==='dagger')return 'knife';
    if(ammo.sfx==='arrow')return 'arrow';
    if(ammo.sfx==='ice')return 'crystal';
    return ['stone','heavy'].includes(ammo.sfx)?'rock':'orb';
  }

  const vertex=`
    attribute vec3 position, normal;
    attribute vec4 surface;
    uniform vec3 origin;
    uniform mat3 axes;
    uniform vec2 lens;
    varying vec3 N, V, P;
    varying vec4 mat;
    void main(){
      vec3 p=origin+axes*position;
      gl_Position=vec4(p.xy*lens,p.z*1.002-0.10,p.z);
      P=position; V=-p; N=normalize(axes*normal); mat=surface;
    }`;
  const fragment=`
    precision mediump float;
    varying vec3 N,V,P;
    varying vec4 mat;
    uniform vec3 tint,light;
    uniform float power;
    float hash(vec2 p){
      vec3 q=fract(p.xyx*.1031);
      q+=dot(q,q.yzx+19.19);
      return fract((q.x+q.y)*q.z);
    }
    float noise2(vec2 p){
      vec2 k=floor(p),u=fract(p);
      u=u*u*(3.-2.*u);
      return mix(mix(hash(k),hash(k+vec2(1,0)),u.x),mix(hash(k+vec2(0,1)),hash(k+1.),u.x),u.y);
    }
    void main(){
      vec3 v=normalize(V),n=normalize(N);
      if(dot(v,n)<0.) n=-n;
      vec3 key=normalize(vec3(-0.43,0.86,0.36));
      float diffuse=max(0.,dot(n,key));
      float rim=pow(1.-clamp(dot(n,v),0.,1.),3.);
      float metal=step(.5,mat.w)*(1.-step(1.5,mat.w));
      float spec=pow(max(0.,dot(reflect(-key,n),v)),18.);
      vec2 uv=(P.xz+P.y*vec2(.67,.31))*80.;
      float pits=noise2(uv*.7)*.52+noise2(uv*2.8)*.32+noise2(uv*6.)*.16;
      float grain=hash(floor(uv*7.));
      float wear=smoothstep(.62,.77,pits);
      float scratch=smoothstep(.86,.95,noise2(uv*vec2(.65,16.)));
      float ao=.7+.3*smoothstep(-.025,.1,P.y);
      vec3 base=mat.rgb;
      if(mat.w>1.5) base*=.83+.16*sin(P.x*308.+sin(P.y*149.+P.z*19.)*2.);
      vec3 col=base*(vec3(.37,.36,.42)+light*(.18+.88*diffuse)+grain*.085);
      float env=clamp(reflect(-v,n).y*.5+.5,0.,1.);
      col+=metal*base*(smoothstep(.65,.76,env)*.3+pow(env,16.)*.43);
      col*=ao*(.63+.52*pits-.41*wear+.1*grain);
      col+=metal*(scratch*.23+grain*.03)*light;
      col+=light*(spec*(.22+metal*.64)+rim*.22);
      col+=metal*vec3(.25,.085,.035)*pow(max(dot(n,normalize(vec3(1.,-.3,.4))),0.),4.);
      col+=tint*power*(.07+.18*rim);
      if(mat.w>2.5)col=tint*(.75+power*.67+diffuse*.6)+spec+.47*rim;
      gl_FragColor=vec4(col,1.);
    }`;

  const sunlight={ember:[1,.72,.47],night:[.7,.61,1],spring:[1,.93,.62],snow:[.73,.89,1]};
  function meshFor(key){
    if(key==='bow')return arbalest();
    if(key!=='line')return ammunition(key);
    const rope=builder();rope.shaft([0,0,0],Z,1,1,cord,5);
    return rope.data();
  }

  // Software depth buffer for browsers without WebGL. Use the identical meshes,
  // simpler lighting and a bounded resolution, then composite under the sparks.
  function software(ctx){
    const layer=document.createElement('canvas'),paint=layer.getContext('2d');
    const cache=new Map();
    let image,depth,scale,cam,light,w,h,dirty;
    function start(camera,sky){
      cam=camera;light=sunlight[sky];dirty=false;
      scale=Math.min(1.5,860/Math.max(cam.w,cam.h));
      w=Math.ceil(cam.w*scale);h=Math.ceil(cam.h*scale);
      if(!image||image.width!==w||image.height!==h){
        layer.width=w;layer.height=h;image=paint.createImageData(w,h);depth=new Float32Array(w*h);
      }
      depth.fill(0);image.data.fill(0);
    }
    function draw(key,o,[a,b,c],tint,power){
      if(!cache.has(key))cache.set(key,meshFor(key));
      const v=cache.get(key),buf=image.data;
      const xy=new Float32Array(9);
      dirty=true;
      for(let i=0;i<v.length;i+=30){
        for(let j=0;j<3;j++){
          const k=i+j*10,x=v[k],y=v[k+1],z=v[k+2];
          const iz=1/(o[2]+x*a[2]+y*b[2]+z*c[2]);
          xy[3*j]=w*.5+cam.f*scale*(o[0]+x*a[0]+y*b[0]+z*c[0])*iz;
          xy[3*j+1]=h*.5-cam.f*scale*(o[1]+x*a[1]+y*b[1]+z*c[1])*iz;
          xy[3*j+2]=iz;
        }
        const [x,y,z,u,t,q,r,s,p]=xy;
        const det=(t-s)*(x-r)+(r-u)*(y-s);
        if(Math.abs(det)<.03)continue;
        const l=Math.max(0,Math.floor(Math.min(x,u,r))),right=Math.min(w,Math.ceil(Math.max(x,u,r)));
        const top=Math.max(0,Math.floor(Math.min(y,t,s))),bottom=Math.min(h,Math.ceil(Math.max(y,t,s)));
        const ny=a[1]*v[i+3]+b[1]*v[i+4]+c[1]*v[i+5];
        const nx=a[0]*v[i+3]+b[0]*v[i+4]+c[0]*v[i+5];
        const shade=Math.min(1.5,.52+Math.abs(ny-.47*nx)*.78);
        const color=tint.map((ch,j)=>255*(v[i+9]>2?ch*(.82+power*.4):v[i+6+j]*shade*light[j]+ch*power*.08));
        for(let py=top;py<bottom;py++)for(let px=l;px<right;px++){
          const A=((t-s)*(px+.5-r)+(r-u)*(py+.5-s))/det;
          const B=((s-y)*(px+.5-r)+(x-r)*(py+.5-s))/det;
          if(A<0 || B<0 || A+B>1)continue;
          const id=py*w+px,d=A*z+B*q+(1-A-B)*p;
          if(depth[id]>=d)continue;
          depth[id]=d;
          buf[id*4]=color[0];buf[id*4+1]=color[1];buf[id*4+2]=color[2];buf[id*4+3]=255;
        }
      }
    }
    function finish(){
      if(!dirty)return;
      paint.putImageData(image,0,0);
      ctx.save();ctx.globalAlpha=1;ctx.globalCompositeOperation='destination-over';
      ctx.drawImage(layer,0,0,cam.w,cam.h);ctx.restore();
    }
    return models(start,draw,finish);
  }

  function renderer(canvas){
    const gl=canvas.getContext('webgl',{alpha:true,antialias:true,powerPreference:'low-power'});
    if(!gl)return null;
    const program=gl.createProgram();
    for (const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
      const sh=gl.createShader(type);
      gl.shaderSource(sh,source);gl.compileShader(sh);
      gl.attachShader(program,sh);gl.deleteShader(sh);
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))return null;
    gl.useProgram(program);gl.enable(gl.DEPTH_TEST);
    const loc=name=>gl.getUniformLocation(program,name);
    const o=loc('origin'),a=loc('axes'),p=loc('power'),c=loc('tint'),light=loc('light'),lens=loc('lens');
    const buffers=new Map();
    function put(key,data) {
      const buffer=gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
      gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
      buffers.set(key,{buffer,count:data.length/10});
    }
    const attributes=['position','normal','surface'].map(k=>gl.getAttribLocation(program,k));
    function draw(key,origin,axes,tint,power=0){
      if(!buffers.has(key))put(key,meshFor(key));
      const mesh=buffers.get(key);
      gl.bindBuffer(gl.ARRAY_BUFFER,mesh.buffer);
      attributes.forEach((attr,i)=>{
        gl.enableVertexAttribArray(attr);
        gl.vertexAttribPointer(attr,i===2?4:3,gl.FLOAT,false,40,i*12);
      });
      gl.uniform3fv(o,origin);gl.uniformMatrix3fv(a,false,axes.flat());
      gl.uniform3fv(c,tint);gl.uniform1f(p,power);
      gl.drawArrays(gl.TRIANGLES,0,mesh.count);
    }
    function start(cam,sky){
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.uniform2f(lens,2*cam.f/cam.w,2*cam.f/cam.h);
      gl.uniform3fv(light,sunlight[sky]);
    }
    return models(start,draw);
  }
  function models(start,draw,finish){
    function shot(ammo,origin,dir,r,spin,charge){
      const axes=basis(dir,spin);
      if(ammo.id==='axe'){
        const side=axes[0],u=axes[1],v=axes[2];
        axes[1]=add(mul(u,Math.cos(spin)),mul(v,Math.sin(spin)));
        axes[2]=cross(side,axes[1]);
      }
      draw(shape(ammo),origin,axes.map(v=>mul(v,r)),rgb(ammo.c1),charge);
    }
    function weapon(pose,ammo,power,loaded) {
      const {origin,axes,nock}=pose,tint=rgb(ammo.c1);
      draw('bow',origin,axes,tint,power);
      for(const side of [-1,1]){
        const end=local(origin,axes,[side*.438,.087,-.13]);
        const d=sub(nock,end),b=basis(d);
        draw('line',end,[mul(b[0],.0026),mul(b[1],.0026),d],tint,power);
      }
      if(loaded>0)shot(ammo,local(nock,axes,[0,.095*(1-loaded),.057-.22*(1-loaded)]),axes[2],.048*loaded,0,power);
    }
    return {start,shot,weapon,finish};
  }
  function pose(cam,x,y,draw,kick){
    const {w,h,f}=cam;
    const dx=(x-w*.5)/f,dy=(h*.38-y)/f;
    const origin=cam.point(w*.5+f*dx*.19,h*(w<h?.675:.762)-f*dy*.09+f*kick*.06,1.22-kick*.10);
    const axes=basis([dx*.79,.235+dy*.56+kick*.22,1],-dx*.24+kick*.045);
    const nock=local(origin,axes,[0,.113,-.2-.16*draw+.114*kick]);
    return {origin,axes,nock};
  }
  return {renderer,software,pose,camera,add,mul,sub,lerp,unit};
})();
