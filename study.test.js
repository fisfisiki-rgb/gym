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
