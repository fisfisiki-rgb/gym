'use strict';

(() => {
  const server = 'https://lifequest-save-8f3e0d.lifequest-notifications.workers.dev';
  const label = $('cloudMessage');
  const encoder = new TextEncoder();
  let busy = false, again = false, conflict = false, issue = '';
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
    const {_cloud,...data} = state;
    return data;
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
    if (!res.ok) throw new Error(String(res.status));
    return res.json();
  }

  const dateText = stamp=>new Date(stamp).toLocaleString('tr-TR',{dateStyle:'medium',timeStyle:'short'});
  function refresh() {
    const c = state._cloud;
    $('onlineProfile').hidden = !c;
    $('offlineProfile').hidden = !!c;
    $('cloudDot').hidden = !c;
    $('cloudDot').classList.toggle('warn',Boolean(c?.pending || issue || conflict));
    $('secretCode').textContent = $('secretCode').hidden ? '' : c?.code || '';
    $('profileState').textContent = conflict ? 'İki farklı kayıt var' :
      c?.pending ? 'Yükleme bekliyor' : 'Otomatik kayıt açık';
    $('lastSave').textContent = c?.stamp ? 'Son yedek · '+dateText(c.stamp) : 'İlk yedek henüz yüklenmedi.';
    $('syncNow').textContent = conflict ? 'Kayıtları karşılaştır' : 'Şimdi eşitle';
    label.textContent = busy ? 'Bağlanıyor…' : conflict ?
      'İki cihazda da değişiklik yapıldı. Devam etmek için hangi kaydı kullanacağını seç.' :
      issue || (c ? 'Görevlerin ve karakterin bu profile bağlı.' : 'Tek profil ile tüm cihazlarında kaldığın yerden devam et.');
    for (const b of document.querySelectorAll('#cloudPage button')) b.disabled = busy;
    $('previous').disabled = busy || conflict || !!c?.pending || !(c?.rev>1);
    $('erase').disabled = busy || !c?.rev;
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
  function install(data,code,row) {
    issue = '';
    conflict = false;
    $('codeIn').value = '';
    persist({...data,_cloud:{code,rev:row.rev,stamp:row.stamp}},true);
  }
  function fail(error) {
    if (error.message==='409') {conflict = true; if (location.hash!=='#bulut') toast('İki kayıt var. Bulut sekmesinde seçim yap.');}
    if (error.message==='404' && state._cloud && conflict) conflict=false;
    issue = ({
      '404':'Kayıt bulunamadı. Kodu kontrol et. Buluttan silindiyse bu cihazdaki ilerlemen korunur.',
      '413':'Bu kayıt bulut sınırını aşıyor. Yerel kopyan korunuyor.',
      invalid:'Kurtarma kodu geçersiz. Kodun tamamını kopyala.',
      quota:'Yerel depolama alanı yetersiz.'
    })[error.name==='QuotaExceededError'?'quota':error.message] ||
      'Buluta bağlanılamadı. Yerel kaydın korunuyor. Bağlantın gelince yeniden dene.';
  }
  async function run(job) {
    if (busy) {again = true;return;}
    busy=true;
    issue='';
    refresh();
    try {await job();} catch (e) {fail(e);}
    finally {
      busy=false;
      refresh();
      if (again) {again=false;sync();}
    }
  }
  async function upload(c) {
    const snapshot = game();
    const auth = await credentials(c.code);
    const blob = await encrypt(snapshot,auth.key);
    const row = await request('save',auth,{rev:c.rev,change:c.pending,blob});
    if (state._cloud?.code!==c.code || state._cloud.rev!==c.rev) return;
    const pending = state._cloud.pending===c.pending ? null : state._cloud.pending;
    persist({...state,_cloud:{code:c.code,rev:row.rev,stamp:row.stamp,pending}});
    if (pending) again=true;
  }
  function sync() {
    if (!state._cloud || conflict) return;
    return run(async()=>{
      const c = {...state._cloud};
      if (c.pending) return upload(c);
      if (document.querySelector('dialog[open]')) return;
      const auth = await credentials(c.code);
      const row = await request('read',auth,{rev:c.rev});
      if (!row.blob) return;
      const data = await decrypt(row.blob,auth.key);
      if (state._cloud?.code!==c.code || state._cloud.rev!==c.rev || state._cloud.pending ||
          document.querySelector('dialog[open]')) return;
      install(data,c.code,row);
    });
  }

  function describe(data) {
    const count = Object.values(data.days).reduce((n,d)=>n+Object.keys(d).length,0);
    const today = data.tasks.filter(t=>data.days[dayKey()]?.[t.id]).map(t=>t.name);
    const earned = Object.values(data.days).reduce((n,d)=>n+Object.values(d).reduce((a,b)=>a+b,0),0);
    const gold = data.purchases.reduce((n,p)=>n-p.gold,earned);
    const completed = today.length ? 'Bugün tamamlananlar · '+today.slice(0,4).join(', ')+(today.length>4?'…':'') : 'Bugün tamamlanan görev yok';
    return data.tasks.length+' görev · '+count+' tik · '+gold+' altın. '+completed+'.';
  }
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
      const row=await request(mode==='previous'?'previous':'read',auth,{rev:0});
      const data=await decrypt(row.blob,auth.key);
      const summary = dateText(row.stamp)+'\n'+describe(data)+'\n\nBu cihazda\n'+describe(state)+'\n\n';
      if (key!==fingerprint()) return;
      if (mode==='conflict') {
        ask('Hangi kayıt kullanılsın?', 'Bulutta · '+summary+' Seçtiğin kayıt iki cihazda da kullanılacak.',
          'Bulutu kullan',guard(key,()=>install(data,code,row)));
        const local = $('localChoice');
        local.hidden=false;
        local.onclick=guard(key,()=>{
          $('confirm').close();
          conflict=false;
          persist({...state,_cloud:{code,rev:row.rev,stamp:row.stamp,pending:makeId()}});
          sync();
        });
      } else if (mode==='previous') {
        ask('Önceki yedeğe dönülsün mü?',summary+' Bu yedek yeni kayıt olarak eşitlenecek.',
          'Geri yükle',guard(key,()=>{state={...data,_cloud:state._cloud};save();}));
      } else {
        ask('Bulut kaydı açılsın mı?', 'Bulutta · '+summary+' Yerel oyun verilerin bu kayıtla değişecek.',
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
  $('syncNow').onclick = ()=>conflict ? showRecord('conflict',state._cloud.code) : sync();
  $('previous').onclick = ()=>showRecord('previous',state._cloud.code);
  window.addEventListener('pagehide',()=>{
    $('secretCode').textContent='';
    $('secretCode').hidden=true;
    $('reveal').textContent='Kodu göster';
  });
  function detach() {
    issue='';
    conflict=false;
    $('secretCode').hidden=true;
    $('reveal').textContent='Kodu göster';
    persist(game());
  }
  $('unlink').onclick = ()=>ask('Cihazı ayırmak istiyor musun?',
    'Yerel ilerlemen kalacak. Tekrar bağlanmak için kurtarma kodunu sakla.','Ayır',guard(fingerprint(),detach));
  $('erase').onclick = ()=>ask('Tüm bulut yedekleri silinsin mi?',
    'Bu işlem geri alınamaz. Bu cihazdaki ilerlemen kalacak.','Kalıcı olarak sil',
    guard(fingerprint(),()=>run(async()=>{
      const c=state._cloud;
      await request('delete',await credentials(c.code),{rev:c.rev});
      if (state._cloud?.code===c.code) detach();
    })));
  window.addEventListener('questsave',()=>{if (state._cloud?.pending) sync();});
  window.addEventListener('online',sync);
  window.addEventListener('pageshow',sync);
  window.addEventListener('storage',e=>{
    if (e.key===KEY || e.key===null) {conflict=false;issue='';refresh();}
  });
  window.addEventListener('hashchange',()=>{if (location.hash==='#bulut') {refresh();sync();}});
  document.addEventListener('visibilitychange',()=>{if (!document.hidden || state._cloud?.pending) sync();});
  setInterval(()=>{if (!document.hidden && navigator.onLine && !busy) sync();},30000);
  refresh();
})();
