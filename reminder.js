'use strict';
const APP_CACHE = 'lifequest-app-v41';
const SHELL = [
  './quest.html',
  './adventure.js?v=39',
  './insights.js?v=39',
  './tale.js?v=39',
  './ritual.js?v=39',
  './quest.css?v=39',
  './art.js?v=39',
  './napoleon.js?v=41',
  './camp.js?v=39',
  './quest.js?v=41',
  './library.js?v=39',
  './character.js?v=39',
  './napoleon-save.js?v=40',
  './cloud.js?v=39',
  './alerts.js?v=39',
  './quest192.png',
  './quest512.png',
  './quest.webmanifest'
];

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
          : cache.add(url)));
    } catch { /* Push notifications must still install if shell caching fails. */ }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    try {
      // An update over a bad connection can miss files. Until all are here, the older copy stays.
      const cache = await caches.open(APP_CACHE);
      const files = await Promise.all(SHELL.map(url=>cache.match(url)));
      if (files.every(Boolean)) await Promise.all((await appCaches()).filter(name=>name!==APP_CACHE).map(name=>caches.delete(name)));
    } catch { /* Ignore cache cleanup failures. */ }
    await self.clients.claim();
  })());
});

// A phone can be connected to a network that never answers. Waiting for it kept the app on
// its dark start screen, although every file was already on the phone.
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
async function keep(req,res,isHtml) {
  const cache = await caches.open(APP_CACHE);
  if (isHtml) {
    const files = [...(await res.clone().text()).matchAll(/(?:src|href)="([\w-]+\.(?:js|css)\?v=\d+)"/g)].map(m=>'./'+m[1]);
    await Promise.all(files.map(async file=>await cache.match(file) || cache.add(file)));
  }
  await cache.put(isHtml ? './quest.html' : req,res);
}
async function download(event,isHtml) {
  const req = event.request, stop = new AbortController();
  const timer = setTimeout(()=>stop.abort(),60000);
  try {
    const res = await (isHtml
      ? fetch(req.url,{cache:'no-cache',credentials:'same-origin',signal:stop.signal})
      : fetch(req,{signal:stop.signal}));
    // The connection can also stall halfway through a file.
    await res.clone().arrayBuffer();
    if (res.ok && res.type==='basic') event.waitUntil(keep(req,res.clone(),isHtml).catch(()=>{}));
    return res;
  } finally {clearTimeout(timer);}
}
function unreachable() {
  return new Response('<!doctype html><html lang="tr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>LifeQuest</title>' +
    '<body style="margin:0;padding:22vh 24px;background:#10101c;color:#f4f1ff;font:17px/1.5 system-ui,sans-serif;text-align:center"><b style="font-size:23px">Bu ağdan LifeQuest’e ulaşılamıyor</b>' +
    '<p>İlerlemen bu telefonda duruyor, silinmedi. Mobil veriye geçip yeniden dene.</p><a href="./quest.html" style="display:inline-block;padding:12px 26px;border-radius:12px;background:#ffd166;color:#241a05;font-weight:700;text-decoration:none">Yeniden dene</a>',
    {status:503,headers:{'content-type':'text/html; charset=utf-8'}});
}
async function answer(event,isHtml) {
  const req = event.request;
  const fresh = download(event,isHtml), settled = fresh.catch(()=>null);
  event.waitUntil(settled);
  const copy = await stored(req,isHtml);
  if (copy) {
    const res = await Promise.race([settled,later(Date.now() < stalledUntil ? 0 : WAIT).then(()=>'slow')]);
    // The files of this page need not wait for the same dead connection again.
    if (res==='slow') stalledUntil = Date.now() + 15000;
    return res?.ok ? res : copy;
  }
  const old = await stored(req,true);
  // Failing here would leave the phone on a dark screen under a browser error.
  if (!old) return isHtml ? await Promise.race([settled,later(20000)]) || unreachable() : fresh;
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
  event.respondWith(answer(event,url.pathname.endsWith('/quest.html')));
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
        tasks = list.filter(t=>t.time===details.time && t.done!==key && (t.once ? t.once<=key : (t.extra===key || !t.days || t.days.includes(day.getUTCDay()))));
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
