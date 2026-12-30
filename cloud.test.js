'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname,'cloud.js'),'utf8');

test('Bulutun her yanıtı sonuna kadar okunur, reddedilen de', async () => {
  // Unread answers fill the browser's keepalive quota and stop every later upload.
  const request = answer => vm.runInNewContext("const server = 'https://bulut.test';" + source.match(/async function request[\s\S]+?\n  \}/)[0] + ';request',
    {fetch:async () => answer, AbortSignal, JSON, Error, String});
  for (const status of [409,404,413]) {
    const answer = Response.json({rev:4},{status});
    await assert.rejects(request(answer)('save',{token:'t'},{rev:3}),error => error.message === String(status));
    assert.equal(answer.bodyUsed,true);
  }
  assert.equal(JSON.stringify(await request(Response.json({rev:5}))('save',{token:'t'},{rev:4})),'{"rev":5}');
});
