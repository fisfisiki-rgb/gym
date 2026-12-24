'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const field = require('./napoleon-field.js');

const orders = ['012','021','102','120','201','210'].map(order=>[...order].map(n=>field.types[n]));

// At each round try all six formations, with and without spending the reserve.
// Keep a losing path too, to catch accidental automatic wins.
function explore(state, outcomes) {
  for (const order of orders) {
    for (const reserve of state.spent ? [null] : [null,0,1,2]) {
      const next={...state,order,reserve,history:state.history.slice()};
      const lines=field.preview(next);
      const points=field.gain(lines);
      field.resolve(next);
      assert.equal(field.score(next),field.score(state)+points);
      if (next.round === 2) outcomes.add(field.score(next));
      else {
        field.advance(next);
        explore(next,outcomes);
      }
    }
  }
}

for (const map in field.maps) {
  for (const veteran of [false,true]) {
    test(map+' · '+(veteran?'Mareşal':'Subay'),()=>{
      const outcomes=new Set();
      explore(field.begin(map,veteran),outcomes);
      assert.ok(Math.min(...outcomes)<7);
      assert.ok(Math.max(...outcomes)<=12);
      assert.equal(field.medal(Math.max(...outcomes),veteran),'Altın');
    });
  }
}

test('Emir, yedek ve yorgunluk kayıt sonrası korunur',()=>{
  const f=field.begin('toulon');
  field.advance(f);
  assert.equal(f.round,0);
  f.reserve=2;
  const lines=field.preview(f);
  field.resolve(f);
  const saved=JSON.parse(JSON.stringify(f));
  field.resolve(saved);
  assert.deepEqual(saved,f);
  assert.deepEqual(field.preview(saved),lines);
  field.advance(saved);
  assert.equal(saved.spent,true);
  assert.equal(saved.reserve,null);
  assert.ok(field.preview(saved).every(line=>line.fatigue===1 && !line.reserve));
});

test('Seferde birliğin sayısı ve ordu morali gücü değiştirir',()=>{
  const run={units:{inf:7,cav:0,art:3},pillars:{army:25}};
  assert.deepEqual(field.begin('italya',false,run).base,{inf:6,cav:4,art:6});
  run.pillars.army=24;
  assert.deepEqual(field.begin('italya',false,run).base,{inf:5,cav:3,art:5});
});
