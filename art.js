// Small, original pixel sprites. Each letter is one square on the source grid.
const pixelArt = (() => {
  const palette = {
    k:'#17142e', w:'#fffae6', a:'#d6edff', s:'#8195c9', n:'#4d568c',
    y:'#ffe35b', o:'#f49b30', b:'#ad5229', d:'#722f39', r:'#ff5147',
    p:'#ff99ac', v:'#8751ce', l:'#c49aff', f:'#6540ac', m:'#ffdaff',
    c:'#59e8ff', t:'#338afd', u:'#2750bd', g:'#9eeb65', h:'#39b879', j:'#217360'
  };
  const sprites = {
    heart:['..rrr...rrr..','.rpppr.rrrrr.','rpwwprrrrrrrr','rpwprrrrrrrrr','rprrrrrrrrrrr','rrrrrrrrrrrrd','.rrrrrrrrrrd.','..rrrrrrrrd..','...rrrrrrd...','....rrrrd....','.....rrd.....','......d......','.............'],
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
    ]
  };

  function paint(ctx, rows, x, y) {
    rows.forEach((row,j) => [...row].forEach((key,i) => {
      if (!palette[key]) return;
      ctx.fillStyle=palette[key];
      ctx.fillRect(x+i,y+j,1,1);
    }));
  }
  function icon(canvas, name) {
    const rows=sprites[name];
    canvas.width=canvas.height=rows.length;
    paint(canvas.getContext('2d'),rows,0,0);
  }
  function landscape(canvas,tier=0) {
    const ctx=canvas.getContext('2d');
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
    ['#352979','#7351be','#be70cb','#ff9b94','#ffcf87','#ef8fb4'].forEach((c,i)=>sky.addColorStop(i/5,c));
    rect(0,0,384,96,sky);
    for(let i=0;i<135;i++){
      const x=rand(384),y=rand(38);
      if(i%13===0) {rect(x-1,y,3,1,'#ffe8f7aa');rect(x,y-1,1,3,'#ffe8f7aa')}
      rect(x,y,1,1,'#fff3c5');
    }
    const glow=ctx.createRadialGradient(254,42,8,254,42,51);
    glow.addColorStop(0,'#ffda88ae');glow.addColorStop(1,'#ffbc7200');
    rect(190,0,130,90,glow);
    for(let dy=-14;dy<=14;dy++){
      const dx=Math.round(Math.sqrt(205-dy*dy));
      rect(254-dx,42+dy,2*dx+1,1,dy<4?'#fff9ce':'#ffe59c');
    }
    for(let i=0;i<19;i++){
      const x=rand(380), y=10+rand(34);
      const w=9+rand(28);
      for(let j=0;j<6;j++) rect(x+rand(w),y-rand(4),4+rand(16),4,'#fc95ba66');
      rect(x,y+3,w+9,1,'#ffc6a37a');
      rect(x-10,y+5,13,1,'#ffc4a789');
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
    ridge([[0,55],[129,45],[171,54],[205,31],[228,54],[236,49],[257,63],[299,38],[323,55],[358,34],[384,50]],'#9263b4','#e994c3');
    ridge([[0,46],[130,55],[178,39],[220,65],[232,57],[269,71],[312,47],[336,53],[379,31],[384,36]],'#604898','#9564bc');
    rect(165,68,176,18,'#aa77be');
    for(let i=0;i<140;i++)rect(179+rand(149),68+rand(16),rand(9),1,i%3?'#db8fbc':'#ffcd98');
    function tower(x,y,w,roof) {
      rect(x,y,w,68-y,'#493881');rect(x,y,2,66-y,'#c378a5');
      for(let k=0;k<roof;k++){
        const dx=Math.floor((k+1)*(w+2)/roof/2);
        rect(x+(w>>1)-dx,y-roof+k,dx*2+1,1,'#392868');
      }
      rect(x-1,y,w+2,2,'#382762');
      for(let j=y+4;j<60;j+=6)rect(x+(w>>1),j,1,2,'#ffd39d');
    }
    tower(285,44,7,10);tower(304,37,7,11);tower(293,32,9,14);
    rect(297,12,1,8,'#34265f');rect(298,12,6,3,'#ff627b');rect(303,13,3,2,'#ff627b');
    rect(282,50,33,13,'#3e307a');
    for(let i=282;i<315;i+=4) {rect(i,48,2,3,'#3e307a');rect(i,53,1,2,'#ffb69a')}
    tower(279,48,5,8);tower(311,45,5,8);
    ridge([[0,58],[168,54],[212,64],[241,78],[279,58],[318,52],[328,44],[361,49],[384,25]],'#392e72','#715095');
    function pine(x,y,h,c) {
      rect(x,y-h,1,h,c);
      for(let j=2;j<h-2;j++){
        const w=Math.floor((j+3)/5)-(j%5===1?1:0);
        rect(x-w,y-h+j,2*w+1,1,c);
      }
    }
    for(let x=275;x<384;x+=2+rand(4)) pine(x,72-Math.floor((x-275)/6),7+rand(13),'#282657');
    for(let i=0;i<24;i++)pine(120+rand(92),81,14+rand(21),'#2c255a');
    pine(378,75,70,'#191a40');pine(365,76,50,'#20204b');pine(354,73,36,'#22224f');
    // The grassy ledge
    for(let x=0;x<384;x++){
      const y=Math.round(76+Math.sin(x/19)*3+Math.cos(x/8)*1.3);
      rect(x,y,1,26,'#17172f');rect(x,y,1,5+rand(9),'#30254b');
      rect(x,y,1,4+rand(4),'#23525b');rect(x,y-rand(3),1,3+rand(2),'#399572');
      rect(x,y-rand(3),1,1+rand(2),'#90ce65');
      if(rand(7)===1){rect(x,y-5,1,5,'#63b968');rect(x,y-5,2,2,rand(2)?'#ffcc65':'#ff91b1')}
      if(rand(3)===1)rect(x,y+8+rand(9),2,2,'#44305f');
    }
    knight(ctx,309,46,tier);
  }
  function knight(ctx,x,y,tier) {
    const rows = [
      '..................kkkkkk.......',
      '................kkrrrrrrkk.....',
      '...............krrooorrdrdk....',
      '..............krrrkkkdrkkk.....',
      '..............krdk...kk........',
      '.............kkkkkkk...........',
      '...........kkaaaaaaakk.........',
      '..........kawwwwwwaaaak........',
      '.........kawaaaaaaasassk.......',
      '.........kwaaaaaaasaaask.......',
      '.........kaaaaaaaasaassk.......',
      '.........kaasssssssssssk.......',
      '.........kassskkkkkkkkkk.......',
      '.........kassskkkckkckk........',
      '.........knssskkkckkckk........',
      '.........knnnnsssssssssk.......',
      '..kk......knnnnsssssssk........',
      '..krkkk.kkkddrrrrrrrrk.........',
      '...krrrkrroorrrrrrddkk....ak...',
      '....kdrrrdddrdddddaask...kawk..',
      '...krrdkkkrknnasssaassk.kawk...',
      '..kddkk.krrknnasssknsk.kawk....',
      '..kk...krrdkbbbbbbkkkkoywk.....',
      '.......krdkknnsssskbbbyyo......',
      '......kdddkknnnssskkkokko......',
      '......kkkkknnnkksssk...........',
      '..........kbbbk.kbbbk..........',
      '.........kkkkkk.kkkkkk.........'
    ];
    const swaps = [
      {},{a:'c',s:'t',n:'u',r:'l',d:'f',o:'m',c:'y'},
      {a:'y',s:'o',n:'b',r:'g',d:'j',o:'h',c:'w'},
      {a:'l',s:'v',n:'f',r:'c',d:'u',o:'t',c:'y'}
    ][tier];
    paint(ctx,rows.map(row=>row.replace(/[a-z]/g,key=>swaps[key]||key)),x,y);
    if (tier>=1) paint(ctx,['..w..','.wcw.','..w..'],x+27,y+14);
    if (tier>=2) paint(ctx,['y...y...y','yy.yyy.yy','oyyyyyyyo','ooyoroyoo'],x+11,y+3);
    if (tier===3) paint(ctx,['..m....','..am...','...wam.','ma.wwam','.mawwa.','..mawa.','...maa.','....mm.'],x+3,y+6);
  }
  function dress(tier) {
    landscape(document.getElementById('scene'),tier);
    const ctx = document.getElementById('portrait').getContext('2d');
    ctx.clearRect(0,0,42,38);
    ctx.fillStyle='#16132a';
    ctx.fillRect(9,32,22,2);
    knight(ctx,5,5,tier);
  }

  document.querySelectorAll('[data-art]').forEach(c=>icon(c,c.dataset.art));
  return {icon,dress};
})();
