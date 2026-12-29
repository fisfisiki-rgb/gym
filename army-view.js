'use strict';

// The camp in three dimensions: ground, sky, tents, the ranks in the back and the people by the fire.
// army.js says who is there and who is speaking. Without WebGL create() returns null and the page
// shows the same people as a list.
const ArmyView = (() => {
  const {add,sub,mul,dot,cross,unit,mix,clamp,smooth,tau,rgb,sculptor,skinAt,faceOf,CLOTH,METAL,WOOD,GLOW,FUR,GROUND,SHEET,FLAG} = ArmyModel;

  const vertex = `
    attribute vec3 position,normal,color;
    attribute float kind;
    uniform vec3 origin,eye,lens;
    uniform mat3 axes,camera;
    uniform vec2 depth;
    uniform float time;
    varying vec3 N,W,C,P;
    varying float K;
    void main(){
      vec3 p=position,n=normal;
      if(kind>10.5){
        float r=clamp(p.x,0.,1.2);
        float w=sin(p.x*7.-time*4.2+p.y*1.7)*.075+sin(p.x*12.-time*6.7)*.03;
        p.z+=w*r; p.x*=.94; p.y-=.05*r*r+.02*sin(time*2.1)*r;
        n=normalize(n+vec3(-cos(p.x*7.-time*4.2+p.y*1.7)*.52*r,0.,0.));
      }
      W=origin+axes*p; N=axes*n; C=color; K=kind; P=position;
      vec3 v=(W-eye)*camera;
      gl_Position=vec4(v.x*lens.x,v.y*lens.y+lens.z*v.z,v.z*depth.x-depth.y,v.z);
    }`;
  const fragment = `
    precision highp float;
    varying vec3 N,W,C,P;
    varying float K;
    uniform vec3 eye,sun,sunlight,zenith,ground,haze,fire;
    uniform vec4 mood;
    uniform float glow,time,snow;
    float hash(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+19.19);return fract((q.x+q.y)*q.z);}
    float noise(vec2 p){vec2 k=floor(p),u=fract(p);u=u*u*(3.-2.*u);
      return mix(mix(hash(k),hash(k+vec2(1,0)),u.x),mix(hash(k+vec2(0,1)),hash(k+1.),u.x),u.y);}
    void main(){
      vec3 n=normalize(N),v=normalize(eye-W);
      if(K>9.5&&dot(n,v)<0.)n=-n;
      vec3 base=pow(C,vec3(2.2));
      float metal=step(.5,K)*(1.-step(1.5,K)),skin=step(1.5,K)*(1.-step(2.5,K)),wood=step(2.5,K)*(1.-step(3.5,K)),fur=step(4.5,K)*(1.-step(5.5,K)),wet=step(5.5,K)*(1.-step(6.5,K));
      if(K>6.5&&K<7.5){
        float a=noise(W.xz*.55),b=noise(W.xz*3.1),c=noise(W.xz*17.);
        float path=smoothstep(3.6,1.4,abs(length(W.xz*vec2(.62,1.))-2.4))*.7+smoothstep(2.4,.8,abs(W.x*.8-W.z*.05))*smoothstep(0.,6.,W.z)*.75;
        vec3 mud=vec3(.155,.105,.064);
        base=mix(base*(.55+.6*b+.35*c),mud*(.6+.5*b+.4*c),clamp(path*(.55+.7*a),0.,1.));
        float s=snow*smoothstep(.33,.62,a*.65+b*.35-path*.33+.06*snow);
        base=mix(base,vec3(.70,.77,.88)*(.88+.16*c),s);
        n=normalize(n+vec3(b-.5,0.,c-.5)*.35);
      } else {
        // Brush marks keep the painted look.
        float brush=noise(P.xy*vec2(150.,46.)+P.z*70.)*.5+noise(P.zy*70.)*.5;
        base*=mix(.86+.28*brush,.93+.13*brush,skin);
        if(snow>.5&&K<9.5)base=mix(base,vec3(.72,.79,.9),smoothstep(.72,.96,n.y)*smoothstep(4.6,6.4,W.z)*.9);
      }
      float d=dot(n,sun),soft=skin*.38+fur*.25+.12;
      float light=clamp((d+soft)/(1.+soft),0.,1.);light*=light*(1.7-.7*light);
      vec3 col=base*mix(ground,zenith,n.y*.5+.5);
      col+=base*sunlight*light;
      col+=skin*base*vec3(.55,.12,.05)*sunlight*smoothstep(-.35,.1,d)*smoothstep(.55,.05,d)*.5;
      vec3 h=normalize(sun+v);
      float sharp=metal*70.+wood*26.+skin*16.+wet*220.+8.;
      float spec=pow(max(0.,dot(n,h)),sharp)*(metal*2.2+wood*.22+skin*.13+wet*2.4+.015);
      col+=spec*sunlight*mix(vec3(1.),base*3.,metal);
      float rim=pow(1.-clamp(dot(n,v),0.,1.),3.);
      col+=rim*(zenith*.55+sunlight*.10)*(base*1.6+.045)*(1.+fur);
      col+=metal*base*(.35+1.1*smoothstep(-.1,.7,reflect(-v,n).y))*zenith;
      vec3 f=fire-W;
      float near=glow/(1.+dot(f,f)*.42);
      f=normalize(f);
      vec3 warm=vec3(1.,.40,.12)*near;
      col+=base*warm*clamp(dot(n,f)*.8+.32,0.,1.)*2.6+metal*warm*pow(max(0.,dot(reflect(-v,n),f)),12.)*1.6+rim*warm*base;
      col+=base*mood.rgb*mood.a*(.35+.65*clamp(dot(n,normalize(vec3(eye.x-W.x-.6,.35,eye.z-W.z))),0.,1.));
      if(K>3.5&&K<4.5)col=base*2.2;
      float far=length(eye-W);
      col=mix(col,haze,clamp(1.-exp(-pow(far*.0105,1.7)),0.,.9));
      col=col*(1.+col*.10)/(1.+col*.62);
      gl_FragColor=vec4(pow(clamp(col,0.,1.),vec3(.4545)),1.);
    }`;
  const skyVertex = `attribute vec2 position; varying vec2 p; void main(){p=position;gl_Position=vec4(position,.9999,1.);}`;
  const skyFragment = `
    precision highp float;
    varying vec2 p;
    uniform mat3 camera;
    uniform vec3 lens,sun,top,low,haze,sunlight;
    uniform float time,stars,cloud;
    float hash(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+19.19);return fract((q.x+q.y)*q.z);}
    float noise(vec2 p){vec2 k=floor(p),u=fract(p);u=u*u*(3.-2.*u);
      return mix(mix(hash(k),hash(k+vec2(1,0)),u.x),mix(hash(k+vec2(0,1)),hash(k+1.),u.x),u.y);}
    float fbm(vec2 p){return noise(p)*.5+noise(p*2.1+3.)*.27+noise(p*4.3+9.)*.15+noise(p*8.9)*.08;}
    void main(){
      vec3 d=normalize(camera*vec3(p.x/lens.x,(p.y-lens.z)/lens.y,1.));
      float y=max(d.y,0.);
      vec3 col=mix(low,top,pow(clamp(y*1.7,0.,1.),.62));
      float s=max(dot(d,sun),0.);
      col+=sunlight*(pow(s,6.)*.13+pow(s,60.)*.35+smoothstep(.9994,.9997,s)*2.2);
      vec2 q=d.xz/(d.y+.16);
      float c=smoothstep(.47,.78,fbm(q*1.15+time*.006))*cloud*smoothstep(.0,.2,d.y);
      col=mix(col,mix(haze,sunlight,.28)*1.12,c*.75);
      vec2 g=vec2(atan(d.x,d.z)*160.,d.y*170.);
      vec2 cell=floor(g);
      float r=hash(cell);
      col+=stars*step(.985,r)*smoothstep(.42,.0,length(fract(g)-.5))*smoothstep(.03,.25,d.y)*(.55+.45*sin(time*2.+r*900.));
      float a=atan(d.x,d.z);
      float ridge=.085+.075*fbm(vec2(a*3.2+4.,1.))+.02*noise(vec2(a*26.,3.));
      float ridge2=.035+.06*fbm(vec2(a*5.+11.,7.))+.012*noise(vec2(a*60.,5.));
      col=mix(col,mix(haze,low*.55,.45),smoothstep(ridge+.004,ridge-.004,d.y));
      col=mix(col,mix(haze,low*.32,.68),smoothstep(ridge2+.003,ridge2-.003,d.y));
      col=mix(col,haze,smoothstep(.035,-.02,d.y));
      col=col*(1.+col*.10)/(1.+col*.62);
      gl_FragColor=vec4(pow(clamp(col,0.,1.),vec3(.4545))+(hash(gl_FragCoord.xy)-.5)*.008,1.);
    }`;
  // Flat pictures in the air or on the ground: shadows, flames, smoke, the shine of the fire, snowflakes.
  const spriteVertex = `
    attribute vec2 position;
    uniform vec3 at,right,up,eye,lens;
    uniform mat3 camera;
    uniform vec2 depth;
    varying vec2 p;
    void main(){
      p=position;
      vec3 v=(at+right*position.x+up*position.y-eye)*camera;
      gl_Position=vec4(v.x*lens.x,v.y*lens.y+lens.z*v.z,v.z*depth.x-depth.y,v.z);
    }`;
  const spriteFragment = `
    precision highp float;
    varying vec2 p;
    uniform float sort,time,power;
    float hash(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+19.19);return fract((q.x+q.y)*q.z);}
    float noise(vec2 p){vec2 k=floor(p),u=fract(p);u=u*u*(3.-2.*u);
      return mix(mix(hash(k),hash(k+vec2(1,0)),u.x),mix(hash(k+vec2(0,1)),hash(k+1.),u.x),u.y);}
    void main(){
      float r=length(p);
      if(sort<.5){gl_FragColor=vec4(0.,0.,0.,power*pow(max(0.,1.-r),1.35));return;}
      if(sort<1.5){
        float y=p.y*.5+.5;
        float n=noise(vec2(p.x*3.,y*3.4-time*3.1))*.6+noise(vec2(p.x*7.,y*7.-time*5.3))*.4;
        float x=p.x+(noise(vec2(y*2.5-time*2.2,4.))-.5)*.75*y;
        float body=1.-smoothstep(.0,.62*(1.-y)*(.62+.75*n)+.02,abs(x));
        float heat=body*smoothstep(0.,.06,y)*(1.-smoothstep(.45,1.,y))*(.6+n);
        vec3 c=mix(vec3(1.,.20,.03),vec3(1.,.82,.36),smoothstep(.3,1.05,heat));
        gl_FragColor=vec4(c*heat*1.35*power,0.);return;
      }
      if(sort<2.5){
        float n=noise(p*2.4+vec2(time*.21,-time*.5))*.65+noise(p*5.+vec2(0.,-time*.8))*.35;
        gl_FragColor=vec4(vec3(.74,.72,.71)*min(1.,power*1.3),.8)*pow(max(0.,1.-r),1.5)*n*.26;return;
      }
      if(sort<3.5){gl_FragColor=vec4(vec3(1.,.45,.13)*power*pow(max(0.,1.-r),2.2),0.);return;}
      gl_FragColor=vec4(vec3(.92,.95,1.)*power,power)*smoothstep(1.,.3,r);
    }`;

  // Light through the day. Every colour is linear.
  const hours = {
    dawn:{sun:[-.72,.30,-.42],sunlight:[1.75,1.0,.60],zenith:[.27,.32,.46],ground:[.20,.15,.12],haze:[.66,.50,.46],top:[.16,.27,.52],low:[.92,.56,.38],stars:.12,cloud:.9,glow:1.5},
    day:{sun:[-.52,.72,-.48],sunlight:[1.78,1.58,1.26],zenith:[.39,.46,.58],ground:[.20,.17,.12],haze:[.52,.62,.73],top:[.13,.31,.64],low:[.58,.72,.86],stars:0,cloud:1,glow:.8},
    dusk:{sun:[.74,.24,-.34],sunlight:[2.1,.88,.38],zenith:[.28,.25,.44],ground:[.17,.11,.10],haze:[.50,.29,.27],top:[.09,.12,.33],low:[.88,.36,.18],stars:.35,cloud:.9,glow:2.2},
    night:{sun:[-.42,.62,-.52],sunlight:[.17,.23,.40],zenith:[.075,.10,.185],ground:[.035,.032,.05],haze:[.038,.053,.10],top:[.010,.016,.045],low:[.05,.075,.15],stars:1,cloud:.5,glow:4.4}
  };
  for (const h of Object.values(hours)) h.sun = unit(h.sun);

  /* The ground is flat around the fire and climbs behind the tents, so the ranks can be seen. */
  const land = (x, z) => 5.6 * smooth(11,62,z) + .5 * Math.sin(x * .07 + z * .05) * smooth(8,30,z) + .025 * Math.sin(x * 1.3) * Math.sin(z * 1.7);
  const FIRE = [0,0,2.1];
  const rnd = seed => {let a = seed * 7919 + 13; return () => {a = Math.imul(a ^ a >>> 15,1 | a); a ^= a + Math.imul(a ^ a >>> 7,61 | a); return ((a ^ a >>> 14) >>> 0) / 4294967296;};};

  function groundMesh(tone) {
    const m = sculptor();
    const at = (u, v) => {const z = -9 + 130 * v ** 2.1, x = (u - .5) * (44 + z * 1.9); return [x,land(x,z),z];};
    m.surface(64,64,at,tone,GROUND,(u, v) => add(at(u,v),[0,-5,0]));
    return m.data();
  }
  function tent(m, [x,z], w, h, d, turn, cloth, stripe) {
    const c = Math.cos(turn), s = Math.sin(turn), y = land(x,z), put = ([a,b,e]) => [x + a * c + e * s,y + b,z - a * s + e * c];
    // Two sloping sides, a slightly sagging ridge and gables with an open flap towards the fire.
    for (const k of [-1,1]) m.surface(10,8,(u, v) => put([k * w * (1 - v) ** .92,h * v - .05 * h * Math.sin(u * Math.PI) * v,(u - .5) * 2 * d]),(u, v) => stripe && Math.sin(u * 28) > .2 ? stripe : mul(cloth,.86 + .14 * Math.sin(u * 19 + v * 3)),SHEET);
    for (const k of [-1,1]) for (const f of [-1,1]) m.surface(5,8,(u, v) => put([f * (w * (1 - v) ** .92) * (k < 0 ? .30 + .70 * u : u),h * v,k * d * (1 - (k < 0 ? .10 * (1 - u) : 0))]),(u) => mul(cloth,k < 0 && u < .12 ? .62 : .8),SHEET);
    if (w > .8) m.surface(2,2,(u, v) => put([(u - .5) * 1.4 * w * (1 - v),h * v * .8,-d + .18]),[.05,.04,.035],SHEET);
    m.tube([put([0,h * .96,-d * 1.02]),put([0,h * 1.08,-d * 1.02])],.022,rgb('#6b4a2c'),5,WOOD);
    for (const k of [-1,1]) for (const f of [-1,0,1]) m.tube([put([k * w * .6,h * .42,f * d * .9]),put([k * w * 1.35,.02,f * d * .95])],.006,rgb('#b9a67e'),3);
  }
  function cannon(m, [x,z], turn) {
    const c = Math.cos(turn), s = Math.sin(turn), y = land(x,z), put = ([a,b,e]) => [x + a * c + e * s,y + b,z - a * s + e * c], wood = rgb('#4f6b4a'), iron = rgb('#24262b'), bronze = rgb('#b98a45');
    m.tube([[0,.74,-.62],[0,.77,-.35],[0,.82,.35],[0,.86,.92],[0,.865,1.0]].map(put),[.13,.125,.10,.078,.098],bronze,14,METAL);
    m.blob(put([0,.735,-.68]),.055,bronze,METAL,8);
    for (const k of [-1,1]) {
      m.tube([[k * .13,.70,.28],[k * .13,.58,-.35],[k * .10,.10,-1.75]].map(put),[.075,.075,.06],wood,6,WOOD);
      const rim = Array.from({length:25},(_, i) => put([k * .52,.62 + .60 * Math.sin(i * tau / 24),.60 * Math.cos(i * tau / 24)]));
      m.tube(rim,.036,iron,6,METAL);
      for (let i = 0; i < 10; i++) m.tube([put([k * .52,.62,0]),put([k * .52,.62 + .58 * Math.sin(i * tau / 10),.58 * Math.cos(i * tau / 10)])],.022,wood,5,WOOD);
    }
    m.tube([put([-.62,.62,0]),put([.62,.62,0])],.05,wood,8,WOOD);
    for (let i = 0; i < 10; i++) {
      const row = i < 6 ? 0 : i < 9 ? 1 : 2, k = i < 6 ? i : i < 9 ? i - 6 : 0;
      m.blob(put([.95 + (k % 3) * .16 + row * .07,.08 + row * .135,-.4 + Math.floor(k / 3) * .16 + row * .07]),.08,iron,METAL,9);
    }
  }
  function barrel(m, [x,z], h = .8, r = .27) {
    const y = land(x,z), wood = rgb('#7d5230'), hoop = rgb('#3a3b3f');
    const first = m.out.length;
    m.lathe([[0,r * .84,r * .84],[h * .16,r * .93,r * .93,wood],[h * .16,r * .95,r * .95,hoop],[h * .22,r * .97,r * .97,hoop],[h * .5,r,r,wood],[h * .78,r * .97,r * .97,wood],
      [h * .78,r * .99,r * .99,hoop],[h * .84,r * .95,r * .95,hoop],[h,r * .84,r * .84,wood],[h,r * .76,r * .76,wood],[h - .03,0,0,rgb('#a67a4c')]].map(([a,...more]) => [a + y,...more]),16,WOOD);
    for (let i = first; i < m.out.length; i += 10) {
      m.out[i] += x;
      m.out[i + 2] += z;
    }
  }
  function tree(m, [x,z], h, snow, random) {
    const y = land(x,z), leaf = rgb('#31482f');
    m.tube([[x,y,z],[x + .1,y + h * .3,z]],[.16,.11],rgb('#4a3423'),6,WOOD);
    for (let i = 0; i < 5; i++) {
      const b = h * (.16 + i * .165), r = h * (.27 - i * .047), lean = random() * .2;
      m.surface(14,3,(u, v) => {const a = u * tau, k = r * (1 - v) * (1 + .16 * Math.sin(a * 7 + i * 2)); return [x + Math.sin(a) * k + lean * v,y + b + h * .26 * v - .1 * (1 - v) * Math.abs(Math.sin(a * 3.5 + i)),z + Math.cos(a) * k];},
        (u, v) => mix(mul(leaf,.7 + .5 * v + .2 * Math.sin(u * 60)),[.80,.86,.93],snow ? smooth(.35,.95,v + .2 * Math.sin(u * 40)) * .75 : 0),CLOTH,[x,y + b,z]);
    }
  }
  // Every figure in the back stands for a whole number of men, so the camp grows with the rank.
  const each = men => [1,2,4,5,8,10,20,25,40,50,80,100,150,200,250,500,1000,2000].find(n => men / n <= 640);
  function camp({index, men, season, coats}) {
    const parts = [], random = rnd(41 + index), linen = rgb('#ded3b8'), snow = season === 'winter';
    let m = sculptor(.8);
    const flush = () => {if (m.out.length) parts.push(m.data()); m = sculptor(.8);};
    // Fire place, pot and seats
    const [fx,,fz] = FIRE;
    for (let i = 0; i < 11; i++) {const a = i * tau / 11; m.blob([fx + .52 * Math.sin(a),.05,fz + .52 * Math.cos(a)],[.12,.09,.10],mul(rgb('#77736c'),.75 + random() * .4),CLOTH,8);}
    for (let i = 0; i < 6; i++) {const a = i * tau / 6 + .3; m.tube([[fx + .40 * Math.sin(a),.05,fz + .40 * Math.cos(a)],[fx + .04 * Math.sin(a),.30,fz + .04 * Math.cos(a)]],[.055,.045],(t) => mix(rgb('#5b3c25'),[.03,.02,.02],smooth(.2,1,t)),7,WOOD);}
    for (let i = 0; i < 3; i++) {const a = i * tau / 3 + .5; m.tube([[fx + .72 * Math.sin(a),0,fz + .72 * Math.cos(a)],[fx,1.42,fz]],.018,rgb('#33302d'),5,METAL);}
    m.tube([[fx,1.4,fz],[fx,.98,fz]],.006,rgb('#2a2a2c'),4,METAL);
    m.surface(20,8,(u, v) => {const a = u * tau, b = -1.45 + v * 1.75; return [fx + .2 * Math.sin(a) * Math.cos(b),.86 + .19 * Math.sin(b),fz + .2 * Math.cos(a) * Math.cos(b)];},rgb('#2b2a2c'),METAL,[fx,.86,fz]);
    for (const [x,z,t] of [[-1.7,1.5,.5],[1.75,1.35,-.5]]) m.tube([[x - .42 * Math.cos(t),.17,z + .42 * Math.sin(t)],[x + .42 * Math.cos(t),.17,z - .42 * Math.sin(t)]],.17,(e, p) => rgb('#5f4029').map(c => c * (.8 + .3 * Math.sin(p[0] * 50))),10,WOOD);
    // The officer's table with a map
    const [tx,tz] = [4.9,4.3], top = .78;
    m.box([tx,top,tz],[.72,.025,.42],rgb('#7a5133'),WOOD,.16);
    for (const a of [-1,1]) for (const b of [-1,1]) m.tube([[tx + a * .6,0,tz + b * .3],[tx + a * .5,top,tz + b * .26]],.025,rgb('#5d3c25'),5,WOOD);
    m.surface(12,8,(u, v) => [tx + (u - .5) * 1.05,top + .032 + .006 * Math.sin(u * 9),tz + (v - .5) * .6],(u, v) => Math.abs(Math.sin(u * 7 + Math.sin(v * 6))) < .10 ? rgb('#5b7fa3') : Math.sin(u * 33 + v * 8) * Math.sin(v * 27) > .78 ? rgb('#8c6f45') : rgb('#e9dcb9'),SHEET);
    for (const [a,b,c] of [[-.3,.1,'#a93528'],[-.1,-.1,'#a93528'],[.22,.05,'#2c4c86'],[.34,-.14,'#2c4c86']]) m.box([tx + a,top + .06,tz + b],[.03,.022,.018],rgb(c),WOOD);
    m.tube([[tx + .55,top + .03,tz + .28],[tx + .55,top + .17,tz + .28]],.017,rgb('#efe7d0'),7);
    m.blob([tx + .55,top + .195,tz + .28],[.009,.022,.009],rgb('#ffb347'),GLOW,6);
    // Tents: the largest is the officer's own
    const own = 1 + .055 * Math.min(index,8);
    tent(m,[-6.4,9.3],1.75 * own,2.5 * own,1.9 * own,.34,mul(linen,1.05),index > 5 ? rgb('#2f4f80') : index > 2 ? rgb('#a9b4c4') : null);
    for (const [x,z] of [[-2.55,5.7],[-2.0,5.95],[6.3,5.2],[6.85,5.0],[6.55,5.7]]) barrel(m,[x,z],.78,.25);
    for (const [x,y,z,s] of [[2.6,.22,6.1,.24],[3.15,.20,6.3,.21],[2.85,.60,6.2,.18]]) m.box([x,y,z],[s * 1.25,s,s],rgb('#80583a'),WOOD,.2);
    m.tube([[-3.05,.0,5.2],[-3.05,4.9,5.2]],[.045,.03],rgb('#6a452a'),8,WOOD);
    m.blob([-3.05,4.95,5.2],.07,rgb('#e3b44d'),METAL,9);
    // Stacked muskets
    for (const [x,z] of [[1.6,5.3],[-7.4,4.2],[8.1,4.0]]) for (let i = 0; i < 4; i++) {const a = i * tau / 4 + .4; m.tube([[x + .3 * Math.sin(a),0,z + .3 * Math.cos(a)],[x - .06 * Math.sin(a),1.5,z - .06 * Math.cos(a)]],[.028,.012],(t) => t > .5 ? rgb('#aeb4bb') : rgb('#6b3f22'),5,WOOD);}
    flush();
    const guns = index < 2 ? 0 : index < 5 ? 1 : index < 8 ? 2 : 4;
    for (let i = 0; i < guns; i++) cannon(m,[[8.8,6.6],[-10.6,6.4],[11.6,7.2],[-13.2,7.2]][i],Math.PI + [.35,-.3,.25,-.2][i]);
    flush();
    const rows = Math.min(6,1 + Math.floor(index / 2)), across = Math.min(9,3 + Math.floor(index * .7));
    for (let r = 0; r < rows; r++) {
      for (let i = 0; i < across; i++) {
        const x = (i - (across - 1) / 2) * 3.9 + (r % 2) * 1.6 + (random() - .5) * .5, z = 11.4 + r * 3.5 + random() * .5;
        if (Math.abs(x + 6.4) < 4.2 && r === 0) continue;
        tent(m,[x,z],.98,1.6,1.15,(random() - .5) * .16,mul(linen,.86 + random() * .16));
      }
      flush();
    }
    // Woods on both sides
    for (let i = 0; i < 34; i++) {
      const s = i % 2 ? 1 : -1, z = 9 + random() * 62;
      tree(m,[s * (13 + z * .42 + random() * 17),z],3.6 + random() * 3.6,snow,random);
      if (i % 9 === 8) flush();
    }
    flush();
    // The ranks: blocks three deep, an officer's gap between them
    const scale = each(men), figures = Math.round(men / scale), fine = figures <= 130;
    const block = figures <= 30 ? 10 : figures <= 60 ? 15 : figures <= 130 ? 20 : 24, lines = 3, perBlock = block * lines, blocks = Math.ceil(figures / perBlock);
    const perRow = figures <= 60 ? 1 : figures <= 130 ? 2 : Math.min(5,Math.ceil(Math.sqrt(blocks * 1.6))), start = 13 + rows * 3.5;
    let left = figures;
    for (let b = 0; b < blocks; b++) {
      m = sculptor(fine ? 1 : .9);
      const row = Math.floor(b / perRow), inRow = Math.min(perRow,blocks - row * perRow), col = b % perRow;
      const cx = (col - (inRow - 1) / 2) * (block * .72 + 2.2), cz = start + row * 6.5, look = {coat:coats[(col + row) % coats.length], collar:(col + row) % 3 === 2 ? '#e2b13c' : '#9d3027', pompon:['#b53a2c','#e2b13c','#3f7a4e'][col % 3]};
      for (let i = 0; i < Math.min(left,perBlock); i++) {
        const x = cx + (i % block - (block - 1) / 2) * .72, z = cz + Math.floor(i / block) * 1.0 + (random() - .5) * .08;
        ArmyModel.trooper(m,[x + (random() - .5) * .05,land(x,z) - .02,z],Math.PI + (random() - .5) * .14,look,fine);
        if (m.out.length > 520000) {parts.push(m.data()); m = sculptor(fine ? 1 : .9);}
      }
      left -= perBlock;
      if (m.out.length) parts.push(m.data());
    }
    return {parts, scale, banners:Array.from({length:Math.min(5,blocks)},(_, b) => {
      const row = 0, inRow = Math.min(perRow,blocks), x = (b % perRow - (inRow - 1) / 2) * (block * .72 + 2.2) - block * .36 - .7, z = start + row * 6.5 + Math.floor(b / perRow) * 6.5;
      return [x,land(x,z) + 1.6,z];
    })};
  }

  /* People. Places by the fire in the order they join, everybody turned towards it. */
  const spots = [[-1.45,3.1],[.95,3.45],[2.25,2.3],[-2.55,1.9],[4.0,4.9],[5.75,3.7],[-4.5,4.6],[-3.6,3.2],[7.7,4.7],[-6.6,3.1],[-8.6,4.4],[10.0,4.2],[-10.8,3.4]];
  const guests = [[2.95,.95],[-.35,4.15],[-1.9,.55]];
  const moods = {
    calm:{lift:0,tilt:0,lid:.02}, warm:{lift:.25,tilt:-.08,lid:.06,mouth:'smile'}, angry:{lift:-.75,tilt:.36,lid:.14,mouth:'frown'}, sad:{lift:.1,tilt:-.36,lid:.24,mouth:'frown'},
    sly:{lift:.05,tilt:.06,lid:.22,mouth:'smile',one:.9}, proud:{lift:.2,tilt:.04,lid:.17,mouth:'smile',chin:-.09}, worry:{lift:.5,tilt:-.3,lid:-.08,mouth:'frown'}, stern:{lift:-.45,tilt:.2,lid:.12}, joy:{lift:.6,tilt:-.1,lid:.02,mouth:'smile'}
  };
  const turnY = a => [[Math.cos(a),0,-Math.sin(a)],[0,1,0],[Math.sin(a),0,Math.cos(a)]];
  const apply = (A, v) => add(add(mul(A[0],v[0]),mul(A[1],v[1])),mul(A[2],v[2]));
  const join = (A, B) => B.map(v => apply(A,v));
  const rotate = (x, y, z) => {
    const X = [[1,0,0],[0,Math.cos(x),Math.sin(x)],[0,-Math.sin(x),Math.cos(x)]], Z = [[Math.cos(z),Math.sin(z),0],[-Math.sin(z),Math.cos(z),0],[0,0,1]];
    return join(turnY(y),join(X,Z));
  };
  const towards = (d, up = [0,1,0]) => {
    const z = unit(d), x = unit(cross(Math.abs(dot(z,up)) > .97 ? [0,0,1] : up,z));
    return [x,cross(z,x),z];
  };

  function create(canvas) {
    const gl = canvas.getContext('webgl',{alpha:false, antialias:true, powerPreference:'low-power'});
    if (!gl) return null;
    function program(vs, fs) {
      const p = gl.createProgram();
      for (const [type,source] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]) {
        const s = gl.createShader(type);
        gl.shaderSource(s,source);
        gl.compileShader(s);
        gl.attachShader(p,s);
        gl.deleteShader(s);
      }
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p,gl.LINK_STATUS)) return null;
      const u = {}, a = {};
      for (let i = 0; i < gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS); i++) {const {name} = gl.getActiveUniform(p,i); u[name] = gl.getUniformLocation(p,name);}
      for (let i = 0; i < gl.getProgramParameter(p,gl.ACTIVE_ATTRIBUTES); i++) {const {name} = gl.getActiveAttrib(p,i); a[name] = gl.getAttribLocation(p,name);}
      return {p,u,a};
    }
    let solid, sky, sprite, quad, meshes, lost = false;
    function setup() {
      solid = program(vertex,fragment);
      sky = program(skyVertex,skyFragment);
      sprite = program(spriteVertex,spriteFragment);
      quad = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER,quad);
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
      meshes = new Map();
      return solid && sky && sprite;
    }
    if (!setup()) return null;
    const upload = ({v, i, n}) => {
      const mesh = {v:gl.createBuffer(), i:gl.createBuffer(), n};
      gl.bindBuffer(gl.ARRAY_BUFFER,mesh.v);
      gl.bufferData(gl.ARRAY_BUFFER,v,gl.STATIC_DRAW);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,mesh.i);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,i,gl.STATIC_DRAW);
      return mesh;
    };
    const drop = mesh => {gl.deleteBuffer(mesh.v);gl.deleteBuffer(mesh.i);};
    function mesh(key, build) {
      let m = meshes.get(key);
      if (!m) meshes.set(key,m = upload(build()));
      return m;
    }
    const still = matchMedia('(prefers-reduced-motion: reduce)');
    let world = null, scene = {parts:[],banners:[],scale:1}, people = [], light = hours.day, winter = 0, flagColor = '#2f4f80';
    let pan = 0, speed = 0, limits = [-3,3], focus = null, zoom = 0, talking = false, mood = 'calm', shown = {}, frame = 0, last = 0, clock = 0, cam = null;
    let ready = null, snap = false;

    function set(next) {
      const id = [next.index,next.men,next.season,next.flag].join();
      light = hours[next.hour] || hours.day;
      winter = next.season === 'winter' ? 1 : 0;
      if (id !== world) {
        for (const [key,m] of meshes) if (key.startsWith('camp') || key.startsWith('flag')) {drop(m);meshes.delete(key);}
        world = id;
        flagColor = next.flag;
        scene = camp({...next, coats:['#2b426f','#2b426f','#27406e','#33497a']});
        scene.parts.forEach((part, i) => meshes.set('camp' + i,upload(part)));
        mesh('camp-ground',() => groundMesh(rgb({winter:'#6d6f52',spring:'#5d7a3e',summer:'#75803f',autumn:'#7d6a3b'}[next.season] || '#66783f')));
      }
      const old = new Map(people.map(p => [p.id,p]));
      people = next.people.map((p, i) => {
        const [x,z] = p.guest ? guests[p.guest - 1] : spots[p.place], face = Math.atan2(FIRE[0] - x,FIRE[2] - z), front = Math.atan2(-x * .25,-1);
        // Half towards the fire, half towards the visitor.
        let yaw = face + ((front - face + Math.PI * 3) % tau - Math.PI) * .62;
        return {...p, x, z, y:land(x,z), yaw, seed:(p.id.charCodeAt(0) * 7 + i * 13) % 17, head:old.get(p.id)?.head || [0,0], hand:0};
      });
      const xs = people.map(p => p.x);
      limits = [Math.min(-1.2,Math.min(...xs) + 1.1),Math.max(1.2,Math.max(...xs) - 1.1)];
      pan = clamp(pan,...limits);
      if (focus && !people.some(p => p.id === focus)) focus = null;
      wake();
    }

    /* One person as a list of parts, each with a place and three axes. */
    function figure(p, now) {
      const near = p.id === focus && zoom > .15, fine = near ? 1 : .5, tag = near ? '!' : '', {look, pose = {}} = p, t = now + p.seed * 1.7, list = [];
      const breath = Math.sin(t * 1.55), key = p.kind || p.id;
      const root = join(turnY(p.yaw),rotate(.006 * Math.sin(t * .5),0,.011 * Math.sin(t * .43))), at = (v, A = root) => add([p.x,p.y,p.z],apply(A,mul(v,p.tall || 1)));
      const part = (name, build, o, a, k = 1) => list.push([key + ':' + name + tag,build,o,a.map(v => mul(v,k * (p.tall || 1)))]);
      part('body',() => ArmyModel.bodyMesh(look,fine),at([0,0,0]),root);
      const lift = .0035 * breath + .002, m = moods[near ? mood : p.mood || 'calm'];
      const speak = near && talking && !still.matches;
      p.hand += ((speak ? 1 : 0) - p.hand) * .06;
      const joints = {};
      for (const s of [1,-1]) {
        const side = s > 0 ? 'r' : 'l', rest = pose[side] || [s * .235,.86,.06], shoulder = [s * .178,1.372 + lift,0];
        let hand = add(rest,[.004 * Math.sin(t * .9 + s),.004 * breath,.004 * Math.sin(t * .7)]);
        if (s === (pose.free === 'l' ? -1 : 1) && pose.free !== '') hand = mix(hand,[s * (.20 + .05 * Math.sin(t * 1.9)),1.14 + .07 * Math.sin(t * 2.6) + .03 * Math.sin(t * 5.1),.29 + .05 * Math.sin(t * 2.2)],p.hand * .85);
        const d = sub(hand,shoulder), a1 = .285, a2 = .255, far = Math.min(Math.hypot(...d),a1 + a2 - .004), dir = unit(d), end = add(shoulder,mul(dir,far));
        const along = (a1 * a1 - a2 * a2 + far * far) / (2 * far), out = Math.sqrt(Math.max(0,a1 * a1 - along * along)), pole = pose[side + 'Pole'] || [s * .55,-.8,-.55], bend = unit(sub(pole,mul(dir,dot(pole,dir))));
        const elbow = add(add(shoulder,mul(dir,along)),mul(bend,out));
        for (const [name,a,b,fore] of [['up',shoulder,elbow,false],['fore',elbow,end,true]]) {
          const A = towards(sub(b,a),bend);
          list.push([key + ':' + name,() => ArmyModel.armMesh(look,fore,fine),at(a),join(root,[A[0],A[1],mul(sub(b,a),1)]).map(v => mul(v,p.tall || 1))]);
        }
        const turn = pose[side + 'Turn'] || 0, F = towards(sub(end,elbow),bend), palm = join(F,rotate(0,0,s * (Math.PI / 2) + turn)), H = s > 0 ? palm : [mul(palm[0],-1),palm[1],palm[2]];
        const grip = pose[side + 'Grip'] ? 1 : 0;
        part('hand' + grip,() => ArmyModel.handMesh(look,grip,fine),at(end),join(root,H));
        joints[side] = {o:add(end,mul(F[2],.065)), a:F};
      }
      for (const [name,where,turn = [0,0,0],k = 1] of p.props || []) {
        const j = joints[where];
        if (j) {
          // Tall things stay upright whatever the wrist does.
          const upright = turn === 'up';
          part(name,() => ArmyModel.props[name](look),at(j.o),join(root,upright ? rotate(.02,.2,0) : join(j.a,rotate(...turn))),k);
        } else part(name,() => ArmyModel.props[name](look),at(where),join(root,rotate(...turn)),k);
      }
      // Head: it follows the visitor, more so in a conversation.
      const face = faceOf(look), neck = [0,1.437 + lift,.004], eyes = cam ? sub(cam.eye,at([0,1.62,0])) : [0,0,-1];
      const wantYaw = ((Math.atan2(eyes[0],eyes[2]) - p.yaw + Math.PI * 5) % tau) - Math.PI, wantPitch = -Math.atan2(eyes[1],Math.hypot(eyes[0],eyes[2]));
      const idle = [.42 * Math.sin(t * .23 + p.seed) * Math.sin(t * .11),.05 * Math.sin(t * .31)], look2 = near ? [clamp(wantYaw,-1,1) * .82,clamp(wantPitch,-.4,.4) * .8] : Math.sin(t * .17 + p.seed * 2) > .35 ? [clamp(wantYaw,-.8,.8) * .8,0] : idle;
      const ease = still.matches || snap ? 1 : near ? .11 : .035;
      p.head = p.head.map((v, i) => v + (look2[i] - v) * ease);
      const nod = near ? (speak ? .028 * Math.sin(t * 3.3) + .02 * Math.sin(t * 5.7) : 0) + (m.chin || 0) : 0, tilt = near ? .035 * Math.sin(t * .8) + (m.lean || 0) : .03 * Math.sin(t * .4);
      const H = join(root,rotate(p.head[1] + nod + (pose.nod || 0),p.head[0],tilt)), k = p.headSize || 1.16, up = apply(rotate(p.head[1] + nod,p.head[0],tilt),[0,.165 * k,.014]), centre = add(neck,up);
      const onHead = v => at(add(centre,mul(apply(rotate(p.head[1] + nod + (pose.nod || 0),p.head[0],tilt),v),k)));
      part('head',() => ArmyModel.headMesh(look,near ? 1 : .55),at(centre),H,k);
      p.top = at(add(centre,[0,.34,0]));
      p.face = at(centre);
      if (near || !cam || Math.hypot(p.x - cam.eye[0],p.z - cam.eye[2]) < 12) {
        const socket = skinAt(unit([.4,.055,.914]),face), wide = look.eyeSize || 1, blink = still.matches ? 0 : Math.max(0,1 - Math.abs(((t * .27 + .13 * Math.sin(t * .6)) % 1) * 30 - 1.2));
        const gaze = near ? [clamp(wantYaw - p.head[0],-.42,.42) + .04 * Math.sin(t * 7.1) * Math.sin(t * .9),clamp(wantPitch - p.head[1],-.2,.2)] : [.2 * Math.sin(t * .4),0];
        for (const s of [-1,1]) {
          const eye = [s * .0322,socket[1],socket[2] - .0072], flip = A => s < 0 ? A.map(([x, y, z]) => [-x,y,z]) : A;
          part('eye',() => ArmyModel.partMesh.eye(look),onHead(eye),join(H,rotate(gaze[1],gaze[0],0)),k * wide);
          part('lid',() => ArmyModel.partMesh.lid(look),onHead(eye),join(H,rotate(clamp(m.lid + blink * 1.05,-.1,1.05),0,-s * m.tilt * .3)),k * wide);
          part('under',() => ArmyModel.partMesh.under(look),onHead(eye),join(H,rotate(m.mouth === 'smile' ? -.16 : 0,0,0)),k * wide);
          const lifted = (m.lift + (m.one && s > 0 ? m.one : 0) + (speak ? .2 * Math.sin(t * 2.1) : 0)) * .0075;
          part('brow',() => ArmyModel.partMesh.brow(look),onHead([s * .034,socket[1] + .0215 + lifted + (look.browLift || 0),socket[2] + .0088]),join(H,flip(rotate(0,.05,m.tilt * 1 + (look.browTilt || 0)))),k);
        }
        const lips = skinAt(unit([0,-.484,.875]),face), open = speak ? clamp(.32 + .42 * Math.sin(t * 13) * Math.sin(t * 7.3) + .22 * Math.sin(t * 19),0,1) : 0;
        if (open > .1) {
          const A = [H[0],mul(H[1],open),H[2]];
          part('mouth',() => ArmyModel.partMesh.mouth(look),onHead([0,lips[1] - .001,lips[2] - .003]),A,k);
        }
        if (m.mouth) part(m.mouth,() => ArmyModel.partMesh[m.mouth](look),onHead([0,0,0]),H,k);
      }
      return list;
    }

    // From where nobody stands right behind the shoulders of the one who talks.
    function sideOf(p) {
      const blocked = side => people.reduce((sum, q) => {
        const a = p.yaw + side, back = [-Math.sin(a),-Math.cos(a)], dx = q.x - p.x, dz = q.z - p.z, deep = dx * back[0] + dz * back[1] + 1.42;
        if (q === p || deep < .6) return sum;
        const off = Math.abs(dx * back[1] - dz * back[0]) / deep;
        return sum + Math.max(0,.26 + .4 / deep - off) * 3 / deep;
      },0) + Math.abs(side - .3) * .12;
      // A musket in the hand would cross the face from the other side.
      const sides = (p.props || []).some(([name]) => name === 'musket') ? [.3,.4,.5] : [.3,.4,.5,.2,.1,-.2,-.3,-.4,-.5];
      return sides.reduce((best, side) => blocked(side) < blocked(best) - 1e-6 ? side : best);
    }
    function lookFrom(now) {
      const w = canvas.width, h = canvas.height, wide = w / h;
      const base = {eye:[pan * .92,1.78 + .04 * Math.sin(now * .21),-4.5], aim:[pan,1.30,3.2], f:wide < 1.1 ? 2.35 : 2.55, shift:wide < 1.1 ? -.2 : -.12};
      const p = focus && people.find(q => q.id === focus);
      if (!p && !zoom) return finish(base,w,h);
      if (p) {
        // The visitor stands a step away and a little to the side.
        const a = p.yaw + (p.side ??= sideOf(p)), tall = (p.tall || 1) * 1.625, away = 1.42;
        shown = {eye:[p.x + Math.sin(a) * away,p.y + tall + .02 + .006 * Math.sin(now * .5),p.z + Math.cos(a) * away], aim:[p.x,p.y + tall - .03,p.z], f:wide < .8 ? 3.75 : 3.4, shift:wide < .8 ? .36 : .2};
      }
      const t = zoom * zoom * (3 - 2 * zoom), target = shown.eye ? shown : base;
      return finish({eye:mix(base.eye,target.eye,t), aim:mix(base.aim,target.aim,t), f:base.f + (target.f - base.f) * t, shift:base.shift + (target.shift - base.shift) * t},w,h);
    }
    function finish(c, w, h) {
      const z = unit(sub(c.aim,c.eye)), x = unit(cross([0,1,0],z)), y = cross(z,x), wide = w / h;
      // In a tall picture the width decides, in a wide one the height.
      const fy = c.f * Math.min(1.35,Math.max(wide,.72)), fx = fy / wide;
      return {...c, axes:[x,y,z], lens:[fx,fy,c.shift]};
    }
    function project(v) {
      if (!cam) return null;
      const d = sub(v,cam.eye), z = dot(d,cam.axes[2]);
      if (z < .3) return null;
      return [(1 + dot(d,cam.axes[0]) * cam.lens[0] / z) / 2,(1 - dot(d,cam.axes[1]) * cam.lens[1] / z - cam.lens[2]) / 2,z];
    }

    function bind(m) {
      gl.bindBuffer(gl.ARRAY_BUFFER,m.v);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.i);
      for (const [name,n,offset] of [['position',3,0],['normal',3,12],['color',3,24],['kind',1,36]]) gl.vertexAttribPointer(solid.a[name],n,gl.FLOAT,false,40,offset);
    }
    const unitAxes = [1,0,0,0,1,0,0,0,1];
    function paint(m, o, a) {
      bind(m);
      gl.uniform3fv(solid.u.origin,o);
      gl.uniformMatrix3fv(solid.u.axes,false,a);
      gl.drawElements(gl.TRIANGLES,m.n,gl.UNSIGNED_SHORT,0);
    }
    function draw(now) {
      cam = lookFrom(now);
      const flicker = light.glow * (still.matches ? 1 : .88 + .09 * Math.sin(now * 11) + .06 * Math.sin(now * 17.3) + .05 * Math.sin(now * 29)), camera = cam.axes.flat();
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.disable(gl.BLEND);
      gl.disable(gl.DEPTH_TEST);
      gl.depthMask(true);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      for (const a of [solid,sky,sprite].flatMap(p => Object.values(p.a))) gl.disableVertexAttribArray(a);
      gl.useProgram(sky.p);
      gl.bindBuffer(gl.ARRAY_BUFFER,quad);
      gl.enableVertexAttribArray(sky.a.position);
      gl.vertexAttribPointer(sky.a.position,2,gl.FLOAT,false,0,0);
      gl.uniformMatrix3fv(sky.u.camera,false,camera);
      gl.uniform3fv(sky.u.lens,cam.lens);
      for (const k of ['sun','top','low','haze','sunlight']) gl.uniform3fv(sky.u[k],light[k]);
      gl.uniform1f(sky.u.time,now);
      gl.uniform1f(sky.u.stars,light.stars);
      gl.uniform1f(sky.u.cloud,light.cloud);
      gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
      gl.disableVertexAttribArray(sky.a.position);

      gl.enable(gl.DEPTH_TEST);
      gl.useProgram(solid.p);
      for (const a of Object.values(solid.a)) gl.enableVertexAttribArray(a);
      gl.uniform3fv(solid.u.eye,cam.eye);
      gl.uniformMatrix3fv(solid.u.camera,false,camera);
      gl.uniform3fv(solid.u.lens,cam.lens);
      gl.uniform2f(solid.u.depth,1.0012,.2402);
      for (const k of ['sun','sunlight','zenith','ground','haze']) gl.uniform3fv(solid.u[k],light[k]);
      gl.uniform3fv(solid.u.fire,[FIRE[0],.55,FIRE[2]]);
      // Seen from close by, the fire and the lamp together would burn a white waistcoat out.
      gl.uniform1f(solid.u.glow,flicker * (1 - .5 * zoom));
      gl.uniform1f(solid.u.time,still.matches ? 1 : now);
      gl.uniform1f(solid.u.snow,winter);
      // A soft lamp from the side of the visitor, so a face can be read at night.
      gl.uniform4f(solid.u.mood,1,.78,.55,zoom * (light === hours.night ? .4 : light === hours.day ? .12 : .3));
      for (const [key,m] of meshes) if (key.startsWith('camp')) paint(m,[0,0,0],unitAxes);
      const banner = mesh('flag-unit',() => ArmyModel.props.standard({flag:flagColor}));
      paint(banner,[-3.05,2.2,5.2],[1.75,0,0,0,1.75,0,0,0,1.75]);
      for (const o of scene.banners) paint(banner,o,unitAxes);
      const drawn = people.filter(p => {
        const q = project([p.x,1,p.z]);
        return q && q[0] > -.25 && q[0] < 1.25;
      });
      const parts = drawn.flatMap(p => figure(p,now));
      shadows(drawn,camera);
      gl.useProgram(solid.p);
      gl.disableVertexAttribArray(sprite.a.position);
      for (const a of Object.values(solid.a)) gl.enableVertexAttribArray(a);
      for (const [key,build,o,a] of parts) paint(mesh('p-' + key,build),o,a.flat());
      air(now,camera,flicker);
      gl.depthMask(true);
      if (ready) {ready();ready = null;}
    }
    function sprites(camera) {
      for (const a of Object.values(solid.a)) gl.disableVertexAttribArray(a);
      gl.useProgram(sprite.p);
      gl.enableVertexAttribArray(sprite.a.position);
      gl.bindBuffer(gl.ARRAY_BUFFER,quad);
      gl.vertexAttribPointer(sprite.a.position,2,gl.FLOAT,false,0,0);
      gl.uniform3fv(sprite.u.eye,cam.eye);
      gl.uniformMatrix3fv(sprite.u.camera,false,camera);
      gl.uniform3fv(sprite.u.lens,cam.lens);
      gl.uniform2f(sprite.u.depth,1.0012,.2402);
      gl.enable(gl.BLEND);
      gl.depthMask(false);
    }
    const stamp = (sort, at, right, up, power, time = 0) => {
      gl.uniform1f(sprite.u.sort,sort);
      gl.uniform1f(sprite.u.time,time);
      gl.uniform1f(sprite.u.power,power);
      gl.uniform3fv(sprite.u.at,at);
      gl.uniform3fv(sprite.u.right,right);
      gl.uniform3fv(sprite.u.up,up);
      gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    };
    function shadows(list, camera) {
      sprites(camera);
      gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
      const s = light.sun, long = clamp(.75 / Math.max(s[1],.2),.6,2.2), dir = unit([-s[0],0,-s[2]]), side = [dir[2],0,-dir[0]];
      for (const p of list) {
        const y = p.y + .035;
        stamp(0,[p.x,y,p.z],[.42,0,0],[0,0,.36],.55);
        if (light.glow < 4) stamp(0,[p.x + dir[0] * long * .72,y + .004,p.z + dir[2] * long * .72],mul(side,.34),mul(dir,long),.42);
        else {
          const f = unit([p.x - FIRE[0],0,p.z - FIRE[2]]);
          stamp(0,[p.x + f[0],y + .004,p.z + f[2]],[f[2] * .36,0,-f[0] * .36],mul(f,1.4),.5);
        }
      }
      gl.disable(gl.BLEND);
      gl.depthMask(true);
    }
    function air(now, camera, flicker) {
      sprites(camera);
      const t = still.matches ? 1.3 : now, [x,,z] = FIRE, R = cam.axes[0], [r] = [unit([R[0],0,R[2]])];
      gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
      for (let i = 0; i < 4; i++) {const k = (t * .13 + i / 4) % 1; stamp(2,[x + .5 * k * Math.sin(i * 3 + t * .2) + k * .5,1.1 + k * 3.1,z],mul(r,.35 + k * .9),[0,.45 + k * .9,0],(1 - k) * smooth(0,.15,k) * (light === hours.night ? .28 : .9),t + i * 9);}
      gl.blendFunc(gl.ONE,gl.ONE);
      stamp(1,[x,.62,z],mul(r,.46),[0,.60,0],1,t);
      stamp(1,[x + .1,.5,z + .05],mul(r,.32),[0,.44,0],.8,t + 7);
      stamp(3,[x,.5,z],mul(r,1.9),mul(cam.axes[1],1.6),.10 * flicker);
      for (let i = 0; i < 7; i++) {const k = (t * (.32 + i * .03) + i * .37) % 1; stamp(3,[x + .3 * Math.sin(i * 5 + t * 1.3) * k,.5 + k * 1.9,z + .2 * Math.cos(i * 7 + t)],mul(r,.022),mul(cam.axes[1],.022),(1 - k) * 2.4);}
      if (winter) {
        gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
        const seed = rnd(5), e = cam.eye, reach = zoom > .5 ? 2.2 : 9;
        for (let i = 0; i < 46; i++) {
          const a = seed(), b = seed(), c = seed(), y = 1 - (a + t * (.045 + .03 * b)) % 1, w = .008 + .008 * c;
          stamp(4,[e[0] + (b - .5) * reach * 1.6 + .25 * Math.sin(t * .7 + i) + cam.axes[2][0] * reach * (.4 + c),e[1] + (y - .45) * reach * .9,e[2] + cam.axes[2][2] * reach * (.4 + c) + (a - .5) * reach * .5],mul(R,w),mul(cam.axes[1],w),.62);
        }
      }
      gl.disable(gl.BLEND);
    }

    /* Clock: thirty pictures a second are plenty, and none while nobody looks. */
    let running = false, onFrame = () => {};
    function tick(ms) {
      frame = 0;
      if (!running || lost) return;
      const dt = Math.min(.1,(ms - last) / 1000);
      if (dt >= .030) {
        last = ms;
        clock += dt;
        const goal = focus ? 1 : 0;
        zoom = still.matches ? goal : zoom + clamp(goal - zoom,-dt * 1.7,dt * 1.7);
        if (!focus && !zoom) shown = {};
        if (Math.abs(speed) > .001) {pan = clamp(pan + speed * dt * 30,...limits);speed *= .9;}
        draw(clock);
        onFrame();
      }
      frame = requestAnimationFrame(tick);
    }
    function wake() {if (running && !frame && !lost) frame = requestAnimationFrame(tick);}
    canvas.addEventListener('webglcontextlost',event => {event.preventDefault();lost = true;});
    canvas.addEventListener('webglcontextrestored',() => {
      lost = false;
      const parts = scene;
      setup();
      parts.parts.forEach((part, i) => meshes.set('camp' + i,upload(part)));
      world = null;
      wake();
    });
    return {
      set, project,
      start(callback) {onFrame = callback || onFrame;running = true;wake();},
      stop() {running = false;cancelAnimationFrame(frame);frame = 0;},
      resize() {
        const box = canvas.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1,2,Math.sqrt(1.7e6 / Math.max(1,box.width * box.height)));
        const w = Math.max(2,Math.round(box.width * k)), h = Math.max(2,Math.round(box.height * k));
        if (canvas.width !== w || canvas.height !== h) {canvas.width = w;canvas.height = h;if (running && !lost) draw(clock);}
      },
      drag(dx) {pan = clamp(pan - dx * 7,...limits);speed = 0;},
      fling(v) {speed = clamp(-v * 7,-.5,.5);},
      goTo(id) {const p = people.find(q => q.id === id);if (p) pan = clamp(p.x,...limits);},
      edges:() => [pan > limits[0] + .15,pan < limits[1] - .15],
      talk(id) {focus = id;talking = false;mood = 'calm';wake();},
      say(next, voice) {mood = moods[next] ? next : 'calm';talking = voice;},
      hush() {talking = false;},
      people:() => people.map(p => ({id:p.id, top:p.top && project(p.top), foot:project([p.x,p.y,p.z])})),
      // A picture of one face for the lists. The camp is drawn again before anybody sees the page.
      portrait(id, size = 120) {
        const p = people.find(q => q.id === id);
        if (!p || lost || canvas.width < 60) return '';
        const kept = [focus,zoom,shown,mood];
        [focus,zoom,mood,snap] = [id,1,p.mood || 'calm',true];
        draw(clock);
        draw(clock);
        const face = project(p.face), top = project(add(p.face,[0,.17,0])), out = document.createElement('canvas');
        const side = (face[1] - top[1]) * canvas.height * 3.1;
        out.width = out.height = size;
        out.getContext('2d').drawImage(canvas,face[0] * canvas.width - side / 2,Math.max(0,face[1] * canvas.height - side * .53),side,side,0,0,size,size);
        [focus,zoom,shown,mood,snap] = [...kept,false];
        draw(clock);
        return out.toDataURL('image/jpeg',.86);
      },
      each:() => scene.scale,
      ready:fn => {ready = fn;},
      settle() {zoom = focus ? 1 : 0;}
    };
  }
  return {create, each, moods:Object.keys(moods)};
})();
if (typeof module !== 'undefined') module.exports = ArmyView;
