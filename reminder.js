'use strict';
const APP_CACHE = 'lifequest-app-v72';
const SHELL = [
  './quest.html',
  './type.css?v=59',
  './quest.css?v=71',
  './study.css?v=67',
  './journey.css?v=52',
  './analytics.css?v=46',
  './command.css?v=57',
  './army.css?v=71',
  './english.css?v=66',
  './force.css?v=70',
  './wisdom.css?v=72',
  './dark.css?v=59',
  './theme.js?v=46',
  './art.js?v=59',
  './character.js?v=72',
  './napoleon-rights.js?v=58',
  './napoleon.js?v=66',
  './library.js?v=66',
  './battle-model.js?v=56',
  './battle-dragon.js?v=56',
  './battle-enemies.js?v=56',
  './battle-fx.js?v=56',
  './adventure.js?v=57',
  './insights.js?v=57',
  './tale.js?v=42',
  './ritual.js?v=67',
  './quest.js?v=72',
  './study.js?v=67',
  './camp.js?v=67',
  './napoleon-save.js?v=57',
  './army-model.js?v=63',
  './army-view.js?v=62',
  './army-cast.js?v=61',
  './army-words.js?v=64',
  './army-words-more.js?v=66',
  './army-talk.js?v=66',
  './english-words.js?v=65',
  './english-art.js?v=65',
  './english-plan.js?v=66',
  './force-plan.js?v=70',
  './wisdom-words.js?v=72',
  './wisdom-plan.js?v=72',
  './merge.js?v=72',
  './cloud.js?v=72',
  './alerts.js?v=66',
  './journey.js?v=67',
  './analytics.js?v=72',
  './command.js?v=66',
  './army.js?v=66',
  './english.js?v=66',
  './force.js?v=70',
  './wisdom.js?v=72',
  './assets/arenalar.webp?v=59',
  './assets/askerler.webp?v=59',
  './assets/tas.webp?v=59',
  './assets/kul-daglari.webp?v=59',
  './assets/duellolar.webp?v=59',
  './assets/dm.woff2?v=59',
  './assets/efsaneler.webp?v=59',
  './assets/emblem.svg?v=59',
  './assets/italic.woff2?v=59',
  './assets/muhafizlar.webp?v=59',
  './assets/napolyon-okuyor.webp?v=59',
  './assets/serif.woff2?v=59',
  './assets/ufuklar.webp?v=59',
  './assets/vadiler.webp?v=59',
  './napoleon/tegmen.webp?v=33',
  './napoleon/ustegmen.webp?v=33',
  './napoleon/yuzbasi.webp?v=33',
  './napoleon/binbasi.webp?v=33',
  './napoleon/yarbay.webp?v=33',
  './napoleon/albay.webp?v=33',
  './napoleon/tuggeneral.webp?v=33',
  './napoleon/tumgeneral.webp?v=33',
  './napoleon/korgeneral.webp?v=33',
  './napoleon/orgeneral.webp?v=33',
  './napoleon/maresal.webp?v=33',
  './napoleon/baskonsul.webp?v=33',
  './napoleon/imparator.webp?v=33',
  './napoleon/study/tegmen.webp?v=1',
  './napoleon/study/ustegmen.webp?v=1',
  './napoleon/study/yuzbasi.webp?v=1',
  './napoleon/study/binbasi.webp?v=1',
  './napoleon/study/yarbay.webp?v=1',
  './napoleon/study/albay.webp?v=1',
  './napoleon/study/tuggeneral.webp?v=1',
  './napoleon/study/tumgeneral.webp?v=1',
  './napoleon/study/korgeneral.webp?v=1',
  './napoleon/study/orgeneral.webp?v=1',
  './napoleon/study/maresal.webp?v=1',
  './napoleon/study/baskonsul.webp?v=1',
  './napoleon/study/imparator.webp?v=1',
  './quest192.png',
  './quest512.png',
  './quest.webmanifest'
];
// The game has its own page and versions. Its files are read from the page itself.
const GAME = 'napoleon.html';

