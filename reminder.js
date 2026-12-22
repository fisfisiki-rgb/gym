'use strict';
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

self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
self.addEventListener('push',event=>{
  event.waitUntil((async()=>{
    const details = event.data?.json() || {};
    const options = {icon:'./quest192.png',tag:'lifequest-test',body:'Bildirimlerin çalışıyor!'};
    let title = 'LifeQuest';
    if (!details.test) {
      let tasks = [];
      try {
        const cache = await caches.open('lifequest-notifications');
        const list = await (await cache.match('./push-labels')).json();
        tasks = list.filter(t=>t.time===details.time && t.done!==details.date);
      } catch { /* A cleared cache still needs a visible reminder. */ }
      options.tag = 'lifequest-'+details.date+'-'+details.time;
      title = tasks.length===1 ? 'LifeQuest · '+tasks[0].name : 'LifeQuest · Görev zamanı';
      options.body = tasks.length===1 ? details.time+' · Tamamla, '+tasks[0].gold+' altın kazan!' :
        tasks.map(t=>t.name).join(' · ') || 'Günlük görevlerine göz at.';
      if (tasks.length) options.data = {id:tasks[0].id};
    }
    await self.registration.showNotification(title,options);
  })());
});
