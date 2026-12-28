'use strict';

// Strategic map. Roads are undirected. Only the part of the network still
// connected to Paris supplies the army and offers a starting point for attacks.
const Europe = ((Field) => {
  const cities = {
    paris:    {name:'Paris',     x:70,  y:207, map:'toulon',     power:2, reward:'Başkent düşerse harekât biter.'},
    lyon:     {name:'Lyon',      x:103, y:333, map:'italya',     power:2, reward:'İtalya ve İsviçre’ye giden yolları açar.'},
    brussels: {name:'Brüksel',   x:163, y:100, map:'waterloo',   power:2, reward:'Her zaferden sonra 1 ek ikmal gelir.'},
    frankfurt:{name:'Frankfurt', x:262, y:185, map:'leipzig',    power:4, reward:'Piyade +1 güç kazanır.'},
    hamburg:  {name:'Hamburg',   x:331, y:55,  map:'toulon',     power:5, reward:'Keşif hakkın ikiye çıkar.'},
    berlin:   {name:'Berlin',    x:491, y:90,  map:'leipzig',    power:6, reward:'Kuzey hedefi. Her muharebede 1 ek yedek verir.'},
    prague:   {name:'Prag',      x:451, y:198, map:'austerlitz', power:6, reward:'Davout orduya katılır. Komutasındaki birlikler yorulmaz.'},
    zurich:   {name:'Zürih',     x:225, y:291, map:'rusya',      power:3, reward:'Topçu +1 güç kazanır.'},
    munich:   {name:'Münih',     x:346, y:287, map:'austerlitz', power:5, reward:'Süvari +1 güç kazanır.'},
    milan:    {name:'Milano',    x:231, y:406, map:'italya',     power:2, reward:'Murat orduya katılır. Komutasında süvari güçlenir ve sis kalkar.'},
    venice:   {name:'Venedik',   x:383, y:398, map:'italya',     power:4, reward:'Her muharebede 1 ek yedek verir.'},
    vienna:   {name:'Viyana',    x:524, y:300, map:'austerlitz', power:8, reward:'Güney hedefi. Her muharebede 1 ek yedek verir.'}
  };
  const roads = [
    ['paris','brussels'],['paris','frankfurt'],['paris','lyon'],
    ['lyon','zurich'],['lyon','milan'],['brussels','hamburg'],['brussels','frankfurt'],
    ['frankfurt','hamburg'],['frankfurt','prague'],['frankfurt','munich'],['frankfurt','zurich'],
    ['hamburg','berlin'],['berlin','prague'],['prague','munich'],['prague','vienna'],
    ['zurich','munich'],['zurich','milan'],['munich','vienna'],['munich','venice'],
    ['milan','venice'],['venice','vienna']
  ];
  const neighbours = id => roads.filter(pair=>pair.includes(id)).map(([a,b])=>a===id?b:a);
  const goals = ['berlin','vienna'];
  const limit = game => game.hard ? 8 : 10;
  function create(seed,hard=false,born=Date.now()) {
    return {seed,born,hard,turn:1,owned:['paris','lyon'],stock:2,tired:null,field:null,
      target:null,guard:false,log:[],outcome:null,points:0};
  }
  function connected(g) {
    const linked = new Set();
    if (g.owned.includes('paris')) linked.add('paris');
    for (const id of linked) {
      for (const n of neighbours(id)) if (g.owned.includes(n)) linked.add(n);
    }
    return linked;
  }
  function targets(g) {
    const linked=connected(g);
    return Object.keys(cities).filter(id=>!g.owned.includes(id) && neighbours(id).some(n=>linked.has(n)));
  }
  // The coalition prioritises supply cuts. Resolve ties with the campaign seed
  // so the warning on the map always agrees with the result after a reload.
  function threat(g) {
    if (g.turn%2 || g.outcome) return null;
    const linked=connected(g), rand=Field.random(g.seed+':strike:'+g.turn);
    let best=-1, hit=null;
    for (const to of linked) {
      if (to==='paris' && g.turn<4) continue;
      const sources=neighbours(to).filter(id=>!g.owned.includes(id));
      if (!sources.length) continue;
      const lost=linked.size-connected({owned:g.owned.filter(id=>id!==to)}).size;
      const weight=(to==='paris'?3:lost)+Number(goals.includes(to))+rand();
      if (weight>best) {
        best=weight;
        hit={from:sources[Math.floor(rand()*sources.length)],to};
      }
    }
    return hit;
  }
  function leaders(g) {
    const linked=connected(g);
    return ['lannes','ney','soult',...(linked.has('milan')?['murat']:[]),...(linked.has('prague')?['davout']:[])];
  }
  function cost(guard,extra) { return Number(guard)*2+Number(extra); }
  function begin(g,id,officer,guard,extra,deck,rights=[]) {
    if (g.outcome || g.field || !targets(g).includes(id) || !leaders(g).includes(officer) ||
        officer===g.tired || cost(guard,extra)>g.stock || (guard && !threat(g))) return false;
    const place=cities[id], linked=connected(g), seed=g.seed+':'+g.turn+':'+id;
    const plan=Field.deploy(place.map,seed,place.power);
    const bonus=['venice','berlin','vienna'].filter(n=>linked.has(n)).length;
    const f=Field.begin(place.map,g.hard,null,{...plan,officer,extra:bonus+Number(extra),deck,rights});
    if (linked.has('frankfurt')) f.base.inf++;
    if (linked.has('zurich')) f.base.art++;
    if (linked.has('munich')) f.base.cav++;
    if (neighbours(id).filter(n=>linked.has(n)).length>=2) {
      for (const type of Field.types) f.base[type]++;
    }
    if (linked.has('hamburg')) f.scouts++;
    g.stock-=cost(guard,extra);
    g.guard=guard;
    g.target=id;
    g.field=f;
    return true;
  }
  function finish(g) {
    const f=g.field;
    if (!f || !Field.settled(f) || f.round!==2) return false;
    const hit=threat(g), id=g.target, points=Field.score(f), won=points>=7;
    const lines=[cities[id].name+' · '+points+'/12 · '+(won?'Zafer.':'Yenilgi.')];
    if (won) g.owned.push(id);
    if (hit) {
      const name=cities[hit.to].name;
      if (won && hit.from===id) lines.push('Düşman üssünü aldın. '+name+' güvende.');
      else if (g.guard) lines.push('Tahkimat '+name+' şehrini korudu.');
      else {
        g.owned=g.owned.filter(n=>n!==hit.to);
        lines.push('Koalisyon '+name+' şehrini aldı.');
      }
    }
    const linked=connected(g);
    const income=1+Number(won && linked.has('brussels'))+Number(points>=10);
    g.stock+=income;
    g.points+=points;
    g.log.unshift(lines.join(' ')+' +'+income+' ikmal.');
    g.tired=f.officer;
    g.guard=false;
    g.target=null;
    g.field=null;
    if (!linked.has('paris')) g.outcome='capital';
    else if (goals.every(n=>linked.has(n))) g.outcome='victory';
    else if (g.turn===limit(g)) g.outcome='timeout';
    else g.turn++;
    return true;
  }
  return { cities,roads,neighbours,goals,limit,create,connected,targets,threat,leaders,cost,begin,finish };
})(typeof module!=='undefined' ? require('./napoleon-field.js') : Field);
if (typeof module!=='undefined') module.exports=Europe;
