'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const Rights = require('./napoleon-rights.js');

// Live through days with the page's own rules and read the rank that follows from them.
const code = file => fs.readFileSync(path.join(__dirname, file), 'utf8');
const rules = [
  code('napoleon-rights.js'),
  code('napoleon.js'),
  code('adventure.js').split('function node(')[0],
  code('insights.js').match(/function plannedIds\(k\)\{[\s\S]+?\n\}/)[0],
  code('quest.js').split('const loaded = load()')[0]
].join('\n');
const check = body => vm.runInNewContext(rules + `
  let day = '2026-09-01';
  dayKey = () => day;
  const skillStep = 50, SIDE_PREFIX = 'side-', installGymSchedule = () => false, installMainPlan = () => false, ensureSide = () => false;
  const skillTotals = () => ({power:0, mind:0}), xpOf = () => 10;
  const state = {tasks:[], days:{}, skipped:{}, kept:{}, plans:{}, archive:{}, bonuses:{}, rituals:{}, counts:{}, subticks:{},
    hits:{}, chests:{}, equip:{}, inventory:[], bossHP:{}, freezes:0, seen:day, leave:{}, command:{since:day}};
  const all = ['creatine','teeth','walk','read'], lines = ['creatine','teeth'], unsealed = ['creatine','teeth','read'];
  // A missed seal warns first, kreatin and teeth cost a rank at once.
  const seal = () => { state.command.seals = [{id:'walk',from:day}]; };
  for (const id of all) state.tasks.push({id, name:{creatine:'Kreatin al',teeth:'Dişlerini fırçala',walk:'Yürü',read:'Oku'}[id], skill:'mind', effort:'mid', gold:10, created:day});
  // Every day says what was done on it. The page then closes it the way it does in real life.
  const live = (n, done = () => all) => {
    for (let i = 0; i < n; i++) {
      for (const id of done(i)) (state.days[day] ??= {})[id] = 10;
      recordDay();
      day = shifted(day,1);
      settleDays();
    }
    return napoleonStatus();
  };
  // Lives perfect days until the rank is reached.
  const riseTo = index => {
    let st = napoleonStatus();
    for (let i = 0; st.index < index; i++) { assert.ok(i < 90, 'Rütbeye çıkılamadı: ' + st.index); st = live(1); }
    return st;
  };
` + body, { assert });

test('Puan rütbeyi basamak basamak yükseltir ve kaçan hedef tek başına rütbe düşürmez', () => check(`
  let last = 0;
  for (let i = 0; i < 60; i++) { const {index} = live(1); assert.ok(index === last || index === last + 1); last = index; }
  assert.ok(last >= 6, 'İki ay kusursuz düzen generalliğe çıkarmalı');
  const before = napoleonStatus(), after = live(1,() => lines);
  assert.equal(after.index, before.index);
  assert.equal(after.trial, null);
  assert.equal(after.slips.length, 1);
  assert.ok(after.score < before.score);
`));

test('Mühürlü görev kaçınca önce ihtar gelir, savunma kazanılırsa rütbe kalır', () => check(`
  riseTo(6);
  seal();
  let st = live(1,() => unsealed);
  assert.equal(st.index, 6);
  assert.deepEqual({why:st.trial.why, clean:st.trial.clean, need:st.trial.need, allowed:st.trial.allowed}, {why:'line', clean:0, need:6, allowed:1});
  assert.deepEqual([...st.events.at(-1).why], ['Yürü kaçtı']);
  // One more slip is still allowed for a general.
  st = live(3,i => i === 1 ? unsealed : all);
  assert.equal(st.trial.slips, 1);
  st = live(4);
  assert.equal(st.trial, null);
  assert.equal(st.events.filter(e => e.type === 'won').length, 1);
  assert.ok(st.index >= 6);
`));

