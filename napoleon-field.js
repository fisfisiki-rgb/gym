'use strict';

// A field is a serializable order sheet. The same rules drive the campaign,
// stand-alone exercises, power previews and final scoring.
const Field = (() => {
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
  function medal(points, veteran) {
    if (points >= (veteran ? 9 : 10)) return 'Altın';
    if (points >= (veteran ? 8 : 9)) return 'Gümüş';
    return points >= 7 ? 'Bronz' : '';
  }
  function begin(map, veteran = false, run = null) {
    const base = { inf:5, cav:5, art:5 };
    if (run) {
      // Every army has a small guard. Recruits and morale affect local strength.
      for (const id of types) {
        const threshold = id === 'inf' ? 7 : 3;
        base[id] += Number(run.units[id] >= threshold) - Number(!run.units[id]);
        if (run.pillars.army < 25) base[id]--;
      }
    }
    return { map, veteran, base, round:0, order:map==='toulon' ? ['art','cav','inf'] : [...types], reserve:null, spent:false, history:[] };
  }
  function preview(field) {
    const map = maps[field.map];
    const wave = map.waves[field.round];
    const previous = field.history[field.round - 1];
    return field.order.map((type, i) => {
      const enemy = wave.enemy[i];
      const counter = corps[type].beats === enemy.type ? 3 : 0;
      const terrain = map.lines[i].fav === type ? 2 : 0;
      const fatigue = previous?.order[i] === type ? 1 : 0;
      const reserve = field.reserve === i ? 3 : 0;
      const power = field.base[type] + counter + terrain - fatigue + reserve;
      const opposing = enemy.power + Number(field.veteran && wave.objective === i);
      return { type, enemy:enemy.type, power, opposing, counter, terrain, fatigue, reserve,
        won:power >= opposing, points:wave.objective === i ? 2 : 1 };
    });
  }
  const score = field => field.history.reduce((sum, row) => sum + row.points, 0);
  const gain = lines => lines.reduce((sum, line) => sum + (line.won ? line.points : 0), 0);
  const settled = field => field.history.length > field.round;
  function resolve(field) {
    if (settled(field)) return;
    field.history.push({ order:[...field.order], points:gain(preview(field)) });
    if (field.reserve !== null) field.spent = true;
  }
  function advance(field) {
    if (!settled(field) || field.round >= 2) return;
    field.round++;
    field.reserve = null;
  }
  return { corps, types, maps, medal, begin, preview, score, gain, settled, resolve, advance };
})();
if (typeof module !== 'undefined') module.exports = Field;
