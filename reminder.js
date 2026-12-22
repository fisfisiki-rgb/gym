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
