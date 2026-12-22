'use strict';

(() => {
  const prefKey = KEY + '.notifications';
  const sentKey = KEY + '.sent';
  const supported = 'Notification' in window && 'serviceWorker' in navigator &&
    typeof ServiceWorkerRegistration.prototype.showNotification === 'function';
  function enabled() {
    try {
      return supported && Notification.permission === 'granted' && localStorage.getItem(prefKey) === 'on';
    } catch {
      return false;
    }
  }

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
    $('alerts').showModal();
    $('alerts').scrollTop = 0;
  };

  // System notifications here are best effort while the page runs. No remote push or polling server.
  function refresh() {
    const on = enabled();
    const denied = supported && Notification.permission === 'denied';
    $('bell').classList.toggle('enabled',on);
    $('enableAlerts').hidden = !supported || denied;
    $('enableAlerts').textContent = on ? 'Bildirimleri kapat' : 'Bildirimleri aç';
    $('testAlert').hidden = !on;
    $('webStatus').textContent = !supported ? 'Bu tarayıcıda web bildirimi kullanılamıyor. Telefon takvimini kullanabilirsin.' :
      denied ? 'Bildirimler engellendi. İzni tarayıcının site ayarlarından açabilirsin.' :
      'Tamamlanmamış tüm görevler için web bildirimi ' + (on ? 'açık.' : 'kapalı.') +
      ' Tarayıcı uykuya geçerse bildirim gelmeyebilir. Çift uyarı almamak için tek yöntem seç.';
  }
  let registration;
  async function worker() {
    if (!registration) {
      await navigator.serviceWorker.register('./reminder.js',{scope:'./quest.html'});
      registration = await navigator.serviceWorker.ready;
    }
    return registration;
  }
  $('enableAlerts').onclick = async () => {
    const button = $('enableAlerts');
    button.disabled = true;
    try {
      if (enabled()) {
        localStorage.removeItem(prefKey);
      } else if (await Notification.requestPermission() === 'granted') {
        await worker();
        localStorage.setItem(prefKey,'on');
      }
      refresh();
      checkTime();
    } catch {
      $('webStatus').textContent = 'Bildirim ayarı kaydedilemedi. Telefon takvimini kullanabilirsin.';
    } finally {
      button.disabled = false;
    }
  };
  $('testAlert').onclick = async () => {
    try {
      const sw = await worker();
      await sw.showNotification('LifeQuest', {body:'Görev bildirimleri açık!',tag:'lifequest-test'});
      $('webStatus').textContent = 'Test bildirimi gönderildi. Görünmüyorsa cihazının bildirim ayarlarını kontrol et.';
    } catch {
      $('webStatus').textContent = 'Test gönderilemedi. Tarayıcının bildirim iznini kontrol et.';
    }
  };
  async function sendDue() {
    if (!enabled()) return;
    const now = new Date();
    const today = dayKey(now);
    const time = now.toTimeString().slice(0,5);
    const due = state.tasks.filter(t=>t.time === time && !state.days[today]?.[t.id]);
    if (!due.length) return;
    const sw = await worker();
    const sent = JSON.parse(localStorage.getItem(sentKey) || '{}');
    const ids = sent.date === today ? sent.ids : [];
    for (const task of due) {
      if (!enabled() || ids.includes(task.id) || state.days[today]?.[task.id]) continue;
      await sw.showNotification('LifeQuest · ' + task.name, {
        body:task.time + ' · Görevi tamamla, ' + task.gold + ' altın kazan!',
        tag:'lifequest-' + today + '-' + task.id, data:{id:task.id}
      });
      ids.push(task.id);
      localStorage.setItem(sentKey,JSON.stringify({date:today,ids}));
    }
  }
  async function checkTime() {
    if (!enabled()) return;
    try {
      if (navigator.locks) await navigator.locks.request(sentKey,sendDue);
      else await sendDue();
    } catch {
      $('webStatus').textContent = 'Bildirim gönderilemedi. İzinlerini kontrol et.';
    }
  }
  window.addEventListener('storage',event=>{
    if (event.key === prefKey) refresh();
  });
  document.addEventListener('visibilitychange',()=>{
    if (!document.hidden) {refresh();checkTime();}
  });
  refresh();
  checkTime();
  setInterval(checkTime,5000);
  if (location.hash === '#bildirimler') {
    history.replaceState(null,'',location.pathname + location.search);
    $('bell').click();
  }
})();