test('Kreatin veya diş kaçınca rütbe o gün düşer, ikisi kaçarsa iki düşer', () => check(`
  riseTo(6);
  let st = live(1,() => ['teeth','walk','read']);
  assert.equal(st.index, 5);
  assert.equal(st.score, NAPOLEON_RANKS[5].min);
  assert.equal(st.trial, null);
  assert.deepEqual([...st.events.at(-1).why], ['Kreatin kaçtı']);
  // The rank has to be earned again, a clean day does not hand it back.
  assert.equal(live(1).index, 5);
  riseTo(6);
  st = live(1,() => ['walk','read']);
  assert.equal(st.index, 4);
  assert.equal(st.score, NAPOLEON_RANKS[4].min);
  assert.deepEqual(st.events.slice(-2).map(e => e.type + e.index), ['down5','down4']);
  // Half the brushing is none, and the open day itself is not judged yet.
  state.days[day] = {walk:10, read:10};
  assert.equal(napoleonStatus().index, 4);
  assert.deepEqual([...napoleonStatus().todayHard], ['Kreatin','Diş fırçalama']);
  delete state.days[day];
  st = live(4,() => []);
  assert.equal(st.index, 0);
  assert.equal(st.score, 0);
`));

test('Dinlenme günü kreatini ve dişi affetmez, savunma sürerken düşen yeni savunmaya geçer', () => check(`
  riseTo(6);
  state.leave[day] = {why:'rest'};
  let st = live(1,() => lines);
  assert.equal(st.index, 6);
  assert.equal(st.timeline[shifted(day,-1)].mark, 'off');
  state.leave[day] = {why:'rest'};
  assert.deepEqual([...napoleonStatus().todayHard], ['Kreatin','Diş fırçalama']);
  st = live(1,() => ['teeth']);
  assert.equal(st.index, 5);
  assert.equal(st.timeline[shifted(day,-1)].mark, 'slip');
  seal();
  live(1,() => unsealed);
  st = live(1,() => ['teeth','walk','read']);
  assert.equal(st.index, 4);
  assert.deepEqual({why:st.trial.why, slips:st.trial.slips, clean:st.trial.clean}, {why:'fall', slips:0, clean:0});
`));

test('Savunma kaybedilirse bir rütbe düşer, puan silinmez ve rütbe geri kazanılır', () => check(`
  riseTo(6);
  seal();
  const top = napoleonStatus();
  let st = live(3,() => unsealed);
  assert.equal(st.index, 5);
  assert.equal(st.events.at(-1).type, 'down');
  assert.equal(st.trial.why, 'fall');
  assert.ok(st.score >= top.score, 'Tutulan hedeflerin puanı durmalı');
  assert.equal(st.waits, 'trial');
  st = live(20);
  assert.ok(st.index >= 6);
  assert.equal(st.bestIndex, st.index);
`));

test('Otuz günde sınırı aşan eksik günler ihtar getirir, on dört temiz gün sicili siler', () => check(`
  riseTo(6);
  assert.equal(rankTier(6).limit, 6);
  let st = live(24,i => i % 4 === 3 ? lines : all);
  assert.equal(st.slips.length, 6);
  assert.equal(st.trial, null);
  st = live(4,i => i === 3 ? lines : all);
  assert.equal(st.slips.length, 7);
  assert.equal(st.trial.why, 'record');
  st = live(13);
  assert.ok(st.slips.length > 0);
  st = live(1);
  assert.equal(st.slips.length, 0);
`));

test('Teğmenin kaybedecek rütbesi yoktur, dolu sicil terfiyi bekletir, boşalınca günde bir gelir', () => check(`
  let st = live(40,i => i % 2 ? all : lines);
  assert.equal(st.index, 0);
  assert.equal(st.events.length, 0);
  assert.equal(st.trial, null);
  // Studying brings the points of a general, but one day in three still goes wrong.
  state.tasks.push({id:'study60', name:'1 saat ders', skill:'mind', effort:'hard', gold:10, created:day});
  st = live(150,i => i % 3 ? [...all,'study60'] : lines);
  assert.equal(st.index, 5);
  assert.ok(st.earned >= 6, 'Puanı generalliğe yetmeli: ' + st.score);
  assert.equal(st.waits, 'record');
  for (let i = 0; i < 20; i++) {
    const before = st.index;
    st = live(1);
    assert.ok(st.index - before <= 1);
  }
  assert.ok(st.index >= 10, 'Yirmi temiz gün beklemiş puanı rütbeye çevirmeli: ' + st.index);
`));

test('Savunmada terfi olmaz, savunma kazanılınca rütbe geri gelir', () => check(`
  riseTo(6);
  live(50);
  seal();
  const top = napoleonStatus().index;
  assert.ok(top >= 9);
  // Two lost defences in a row, while the points stay.
  let st = napoleonStatus();
  for (let i = 0; st.index > top - 2; i++) { assert.ok(i < 30); st = live(1,() => unsealed); }
  assert.ok(st.earned >= top);
  assert.ok(st.trial);
  while (st.trial) { assert.equal(st.index, top - 2); st = live(1); }
  // The day that wins the defence also brings one rank back, the other follows a day later.
  assert.equal(st.index, top - 1);
  assert.equal(live(1).index, top);
`));

