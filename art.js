'use strict';

// Use one logical grid for task marks, inventory and equipment. Paths are drawn at
// high resolution once per canvas so a 16 px reward and a 42 px badge stay sharp.
const QuestArt = (() => {
  const pigments = {
    brass:['#fff0a8','#f2be44','#be7910','#784505'],
    red:['#ffbaa3','#e35f4b','#a82f33','#732227'],
    jade:['#b4edd6','#49ac89','#1f7660','#144f46'],
    steel:['#eef4fb','#b5c7dc','#6f86a3','#3a4e6b'],
    blue:['#c6e8ff','#5bb0dc','#2f6fa8','#1f4670'],
    iris:['#ebd8f7','#b086cc','#77549f','#4e3370'],
    navy:['#a9bdd6','#4e6a8d','#2e496b','#203552']
  };
  const styles = {
    book:'jade',water:'blue',shoes:'red',heart:'red',fire:'red',flag:'red',potion:'iris',jewel:'iris',
    gym:'navy',shield:'blue',sword:'steel',axe:'steel',bomb:'navy',trident:'blue',moon:'brass',
    hammer:'brass',orb:'iris',wand:'red',meteor:'red',inferno:'red'
  };
  const tint = {c:'blue',t:'blue',s:'steel',a:'steel',r:'red',g:'jade',p:'iris',m:'iris',o:'brass'};
  function mark(ctx,name,swap={}) {
    const [hi,mid,low,edge]=pigments[tint[swap?.y]||tint[swap?.a]||styles[name]||'brass'];
    const glaze=ctx.createLinearGradient(4,1,17,24);
    glaze.addColorStop(0,hi);glaze.addColorStop(.52,mid);glaze.addColorStop(1,low);
    const gold='#f9c449', paper='#fff9e8', dark='#664221';
    ctx.lineJoin=ctx.lineCap='round';
    function path(d,fill=glaze,stroke=edge,w=1.25) {
      const p=new Path2D(d);
      if (fill) {ctx.fillStyle=fill;ctx.fill(p);}
      if (stroke) {ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke(p);}
    }
    const line=(d,col=edge,w=1.25)=>path(d,null,col,w);
    const dot=(x,y,r,color)=>{ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();};
    switch(name) {
      case 'crown':
        path('M2 6 8 11 12 4 16 11 22 6 19 20H5Z');
        line('M5 17h14');dot(12,13,1.7,'#a74330');
        for(const [x,y] of [[2,5],[12,3],[22,5]]) dot(x,y,1.6,low);
        break;
      case 'book':
        path('M3 6q4-3 9 0 5-3 9 0v15q-5-2-9 0-4-2-9 0Z',low);
        path('M2 4q6-2 10 1 4-3 10-1v14q-6-2-10 1-4-3-10-1Z',paper);
        line('M12 5v14 M5 8q2-1 4 .2M5 11q2-1 4 .2m6-3q2-1 4-.2m-4 3.2q2-1 4-.2',low,1.15);
        path('M15 3v7l2-1 2 1V3Z',gold,'#a96b10',.6);break;
      case 'water':
        path('M12 2C9 7 4.6 11 4.6 15A7.4 7.4 0 0 0 19.4 15C19.4 11 15 7 12 2Z');
        line('M8 14q-.6 3.6 3 4.5',paper,1.8);break;
      case 'heart':
        path('M12 21C8 18 2 14 2 8.7C2 3.1 8 1.5 12 6 16 1.5 22 3.1 22 8.7 22 14 16 18 12 21Z');
        line('M5 9q0-2 2-2.5',paper,1.6);break;
      case 'fire':
        path('M11 2C19 5 14 11 19 10Q25 19 14 22C5 24-.5 15 6 9Q6 12 8 12C6 8 13 6 11 2Z');
        path('M13 11C14 14 18 15 16 19C13 23 7 21 9 16Q10 17 11 17Z',gold,null);break;
      case 'potion':
        path('M9 4h6v5l5 8q2 5-4 5H8q-6 0-4-5l5-8Z',paper);
        path('M8.3 13q3-1 7.4 0l3 5q1 2-2 2H7q-3 0-1.5-2Z',glaze,null);
        path('M8 2h8v4H8Z',gold,dark,1);
        dot(10,16,1,paper);dot(13,11,1,mid);break;
      case 'gym':
        ctx.translate(12,12);ctx.rotate(-.61);ctx.translate(-12,-12);
        path('M1 10h22v4H1Z',hi);
        path('M3 7h3v10H3ZM18 7h3v10h-3ZM6 5h3v14H6ZM15 5h3v14h-3Z');
        line('M7 7v3M16 7v3',hi,1);break;
      case 'shoes':
        path('M2 11 5 5Q9 9 12 6L19 13Q23 13 22 18H3Z');
        path('M2 16Q14 18 22 16V19Q18 21 2 19Z',paper);
        line('M12 8 10 10M15 10 13 12M4 10 7 11',paper,1.4);break;
      case 'jewel':
        path('M2 9 7 4H17L22 9 12 21Z');
        line('M2 9H22M8 9 12 4 16 9 12 21Z',edge,1);
        path('M4 8 7 5 10 5 7 8Z',paper,null);break;
      case 'shield':
        path('M12 2Q17 5 21 5C21 15 18 19 12 22 6 19 3 15 3 5Q7 5 12 2Z');
        path('M12 5V19Q6 15 6 7Z',hi,null);
        path('M12 7 15 12 12 16 9 12Z',paper,edge,1);break;
      case 'flag':
        path('M5 4C10 0 14 8 21 4V14C15 17 11 10 5 14Z');
        line('M4 3v18',dark,2);dot(4,3,1.7,gold);break;
      case 'moon':
        path('M15 2C1 1-2 20 12 22Q19 22 22 14C11 18 7 6 15 2Z');
        path('M19 3 20 6 23 7 20 8 19 11 18 8 15 7 18 6Z',low,null);break;
      case 'bolt':path('M14 1 3 14h8l-2 9L21 9h-9Z');break;
      case 'star':path('M12 2 15 8 22.5 9 17 14 18.4 21.5 12 18 5.6 21.5 7 14 1.5 9 9 8Z');break;
      case 'chest':
        path('M2 11V8Q2 4 7 4H17Q22 4 22 8V11ZM2 11H22V20H2Z','#c47331',dark);
        line('M6 6v12M18 6v12M3 11h18',gold,2);
        path('M10 10h4v5h-4Z',gold,dark,1);break;
      case 'sword':case 'inferno':
        path('M6 15 18 3 22 2 21 6 9 18Z');
        line('M8 16 20 4',hi,1.3);line('M3 21 9 15',dark,3);
        line('M4 13 11 20M2 20l2 2',dark,3);line('M4 13 11 20M2 20l2 2',gold,1.8);break;
      case 'sling':
        line('M5 5q0 6 7 9 7-3 7-9M12 14v7',dark,4);
        line('M5 5q0 6 7 9 7-3 7-9M12 14v7',gold,1.9);line('M5 4 12 8 19 4');dot(12,8,3,'#697586');break;
      case 'bow':
        line('M3 6Q17 4 18 21',dark,3);line('M3 6Q17 4 18 21',mid,1.6);
        line('M3 6 5 19 18 21M3 21 21 3M16 3h5v5',edge,1.5);break;
      case 'axe':case 'hammer':
        line('M3 21 18 5',dark,3);line('M4 21 19 5',gold);
        path(name==='axe'?'M10 2Q16 11 22 11L18 18Q14 11 7 9Z':'M8 6 13 1 23 11 18 16Z');break;
      case 'bomb':
        line('M14 7Q16 2 20 4',dark,2);dot(20,4,2,gold);
        path('M12 6A8 8 0 1 0 18 12L20 8 14 4Z');line('M6 13q0-3 3-3',hi,2);break;
      case 'trident':
        line('M4 21 20 3M9 5Q6 16 19 15M16 3h4v4',edge,2);
        line('M4 21 19 4',mid,1.1);break;
      case 'meteor':
        path('M22 2 17 17A7 7 0 1 1 7 7L20 2 15 9Z');dot(10,14,4,hi);break;
      case 'wand':line('M3 22 14 10',dark,3);line('M3 22 14 10',gold);path('M16 1 18 6 23 8 18 10 16 15 14 10 9 8 14 6Z');break;
      case 'orb':dot(12,12,10,edge);dot(12,12,8,glaze);dot(9,8,2,hi);break;
      default:
        dot(12,12,11,edge);dot(12,12,9.8,glaze);dot(12,12,7.35,low);dot(12,12,6.2,mid);
        path('M12 6.5 15 12 12 17.5 9 12Z',hi,edge,.7);
    }
  }
  function icon(canvas,name,swap) {
    canvas.width=canvas.height=96;
    const ctx=canvas.getContext('2d');
    ctx.scale(4,4);
    mark(ctx,name,swap);
  }

  // Load each sheet once. A newer selection may arrive while a sheet is decoding.
  const sheets=new Map(), jobs=new WeakMap();
  function sheet(id) {
    if (!sheets.has(id)) sheets.set(id,new Promise(resolve=>{
      const image=new Image();
      image.onload=()=>resolve(image);
      image.onerror=()=>{sheets.delete(id);resolve(null);};
      image.src='assets/'+id+'.webp?v=49';
    }));
    return sheets.get(id);
  }
  function prepare(canvas,w,h,names,draw) {
    const job={};
    jobs.set(canvas,job);
    if (canvas.width!==w || canvas.height!==h) {canvas.width=w;canvas.height=h;}
    Promise.all(names.map(sheet)).then(images=>{
      if (jobs.get(canvas)!==job) return;
      const ctx=canvas.getContext('2d');
      ctx.clearRect(0,0,w,h);
      ctx.imageSmoothingQuality='high';
      draw(ctx,...images);
    });
  }
  const skies=['spring','dusk','night','snow','ember','aurora','sakura','paris'];
  const arenaSkies=['ember','night','spring','snow'];
  // Per-biome optical lighting model:
  // grade: multiplies bright studio highlights into scene exposure/temperature
  // lift: raises pure studio blacks to match atmospheric shadow floor (kills cutout look)
  // rim: directional outer-edge rim light facing primary light source [dx, dy]
  // shadowDir: directional cast shadow vector across ground plane [sx, sy]
  // haze: subtle ground-plane mist wrap around the lowest 8% of boots/cloak
  const biomeLights={
    ember: { grade:'rgba(244,186,144,0.88)', lift:'rgba(56,22,12,0.28)', rim:'rgba(255,148,64,0.72)', rimDir:[3.2,-1.2], shadowDir:[-16,3], haze:'rgba(142,66,34,0.34)', bounce:'rgba(255,108,36,0.28)' },
    dusk:  { grade:'rgba(248,204,174,0.92)', lift:'rgba(48,32,42,0.20)', rim:'rgba(255,192,118,0.62)', rimDir:[-3.0,-1.5], shadowDir:[14,3], haze:'rgba(164,116,88,0.22)', bounce:'rgba(255,168,94,0.20)' },
    night: { grade:'rgba(156,178,220,0.82)', lift:'rgba(16,24,46,0.34)', rim:'rgba(182,216,255,0.68)', rimDir:[-2.8,-2.2], shadowDir:[14,3], haze:'rgba(44,60,92,0.34)', bounce:'rgba(120,162,224,0.18)' },
    aurora:{ grade:'rgba(148,204,202,0.84)', lift:'rgba(14,30,44,0.30)', rim:'rgba(116,242,196,0.64)', rimDir:[0,-3.2], shadowDir:[4,5], haze:'rgba(34,74,82,0.28)', bounce:'rgba(92,224,180,0.20)' },
    snow:  { grade:'rgba(222,236,248,0.94)', lift:'rgba(52,68,92,0.18)', rim:'rgba(242,250,255,0.65)', rimDir:[2.6,-2.4], shadowDir:[-12,3], haze:'rgba(198,214,230,0.30)', bounce:'rgba(184,212,240,0.22)' },
    spring:{ grade:'rgba(250,242,218,0.96)', lift:'rgba(42,56,34,0.14)', rim:'rgba(255,240,182,0.58)', rimDir:[-2.8,-2.2], shadowDir:[13,3], haze:'rgba(136,150,96,0.20)', bounce:'rgba(226,214,148,0.18)' },
    sakura:{ grade:'rgba(232,206,228,0.90)', lift:'rgba(42,28,58,0.22)', rim:'rgba(255,212,234,0.58)', rimDir:[2.4,-2.2], shadowDir:[-11,3], haze:'rgba(128,96,142,0.24)', bounce:'rgba(232,174,208,0.18)' }
  };

  function landscape(canvas,scene,hero=null,preview=false) {
    const index=Math.max(0,skies.indexOf(scene)), w=preview?400:1240,h=preview?208:310;
    const files=[index<4?'vadiler':'ufuklar'];
    if (hero) files.push('muhafizlar');
    prepare(canvas,w,h,files,(ctx,sky,knights)=>{
      if (sky) {
        const sh=sky.height/4, sw=(sh-5)*w/h;
        ctx.save();
        // Subtle depth-of-field separation when framing the foreground knight.
        if (hero && 'filter' in ctx) ctx.filter='blur(1.15px)';
        ctx.drawImage(sky,(sky.width-sw)*.82,sh*(index%4)+2.5,sw,sh-5,0,0,w,h);
        ctx.restore();
      }
      if (!hero) return;
      // Soft atmospheric depth vignette along bottom so foreground knight integrates cleanly.
      const mist=ctx.createLinearGradient(0,h*.62,0,h);
      mist.addColorStop(0,'rgba(18,14,10,0)');
      mist.addColorStop(1,'rgba(18,14,10,0.34)');
      ctx.fillStyle=mist;
      ctx.fillRect(0,h*.62,w,h*.38);
      // Heroic three-quarter foreground framing anchored to bottom border:
      // eliminates floating full-body boots over distant lakes/roofs.
      const size=h*1.18;
      drawKnight(ctx,knights,w*hero.x-size*.48,h*.07,size,hero.tier,{...(hero.equip||{}),sky:scene,heroCrop:true});
    });
  }
  function arena(canvas,scene) {
    const index=Math.max(0,arenaSkies.indexOf(scene));
    prepare(canvas,1120,630,['arenalar'],(ctx,sheetImg)=>{
      if (!sheetImg) return;
      const sh=sheetImg.height/4;
      ctx.drawImage(sheetImg,0,sh*index,sheetImg.width,sh,0,0,1120,630);
    });
  }
  const preview=(canvas,scene)=>landscape(canvas,scene,null,true);

  let fxBuf=null, rimBuf=null;
  function getBufs(size=320) {
    if (!fxBuf) {
      fxBuf=document.createElement('canvas');
      rimBuf=document.createElement('canvas');
    }
    if (fxBuf.width!==size) {
      fxBuf.width=fxBuf.height=size;
      rimBuf.width=rimBuf.height=size;
    }
    return [fxBuf,rimBuf];
  }

  // Composite any opaque RGBA subject sprite into a target biome with true optical passes:
  // 1) multiply exposure/color-temperature match, 2) lighten shadow black-point lift,
  // 3) directional ground bounce, 4) screen silhouette-offset rim light,
  // 5) subtle bottom ground-mist wrap — all strictly clipped to the original sprite alpha.
  function compositeLitSprite(drawRaw, light, outSize=320, wrapBottom=true) {
    const [buf, rim] = getBufs(outSize);
    const bctx=buf.getContext('2d'), rctx=rim.getContext('2d');
    bctx.clearRect(0,0,outSize,outSize);
    bctx.globalCompositeOperation='source-over';
    bctx.imageSmoothingQuality='high';
    drawRaw(bctx,outSize);

    if (!light) return buf;

    // Save pristine alpha silhouette in rim canvas for clean clipping & rim extraction.
    rctx.clearRect(0,0,outSize,outSize);
    rctx.globalCompositeOperation='source-over';
    rctx.drawImage(buf,0,0);

    // 1. True optical exposure & color-temperature multiply (integrates bright armor into scene light).
    bctx.save();
    bctx.globalCompositeOperation='multiply';
    bctx.fillStyle=light.grade;
    bctx.fillRect(0,0,outSize,outSize);

    // 2. True optical shadow black-point lift (prevents harsh pure-black studio cutout edges).
    bctx.globalCompositeOperation='lighten';
    bctx.fillStyle=light.lift;
    bctx.fillRect(0,0,outSize,outSize);

    // Clip multiply + lift strictly back to original anti-aliased silhouette.
    bctx.globalCompositeOperation='destination-in';
    bctx.drawImage(rim,0,0);

    // 3. Directional environmental fill + subtle upward ground bounce on lower armor.
    bctx.globalCompositeOperation='source-atop';
    const [rdx,rdy]=light.rimDir;
    const fx0=rdx>=0?outSize:0, fx1=rdx>=0?0:outSize;
    const fy0=rdy<=0?0:outSize, fy1=rdy<=0?outSize:0;
    const dirGrad=bctx.createLinearGradient(fx0,fy0,fx1,fy1);
    dirGrad.addColorStop(0,light.bounce);
    dirGrad.addColorStop(.52,'rgba(0,0,0,0)');
    dirGrad.addColorStop(1,'rgba(8,6,4,0.22)');
    bctx.fillStyle=dirGrad;
    bctx.fillRect(0,0,outSize,outSize);

    const bounceG=bctx.createLinearGradient(0,outSize,0,outSize*.58);
    bounceG.addColorStop(0,light.bounce);
    bounceG.addColorStop(1,'rgba(0,0,0,0)');
    bctx.fillStyle=bounceG;
    bctx.fillRect(0,outSize*.58,outSize,outSize*.42);

    // 4. True silhouette-edge directional rim light (alpha - shifted alpha).
    rctx.globalCompositeOperation='destination-out';
    const scale=outSize/100;
    rctx.drawImage(buf,-rdx*scale*0.85,-rdy*scale*0.85);
    rctx.globalCompositeOperation='source-in';
    rctx.fillStyle=light.rim;
    rctx.fillRect(0,0,outSize,outSize);
    rctx.globalCompositeOperation='source-over';

    bctx.globalCompositeOperation='source-atop';
    bctx.globalAlpha=0.72;
    bctx.drawImage(rim,0,0);

    // 5. Whisper of ground-plane haze wrapping lowest 8% of boots/cloak.
    if (wrapBottom) {
      bctx.globalAlpha=1;
      const hazeG=bctx.createLinearGradient(0,outSize,0,outSize*.85);
      hazeG.addColorStop(0,light.haze);
      hazeG.addColorStop(1,'rgba(0,0,0,0)');
      bctx.fillStyle=hazeG;
      bctx.fillRect(0,outSize*.85,outSize,outSize*.15);
    }
    bctx.restore();
    return buf;
  }

  function drawKnight(ctx,image,x,y,size,tier,equip={}) {
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(size/100,size/100);

    const light=equip.sky && biomeLights[equip.sky];

    // True ground-plane shadows ONLY for full-body standing knights (Battle Arena & Showcase),
    // aligned precisely to measured boot soles: front boot (41, 93.2), back boot (68.5, 89.2).
    if (!equip.heroCrop) {
      const [sdx, sdy] = light ? light.shadowDir : [-6, 2];
      // Layer A: soft directional cast shadow stretching across stone floor away from light
      ctx.save();
      const castX = 50 + sdx * 0.55;
      const castY = 92.5 + sdy * 0.4;
      const castG = ctx.createRadialGradient(castX, castY, 4, castX, castY, 38);
      castG.addColorStop(0, 'rgba(10,7,4,0.46)');
      castG.addColorStop(.58, 'rgba(10,7,4,0.20)');
      castG.addColorStop(1, 'rgba(10,7,4,0)');
      ctx.translate(castX, castY);
      ctx.scale(1.18, 0.21);
      ctx.fillStyle = castG;
      ctx.beginPath(); ctx.arc(0, 0, 38, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // Layer B: tight dark ambient-occlusion contact shadows directly under each boot sole
      for (const [bx, by, rx, ry] of [[41, 93.4, 11.5, 2.8], [68, 89.8, 10.5, 2.5], [22, 86.5, 14, 3.2]]) {
        ctx.save();
        const g = ctx.createRadialGradient(bx, by, 1, bx, by, rx);
        g.addColorStop(0, bx === 22 ? 'rgba(10,7,4,0.24)' : 'rgba(8,5,3,0.72)');
        g.addColorStop(.6, bx === 22 ? 'rgba(10,7,4,0.08)' : 'rgba(8,5,3,0.28)');
        g.addColorStop(1, 'rgba(8,5,3,0)');
        ctx.translate(bx, by);
        ctx.scale(1, ry / rx);
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(0, 0, rx, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
    }

    if (image) {
      const sw=image.width/4, sh=image.height/2;
      const lit=compositeLitSprite((bctx,s)=>{
        bctx.drawImage(image,sw*(tier%4)+1,tier<4?1:sh+1,sw-2,sh-2,0,0,s,s);
      }, light, 320, !equip.heroCrop);
      ctx.drawImage(lit,0,0,lit.width,lit.height,2,2,94,94);
    }
    ctx.restore();
  }
  function portrait(canvas,tier,equip) {
    const size=['fighter','portrait'].includes(canvas.id)?400:240;
    prepare(canvas,size,size,['muhafizlar'],(ctx,image)=>drawKnight(ctx,image,2,2,size*.96,tier,equip));
  }
  function enemy(canvas,index,sky=null) {
    const isArena=canvas.id==='enemy';
    const size=isArena?520:164;
    prepare(canvas,size,size,['efsaneler'],(ctx,sheetImg)=>{
      if (!sheetImg) return;
      const half=sheetImg.width/2;
      if (isArena && sky && biomeLights[sky]) {
        const light=biomeLights[sky];
        // Ground-plane floor shadow: tight under Forest Golem (index 2), softer wider drop below flying/floating bosses
        const grounded=index===2;
        ctx.save();
        const sy=grounded?size*.955:size*.96;
        const rx=grounded?size*.34:size*.28;
        const sg=ctx.createRadialGradient(size*.5,sy,size*.03,size*.5,sy,rx);
        sg.addColorStop(0,grounded?'rgba(10,7,4,0.58)':'rgba(10,7,4,0.34)');
        sg.addColorStop(.6,grounded?'rgba(10,7,4,0.24)':'rgba(10,7,4,0.12)');
        sg.addColorStop(1,'rgba(10,7,4,0)');
        ctx.translate(size*.5,sy);ctx.scale(1,.16);
        ctx.fillStyle=sg;
        ctx.beginPath();ctx.arc(0,0,rx,0,Math.PI*2);ctx.fill();
        ctx.restore();

        // Subtle biome harmonization on the boss (flip rimDir X since boss faces left)
        const bossLight={...light, rimDir:[-light.rimDir[0], light.rimDir[1]]};
        const lit=compositeLitSprite((bctx,s)=>{
          bctx.drawImage(sheetImg,index%2*half,index<2?0:half,half,half,0,0,s,s);
        }, bossLight, 384, grounded);
        ctx.drawImage(lit,0,0,lit.width,lit.height,0,0,size,size);
      } else {
        ctx.drawImage(sheetImg,index%2*half,index<2?0:half,half,half,0,0,size,size);
      }
    });
  }
  document.querySelectorAll('canvas[data-art]').forEach(c=>icon(c,c.dataset.art));
  return {icon,landscape,arena,portrait,preview,enemy};
})();
