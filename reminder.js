'use strict';
const APP_CACHE = 'lifequest-app-v38';
const SHELL = [
  './quest.html',
  './adventure.js?v=38',
  './insights.js?v=38',
  './tale.js?v=38',
  './ritual.js?v=38',
  './quest.css?v=38',
  './art.js?v=38',
  './napoleon.js?v=38',
  './camp.js?v=38',
  './quest.js?v=38',
  './library.js?v=38',
  './character.js?v=38',
  './napoleon-save.js?v=38',
  './cloud.js?v=38',
  './alerts.js?v=38',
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
      const names = await caches.keys();
      await Promise.all(names
        .filter(name=>name.startsWith('lifequest-app-') && name!==APP_CACHE)
        .map(name=>caches.delete(name)));
    } catch { /* Ignore cache cleanup failures. */ }
    await self.clients.claim();
  })());
});

self.addEventListener('fetch',event=>{
  const req = event.request;
  if (req.method!=='GET') return;
  const url = new URL(req.url);
  if (url.origin!==self.location.origin) return;
  const base = new URL('./',self.location.href).pathname;
  if (!url.pathname.startsWith(base)) return;
  event.respondWith((async()=>{
    try {
      const isHtml = req.mode==='navigate' || url.pathname.endsWith('/quest.html');
      const res = isHtml
        ? await fetch(req.url,{cache:'no-cache',credentials:'same-origin'})
        : await fetch(req);
      if (res.ok && res.type==='basic') {
        const copy = res.clone();
        event.waitUntil(caches.open(APP_CACHE).then(cache=>cache.put(req,copy)).catch(()=>{}));
      }
      return res;
    } catch {
      const cache = await caches.open(APP_CACHE);
      const hit = await cache.match(req) || await cache.match(req,{ignoreSearch:true});
      if (hit) return hit;
      if (req.mode==='navigate') {
        const page = await cache.match('./quest.html',{ignoreSearch:true});
        if (page) return page;
      }
      throw new Error('offline');
    }
  })());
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
