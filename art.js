// Small, original pixel sprites. Each letter is one square on the source grid.
const pixelArt = (() => {
  const palette = {
    k:'#17142e', w:'#fffae6', a:'#d6edff', s:'#8195c9', n:'#4d568c',
    y:'#ffe35b', o:'#f49b30', b:'#ad5229', d:'#722f39', r:'#ff5147',
    p:'#ff99ac', v:'#8751ce', l:'#c49aff', f:'#6540ac', m:'#ffdaff',
    c:'#59e8ff', t:'#338afd', u:'#2750bd', g:'#9eeb65', h:'#39b879', j:'#217360',
    q:'#4a1830', i:'#756c9e', x:'#443c66', z:'#292341',
    E:'#ffd7b5', S:'#df9f78', N:'#1c2f61', B:'#36559c', R:'#c92842', W:'#f7f3e8', K:'#141224'
  };
  const sprites = {
    crown:['...............','.......y.......','..y...ywy...y..','.ywy..oyo..ywy.','.oyo..oyo..oyo.','..oyyyoyoyyyo..','..oyyyyyyyyyo..','..oyyyrpryyyo..','..oyyyrrryyyo..','..ooooooooooo..','..ywwyyyyyyyy..','..obbbbbbbbbo..','...............','...............','...............'],
    inferno:['.............yo','............ywo','...........ywoo','..........ywro.','.........ywor..','........ywor...','...r...ywor....','...or.ywor.....','....oyyoo......','.....oyoor.....','....bb.oor.....','...bo...r......','..bo...........','.yo............','...............'],
    heart:['..rrr...rrr..','.rpppr.rrrrr.','rpwwprrrrrrrr','rpwprrrrrrrrr','rprrrrrrrrrrr','rrrrrrrrrrrrd','.rrrrrrrrrrd.','..rrrrrrrrd..','...rrrrrrd...','....rrrrd....','.....rrd.....','......d......','.............'],
    shield:['.............','..cccccccccc.','.cwwccccccct.','.cwccccccctt.','.cwccwcccctt.','.cwccwwccctt.','.cwccwcccctt.','..cccccccct..','..ccccccccu..','...ccccccu...','....ccccu....','.....ccu.....','......u......'],
    bolt:['.......yyyo..','......yyyo...','.....yyyo....','....yyyo.....','...yyyo......','..yyyyyyyyyo.','.oooooooooo..','.....oyyyo...','....oyyyo....','...oyyyo.....','..oyyo.......','.oyo.........','.o...........'],
    jewel:['.............','...mmmmmmm...','..mllmlvvlm..','.mlvmlmlvvlm.','mmmmmmlmmmmmm','fllvlmmmlvvvf','.flvlmmlvvvf.','..flvmlvvvf..','...flmlvvf...','....fmlvf....','.....flf.....','......f......','.............'],
    coin:[
      '...oooooo...','..oyyyyyyo..','.oywwyyyyyo.','oywyooyyyoyo','oyyoyyyoyoyo',
      'oyyoyyyoyoyo','oyyoyyyoyoyo','oyyoyyyoyoyo','oyyyoooyyoyo','.oyyyyyyyob.',
      '..ooooooob..','...bbbbbb...'
    ],
    sword:[
      '............aaw','...........awwa','..........awwas','.........awwas.','........awwas..',
      '.......awwas...','..oy..awwas....','..oyyawwas.....','...oyyyas......','....oyyyyo.....',
      '....vnoyyyo....','...lv..ooy.....','oylv...........','yyo............','.o.............'
    ],
    chest:[
      '...............','..ooooooooooo..','.oyybbbbbbbyyo.','.oyorrrrrrroyo.','.oyobbbbbbboyo.',
      '.oyodddddddoyo.','.yyyyyyyyyyyyy.','.bbbbbbyoybbbb.','.oyodbykybdoyo.','.oyobbyyybboyo.',
      '.oyorbbbbbroyo.','.oyobbbbbbboyo.','.oyyyyyyyyyyyo.','..dd.......dd..','...............'
    ],
    star:[
      '.......y.......','......ywy......','.....oywyo.....','.....oyyyo.....','....oyyyyyo....',
      'yyyyywwyyyyyyyy','oyyyyyyyyyyyyo.','.oyyyyyyyyyyo..','..oyyyyyyyyo...','...oyyyyyyo....',
      '...oyyyyyyo....','..oyyyoyyyyo...','..oyoo.oooyo...','..oo.....ooo...','.o..........o..'
    ],
    flag:['..y.......','..syrrrr..','..srrroorr','..srrroorr','..srrroorr','..s...rrrr','..s.......','..s.......','..s.......','.nnn......'],
    fire:['.....o....','....oy....','....oyo...','..o.ryor..','..royyoro.','.rooyyoyr.','.roywwyor.','.roywwyor.','..royyyr..','...rrro...'],
    water:[
      '.....aaaaa.....','.....asssa.....','......ana......','.....aaasa.....','....awaassa....',
      '....awcctts....','....awcccts....','....awcttts....','....aaawaaa....','....accccta....',
      '....awcttta....','....actttua....','....attuuua....','.....aaaaa.....','...............'
    ],
    book:[
      '...............','....jjjjjjjjj..','...hggggggggh..','..hghhhhhhhjh..','..hghhhyyhhjh..',
      '..hghhhhhhhjh..','..hghhhhhhhjh..','..hghhhhhhhjh..','..hghhhhhhhjh..','..hghhhhhhhjh..',
      '..hjjjjjjjjjj..','..jwwwrrwwwws..','..jaaarraaaas..','...jjjrrjjjjj..','......r........'
    ],
    potion:[
      '.....ooooo.....','.....yooob.....','....awwwaaa....','.....awasa.....','.....aw.sa.....',
      '....aw...sa....','...aw.lvvvsa...','..awvlmlvvvsa..','..awlllvvffsa..','..awllvvvvfsa..',
      '..alvvvlvffsa..','..asvvvfffvsa..','...asfffffsa...','....aaaaaaa....','...............'
    ],
    gym:[
      '...............','...............','...ss.....ss...','...aa.....aa...','.ssas.....sass.',
      '.aaas.....saaa.','saasnwwwwwnaaas','saasnaaaaanasas','naasnnnnnnnasan',
      '.sssn.....nsss.','.nnsn.....nsnn.','...sn.....ns...','...nn.....nn...','...............','...............'
    ],
    shoes:[
      '...............','..yyyo.........','..oyyyo........','..orrry........','..orrraw.......',
      '..orrrooy......','..oyrrrawa.....','..ooyrrrooy....','..ooryrrrawa...','..oyrroyrrrroo.',
      '..oyyrryyyyyyo.','..wwwwwwwwwwww.','..ssssssssssss.','...............','...............'
    ],
    moon:[
      '.....yyyy......','....yyyo.......','...yyyo.....w..','..yyyo.....wyw.','..ywyo......w..',
      '.yywyo.........','.yyyyyo........','.yyyyyyo.......','.oyyyyyyoo.....','..oyyyyyyyoooy.',
      '..oyyyyyyyyyo..','...ooyyyyyyo...','.....oooooo....','...............','...............'
    ],
    sling:[
      '...............','..b.........b..','.bob..aaa..bob.','.bob.awsaa.bob.','..ob.assna.ob..',
      '..ob..nnn..ob..','...ob.....ob...','...obobobobo...','....obbbbbo....','.....obobo.....',
      '......obo......','......obo......','......obo......','......odo......','...............'
    ],
    bow:[
      '..........aa...','........boawa..','......bo..a.s..','.....bo...s.a..','....bo....s..a.',
      '...bo.....s..y.','...bo..aaas.yy.','...bo.awwwo.y..','...bo..aaas.y..','...bo.....s..a.',
      '....bo....s.a..','.....bo...s.a..','......bo..a....','........bo.....','...............'
    ],
    axe:[
      '...............','....aaa.aaa....','...awwakawaa...','..awwasksawaa..','..awwsnknswaa..',
      '..asssnknsaa...','...nn.obo.nn...','......obo......','......obo......','......obo......',
      '......obo......','......obo......','......odo......','......oko......','...............'
    ],
    bomb:[
      '...........wy..','..........ywor.','.........o..r..','.......ooo.....','.....kkknnkk...',
      '....kzznnaank..','...kzznaaannzk.','..kzznaaannnzzk','..kzznannnnnzzk','..kzzzznnnnzzzk',
      '...kzzzznnzzzk.','...kzzzzzzzzzk.','....kzzzzzzzk..','.....kkkkkkk...','...............'
    ],
    trident:[
      '.......w.......','..c...wcw...c..','.cwc..ctc..cwc.','.ctc..ctc..ctc.','.ctc..ctc..ctc.',
      '..ctcctctcctc..','...ttttutttt...','.....uutu......','......utu......','......utu......',
      '......utu......','......utu......','......uuu......','......uuu......','...............'
    ],
    hammer:[
      '...............','..ssyyyyyyyss..','.saawwwwwwwaas.','.saayyyyyyyaas.','.snnoooooonnns.',
      '..ssnnobonnss..','......obo......','......obo......','......obo......','......obo......',
      '......obo......','......obo......','......oyo......','......obo......','...............'
    ],
    orb:[
      '...............','.....vvvvv.....','...vvlllllrv...','..vlwwwwmlvvv..','.vllwmmmlvlvvf.','.vllmllvlvvfff.',
      '.vllvvvvvvffff.','.vllvvvvfffffq.','..vlvvvfffffq..','...vvfffffqq...','....qqqqqqq....',
      '....oyyyyyo....','...obbbbbbbo...','...............','...............'
    ],
    meteor:[
      '............yr.','..........ywor.','........yworr..','......yworrro..','....kbyworrr...',
      '...kdbddyyoo...','..kddbdbdrroo..','.kddbbddbbbro..','.kdbbbddbbddk..','.kddbdddqdddk..',
      '..kddddddqqk...','...kkddddkk....','.....kkkk......','...............','...............'
    ],
    wand:[
      '...........y...','..........ywy..','........yywwwyy','.........ywwwo.','.........oyyyo.',
      '........ooy.yo.','.......obbo..o.','......obbo.....','.....obbo......','....obbo.......',
      '...obbo........','..obbo.........','.obdo..........','.kdk...........','...............'
    ]
  };

  function paint(ctx, rows, x, y, swaps) {
    rows.forEach((row,j) => [...row].forEach((key,i) => {
      const mapped=swaps?.[key]||key;
      if (!palette[mapped]) return;
      ctx.fillStyle=palette[mapped];
      ctx.fillRect(x+i,y+j,1,1);
    }));
  }
  function icon(canvas, name, swaps) {
    const rows=sprites[name];
    canvas.width=canvas.height=rows.length;
    paint(canvas.getContext('2d'),rows,0,0,swaps);
  }
  // Each scene recolors the same valley. Extra shapes are listed at the end.
  const scenes = {
    dusk:{sky:['#352979','#7351be','#be70cb','#ff9b94','#ffcf87','#ef8fb4'],star:'#fff3c5',flare:'#ffe8f7aa',
      glow:['#ffda88ae','#ffbc7200'],sun:['#fff9ce','#ffe59c'],cloud:['#fc95ba66','#ffc6a37a','#ffc4a789'],
      far:['#9263b4','#e994c3'],mid:['#604898','#9564bc'],lake:['#aa77be','#db8fbc','#ffcd98'],
      wall:['#493881','#c378a5','#392868','#382762','#ffd39d'],keep:['#3e307a','#ffb69a'],flag:['#34265f','#ff627b'],
      near:['#392e72','#715095'],trees:['#282657','#2c255a','#191a40','#20204b','#22224f'],
      ground:['#17172f','#30254b','#23525b','#399572','#90ce65','#63b968','#ffcc65','#ff91b1','#44305f']},
    night:{sky:['#060922','#0c1340','#152460','#213b80','#325a9c','#4577ad'],star:'#f4f7ff',flare:'#cfe0ffcc',
      glow:['#a9c8ff80','#7ea6ff00'],sun:['#fbfcff','#d5def8'],cloud:['#5570b84d','#8ba6dc66','#7d99d466'],
      far:['#2a3d78','#5b78bb'],mid:['#1d2b5e','#3b5296'],lake:['#2d4f8e','#86aee8','#e8f0ff'],
      wall:['#1a2350','#5873b5','#111843','#10163c','#ffe08a'],keep:['#161e47','#ffe08a'],flag:['#10163c','#ff627b'],
      near:['#131c44','#33477f'],trees:['#0f1838','#111b41','#080e26','#0b1230','#0c1535'],
      ground:['#090e22','#182042','#123b4b','#1e6b68','#46ab86','#328d74','#a5d6ff','#cbaaff','#27325e'],
      craters:'#b3c0e6',specks:['#eaff9c',26]},
    snow:{sky:['#33498a','#5d7fbd','#90b0dc','#bcd3ec','#e6e8f2','#f7dfd9'],star:'#ffffff',flare:'#ffffffaa',
      glow:['#ffffffb0','#ffffff00'],sun:['#ffffff','#fff4e2'],cloud:['#ffffff59','#ffffff8c','#ffffff80'],
      far:['#8ca6cf','#ffffff'],mid:['#627eb0','#eaf2ff'],lake:['#bfd9ee','#ffffff','#9cc2e0'],
      wall:['#4a5c8c','#a4bbe0','#f4f8ff','#dfe9f8','#ffcf8f'],keep:['#415382','#ffcf8f'],flag:['#33446f','#ff627b'],
      near:['#3f5587','#cfdef4'],trees:['#2e4770','#334c78','#1b2d4e','#203558','#243a60'],cap:'#f3f8ff',
      ground:['#26345c','#3c4f80','#a4bce0','#dce9fa','#ffffff','#ffffff','#ff6f7f','#ffffff','#566ca2'],
      specks:['#ffffff',150]},
    spring:{sky:['#5f9ae6','#86bbf2','#b3d9f8','#f6dcea','#ffd0dd','#ffe7d3'],star:'#ffffff',flare:'#ffffff99',
      glow:['#fff6cfd0','#fff2c000'],sun:['#fffdf0','#fff0ba'],cloud:['#ffffff80','#ffffffb0','#ffffff99'],
      far:['#9fb9e6','#e3eefe'],mid:['#7cabb9','#bfe0d2'],lake:['#8cc9ee','#ffffff','#ffd2e2'],
      wall:['#e2d6ee','#ffffff','#d6628d','#b54a76','#775b9b'],keep:['#d9cbe8','#775b9b'],flag:['#7a5478','#ff5f7e'],
      near:['#5a9a83','#a3d9a6'],trees:['#ee93b8','#f4a8c6','#c95f8e','#e07ba6','#f090b8'],blossom:'#ffd9e7',
      ground:['#33472f','#5b4937','#3c8b50','#66bd5c','#bdec6c','#58ac52','#ff8fb7','#ffffff','#7a6148'],
      specks:['#ffd0e0',80]},
    ember:{sky:['#170a1c','#381127','#6e1d2c','#ab392b','#e2682d','#ffb34d'],star:'#ffcf9a',flare:'#ffb07a88',
      glow:['#ff8a3ac0','#ff6a2000'],cloud:['#2a122466','#6b2c3266','#8f3e3566'],
      far:['#5d2335','#ae4a3b'],mid:['#401929','#7e3131'],lake:['#de4f1d','#ffd34f','#ff8c2c'],
      wall:['#251424','#96403a','#150b18','#130a16','#ffc23d'],keep:['#1f1120','#ffb52e'],flag:['#0f0812','#ffb52e'],
      near:['#2c1221','#632833'],trees:['#1d0e1b','#220f1f','#0f070f','#130914','#170b17'],
      ground:['#120912','#2b1521','#3d1d24','#64302a','#ea6a2c','#8a3b2a','#ffb52e','#ff6f2c','#46212c'],
      volcano:['#33152a','#7a2f33','#ffd34f','#f0591f'],specks:['#ffb550',70]},
    aurora:{sky:['#060d24','#0a1938','#0e2c52','#154a68','#1e7076','#32958a'],star:'#f4fffa',flare:'#b9ffe8aa',
      glow:['#69ffca66','#69ffca00'],sun:['#f0fff8','#b8f5e0'],cloud:['#315b7844','#68b8b055','#4c969c55'],
      far:['#1b3559','#4ca09d'],mid:['#142848','#31757c'],lake:['#1d5568','#6bf4c8','#b794ff'],
      wall:['#182a4c','#5db0b8','#111e39','#0f1a33','#a8ffdf'],keep:['#142342','#a8ffdf'],flag:['#0d1830','#70ffd0'],
      near:['#11203c','#2e5c78'],trees:['#0c1a32','#10213c','#071122','#0a162b','#0c1931'],cap:'#b8f8eb',
      ground:['#081224','#142846','#1b4f62','#2e867c','#6ce6b8','#3da68e','#9efce0','#d4b5ff','#1e3758'],
      aurora:['#54ffbe66','#8e7dff55','#7afff044'],specks:['#b2ffe6',65]},
    sakura:{sky:['#160f30','#2b1b52','#4b2a72','#7e448e','#bf6fa3','#f4a6be'],star:'#fff6fb',flare:'#ffd7eeaa',
      glow:['#ffe4f588','#ffb8df00'],sun:['#fff8fc','#ffdcee'],cloud:['#8a528a55','#e89bc077','#d98bb266'],
      far:['#482d68','#b06ea2'],mid:['#332152','#80508c'],lake:['#5c3d7a','#f4a9cb','#ffe4f2'],
      wall:['#2f1f4c','#d28eb8','#5e2c5d','#482048','#ffdf91'],keep:['#2a1b45','#ffdf91'],flag:['#201336','#ff77a8'],
      near:['#291c44','#69427c'],trees:['#e68bb2','#f4a7c8','#b55884','#d475a0','#eb96bc'],blossom:'#ffe0ee',
      ground:['#18112b','#302045','#2c4a52','#4b8c76','#96d68c','#5cb07c','#ffb3d4','#ffe49e','#48305e'],
      craters:'#e8c6dc',specks:['#ffc7e0',95]}
  };
  function landscape(canvas,scene='dusk',tier=null) {
    const ctx=canvas.getContext('2d');
    const c=scenes[scene] || scenes.dusk;
    let seed=7385;
    function rand(n) {
      seed=seed*16807%2147483647;
      return Math.floor(seed/2147483647*n);
    }
    function rect(x,y,w,h,color) {
      ctx.fillStyle=color;
      ctx.fillRect(x,y,w,h);
    }
    // Dusk, stars, distant clouds and a low sun
    const sky=ctx.createLinearGradient(0,0,0,75);
    c.sky.forEach((color,i)=>sky.addColorStop(i/5,color));
    rect(0,0,384,96,sky);
    if (c.aurora) for(let x=0;x<384;x+=2){
      const y=11+Math.round(Math.sin(x/26)*7+Math.cos(x/14)*3);
      rect(x,y,2,18,c.aurora[0]);
      rect(x,y+5,2,13,c.aurora[1]);
      rect(x,y+12,2,8,c.aurora[2]);
    }
    for(let i=0;i<135;i++){
      const x=rand(384),y=rand(38);
      if(i%13===0) {rect(x-1,y,3,1,c.flare);rect(x,y-1,1,3,c.flare)}
      rect(x,y,1,1,c.star);
    }
    const glow=ctx.createRadialGradient(254,42,8,254,42,51);
    glow.addColorStop(0,c.glow[0]);glow.addColorStop(1,c.glow[1]);
    rect(190,0,130,90,glow);
    if (c.sun) for(let dy=-14;dy<=14;dy++){
      const dx=Math.round(Math.sqrt(205-dy*dy));
      rect(254-dx,42+dy,2*dx+1,1,c.sun[dy<4?0:1]);
    }
    if (c.craters) [[247,35,4,3],[258,40,3,2],[250,46,5,3],[262,33,2,2],[244,42,2,2]].forEach(r=>rect(...r,c.craters));
    if (c.volcano) for(let y=27;y<80;y++){
      const half=Math.round(5+(y-27)*.95);
      rect(254-half,y,half*2+1,1,c.volcano[0]);
      rect(254-half,y,Math.max(1,Math.round(half*.35)),1,c.volcano[1]);
      if(y<29) rect(254-half+1,y,half*2-1,1,c.volcano[2]);
      else if(y<62) {
        const x=254+Math.round(Math.sin(y/3)*2);
        rect(x-1,y,y<48?3:2,1,c.volcano[3]);rect(x,y,1,1,c.volcano[2]);
        if(y>38) rect(x+Math.round((y-38)*.4)+2,y,1,1,c.volcano[3]);
      }
    }
    for(let i=0;i<19;i++){
      const x=rand(380), y=10+rand(34);
      const w=9+rand(28);
      for(let j=0;j<6;j++) rect(x+rand(w),y-rand(4),4+rand(16),4,c.cloud[0]);
      rect(x,y+3,w+9,1,c.cloud[1]);
      rect(x-10,y+5,13,1,c.cloud[2]);
    }
    // Layered ridgelines
    function ridge(points,color,light) {
      let noise=0;
      for(let i=1;i<points.length;i++) {
        const [x0,y0]=points[i-1], [x1,y1]=points[i];
        for(let x=x0;x<x1;x++){
          noise=noise*.7+rand(3)-1;
          const y=Math.round(y0+(y1-y0)*(x-x0)/(x1-x0)+noise);
          rect(x,y,1,96-y,color);
          if(y0>y1) rect(x,y,1,rand(5),light);
        }
      }
    }
    ridge([[0,55],[129,45],[171,54],[205,31],[228,54],[236,49],[257,63],[299,38],[323,55],[358,34],[384,50]],...c.far);
    ridge([[0,46],[130,55],[178,39],[220,65],[232,57],[269,71],[312,47],[336,53],[379,31],[384,36]],...c.mid);
    rect(165,68,176,18,c.lake[0]);
    for(let i=0;i<140;i++)rect(179+rand(149),68+rand(16),rand(9),1,c.lake[i%3?1:2]);
    function tower(x,y,w,roof) {
      rect(x,y,w,68-y,c.wall[0]);rect(x,y,2,66-y,c.wall[1]);
      for(let k=0;k<roof;k++){
        const dx=Math.floor((k+1)*(w+2)/roof/2);
        rect(x+(w>>1)-dx,y-roof+k,dx*2+1,1,c.wall[2]);
      }
      rect(x-1,y,w+2,2,c.wall[3]);
      for(let j=y+4;j<60;j+=6)rect(x+(w>>1),j,1,2,c.wall[4]);
    }
    tower(285,44,7,10);tower(304,37,7,11);tower(293,32,9,14);
    rect(297,12,1,8,c.flag[0]);rect(298,12,6,3,c.flag[1]);rect(303,13,3,2,c.flag[1]);
    rect(282,50,33,13,c.keep[0]);
    for(let i=282;i<315;i+=4) {rect(i,48,2,3,c.keep[0]);rect(i,53,1,2,c.keep[1])}
    tower(279,48,5,8);tower(311,45,5,8);
    ridge([[0,58],[168,54],[212,64],[241,78],[279,58],[318,52],[328,44],[361,49],[384,25]],...c.near);
    function pine(x,y,h,color) {
      if (c.blossom) return blossom(x,y,h,color);
      rect(x,y-h,1,h,color);
      for(let j=2;j<h-2;j++){
        const w=Math.floor((j+3)/5)-(j%5===1?1:0);
        rect(x-w,y-h+j,2*w+1,1,color);
        if(c.cap && j%5===2) rect(x-w,y-h+j,Math.max(1,w),1,c.cap);
      }
    }
    function blossom(x,y,h,color) {
      const r=Math.max(3,Math.round(Math.min(h*.36,17))), top=y-h+r;
      rect(x-(h>30?1:0),top,h>30?3:1,h-r,'#6b4358');
      for(let dy=-r;dy<=r;dy++){
        const w=Math.round(Math.sqrt(r*r-dy*dy)*1.15)-(dy%3===0?1:0);
        rect(x-w,top+dy,2*w+1,1,color);
      }
      for(let k=0;k<r*2;k++){
        const dx=(k*37+k*k*3)%(r*2-1)-r+1, dy=(k*k*7+k*11)%(r*2-2)-r+1;
        if(dx*dx+dy*dy<r*r) rect(x+dx,top+dy,h>30?2:1,1,c.blossom);
      }
    }
    for(let x=275;x<384;x+=2+rand(4)) pine(x,72-Math.floor((x-275)/6),7+rand(13),c.trees[0]);
    for(let i=0;i<24;i++)pine(120+rand(92),81,14+rand(21),c.trees[1]);
    pine(378,75,70,c.trees[2]);pine(365,76,50,c.trees[3]);pine(354,73,36,c.trees[4]);
    // The grassy ledge
    const g=c.ground;
    for(let x=0;x<384;x++){
      const y=Math.round(76+Math.sin(x/19)*3+Math.cos(x/8)*1.3);
      rect(x,y,1,26,g[0]);rect(x,y,1,5+rand(9),g[1]);
      rect(x,y,1,4+rand(4),g[2]);rect(x,y-rand(3),1,3+rand(2),g[3]);
      rect(x,y-rand(3),1,1+rand(2),g[4]);
      if(rand(7)===1){rect(x,y-5,1,5,g[5]);rect(x,y-5,2,2,g[rand(2)?6:7])}
      if(rand(3)===1)rect(x,y+8+rand(9),2,2,g[8]);
    }
    if (c.specks) for(let i=0;i<c.specks[1];i++){
      const x=rand(384), y=scene==='night'?56+rand(28):rand(84), big=rand(5)===0;
      rect(x,y,big?2:1,big&&scene!=='spring'?2:1,c.specks[0]);
    }
    if (tier!==null) knight(ctx,309,46,tier);
  }
  function knight(ctx,x,y,tier,equip={},phase=0) {
    const rank = Number.isInteger(equip.rank) ? equip.rank : 0;
    const rows = [
      '...............................',
      '.............KKKKK.............',
      '..........KKKKKKKKKKK..........',
      '........KKKBBBBBBBBBKKK........',
      '.......KKBBBBBBBBBBBBKKK.......',
      '......KKBBBBBBtWrBBBBBKKK......',
      '......KKBBBBBBtWrBBBBBKKK......',
      '.......KKKBBBBBBBBBBBKKK.......',
      '........KKKKKKKKKKKKKKKK.......',
      '..........KbbbbbbbbbbK.........',
      '..........KEEEEEEEEEbK.........',
      '..........KEEKEEEEKEbK.........',
      '..........KEEEEEEEEEbK.........',
      '..........KESEEEEEESbK.........',
      '...........KSEEEEEESK..........',
      '...........KKKKKKKKKK..........',
      '........KKRRRRRRRRRRRRKK.......',
      '.......KBBNNWWWWWWWWNNBBK......',
      '......KBBNNWWWyWWyWWNNBBK..ak..',
      '.....KBBNNNWWWWWWWWWWNNNBK.kawk',
      '.....KBRNNNWWWyWWyWWWNNRBKkawk.',
      '......KKNNNWWWWWWWWWWNNKKkawk..',
      '.......KNNWWWyWWyWWyWWNNoywk...',
      '.......KWWWWWWWWWWWWWWWWyyo....',
      '.......KRRRRRRRRRRRRRRRRkko....',
      '........KNNNNK....KNNNNK.......',
      '........KKKKKK....KKKKKK.......',
      '........KKKKKK....KKKKKK.......'
    ];
    const customHand=Boolean(equip.hand||equip.blade);
    if (customHand) {
      rows[18]='......KBBNNWWWyWWyWWNNBBK......';
      rows[19]='.....KBBNNNWWWWWWWWWWNNNBK.....';
      rows[20]='.....KBRNNNWWWyWWyWWWNNRBK.....';
      rows[21]='......KKNNNWWWWWWWWWWNNKK......';
      rows[22]='.......KNNWWWyWWyWWyWWNNK......';
      rows[23]='.......KWWWWWWWWWWWWWWWWK......';
      rows[24]='.......KRRRRRRRRRRRRRRRRK......';
    }
    if (phase===1 || phase===2) {
      rows.splice(24,0,rows[23]);
      y--;
    }
    if (phase===3 && !customHand) {
      rows[20]=rows[20].replace('RBKk','RB.k');
    }
    // Flowing general/marshal/emperor cape behind Napoleon
    if (rank>=12) {
      paint(ctx,[
        '.KKKKKK..',
        'KRRRRRRK.',
        'KRRRRRWRK',
        'KRRRRRWRK',
        'KRRRRRWRK',
        'KRRRRRWRK',
        'KRRRRRWRK',
        'KWWWWWWRK',
        '.KKKKKKK.'
      ],x+1,y+16);
    } else if (rank>=6) {
      const cape = rank>=10 ? 'R' : 'N';
      paint(ctx,[
        '..KKKK..',
        '.K'+cape+cape+cape+cape+'K.',
        'K'+cape+cape+cape+cape+cape+'K',
        'K'+cape+cape+cape+cape+cape+'K',
        'K'+cape+cape+cape+cape+cape+'K',
        '.K'+cape+cape+cape+cape+'K',
        '..KKKK..'
      ],x+2,y+17);
    }
    paint(ctx,rows,x,y);
    // Subtle gold epaulets from Yüzbaşı+
    if (rank>=2) {
      paint(ctx,['yyy','owo'],x+7,y+17);
      paint(ctx,['yyy','owo'],x+21,y+17);
    }
    // Gold bicorne brim trim from Yarbay+
    if (rank>=4) {
      paint(ctx,['yyyyyyyyyyyy'],x+9,y+7);
    }
    // Gold waist sash buckle from Tuğgeneral+
    if (rank>=6) {
      paint(ctx,['yyyy'],x+13,y+24);
    }
    // Plumed bicorne crest from Korgeneral+
    if (rank>=8) {
      paint(ctx,['..W..','.rWt.','..W..'],x+13,y-2);
    }
    // Marshal chest braids from Mareşal+
    if (rank>=10) {
      paint(ctx,['y..y','y..y'],x+12,y+18);
    }
    // Imperial scarlet consul/emperor trim
    if (rank>=11) {
      paint(ctx,['RRRR','RyyR'],x+13,y+16);
    }
    // Emperor golden laurel crown above the bicorne
    if (rank>=12) {
      paint(ctx,[
        '..y...y...y..',
        '.ywy.ywy.ywy.',
        '..yyyyyyyyy..',
        '..oyyyyyyyo..'
      ],x+9,y-3);
    }
    if (equip.hand && sprites[equip.hand.icon]) {
      paint(ctx,sprites[equip.hand.icon],x+21,y+11,equip.hand.swap);
      if (equip.hand.c1) {
        ctx.fillStyle=equip.hand.c2||'#ffffff';
        ctx.fillRect(x+34,y+10,1,1);
        ctx.fillStyle=equip.hand.c1;
        ctx.fillRect(x+33,y+10,1,1);
        ctx.fillRect(x+34,y+11,1,1);
      }
    } else if (equip.blade) {
      paint(ctx,sprites[equip.blade==='dragon'?'inferno':'sword'],x+21,y+11);
    }
    if(equip.shield) paint(ctx,sprites.shield,x+4,y+16);
    if(equip.head && rank<12) paint(ctx,sprites.crown,x+8,y-3);
  }
  function portrait(canvas,tier,equip) {
    canvas.width=42;
    canvas.height=38;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle='#16132a';
    ctx.fillRect(8,32,22,2);
    knight(ctx,4,5,tier,equip);
  }
  function preview(canvas,scene) {
    const full = document.createElement('canvas');
    full.width=384;
    full.height=96;
    landscape(full,scene);
    canvas.width=150;
    canvas.height=78;
    canvas.getContext('2d').drawImage(full,-218,-10);
  }

  document.querySelectorAll('[data-art]').forEach(c=>icon(c,c.dataset.art));
  return {icon,landscape,portrait,preview,knight};
})();