test('Kaçan günler puanı götürür ama rütbenin tabanının altına indirmez', () => check(`
  let st = riseTo(3);
  st = live(2,() => lines);
  assert.equal(st.index, 3);
  assert.equal(st.score, NAPOLEON_RANKS[3].min);
`));

test('Sicil yalnızca son otuz güne bakar', () => check(`
  riseTo(3);
  const st = live(100,i => i % 10 === 9 ? lines : all);
  assert.equal(st.slips.length, 3);
`));

test('Hastalık izni seriyi, puanı ve sicili korur, donmuş gün ise sicile eksik geçer', () => check(`
  riseTo(6);
  const before = napoleonStatus(), run = streak();
  for (let i = 0; i < 5; i++) { state.leave[day] = {why:'sick'}; live(1,() => []); }
  let st = napoleonStatus();
  assert.equal(st.index, before.index);
  assert.equal(st.score, before.score);
  assert.equal(st.slips.length, before.slips.length);
  assert.equal(st.trial, null);
  assert.equal(streak(), run);
  assert.equal(st.timeline[shifted(day,-1)].mark, 'off');
  // A day on leave that still met its goal counts as a clean one.
  state.leave[day] = {why:'rest'};
  st = live(1);
  assert.equal(st.timeline[shifted(day,-1)].mark, 'clean');
  // Said afterwards: the day stops counting against the record, the points and the red lines.
  const held = napoleonStatus();
  state.freezes = 0;
  live(1,() => []);
  assert.ok(napoleonStatus().score < held.score);
  state.leave[shifted(day,-1)] = {why:'sick'};
  assert.equal(napoleonStatus().score, held.score);
  assert.equal(napoleonStatus().trial, null);
  state.kept[shifted(day,-1)] = 'free';
  st = live(1,() => ['teeth','walk','read']);
  assert.equal(st.index, held.index - 1);
  state.leave[shifted(day,-1)] = {why:'sick'};
  assert.equal(napoleonStatus().index, held.index);
  // A freeze saves the streak, but the day was still not done.
  state.freezes = 1;
  live(1,() => lines);
  st = live(1);
  assert.equal(state.kept[shifted(day,-2)], 'frozen');
  assert.equal(st.timeline[shifted(day,-2)].mark, 'slip');
  assert.ok(streak() > run);
`));

test('İzinli günde hiçbir görev istenmez, yapılanlar yine sayılır', () => check(`
  state.leave[day] = {why:'sick'};
  assert.equal(dayGoal().away, 'sick');
  assert.equal(dayGoal().free, true);
  assert.deepEqual([...plannedIds(day)], []);
  state.days[day] = {walk:10};
  assert.deepEqual([...plannedIds(day)], ['walk']);
  state.days[day] = {walk:10, read:10, teeth:10};
  assert.equal(dayGoal().met, true);
  assert.equal(dayGoal().away, '');
`));

test('Sicilden önceki günler eski kuralla sayılır', () => check(`
  state.command.since = '2027-06-01';
  let st = napoleonStatus();
  for (let i = 0; st.index < 3 && i < 90; i++) st = live(1);
  st = live(1,() => ['teeth','walk','read']);
  assert.equal(st.index, 2, 'Eski kuralda kırmızı çizgi rütbeyi hemen düşürürdü');
  assert.equal(st.events.length, 0);
  assert.equal(st.trial, null);
`));

test('Mühür basıldığı günden kalktığı güne kadar kırmızı çizgidir, ikincisi generallikte işler', () => check(`
  riseTo(2);
  state.command.seals = [{id:'walk',from:day},{id:'read',from:day}];
  let st = live(1,() => ['creatine','teeth','read']);
  assert.deepEqual([...st.events.at(-1).why], ['Yürü kaçtı']);
  st = live(1,() => ['creatine','teeth','walk']);
  assert.equal(st.slips.length, 1, 'İkinci mühür Yüzbaşı rütbesinde işlememeli');
  riseTo(6);
  st = live(1,() => ['creatine','teeth','walk']);
  assert.deepEqual([...st.events.at(-1).why], ['Oku kaçtı']);
  live(14);
  // Lifted today: the seal holds until the day is over.
  state.command.seals.find(s => s.id === 'read').to = day;
  assert.ok(activeLines(redLines(),day,6).some(l => l.id === 'read'));
  live(1);
  assert.equal(activeLines(redLines(),day,6).some(l => l.id === 'read'), false);
  st = live(1,() => ['creatine','teeth','walk']);
  assert.equal(st.slips.length, 0);
`));

