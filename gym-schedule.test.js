'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

// Exercise the actual scheduling code before the page binds its controls.
const source = name => fs.readFileSync(path.join(__dirname,name),'utf8');
const library = source('library.js').split("document.getElementById('libraryForm')")[0];
const quest = source('quest.js').split('const loaded = load()')[0];
const scenario = checks => vm.runInNewContext(library + quest + `
  let day = '2026-12-25';
  dayKey = () => day;
  const state = {...initialState(), plans:{}, archive:{}, subticks:{}};
  const gym = state.tasks.find(t=>t.id==='gym');
  const present = id => todayTasks().some(t=>t.id===id);
` + checks, {assert});

test('Cuma yalnızca salon antrenmanı kalkar, diğer altı gün ve ev egzersizleri kalır', () => scenario(`
  settleDays();
  assert.equal(present('gym'),false);
  assert.equal(present('main-bridge'),true);
  assert.equal(todayTasks().length,18);
  assert.equal(dayGoal().need,11);
  assert.equal(repeatText(gym),'Cuma hariç');
  assert.equal(state.plans[day].includes('gym'),false);
  for (const date of ['2026-12-26','2026-12-27','2026-12-28','2026-12-29','2026-12-30','2026-12-31']) {
    assert.ok(runsOn(gym,date));
  }
  assert.equal(runsOn(gym,'2027-01-01'),false);
  const item = library.find(i=>i.id==='train');
  assert.ok(gymRestDay(item,day));
  assert.ok(gymRestDay(gym,day));
  assert.equal(gymRestDay(item,'2026-12-26'),false);
  assert.equal(runsOn(libraryTask(item,day,'new'),day),false);
  assert.deepEqual(taskPresets.find(p=>p.label==='Antrenman').days,[1,3]);
`));

test('Eski kayıtta yalnızca cuma çıkar, ödüller ve sonraki elle düzenlemeler kalır', () => scenario(`
  Object.assign(gym,{days:[1,3,5],weekly:3,required:true,extra:day,notify:false});
  state.skipped[day] = {gym:true,water:true};
  state.plans['2026-12-18'] = ['gym'];
  state.days['2026-12-18'] = {gym:30};
  state.tasks.push({id:'one',name:'Antrenman yap',once:day}, {id:'lib',lib:'train',name:'Salon'});
  settleDays();
  assert.deepEqual(gym.days,[1,3]);
  assert.equal(gym.weekly,2);
  assert.equal(gym.notify,false);
  assert.equal(gym.extra,undefined);
  assert.deepEqual(state.skipped[day],{water:true});
  assert.equal(dayGoal().required,false);
  assert.equal(present('one'),true);
  assert.equal(present('lib'),false);
  assert.deepEqual(state.days['2026-12-18'],{gym:30});
  assert.deepEqual(state.plans['2026-12-18'],['gym']);
  gym.days.push(5);
  settleDays();
  assert.equal(present('gym'),true);
  assert.equal(dayGoal().required,true);
  assert.equal(gymRestDay(gym,day),false);
`));

test('Tamamlanmış cuma antrenmanı bugün görünür ve bir sonraki cuma beklenmez', () => scenario(`
  delete gym.days;
  state.days[day] = {gym:30};
  settleDays();
  assert.ok(present('gym'));
  assert.equal(dayGoal().doneInPool,1);
  assert.equal(state.days[day].gym,30);
  assert.equal(runsOn(gym,'2027-01-01'),false);
`));

test('Yalnızca cuma planlı antrenman durur, boş gün seri koruması harcamaz', () => scenario(`
  Object.assign(gym,{days:[5],weekly:1});
  state.tasks = [gym];
  state.mainPlan = {start:'2026-12-10',wave:mainWaves.length};
  state.kept['2026-12-24'] = true;
  state.freezes = 1;
  settleDays();
  assert.equal(repeatText(gym),'Duraklatıldı');
  assert.equal(gym.weekly,undefined);
  assert.ok(dayGoal().free);
  assert.equal(state.kept[day],'free');
  day = '2026-12-26';
  settleDays();
  assert.equal(state.freezes,1);
  assert.equal(streak(),1);
`));
