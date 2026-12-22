import {test} from 'node:test';
import assert from 'node:assert/strict';
import {nextAlarm} from './schedule.js';

const plan = {zone:'Europe/Istanbul',slots:[['08:00',null],['17:00',null]]};
const at = (now, schedule=plan)=>new Date(nextAlarm(schedule,Date.parse(now)).at).toISOString();
test('Istanbul, exact deadline and daily rollover',()=>{
  assert.equal(at('2026-12-22T13:59:59Z'),'2026-12-22T14:00:00.000Z');
  assert.equal(at('2026-12-22T14:00:00Z'),'2026-12-23T05:00:00.000Z');
});
test('skip completed times only today and support an empty list',()=>{
  assert.equal(at('2026-12-22T11:00Z',{...plan,slots:[['17:00','2026-12-22']]}),'2026-12-23T14:00:00.000Z');
  assert.equal(nextAlarm({...plan,slots:[]},Date.now()),null);
});
test('weekday slots wait for their next planned day',()=>{
  // 2026-12-22 is a Tuesday.
  const weekly = {...plan,slots:[['18:30',null]],weekdays:{'18:30':[1,3,5]}};
  assert.equal(at('2026-12-22T09:00Z',weekly),'2026-12-23T15:30:00.000Z');
  assert.equal(at('2026-12-25T16:00Z',weekly),'2026-12-28T15:30:00.000Z');
  assert.equal(at('2026-12-22T09:00Z',{...plan,slots:[['18:30','2026-12-22']],weekdays:{'18:30':[2]}}),'2026-12-29T15:30:00.000Z');
  assert.equal(at('2026-12-22T09:00Z',{...weekly,slots:[['18:30',null],['22:00',null]]}),'2026-12-22T19:00:00.000Z');
});
test('DST shifts and missing times',()=>{
  assert.equal(at('2026-03-07T23:00Z',{...plan,zone:'America/New_York'}),'2026-03-08T12:00:00.000Z');
  assert.equal(at('2026-03-07T23:00Z',{zone:'America/New_York',slots:[['02:30',null]]}),'2026-03-09T06:30:00.000Z');
});