test('İngilizce dersi kaçınca kreatin ve diş gibi hemen bir rütbe düşer, üçü kaçarsa üç', () => check(`
  riseTo(6);
  state.tasks.push({id:'main-english', lib:'english', name:'İngilizce kalıbını öğren', skill:'mind', effort:'mid', gold:15, created:day});
  assert.equal(napoleonStatus().index,6,'Kural eklendiği günden önceye işlemez');
  assert.ok(napoleonStatus().todayHard.includes('İngilizce kalıbı'));
  const full = [...all,'main-english'];
  let st = live(2,() => full);
  const top = st.index;
  st = live(1);
  assert.equal(st.index,top - 1);
  assert.equal(st.trial,null);
  assert.deepEqual([...st.events.at(-1).why],['İngilizce kalıbı kaçtı']);
  assert.equal(st.score,NAPOLEON_RANKS[top - 1].min);
  st = live(1,() => ['walk','read']);
  assert.equal(st.index,top - 4);
  // Rest still asks for it, an illness does not.
  live(40,() => full);
  const high = napoleonStatus().index;
  state.leave[day] = {why:'sick'};
  assert.equal(live(1,() => []).index,high);
  state.leave[day] = {why:'rest'};
  assert.equal(live(1,() => ['creatine','teeth']).index,high - 1);
  // The name still finds it after it was deleted.
  assert.ok(isEnglishTask({id:'x', name:'İNGİLİZCE KALIBINI öğren'}));
  assert.ok(!isEnglishTask({id:'x', name:'5 dakika sesli İngilizce konuş'}));
`));

test('Görevi silmek geçmiş ihlali silmez, tek seferlik görev kırmızı çizgi olmaz', () => check(`
  riseTo(6);
  let st = live(1,() => ['teeth','walk','read']);
  assert.equal(st.slips.length, 1);
  const task = state.tasks.find(t => t.id === 'creatine');
  state.tasks = state.tasks.filter(t => t !== task);
  state.archive.creatine = {name:task.name, created:task.created, deleted:day};
  st = napoleonStatus();
  assert.equal(st.slips.length, 1);
  assert.equal(st.redlines.creatine.exists, false);
  assert.equal(st.todayOpen.includes('Kreatin'), false);
  st = live(3);
  assert.equal(st.slips.length, 1, 'Silinen görev sonraki günlerde istenmemeli');
  state.tasks.push({id:'dentist', name:'Diş hekimi randevusu', once:day, skill:'health', effort:'mid', gold:10, created:day});
  state.archive.old = {name:'Diş hekimi', once:true, created:'2026-09-01', deleted:'2026-09-20'};
  assert.deepEqual(redLines().find(l => l.id === 'teeth').tasks.map(t => t.id), ['teeth']);
`));

test('Gün içinde kazanılan terfi, tik geri alınınca geri gider', () => check(`
  riseTo(5);
  for (let i = 0; napoleonStatus().score + 21 < NAPOLEON_RANKS[6].min && i < 90; i++) live(1);
  state.days[day] = {walk:10, read:10, teeth:10};
  let st = napoleonStatus();
  assert.equal(st.index, 6);
  assert.deepEqual([...st.todayOpen], ['Kreatin']);
  delete state.days[day].walk;
  assert.equal(napoleonStatus().index, 5);
`));

test('Her rütbenin bir birliği, bir yetkisi ve oyunda bir karşılığı vardır', () => check(`
  assert.deepEqual(Rights.list.map(r => r.rank), NAPOLEON_RANKS.map(r => r.name));
  const ids = Rights.list.map(r => r.app.id), games = Rights.list.slice(1).map(r => r.game.id);
  assert.equal(new Set(ids).size, 13);
  assert.equal(new Set(games).size, 12);
  for (let i = 1; i < 13; i++) assert.ok(Rights.list[i].men > Rights.list[i - 1].men);
  for (const tier of RANK_TIERS) assert.ok(Rights.list.some((r, i) => r.vow && rankTier(i) === tier) || !tier.from);
  assert.equal(Rights.unitName(5,'Demir Pençe'), 'Demir Pençe Alayı');
  assert.equal(Rights.unitName(5), 'Alay');
`));

