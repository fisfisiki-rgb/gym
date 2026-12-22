'use strict';

(() => {
  // Fold iCalendar lines by UTF-8 byte count without splitting Turkish characters.
  function fold(line) {
    const encoder = new TextEncoder();
    let bytes = 0, output = '';
    for (const char of line) {
      const size = encoder.encode(char).length;
      if (bytes + size > 75) {
        output += '\r\n ';
        bytes = 1;
      }
      output += char;
      bytes += size;
    }
    return output;
  }
  function escapeText(text) {
    return text.replace(/([\\,;])/g,'\\$1').replace(/\r\n?|\n/g,'\\n');
  }
  function calendar(tasks) {
    const now = new Date();
    const stamp = now.toISOString().replace(/[-:]/g,'').split('.')[0] + 'Z';
    const lines = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//LifeQuest//TR',
      'CALSCALE:GREGORIAN','X-WR-CALNAME:LifeQuest'];
    for (const task of tasks) {
      const [hour,minute] = task.time.split(':').map(Number);
      const start = new Date(now);
      start.setHours(hour,minute,0,0);
      if (start <= now || state.days[dayKey(now)]?.[task.id]) start.setDate(start.getDate()+1);
      // Floating times keep recurring habits on the phone's local clock.
      const date = dayKey(start).replace(/-/g,'') + 'T' + task.time.replace(':','') + '00';
      const summary = escapeText('LifeQuest · ' + task.name);
      const url = new URL('quest.html', location.href);
      url.hash = 'task-' + task.id;
      lines.push('BEGIN:VEVENT','UID:lifequest-' + task.id + '@fisfisiki-rgb.github.io',
        'DTSTAMP:' + stamp,'DTSTART:' + date,'DURATION:PT1M','RRULE:FREQ=DAILY',
        'SUMMARY:' + summary,'TRANSP:TRANSPARENT','CLASS:PRIVATE','URL:' + url.href,
        'DESCRIPTION:LifeQuest’te görevi aç\\n' + url.href,
        'BEGIN:VALARM','TRIGGER:PT0S','ACTION:DISPLAY','DESCRIPTION:' + summary,
        'END:VALARM','END:VEVENT');
    }
    lines.push('END:VCALENDAR','');
    return lines.map(fold).join('\r\n');
  }
  function selected() {
    const ids = [...$('alertList').querySelectorAll(':checked')].map(input=>input.value);
    return state.tasks.filter(task=>ids.includes(task.id));
  }
  $('alertList').onchange = () => {
    $('calendar').disabled = !selected().length;
    $('exportStatus').textContent = '';
  };
  $('calendar').onclick = () => {
    const tasks = selected();
    if (!tasks.length) return;
    const file = new Blob([calendar(tasks)], {type:'text/calendar;charset=utf-8'});
    const link = document.createElement('a');
    link.href = URL.createObjectURL(file);
    link.download = 'LifeQuest.ics';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(()=>URL.revokeObjectURL(link.href),60000);
    $('exportStatus').textContent = 'Kurulumu tamamlamak için LifeQuest.ics dosyasını takvimine aktar. Aynı görevi iki kez ekleme.';
    $('instructions').open = true;
  };
  $('bell').onclick = () => {
    $('instructions').open = false;
    $('alertList').replaceChildren(...state.tasks.map(task=>{
      const row = document.createElement('label');
      const input = document.createElement('input');
      input.type = 'checkbox';
      input.checked = true;
      input.value = task.id;
      const time = document.createElement('time');
      time.textContent = task.time;
      row.append(input,task.name,time);
      return row;
    }));
    if (!state.tasks.length) $('alertList').textContent = 'Önce bir görev ekle.';
    $('alertList').onchange();
    refresh();
    prepare();
    $('calendarOption').open = false;
    $('alerts').showModal();
    $('alerts').scrollTop = 0;
  };

  const server = 'https://lifequest-push-8f3e0d.lifequest-notifications.workers.dev';
  const tokenKey = KEY + '.device';
  const flag = KEY + '.push';
  const needsInstall = (/iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1)) &&
    !(navigator.standalone || matchMedia('(display-mode: standalone)').matches);
  const supported = 'Notification' in window && 'PushManager' in window &&
    'serviceWorker' in navigator && 'caches' in window && !needsInstall;
  const button = $('enableAlerts');
  let ready, publicKey, busy = false, failed = false;
  let queue = Promise.resolve();
  function enabled() {
    try {return localStorage.getItem(flag)==='on';} catch {return false;}
  }
  async function api(path, data={}) {
    let token = localStorage.getItem(tokenKey);
    if (!token) {
      token = crypto.randomUUID();
      localStorage.setItem(tokenKey,token);
    }
    const res = await fetch(server+path,{
      method:'POST', headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},
      body:JSON.stringify(data),signal:AbortSignal.timeout(15000),keepalive:true
    });
    if (!res.ok) throw new Error(String(res.status));
    return res.json();
  }
  function refresh() {
    const on = enabled();
    const denied = supported && Notification.permission==='denied';
    $('bell').classList.toggle('enabled',on && !failed && !denied);
    $('webStatus').textContent = needsInstall ?
      'iPhone’da Safari’den Paylaş → Ana Ekrana Ekle’yi seç. LifeQuest’i yeni simgesinden açıp zile dokun.' :
      !supported ? 'Bu tarayıcı Web Push desteklemiyor. Telefonunda Safari veya Chrome ile aç.' :
      denied ? 'Bildirim izni kapalı. Cihaz ayarlarından LifeQuest bildirimlerine izin ver.' :
      on && failed ? 'Bildirimler güncellenemedi. Bağlantını kontrol edip yeniden dene.' :
      on ? 'Bildirimler açık. Uygulama kapalıyken de tamamlamadığın görevleri saatinde hatırlatırız.' :
      'Uygulama kapalıyken de görev saatinde telefonuna bildirim gelsin. Takvim gerekmez.';
    button.hidden = !supported || (denied && !on);
    button.disabled = busy;
    button.textContent = on ? 'Bildirimleri kapat' : 'Bildirimleri aç';
    $('testAlert').hidden = !on || !supported || denied;
    $('testAlert').textContent = failed ? 'Yeniden dene' : 'Test gönder';
  }
  async function prepare() {
    if (!supported || enabled() || busy || Notification.permission==='denied') return;
    busy = true;
    refresh();
    $('testResult').textContent = 'Bağlantı hazırlanıyor…';
    try {
      const [reg,info] = await Promise.all([worker(),api('/key')]);
      ready = reg;
      publicKey = Uint8Array.from(atob(info.key.replace(/-/g,'+').replace(/_/g,'/')+'='),c=>c.charCodeAt(0));
      const old = await ready.pushManager.getSubscription();
      if (old && String(new Uint8Array(old.options.applicationServerKey))!==String(publicKey)) {
        await old.unsubscribe();
      }
      $('testResult').textContent = '';
    } catch {
      publicKey = null;
      $('testResult').textContent = 'Sunucuya ulaşılamadı. Tekrar denemek için bildirimleri aç.';
    } finally {busy=false;refresh();}
  }
  async function worker() {
    await navigator.serviceWorker.register('./reminder.js',{scope:'./quest.html',updateViaCache:'none'});
    return navigator.serviceWorker.ready;
  }
  async function sync() {
    if (!enabled()) return;
    try {
      const reg = ready ||= await worker();
      const sub = await reg.pushManager.getSubscription();
      if (!sub || Notification.permission!=='granted') throw new Error('missing');
      const date = dayKey();
      const tasks = state.tasks.map(({id,name,time,gold})=>({
        id,name,time,gold,done:state.days[date]?.[id]?date:null
      }));
      // Only clock times leave the device. The worker retrieves labels from the shared local cache.
      const cache = await caches.open('lifequest-notifications');
      await cache.put('./push-labels',Response.json(tasks));
      const slots = [...new Set(tasks.map(t=>t.time))].map(time=>[
        time,tasks.some(t=>t.time===time && !t.done)?null:date
      ]);
      const info = await api('/sync',{subscription:sub.toJSON(),slots,zone:Intl.DateTimeFormat().resolvedOptions().timeZone});
      failed = false;
      return info;
    } catch (error) {
      failed = true;
      if (error.message==='missing' || error.message==='409') {
        localStorage.removeItem(flag);
        $('testResult').textContent = 'Aboneliği yenilemek için bildirimleri tekrar aç.';
        publicKey = null;
        await prepare();
      } else if (!$('alerts').open) {
        toast('Bildirim güncellenemedi. Zil simgesinden tekrar dene.');
      }
    } finally {refresh();}
  }
  function update() {
    if (supported && enabled()) queue = queue.catch(()=>{}).then(sync);
    return queue;
  }
  button.onclick = async () => {
    if (!enabled() && !publicKey) return prepare();
    busy = true;
    refresh();
    $('testResult').textContent = '';
    try {
      if (enabled()) {
        await queue;
        await api('/disable');
        localStorage.removeItem(flag);
        localStorage.removeItem(tokenKey);
        publicKey = null;
        const reg = ready ||= await worker();
        await (await reg.pushManager.getSubscription())?.unsubscribe();
        await caches.delete('lifequest-notifications');
        $('testResult').textContent = 'Abonelik silindi.';
      } else {
        // Subscribe directly inside the tap handler, as required by mobile Safari.
        await ready.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:publicKey});
        localStorage.setItem(flag,'on');
        const result = await update();
        if (result?.next) $('testResult').textContent = 'Sonraki uyarı · ' +
          new Date(result.next).toLocaleString('tr-TR',{weekday:'long',hour:'2-digit',minute:'2-digit'});
      }
    } catch {
      $('testResult').textContent = 'İşlem tamamlanamadı. Normal bir sekmede internet bağlantını ve bildirim iznini kontrol et.';
    } finally {busy=false;refresh();}
  };
  $('testAlert').onclick = async () => {
    $('testAlert').disabled = true;
    try {
      $('testResult').textContent = 'Gönderiliyor…';
      if (!await update()) throw new Error('sync');
      await api('/test');
      $('testResult').textContent = 'Test gönderildi. Telefonunun bildirimlerini kontrol et.';
    } catch (error) {
      $('testResult').textContent = error.message==='429' ? 'Yeni test için 15 saniye bekle.' : 'Test gönderilemedi. Aboneliği kapatıp tekrar açmayı dene.';
    } finally {$('testAlert').disabled=false;}
  };
  window.addEventListener('questsave',update);
  window.addEventListener('online',update);
  window.addEventListener('storage',e=>{if (e.key===flag) refresh();});
  document.addEventListener('visibilitychange',()=>{if (!document.hidden) update();});
  refresh();
  update();
  if (location.hash === '#bildirimler') {
    history.replaceState(null,'',location.pathname + location.search);
    $('bell').click();
  }
})();
