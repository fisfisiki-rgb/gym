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
  // Times before 04:00 close the previous day, so on the clock they fall one weekday later.
  function clockDays(task) {
    return (task.days || [0,1,2,3,4,5,6]).map(d=>isLate(task.time) ? (d+1)%7 : d);
  }
  // Removing the only scheduled weekday pauses a task until a new day is chosen.
  const canRemind = task => task.time && task.days?.length!==0;
  function calendar(tasks) {
    const now = new Date();
    const stamp = now.toISOString().replace(/[-:]/g,'').split('.')[0] + 'Z';
    const lines = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//LifeQuest//TR',
      'CALSCALE:GREGORIAN','X-WR-CALNAME:LifeQuest'];
    for (const task of tasks) {
      const [hour,minute] = task.time.split(':').map(Number);
      const start = new Date(now);
      start.setHours(hour,minute,0,0);
      if (task.once) {
        if (satisfiedOn(dayKey(now),task.id)) continue;
        if (dayKey(start)<task.once) {
          const due=new Date(task.once+'T12:00');
          start.setFullYear(due.getFullYear(),due.getMonth(),due.getDate()+Number(isLate(task.time)));
        }
        if (start<=now || isSkipped(task,dayKey(start))) start.setDate(start.getDate()+1);
      } else {
        while (start <= now || !plannedOn(task,dayKey(start)) || isSkipped(task,dayKey(start)) || satisfiedOn(dayKey(start),task.id))
          start.setDate(start.getDate()+1);
      }
      // Floating times keep recurring habits on the phone's local clock.
      const date = calendarKey(start).replace(/-/g,'') + 'T' + task.time.replace(':','') + '00';
      const summary = escapeText('LifeQuest · ' + task.name);
      const url = new URL('quest.html', location.href);
      url.hash = 'task-' + task.id;
      lines.push('BEGIN:VEVENT','UID:lifequest-' + task.id + '@fisfisiki-rgb.github.io',
        'DTSTAMP:' + stamp,'DTSTART:' + date,'DURATION:PT1M');
      if (!task.once) {
        const rule = task.days ? 'WEEKLY;BYDAY=' + clockDays(task).map(d=>['SU','MO','TU','WE','TH','FR','SA'][d]).join() : 'DAILY';
        lines.push('RRULE:FREQ=' + rule);
      }
      lines.push('SUMMARY:' + summary,'TRANSP:TRANSPARENT','CLASS:PRIVATE','URL:' + url.href,
        'DESCRIPTION:LifeQuest’te görevi aç\\n' + url.href,
        'BEGIN:VALARM','TRIGGER:PT0S','ACTION:DISPLAY','DESCRIPTION:' + summary,
        'END:VALARM','END:VEVENT');
    }
    lines.push('END:VCALENDAR','');
    return lines.map(fold).join('\r\n');
  }
  function selected() {
    const ids = [...$('alertList').querySelectorAll(':checked')].map(input=>input.value);
    return state.tasks.filter(task=>canRemind(task) && ids.includes(task.id));
  }
  $('calendarSelect').onclick = () => {
    const all=[...$('alertList').querySelectorAll('input')];
    const check=all.some(box=>!box.checked);
    for(const box of all) box.checked=check;
    $('alertList').onchange();
  };
  $('alertList').onchange = () => {
    $('calendarSelect').hidden=!$('alertList').querySelector('input');
    $('calendarSelect').textContent=$('alertList').querySelector('input:not(:checked)') ? 'Tümünü seç' : 'Seçimi temizle';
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
    $('testResult').textContent = '';
    const timed = state.tasks.filter(canRemind);
    $('alertList').replaceChildren(...timed.map(task=>{
      const row = document.createElement('label');
      const input = document.createElement('input');
      input.type = 'checkbox';
      input.checked = task.notify !== false;
      input.value = task.id;
      const time = document.createElement('time');
      time.textContent = task.days || task.once ? repeatText(task) + ' ' + task.time : task.time;
      row.append(input,task.name,time);
      return row;
    }));
    if (!timed.length) $('alertList').textContent = 'Önce saatli bir görev ekle.';
    $('alertList').onchange();
    renderNudges();
    refresh();
    prepare();
    loadStatus();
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
  let ready, publicKey, meta = null, busy = false, failed = false;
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
  function formatWhen(ms) {
    const date = new Date(ms);
    const time = date.toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'});
    const today = new Date();
    const key = calendarKey(date);
    if (key === calendarKey(today)) return 'Bugün ' + time;
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate()+1);
    if (key === calendarKey(tomorrow)) return 'Yarın ' + time;
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate()-1);
    if (key === calendarKey(yesterday)) return 'Dün ' + time;
    return date.toLocaleString('tr-TR',{weekday:'long',hour:'2-digit',minute:'2-digit'});
  }
  function renderMeta(on, denied) {
    const el = $('pushMeta');
    if (!el) return;
    if (!on || !supported || denied || !meta) {
      el.hidden = true;
      el.textContent = '';
      return;
    }
    const parts = [meta.next ? 'Sonraki bildirim: ' + formatWhen(meta.next) : 'Planlı bildirim yok'];
    if (meta.last?.at) {
      parts.push('Son gönderim: ' + formatWhen(meta.last.at) +
        (meta.last.accepted ? ' (iletildi)' : ' (iletilemedi)'));
    }
    el.textContent = parts.join(' · ');
    el.hidden = false;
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
    renderMeta(on, denied);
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
  async function loadStatus() {
    if (!supported || !enabled() || Notification.permission==='denied') return;
    try {
      await queue;
      if (!enabled()) return;
      const info = await api('/status');
      if (!enabled()) return;
      meta = {next:info.next??null,last:info.last??null};
    } catch (error) {
      if (error.message==='409') {
        localStorage.removeItem(flag);
        meta = null;
        failed = false;
        publicKey = null;
        $('testResult').textContent = 'Aboneliği yenilemek için bildirimleri tekrar aç.';
        await prepare();
        return;
      }
    } finally {refresh();}
  }
  async function worker() {
    await navigator.serviceWorker.register('./reminder.js',{scope:'./quest.html',updateViaCache:'none'});
    // The game is outside that scope. Its own registration lets it open on a dead network as well.
    navigator.serviceWorker.register('./reminder.js',{scope:'./napoleon.html',updateViaCache:'none'}).catch(()=>{});
    return navigator.serviceWorker.ready;
  }
  async function sync() {
    if (!enabled()) return;
    try {
      const reg = ready ||= await worker();
      const sub = await reg.pushManager.getSubscription();
      if (!sub || Notification.permission!=='granted') throw new Error('missing');
      const date = dayKey();
      // Nothing rings on a sick day. A day of rest still asks for kreatin and teeth.
      const leave = Object.keys(state.leave).filter(k=>k>=date);
      const offFor = t=>leave.filter(k=>state.leave[k].why==='sick' || !isCreatineTask(t) && !isTeethTask(t));
      const tasks = state.tasks
        .filter(t=>canRemind(t) && t.notify!==false && !(t.once && satisfiedOn(date,t.id)))
        .map(t=>({
          extra:t.extra,
          id:t.id,name:t.name,time:t.time,gold:t.gold,days:t.days,once:t.once,
          // A reached weekly target silences the task until Monday.
          rest:weekDone(t,shifted(date,1)) ? shifted(monday(date),7) : undefined,
          done:(satisfiedOn(date,t.id) || state.skipped[date]?.[t.id] || weekDone(t,date))?date:null
        })).concat(nudgeList()).map(t=>offFor(t).length ? {...t,off:offFor(t)} : t);
      // Only clock times and weekdays leave the device. The worker retrieves labels from the shared local cache.
      const cache = await caches.open('lifequest-notifications');
      await cache.put('./push-labels',Response.json(tasks));
      const slots = [], repeat = {};
      for (const time of new Set(tasks.map(t=>t.time))) {
        const group = tasks.filter(t=>t.time===time);
        const next = new Date();
        next.setHours(...time.split(':').map(Number),0,0);
        if (next <= new Date()) next.setDate(next.getDate()+1);
        const key = dayKey(next);
        // Skip the next occurrence if nothing is left to do or planned then.
        slots.push([time,group.some(t=>(t.once ? t.once <= key : runsOn(t,key)) && t.done!==key && !(key < t.rest) && !t.off?.includes(key)) ? null : calendarKey(next)]);
        const days = [...new Set(group.flatMap(t=>t.extra>=date?[...clockDays(t),(weekday(t.extra)+(isLate(t.time)?1:0))%7]:clockDays(t)))].sort();
        if (days.length<7) repeat[time] = days;
      }
      const info = await api('/sync',{subscription:sub.toJSON(),slots,weekdays:repeat,zone:Intl.DateTimeFormat().resolvedOptions().timeZone});
      failed = false;
      meta = {next:info.next??null,last:meta?.last??null};
      return info;
    } catch (error) {
      if (error.message==='missing' || error.message==='409') {
        localStorage.removeItem(flag);
        meta = null;
        failed = false;
        $('testResult').textContent = 'Aboneliği yenilemek için bildirimleri tekrar aç.';
        publicKey = null;
        await prepare();
      } else if (error.message==='400') {
        localStorage.removeItem(flag);
        meta = null;
        failed = false;
        publicKey = null;
        try {
          const reg = ready ||= await worker();
          await (await reg.pushManager.getSubscription())?.unsubscribe();
        } catch { /* Subscription may already be gone. */ }
        $('testResult').textContent = 'Bu tarayıcının bildirim aboneliği desteklenmiyor. Alternatif olarak takvime aktarabilirsin.';
        if (!$('alerts').open) toast('Bildirim aboneliği desteklenmiyor.');
      } else {
        failed = true;
        if (!$('alerts').open) {
          toast('Bildirim güncellenemedi. Zil simgesinden tekrar dene.');
        }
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
        let remoteCleaned = true;
        try {
          await api('/disable');
        } catch {
          remoteCleaned = false;
        }
        localStorage.removeItem(flag);
        localStorage.removeItem(tokenKey);
        publicKey = null;
        meta = null;
        failed = false;
        try {
          const reg = ready ||= await worker();
          await (await reg.pushManager.getSubscription())?.unsubscribe();
        } catch { /* Subscription may already be gone. */ }
        try {
          await caches.delete('lifequest-notifications');
        } catch { /* Ignore cache cleanup errors. */ }
        $('testResult').textContent = remoteCleaned
          ? 'Abonelik silindi.'
          : 'Sunucuya ulaşılamadı; bu cihazda bildirimler kapatıldı.';
      } else {
        // Subscribe directly inside the tap handler, as required by mobile Safari.
        await ready.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:publicKey});
        localStorage.setItem(flag,'on');
        const result = await update();
        if (result) {
          $('testResult').textContent = result.next
            ? 'Bildirimler açıldı.'
            : 'Bildirimler açıldı. Saatli görev eklediğinde planlanır.';
        }
      }
    } catch {
      if (Notification.permission === 'denied') {
        $('testResult').textContent = '';
      } else {
        $('testResult').textContent = 'İşlem tamamlanamadı. Normal bir sekmede internet bağlantını ve bildirim iznini kontrol et.';
      }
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
  window.addEventListener('storage',e=>{
    if (e.key!==flag) return;
    if (!enabled()) meta = null;
    refresh();
  });
  document.addEventListener('visibilitychange',()=>{if (!document.hidden) update();});
  if ('serviceWorker' in navigator) {
    worker().then(reg=>{ready ||= reg;}).catch(()=>{});
  }
  refresh();
  update();
  if (location.hash === '#bildirimler') {
    history.replaceState(null,'',location.pathname + location.search);
    $('bell').click();
  }
})();
