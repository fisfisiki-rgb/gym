import {test} from 'node:test';
import assert from 'node:assert/strict';
import {validatePlan} from './validate.js';

const p256dh = 'A'.repeat(87);
const auth = 'B'.repeat(22);
const base = (overrides = {}) => ({
  subscription: {
    endpoint: 'https://fcm.googleapis.com/fcm/send/example',
    keys: {p256dh, auth}
  },
  slots: [['18:30', null], ['08:00', '2026-12-22']],
  zone: 'Europe/Istanbul',
  ...overrides
});

test('accepts standard push hosts and Windows WNS subdomains', () => {
  for (const endpoint of [
    'https://fcm.googleapis.com/fcm/send/abc',
    'https://web.push.apple.com/def',
    'https://updates.push.services.mozilla.com/wpush/v2/ghi',
    'https://wns2-bl2p.notify.windows.com/w/?token=123'
  ]) {
    const plan = validatePlan(base({subscription: {endpoint, keys: {p256dh, auth}}}));
    assert.equal(plan.subscription.endpoint, endpoint);
    assert.deepEqual(plan.slots, [['08:00', '2026-12-22'], ['18:30', null]]);
  }
});

test('normalizes optional base64url padding on subscription keys', () => {
  const plan = validatePlan(base({
    subscription: {
      endpoint: 'https://web.push.apple.com/sub',
      keys: {p256dh: p256dh + '=', auth: auth + '=='}
    }
  }));
  assert.equal(plan.subscription.keys.p256dh, p256dh);
  assert.equal(plan.subscription.keys.auth, auth);
});

test('rejects disallowed hosts, bad padding, and malformed plans', () => {
  assert.throws(() => validatePlan(base({
    subscription: {endpoint: 'https://evil.example/push', keys: {p256dh, auth}}
  })));
  assert.throws(() => validatePlan(base({
    subscription: {endpoint: 'https://notify.windows.com/push', keys: {p256dh, auth}}
  })));
  assert.throws(() => validatePlan(base({
    subscription: {endpoint: 'https://a.b.notify.windows.com/push', keys: {p256dh, auth}}
  })));
  assert.throws(() => validatePlan(base({
    subscription: {endpoint: 'https://fcm.googleapis.com/a', keys: {p256dh: p256dh + '==', auth}}
  })));
  assert.throws(() => validatePlan(base({
    subscription: {endpoint: 'https://fcm.googleapis.com/a', keys: {p256dh, auth: auth + '='}}
  })));
  assert.throws(() => validatePlan(base({slots: [['25:00', null]]})));
  assert.throws(() => validatePlan(base({zone: 'Mars/Olympus'})));
});

test('accepts optional weekdays and rejects malformed ones', () => {
  assert.deepEqual(validatePlan(base()).weekdays, {});
  assert.deepEqual(validatePlan(base({weekdays: {'18:30': [1, 3, 5]}})).weekdays, {'18:30': [1, 3, 5]});
  for (const weekdays of [null, [], {'09:00': [1]}, {'18:30': []}, {'18:30': [7]}, {'18:30': [1, 1]}, {'18:30': '1'}])
    assert.throws(() => validatePlan(base({weekdays})));
});
