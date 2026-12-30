'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = name => fs.readFileSync(path.join(__dirname,name),'utf8');
const base = 'https://ev.test/gym/';
const page = v => `<script src="quest.js?v=${v}"></script>`;

// The worker with a small in-memory cache. Its waits run 100 times faster.
function worker(network) {
  const store = new Map(), on = {}, address = r => new URL(r.url || r,base).href.split('#')[0];
  const open = async name => {
    if (!store.has(name)) store.set(name,new Map());
    const files = store.get(name);
    return {
      match:async (r,{ ignoreSearch } = {}) => {
        const cut = u => ignoreSearch ? u.split('?')[0] : u;
        const key = [...files.keys()].find(k => cut(k) === cut(address(r)));
        return key && new Response(files.get(key));
      },
      put:async (r,res) => { files.set(address(r),await res.text()); },
      add:async r => { files.set(address(r),await (await network(address(r))).text()); }
    };
  };
  const self = { location:{ href:base + 'reminder.js', origin:'https://ev.test' }, clients:{ claim() {} }, skipWaiting() {}, addEventListener:(type,fn) => { on[type] = fn; } };
  vm.runInNewContext(source('reminder.js'),{ self, URL, Response, AbortController, Promise, Date, clearTimeout,
    setTimeout:(fn,ms,...args) => setTimeout(fn,ms / 100,...args), Request:class { constructor(url) { this.url = new URL(url,base).href; } },
    caches:{ open, keys:async () => [...store.keys()], delete:async name => store.delete(name) },
    fetch:async r => { const res = await network(address(r)); Object.defineProperty(res,'type',{ value:'basic' }); return res; } });
  const fire = async (type,extra = {}) => {
    const jobs = [];
    let reply;
    on[type]({ ...extra, waitUntil:p => jobs.push(p), respondWith:p => { reply = p; } });
    return { reply, done:async () => { for (let i = 0; i < jobs.length; i++) await jobs[i].catch(() => {}); } };
  };
  const get = async url => fire('fetch',{ request:{ method:'GET', url:base + url } });
  return { store, open, fire, get, text:async url => (await (await get(url)).reply).text() };
}
const never = () => new Promise(() => {});
const shell = source('reminder.js').match(/APP_CACHE = '([^']+)'/)[1];

test('Önbellek listesi sayfanın istediği dosyalarla aynıdır',() => {
  const wanted = [...source('quest.html').matchAll(/(?:src|href)="([\w-]+\.(?:js|css)\?v=\d+)"/g)].map(m => './' + m[1]).sort();
  const kept = [...source('reminder.js').matchAll(/'(\.\/[\w-]+\.(?:js|css)\?v=\d+)'/g)].map(m => m[1]).sort();
  assert.deepEqual(kept,wanted);
});

test('Yanıt vermeyen veya ulaşılamayan ağda telefondaki kopya açılır',async () => {
  for (const network of [never,() => Promise.reject(new Error('yok')),async () => new Response('hata',{ status:503 })]) {
    const w = worker(network), cache = await w.open(shell);
    await cache.put('./quest.html',new Response(page(1)));
    await cache.put('./quest.js?v=1',new Response('eski'));
    assert.equal(await w.text('quest.html?x'),page(1));
    assert.equal(await w.text('quest.js?v=1'),'eski');
  }
});

test('Ağ çalışırken yeni sürüm gelir, dosyaları eksik sayfa kopyanın yerine geçmez',async () => {
  let broken = true;
  const w = worker(async url => {
    if (url.includes('quest.js') && broken) throw new Error('yok');
    return new Response(url.includes('.html') ? page(2) : 'yeni');
  });
  const cache = await w.open(shell);
  await cache.put('./quest.html',new Response(page(1)));
  for (const kept of [1,2]) {
    const { reply, done } = await w.get('quest.html');
    assert.equal(await (await reply).text(),page(2));
    await done();
    assert.equal(await (await cache.match('./quest.html')).text(),page(kept));
    broken = false;
  }
  assert.equal(await (await cache.match('./quest.js?v=2')).text(),'yeni');
});

test('Yarım kalan güncelleme eski kopyayı silmez, tam olan siler',async () => {
  for (const [network,left] of [[async url => { if (url.includes('camp')) throw new Error('yok'); return new Response('x'); },2],[async () => new Response('x'),1]]) {
    const w = worker(network);
    await (await w.open('lifequest-app-v1')).put('./camp.js?v=1',new Response('eski'));
    for (const step of ['install','activate']) await (await w.fire(step)).done();
    assert.equal(w.store.size,left);
    if (left === 2) assert.equal(await w.text('camp.js?v=39'),'eski');
  }
});

test('Oyun kurulumda dosyalarıyla birlikte saklanır ve ulaşılamayan ağda açılır',async () => {
  let up = true;
  const files = { 'napoleon.html':'<link href="oyun.css?v=2"><img src="napoleon/a.webp?v=3"><script src="oyun.js?v=2"></script>', 'oyun.css':"a{background:url('harita.svg?v=6')}" };
  const w = worker(async url => { if (!up) return never(); return new Response(files[url.split('/').pop().split('?')[0]] || 'x'); });
  await (await w.fire('install')).done();
  up = false;
  assert.equal(await w.text('napoleon.html#avrupa'),files['napoleon.html']);
  for (const file of ['oyun.js?v=2','oyun.css?v=2','harita.svg?v=6','napoleon/a.webp?v=3']) assert.ok(await w.text(file),file);
  assert.equal(await w.text('quest.html'),'x');
});

test('Hiç kopya yoksa karanlık ekran yerine açıklama gelir',async () => {
  for (const network of [never,() => Promise.reject(new Error('yok'))]) {
    const w = worker(network);
    assert.match(await w.text('quest.html'),/Bu ağdan LifeQuest’e ulaşılamıyor/);
  }
});

test('Odak resmi, çizimler ve yazı tipleri çevrimdışı sürümde bulunur',() => {
  const files = fs.readdirSync(path.join(__dirname,'assets')).filter(name=>/\.(woff2|svg|webp)$/.test(name));
  // The pictures are drawn by art.js. Their version there is the one the page asks for.
  const version = source('art.js').match(/'\.webp\?v=(\d+)'/)[1];
  assert.ok(files.includes('napolyon-okuyor.webp'));
  for (const file of files) {
    assert.ok(source('reminder.js').includes("'./assets/"+file+'?v='+version+"'"),file);
  }
  for (const name of ['quest.html','type.css','napoleon.html']) {
    for (const [,file] of source(name).matchAll(/['"](assets\/[\w.-]+\?v=\d+)['"]/g)) {
      assert.ok(source('reminder.js').includes("'./"+file+"'"),file);
    }
  }
});

test('Resim ve yazı tipleri aynı sürümde tekrar indirilmez, yeni sürümde yenilenir',async () => {
  const calls = [];
  const w = worker(async url => {calls.push(url);return new Response('yenilendi');});
  const cache = await w.open(shell);
  for (const name of ['assets/napolyon-okuyor.webp','assets/serif.woff2','assets/emblem.svg']) {
    await cache.put('./'+name+'?v=1',new Response('yerel'));
    assert.equal(await w.text(name+'?v=1'),'yerel');
    assert.equal(await w.text(name+'?v=2'),'yenilendi');
  }
  assert.equal(calls.length,3);
  assert.ok(calls.every(url=>url.endsWith('?v=2')));
});
