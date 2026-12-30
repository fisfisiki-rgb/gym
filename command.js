'use strict';

// The rank as an office: record, headquarters, ceremonies, inspection and leave.
// napoleon.js works out the rank. This file shows it and stores what the user decides in state.command and state.leave.
(() => {
  const REST_UNTIL = 12;
  const EVENING = 18;
  const CAMPAIGN_DAYS = 30;
  const INSPECTED_FROM = 6;
  const bureaus = {power:'Talim', mind:'Kurmay', health:'Sıhhiye', focus:'Düzen', money:'Levazım', charm:'Moral'};
  // "7 günün 6’sı"
  const ofSeven = {4:'4’ü', 5:'5’i', 6:'6’sı', 7:'7’si'};
  const mine = () => state.command;
  const rankName = index => NAPOLEON_RANKS[index].name;
  const has = id => rankNow().index >= Rights.list.findIndex(r => r.app.id === id);
  const nightfall = () => {const h = new Date().getHours(); return h >= EVENING || h < DAY_START;};
  const longDate = key => new Date(key + 'T12:00').toLocaleDateString('tr-TR',{day:'numeric', month:'long', year:'numeric'});
  const change = write => {write(mine());save();};
  const button = (cls, text, action) => {
    const b = node('button',cls,text);
    b.type = 'button';
    b.onclick = action;
    return b;
  };
  const box = (cls, ...kids) => {
    const el = node('div',cls);
    el.append(...kids.filter(Boolean));
    return el;
  };

  /* Drawings: a shoulder board for every rank and the banner of the unit. */
  const svg = (view, cls, body) => {
    const t = document.createElement('template');
    t.innerHTML = '<svg viewBox="' + view + '" class="' + cls + '" aria-hidden="true">' + body + '</svg>';
    return t.content.firstElementChild;
  };
  const star = (x, y, r, fill) => '<polygon stroke="#573c0b" stroke-width=".6" stroke-linejoin="round" fill="' + fill + '" points="' +
    Array.from({length:10},(_, i) => {
      const a = Math.PI * (i / 5 - .5), q = i % 2 ? r * .43 : r;
      return (x + q * Math.cos(a)).toFixed(1) + ',' + (y + q * Math.sin(a)).toFixed(1);
    }).join(' ') + '"/>';
  const wreath = (x, y, r, fill) => [-1,1].flatMap(side => [20,52,84,116,146].map(deg => {
    const a = (90 - side * deg) * Math.PI / 180, lx = x + r * Math.cos(a), ly = y + r * Math.sin(a);
    return '<ellipse cx="' + lx.toFixed(1) + '" cy="' + ly.toFixed(1) + '" rx="' + (r * .15).toFixed(1) + '" ry="' + (r * .32).toFixed(1) +
      '" fill="' + fill + '" transform="rotate(' + (-side * deg + side * 68).toFixed(0) + ' ' + lx.toFixed(1) + ' ' + ly.toFixed(1) + ')"/>';
  })).join('');
  function insignia(index, cls = 'insignia') {
    const tier = RANK_TIERS.indexOf(rankTier(index)), step = index - RANK_TIERS[tier].from;
    const cloth = ['#314766','#26395c','#8c2c26','#4a2353'][tier], metal = ['#e0a266','#e6e9ec','#f6cd58','#ffd76a'][tier];
    const swords = '<g stroke="#f6e6b4" stroke-width="1.5" stroke-linecap="round" fill="none"><path d="M13 50 27 37M27 50 13 37"/><path d="m13.4 45.6 3.8 3.8m9.4-3.8-3.8 3.8" stroke="' + metal + '"/></g>';
    const marks = [
      () => [[31],[37,24],[42,30.5,19]][step].map(y => star(20,y,5.4,metal)).join(''),
      () => wreath(20,16.5,6.4,metal) + [[36],[43,32],[48.2,39.7,31.2]][step].map(y => star(20,y,step > 1 ? 4.2 : 4.8,metal)).join(''),
      () => swords + [[[20,24]],[[20,30],[20,18]],[[20,17],[14,28],[26,28]],[[14,17],[26,17],[14,29],[26,29]]][step].map(([x, y]) => star(x,y,5,metal)).join(''),
      () => [
        [34,-34].map(turn => '<g transform="rotate(' + turn + ' 20 37)" fill="' + metal + '"><rect x="17.3" y="24" width="5.4" height="26" rx="1.2" fill="#2d57a3" stroke="' + metal + '" stroke-width=".7"/>' +
          '<rect x="16.7" y="22.8" width="6.6" height="3.2" rx="1"/><rect x="16.7" y="48" width="6.6" height="3.2" rx="1"/><circle cx="20" cy="30" r="1"/><circle cx="20" cy="44" r="1"/></g>').join('') + star(20,16,5.6,metal),
        wreath(20,31,9.4,metal) + star(20,31,6,metal),
        wreath(20,40.8,9,metal) + '<path d="M11.5 27 9.8 15.2l5.6 4.6L20 12l4.6 7.8 5.6-4.6L28.5 27z" fill="' + metal + '" stroke="#573c0b" stroke-width=".7" stroke-linejoin="round"/><path d="M11.5 28.2h17" stroke="' + metal + '" stroke-width="2.2" stroke-linecap="round"/><circle cx="20" cy="12" r="1.7" fill="#fff3c9"/>'
      ][step]
    ][tier]();
    return svg('0 0 40 57',cls,'<path d="M7 10q0-3 3-4.3l8-3.2q2-.8 4 0l8 3.2q3 1.3 3 4.3v41q0 4-4 4H11q-4 0-4-4z" fill="' + cloth + '" stroke="#dcb04a" stroke-width="1.7"/>' +
      '<circle cx="20" cy="7" r="1.9" fill="#f4d174"/>' + marks);
  }
  const banner = () => svg('0 0 34 40','unitFlag','<path d="M5 4v34" stroke="#9a7738" stroke-width="2.6" stroke-linecap="round"/><circle cx="5" cy="3.6" r="2.2" fill="#e9bf55"/>' +
    '<path d="M6.3 6.5c7-4 12 3.5 24.5-.4v16.5c-12.5 3.9-17.5-3.6-24.5.4z" fill="' + Rights.flagColor(mine().flag) + '"/>' + star(18.4,14.4,4.6,'#f7d471'));

  /* Leave. A sick day can be reported afterwards, rest is taken in advance. Neither counts anywhere. */
  const leaveWindow = () => Object.keys(state.leave).filter(k => k > shifted(day,-RECORD_DAYS)).sort().reverse();
  const restUsed = () => leaveWindow().filter(k => state.leave[k].why === 'rest').length;
  const restLeft = () => Math.max(0,rankNow().tier.rest - restUsed());
  // The app is often not opened on such days. Then the tasks of the day are worked out from their schedule.
  const lostDays = () => Array.from({length:RECORD_DAYS},(_, i) => shifted(day,-i - 1)).filter(k => !state.leave[k] &&
    (rankNow().slips.includes(k) || state.kept[k] === 'frozen' || !state.kept[k] && plannedIds(k).length));
  function giveLeave(keys, why) {
    for (const k of keys) {
      const frozen = state.kept[k] === 'frozen';
      state.leave[k] = frozen ? {why, frozen:true} : {why};
      // A day whose goal was met keeps its place in the streak.
      if (k < day && state.kept[k] !== true) state.kept[k] = 'free';
      if (frozen) state.freezes = Math.min(MAX_FREEZES,state.freezes + 1);
    }
    save();
  }
  function dropLeave(k) {
    const {frozen} = state.leave[k];
    delete state.leave[k];
    if (k < day && state.kept[k] !== true) {
      if (frozen && state.freezes) {
        state.freezes--;
        state.kept[k] = 'frozen';
      } else delete state.kept[k];
    }
    save();
    toast('İzin kaldırıldı · ' + shortDate(k));
  }
  const dayName = k => k === day ? 'Bugün' : k === shifted(day,-1) ? 'Dün' : k === shifted(day,1) ? 'Yarın' :
    new Date(k + 'T12:00').toLocaleDateString('tr-TR',{day:'numeric', month:'long', weekday:'long'});
  function openLeave(why = 'sick', back = false) {
    if (day !== dayKey()) refreshDay();
    const list = node('div','leaveList'), note = node('p','leaveNote'), modes = node('div','modeSwitch');
    const fill = () => {
      const sick = why === 'sick', open = sick ? [...(state.leave[day] ? [] : [day]),...lostDays()] :
        [...(state.leave[day] || new Date().getHours() >= REST_UNTIL || new Date().getHours() < DAY_START ? [] : [day]),...(state.leave[shifted(day,1)] ? [] : [shifted(day,1)])];
      const quota = rankNow().tier.rest, left = restLeft();
      note.textContent = sick ? 'Hasta olduğun günleri seç. Seri ve sicil bu günleri saymaz. Harcanan Seri Koruma geri gelir.' :
        !quota ? 'Dinlenme emri Binbaşı rütbesinde açılır. Hastalık izni her rütbede açık.' :
        '30 günde ' + quota + ' dinlenme hakkın var, ' + left + ' tane kaldı. Kreatin, diş ve İngilizce o gün de şart. Bugün için saat ' + REST_UNTIL + '.00’ye kadar alınır.';
      const allowed = sick || left > 0;
      // Coming back after an illness, the days in a row that were just lost are what the user came for.
      const run = open.filter(k => k < day), gap = run.findIndex((k, i) => k !== shifted(day,-i - 1));
      const marked = !sick ? open.slice(0,1) : back ? run.slice(0,gap < 0 ? run.length : gap) : open.filter(k => k === day);
      list.replaceChildren(...(allowed ? open : []).map(k => {
        const label = node('label','check'), input = node('input');
        input.type = sick ? 'checkbox' : 'radio';
        input.name = 'leaveDay';
        input.value = k;
        input.checked = marked.includes(k);
        label.append(input,node('span','',dayName(k)),node('small','',k >= day ? '' : state.kept[k] === 'frozen' ? 'koruma harcandı' : 'eksik gün'));
        return label;
      }));
      if (allowed && !open.length) list.append(node('p','leaveNote',sick ? 'İzin yazılacak gün yok.' : 'Yarın için zaten izinlisin.'));
      $('commandSave').hidden = !allowed || !open.length;
      const taken = leaveWindow();
      if (taken.length) list.append(node('p','leaveHead','Alınan izinler'),...taken.map(k => {
        const row = box('leaveTaken',node('span','',dayName(k) + ' · ' + (state.leave[k].why === 'sick' ? 'hasta' : 'dinlenme')),
          button('textBtn','Kaldır',() => {dropLeave(k);fill();}));
        return row;
      }));
    };
    modes.append(...[['sick','Hasta'],['rest','Dinlenme']].map(([value,text]) => {
      const label = node('label'), radio = node('input');
      Object.assign(radio,{type:'radio', name:'leaveWhy', value, checked:value === why});
      radio.onchange = () => {why = value;fill();};
      label.append(radio,text);
      return label;
    }));
    edit('İzin bildir','',[modes,note,list],() => {
      const keys = [...list.querySelectorAll('input:checked')].map(input => input.value);
      if (!keys.length) return toast('Önce bir gün seç.'), false;
      giveLeave(keys,why);
      toast(why === 'sick' ? 'Geçmiş olsun. ' + (keys.length > 1 ? keys.length + ' gün' : dayName(keys[0])) + ' izinli yazıldı.' : 'Dinlenme emri verildi · ' + dayName(keys[0]));
    },'İzni yaz');
    fill();
  }

  /* One dialog serves every order the user can write. */
  let submit = null;
  function edit(title, hint, fields, done, label = 'Kaydet') {
    $('commandTitle').textContent = title;
    $('commandHint').textContent = hint;
    $('commandHint').hidden = !hint;
    $('commandFields').replaceChildren(...fields);
    $('commandSave').textContent = label;
    $('commandSave').hidden = false;
    submit = done;
    if (!$('commandDialog').open) $('commandDialog').showModal();
    $('commandDialog').scrollTop = 0;
  }
  $('commandForm').onsubmit = event => {
    event.preventDefault();
    if (day !== dayKey()) {$('commandDialog').close();return refreshDay();}
    if (submit() !== false) $('commandDialog').close();
  };
  function field(label, value, max, hint = '', rows = 0) {
    const wrap = node('label','commandField',label), input = node(rows ? 'textarea' : 'input');
    input.maxLength = max;
    input.value = value || '';
    input.placeholder = hint;
    input.autocomplete = 'off';
    if (rows) input.rows = rows;
    wrap.append(input);
    return {wrap, get:() => input.value.trim().replace(/[ \t]+/g,' '), set:text => {input.value = text;}, focus:() => input.focus()};
  }
  function choices(name, options, current) {
    const list = node('div','choiceList');
    list.append(...options.map(([value, text, detail]) => {
      const label = node('label','check'), radio = node('input');
      Object.assign(radio,{type:'radio', name, value, checked:value === current});
      label.append(radio,node('span','',text));
      if (detail) label.append(node('small','',detail));
      return label;
    }));
    return {list, get:() => list.querySelector('input:checked')?.value ?? ''};
  }

  function openUnit() {
    const name = field('Birliğin adı',mine().unit,24,'Örn. Demir Pençe'), colors = node('div','flagList');
    if (has('flag')) colors.append(...Object.entries(Rights.flags).map(([key, [text, color]]) => {
      const label = node('label'), radio = node('input'), dot = node('i');
      Object.assign(radio,{type:'radio', name:'flag', value:key, checked:key === (mine().flag || 'navy')});
      radio.setAttribute('aria-label',text);
      dot.style.background = color;
      label.append(radio,dot);
      label.title = text;
      return label;
    }));
    const kids = has('flag') ? [name.wrap,node('p','fieldHead','Sancak rengi'),colors] : [name.wrap,node('p','leaveNote','Sancak rengi Üsteğmen rütbesinde açılır.')];
    edit('Birliğin','Ad ve sancak Napolyon’un savaş masasında da görünür.',kids,() => change(c => {
      c.unit = name.get() || undefined;
      const flag = colors.querySelector('input:checked')?.value;
      if (flag) c.flag = flag;
    }));
  }
  const sealSlots = () => SEAL_RANKS.filter(r => rankNow().index >= r).length;
  const seals = () => (mine().seals || []).filter(s => !s.to && state.tasks.some(t => t.id === s.id));
  function openSeals() {
    const current = seals(), slots = sealSlots();
    const pool = state.tasks.filter(t => !t.once && (t.days?.length !== 0 || current.some(s => s.id === t.id)) && !isHardTask(t));
    if (!pool.length) return toast('Önce tekrar eden bir görev ekle.');
    const lists = Array.from({length:slots},(_, i) => choices('seal' + i,[['','Boş bırak'],...pool.map(t => [t.id,t.name,repeatText(t)])],current[i]?.id || ''));
    edit('Demir Mühür','Mühürlediğin görev kırmızı çizgi olur. Kaçırırsan gün temiz sayılmaz ve ihtar gelir. Mührü kaldırırsan yarın kalkar.',
      lists.flatMap((l, i) => [slots > 1 ? node('p','fieldHead',(i + 1) + '. mühür') : null,l.list]).filter(Boolean),() => {
        const wanted = [...new Set(lists.map(l => l.get()).filter(Boolean))];
        change(c => {
          // A seal set today leaves no trace. An older one still holds until the day is over.
          c.seals = (c.seals || []).filter(s => s.to || wanted.includes(s.id) || s.from < day)
            .map(s => s.to || wanted.includes(s.id) ? s : {...s, to:day});
          for (const id of wanted) if (!c.seals.some(s => s.id === id && !s.to)) c.seals.push({id, from:day});
        });
        if (wanted.length) toast('Mühür basıldı.');
      });
  }
  const vowOf = (index = rankNow().index) => Object.entries(mine().vows || {}).filter(([i]) => Number(i) <= index).sort((a, b) => b[0] - a[0])[0]?.[1];
  const vowRank = (index = rankNow().index) => Rights.list.findLastIndex ? Rights.list.findLastIndex((r, i) => r.vow && i <= index) :
    Rights.list.reduce((last, r, i) => r.vow && i <= index ? i : last,-1);
  function openVow() {
    const index = vowRank(), text = field('Yeminin',vowOf()?.text || Rights.at(index).vow,120,'',2);
    edit('Yeminini yenile','İhtar geldiğinde ve rütben düştüğünde karşına bu cümle çıkar.',[text.wrap],() => {
      if (!text.get()) return text.focus(), false;
      change(c => {(c.vows ??= {})[index] = {text:text.get(), date:day};});
    });
  }
  function openOrder() {
    const report = staffReport(), current = mine().order?.week === monday(day) ? mine().order.skill : report.find(r => r.total)?.skill || 'health';
    const pick = choices('order',Object.keys(bureaus).map(key => {
      const r = report.find(x => x.skill === key);
      return [key,bureaus[key] + ' · ' + skills[key][0],r.total ? 'son 7 gün %' + r.pct : 'görev yok'];
    }),current);
    edit('Haftanın emri','Bu hafta öne geçecek bölümü seç. Görevleri pazar gecesine kadar sayılır.',[pick.list],() => {
      change(c => {c.order = {week:monday(day), skill:pick.get()};});
      toast('Emir verildi · ' + bureaus[pick.get()]);
    },'Emri ver');
  }
  function openMotto() {
    const text = field('Emrin',mine().motto,100,'Örn. Önce en zor iş.');
    edit('Günlük emir','Her gün Bugün sayfasının başında durur.',[text.wrap],() => change(c => {c.motto = text.get() || undefined;}));
  }
  function openLaw() {
    const law = mine().law || [], lines = [0,1,2].map(i => field((i + 1) + '. madde',law[i],100,['Örn. Telefon yatak odasına girmez.','','',][i]));
    edit('Kanunname','Kendi koyduğun üç kural. Her gün biri Bugün sayfasında görünür.',lines.map(l => l.wrap),() => change(c => {
      const list = lines.map(l => l.get()).filter(Boolean);
      c.law = list.length ? list : undefined;
    }));
  }
  function openLetter() {
    const text = field('Mektubun',mine().letter?.text,600,'Rütben düşmüş. Şunu hatırla:',7);
    edit('Mühürlü mektup','Bugünkü sen yazar, rütbesi düşmüş sen okur. Başka zaman açılmaz.',[text.wrap],() => change(c => {
      c.letter = text.get() ? {text:text.get(), date:day} : undefined;
    }),'Mühürle');
  }
  const campaignState = c => {
    const days = Array.from({length:CAMPAIGN_DAYS},(_, i) => shifted(c.from,i)), end = days.at(-1);
    const count = days.filter(k => k <= day && satisfiedOn(k,c.task)).length;
    return {count, end, left:Math.max(0,Math.round((new Date(end + 'T12:00') - new Date(day + 'T12:00')) / 864e5)), won:count >= c.goal, over:count >= c.goal || day > end};
  };
  // The most days a task can be done in the next 30, given its own days and weekly target.
  function reach(task) {
    const week = monday(day), weeks = {[week]:0};
    for (let k = week; k < day; k = shifted(k,1)) weeks[week] += Number(satisfiedOn(k,task.id));
    let days = 0;
    for (let i = 0; i < CAMPAIGN_DAYS; i++) {
      const k = shifted(day,i), w = monday(k);
      if (!runsOn(task,k) || (weeks[w] ??= 0) >= (task.weekly || 7)) continue;
      weeks[w]++;
      days++;
    }
    return days;
  }
  function openCampaign() {
    const pool = state.tasks.filter(t => !t.once && reach(t)), first = pool[0]?.id;
    if (!first) return toast('Önce tekrar eden bir görev ekle.');
    const pick = choices('campaign',pool.map(t => [t.id,t.name,repeatText(t)]),first), goal = field('30 günde kaç gün?','',2);
    const input = goal.wrap.querySelector('input');
    Object.assign(input,{type:'number', min:1, inputMode:'numeric', required:true});
    const measure = () => {
      input.max = reach(state.tasks.find(t => t.id === pick.get()));
      input.value = Math.max(1,Math.round(input.max * .7));
      goal.wrap.firstChild.textContent = '30 günde kaç gün? (en çok ' + input.max + ')';
    };
    pick.list.onchange = measure;
    measure();
    edit('Kişisel sefer','Bir görev ve bir hedef. Sefer bugün başlar, 30 gün sürer.',[pick.list,goal.wrap],() => {
      const task = state.tasks.find(t => t.id === pick.get());
      change(c => {
        if (c.campaign) (c.campaigns ??= []).push({name:c.campaign.name, from:c.campaign.from, goal:c.campaign.goal, count:campaignState(c.campaign).count});
        c.campaign = {task:task.id, name:task.name, from:day, goal:Number(input.value)};
      });
      toast('Sefer başladı · ' + task.name);
    },'Sefere çık');
  }
  const honorDue = () => !(mine().honors || []).some(h => h.date.slice(0,7) === day.slice(0,7));
  function openHonor() {
    const text = field('Neye nişan veriyorsun?','',120,'Örn. Üç hafta boyunca sabah koşusunu bırakmadım.',2);
    edit('Nişan ver','Ayda bir tane. Hizmet defterinde kalır, silinmez.',[text.wrap],() => {
      if (!text.get()) return text.focus(), false;
      change(c => {(c.honors ??= []).push({date:day, text:text.get()});});
      toast('Nişan takıldı.');
    },'Nişanı tak');
  }

  /* What the last seven finished days say about each part of life. */
  function rateBySkill(keys) {
    const sum = Object.fromEntries(Object.keys(bureaus).map(k => [k,{done:0, total:0}]));
    for (const k of keys) for (const id of plannedIds(k)) {
      const task = state.tasks.find(t => t.id === id) || state.archive[id], slot = sum[task?.skill];
      if (!slot) continue;
      slot.total++;
      slot.done += Number(satisfiedOn(k,id));
    }
    return sum;
  }
  function staffReport() {
    const week = rateBySkill(Array.from({length:7},(_, i) => shifted(day,-i - 1)));
    return Object.keys(bureaus).map(skill => ({skill, ...week[skill], pct:week[skill].total ? Math.round(week[skill].done * 100 / week[skill].total) : 0}))
      .sort((a, b) => Number(!a.total) - Number(!b.total) || a.pct - b.pct);
  }
  function orderState() {
    const order = mine().order;
    if (!order) return null;
    const {done, total} = rateBySkill(Array.from({length:7},(_, i) => shifted(order.week,i)).filter(k => k <= day))[order.skill];
    return {...order, done, total, now:order.week === monday(day), name:bureaus[order.skill]};
  }

  /* Once a week a general is asked about one task ticked that day. */
  const inspection = () => {
    if (rankNow().index < INSPECTED_FROM || !nightfall() || mine().checks?.[monday(day)]) return null;
    const week = monday(day), from = shuffled(Array.from({length:7},(_, i) => ({id:shifted(week,i)})),week)[0].id;
    const ticked = todayTasks().filter(t => state.days[day]?.[t.id] && !lockedHit(t.id) && !isEnglishTask(t));
    return day < from || ticked.length < 3 ? null : shuffled(ticked,day)[0];
  };
  function inspect(task, honest) {
    if (day !== dayKey()) return refreshDay();
    if (!honest && !toggle(task)) return;
    change(c => {(c.checks ??= {})[monday(day)] = honest ? 'ok' : 'fixed';});
    toast(honest ? 'Teftiş tamam.' : 'İşaret geri alındı. Sicilin doğru kaldı.');
  }

  /* The strip on the daily page: who you are today and what is still open. */
  function dailyLine() {
    const line = $('commandLine'), st = rankNow(), goal = dayGoal(), c = mine(), away = state.leave[day]?.why;
    line.hidden = !state.tasks.length;
    if (line.hidden) return;
    const clean = goal.met && !st.todayOpen.length, spare = st.trial ? st.trial.allowed - st.trial.slips : 0;
    const missing = [...st.todayOpen.map(name => name + (st.index && st.todayHard.includes(name) ? ' (−1 rütbe)' : '')),goal.met || goal.free ? '' : goal.left + ' görev'].filter(Boolean).join(', ');
    const order = has('order') ? orderState() : null, asked = !away && inspection();
    const h = new Date().getHours(), hello = h < DAY_START ? 'İyi geceler' : h < 12 ? 'Günaydın' : h < EVENING ? 'İyi günler' : 'İyi akşamlar';
    const law = has('law') && c.law?.length ? c.law[Math.round(new Date(day + 'T12:00') / 864e5) % c.law.length] : '';
    let cls = '', title, text, actions = [];
    if (away) {
      cls = 'away';
      title = away === 'sick' ? 'Bugün hastalık iznindesin' : 'Bugün dinlenme günün';
      text = st.todayHard.length ? 'Bunlar bugün de şart: ' + st.todayHard.join(', ') + '.' : clean ? 'Yine de hedefi tuttun, gün sayıldı.' : 'Seri ve sicil bugünü saymaz.';
      actions = [['İzni kaldır',() => dropLeave(day)]];
    } else if (st.trial) {
      cls = clean ? 'good' : 'risk';
      title = 'Savunma · ' + st.trial.clean + ' / ' + st.trial.need + ' temiz gün';
      text = (clean ? 'Bugün temiz geçti' : missing ? 'Bugün eksik: ' + missing : 'Bugün boş gün, sayılmaz') +
        (spare ? ' · ' + spare + ' eksik gün hakkın var' : ' · eksik gün hakkın yok');
    } else if (asked) {
      cls = 'asked';
      title = 'Haftalık teftiş';
      text = '“' + asked.name + '” bugün gerçekten yapıldı mı?';
      actions = [['Evet',() => inspect(asked,true)],['Hayır, geri al',() => inspect(asked,false)]];
    } else if (clean) {
      cls = 'good';
      title = 'Bugün temiz geçti';
      text = (st.cleanRun > 1 ? st.cleanRun + ' gün üst üste' : 'Sicile işlendi') + ' · eksik gün ' + st.slips.length + '/' + st.tier.limit;
    } else if (nightfall() && missing) {
      cls = 'warn';
      title = st.index ? rankName(st.index) + ' için eksikler var' : 'Bugün eksikler var';
      text = missing + '. Gün 04.00’te kapanır.';
    } else if (order && !order.now) {
      cls = 'asked';
      title = 'Yeni hafta, yeni emir';
      text = 'Geçen emir ' + order.name + ': ' + order.done + ' / ' + order.total;
      actions = [['Emir ver',openOrder]];
    } else {
      cls = 'plain';
      title = hello + ', ' + Rights.at(st.index).call;
      text = window.armyNote?.() || law || (order ? 'Haftanın emri ' + order.name + ': ' + order.done + ' / ' + order.total : Rights.people(st.index) + ' emrinde');
    }
    const flag = node('a','commandFlag'), body = box('commandText',node('strong','',title),node('small','',text));
    flag.href = '#karakter';
    flag.onclick = () => showSection('character','rank');
    flag.setAttribute('aria-label','Karargâha git');
    flag.append(banner());
    if (has('motto') && c.motto && !away) body.append(node('em','',c.motto));
    line.className = 'commandLine ' + cls;
    line.replaceChildren(flag,body,...(actions.length ? [box('commandActions',...actions.map(([label, act], i) => button(i ? 'textBtn' : 'commandBtn',label,act)))] : []));
  }

  /* The record: 30 days, the limit of the rank and a running defence. */
  function recordCard() {
    const st = rankNow(), {limit} = st.tier, keys = Array.from({length:RECORD_DAYS},(_, i) => shifted(day,i - RECORD_DAYS + 1));
    const marks = keys.map(k => k < st.since ? 'old' : st.timeline[k]?.mark || (k === day ? 'open' : 'old'));
    const sum = kind => marks.filter(m => m === kind).length;
    const judged = sum('clean') + sum('slip'), rate = judged ? sum('clean') / judged : 0, free = sum('off');
    $('recordLabel').textContent = judged < 7 ? 'Yeni açıldı' : rate >= .95 ? 'Sarsılmaz' : rate >= .85 ? 'Güvenilir' : rate >= .7 ? 'Dalgalı' : 'Dağınık';
    $('recordStrip').setAttribute('aria-label','Son 30 gün: ' + sum('clean') + ' temiz, ' + sum('slip') + ' eksik, ' + free + ' sayılmayan gün');
    $('recordStrip').replaceChildren(...keys.map((k, i) => {
      // A slip that 14 clean days have cleared stays visible but pale.
      const cell = node('i',marks[i] + (marks[i] === 'slip' && !st.slips.includes(k) ? ' cleared' : '') + (k === day ? ' today' : ''));
      cell.title = shortDate(k);
      return cell;
    }));
    const next = st.next && rankTier(st.index + 1).limit;
    $('recordText').replaceChildren(node('b','',st.slips.length + ' eksik gün'),' · bu rütbenin sınırı ' + limit + (free ? ' · ' + free + ' gün sayılmadı' : ''));
    $('recordHint').textContent = st.waits === 'record' ? st.next.name + ' için eksik gün en çok ' + next + ' olmalı. 14 gün üst üste temiz geçersen sicil hemen silinir (' + st.cleanRun + '/14).' :
      !st.index ? 'Gün temizse hedefin tutmuş, kırmızı çizgin kaçmamıştır.' :
      st.slips.length >= limit && !st.trial ? 'Bir eksik gün daha ihtar getirir.' : '';
    $('recordHint').hidden = !$('recordHint').textContent;
    const trial = $('trialBox');
    trial.hidden = !st.trial;
    if (st.trial) {
      const {clean, need, slips, allowed} = st.trial, steps = node('div','trialSteps'), spare = allowed - slips;
      steps.setAttribute('role','img');
      steps.setAttribute('aria-label',clean + ' / ' + need + ' temiz gün');
      steps.append(...Array.from({length:need},(_, i) => node('i',i < clean ? 'on' : '')));
      trial.replaceChildren(box('trialHead',node('strong','','7 günlük savunma'),node('span','',clean + ' / ' + need)),steps,
        node('p','',(spare ? spare + ' eksik gün hakkın var. ' : 'Eksik gün hakkın yok. ') + 'Kreatin, diş veya İngilizce kaçarsa hemen düşersin. Kazanırsan ' + rankName(st.index) + ' kalırsın, kaybedersen ' + rankName(st.index - 1) + ' olursun.'));
    }
  }

  /* The headquarters: the unit and everything the rank allows. */
  function hqCard() {
    const st = rankNow(), c = mine(), {index} = st, head = $('hqHead');
    const text = box('hqUnit',node('strong','',Rights.unitName(index,c.unit)),node('small','',Rights.people(index) + ' emrinde'));
    const name = button('commandBtn',c.unit ? 'Değiştir' : 'Ad ver',openUnit);
    name.setAttribute('aria-label','Birliğin adını ' + (has('flag') ? 've sancağını ' : '') + 'değiştir');
    head.replaceChildren(banner(),text,name);
    const row = (title, value, label, act) => {
      const r = box('hqRow',box('hqText',node('strong','',title),node('small','',value)));
      if (act) {
        const b = button('commandBtn',label,act);
        b.setAttribute('aria-label',title + ' · ' + label);
        r.append(b);
      }
      return r;
    };
    const rows = [];
    if (has('seal')) {
      const list = seals(), slots = sealSlots();
      rows.push(row('Demir Mühür' + (slots > 1 ? ' ' + Math.min(slots,list.length) + '/' + slots : ''),list.slice(0,slots).map(s => state.tasks.find(t => t.id === s.id).name).join(', ') || 'Bir görevini kırmızı çizgi yap',list.length ? 'Değiştir' : 'Mühürle',openSeals));
    }
    if (vowRank() >= 0) rows.push(row('Yemin',vowOf() ? '“' + vowOf().text + '”' : 'Bu göreve yemin etmedin',vowOf() ? 'Yenile' : 'Yemin et',openVow));
    if (has('rest')) rows.push(row('Dinlenme emri','30 günde ' + st.tier.rest + ' hak · ' + restLeft() + ' kaldı','Al',() => openLeave('rest')));
    if (has('report')) rows.push(reportRow());
    if (has('order')) {
      const o = orderState();
      rows.push(row('Haftanın emri',!o ? 'Bu hafta hangi bölüm öne geçsin?' : (o.now ? '' : 'Geçen emir · ') + o.name + ' · ' + o.done + ' / ' + o.total + ' görev',o?.now ? 'Değiştir' : 'Emir ver',openOrder));
    }
    if (has('motto')) rows.push(row('Günlük emir',c.motto || 'Bugün sayfasında duracak cümleni yaz',c.motto ? 'Değiştir' : 'Yaz',openMotto));
    if (has('campaign')) {
      const now = c.campaign && campaignState(c.campaign);
      rows.push(row('Kişisel sefer',!now ? 'Bir görev için 30 günlük hedef koy' : c.campaign.name + ' · ' + now.count + ' / ' + c.campaign.goal +
        (now.won ? ' · Zafer' : now.over ? ' · Süre doldu' : ' · ' + now.left + ' gün kaldı'),now?.over || !now ? 'Sefere çık' : 'Bırak',now && !now.over ?
        () => ask('Sefer bırakılsın mı?',c.campaign.name + ' seferi ' + now.count + ' günle kapanır.','Bırak',() => change(x => {
          (x.campaigns ??= []).push({name:x.campaign.name, from:x.campaign.from, goal:x.campaign.goal, count:now.count});
          delete x.campaign;
        })) : openCampaign));
    }
    if (has('honor')) rows.push(row('Nişan',honorDue() ? 'Bu ayın nişanı sende' : 'Bu ayın nişanı verildi','Ver',honorDue() ? openHonor : null));
    if (has('letter')) rows.push(row('Mühürlü mektup',c.letter ? 'Yazıldı · ' + longDate(c.letter.date) : 'Rütbesi düşmüş haline yaz',c.letter ? 'Yeniden yaz' : 'Yaz',c.letter ?
      () => ask('Mektup yeniden yazılsın mı?','Mühür açılır, yazdığın metni görürsün.','Aç',openLetter) : openLetter));
    if (has('law')) rows.push(row('Kanunname',c.law?.length ? c.law.length + ' madde yürürlükte' : 'Üç maddelik kanununu yaz',c.law?.length ? 'Değiştir' : 'Yaz',openLaw));
    const open = Rights.open(index), slots = Rights.slots(index);
    rows.push(row('Napolyon’un savaş masası',slots ? open.length + ' yetki açık · her muharebeye ' + (slots > 1 ? 'ikisini' : 'birini') + ' götürürsün' :
      'İlk yetkin Üsteğmen rütbesinde açılır','Oyuna git',() => {location.href = 'napoleon.html';}));
    const next = Rights.list[index + 1];
    if (next) rows.push(box('hqRow next',box('hqText',node('small','hqNext','Sıradaki · ' + next.rank),node('strong','',next.app.name),node('small','',next.app.text),
      node('small','','Oyunda ' + next.game.name + ': ' + next.game.text))));
    // Drawing again must not close the report the user has open.
    const reading = $('hqRights').querySelector('details')?.open;
    $('hqRights').replaceChildren(...rows);
    if (reading) $('hqRights').querySelector('details').open = true;
  }
  function reportRow() {
    const report = staffReport(), weak = report[0], details = node('details','hqReport'), summary = node('summary');
    summary.append(box('hqText',node('strong','','Kurmay raporu'),node('small','',!weak.total ? 'Son 7 günde görev yok' : weak.pct === 100 ? 'Son 7 günde hiçbir bölüm açık vermedi' : 'En zayıf bölüm: ' + bureaus[weak.skill] + ' %' + weak.pct)));
    details.append(summary);
    if (!weak.total) return details;
    details.append(...report.filter(r => r.total).map(r => {
      const bar = node('progress');
      bar.max = r.total;
      bar.value = r.done;
      bar.setAttribute('aria-label',bureaus[r.skill]);
      return box('bureau',node('span','',bureaus[r.skill]),bar,node('b','',r.done + '/' + r.total));
    }));
    const task = weak.pct < 100 && todayTasks().find(t => t.skill === weak.skill && !isTaskSatisfied(t));
    if (task) details.append(button('commandBtn','Bugün önce: ' + task.name,() => showSingle(task.id)));
    return details;
  }

  /* The service record. Everything in it follows from the days, so nothing can be lost or bought. */
  function medals() {
    const list = Object.values(rankNow().timeline), longest = test => {
      let run = 0, best = 0, date = '', goal = 0;
      return need => {
        for (const d of list) {
          run = test(d) ? run + 1 : 0;
          if (run > best) best = run;
          if (run === need && !goal) {goal = 1;date = d.date;}
        }
        return {best:Math.min(best,need), date};
      };
    };
    // Days that do not count neither break the month nor fill it.
    let clean = 0, month = 0, monthDate = '';
    for (const d of list) {
      if (d.mark === 'clean') clean++;
      else if (d.mark === 'slip') clean = 0;
      month = Math.max(month,clean);
      if (clean === 30 && !monthDate) monthDate = d.date;
    }
    const held = (index, need) => longest(d => d.rankIndex >= index)(need), won = rankNow().events.filter(e => e.type === 'won');
    return [
      {name:'Kusursuz Ay', text:'30 temiz gün, hiç eksik yok', need:30, best:Math.min(30,month), date:monthDate, color:'#2f7a58'},
      {name:'Hizmet Madalyası', text:'30 gün Binbaşı veya üstü', need:30, ...held(3,30), color:'#35588c'},
      {name:'Liyakat Nişanı', text:'90 gün general', need:90, ...held(6,90), color:'#a33a2c'},
      {name:'Demir Taç', text:'30 gün İmparator', need:30, ...held(12,30), color:'#6d3f86'},
      {name:'Savunma Haçı', text:won.length > 1 ? won.length + ' savunma kazandın' : 'Bir savunma kazan', need:1, best:Math.min(1,won.length), date:won.at(-1)?.date || '', color:'#8a6a1c'}
    ];
  }
  const medalArt = (color, on) => svg('0 0 34 44','medalArt' + (on ? '' : ' off'),'<path d="M8 2h18l-4.5 17h-9z" fill="' + color + '"/><path d="M14.5 2h5l-1 17h-3z" fill="#fff6dc"/>' +
    '<circle cx="17" cy="30" r="11.5" fill="#f0c556" stroke="#9c7420" stroke-width="1.6"/>' + star(17,30,7,'#fff1c4'));
  function careerCard() {
    const st = rankNow(), c = mine(), days = Object.values(st.timeline), log = [];
    days.forEach((d, i) => {
      const from = i ? days[i - 1].rankIndex : 0;
      if (d.rankIndex !== from) log.push([d.date,d.rankIndex > from ? 'up' : 'down',rankName(d.rankIndex) + (d.rankIndex > from ? ' rütbesine terfi' : ' rütbesine düşüş')]);
    });
    for (const e of st.events) if (e.type === 'won' || e.type === 'warn') log.push([e.date,e.type,e.type === 'won' ? 'Savunma kazanıldı' : 'İhtar · ' + e.why.join(', ')]);
    for (const h of c.honors || []) log.push([h.date,'honor','Nişan · ' + h.text]);
    for (const [index, v] of Object.entries(c.vows || {})) log.push([v.date,'vow',rankName(index) + ' yemini · “' + v.text + '”']);
    for (const s of [...(c.campaigns || []),...(c.campaign && campaignState(c.campaign).over ? [{...c.campaign, count:campaignState(c.campaign).count}] : [])])
      log.push([s.from,s.count >= s.goal ? 'won' : 'down','Kişisel sefer · ' + s.name + ' ' + s.count + '/' + s.goal]);
    const list = medals(), got = list.filter(m => m.best >= m.need).length;
    $('careerCount').textContent = got + ' / ' + list.length + ' madalya';
    $('medals').replaceChildren(...list.map(m => {
      const on = m.best >= m.need, item = box('medal' + (on ? ' on' : ''),medalArt(m.color,on),node('strong','',m.name),node('small','',on ? shortDate(m.date) : m.need > 1 ? m.best + ' / ' + m.need + ' gün' : m.text));
      item.title = m.text;
      return item;
    }));
    const checks = Object.values(c.checks || {}).length;
    $('careerNote').textContent = checks ? checks + ' teftişten geçtin.' : '';
    $('careerNote').hidden = !checks;
    const rows = log.sort((a, b) => b[0].localeCompare(a[0])).map(([date, cls, text]) => box('careerRow ' + cls,node('time','',shortDate(date)),node('span','',text)));
    const older = node('details'), reading = $('careerLog').querySelector('details')?.open;
    older.append(node('summary','','Daha eski kayıtlar'),...rows.slice(6,60));
    older.open = Boolean(reading);
    $('careerLog').replaceChildren(...(rows.length ? rows.slice(0,6) : [node('p','leaveNote','İlk terfin burada görünür.')]),...(rows.length > 6 ? [older] : []));
  }

  /* What a rank brings, shown in the ladder and on the commission. */
  function duty(index) {
    const {limit, allowed} = rankTier(index);
    return !index ? '30 günde en çok ' + limit + ' eksik günle yükselirsin. Teğmenin kaybedecek rütbesi yok.' :
      '30 günde en çok ' + limit + ' eksik gün. İhtar gelirse 7 günün ' + ofSeven[TRIAL_DAYS - allowed] + ' temiz geçmeli.';
  }
  const fact = (label, strong, text) => {
    const row = box('fact',node('small','',label));
    if (strong) row.append(strong instanceof Node ? strong : node('strong','',strong));
    if (text) row.append(node('p','',text));
    return row;
  };
  window.renderRankOffer = (index, current) => {
    const {app, game} = Rights.at(index), kids = [
      fact('Emrindeki birlik',Rights.at(index).unit + ' · ' + Rights.people(index)),
      fact('Yetki',app.name,app.text), game && fact('Napolyon’un savaş masasında',game.name,game.text), fact('Sorumluluk','',duty(index))
    ];
    if (index > current) {
      const prize = field('Bu rütbeye çıkınca kendine ödülün',mine().prizes?.[index],60,'Örn. Yeni kulaklık');
      prize.wrap.querySelector('input').onchange = () => {
        change(c => {
          if (prize.get()) (c.prizes ??= {})[index] = prize.get();
          else if (c.prizes) delete c.prizes[index];
        });
        toast(prize.get() ? 'Ödül beratına yazılacak.' : 'Ödül silindi.');
      };
      kids.push(prize.wrap);
    }
    $('napModalOffer').replaceChildren(...kids.filter(Boolean));
  };

  /* Ceremonies: a commission for every new rank, a notice for a warning and an honest report for a fall. */
  function countUp(from, to) {
    const el = node('strong','count',to.toLocaleString('tr-TR') + ' kişi');
    if (from === to || matchMedia('(prefers-reduced-motion: reduce)').matches) return el;
    const start = performance.now() + 350;
    const step = now => {
      const t = Math.max(0,Math.min(1,(now - start) / 900)), value = from + (to - from) * (1 - (1 - t) ** 3);
      el.textContent = Math.round(value).toLocaleString('tr-TR') + ' kişi';
      if (t < 1 && el.isConnected) requestAnimationFrame(step);
      else el.textContent = to.toLocaleString('tr-TR') + ' kişi';
    };
    requestAnimationFrame(step);
    return el;
  }
  // Holding the button is the signature. Three short taps also count, for screen readers and shaky hands.
  function holdButton(text, done) {
    const b = button('primary wide hold',''), label = node('span','',text);
    let timer = 0, taps = 0;
    b.append(node('i'),label);
    const finish = () => {
      clearTimeout(timer);
      timer = 0;
      b.disabled = true;
      done();
    };
    const start = event => {
      if (timer || b.disabled || event.type === 'keydown' && (event.repeat || !['Enter',' '].includes(event.key))) return;
      if (event.type === 'keydown') event.preventDefault();
      b.classList.add('holding');
      timer = setTimeout(finish,1300);
    };
    const stop = () => {
      if (!timer) return;
      clearTimeout(timer);
      timer = 0;
      b.classList.remove('holding');
      if (++taps >= 3) finish();
      else label.textContent = 'Biraz daha basılı tut';
    };
    b.onpointerdown = b.onkeydown = start;
    b.onpointerup = b.onpointerleave = b.onpointercancel = b.onkeyup = b.onblur = stop;
    b.oncontextmenu = event => event.preventDefault();
    return b;
  }
  let leaveBerat;
  function openBerat(kind, kids, leave) {
    const dialog = $('beratDialog'), body = $('beratBody');
    dialog.className = 'berat ' + kind;
    leaveBerat = leave;
    body.replaceChildren(...kids.filter(Boolean));
    dialog.showModal();
    dialog.scrollTop = 0;
    // The page opens on its own. A tap that was meant for the list below must not press anything here.
    body.style.pointerEvents = 'none';
    setTimeout(() => {body.style.pointerEvents = '';},400);
    // Focus on the heading: no button is pressed by accident and the text is read from the start.
    $('beratTitle').focus({preventScroll:true});
  }
  // Going back closes the page like its plain button does. Otherwise it would come up again at once.
  $('beratDialog').oncancel = event => {
    event.preventDefault();
    leaveBerat();
  };
  const title = (kicker, text, lead) => {
    const h = node('h2','',text);
    h.id = 'beratTitle';
    h.tabIndex = -1;
    return [node('small','beratKicker',kicker),h,lead && node('p','beratLead',lead)];
  };
  function promote(index, first) {
    const {app, game, men, vow} = Rights.at(index), prize = mine().prizes?.[index], old = first ? men : Rights.at(index - 1).men;
    const portrait = node('img','beratPortrait');
    portrait.src = rankImg(NAPOLEON_RANKS[index]);
    portrait.alt = '';
    const top = box('beratTop',portrait,insignia(index,'insignia big'));
    const opened = Rights.list.slice(0,index + 1), joined = first ? [] : ArmyTalk.camp(index).filter(p => p.from === index);
    const facts = [
      fact('Emrindeki kişi',countUp(old,men)),
      first && index ? fact('Açık yetkilerin',opened.map(r => r.app.name).join(' · ')) : fact('Yeni yetkin',app.name,app.text),
      game && fact('Napolyon’un savaş masasında',game.name,game.text),
      fact('Sorumluluğun','',duty(index)),
      prize && fact('Kendine ödülün',prize),
      joined.length && fact('Ordugâhına katılan',joined.map(p => p.name).join(', '),joined.map(p => p.role).join(', ') + '. Ordu sayfasında seni bekliyor.')
    ];
    const news = first && box('beratNews',node('strong','','Rütbede ne değişti?'),...[
      'Puan rütbeyi yükseltir, artık düşürmez. Rütbeyi son 30 günün sicili korur.',
      'Kreatin, diş fırçalama veya İngilizce kalıbı bir gün bile kaçarsa bir rütbe düşersin. Her biri ayrı sayılır.',
      'Hastaysan izin bildirirsin. Seri ve sicil o günleri saymaz.'
    ].map(text => node('p','',text)));
    const accept = text => {
      change(c => {
        c.seen = Math.max(index,c.seen ?? 0);
        if (text) (c.vows ??= {})[index] = {text, date:day};
      });
      $('beratDialog').close();
      if (!first || text) effects($('heroRank'),true);
      toast(text ? 'Yeminin kayda geçti.' : first ? 'Göreve başladın, ' + Rights.at(index).call + '.' : 'Görev sende, ' + Rights.at(index).call + '.');
    };
    const lead = first ? 'Rütben artık bir unvan değil, bir görev.' : 'Bunu şans değil, son günlerin düzeni getirdi. ' + men.toLocaleString('tr-TR') + ' kişiden bugünden itibaren sen sorumlusun.';
    const kids = [top,...title((first ? 'Görev tebliği · ' : 'Terfi beratı · ') + longDate(day),rankName(index),lead),news,box('facts',...facts)];
    if (vow && !mine().vows?.[index]) {
      const text = field('Yeminin',vow,120,'',2);
      kids.push(text.wrap,holdButton('Basılı tut ve yemin et',() => accept(text.get() || vow)),button('textBtn center','Yemin etmeden devral',() => accept()));
    } else kids.push(button('primary wide','Görevi devral',() => accept()));
    openBerat('up ' + rankTier(index).id,kids,() => accept());
  }
  const reasons = list => {
    const ul = node('ul','beratWhy');
    ul.append(...list.slice(-6).map(e => {
      const li = node('li');
      li.append(node('b','',shortDate(e.date)),' ' + e.why.join(', '));
      return li;
    }));
    return ul;
  };
  function report(events) {
    const st = rankNow(), falls = events.filter(e => e.type === 'down'), {trial} = st, quote = vowOf(falls.length ? 12 : st.index);
    const last = events.at(-1).date, from = falls.length ? falls[0].index + 1 : st.index, sick = lostDays().length > 0;
    const told = () => {
      $('beratDialog').close();
      change(c => {c.told = last;});
    };
    const actions = [button('primary wide',falls.length ? 'Toparlıyorum' : 'Savunmaya geç',told),
      sick && button('textBtn center','O günlerde hastaydım',() => {told();openLeave('sick',true);})];
    const next = st.next && !trial && falls.some(e => e.line);
    const way = next ? fact('Dönüş yolu',(st.next.min - st.score > 0 ? st.next.min - st.score + ' puan' : 'Temiz günler'),'Puanın ' + rankName(st.index) + ' tabanına indi. ' + st.next.name + ' rütbesini yeniden kazanman gerekiyor.') : trial ? fact(falls.length ? 'Dönüş yolu' : 'Kalmak için','7 günün ' + ofSeven[trial.need] + ' temiz geçsin',
      falls.length ? (falls.some(e => e.line) ? 'Puanın yeni rütbenin tabanından başlar. ' : 'Puanların duruyor. ') + 'Savunma bitmeden terfi yok.' :
        'Hasta olursan izin bildir, o gün sayılmaz. Toparlayamazsan ' + rankName(st.index - 1) + ' olursun.') :
      fact('Dönüş yolu','Temiz günler','Puanların duruyor. Temiz geçen günlerde rütben basamak basamak geri gelir.');
    if (!falls.length) return openBerat('warn',[...title('İhtar · ' + rankName(st.index),'7 günlük savunma','Rütben hâlâ sende. Ama kaydına şu düştü:'),
      reasons(events),box('facts',way),quote && node('blockquote','','“' + quote.text + '”'),...actions],told);
    const to = falls.at(-1).index, lost = Rights.list.slice(to + 1,from + 1).flatMap(r => [r.app.name,r.game?.name]).filter(Boolean);
    const letter = mine().letter;
    openBerat('down',[box('beratTop',insignia(to,'insignia big')),...title('Apolet söküldü',rankName(from) + ' → ' + rankName(to),'Rütbeni kötü şans değil, şu günler düşürdü:'),
      reasons(events),box('facts',fact('Emrindeki kişi',countUp(Rights.at(from).men,Rights.at(to).men)),fact('Askıya alınan yetkiler',lost.join(' · '),'Yazdıkların silinmedi. Rütben dönünce açılır.'),way),
      quote && node('blockquote','','“' + quote.text + '”'),letter && box('beratLetter',node('small','','Kendine mektubun · ' + longDate(letter.date)),node('p','',letter.text)),...actions],told);
  }
  function news() {
    const st = rankNow(), c = mine();
    const bad = st.events.filter(e => (e.type === 'warn' || e.type === 'down') && !(e.date <= c.told));
    if (bad.length && (st.trial || bad.some(e => e.type === 'down'))) return {id:'report ' + bad.at(-1).date + ' ' + st.index, show:() => report(bad)};
    if (c.seen === undefined) return {id:'first ' + st.index, show:() => promote(st.index,true)};
    if (st.index > c.seen) return {id:'up ' + st.index, show:() => promote(st.index)};
    return null;
  }
  let waiting = 0, shown = '';
  function announce(delay = 900) {
    clearTimeout(waiting);
    waiting = setTimeout(() => {
      if (document.hidden || day !== dayKey() || window.cloudBusy?.() || document.querySelector('dialog[open]') || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName) && document.activeElement.type !== 'checkbox') return;
      const item = news();
      shown = item?.id;
      item?.show();
    },delay);
  }
  // Another device or a restored backup can settle the matter while its page is still open here.
  const withdraw = () => {if ($('beratDialog').open && news()?.id !== shown) $('beratDialog').close();};

  // Won defences, campaigns and medals are told once, at the tick that brought them.
  let before = null;
  function milestones() {
    const st = rankNow(), {campaign} = mine(), now = {day, trial:Boolean(st.trial), sefer:campaign && campaignState(campaign).won ? campaign.name : '',
      medals:medals().filter(m => m.best >= m.need).map(m => m.name)};
    const was = before;
    before = now;
    if (was?.day !== day) return;
    const medal = now.medals.find(name => !was.medals.includes(name));
    if (was.trial && !now.trial && st.events.some(e => e.type === 'won' && e.date === day)) rankFlash(true,'Savunma kazanıldı, rütben yerinde');
    else if (now.sefer && now.sefer !== was.sefer) rankFlash(true,'Sefer kazanıldı · ' + now.sefer);
    else if (medal) rankFlash(true,'Yeni madalya · ' + medal);
  }

  function draw() {
    dailyLine();
    if ($('character').hidden) return;
    $('rankMark').replaceChildren(insignia(rankNow().index));
    recordCard();
    hqCard();
    careerCard();
  }
  $('tierRows').replaceChildren(...RANK_TIERS.map((tier, i) => {
    const row = node('tr'), last = (RANK_TIERS[i + 1]?.from ?? NAPOLEON_RANKS.length) - 1;
    row.append(node('th','',rankName(tier.from) + ' – ' + rankName(last)),node('td','','en çok ' + tier.limit),
      node('td','',(TRIAL_DAYS - tier.allowed) + ' / ' + TRIAL_DAYS),node('td','',tier.rest ? tier.rest + ' gün' : 'yok'));
    return row;
  }));
  // A new player starts as Teğmen without ceremony. Everyone else is told once what the ranks mean now.
  if (mine().seen === undefined && !Object.keys(state.days).length && !Object.keys(state.kept).length) mine().seen = 0;
  $('leaveOpen').onclick = () => openLeave();
  $('recoverySick').onclick = () => openLeave('sick',true);
  window.addEventListener('questrender',() => {draw();milestones();withdraw();announce();});
  window.addEventListener('hashchange',draw);
  // Closing a dialog may clear the way for a commission that had to wait. The event does not bubble.
  document.addEventListener('close',() => announce(450),true);
  document.addEventListener('visibilitychange',() => {if (!document.hidden) {draw();announce();}});
  window.addEventListener('cloudidle',() => announce(300));
  // Words change with the hour, for example when the evening starts.
  setInterval(() => {if (!document.hidden) dailyLine();},60000);
  draw();
  milestones();
  announce(1300);
})();