self.addEventListener('notificationclick',event=>{
  event.notification.close();
  event.waitUntil((async()=>{
    const url = new URL('quest.html',self.location.href);
    const id = event.notification.data?.id;
    if (id) url.hash = 'task-' + id;
    const pages = await self.clients.matchAll({type:'window',includeUncontrolled:true});
    const page = pages.find(client=>new URL(client.url).pathname === url.pathname);
    if (!page) return self.clients.openWindow(url.href);
    await page.focus();
    if (id) await page.navigate(url.href);
  })());
});

self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    try {
      const cache = await caches.open(APP_CACHE);
      await Promise.allSettled(SHELL.map(url=>
        url==='./quest.html'
          ? cache.add(new Request(url,{cache:'no-cache'}))
          : cache.add(url)).concat(fetch('./'+GAME,{cache:'no-cache'}).then(res=>res.ok && keep(null,res,GAME))));
    } catch { /* Push notifications must still install if shell caching fails. */ }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    try {
      // An update over a bad connection can miss files. Until all are here, the older copy stays.
      const cache = await caches.open(APP_CACHE);
      const files = await Promise.all([...SHELL,'./'+GAME].map(url=>cache.match(url)));
      if (files.every(Boolean)) await Promise.all((await appCaches()).filter(name=>name!==APP_CACHE).map(name=>caches.delete(name)));
    } catch { /* Ignore cache cleanup failures. */ }
    await self.clients.claim();
  })());
});

// A phone can be connected to a network that never answers. Waiting for it kept the app on
// its start screen, although every file was already on the phone.
const WAIT = 2500;
const WAIT_NEW = 10000;
let stalledUntil = 0;
const later = ms => new Promise(done=>setTimeout(done,ms,null));