test('Muharebeye rütbenin izin verdiği kadar yetki gider', () => {
  assert.deepEqual(Rights.open(0), []);
  assert.equal(Rights.slots(0), 0);
  assert.deepEqual(Rights.chosen(0,['devriye']), []);
  assert.equal(Rights.open(12).length, 11);
  assert.deepEqual(Rights.chosen(5,['hucum']), ['hucum']);
  // A right above the rank stays closed. Without a valid choice the newest one goes along.
  assert.deepEqual(Rights.chosen(3,['casus']), ['topcu']);
  assert.deepEqual(Rights.chosen(11,'devriye'), ['casus']);
  assert.deepEqual(Rights.chosen(11,['devriye','hucum']), ['devriye']);
  assert.deepEqual(Rights.chosen(12,['devriye','casus']), ['devriye','casus']);
  assert.deepEqual(Rights.chosen(12,['devriye','devriye']), ['devriye','casus']);
  assert.equal(Rights.flagColor('constructor'), Rights.flags.navy[1]);
});

test('Yedek izinleri ve rütbe kararlarını taşır, bozuk değerleri atar', () => {
  const cloud = code('cloud.js');
  const start = cloud.indexOf('data.leave = {};'), end = cloud.indexOf('const napoleon = NapoleonSave.clean');
  assert.ok(start > 0 && end > start);
  const line = cloud.match(/const line = \(v,max\)[^\n]+/)[0];
  const read = raw => JSON.parse(vm.runInNewContext(`
    ${code('napoleon-rights.js')}
    const isObject = v => v !== null && typeof v === 'object' && !Array.isArray(v);
    const validDate = v => typeof v === 'string' && /^\\d{4}-\\d{2}-\\d{2}$/.test(v);
    const whole = (v,max) => Number.isInteger(v) && v >= 0 && v <= max;
    const safeId = v => typeof v === 'string' && /^[\\w-]{1,80}$/.test(v);
    const skills = {mind:1, health:1}, NAPOLEON_RANKS = Array(13), dayKey = () => '2026-12-28', data = {}, raw = ${JSON.stringify(raw)};
    ${line}
    ${cloud.slice(start,end)}
    JSON.stringify(data);
  `));
  const good = {
    leave:{'2026-12-20':{why:'sick',frozen:true}, '2026-12-21':{why:'rest'}},
    command:{since:'2026-12-01', told:'2026-12-27', seen:6, unit:'Demir Pençe', motto:'Önce en zor iş.', flag:'red',
      seals:[{id:'walk',from:'2026-12-02',to:'2026-12-09'},{id:'read',from:'2026-12-10'}], vows:{3:{text:'Söz.',date:'2026-12-05'}}, prizes:{8:'Kulaklık'},
      order:{week:'2026-12-28',skill:'mind'}, campaign:{task:'walk',name:'Yürü',from:'2026-12-10',goal:20}, campaigns:[{name:'Oku',from:'2026-11-01',goal:15,count:16}],
      honors:[{date:'2026-12-03',text:'Üç hafta.'}], letter:{text:'Kalk.\nSu iç.',date:'2026-12-04'}, law:['Bir.','İki.'], checks:{'2026-12-21':'ok','2026-12-14':'fixed'}}
  };
  assert.deepEqual(read(good), good);
  const bad = read({
    leave:{x:{why:'sick'}, '2026-12-20':{why:'party'}, '2026-12-21':'sick'},
    command:{since:'2099-01-01', told:5, seen:13, unit:7, motto:'x'.repeat(101), flag:'constructor', seals:[{id:'a b',from:'2026-12-02'},null,{id:'walk'}], vows:{13:{text:'a',date:'2026-12-05'},'-1':{text:'a',date:'2026-12-05'},2:{text:''}},
      prizes:'x', order:{week:'2026-12-28',skill:'toString'}, campaign:{task:'walk',name:'Yürü',from:'2026-12-10',goal:31}, campaigns:[{name:'Oku'}], honors:[{text:'a'}], letter:'x', law:[1,''], checks:{'2026-12-21':'maybe'}}
  });
  assert.deepEqual(bad, {leave:{}, command:{}});
});
