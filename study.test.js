'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const Study = require('./study.js');

test('Sözler tam dakika sınırında değişir ve uzun uykunun ardından kaymaz', () => {
  const start = 15002;
  assert.equal(Study.minute,60000);
  const first = Study.quote(start,start);
  const second = Study.quote(start,start+60000);
  assert.deepEqual(Study.quote(start,start-5),first);
  assert.deepEqual(Study.quote(start,start+59999),{...first,delay:1});
  assert.notEqual(first.text,second.text);
  assert.equal(second.delay,60000);
  assert.equal(Study.quote(start,start+8*60000+3421).delay,56579);
  assert.deepEqual(Study.quote(start,start+Study.count*60000),first);
});

test('60 dakikalık seansta her dakikanın farklı, kaynaklı bir sözü vardır', () => {
  const seen = new Set();
  let dated = 0;
  for (let i=0;i<Study.count;i++) {
    const {text,source,date} = Study.quote(0,i*60000);
    assert.ok(text.trim() && source.trim());
    assert.equal(typeof date,'string');
    assert.ok(!/^[BM]\s+[IVXLCDM]+$/.test(source.trim()),'Kısaltma kaynakça olmamalı: '+source);
    assert.ok(!seen.has(text),text);
    seen.add(text);
    if (date.trim()) dated++;
  }
  assert.ok(seen.size>=100,'En az 100 özgün kaynaklı söz olmalı, bulunan: '+seen.size);
  assert.ok(dated>=30,'En az 30 sözün doğrulanmış tarihi olmalı, bulunan: '+dated);
});

test('Ders süreleri, özel süre ve bulut kaydının üst sınırı', () => {
  for (const n of [0,4,5.5,'15',-10,null,61,Infinity,NaN]) assert.equal(Study.minutes(n),false);
  for (const n of [5,15,20,25,37,45,60]) assert.equal(Study.minutes(n),true);
});

const fs = require('node:fs');
const path = require('node:path');

test('Geçen süre duraklamayı saymaz, saat geri gittiğinde negatif olmaz ve hedefi aşmaz', () => {
  const plan = {spent:30000,limit:300000,since:450000};
  assert.equal(Study.elapsed(plan,0),30000);
  assert.equal(Study.elapsed(plan,470000),50000);
  assert.equal(Study.elapsed({...plan,since:null},2000000),30000);
  assert.equal(Study.elapsed(plan,2000000),plan.limit);
});

test('Her rütbe için odak odası çalışma görseli diskte ve çevrimdışı önbellekte bulunur', () => {
  const napSrc = fs.readFileSync(path.join(__dirname,'napoleon.js'),'utf8');
  const swSrc = fs.readFileSync(path.join(__dirname,'reminder.js'),'utf8');
  const ver = napSrc.match(/const NAPOLEON_STUDY_VER = '(\d+)';/)[1];
  const ids = [...napSrc.matchAll(/\{id:'([a-z]+)',name:/g)].map(m => m[1]);
  assert.equal(ids.length,13);
  for (const id of ids) {
    const file = path.join(__dirname,'napoleon','study',id+'.webp');
    assert.ok(fs.existsSync(file) && fs.statSync(file).size > 20000,'Eksik odak görseli: '+id);
    assert.ok(swSrc.includes("'./napoleon/study/"+id+'.webp?v='+ver+"'"),'Önbellekte eksik: '+id);
  }
});

// The award rule of the page itself, so the shared daily limit is tested as it runs.
const read = name => require('node:fs').readFileSync(require('node:path').join(__dirname,name),'utf8');
const award = require('node:vm').runInNewContext('const FOCUS_CAP = 120;' + read('ritual.js').match(/function focusReward[\s\S]+?\n\}/)[0] + ';focusReward');
const session = (id,minutes,extra) => ({id, m:minutes, sec:minutes*60+7, s:'mind', g:Math.floor(minutes/5), x:Math.round(minutes*.4), ...extra});
const copy = value => JSON.parse(JSON.stringify(value));
const ids = data => Object.values(data.focus).flat().map(f => f.id).sort();
const join = (a,b,gold = 1000) => {const data = copy(a);return {data, changed:Study.join(data,copy(b),award,() => gold)};};

test('İki cihazın odak süreleri birleşir, aynı seans iki kez sayılmaz', () => {
  const both = session('ortak',20), phone = {focus:{'2026-12-28':[both,session('telefon',25)]}},
    desk = {focus:{'2026-12-28':[both],'2026-12-29':[session('laptop',45),{id:'kisa',m:0,sec:130,s:'focus',g:0,x:0}]}};
  const {data,changed} = join(phone,desk);
  assert.equal(changed,true);
  assert.deepEqual(ids(data),['kisa','laptop','ortak','telefon']);
  assert.equal(Study.total(data.focus),(20+25+45)*60+3*7+130);
  // Whichever record comes first, both devices end with the same total, and a second round changes nothing.
  assert.equal(Study.total(join(desk,phone).data.focus),Study.total(data.focus));
  assert.equal(join(data,phone).changed,false);
  assert.equal(join(data,desk).changed,false);
  assert.equal(join({},phone).changed,true);
  assert.equal(join(phone,{}).changed,false);
});

test('Eski kaydın dakikası sayılır, saniyesini bilen cihaz tamamlar', () => {
  const old = {focus:{'2026-12-28':[{id:'a',m:15,s:'mind',g:3,x:6}]}}, exact = {focus:{'2026-12-28':[session('a',15)]}};
  assert.equal(Study.total(old.focus),900);
  const {data,changed} = join(old,exact);
  assert.equal(changed,true);
  assert.equal(Study.total(data.focus),907);
  assert.equal(join(exact,old).changed,false);
});

test('Silinen seans hiçbir cihazdan geri gelmez', () => {
  const kept = session('kalan',10), full = {focus:{'2026-12-28':[session('silinen',30)],'2026-12-29':[kept]}}, cut = {focus:{'2026-12-29':[kept]},focusGone:['silinen']};
  for (const [a,b] of [[full,cut],[cut,full]]) {
    const {data} = join(a,b);
    assert.deepEqual(ids(data),['kalan']);
    assert.deepEqual(data.focusGone,['silinen']);
    assert.equal(data.focus['2026-12-28'],undefined);
    assert.equal(join(data,full).changed,false);
  }
  // The gold of the deleted session is spent on the other device: the balance must not drop below zero.
  const {data} = join(full,cut,2);
  assert.deepEqual(data.focus['2026-12-28'][0],{...session('silinen',30),m:0,sec:0});
  assert.equal(Study.total(data.focus),607);
  assert.equal(join(data,full,2).changed,false);
});

test('Günlük ödül sınırı iki cihazda ayrı ayrı doldurulamaz', () => {
  const day = list => ({focus:{'2026-12-28':list}}), sum = (data,key) => Object.values(data.focus).flat().reduce((n,f) => n+f[key],0);
  const {data} = join(day([session('a',60),session('b',40)]),day([session('c',60),session('d',60)]));
  assert.equal(sum(data,'m'),220);
  assert.equal(sum(data,'g'),24);
  assert.equal(sum(data,'x'),48);
  // A session that never paid stays unpaid.
  assert.equal(sum(join(day([]),day([session('e',50,{g:0,x:0})])).data,'g'),0);
});
