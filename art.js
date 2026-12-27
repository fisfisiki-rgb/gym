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
      image.src='assets/'+id+'.webp?v=48';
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
  function landscape(canvas,scene,hero=null,preview=false) {
    const index=Math.max(0,skies.indexOf(scene)), w=preview?400:1240,h=preview?208:310;
    const files=[index<4?'vadiler':'ufuklar'];
    if (hero) files.push('muhafizlar');
    prepare(canvas,w,h,files,(ctx,sky,knights)=>{
      if (sky) {
        const sh=sky.height/4, sw=(sh-5)*w/h;
        ctx.drawImage(sky,(sky.width-sw)*.82,sh*(index%4)+2.5,sw,sh-5,0,0,w,h);
      }
      if (!hero) return;
      const ground=ctx.createLinearGradient(0,h*.74,0,h);
      ground.addColorStop(0,'rgba(22,16,10,0)');
      ground.addColorStop(1,'rgba(22,16,10,0.28)');
      ctx.fillStyle=ground;
      ctx.fillRect(0,h*.74,w,h*.26);
      const size=h*.72;
      drawKnight(ctx,knights,w*hero.x-size*.5,h-size-h*.02,size,hero.tier,hero.equip);
    });
  }
  const preview=(canvas,scene)=>landscape(canvas,scene,null,true);

  function drawKnight(ctx,image,x,y,size,tier,equip={}) {
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(size/100,size/100);

    // Imperial golden radiance behind the helmet when crowned or Emperor rank.
    if (equip.head || equip.rank>=12) {
      const halo=ctx.createRadialGradient(51,22,4,51,22,30);
      halo.addColorStop(0,'rgba(255,226,130,0.55)');
      halo.addColorStop(.55,'rgba(232,175,46,0.20)');
      halo.addColorStop(1,'rgba(232,175,46,0)');
      ctx.fillStyle=halo;
      ctx.beginPath();ctx.arc(51,22,30,0,Math.PI*2);ctx.fill();
    }

    // Soft grounded contact shadow beneath both boots.
    const shadow=ctx.createRadialGradient(51,95,4,51,95,33);
    shadow.addColorStop(0,'rgba(20,14,8,0.44)');
    shadow.addColorStop(.65,'rgba(20,14,8,0.18)');
    shadow.addColorStop(1,'rgba(20,14,8,0)');
    ctx.save();
    ctx.translate(51,95);ctx.scale(1,.18);
    ctx.fillStyle=shadow;
    ctx.beginPath();ctx.arc(0,0,33,0,Math.PI*2);ctx.fill();
    ctx.restore();

    if (image) {
      const w=image.width/4,h=image.height/2;
      ctx.drawImage(image,w*(tier%4)+1,tier<4?1:h+1,w-2,h-2,2,2,94,94);
    }

    // Painterly translucent frost-ward shimmer when Frost Shield is equipped.
    if (equip.shield) {
      ctx.save();
      const ward=ctx.createLinearGradient(14,28,36,80);
      ward.addColorStop(0,'rgba(176,232,255,0.68)');
      ward.addColorStop(.55,'rgba(98,186,236,0.34)');
      ward.addColorStop(1,'rgba(176,232,255,0)');
      ctx.strokeStyle=ward;
      ctx.lineWidth=2.6;
      ctx.lineCap='round';
      ctx.beginPath();
      ctx.moveTo(26,28);
      ctx.quadraticCurveTo(10,54,26,80);
      ctx.stroke();
      ctx.strokeStyle='rgba(235,249,255,0.52)';
      ctx.lineWidth=1;
      ctx.beginPath();
      ctx.moveTo(29,34);
      ctx.quadraticCurveTo(17,54,29,74);
      ctx.stroke();
      ctx.restore();
    }

    // Subtle forged-blade or battle-weapon casting radiance at the knight's gauntlet.
    const castColor = equip.inBattle && equip.hand
      ? (equip.hand.c1 || equip.hand.glow || '#f5c84e')
      : equip.blade === 'dragon' ? '#ff7a3d'
      : equip.blade === 'iron' ? '#c8daf0'
      : null;
    if (castColor) {
      ctx.save();
      ctx.globalCompositeOperation='screen';
      ctx.globalAlpha=.68;
      const glow=ctx.createRadialGradient(74,56,1,74,56,11.5);
      glow.addColorStop(0,'rgba(255,248,224,0.82)');
      glow.addColorStop(.4,castColor);
      glow.addColorStop(1,'rgba(0,0,0,0)');
      ctx.fillStyle=glow;
      ctx.beginPath();ctx.arc(74,56,11.5,0,Math.PI*2);ctx.fill();
      ctx.restore();
    }

    // Refined imperial star-glint above helmet crest (stays cleanly inside canvas).
    if (equip.head || equip.rank>=12) {
      ctx.save();
      ctx.translate(51,7.5);
      ctx.fillStyle='#ffe89c';
      ctx.beginPath();
      ctx.moveTo(0,-4.5);ctx.lineTo(1.1,-1.1);ctx.lineTo(4.5,0);ctx.lineTo(1.1,1.1);
      ctx.lineTo(0,4.5);ctx.lineTo(-1.1,1.1);ctx.lineTo(-4.5,0);ctx.lineTo(-1.1,-1.1);
      ctx.closePath();ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }
  function portrait(canvas,tier,equip) {
    const size=['fighter','portrait'].includes(canvas.id)?400:240;
    prepare(canvas,size,size,['muhafizlar'],(ctx,image)=>drawKnight(ctx,image,2,2,size*.96,tier,equip));
  }
  function enemy(canvas,index) {
    const size=canvas.id==='enemy'?520:164;
    prepare(canvas,size,size,['efsaneler'],(ctx,sheet)=>{
      if (!sheet) return;
      const half=sheet.width/2;
      ctx.drawImage(sheet,index%2*half,index<2?0:half,half,half,0,0,size,size);
    });
  }
  document.querySelectorAll('canvas[data-art]').forEach(c=>icon(c,c.dataset.art));
  return {icon,landscape,portrait,preview,enemy};
})();
