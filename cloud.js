'use strict';

(() => {
  const server = 'https://lifequest-save-8f3e0d.lifequest-notifications.workers.dev';
  const label = $('cloudMessage');
  const encoder = new TextEncoder();
  let busy = false, again = false, conflict = false, issue = '', asked = false;
  // next: a job pressed while the automatic check runs. waiting: a record that arrived behind an open dialog.
  // gone: the profile was deleted from the cloud. pressed: the user asked for this round and gets an answer.
  let next = null, waiting = false, gone = false, pressed = false, silent = false, checked = 0, moved = {}, note = '';
  function encode(bytes) {
    let s = '';
    for (let i=0;i<bytes.length;i+=8192) s+=String.fromCharCode(...bytes.subarray(i,i+8192));
    return btoa(s).replaceAll('+','-').replaceAll('/','_').replaceAll('=','');
  }
  function decode(s) {
    return Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/')),c=>c.charCodeAt(0));
  }
  function random(size) {return crypto.getRandomValues(new Uint8Array(size));}
  function game() {
    const {_cloud,napoleon,...data} = state;
    return data;
  }
  // What a backup holds: the quest record and, next to it, the Napoleon save.
  function backup() {
    const napoleon = NapoleonSave.read();
    return napoleon ? {...game(),napoleon} : game();
  }
  // Changes nobody has to choose between: a Napoleon game played here, a freeze spent while settling the past days,
  // focus sessions, which are joined.
  const played = ()=>{
    const mark = NapoleonSave.mark();
    return Boolean(state._cloud?.froze || state._cloud?.studied) || Boolean(mark) && mark!==state._cloud?.sim;
  };
  // The record as the cloud last had it. When two devices changed it, this copy shows who changed what.
  const BASE = 'lifequest.cloud.v1';
  let held = '';
  const mark = c=>c.rev+':'+c.stamp;
  function remember(row,data) {
    // Without room for a copy the old question remains. Do not fetch the record again every time.
    held = mark(row);
    try {
      const json = JSON.stringify({mark:held,data});
      if (json.length>700000) throw new Error('size');
      localStorage.setItem(BASE,json);
    } catch {localStorage.removeItem(BASE);}
  }
  function base(c) {
    try {
      const copy = JSON.parse(localStorage.getItem(BASE));
      if (copy?.mark!==mark(c)) return null;
      held = copy.mark;
      return copy.data;
    } catch {return null;}
  }
  // The random recovery code stays on this device. Send only a separate derived
  // bearer credential and the authenticated ciphertext to the storage Worker.
  async function credentials(code) {
    if (!/^LQ-[a-zA-Z0-9_-]{43}$/.test(code) || encode(decode(code.slice(3)))!==code.slice(3))
      throw new Error('invalid');
    const hash = await crypto.subtle.digest('SHA-256',encoder.encode('lifequest:sync:'+code));
    const token = Array.from(new Uint8Array(hash),b=>b.toString(16).padStart(2,'0')).join('');
    const key = await crypto.subtle.importKey('raw',decode(code.slice(3)),'AES-GCM',false,['encrypt','decrypt']);
    return {token,key};
  }
  async function encrypt(data,key) {
    const iv = random(12);
    const ciphertext = await crypto.subtle.encrypt({name:'AES-GCM',iv},key,encoder.encode(JSON.stringify(data)));
    const bytes = new Uint8Array(12+ciphertext.byteLength);
    bytes.set(iv);
    bytes.set(new Uint8Array(ciphertext),12);
    return encode(bytes);
  }
  async function decrypt(blob,key) {
    const bytes = decode(blob);
    const data = await crypto.subtle.decrypt({name:'AES-GCM',iv:bytes.slice(0,12)},key,bytes.slice(12));
    const decoded = JSON.parse(new TextDecoder().decode(data));
    if (!Array.isArray(decoded.tasks) || !Array.isArray(decoded.purchases) ||
        !Array.isArray(decoded.rewards) || !decoded.days || !decoded.kept || decoded._cloud)
      throw new Error('invalid');
    return withSkills(decoded);
  }
  async function request(path,auth,body) {
    const json = JSON.stringify(body);
    if (json.length>1450000) throw new Error('413');
    const res = await fetch(server+'/'+path,{
      method:'POST',headers:{Authorization:'Bearer '+auth.token,'Content-Type':'application/json'},
      body:json,keepalive:json.length<60000,signal:AbortSignal.timeout(15000)
    });
    // Read every answer to its end. The browser counts an unread one as still running, and after a few
    // of them the 64 KB allowed for keepalive requests is used up: no further upload would start.
    const answer = await res.text();
    if (!res.ok) throw new Error(String(res.status));
    checked = Date.now();
    return JSON.parse(answer);
  }

  const dateText = stamp=>new Date(stamp).toLocaleString('tr-TR',{dateStyle:'medium',timeStyle:'short'});
  function refresh() {
    const c = state._cloud, working = busy && !silent;
    $('onlineProfile').hidden = !c;
    $('offlineProfile').hidden = !!c;
    $('cloudDot').hidden = !c;
    $('cloudDot').classList.toggle('warn',Boolean(c?.pending || c?.studied || issue || conflict || gone));
    $('secretCode').textContent = $('secretCode').hidden ? '' : c?.code || '';
    $('profileState').textContent = conflict ? 'İki farklı kayıt var' : gone ? 'Bulut kaydı yok' :
      c?.pending || c?.studied ? 'Yükleme bekliyor' : 'Otomatik kayıt açık';
    $('lastCheck').textContent = checked ? 'Son eşitleme · '+new Date(checked).toLocaleTimeString('tr-TR') : 'Bu açılışta henüz eşitlenmedi.';
    $('lastSave').textContent = c?.stamp ? 'Buluttaki son değişiklik · '+dateText(c.stamp) : 'İlk yedek henüz yüklenmedi.';
    $('syncNow').textContent = conflict ? 'Kayıtları karşılaştır' : gone ? 'Buluta yeniden yükle' : working ? 'Eşitleniyor…' : 'Şimdi eşitle';
    label.textContent = working ? 'Bağlanıyor…' : conflict ?
      'İki cihazda da değişiklik yapıldı. Devam etmek için hangi kaydı kullanacağını seç.' :
      issue || note || (c ? 'Görevlerin, karakterin, odak süren ve Napolyon oyunun bu profile bağlı.' : 'Tek profil ile tüm cihazlarında kaldığın yerden devam et.');
    for (const b of document.querySelectorAll('#cloudPage button')) b.disabled = working;
    $('previous').disabled = working || conflict || gone || !!c?.pending || !(c?.rev>1);
    $('erase').disabled = working || gone || !c?.rev;
  }
  function persist(data,notify=false) {
    localStorage.setItem(KEY,JSON.stringify(data));
    state = data;
    if (notify) {
      day = dayKey();
      render();
      window.dispatchEvent(new Event('questsave'));
    }
    refresh();
  }
  function fingerprint() {
    const c = state._cloud;
    return [c?.code,c?.rev,c?.pending].join(':');
  }
  // The session that is only in one of the two records is kept in any case.
  const join = (data,other)=>Study.join(data,other,focusReward,goldOf);
  function install(data,code,row) {
    issue = '';
    conflict = gone = false;
    moved.got = true;
    $('codeIn').value = '';
    const {napoleon,...quest} = data;
    remember(row,quest);
    NapoleonSave.absorb(napoleon);
    const sim = NapoleonSave.same(napoleon,NapoleonSave.read()) ? NapoleonSave.mark() : 0;
    const studied = join(quest,state) ? makeId() : undefined;
    persist({...quest,_cloud:{code,rev:row.rev,stamp:row.stamp,sim,studied}},true);
    if (played()) sync();
  }
  // Both devices changed the record. Put their changes together and send the result.
  function combine(from,data,code,row) {
    const {napoleon,...quest} = data, own = game();
    const {data:merged,dates} = Merge.records(from,own,quest,MAX_FREEZES);
    NapoleonSave.absorb(napoleon);
    const sim = NapoleonSave.same(napoleon,NapoleonSave.read()) ? NapoleonSave.mark() : 0;
    join(merged,own);
    state = merged;
    // Ticks of two devices can complete a day only together.
    const today = dayKey();
    for (const date of dates) {
      day = date;
      if (date>=today || state.kept[date]===true || !dayGoal().met) continue;
      if (state.kept[date]==='frozen') state.freezes = Math.min(MAX_FREEZES,state.freezes+1);
      state.kept[date] = true;
    }
    day = today;
    if (!state.bonuses[day] && fullDayEligible()) state.bonuses[day] = {gold:FULL_DAY_GOLD, xp:FULL_DAY_XP};
    recordDay();
    remember(row,quest);
    moved.got = true;
    persist({...merged,_cloud:{code,rev:row.rev,stamp:row.stamp,sim,pending:Merge.same(merged,quest) ? null : makeId()}},true);
    if (played()) sync();
  }
  function fail(error) {
    if (error.message==='409') {conflict = true; if (location.hash!=='#bulut') toast('İki kayıt var. Bulut sekmesinde seçim yap.');}
    if (error.message==='404' && state._cloud) {
      conflict = false;
      gone = true;
      if (location.hash!=='#bulut') toast('Bulut kaydın bulunamadı. Bulut sekmesine bak.');
    }
    issue = gone ? 'Bu kayıt bulutta yok, silinmiş olabilir. Bu cihazdaki ilerlemen duruyor.' : ({
      '404':'Kayıt bulunamadı. Kodu kontrol et.',
      none:'Bulutta daha eski bir sürüm yok.',
      '413':'Bu kayıt bulut sınırını aşıyor. Yerel kopyan korunuyor.',
      invalid:'Kurtarma kodu geçersiz. Kodun tamamını kopyala.',
      quota:'Yerel depolama alanı yetersiz.'
    })[error.name==='QuotaExceededError'?'quota':error.message] ||
      'Buluta bağlanılamadı. Yerel kaydın korunuyor. Bağlantın gelince yeniden dene.';
  }
  function report() {
    if (!pressed) return;
    pressed = false;
    if (conflict || gone) return;
    note = issue ? '' : moved.sent && moved.got ? 'Eşitlendi. İki cihazın değişiklikleri birleşti.' :
      moved.sent ? 'Eşitlendi. Bu cihazdaki değişiklikler buluta gitti.' :
      moved.got ? 'Eşitlendi. Diğer cihazdaki değişiklikler geldi.' : 'Eşitlendi. Yeni değişiklik yok, bu cihaz güncel.';
    toast(issue.startsWith('Buluta bağ') ? 'Eşitlenemedi. İnternet bağlantını kontrol et.' : issue || note);
  }
  // quiet: the automatic check. It neither blocks the buttons nor swallows what is pressed meanwhile.
  async function run(job,quiet=false) {
    if (busy) {
      if (quiet) again = true;
      else {next = job;silent = false;refresh();}
      return;
    }
    busy=true;
    silent=quiet;
    issue='';
    refresh();
    try {await job();} catch (e) {fail(e);}
    finally {
      busy=false;
      if (next) {const job = next;next = null;run(job);}
      else if (again) {again=false;sync();}
      if (!busy) {
        report();
        refresh();
        window.dispatchEvent(new Event('cloudidle'));
      }
    }
  }
  // Until the cloud has answered, the days another device recorded may be missing here.
  window.cloudBusy = ()=>Boolean(state._cloud) && (busy || !asked || conflict);
  async function upload(c) {
    const snapshot = backup(), sim = NapoleonSave.mark();
    const auth = await credentials(c.code);
    const blob = await encrypt(snapshot,auth.key);
    const row = await request('save',auth,{rev:c.rev,change:c.pending,blob}).catch(e=>{
      // The answer got lost, the record may have arrived. This id shows later that the newer record is our own.
      if (!/^4\d\d$/.test(e.message) && state._cloud?.code===c.code)
        persist({...state,_cloud:{...state._cloud,lost:[...(state._cloud.lost || []).filter(id=>id!==c.pending),c.pending].slice(-6)}});
      throw e;
    });
    if (state._cloud?.code!==c.code || state._cloud.rev!==c.rev) return;
    const pending = state._cloud.pending===c.pending ? null : state._cloud.pending;
    const studied = state._cloud.studied===c.studied ? undefined : state._cloud.studied;
    const {napoleon,...quest} = snapshot;
    remember(row,quest);
    moved.sent = true;
    persist({...state,_cloud:{code:c.code,rev:row.rev,stamp:row.stamp,pending,sim,studied}});
    if (pending || studied) again=true;
  }
  const open = ()=>Boolean(document.querySelector('dialog[open]'));
  function sync() {
    asked = true;
    if (!state._cloud || conflict || gone) return;
    if (!busy) moved = {};
    return run(async()=>{
      const c = {...state._cloud};
      // Send at once: the phone may be locked next. If another device saved in the meantime,
      // take that record below and put both together.
      if (c.pending || c.studied) {
        try {return await upload({...c,pending:c.pending || c.studied});}
        catch (e) {if (e.message!=='409') throw e;}
      }
      if (open()) {waiting = true;return;}
      const auth = await credentials(c.code);
      let row = await request('read',auth,{rev:c.rev});
      if (!row.blob) {
        const now = state._cloud, still = ()=>state._cloud?.code===c.code && state._cloud.rev===c.rev;
        const copy = (pressed || held!==mark(c)) && base(c);
        // These changes never ask which record to keep. If another device saved
        // in the meantime, the next round takes that record first and merges this one into it.
        if (still() && (played() || pressed && copy && !Merge.same(copy,game())))
          return upload({...c,pending:now.pending || makeId()}).catch(e=>{if (e.message!=='409') throw e;});
        if (copy || held===mark(c)) return;
        // A device that was connected before this copy existed fetches it once.
        row = await request('read',auth,{rev:0});
        if (row.rev!==c.rev) {again = true;return;}
        const {napoleon,...quest} = await decrypt(row.blob,auth.key);
        if (still()) remember(row,quest);
        return;
      }
      const data = await decrypt(row.blob,auth.key), lost = state._cloud?.lost || [];
      let from = lost.includes(row.change) ? data : null;
      if (!from && lost.length) {
        // Another device may have saved on top of the record whose answer never came.
        const before = await request('previous',auth,{rev:0}).catch(()=>null);
        if (lost.includes(before?.change)) from = await decrypt(before.blob,auth.key);
      }
      if (state._cloud?.code!==c.code || state._cloud.rev!==c.rev) return;
      if (open()) {waiting = true;return;}
      if (!state._cloud.pending) return install(data,c.code,row);
      from ??= base(state._cloud);
      if (!from) throw new Error('409');
      const {napoleon,...start} = from;
      combine(start,data,c.code,row);
    },!pressed);
  }
  // The automatic check. Several events can announce the same return to the app.
  function glance() {
    const c = state._cloud;
    if (c?.pending || c?.studied || Math.abs(Date.now()-checked)>3000) sync();
  }

  function goldOf(data) {
    const earned = Object.values(data.days).reduce((n,d)=>n+Object.values(d).reduce((a,b)=>a+b,0),0) +
      Object.values(data.bonuses||{}).reduce((n,b)=>n+(b?.gold||0),0);
    const lootGold=Object.values(data.chests||{}).reduce((n,c)=>n+c.gold,0) +
      Object.values(data.rituals||{}).reduce((n,r)=>n+(r.chest||0),0) +
      Object.values(data.focus||{}).flat().reduce((n,f)=>n+f.g,0) + EnglishPlan.earned(data.english).gold + WisdomPlan.earned(data.wisdom).gold;
    return data.purchases.reduce((n,p)=>n-p.gold,earned+lootGold);
  }
  function describe(data,sim) {
    const count = Object.values(data.days).reduce((n,d)=>n+Object.keys(d).length,0);
    const today = data.tasks.filter(t=>data.days[dayKey()]?.[t.id]).map(t=>t.name);
    const completed = today.length ? 'Bugün tamamlananlar · '+today.slice(0,4).join(', ')+(today.length>4?'…':'') : 'Bugün tamamlanan görev yok';
    return data.tasks.length+' görev · '+count+' tik · '+goldOf(data)+' altın · '+Math.floor(Study.total(data.focus||{})/60)+' dk odak. '+completed+'.' +
      (sim ? '\n'+NapoleonSave.describe(sim) : '');
  }
  const kept = ' Odak süreleri birleşir.';
  const restored = ' Napolyon seferin de yedektekine döner, rekorların silinmez.';
  function guard(key,fn) {
    return ()=>{
      if (key!==fingerprint()) {issue='Kayıt değişti. Tekrar dene.';refresh();return;}
      fn();
    };
  }
  function showRecord(mode,code) {
    run(async()=>{
      const key=fingerprint();
      const auth=await credentials(code);
      const row=await request(mode==='previous'?'previous':'read',auth,{rev:0})
        .catch(e=>{throw mode==='previous' && e.message==='404' ? new Error('none') : e;});
      const data=await decrypt(row.blob,auth.key);
      const {napoleon,...quest} = data, sim = NapoleonSave.clean(napoleon);
      const summary = dateText(row.stamp)+'\n'+describe(data,sim)+'\n\nBu cihazda\n'+describe(state,NapoleonSave.read())+'\n\n';
      const joined = sim ? ' Napolyon rekorların birleşir, süren sefer en son oynadığın cihazdan gelir.' : '';
      if (key!==fingerprint()) return;
      if (mode==='conflict') {
        ask('Hangi kayıt kullanılsın?', 'Bulutta · '+summary+' Seçtiğin kayıt iki cihazda da kullanılacak.'+kept+joined,
          'Bulutu kullan',guard(key,()=>install(data,code,row)));
        const local = $('localChoice');
        local.hidden=false;
        local.onclick=guard(key,()=>{
          $('confirm').close();
          conflict=false;
          remember(row,quest);
          NapoleonSave.absorb(napoleon);
          join(state,quest);
          persist({...state,_cloud:{code,rev:row.rev,stamp:row.stamp,pending:makeId()}});
          sync();
        });
      } else if (mode==='previous') {
        ask('Önceki yedeğe dönülsün mü?',summary+' Bu yedek yeni kayıt olarak eşitlenecek.'+kept+(sim ? restored : ''),
          'Geri yükle',guard(key,()=>{NapoleonSave.absorb(napoleon,true);join(quest,state);state={...quest,_cloud:state._cloud};save();}));
      } else {
        ask('Bulut kaydı açılsın mı?', 'Bulutta · '+summary+' Yerel oyun verilerin bu kayıtla değişecek.'+kept+joined,
          'Kaydı aç',guard(key,()=>install(data,code,row)));
      }
    });
  }
  $('confirm').addEventListener('close',()=>{$('localChoice').hidden=true;});
  $('createProfile').onclick = ()=>{
    try {
      const code = 'LQ-'+encode(random(32));
      persist({...state,_cloud:{code,rev:0,pending:makeId()}});
      $('reveal').click();
      sync();
    } catch (error) {fail(error);refresh();}
  };
  $('signIn').onsubmit = e=>{e.preventDefault();showRecord('login',$('codeIn').value.trim());};
  $('reveal').onclick = ()=>{
    $('secretCode').hidden = !$('secretCode').hidden;
    $('reveal').textContent = $('secretCode').hidden ? 'Kodu göster' : 'Kodu gizle';
    refresh();
  };
  $('copy').onclick = async()=>{
    try {await navigator.clipboard.writeText(state._cloud.code);toast('Kurtarma kodu kopyalandı');}
    catch {if ($('secretCode').hidden) $('reveal').click();toast('Kodu seçip kopyala');}
  };
  $('syncNow').onclick = ()=>{
    if (conflict) return showRecord('conflict',state._cloud.code);
    if (gone) {
      gone = false;
      persist({...state,_cloud:{code:state._cloud.code,rev:0,pending:makeId()}});
    }
    pressed = true;
    note = '';
    sync();
  };
  $('previous').onclick = ()=>showRecord('previous',state._cloud.code);
  window.addEventListener('pagehide',()=>{
    $('secretCode').textContent='';
    $('secretCode').hidden=true;
    $('reveal').textContent='Kodu göster';
  });
  function detach() {
    issue=note='';
    conflict=gone=false;
    localStorage.removeItem(BASE);
    $('secretCode').hidden=true;
    $('reveal').textContent='Kodu göster';
    persist(game());
  }
  $('unlink').onclick = ()=>ask('Cihazı ayırmak istiyor musun?',
    'Yerel ilerlemen kalacak. Tekrar bağlanmak için kurtarma kodunu sakla.','Ayır',guard(fingerprint(),detach));
  $('erase').onclick = ()=>ask('Tüm bulut yedekleri silinsin mi?',
    'Bu işlem geri alınamaz. Bu cihazdaki ilerlemen kalacak.','Kalıcı olarak sil',
    guard(fingerprint(),()=>run(async()=>{
      const c=state._cloud, auth=await credentials(c.code);
      // Another device may have saved since. Its record is to go as well.
      const {rev}=await request('read',auth,{rev:0});
      await request('delete',auth,{rev});
      if (state._cloud?.code===c.code) detach();
    })));
  const backupStatus = $('backupStatus');
  const isObject = v => Boolean(v) && typeof v==='object' && !Array.isArray(v);
  const safeId = id => typeof id==='string' && id.trim().length>0 && id.length<=80 &&
    !['__proto__','constructor','prototype'].includes(id);
  function validDate(key) {
    if (typeof key!=='string' || !/^\d{4}-\d{2}-\d{2}$/.test(key)) return false;
    const [y,m,d] = key.split('-').map(Number);
    return calendarKey(new Date(y,m-1,d)) === key;
  }
  function parseBackup(text) {
    const clean = String(text||'').trim().replace(/^```(?:json)?\s*/i,'').replace(/\s*```$/,'').trim();
    if (!clean || clean.length>1500000) throw new Error('size');
    const raw = JSON.parse(clean);
    if (!isObject(raw) || !Array.isArray(raw.tasks) || !Array.isArray(raw.rewards) ||
        !Array.isArray(raw.purchases) || !isObject(raw.days))
      throw new Error('invalid');
    const taskIds = new Set();
    const tasks = raw.tasks.map(t=>{
      if (!isObject(t) || !safeId(t.id) || taskIds.has(t.id)) throw new Error('invalid');
      const name = typeof t.name==='string' ? t.name.trim() : '';
      const time = t.time == null ? '' : t.time;
      if (!name || name.length>60 || typeof time!=='string' || (time!=='' && !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)))
        throw new Error('invalid');
      const gold = Number(t.gold);
      if (!Number.isInteger(gold) || gold<1 || gold>999) throw new Error('invalid');
      taskIds.add(t.id);
      const task = {
        id:t.id, name, time, gold,
        icon:typeof t.icon==='string' && Object.hasOwn(symbols,t.icon) ? t.icon : 'water',
        required:Boolean(t.required)
      };
      if (time && t.notify === false) task.notify = false;
      if (typeof t.note==='string' && t.note.trim() && t.note.trim().length<=120) task.note = t.note.trim();
      if (Number.isInteger(t.target) && t.target>=2 && t.target<=99) task.target = t.target;
      if (typeof t.skill==='string' && Object.hasOwn(skills,t.skill)) task.skill = t.skill;
      if (typeof t.effort==='string' && Object.hasOwn(efforts,t.effort)) task.effort = t.effort;
      if (validDate(t.deadline)) task.deadline=t.deadline;
      if (validDate(t.extra)) task.extra=t.extra;
      if (Number.isInteger(t.weekly)&&t.weekly>0&&t.weekly<=7) task.weekly=t.weekly;
      if(Array.isArray(t.steps)) task.steps=t.steps.filter(x=>typeof x==='string' && x.length<=800).slice(0,12);
      if (validDate(t.created)) task.created = t.created;
      if (validDate(t.from)) task.from = t.from;
      if (library.some(i=>i.id===t.lib)) task.lib = t.lib;
      if (validDate(t.once)) {
        task.once = t.once;
      } else if (t.days != null) {
        if (!Array.isArray(t.days)) throw new Error('invalid');
        const days = [...new Set(t.days)].sort();
        if (!days.length && !(raw.gymScheduleUpdated===true && isGymTask(task))) throw new Error('invalid');
        if (days.some(d=>!Number.isInteger(d) || d<0 || d>6)) throw new Error('invalid');
        if (days.length<7) task.days = days;
      }
      return task;
    });
    const rewardIds = new Set();
    const rewards = raw.rewards.map(r=>{
      if (!isObject(r)) throw new Error('invalid');
      const name = typeof r.name==='string' ? r.name.trim() : '';
      const gold = Number(r.gold);
      if (!name || name.length>40 || !Number.isInteger(gold) || gold<1 || gold>9999)
        throw new Error('invalid');
      let id = safeId(r.id) ? r.id : makeId();
      if (rewardIds.has(id)) id = makeId();
      rewardIds.add(id);
      return {id, name, gold};
    });
    const days = {};
    for (const [date,awards] of Object.entries(raw.days)) {
      if (!validDate(date) || !isObject(awards)) throw new Error('invalid');
      const entries = {};
      for (const [id,amount] of Object.entries(awards)) {
        const value = Number(amount);
        if (!safeId(id) || !Number.isFinite(value) || value<=0) throw new Error('invalid');
        entries[id] = value;
      }
      if (Object.keys(entries).length) days[date] = entries;
    }
    const purchases = raw.purchases.map(p=>{
      if (!isObject(p)) throw new Error('invalid');
      const name = typeof p.name==='string' ? p.name.trim() : '';
      const gold = Number(p.gold);
      if (!name || name.length>60 || !Number.isFinite(gold) || gold<=0 || !validDate(p.date))
        throw new Error('invalid');
      const item = {id:safeId(p.id) ? p.id : makeId(), name, gold, date:p.date};
      if (p.used === false) item.used = false;
      else if (p.used === true) item.used = true;
      if (validDate(p.usedDate)) item.usedDate = p.usedDate;
      if (p.kind === 'gear' || p.kind === 'freeze' || p.kind === 'cosmetic' || p.kind === 'stake') item.kind = p.kind;
      if (safeId(p.rewardId)) item.rewardId = p.rewardId;
      return item;
    });
    let kept;
    if (raw.kept == null) {
      kept = Object.fromEntries(Object.keys(days).filter(d=>d<dayKey()).map(d=>[d,true]));
    } else if (isObject(raw.kept)) {
      kept = {};
      for (const [date,val] of Object.entries(raw.kept)) {
        if (validDate(date) && val) kept[date] = val==='free' ? 'free' : val==='frozen' ? 'frozen' : true;
      }
    } else {
      throw new Error('invalid');
    }
    const earnedSkills = {};
    if (isObject(raw.earnedSkills)) {
      for (const [date,map] of Object.entries(raw.earnedSkills)) {
        if (!validDate(date) || !isObject(map) || !days[date]) continue;
        const cleanMap = {};
        for (const [id,sk] of Object.entries(map)) {
          if (safeId(id) && days[date][id] && typeof sk==='string' && Object.hasOwn(skills,sk))
            cleanMap[id] = sk;
        }
        if (Object.keys(cleanMap).length) earnedSkills[date] = cleanMap;
      }
    }
    const earnedXP = {};
    if (isObject(raw.earnedXP)) {
      for (const [date,map] of Object.entries(raw.earnedXP)) {
        if (!validDate(date) || !isObject(map) || !days[date]) continue;
        const values = Object.entries(map).filter(([id,xp])=>
          safeId(id) && days[date][id] && Number.isInteger(xp) && xp>=0 && xp<=50);
        if (values.length) earnedXP[date] = Object.fromEntries(values);
      }
    }
    const archive = {};
    if (isObject(raw.archive)) {
      for (const [id,item] of Object.entries(raw.archive)) {
        if (!safeId(id) || !isObject(item) || typeof item.name!=='string' || !item.name.trim() ||
            item.name.length>60 || !validDate(item.created) || !validDate(item.deleted)) continue;
        archive[id] = {
          name:item.name.trim(),
          icon:Object.hasOwn(symbols,String(item.icon)) ? item.icon : 'water',
          skill:Object.hasOwn(skills,String(item.skill)) ? item.skill : 'focus',
          created:item.created, deleted:item.deleted
        };
        if (item.once===true) archive[id].once = true;
      }
    }
    const bonuses = {};
    if (isObject(raw.bonuses)) {
      for (const [date,b] of Object.entries(raw.bonuses)) {
        if (!validDate(date) || !isObject(b)) continue;
        const g = Number(b.gold), x = Number(b.xp);
        if (Number.isInteger(g) && g>0 && g<=500 && Number.isInteger(x) && x>0 && x<=500)
          bonuses[date] = {gold:g, xp:x};
        if (bonuses[date] && Array.isArray(b.tasks)) bonuses[date].tasks = b.tasks.filter(safeId);
      }
    }
    const counts = {};
    if (isObject(raw.counts)) {
      for (const [date,map] of Object.entries(raw.counts)) {
        if (!validDate(date) || !isObject(map)) continue;
        const entries = {};
        for (const [id,n] of Object.entries(map)) {
          if (safeId(id) && Number.isInteger(n) && n>=1 && n<=99) entries[id] = n;
        }
        if (Object.keys(entries).length) counts[date] = entries;
      }
    }
    const skipped = {};
    if (isObject(raw.skipped)) {
      for (const [date,map] of Object.entries(raw.skipped)) {
        if (!validDate(date) || !isObject(map)) continue;
        const entries = {};
        for (const [id,v] of Object.entries(map)) {
          if (safeId(id) && v) entries[id] = true;
        }
        if (Object.keys(entries).length) skipped[date] = entries;
      }
    }
    const shopIds = new Set(collection.scene.filter(i=>i.price).map(i=>i.id));
    const owned = Array.isArray(raw.owned) ? [...new Set(raw.owned.filter(id=>shopIds.has(id)))] : [];
    const freezes = Number.isInteger(raw.freezes) && raw.freezes>=0 ? Math.min(MAX_FREEZES, raw.freezes) : 0;
    const look = {};
    for (const kind of ['scene','title']) {
      const picked = kind==='scene' && raw.look?.scene==='ember' ? 'dusk' : raw.look?.[kind];
      if (collection[kind].some(item=>item.id===picked)) look[kind] = picked;
    }
    if (Number.isInteger(raw.look?.best) && raw.look.best>0) look.best = raw.look.best;
    const data = {tasks, rewards, days, kept, purchases, earnedSkills, earnedXP, archive, bonuses, counts, skipped, owned, freezes, look};
    if (raw.gymScheduleUpdated===true) data.gymScheduleUpdated = true;
    if (typeof raw.savingFor==='string' && raw.savingFor.length<=160) data.savingFor=raw.savingFor;
    if (validDate(raw.mainPlan?.start)) {
      data.mainPlan = {start:raw.mainPlan.start};
      const {need, wave} = raw.mainPlan;
      if (Number.isSafeInteger(wave) && wave>1) data.mainPlan.wave = Math.min(wave,mainWaves.length);
      if (Number.isSafeInteger(need) && need>0) data.mainPlan.need = need;
    }
    const {type, value} = raw.streakGoal || {};
    if (Number.isInteger(value) && (type==='percent' ? value>=10 && value<=100 : type==='count' && value>=1 && value<=99))
      data.streakGoal = {type, value};
    if (validDate(raw.seen)) data.seen = raw.seen;
    if (Number.isInteger(raw.headStart) && raw.headStart>=0 && raw.headStart<=1000000) data.headStart = raw.headStart;
    data.inventory=Array.isArray(raw.inventory)?[...new Set(raw.inventory.filter(i=>typeof i==='string'&&Object.hasOwn(equipment,i)))]:[];
    data.equip={};
    for(const id of data.inventory) {
      const slot=equipment[id].slot;
      if (raw.equip?.[slot]===id) data.equip[slot]=id;
    }
    data.bossHP={};
    for(const [k,hp] of Object.entries(isObject(raw.bossHP)?raw.bossHP:{}))
      if(validDate(k)&&Number.isInteger(hp)&&hp>=500&&hp<=10000) data.bossHP[k]=hp;
    data.chests={};
    for(const [k,chest] of Object.entries(raw.chests||{})){
      if(validDate(k)&&[100,200].includes(chest?.gold)&&validDate(chest.date)&&(!chest.item||data.inventory.includes(chest.item)))
        data.chests[k]={gold:chest.gold,item:chest.item,date:chest.date};
    }
    const whole = (v,max) => Number.isInteger(v) && v>=0 && v<=max;
    const line = (v,max) => typeof v==='string' && v.trim() && v.trim().length<=max ? v.trim() : undefined;
    data.focus={};
    for (const [date,list] of Object.entries(isObject(raw.focus)?raw.focus:{})) {
      if (!validDate(date) || !Array.isArray(list)) continue;
      const entries = list.filter(f=>isObject(f) && safeId(f.id) && whole(f.m,60) && (f.m>0 || whole(f.sec,3600)) && whole(f.g,12) && whole(f.x,24) &&
        Object.hasOwn(skills,String(f.s))).map(({id,m,sec,s,g,x,t})=>({id,m,...whole(sec,3600) && {sec},s,g,x,...safeId(t) && {t}}));
      if (entries.length) data.focus[date] = entries;
    }
    const gone = Array.isArray(raw.focusGone) ? [...new Set(raw.focusGone.filter(safeId))] : [];
    if (gone.length) data.focusGone = gone;
    data.rituals={};
    for (const [date,r] of Object.entries(isObject(raw.rituals)?raw.rituals:{})) {
      if (!validDate(date) || !isObject(r)) continue;
      const item = data.rituals[date] = {};
      if (r.planned===true && Array.isArray(r.picks)) {
        item.planned = true;
        item.picks = r.picks.filter(p=>isObject(p) && safeId(p.id) && line(p.cue,60)).slice(0,PICKS).map(p=>({id:p.id,cue:line(p.cue,60)}));
      }
      if (r.closed===true && whole(r.mood,moods.length) && r.mood && Object.hasOwn(obstacles,String(r.block)))
        Object.assign(item,{closed:true,mood:r.mood,block:r.block,win:line(r.win,120),coping:line(r.coping,120)});
      if (CHEST_GOLD.includes(r.chest)) item.chest = r.chest;
    }
    if (whole(raw.read,chapters.length)) data.read = raw.read;
    if (isObject(raw.nudges)) {
      const ok = v => typeof v==='string' && (v==='' || /^([01]\d|2[0-3]):[0-5]\d$/.test(v));
      if (ok(raw.nudges.plan) && ok(raw.nudges.close)) data.nudges = {plan:raw.nudges.plan,close:raw.nudges.close};
    }
    data.plans={};
    for(const [k,ids] of Object.entries(raw.plans||{})) if(validDate(k)&&Array.isArray(ids)) data.plans[k]=ids.filter(safeId);
    for(const key of ['hits','subticks']){
      data[key]={};
      for(const [date,entries] of Object.entries(raw[key]||{})){
        if(!validDate(date)||!isObject(entries)) continue;
        data[key][date]=Object.fromEntries(Object.entries(entries).filter(([id,v])=>safeId(id)&&
          (key==='hits'?days[date]?.[id]&&Number.isInteger(v)&&v>0&&v<=200:
          Array.isArray(v)&&v.every(i=>Number.isInteger(i)&&i>=0&&i<12))));
      }
    }
    const side = raw.side;
    if (isObject(side) && validDate(side.day) && Array.isArray(side.ids) && side.ids.length===SIDE_COUNT &&
        new Set(side.ids).size===SIDE_COUNT && side.ids.every(id=>library.some(i=>i.id===id && i.side)))
      data.side = {day:side.day, ids:[...side.ids], swaps:Number.isInteger(side.swaps) && side.swaps>0 ? side.swaps : 0};
    data.leave = {};
    for (const [date,item] of Object.entries(isObject(raw.leave)?raw.leave:{}))
      if (validDate(date) && ['sick','rest'].includes(item?.why)) data.leave[date] = {why:item.why,...item.frozen===true && {frozen:true}};
    if (isObject(raw.command)) {
      // What the user decided and wrote as an officer. Broken parts are left out one by one.
      const from = raw.command, command = data.command = {};
      const put = (key,value) => {if (value !== undefined) command[key] = value;};
      const list = value => Array.isArray(value) ? value.filter(isObject).slice(-400) : [];
      const some = value => value.length ? value : undefined;
      const byRank = (value,read) => {
        const map = Object.fromEntries(Object.entries(isObject(value)?value:{}).filter(([i])=>/^\d+$/.test(i) && whole(Number(i),NAPOLEON_RANKS.length-1))
          .map(([i,v])=>[Number(i),read(v)]).filter(([,v])=>v));
        return Object.keys(map).length ? map : undefined;
      };
      if (validDate(from.since) && from.since<=dayKey()) command.since = from.since;
      if (validDate(from.told)) command.told = from.told;
      if (whole(from.seen,NAPOLEON_RANKS.length-1)) command.seen = from.seen;
      put('unit',line(from.unit,24));
      put('motto',line(from.motto,100));
      if (Object.hasOwn(Rights.flags,String(from.flag))) command.flag = from.flag;
      put('seals',some(list(from.seals).filter(x=>safeId(x.id) && validDate(x.from)).map(x=>({id:x.id,from:x.from,...validDate(x.to) && {to:x.to}}))));
      put('vows',byRank(from.vows,v=>isObject(v) && line(v.text,120) && validDate(v.date) && {text:line(v.text,120),date:v.date}));
      put('prizes',byRank(from.prizes,v=>line(v,60)));
      if (validDate(from.order?.week) && Object.hasOwn(skills,String(from.order.skill))) command.order = {week:from.order.week,skill:from.order.skill};
      const sefer = x => isObject(x) && line(x.name,60) && validDate(x.from) && whole(x.goal,30) && x.goal ? {name:line(x.name,60),from:x.from,goal:x.goal} : null;
      if (sefer(from.campaign) && safeId(from.campaign.task)) command.campaign = {task:from.campaign.task,...sefer(from.campaign)};
      put('campaigns',some(list(from.campaigns).filter(x=>sefer(x) && whole(x.count,30)).map(x=>({...sefer(x),count:x.count}))));
      put('honors',some(list(from.honors).filter(x=>validDate(x.date) && line(x.text,120)).map(x=>({date:x.date,text:line(x.text,120)}))));
      if (validDate(from.letter?.date) && line(from.letter.text,600)) command.letter = {text:line(from.letter.text,600),date:from.letter.date};
      if (Array.isArray(from.law)) put('law',some(from.law.map(x=>line(x,100)).filter(Boolean).slice(0,3)));
      const checks = Object.entries(isObject(from.checks)?from.checks:{}).filter(([k,v])=>validDate(k) && ['ok','fixed'].includes(v));
      if (checks.length) command.checks = Object.fromEntries(checks);
    }
    const napoleon = NapoleonSave.clean(raw.napoleon);
    if (napoleon) data.napoleon = napoleon;
    const army = ArmyTalk.clean(raw.army);
    if (army) data.army = army;
    const english = EnglishPlan.clean(raw.english);
    if (english) data.english = english;
    const force = ForcePlan.clean(raw.force);
    if (force) data.force = force;
    const wisdom = WisdomPlan.clean(raw.wisdom);
    if (wisdom) data.wisdom = wisdom;
    return withSkills(data);
  }
  function snapshotJson() {
    recordDay();
    return JSON.stringify(backup(), null, 2);
  }
  $('exportJson').onclick = () => {
    const filename = 'lifequest-' + dayKey() + '.json';
    const file = new Blob([snapshotJson()], {type:'application/json;charset=utf-8'});
    const link = document.createElement('a');
    link.href = URL.createObjectURL(file);
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(()=>URL.revokeObjectURL(link.href),60000);
    backupStatus.textContent = 'Yedek dosyası indirildi: ' + filename;
    toast('Yedek indirildi');
  };
  $('copyJson').onclick = async () => {
    const text = snapshotJson();
    try {
      await navigator.clipboard.writeText(text);
      backupStatus.textContent = 'JSON yedeği panoya kopyalandı.';
      toast('JSON kopyalandı');
    } catch {
      $('jsonIn').value = text;
      $('jsonIn').select();
      backupStatus.textContent = 'Kopyalanamadı; kutudan seçip elle kopyala.';
    }
  };
  function confirmRestore(text) {
    backupStatus.textContent = '';
    let data;
    try {
      data = parseBackup(text);
    } catch (error) {
      backupStatus.textContent = error.message==='size'
        ? 'Yedek dosyası çok büyük veya boş.'
        : 'Geçerli bir LifeQuest JSON yedeği değil.';
      return;
    }
    const key = fingerprint();
    const {napoleon,...quest} = data;
    const hint = 'Yedekte\n' + describe(data,napoleon) + '\n\nBu cihazda\n' + describe(state,NapoleonSave.read()) +
      '\n\nBu cihazdaki ilerleme seçtiğin yedekle değişecek.' + kept + (napoleon ? restored : '') +
      (state._cloud ? ' Bulut kaydın da bu yedekle güncellenecek.' : '');
    ask('Yerel yedek geri yüklensin mi?', hint, 'Geri yükle', guard(key, () => {
      NapoleonSave.absorb(napoleon,true);
      join(quest,state);
      state = state._cloud ? {...quest, _cloud:state._cloud} : quest;
      day = dayKey();
      save();
      $('jsonIn').value = '';
      $('importFile').value = '';
      $('pasteBackup').open = false;
      backupStatus.textContent = 'Yedek geri yüklendi.';
      toast('Yedek geri yüklendi');
    }));
  }
  $('importJson').onclick = () => {
    $('importFile').value = '';
    $('importFile').click();
  };
  $('importFile').onchange = async () => {
    const file = $('importFile').files?.[0];
    if (!file) return;
    if (file.size > 1500000) {
      backupStatus.textContent = 'Yedek dosyası çok büyük.';
      $('importFile').value = '';
      return;
    }
    try {
      confirmRestore(await file.text());
    } catch {
      backupStatus.textContent = 'Dosya okunamadı.';
    }
  };
  $('applyJson').onclick = () => confirmRestore($('jsonIn').value);

  window.addEventListener('questsave',()=>{if (state._cloud?.pending || state._cloud?.studied) sync();});
  window.addEventListener('online',sync);
  window.addEventListener('pageshow',glance);
  window.addEventListener('focus',glance);
  document.addEventListener('close',()=>{if (waiting && !open()) {waiting = false;sync();}},true);
  window.addEventListener('storage',e=>{
    if (e.key===KEY || e.key===null) {conflict=gone=false;issue=held='';refresh();}
  });
  window.addEventListener('hashchange',()=>{
    note='';
    if (location.hash==='#bulut') {refresh();sync();}
    else {$('jsonIn').value='';backupStatus.textContent='';}
  });
  document.addEventListener('visibilitychange',()=>{if (!document.hidden || state._cloud?.pending || state._cloud?.studied) glance();});
  setInterval(()=>{if (!document.hidden && navigator.onLine && !busy) glance();},30000);
  // A tab still running the previous version keeps a downloaded Napoleon save inside the quest record.
  if (state.napoleon) {
    NapoleonSave.absorb(state.napoleon);
    persist({...game(),...(state._cloud && {_cloud:state._cloud})});
  }
  refresh();
})();
