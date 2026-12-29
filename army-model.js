'use strict';

// The people and things of the camp as painted miniatures. Everything is built from a few formulas,
// so no picture has to be loaded. Units are metres. A person looks along +z, y points up.
// Ten numbers per corner: position, normal, colour and the kind of surface.
const ArmyModel = (() => {
  const add = (a, b) => [a[0] + b[0],a[1] + b[1],a[2] + b[2]];
  const sub = (a, b) => [a[0] - b[0],a[1] - b[1],a[2] - b[2]];
  const mul = (a, k) => [a[0] * k,a[1] * k,a[2] * k];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1],a[2] * b[0] - a[0] * b[2],a[0] * b[1] - a[1] * b[0]];
  const size = a => Math.hypot(a[0],a[1],a[2]);
  const unit = a => mul(a,1 / (size(a) || 1));
  const mix = (a, b, t) => add(mul(a,1 - t),mul(b,t));
  const clamp = (v, a = 0, b = 1) => Math.max(a,Math.min(b,v));
  const smooth = (a, b, v) => {const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t);};
  const bell = (v, at, wide) => Math.exp(-(((v - at) / wide) ** 2));
  const tau = Math.PI * 2;
  const rgb = hex => [1,3,5].map(i => parseInt(hex.slice(i,i + 2),16) / 255);
  // Surfaces the shader knows. From SHEET on a surface has two sides.
  const CLOTH = 0, METAL = 1, SKIN = 2, WOOD = 3, GLOW = 4, FUR = 5, EYE = 6, GROUND = 7, SHEET = 10, FLAG = 11;

  // fine 1 is for faces close by, lower numbers save corners for people further away.
  function sculptor(fine = 1) {
    const out = [], idx = [], less = (n, min) => Math.max(min,Math.round(n * fine));
    const corner = (p, n, c, m) => out.push(p[0],p[1],p[2],n[0],n[1],n[2],c[0],c[1],c[2],m) / 10 - 1;
    const quad = (a, b, c, d) => idx.push(a,b,c,c,d,a);
    // Any curved sheet: pos(u,v) gives the place, color(u,v,p) the paint. centre tells which side is outside.
    function surface(nu, nv, pos, color, mat = CLOTH, centre = null) {
      nu = nu > 8 ? less(nu,8) : nu;
      nv = nv > 6 ? less(nv,6) : nv;
      const first = out.length / 10, e = 1e-3, paint = typeof color === 'function' ? color : () => color;
      for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
        const u = i / nu, v = j / nv, p = pos(u,v);
        const du = sub(pos(Math.min(1,u + e),v),pos(Math.max(0,u - e),v)), dv = sub(pos(u,Math.min(1,v + e)),pos(u,Math.max(0,v - e)));
        let n = cross(du,dv);
        const from = centre && sub(p,typeof centre === 'function' ? centre(u,v) : centre);
        if (size(n) < 1e-10) n = from || [0,1,0];
        else if (from && dot(n,from) < 0) n = mul(n,-1);
        corner(p,unit(n),paint(u,v,p),mat);
      }
      const w = nu + 1;
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
        const a = first + j * w + i;
        quad(a,a + 1,a + w + 1,a + w);
      }
    }
    // Stacked ellipses [y, rx, rz, colour of the band below, shift in z].
    function lathe(rows, n = 20, mat = CLOTH, paint) {
      n = n > 9 ? less(n,8) : n;
      const at = (j, a) => {
        const [y,rx,rz,,dz = 0] = rows[j];
        return [rx * Math.sin(a),y,dz + rz * Math.cos(a)];
      };
      const slope = j => {
        const a = rows[Math.max(0,j - 1)], b = rows[Math.min(rows.length - 1,j + 1)];
        return [(b[0] - a[0]),(b[1] + b[2] - a[1] - a[2]) / 2];
      };
      for (let j = 1; j < rows.length; j++) {
        // Every band keeps its own corners, so its colour ends in a clean line.
        const first = out.length / 10, c = rows[j][3];
        for (const k of [j - 1,j]) for (let i = 0; i <= n; i++) {
          const a = i * tau / n, p = at(k,a), [dy,dr] = slope(k);
          corner(p,unit([Math.sin(a) * Math.abs(dy),-dr * Math.sign(dy || 1),Math.cos(a) * Math.abs(dy)]),paint ? paint(p,a > Math.PI ? a - tau : a,c) : c,mat);
        }
        for (let i = 0; i < n; i++) quad(first + i,first + i + 1,first + n + 2 + i,first + n + 1 + i);
      }
    }
    function tube(points, radii, color, n = 10, mat = CLOTH) {
      n = less(n,n > 5 ? 5 : 3);
      const rings = points.map((p, i) => {
        const dir = unit(sub(points[Math.min(points.length - 1,i + 1)],points[Math.max(0,i - 1)]));
        const x = unit(cross(Math.abs(dir[1]) > .95 ? [0,0,1] : [0,1,0],dir)), y = cross(dir,x), r = Array.isArray(radii) ? radii[i] : radii;
        return Array.from({length:n + 1},(_, k) => {
          const o = add(mul(x,Math.cos(k * tau / n)),mul(y,Math.sin(k * tau / n)));
          return [add(p,mul(o,r)),o];
        });
      });
      const paint = typeof color === 'function' ? color : () => color, first = out.length / 10, last = rings.length - 1;
      rings.forEach((ring, i) => ring.forEach(([p,o]) => corner(p,o,paint(i / last,p),mat)));
      for (let i = 0; i < last; i++) for (let k = 0; k < n; k++) {
        const a = first + i * (n + 1) + k;
        quad(a,a + 1,a + n + 2,a + n + 1);
      }
      for (const [i,s] of [[0,-1],[last,1]]) {
        const d = mul(unit(sub(points[Math.min(last,i + 1)],points[Math.max(0,i - 1)])),s), mid = corner(points[i],d,paint(i ? 1 : 0,points[i]),mat);
        rings[i].forEach(([p]) => corner(p,d,paint(i ? 1 : 0,p),mat));
        for (let k = 0; k < n; k++) idx.push(mid,mid + 1 + k,mid + 2 + k);
      }
    }
    function blob(at, r, color, mat = CLOTH, n = 12, shape) {
      n = less(n,5);
      const R = Array.isArray(r) ? r : [r,r,r];
      surface(n,Math.max(4,n >> 1),(u, v) => {
        const a = u * tau, b = (v - .5) * Math.PI, d = [Math.sin(a) * Math.cos(b),Math.sin(b),Math.cos(a) * Math.cos(b)], k = shape ? shape(d) : 1;
        return [at[0] + d[0] * R[0] * k,at[1] + d[1] * R[1] * k,at[2] + d[2] * R[2] * k];
      },color,mat,at);
    }
    function box([x,y,z], [w,h,d], color, mat = WOOD, turn = 0) {
      const c = Math.cos(turn), s = Math.sin(turn), at = (a, b, e) => [x + a * w * c + e * d * s,y + b * h,z - a * w * s + e * d * c];
      for (const [ax,bx,n] of [[0,1,2],[1,2,0],[2,0,1]]) for (const side of [-1,1]) {
        const v = (p, q) => {const o = [0,0,0];o[ax] = p;o[bx] = q;o[n] = side;return at(...o);}, normal = [0,0,0];
        normal[n] = side;
        const N = [normal[0] * c + normal[2] * s,normal[1],-normal[0] * s + normal[2] * c];
        quad(...[[-1,-1],[1,-1],[1,1],[-1,1]].map(([p, q]) => corner(v(p,q),N,color,mat)));
      }
    }
    return {surface,lathe,tube,blob,box,out,data:() => ({v:new Float32Array(out), i:new Uint16Array(idx), n:idx.length})};
  }

  /* Faces. One formula makes every head, the numbers in `look` tell people apart. */
  const HEAD = [.079,.119,.098];
  const faceOf = look => ({nose:1,noseWide:1,jaw:0,chin:0,cheek:0,brow:0,fat:0,age:0,stubble:0,lips:1,...look.face});
  // The unit direction becomes a place on the skin.
  function skinAt([x,y,z], f) {
    const X = Math.abs(x), front = smooth(-.05,.55,z), low = smooth(-.05,-.95,y);
    const px = x * HEAD[0] * (1 + .10 * f.fat * bell(y,-.3,.4)) * (1 - (.30 - .17 * f.jaw) * low) * (1 - .05 * bell(y,.02,.18) * front);
    let pz = Math.sign(z) * Math.abs(z) ** .86 * HEAD[2] * (z < 0 ? 1 - .42 * low : 1);
    const py = y * HEAD[1] * (y < 0 ? 1 + .05 * f.chin : 1);
    const s = (.17 - y) / .43, wide = (.066 + .075 * clamp(s)) * f.noseWide;
    const ridge = s < 0 ? 0 : s < 1 ? .3 * Math.sqrt(s) + .7 * s ** 1.7 : 1 - smooth(1,1.2,s);
    const bumps = .0300 * f.nose * ridge * Math.exp(-((x / wide) ** 2)) + .0075 * f.noseWide * bell(X,.135 * f.noseWide,.055) * bell(y,-.235,.05)
      - .0155 * bell(X,.4,.19) * bell(y,.055,.115) + (.0065 + .005 * f.brow) * bell(y,.225,.07) * bell(X,.32,.3)
      + (.005 + .006 * f.cheek) * bell(X,.58,.17) * bell(y,-.13,.13) - .005 * f.age * bell(X,.5,.12) * bell(y,-.36,.16)
      + .0075 * bell(X,0,.27) * bell(y,-.47,.17) + .0032 * bell(X,0,.2) * (bell(y,-.435,.032) + 1.25 * f.lips * bell(y,-.535,.038))
      - .0052 * bell(X,0,.25) * bell(y,-.482,.02) - .0045 * bell(X,0,.19) * bell(y,-.635,.05) + (.0105 + .006 * f.chin) * bell(X,0,.2) * bell(y,-.80,.13)
      - .0014 * bell(X,0,.035) * bell(y,-.36,.05);
    pz += bumps * front;
    return [px,py,pz];
  }
  const dirOf = (a, b) => [Math.sin(a) * Math.cos(b),Math.sin(b),Math.cos(a) * Math.cos(b)];
  // Most corners go where the face is.
  const faceGrid = (u, v) => {
    const t = u * 2 - 1, s = v * 2 - 1;
    return dirOf(Math.PI * Math.sign(t) * (.42 * Math.abs(t) + .58 * Math.abs(t) ** 2.4),Math.PI / 2 * (.72 * s + .28 * s ** 3) - .16 * (1 - s * s));
  };
  function headMesh(look, fine) {
    const m = sculptor(fine), f = faceOf(look), skin = rgb(look.skin || '#d9a27c'), red = mix(skin,[.84,.36,.28],.5), dark = mul(skin,.45), blue = mix(skin,rgb(look.hair || '#3a2a1e'),.62);
    const lip = look.paint ? rgb(look.paint) : mix(skin,[.62,.24,.21],.62);
    const paint = (u, v) => {
      const d = faceGrid(u,v), X = Math.abs(d[0]), y = d[1];
      if (d[2] < 0) return mul(skin,.92);
      let c = mix(skin,red,.30 * bell(X,.50,.24) * bell(y,-.20,.2) + (.34 + .2 * f.age) * bell(X,0,.14) * bell(y,-.22,.09));
      c = mix(c,dark,.42 * bell(X,.4,.17) * bell(y,.06,.1) + .13 * bell(X,.42,.13) * bell(y,-.055,.03) * (1 + 2 * f.age));
      // Shade beside the bridge and under the tip gives the nose its form.
      c = mix(c,dark,.26 * bell(X,.2 + .04 * clamp(-y * 4),.055) * smooth(.2,.05,y) * smooth(-.34,-.2,y) + .5 * bell(X,0,.15) * bell(y,-.318,.03));
      c = mix(c,blue,f.stubble * smooth(-.26,-.42,y - .22 * X) * (1 - bell(X,0,.2) * bell(y,-.49,.075)));
      // Painted creases: forehead, corners of the eyes, from nose to mouth.
      c = mix(c,dark,f.age * .55 * (bell(y,.40 + .02 * Math.cos(X * 6),.013) + bell(y,.49 + .02 * Math.cos(X * 5),.013)) * smooth(.62,.2,X));
      c = mix(c,dark,f.age * .6 * bell(X,.19 + (-.24 - y) * .55,.022) * smooth(-.56,-.44,y) * smooth(-.2,-.28,y));
      c = mix(c,dark,.75 * bell(X,.075,.035) * bell(y,-.285,.016));
      // Only a breath of colour here, the lips are a skin of their own below.
      c = mix(c,lip,.3 * f.lips * bell(X,0,.16) * bell(y,-.495,.05));
      return mix(c,dark,.35 * smooth(-.82,-1,y));
    };
    m.surface(72,64,(u, v) => skinAt(faceGrid(u,v),f),paint,SKIN,[0,0,-.01]);
    // Lips: a fine patch with a bow on top, so their edge stays round from close by.
    const half = .255, middle = -.487;
    m.surface(26,14,(u, v) => {
      const x = (u * 2 - 1) * half, X = Math.abs(x) / half, round = Math.sqrt(Math.max(0,1 - X ** 2.2)), w = v * 2 - 1;
      const top = (.046 + .012 * bell(X,.3,.16) - .006 * bell(X,0,.1)) * round, low = (.068 + .022 * f.lips) * round;
      const y = middle + .010 * X * X + (w > 0 ? w * top : w * low), rim = Math.max(Math.abs(w),X);
      return add(skinAt(unit([x,y,Math.sqrt(1 - x * x - y * y)]),f),[0,0,.0014 * f.lips * smooth(1,.7,rim) - .0013 * smooth(.86,1,rim)]);
    },(u, v) => {
      const X = Math.abs(u * 2 - 1), w = v * 2 - 1, c = mix(w > 0 ? mul(lip,.86) : mix(lip,mul(lip,1.2),bell(w,-.45,.3) * bell(X,0,.5)),skin,.55 * smooth(.62,1,Math.max(Math.abs(w),X)));
      return mix(c,[.16,.05,.045],.85 * bell(w,0,.075) * smooth(1,.8,X));
    },SKIN,[0,0,-.01]);
    for (const s of [-1,1]) m.blob([s * .076,-.004,-.006],[.011,.027,.017],(u, v) => mix(skin,red,v < .4 ? .35 : .12),SKIN,10);
    m.tube([[0,-.06,-.028],[0,-.12,-.022],[0,-.18,-.02]],[.05,.048,.054],mul(skin,.82),16,SKIN);
    hair(m,look,f);
    // Stiff hats sit a little higher, so the eyebrows stay in sight.
    const first = m.out.length, up = {shako:.013,bearskin:.013,busby:.012,bicorne:.008}[look.hat] || 0;
    hat(m,look);
    for (let i = first; i < m.out.length; i += 10) m.out[i + 1] += up;
    if (look.glasses) for (const s of [-1,1]) {
      const at = [s * .0325,.002,.094], ring = Array.from({length:17},(_, i) => add(at,[.0165 * Math.cos(i * tau / 16),.0145 * Math.sin(i * tau / 16),-.004 * Math.abs(Math.cos(i * tau / 16))]));
      m.tube(ring,.0014,rgb('#d9b25a'),5,METAL);
      m.tube([add(at,[s * .0165,0,-.003]),[s * .074,.006,.02],[s * .078,.004,-.006]],.0012,rgb('#d9b25a'),5,METAL);
      if (s > 0) m.tube([[-.016,.004,.094],[0,.009,.100],[.016,.004,.094]],.0014,rgb('#d9b25a'),5,METAL);
    }
    return m.data();
  }
  // Hair is a second skin that lies over the head inside its line and below the face outside of it.
  function hair(m, look, f) {
    const tone = rgb(look.hair || '#3a2a1e'), strand = (u, v, k = 26) => mul(tone,.82 + .3 * Math.abs(Math.sin(u * k * 6 + Math.sin(v * 9) * 1.4)));
    const shell = (inside, thick, mat = FUR) => m.surface(56,44,(u, v) => {
      const d = faceGrid(u,v), p = skinAt(d,f), k = inside(d), o = unit([d[0],d[1] * .9,d[2]]);
      return add(p,mul(o,k > 0 ? thick * Math.min(1,k * 3) * (1 + .14 * Math.sin(u * 160 + v * 14)) : -.004));
    },(u, v) => strand(u,v),mat,[0,0,-.01]);
    if (look.cut !== 'bald') shell(d => {
      const side = Math.abs(Math.atan2(d[0],d[2]));
      const line = side < 1.05 ? .56 - .05 * Math.cos(side * 5) + (look.cut === 'thin' ? .2 : 0) : side < 1.42 ? .56 - (side - 1.05) * 2.4 : side < 1.62 && look.burns ? -.34 : side < 1.8 ? .12 : -.52;
      return smooth(line - .05,line + .1,d[1]);
    },look.cut === 'curly' ? .02 : .0105);
    if (look.beard === 'full') shell(d => {
      const X = Math.abs(d[0]), mouth = bell(X,0,.24) * bell(d[1],-.49,.055);
      return d[2] < -.1 ? 0 : smooth(-.02,-.13,d[1] + .66 - .68 * X) * (mouth > .42 ? 0 : 1);
    },.015);
    const lip = d => add(skinAt(unit(d),f),[0,0,.004]);
    if (['moustache','big','full'].includes(look.beard)) for (const s of [-1,1]) {
      const big = look.beard === 'big', way = [[s * .02,-.375,.92],[s * .13,-.375,.9],[s * .26,-.41,.86],[s * (big ? .42 : .33),big ? -.43 : -.47,.8]].map(lip);
      if (big) way.push(add(way[3],[s * .013,.011,-.002]),add(way[3],[s * .019,.026,-.004]));
      m.tube(way,big ? [.0062,.0085,.0075,.0055,.0035,.001] : [.0045,.0062,.005,.0014],(t, p) => strand(p[0] * 9,p[1] * 9,12),8,FUR);
    }
    if (look.cut === 'queue') {
      m.tube([[0,-.03,-.095],[0,-.09,-.118],[0,-.17,-.12],[0,-.24,-.112]],[.018,.016,.013,.004],tone,8,FUR);
      m.blob([0,-.065,-.112],[.026,.012,.014],rgb('#1c1a1e'),CLOTH,8);
    }
    if (look.cut === 'bun') {
      m.blob([0,.03,-.125],[.04,.037,.033],(u, v) => strand(u,v,9),FUR,12);
      for (const s of [-1,1]) m.tube([[s * .064,.045,.048],[s * .078,.0,.042],[s * .076,-.05,.036],[s * .07,-.072,.04]],[.009,.0085,.006,.002],tone,7,FUR);
    }
  }
  function hat(m, look) {
    const kind = look.hat, main = rgb(look.hatColor || '#1d1e24'), trim = rgb(look.trim || '#d8a93f'), band = rgb(look.band || '#8f2f26'), brass = rgb('#e0b04e');
    const plume = (x, y, z, h, color) => m.tube([[x,y,z],[x,y + h * .3,z + .004],[x,y + h * .7,z - .004],[x * 1.1,y + h,z - .02]],[.007,.017,.018,.006],(t, p) => mul(color,.8 + .3 * Math.abs(Math.sin(p[1] * 300 + p[0] * 200))),9,FUR);
    if (kind === 'shako') {
      m.lathe([[.036,.086,.104],[.05,.0885,.1065,main,-.002],[.052,.0905,.1085,band,-.002],[.07,.091,.109,band,-.002],[.072,.089,.107,main,-.002],[.2,.0985,.116,main,-.006],[.201,.1015,.119,trim,-.006],[.219,.1025,.12,trim,-.006],[.226,.098,.115,main,-.006],[.222,0,0,main,-.006]],28,CLOTH);
      m.surface(14,4,(u, v) => {const a = (u - .5) * 2.1, r = 1 + v * .32; return [Math.sin(a) * .09 * r,.042 - .016 * v - .012 * v * Math.cos(a),Math.cos(a) * .108 * r - .002];},rgb('#121216'),SHEET);
      m.surface(10,8,(u, v) => {const a = (u - .5) * .62, t = v - .5; return [Math.sin(a) * .1 * (1 - .5 * Math.abs(t)),.13 + t * .085,Math.cos(a) * .118 - .001];},brass,METAL,[0,.13,0]);
      m.tube([[.092,.17,.028],[.06,.135,.092],[0,.112,.119],[-.06,.135,.092],[-.092,.17,.028]],.004,rgb(look.cord || '#eee6d2'),6);
      for (const s of [-1,1]) m.tube([[s * .092,.04,.03],[s * .083,-.05,.045],[s * .045,-.115,.058],[0,-.135,.062]],.0034,brass,5,METAL);
      if (look.plume) plume(0,.215,.108,.15,rgb(look.plume));
      else m.blob([0,.236,.106],.02,rgb(look.pompon || '#b53a2c'),FUR,9);
    } else if (kind === 'bearskin') {
      m.surface(34,24,(u, v) => {
        const a = u * tau, b = -.25 + v * (Math.PI / 2 + .25), tuft = 1 + .035 * Math.sin(a * 23 + v * 41) + .03 * Math.sin(a * 11 - v * 60);
        return [Math.sin(a) * Math.cos(b) * .125 * tuft,.045 + Math.max(0,Math.sin(b) + .25) * .225 * tuft,Math.cos(a) * Math.cos(b) * .138 * tuft - .006];
      },(u, v) => mul(main,.7 + .7 * Math.abs(Math.sin(u * 150 + v * 30)) * (.5 + v)),FUR,[0,.12,0]);
      m.surface(10,8,(u, v) => {const a = (u - .5) * .95 * (1 - .72 * v), y = .05 + v * .1; return [Math.sin(a) * .135,y,Math.cos(a) * .141 + .002];},brass,METAL,[0,.1,0]);
      m.tube([[.12,.2,.03],[.08,.13,.105],[0,.105,.138],[-.08,.13,.105],[-.12,.2,.03]],.0048,rgb('#f0eadb'),6);
      plume(-.118,.13,.03,.2,rgb(look.plume || '#b32c22'));
      for (const s of [-1,1]) m.tube([[s * .092,.05,.03],[s * .083,-.05,.045],[s * .045,-.115,.058],[0,-.135,.062]],.004,brass,5,METAL);
    } else if (kind === 'busby') {
      m.surface(30,14,(u, v) => {const a = u * tau, k = 1 + .05 * Math.sin(a * 19 + v * 33), y = v < .9 ? v / .9 * .185 : .185, r = v < .9 ? 1 + .13 * v : 1.12 * (1 - v) * 10; return [Math.sin(a) * .093 * r * k,.04 + y,Math.cos(a) * .112 * r * k - .003];},(u, v) => mul(main,.72 + .6 * Math.abs(Math.sin(u * 140 + v * 20))),FUR,[0,.12,0]);
      m.surface(10,8,(u, v) => {const a = .5 + u * 1.5; return [Math.sin(a) * (.112 + .012 * Math.sin(v * 3)),.225 - v * .15 + .02 * u,Math.cos(a) * (.13 + .01 * Math.sin(v * 3)) - .003];},band,CLOTH,[0,.15,0]);
      m.blob([.108,.075,.045],.013,trim,FUR,8);
      plume(-.02,.215,.09,.19,rgb(look.plume || '#f1eee4'));
    } else if (kind === 'bicorne') {
      const wide = .2, deep = .108;
      for (const s of [1,-1]) m.surface(34,8,(u, v) => {
        const x = (u * 2 - 1), rise = (s > 0 ? .118 : .14) * (1 - Math.abs(x) ** 2.4) + .012;
        return [x * wide * (1 - .1 * v),.052 - .035 * x * x + v * rise,s * (deep + .012 * v) * Math.sqrt(Math.max(0,1 - x * x)) * (1 - .25 * v * (s > 0 ? .6 : 1)) + .004 * s];
      },(u, v) => v > .9 ? trim : main,SHEET);
      m.blob([0,.06,-.004],[.092,.085,.108],main,CLOTH,16);
      m.surface(10,6,(u, v) => [.045 + (u - .5) * .02,.075 + v * .085,deep * .97 + .006 - v * .008],trim,METAL,[0,.1,0]);
      m.blob([.045,.15,deep * .95 + .008],[.019,.019,.006],(u, v) => v > .7 ? rgb('#2c4f96') : v > .4 ? rgb('#f1ece0') : rgb('#b1342a'),CLOTH,12);
      if (look.plume) plume(.045,.155,.085,.14,rgb(look.plume));
    } else if (kind === 'cap') {
      m.lathe([[.045,.087,.106],[.078,.091,.109,band,-.004],[.08,.089,.107,trim,-.004],[.084,.09,.108,trim,-.004],[.12,.088,.1,main,-.01],[.148,.06,.07,main,-.02],[.156,0,0,main,-.03]],24);
      m.tube([[.02,.15,-.03],[.075,.14,-.05],[.105,.09,-.045]],[.03,.022,.008],main,9);
      m.blob([.108,.072,-.044],[.011,.02,.011],trim,FUR,8);
    } else if (kind === 'scarf') {
      const cloth = rgb(look.hatColor || '#a5352b');
      m.surface(40,18,(u, v) => {
        const a = u * tau, b = v * Math.PI / 2, low = Math.cos(a) > 0 ? .058 : .058 + .09 * Math.cos(a), k = 1 + .02 * Math.sin(a * 9 + v * 6);
        return [Math.sin(a) * Math.cos(b) * .0915 * k,low + (.139 - low) * Math.sin(b),Math.cos(a) * Math.cos(b) * .109 * k - .006];
      },(u, v) => Math.sin(u * 60) * Math.sin(v * 22) > .82 ? rgb('#f3ead6') : mul(cloth,.9 + .14 * Math.sin(u * 40)),CLOTH,[0,.03,0]);
      for (const s of [-1,1]) m.tube([[0,-.012,-.112],[s * .02,-.045,-.13],[s * .034,-.095,-.128]],[.011,.014,.004],cloth,7);
    } else if (kind === 'hood') {
      const cloth = rgb(look.hatColor || '#2c3b38');
      for (const [k,shade] of [[1,1],[.955,.42]]) m.surface(40,26,(u, v) => {
        const a = (u - .5) * tau * .80 + Math.PI, b = -1.15 + v * (1.15 + Math.PI / 2), lift = 1 + .06 * Math.sin(v * 3), fall = v < .3 ? (1 - v / .3) : 0;
        return [Math.sin(a) * Math.cos(b * .92) * .118 * k * lift,.004 + Math.sin(b) * .152 * k + .012,Math.cos(a) * Math.cos(b * .92) * .133 * k - .004 + .02 * v - .02 * fall];
      },(u, v) => mul(cloth,shade * (.85 + .2 * Math.sin(u * 31))),SHEET);
    }
  }

  /* Bodies */
  const TORSO = [[.90,.160,.122],[.97,.156,.118],[1.03,.150,.114],[1.12,.162,.125],[1.22,.180,.136],[1.31,.190,.134],[1.37,.183,.118],[1.41,.150,.098],[1.44,.098,.078],[1.465,.066,.066]];
  function torsoAt(y, a, grow = 0, girth = 1) {
    let i = 1;
    while (i < TORSO.length - 1 && TORSO[i][0] < y) i++;
    const [y0,x0,z0] = TORSO[i - 1], [y1,x1,z1] = TORSO[i], t = clamp((y - y0) / (y1 - y0));
    const belly = 1 + (girth - 1) * (1 + 1.1 * bell(y,1.04,.14) * Math.max(0,Math.cos(a)));
    return [Math.sin(a) * ((x0 + (x1 - x0) * t) * (1 + (girth - 1) * .6) + grow),y,Math.cos(a) * ((z0 + (z1 - z0) * t) * belly + grow)];
  }
  function bodyMesh(look, fine) {
    const m = sculptor(fine), g = look.girth || 1, coat = rgb(look.coat || '#27406e'), face = rgb(look.facing || '#f0ead9'), collar = rgb(look.collar || '#9d3027'), vest = rgb(look.vest || '#efe8d6');
    const legs = rgb(look.legs || '#efe8d6'), boots = rgb(look.boots || '#1a1818'), gold = rgb(look.metal || '#e0b04e'), dress = look.dress && rgb(look.dress);
    const open = look.front !== 'closed';
    m.surface(44,30,(u, v) => torsoAt(.90 + v * .565,u * tau,0,g),(u, v) => mul(coat,.92 + .08 * Math.sin(u * 90 + v * 12) * bell(.90 + v * .565,1.04,.08)),CLOTH,(u, v) => [0,.90 + v * .565,0]);
    // Facings, waistcoat and the seam lie on top of the coat, so their edges stay sharp.
    const panel = (low, high, edge, grow, color) => m.surface(16,16,(u, v) => torsoAt(low + (high - low) * v,(u * 2 - 1) * edge(v),grow,g),color,CLOTH,[0,(low + high) / 2,0]);
    if (open) {
      const lapel = v => .50 + .20 * smooth(.05,.9,v), cut = v => .80 - .52 * smooth(0,.85,v);
      panel(.905,1.145,cut,.004,(u, v) => mul(vest,.94 + .06 * Math.sin(v * 25)));
      panel(1.13,1.40,v => lapel(v) + .035,.004,collar);
      panel(1.138,1.392,lapel,.0065,face);
    }
    m.tube(Array.from({length:9},(_, i) => torsoAt(.93 + i * .058,0,open ? .0055 : .001,g)),.0022,mul(open ? face : coat,.42),4);
    // Stand-up collar and the white neckcloth in it.
    m.lathe([[1.425,.078,.076],[1.43,.073,.073,collar],[1.505,.068,.071,collar],[1.507,.064,.067,gold]],22,CLOTH);
    m.lathe([[1.45,.05,.055],[1.515,.058,.061,rgb(look.scarf || '#f4efe4')],[1.52,.05,.05,rgb(look.scarf || '#f4efe4')]],18);
    if (open || look.buttons !== false) for (const s of open ? [-1,1] : [1]) for (let i = 0; i < 6; i++) {
      const y = 1.155 + i * .043, p = torsoAt(y,open ? s * (.42 + .17 * smooth(1.15,1.36,y)) : .06,.007,g);
      m.blob(p,.0078,gold,METAL,7);
    }
    if (look.belts) for (const s of [-1,1]) {
      const strap = rgb(look.belts === true ? '#f2ecdc' : look.belts);
      m.surface(3,26,(u, v) => {
        const y = 1.385 - v * .36, a = s * (.95 - v * 1.75) + (u - .5) * .26 * (s > 0 ? 1 : -1);
        return torsoAt(y + (u - .5) * .02,a,.008,g);
      },strap,CLOTH,[0,1.2,0]);
      if (s > 0) m.surface(6,5,(u, v) => torsoAt(1.185 + (v - .5) * .05,(u - .5) * .3 + .02,.013,g),gold,METAL,[0,1.2,0]);
    }
    if (look.sash) m.lathe([[.965,.166,.128],[.97,.170 * g,.132 * g,rgb(look.sash)],[1.025,.166 * g,.13 * g,rgb(look.sash)],[1.03,.158,.12,rgb(look.sash)]],24);
    if (look.ribbon) m.surface(3,24,(u, v) => torsoAt(1.385 - v * .37 + (u - .5) * .02,-.95 + v * 1.8 + (u - .5) * .3,.009,g),rgb(look.ribbon),CLOTH,[0,1.2,0]);
    if (look.braid) for (let i = 0; i < 9; i++) for (const s of [-1,1]) {
      const y = 1.08 + i * .034, way = [.03,.2,.4,.55 + i * .03].map(a => torsoAt(y,s * a,.006,g));
      m.tube(way,.005,rgb(look.braid),5,METAL);
      m.blob(way[3],.0085,rgb(look.braid),METAL,6);
      if (s > 0) m.blob(torsoAt(y,0,.009,g),.008,rgb(look.braid),METAL,6);
    }
    if (look.medals) for (let i = 0; i < look.medals; i++) {
      const p = torsoAt(1.29,-.42 - i * .17,.007,g);
      m.box([p[0],p[1] + .012,p[2]],[.008,.017,.002],rgb(['#a93528','#2d4f8f','#3f7a4e'][i % 3]),CLOTH);
      m.blob([p[0],p[1] - .014,p[2] + .003],[.012,.012,.004],gold,METAL,8);
    }
    if (dress) {
      // Skirt with an apron in front.
      const apron = rgb(look.apron || '#efe6d2');
      m.surface(60,16,(u, v) => {
        const a = u * tau, r = 1 + .055 * v * Math.sin(a * 11), w = .165 + .17 * v ** .8;
        return [Math.sin(a) * w * r * g,.985 - v * .79,Math.cos(a) * (w * .92) * r * g];
      },(u, v) => {
        const a = Math.abs(u > .5 ? u - 1 : u) * tau;
        return a < .62 && v < .8 ? mul(apron,.93 + .07 * Math.sin(u * 200)) : v > .93 ? mul(dress,1.5) : mul(dress,.85 + .18 * Math.sin(u * tau * 11));
      },CLOTH,(u, v) => [0,.985 - v * .79,0]);
      for (const s of [-1,1]) m.blob([s * .09,.045,.05],[.045,.045,.1],boots,WOOD,10);
    } else {
      for (const s of [-1,1]) {
        const x = s * .083 * (1 + (g - 1) * .5), step = s === (look.step || 1) ? .035 : -.03;
        m.tube([[x,.95,0],[x * 1.05,.78,.012 + step * .3],[x * 1.08,.52,.018 + step * .7],[x * 1.08,.47,.014 + step * .75]],[.088 * g,.083 * g,.057,.054],(t, p) => mul(legs,.9 + .1 * Math.sin(p[1] * 60)),14);
        m.tube([[x * 1.08,.50,.016 + step * .7],[x * 1.09,.36,-.002 + step * .9],[x * 1.09,.16,.0 + step],[x * 1.09,.06,.004 + step]],[.062,.062,.045,.048],boots,14,WOOD);
        m.blob([x * 1.12,.042,.05 + step],[.043,.042,.098],boots,WOOD,12,d => d[1] < -.3 ? .9 : 1);
      }
      // Coat tails, or a greatcoat all around.
      const long = look.long, reach = long ? Math.PI : 1.75, hem = long ? .62 : .46;
      m.surface(long ? 44 : 26,14,(u, v) => {
        const a = Math.PI + (u * 2 - 1) * reach, w = 1 + v * (long ? .42 : .22) + .035 * v * Math.sin(a * 9), at = torsoAt(1.0,a,.006,g);
        return [at[0] * w,1.0 - v * hem,at[2] * w - (long ? 0 : .02 * v)];
      },(u, v) => {
        const e = Math.min(u,1 - u);
        return !long && (e < .07 || v > .94) ? collar : mul(coat,.86 + .14 * Math.sin(u * 40));
      },SHEET);
    }
    if (look.cape) {
      const cape = rgb(look.cape), lined = rgb(look.lining || '#7a2a24'), wrap = look.wrap ? 2.72 : 1.75;
      for (const [k,c] of [[1,cape],[.97,lined]]) m.surface(44,20,(u, v) => {
        const a = Math.PI + (u * 2 - 1) * (wrap - .25 * v), fold = 1 + .05 * v * Math.sin(a * 12), y = 1.435 - v * (look.capeLong || 1.05), r = .10 + .20 * smooth(0,.16,v) + .075 * v;
        return [Math.sin(a) * r * fold * k,y,Math.cos(a) * r * .82 * fold * k - .012];
      },(u, v) => v < .05 ? gold : mul(c,.82 + .2 * Math.sin(u * 47)),SHEET);
    }
    if (look.epaulettes) for (const s of [-1,1]) {
      const c = rgb(look.epaulettes);
      m.blob([s * .178,1.412,-.004],[.056,.014,.05],c,look.fringe === 'wool' ? FUR : METAL,14);
      for (let i = 0; i < 16; i++) {
        const a = i / 15 * Math.PI - Math.PI / 2, p = [s * (.178 + .05 * Math.cos(a)),1.408,-.004 + .048 * Math.sin(a)];
        m.tube([p,[p[0] + s * .008,1.37,p[2]]],.0058,mul(c,i % 2 ? .82 : 1),5,look.fringe === 'wool' ? FUR : METAL);
      }
    } else for (const s of [-1,1]) m.blob([s * .150,1.385,-.004],[.052,.028,.046],coat,CLOTH,12);
    if (look.gorget) m.surface(12,5,(u, v) => {const a = (u - .5) * 1.7; return add(torsoAt(1.385 - .045 * Math.cos(a) * (.5 + v * .7) - .01,a * .8,.012,g),[0,.0,.004]);},gold,METAL,[0,1.3,0]);
    if (look.pack) {
      m.box([0,1.22,-.19],[.15,.135,.055],rgb('#6d4a2d'),FUR);
      m.tube([[-.17,1.38,-.19],[.17,1.38,-.19]],.05,rgb('#8d8a80'),10);
      for (const s of [-1,1]) m.surface(2,14,(u, v) => torsoAt(1.40 - v * .24,s * (.62 + .1 * v) + (u - .5) * .16,.01,g),rgb('#efe7d3'),CLOTH,[0,1.2,0]);
    }
    if (look.keg) {
      for (const [a,b,c] of [[-.10,-.06,'#3d5f97'],[-.06,-.045,'#d9c7a0'],[-.045,.045,'#efe6d0'],[.045,.06,'#d9c7a0'],[.06,.10,'#a3352b']]) {
        const r = z => .076 - 1.4 * z * z;
        m.tube([[.21,.93,a],[.21,.93,(a + b) / 2],[.21,.93,b]],[r(a),r((a + b) / 2),r(b)],rgb(c),16,WOOD);
      }
      m.surface(2,24,(u, v) => torsoAt(1.385 - v * .37,-.95 + v * 2.2 + (u - .5) * .16,.012,g),rgb('#7a5230'),CLOTH,[0,1.2,0]);
    }
    if (look.sabre) {
      m.tube([[-.17,.93,.03],[-.19,.80,-.10],[-.185,.62,-.24],[-.17,.44,-.42]],[.016,.017,.015,.01],rgb('#b9bfc6'),8,METAL);
      m.tube([[-.168,.95,.045],[-.165,.985,.085],[-.16,1.01,.09]],[.012,.011,.013],rgb('#e0b04e'),7,METAL);
    }
    return m.data();
  }

  // Limbs are one unit long along z. The figure stretches them between its joints.
  function armMesh(look, fore, fine) {
    const m = sculptor(fine), coat = rgb(look.sleeve || look.coat || '#27406e'), cuff = rgb(look.cuffs || look.collar || '#9d3027'), g = look.girth || 1;
    if (fore) {
      m.tube([[0,0,-.12],[0,0,.1],[0,0,.55],[0,0,.70]],[.0475 * g,.0485 * g,.041,.040],(t, p) => mul(coat,.93 + .07 * Math.sin(p[2] * 40)),14);
      m.tube([[0,0,.66],[0,0,.68],[0,0,.92],[0,0,.94]],[.044,.0485,.047,.043],cuff,14);
      for (let i = 0; i < 3; i++) m.blob([.047,-.012 + i * .012,.74 + i * .06],.0062,rgb('#e0b04e'),METAL,6);
      m.tube([[0,0,.90],[0,0,1.0]],[.036,.031],rgb('#f4efe4'),12);
    } else m.tube([[0,0,-.10],[0,0,.04],[0,0,.45],[0,0,1.05]],[.036 * g,.057 * g,.053 * g,.047 * g],(t, p) => mul(coat,.93 + .07 * Math.sin(p[2] * 34)),14);
    return m.data();
  }
  // The palm faces -y, fingers run along z. grip bends them.
  function handMesh(look, grip, fine) {
    const m = sculptor(fine), c = look.gloves ? rgb(look.gloves) : rgb(look.skin || '#d9a27c'), mat = look.gloves ? CLOTH : SKIN, bent = grip ? 1.55 : .32;
    m.blob([0,0,.038],[.037,.0185,.046],c,mat,12);
    for (let i = 0; i < 4; i++) {
      const x = -.0265 + i * .0177, long = [.030,.034,.032,.025][i], a = [x,0,.074], b = add(a,[x * .04,-Math.sin(bent * .55) * long,Math.cos(bent * .55) * long]), e = add(b,[0,-Math.sin(bent * 1.7) * long * .8,Math.cos(bent * 1.7) * long * .8]);
      m.tube([a,b,e],[.0098,.0092,.0068],(t, p) => t > .9 ? mul(c,1.06) : c,8,mat);
      m.blob(e,.0068,c,mat,6);
    }
    m.tube([[.03,-.002,.02],[.05,-.012,.046],[.046,-.026,.072]],[.0125,.0112,.0075],c,8,mat);
    return m.data();
  }
  const partMesh = {
    eye:look => {
      const m = sculptor(), iris = rgb(look.eyes || '#5a3b22');
      m.surface(20,14,(u, v) => {const a = u * tau, b = v * Math.PI; return [.0128 * Math.sin(b) * Math.sin(a),.0128 * Math.sin(b) * Math.cos(a),.0128 * Math.cos(b)];},
        (u, v) => v < .115 ? [.02,.018,.02] : v < .235 ? mul(iris,.75 + v * 2) : v < .262 ? mul(iris,.4) : mix([.93,.90,.86],[.8,.55,.5],smooth(.32,.5,v)),EYE,[0,0,0]);
      m.blob([.0032,.0040,.01215],.0017,[1,1,1],GLOW,6);
      return m.data();
    },
    // Upper lid at rest over the open eye. Turning it down closes the eye.
    lid:look => {
      const m = sculptor(), skin = rgb(look.skin || '#d9a27c');
      m.surface(18,8,(u, v) => {const a = (u - .5) * 2.7, b = .20 + v * 1.45; return [.0147 * Math.sin(a) * Math.cos(b),.0147 * Math.sin(b),.0147 * Math.cos(a) * Math.cos(b)];},(u, v) => v < .1 ? rgb('#2a1a14') : mix(mul(skin,.72),skin,v),SKIN,[0,0,0]);
      return m.data();
    },
    under:look => {
      const m = sculptor(), skin = rgb(look.skin || '#d9a27c');
      m.surface(18,6,(u, v) => {const a = (u - .5) * 2.7, b = -.42 - v * 1.1; return [.0143 * Math.sin(a) * Math.cos(b),.0143 * Math.sin(b),.0143 * Math.cos(a) * Math.cos(b)];},(u, v) => mix(mul(skin,.62),mul(skin,.95),v),SKIN,[0,0,0]);
      return m.data();
    },
    brow:look => {
      const m = sculptor(), c = rgb(look.browColor || look.hair || '#3a2a1e'), k = look.brows || 1;
      m.tube([[-.0185,-.0025,-.002],[-.010,.001,.0025],[.002,.0035,.002],[.013,.0015,-.003],[.0215,-.004,-.0115]],[.0028 * k,.0042 * k,.0040 * k,.003 * k,.0008],(t, p) => mul(c,.8 + .4 * Math.abs(Math.sin(p[0] * 1500))),7,FUR);
      return m.data();
    },
    mouth:() => {
      const m = sculptor();
      m.blob([0,0,0],[.0185,.0125,.007],(u, v) => v > .66 ? [.86,.82,.74] : v < .3 ? [.50,.16,.15] : [.13,.035,.035],SKIN,14);
      return m.data();
    },
    // The corners of the mouth: up for a smile, down for displeasure.
    smile:look => corners(look,1), frown:look => corners(look,-1)
  };
  function corners(look, way) {
    const m = sculptor(), f = faceOf(look), c = mix(rgb(look.skin || '#d9a27c'),[.25,.07,.06],.72);
    for (const s of [-1,1]) {
      const at = [[.2,-.484],[.262,-.484 + way * .018],[.315,-.484 + way * .055]].map(([x, y]) => add(skinAt(unit([s * x,y,Math.sqrt(1 - x * x - y * y)]),f),[0,0,.0004]));
      m.tube(at,[.0012,.0022,.0010],c,6,SKIN);
    }
    return m.data();
  }

  /* Things people hold. The hand is at the origin, z runs along the forearm. */
  const props = {
    musket:() => {
      const m = sculptor(), wood = rgb('#6b3f22');
      m.tube([[0,-.62,-.012],[0,-.50,-.008],[0,-.32,0],[0,.45,.004]],[.032,.028,.019,.014],wood,9,WOOD);
      m.tube([[0,-.28,.012],[0,.78,.012]],[.0115,.0085],rgb('#aab0b8'),8,METAL);
      for (const y of [-.05,.22,.44]) m.tube([[0,y,.005],[0,y + .022,.005]],.0185,rgb('#d9a93f'),9,METAL);
      m.tube([[0,.74,.012],[.016,.78,.012],[.016,1.16,.012]],[.006,.007,.0012],rgb('#cdd3da'),6,METAL);
      m.box([.018,-.27,.012],[.007,.022,.012],rgb('#8f959d'),METAL);
      return m.data();
    },
    drum:look => {
      const m = sculptor(), side = rgb(look.drum || '#2f4f80'), hoop = rgb('#b5402f');
      m.lathe([[-.15,.150,.150],[-.15,.162,.162,hoop],[-.115,.162,.162,hoop],[-.115,.150,.150,hoop],[.115,.150,.150,side],[.115,.162,.162,hoop],[.15,.162,.162,hoop],[.152,.15,.15,hoop],[.149,0,0,rgb('#efe6d0')]],28,WOOD);
      for (let i = 0; i < 12; i++) {
        const at = (k, y) => [.156 * Math.sin(k * tau / 24),y,.156 * Math.cos(k * tau / 24)];
        m.tube([at(i * 2,.115),at(i * 2 + 1,-.115),at(i * 2 + 2,.115)],.0032,rgb('#f2ebd8'),4);
      }
      m.blob([0,0,.146],[.045,.055,.012],rgb('#e2b34c'),METAL,12);
      return m.data();
    },
    stick:() => {
      const m = sculptor();
      m.tube([[0,-.012,-.04],[0,-.02,.10],[0,-.03,.29]],[.0085,.0075,.005],rgb('#9b6a3c'),7,WOOD);
      m.blob([0,-.031,.297],.0105,rgb('#9b6a3c'),WOOD,7);
      return m.data();
    },
    book:() => {
      const m = sculptor(), cover = rgb('#7b2f28');
      for (const s of [-1,1]) {
        m.box([s * .056,0,.09],[.056,.005,.078],cover,WOOD);
        m.surface(8,4,(u, v) => [s * u * .108,.008 + .013 * Math.sin(u * 2.6),.018 + v * .144],(u, v) => Math.sin(v * 95) > .3 && u > .16 && u < .86 && v > .1 && v < .9 ? rgb('#a99a80') : rgb('#f5ecd6'),CLOTH,[0,-1,.09]);
      }
      return m.data();
    },
    cup:() => {
      const m = sculptor();
      m.lathe([[-.04,0,0],[-.04,.027,.027,rgb('#9ba1a8'),.04],[.04,.034,.034,rgb('#b8bec5'),.04],[.04,.030,.030,rgb('#e6eaee'),.04],[.026,.029,.029,rgb('#5b2a1a'),.04],[.026,0,0,rgb('#5b2a1a'),.04]],18,METAL);
      return m.data();
    },
    spyglass:() => {
      const m = sculptor();
      m.tube([[-.13,-.01,.05],[-.03,-.01,.05]],.0165,rgb('#c9983a'),12,METAL);
      m.tube([[-.03,-.01,.05],[.07,-.01,.05]],.0205,rgb('#5a2e1c'),12,WOOD);
      m.tube([[.07,-.01,.05],[.17,-.01,.05]],[.0235,.026],rgb('#c9983a'),12,METAL);
      return m.data();
    },
    pipe:() => {
      const m = sculptor();
      m.tube([[0,.0,.0],[0,-.006,.035],[0,-.016,.062]],[.0036,.0042,.006],rgb('#e9e0cc'),7,WOOD);
      m.lathe([[-.026,.0065,.0065],[-.02,.0115,.0115,rgb('#e9e0cc'),.066],[.004,.0125,.0125,rgb('#d8c9aa'),.066],[.004,.0085,.0085,rgb('#ff8a3c'),.066],[-.002,0,0,rgb('#ff8a3c'),.066]],12,WOOD);
      return m.data();
    },
    paper:() => {
      const m = sculptor();
      m.surface(8,8,(u, v) => [(u - .5) * .16,.012 * Math.sin(u * 5) + .004,.02 + v * .2],(u, v) => Math.sin(v * 80) > .25 && u > .12 && u < .84 && v > .16 ? rgb('#8d8068') : rgb('#f3e8cd'),SHEET);
      return m.data();
    },
    standard:look => {
      const m = sculptor(), c = rgb(look.flag || '#2f4f80'), gold = rgb('#e3b44d');
      m.tube([[0,-1.18,0],[0,1.45,0]],.0165,rgb('#5d3a22'),9,WOOD);
      m.blob([0,1.50,0],[.03,.028,.03],gold,METAL,10);
      m.blob([0,1.57,0],[.05,.055,.018],gold,METAL,12);
      for (const s of [-1,1]) m.surface(8,4,(u, v) => [s * (.02 + u * .11),1.57 + .05 * Math.sin(u * 2.2) + (v - .5) * .07 * (1 - u * .7),.0],gold,SHEET);
      m.surface(90,60,(u, v) => [.02 + u * .98,1.36 - v * .82,0],(u, v) => {
        const x = Math.abs(u - .5) * 1.2, y = Math.abs(v - .5), star = Math.hypot(x,y);
        return u < .03 || u > .965 || v < .04 || v > .955 ? gold : star < .13 + .035 * Math.cos(5 * Math.atan2(u - .5,.5 - v)) ? gold : x + y > .78 ? rgb('#f0e8d6') : c;
      },FLAG);
      return m.data();
    }
  };

  /* A plain soldier for the ranks in the back. A few hundred of them are baked into one mesh. */
  function trooper(m, at, turn, look, fine) {
    const c = Math.cos(turn), s = Math.sin(turn), first = m.out.length, n = fine ? 9 : 5;
    const coat = rgb(look.coat), legs = rgb(look.legs || '#e9e2d0'), hatC = rgb('#1c1d23'), skin = rgb(look.skin || '#cf9a76'), belt = rgb('#f2ecdc');
    m.lathe([[.0,.10,.075],[.45,.105,.075,rgb('#1d1b1c')],[.92,.135,.095,legs]],n);
    m.lathe([[.78,.165,.125],[1.02,.15,.11,coat],[1.30,.195,.125,coat],[1.42,.12,.085,coat],[1.46,.05,.05,rgb(look.collar || '#9d3027')]],n);
    m.lathe([[1.46,.045,.05,skin],[1.52,.072,.08,skin],[1.62,.08,.092,skin],[1.68,.082,.095,skin]],n,SKIN);
    m.lathe([[1.67,.092,.108],[1.88,.105,.12,hatC],[1.885,0,0,hatC]],n);
    if (fine) {
      m.blob([0,1.93,.09],[.022,.035,.022],rgb(look.pompon || '#b53a2c'),FUR,6);
      m.box([0,1.77,.112],[.03,.035,.004],rgb('#e0b04e'),METAL);
      for (const k of [-1,1]) m.surface(1,6,(u, v) => torsoAt(1.385 - v * .34,k * (.95 - v * 1.7) + (u - .5) * .3,.022),belt,CLOTH,[0,1.2,0]);
    }
    for (const k of [-1,1]) m.tube([[k * .2,1.36,0],[k * .235,1.12,.03],[k * .19,.98,.13]],[.055,.05,.04],coat,fine ? 6 : 4);
    m.tube([[-.19,.55,.13],[-.17,1.52,.09]],.018,rgb('#6b3f22'),4,WOOD);
    m.tube([[-.17,1.5,.09],[-.155,2.1,.06]],[.012,.004],rgb('#c3c9d0'),4,METAL);
    for (let i = first; i < m.out.length; i += 10) {
      const [x,y,z,a,b,d] = m.out.slice(i,i + 6);
      m.out[i] = at[0] + x * c + z * s;
      m.out[i + 1] = at[1] + y;
      m.out[i + 2] = at[2] - x * s + z * c;
      m.out[i + 3] = a * c + d * s;
      m.out[i + 5] = -a * s + d * c;
    }
  }

  return {add,sub,mul,dot,cross,size,unit,mix,clamp,smooth,tau,rgb,sculptor,skinAt,faceOf,headMesh,bodyMesh,armMesh,handMesh,partMesh,props,trooper,
    CLOTH,METAL,SKIN,WOOD,GLOW,FUR,EYE,GROUND,SHEET,FLAG};
})();
if (typeof module !== 'undefined') module.exports = ArmyModel;
