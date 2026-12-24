'use strict';

// A field is a serializable order sheet. The same rules drive the campaign,
// stand-alone exercises, power previews and final scoring.
const Field = (() => {
  const DAILY_EXTRA = 4;
  const corps = {
    inf: { name: 'Piyade', beats: 'cav' },
    cav: { name: 'Süvari', beats: 'art' },
    art: { name: 'Topçu', beats: 'inf' }
  };
  const types = Object.keys(corps);
  // Each line names its terrain and the corps that makes best use of it.
  // Each wave lists [enemy unit, strength] from left to right, then the objective.
  function front(name, fav) { return { name, fav }; }
  function wave(formation, power, objective) {
    return { enemy: [...formation].map((code,i) => ({ type: types[Number(code)], power: power[i] })), objective };
  }
  const maps = {
    toulon: {
      name:'Toulon', year:1793, title:'Mulgrave Tepesi', theme:'port',
      lines:[front('Liman','cav'),front('Tabya','inf'),front('Sırt','art')],
      waves:[wave('120',[7,7,8],2),wave('002',[8,7,8],0),wave('210',[7,9,8],1)]
    },
    italya: {
      name:'Arcole', year:1796, title:'Köprü başı', theme:'river',
      lines:[front('Bataklık','inf'),front('Köprü','art'),front('Ova','cav')],
      waves:[wave('010',[7,9,7],1),wave('221',[8,8,8],2),wave('102',[8,8,8],1)]
    },
    misir: {
      name:'Piramitler', year:1798, title:'Nil kıyısı', theme:'sand',
      lines:[front('Kumul','art'),front('Vaha','inf'),front('Çöl','cav')],
      waves:[wave('110',[8,10,8],1),wave('201',[8,8,8],2),wave('011',[9,9,7],0)]
    },
    austerlitz: {
      name:'Austerlitz', year:1805, title:'Pratzen Yaylası', theme:'frost',
      lines:[front('Göl','inf'),front('Yayla','art'),front('Vadi','cav')],
      waves:[wave('201',[8,9,7],2),wave('100',[9,10,8],1),wave('012',[8,8,9],0)]
    },
    rusya: {
      name:'Borodino', year:1812, title:'Moskova yolu', theme:'forest',
      lines:[front('Orman','inf'),front('Tabya','art'),front('Dere','cav')],
      waves:[wave('122',[8,9,8],0),wave('010',[9,8,8],1),wave('201',[8,10,7],2)]
    },
    leipzig: {
      name:'Leipzig', year:1813, title:'Milletler Muharebesi', theme:'river',
      lines:[front('Ova','cav'),front('Köy','inf'),front('Köprü','art')],
      waves:[wave('012',[7,8,8],0),wave('120',[9,9,10],2),wave('202',[8,7,9],1)]
    },
    waterloo: {
      name:'Waterloo', year:1815, title:'Son savunma hattı', theme:'forest',
      lines:[front('Çiftlik','inf'),front('Sırt','art'),front('Yol','cav')],
      waves:[wave('001',[7,10,8],0),wave('112',[10,7,9],1),wave('220',[8,8,8],2)]
    }
  };
  // One officer leads a battle. Each bends exactly one rule.
  const officers = {
    marmont: { name:'Marmont', title:'Topçu ustası', text:'Topçu +1 güç alır.' },
    berthier: { name:'Berthier', title:'Kurmay başkanı', text:'Bir yedeğin daha olur.' },
    lannes: { name:'Lannes', title:'Öncü komutan', text:'İlk turda bütün birlikler +1 güç alır.' },
    massena: { name:'Masséna', title:'Zaferin sevgili çocuğu', text:'Yıldızlı cephedeki birlik +1 güç alır.' },
    murat: { name:'Murat', title:'Süvari komutanı', text:'Süvari +1 güç alır, sis hiç çökmez.' },
    davout: { name:'Davout', title:'Demir Mareşal', text:'Birliklerin yorulmaz.' },
    ney: { name:'Ney', title:'Cesurların en cesuru', text:'Yedek +3 yerine +5 güç verir.' },
    soult: { name:'Soult', title:'Manevra ustası', text:'Uygun arazi +2 yerine +3 güç verir.' }
  };
  // The same text always yields the same battle, so a reload cannot reroll it.
  function random(text) {
    let h = 2166136261;
    for (const c of String(text)) h = Math.imul(h ^ c.charCodeAt(0),16777619);
    return () => {
      h = h + 0x6D2B79F5 | 0;
      let t = Math.imul(h ^ h >>> 15,1 | h);
      t = t + Math.imul(t ^ t >>> 7,61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function shuffled(list, rand) {
    const out = [...list];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [out[i],out[j]] = [out[j],out[i]];
    }
    return out;
  }
  // The enemy keeps the strength of the historical field but deploys differently.
  // Every round one front lies in fog: scouts report two corps, one of them is real.
  function deploy(id, seed, extra = 0) {
    const rand = random(id + ':' + seed), pick = n => Math.floor(rand() * n);
    const stars = shuffled([0,1,2],rand);
    const waves = maps[id].waves.map((source,round) => {
      const enemy = shuffled(source.enemy,rand).map(unit => ({...unit}));
      enemy[pick(3)].type = types[pick(3)];
      const order = shuffled([0,1,2],rand);
      enemy[order[0]].power++;
      enemy[order[1]].power--;
      for (let i = 0; i < extra; i++) enemy[order[i % 3]].power++;
      return { enemy, objective:stars[round] };
    });
    const fog = waves.map(({enemy}) => {
      const front = pick(3);
      return { front, decoy:types.filter(type => type !== enemy[front].type)[pick(2)] };
    });
    return { waves, fog };
  }
  function medal(points, veteran) {
    if (points >= (veteran ? 9 : 10)) return 'Altın';
    if (points >= (veteran ? 8 : 9)) return 'Gümüş';
    return points >= 7 ? 'Bronz' : '';
  }
  function begin(map, veteran = false, run = null, plan = {}) {
    const base = { inf:5, cav:5, art:5 };
    if (run) {
      // Every army has a small guard. Recruits and morale affect local strength.
      for (const id of types) {
        const threshold = id === 'inf' ? 7 : 3;
        base[id] += Number(run.units[id] >= threshold) + Number(run.units[id] >= threshold * 2) - Number(!run.units[id]);
        if (run.pillars.army < 25) base[id]--;
      }
    }
    return { map, veteran, base, round:0, order:map==='toulon' ? ['art','cav','inf'] : [...types], reserve:null, spent:false, history:[],
      // Plain exercises carry none of these: no officer, no fog and the printed deployment.
      ...(plan.waves && { officer:plan.officer || null, waves:plan.waves, fog:plan.fog, scouted:[], scouts:1,
        extra:Number(plan.officer === 'berthier') + (plan.extra || 0) }) };
  }
  const waveOf = (field, round = field.round) => (field.waves || maps[field.map].waves)[round];
  const reserves = field => Number(!field.spent) + (field.extra || 0);
  // The front the player cannot read yet, or null.
  function fogOf(field, round = field.round) {
    const clear = !field.fog || field.officer === 'murat' || field.scouted.includes(round) || field.history.length > round;
    return clear ? null : field.fog[round];
  }
  function scout(field) {
    if (!fogOf(field) || !field.scouts) return;
    field.scouts--;
    field.scouted.push(field.round);
  }
  // Passing the decoy answers what the round would look like if the report meant the other corps.
  function preview(field, decoy = null) {
    const map = maps[field.map];
    const wave = waveOf(field), lead = field.officer;
    const previous = field.history[field.round - 1];
    return field.order.map((type, i) => {
      const enemy = decoy?.front === i ? { ...wave.enemy[i], type:decoy.decoy } : wave.enemy[i];
      const counter = corps[type].beats === enemy.type ? 3 : 0;
      const terrain = map.lines[i].fav === type ? (lead === 'soult' ? 3 : 2) : 0;
      const fatigue = previous?.order[i] === type && lead !== 'davout' ? 1 : 0;
      const reserve = field.reserve === i ? (lead === 'ney' ? 5 : 3) : 0;
      const command = Number(lead === 'marmont' && type === 'art' || lead === 'murat' && type === 'cav' ||
        lead === 'lannes' && field.round === 0 || lead === 'massena' && wave.objective === i);
      const power = field.base[type] + counter + terrain - fatigue + reserve + command;
      const opposing = enemy.power + Number(field.veteran && wave.objective === i);
      return { type, enemy:enemy.type, power, opposing, counter, terrain, fatigue, reserve, command,
        won:power >= opposing, points:wave.objective === i ? 2 : 1 };
    });
  }
  const score = field => field.history.reduce((sum, row) => sum + row.points, 0);
  const gain = lines => lines.reduce((sum, line) => sum + (line.won ? line.points : 0), 0);
  const settled = field => field.history.length > field.round;
  // What the player may know: a fogged front has two possible enemies and may be undecided (won === null).
  function outlook(field) {
    const lines = preview(field), fog = fogOf(field);
    if (fog) {
      const real = lines[fog.front], other = preview(field,fog)[fog.front];
      const pair = [real,other].sort((a,b) => types.indexOf(a.enemy) - types.indexOf(b.enemy));
      lines[fog.front] = { ...real, enemy:null, counter:0, suspects:pair.map(l => l.enemy),
        range:[Math.min(real.power,other.power),Math.max(real.power,other.power)], won:real.won === other.won ? real.won : null };
    }
    const sum = test => lines.reduce((n,line) => n + (test(line.won) ? line.points : 0),0);
    return { lines, low:sum(won => won), high:sum(won => won !== false) };
  }
  function resolve(field) {
    if (settled(field)) return;
    field.history.push({ order:[...field.order], points:gain(preview(field)) });
    if (field.reserve !== null) {
      if (field.extra) field.extra--;
      else field.spent = true;
    }
  }
  function advance(field) {
    if (!settled(field) || field.round >= 2) return;
    field.round++;
    field.reserve = null;
  }
  // Best score with perfect knowledge. Sets the bar for the daily battle.
  const layouts = ['012','021','102','120','201','210'].map(order => [...order].map(n => types[n]));
  function best(field) {
    if (settled(field)) {
      if (field.round === 2) return score(field);
      const next = { ...field };
      advance(next);
      return best(next);
    }
    let top = 0;
    for (const order of layouts) for (const reserve of reserves(field) ? [null,0,1,2] : [null]) {
      const next = { ...field, order, reserve, history:[...field.history] };
      resolve(next);
      top = Math.max(top,best(next));
      if (top === 12) return top;
    }
    return top;
  }
  // One battle a day, the same on every device: map, deployment and officer follow from the date.
  function daily(date) {
    const rand = random('günlük:' + date);
    const id = Object.keys(maps)[Math.floor(rand() * Object.keys(maps).length)];
    const officer = Object.keys(officers)[Math.floor(rand() * Object.keys(officers).length)];
    for (let n = 0; ; n++) {
      const plan = { ...deploy(id,date + '/' + n,DAILY_EXTRA), officer };
      const top = best(begin(id,false,null,plan));
      if (top >= 8) return { id, officer, plan, best:top };
    }
  }
  return { corps, types, maps, officers, medal, begin, preview, outlook, score, gain, settled, resolve, advance,
    random, shuffled, deploy, waveOf, fogOf, scout, reserves, best, daily };
})();
if (typeof module !== 'undefined') module.exports = Field;