async function appCaches() {
  const names = (await caches.keys()).filter(name=>name.startsWith('lifequest-app-') && name!==APP_CACHE);
  return [APP_CACHE,...names.reverse()];
}
async function stored(req,ignoreSearch) {
  try {
    for (const name of await appCaches()) {
      const hit = await (await caches.open(name)).match(req,{ignoreSearch});
      if (hit) return hit;
    }
  } catch { /* Without storage only the network is left. */ }
  return null;
}
// A page is kept only together with the files it names, so a stalled start never mixes versions.
async function keep(req,res,page) {
  const cache = await caches.open(APP_CACHE);
  const list = (text,pattern) => [...text.matchAll(pattern)].map(m=>'./'+m[1]);
  const add = async file => await cache.match(file) || cache.add(file);
  if (page) {
    const html = await res.clone().text(), files = list(html,/(?:src|href)="([\w-]+\.(?:js|css)\?v=\d+)"/g);
    await Promise.all(files.map(add));
    // Pictures are welcome but the page works without them.
    const pictures = list(html,/src="([\w/-]+\.webp\?v=\d+)"/g);
    for (const file of files.filter(name=>name.includes('.css')))
      pictures.push(...list(await (await cache.match(file)).text(),/url\('([\w/-]+\.svg\?v=\d+)'\)/g));
    await Promise.allSettled(pictures.map(add));
  }
  await cache.put(page ? './'+page : req,res);
}
async function download(event,page) {
  const req = event.request, stop = new AbortController();
  const timer = setTimeout(()=>stop.abort(),60000);
  try {
    const res = await (page
      ? fetch(req.url,{cache:'no-cache',credentials:'same-origin',signal:stop.signal})
      : fetch(req,{signal:stop.signal}));
    // The connection can also stall halfway through a file.
    await res.clone().arrayBuffer();
    if (res.ok && res.type==='basic') event.waitUntil(keep(req,res.clone(),page).catch(()=>{}));
    return res;
  } finally {clearTimeout(timer);}
}
function unreachable() {
  return new Response('<!doctype html><html lang="tr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>LifeQuest</title>' +
    '<body style="margin:0;padding:22vh 24px;background:#fffaf0;color:#2d291f;font:17px/1.5 system-ui,sans-serif;text-align:center"><b style="font-size:23px">Bu ağdan LifeQuest’e ulaşılamıyor</b>' +
    '<p>İlerlemen bu telefonda duruyor, silinmedi. Mobil veriye geçip yeniden dene.</p><a href="" style="display:inline-block;padding:12px 26px;border-radius:12px;background:#ffd166;color:#241a05;font-weight:700;text-decoration:none">Yeniden dene</a>',
    {status:503,headers:{'content-type':'text/html; charset=utf-8'}});
}
async function answer(event,page) {
  const req = event.request;
  // These large assets use a new URL for every release. Do not fetch them on every visit.
  if (req.cache!=='reload' && /\/assets\/[\w-]+\.(?:webp|woff2|svg)\?v=\d+$/.test(req.url)) {
    const exact = await stored(req,false);
    if (exact) return exact;
  }
  const fresh = download(event,page), settled = fresh.catch(()=>null);
  event.waitUntil(settled);
  const copy = await stored(req,Boolean(page));
  if (copy) {
    const res = await Promise.race([settled,later(Date.now() < stalledUntil ? 0 : WAIT).then(()=>'slow')]);
    // The files of this page need not wait for the same dead connection again.
    if (res==='slow') stalledUntil = Date.now() + 15000;
    return res?.ok ? res : copy;
  }
  const old = await stored(req,true);
  // Failing here would leave the phone on a blank screen under a browser error.
  if (!old) return page ? await Promise.race([settled,later(20000)]) || unreachable() : fresh;
  const res = await Promise.race([settled,later(WAIT_NEW)]);
  return res?.ok ? res : old;
}
self.addEventListener('fetch',event=>{
  const req = event.request;
  if (req.method!=='GET') return;
  const url = new URL(req.url);
  if (url.origin!==self.location.origin) return;
  const base = new URL('./',self.location.href).pathname;
  if (!url.pathname.startsWith(base)) return;
  event.respondWith(answer(event,['quest.html',GAME].find(name=>url.pathname===base+name)));
});
self.addEventListener('push',event=>{
  event.waitUntil((async()=>{
    const details = event.data?.json() || {};
    const options = {icon:'./quest192.png',tag:'lifequest-test',body:'Bildirimlerin çalışıyor!'};
    let title = 'LifeQuest';
    if (!details.test) {
      let tasks = [], known = false;
      try {
        const cache = await caches.open('lifequest-notifications');
        const list = await (await cache.match('./push-labels')).json();
        // Times before 04:00 belong to the previous day, as in dayKey().
        const day = new Date(details.date+'T12:00Z');
        if (details.time < '04:00') day.setUTCDate(day.getUTCDate()-1);
        const key = day.toISOString().slice(0,10);
        tasks = list.filter(t=>t.time===details.time && t.done!==key && !(key < t.rest) && !t.off?.includes(key) && (t.once ? t.once<=key : (t.extra===key || !t.days || t.days.includes(day.getUTCDay()))));
        known = true;
      } catch { /* A cleared cache still needs a visible reminder. */ }
      options.tag = 'lifequest-'+details.date+'-'+details.time;
      title = tasks.length===1 ? 'LifeQuest · '+tasks[0].name : 'LifeQuest · Görev zamanı';
      options.body = tasks.length===1 && tasks[0].body ? tasks[0].body :
        tasks.length===1 ? details.time+' · Tamamla, '+tasks[0].gold+' altın kazan!' :
        tasks.map(t=>t.name).join(' · ') || 'Günlük görevlerine göz at.';
      if (tasks.length) options.data = {id:tasks[0].id};
      else if (known) {
        // Browsers require a visible notice for every push, even on a day off.
        title = 'LifeQuest';
        options.body = 'Bu saatte bekleyen görevin yok.';
        options.silent = true;
      }
    }
    await self.registration.showNotification(title,options);
  })());
});
