'use strict';

// The conversations of the camp as plain rules: who is there, what they bring up, how they answer and what they remember.
// No page and no storage in here. army.js hands over the facts of the day (f) and the memory of the camp (a, state.army).
const ArmyTalk = ((Cast, Words) => {
  const START = 15, STORY = [25,40,58], GAIN = 7;
  const skillNames = {power:'Güç', mind:'Zekâ', health:'Sağlık', focus:'Disiplin', money:'Finans', charm:'Karizma'};
  const moods = ['calm','warm','angry','sad','sly','proud','worry','stern','joy'];
  // What an answer says about the player.
  const nature = {honest:'honest', cut:'honest', firm:'firm', hard:'hard', kind:'kind', proud:'proud', joke:'witty', grim:'witty', excuse:'slick', lie:'slick', humble:'humble'};
  const natures = {honest:'Dürüst', firm:'Kararlı', hard:'Sert', kind:'Merhametli', proud:'Gururlu', witty:'Esprili', slick:'Bahaneci', humble:'Alçakgönüllü'};
  const usual = {honest:2, firm:2, hard:0, kind:2, proud:0, joke:1, grim:-1, excuse:-2, lie:-4, humble:1, cut:2};

  /* Choices that belong to a subject and not to a person. */
  const answers = {
    up:[['humble','Bunu tek başıma yapmadım.'],['proud','Hak ettim.'],['firm','Asıl iş şimdi, bunu korumak.'],['joke','Maaş da artıyor mu?']],
    down:[['honest','Hak ettim. Sebebini biliyorum.'],['excuse','Şanssız bir haftaydı.'],['firm','Geri alacağım.'],['grim','Eski apolet daha rahattı zaten.']],
    away:[['honest','Bıraktım gittim. Açıklaması bu.'],['excuse','İşlerim vardı.'],['firm','Döndüm. Kaldığımız yerden devam.']],
    sick:[['kind','Beni boş ver, sen nasılsın?'],['firm','Toparlanınca kaldığım yerden devam edeceğim.'],['joke','Bu ordunun en iyi yatanı benim bugün.']],
    rest:[['kind','Ben dinleniyorum. Sen nasılsın?'],['firm','Bugün dinleniyorum, yarın buradayım.'],['joke','Hiçbir şey yapmamak da zormuş.']],
    miss:[['honest','Unuttum. Bahanem yok.'],['excuse','Bir günden bir şey olmaz.'],['firm','Bugün önce onu yapacağım.'],['lie','Yapmıştım ya.'],['grim','Rütbe ağır geliyordu zaten.']],
    fixed:[['honest','Unuttum. Bahanem yok.'],['firm','Bugünkünü yaptım bile.'],['excuse','Bir günden bir şey olmaz.'],['grim','Rütbe ağır geliyordu zaten.']],
    trial:[['firm','Bu yedi günü temiz geçeceğim.'],['honest','Zor geçiyor, saklamayacağım.'],['proud','Bu rütbe benim, kimse alamaz.'],['grim','Omzum da kaşınıyordu zaten.']],
    streak:[['humble','Büyütecek bir şey yok, her gün biraz.'],['proud','Daha yeni başlıyorum.'],['joke','Artık bırakmaya üşeniyorum.']],
    bad:[['honest','Kötü bir gündü. Suç bende.'],['cut','O görevlerin çoğu beni ilgilendirmiyor.'],['excuse','Vakit olmadı.'],['firm','Bugün telafi ediyorum.']],
    good:[['humble','Olması gereken buydu.'],['proud','Dün iyiydim, kabul edelim.'],['firm','Bugün de aynısı.'],['joke','Ben de şaşırdım.']],
    night:[['firm','Şimdi gidip bitiriyorum.'],['honest','Aklımdan çıkmıştı.'],['excuse','Yarın yaparım.']],
    small:[['kind','Sen nasılsın?'],['hard','Rapor ver.'],['joke','Ben de seni özledim.']]
  };
  const group = {creatine:'miss', teeth:'miss', both:'miss', done:'good', gym:'good', study:'good', nogym:'bad', nostudy:'bad', kept:'good', broken:'bad', vow:'streak', boss:'small', rich:'small', poor:'small'};
  // For the few openers a general answer does not fit.
  const special = {
    kept:[['humble','Söz sözdür.'],['proud','Ben söz verdim mi tutarım.'],['joke','Ben de inanmıyordum.']],
    broken:[['honest','Tutamadım. Özür dilerim.'],['excuse','Araya iş girdi.'],['firm','Bugün tutacağım.']],
    nogym:[['honest','Canım istemedi, gitmedim.'],['excuse','Vakit olmadı.'],['firm','Bugün gideceğim.']],
    nostudy:[['honest','Oturmadım, doğru.'],['excuse','Kafam yorgundu.'],['firm','Bugün oturacağım.']],
    vow:[['firm','Hatırlıyorum. Hâlâ geçerli.'],['honest','Bazı günler unutuyorum.'],['humble','Tutmaya çalışıyorum.']],
    rich:[['firm','Biriktirmeye devam.'],['joke','Hepsini çoraba yatırıyorum.'],['honest','Bir kısmıyla ödül alacağım.']],
    poor:[['honest','Biraz fazla harcadım.'],['firm','Bu hafta toplayacağım.'],['joke','Zenginlik kalpte.']],
    boss:[['firm','Her gün bir darbe vuruyorum.'],['honest','Beni zorluyor.'],['joke','Tek seferde alnından vuracağım.']]
  };
  const serious = new Set(['down','both','creatine','teeth','trial','broken']);
  // Here "I will" is a promise for today. The next talk checks it.
  const vows = new Set(['down','miss','bad','night','trial','nogym','nostudy','broken']);

  /* Chance that does not change when the page is opened again. */
  function roll(text) {
    let h = 2166136261;
    for (const c of text) h = Math.imul(h ^ c.charCodeAt(0),16777619);
    h = Math.imul(h ^ h >>> 15,2246822507);
    h = Math.imul(h ^ h >>> 13,3266489909);
    return ((h ^ h >>> 16) >>> 0) / 4294967296;
  }
  const choose = (list, text) => list[Math.floor(roll(text) * list.length)];
  const clamp = (n, a, b) => Math.max(a,Math.min(b,n));

  /* Memory. */
  const blank = () => ({met:{}, me:{}, said:{}, heard:[], promises:[], sum:{}, spirit:0});
  const ready = a => Object.assign(a,{...blank(),...a});
  const known = (a, id) => a.met[id] ??= {t:START, n:0, s:0};
  const bump = (p, n) => {p.t = clamp(Math.round(p.t + n),0,100);};
  // Talk alone wins a limited amount of trust a day. Deeds and kept promises have no such limit.
  function charm(p, n, day) {
    if (n <= 0) return bump(p,n);
    if (p.g?.d !== day) p.g = {d:day, n:0};
    const gain = Math.min(n,GAIN - p.g.n);
    p.g.n += gain;
    bump(p,gain);
  }
  const camp = index => Cast.people.filter(p => p.from <= index);
  const person = id => Cast.people.find(p => p.id === id);
  const total = a => Object.values(a.me).reduce((n, v) => n + v,0);
  function character(a) {
    const all = total(a), list = Object.entries(a.me).filter(([k, v]) => natures[k] && v > 0).sort((x, y) => y[1] - x[1]);
    return {all, list:list.map(([id, n]) => ({id, n, name:natures[id], share:n / all})), main:all >= 4 && list[0]?.[1] / all >= .24 ? list[0][0] : null};
  }
  const trustWord = t => t >= 80 ? 'Canını emanet eder' : t >= 58 ? 'Güveniyor' : t >= 40 ? 'Saygı duyuyor' : t >= 25 ? 'Alışıyor' : t >= 10 ? 'Tartıyor' : 'Güvenmiyor';
  function morale(a, f) {
    const met = Object.values(a.met), trust = met.length ? met.reduce((n, p) => n + p.t,0) / met.length : START;
    const n = clamp(Math.round(50 + 6 * f.cleanDays - 8 * f.slipDays + (trust - START) * .3 + a.spirit * 2 - (f.trial ? 8 : 0)),4,98);
    return {n, word:n >= 85 ? 'sarsılmaz' : n >= 68 ? 'yüksek' : n >= 48 ? 'iyi' : n >= 30 ? 'dalgalı' : 'düşük'};
  }

  /* A new day: deeds move trust, words given are weighed. Returns true if something changed. */
  function dawn(a, f) {
    ready(a);
    let changed = false;
    for (const w of a.promises) {
      if (w.res) continue;
      const res = f.did(w.task,w.due) ? 'kept' : w.due >= f.day ? null : f.off(w.due) ? 'void' : 'broken';
      if (!res) continue;
      w.res = res;
      a.sum[res] = (a.sum[res] || 0) + 1;
      if (res !== 'void') bump(known(a,w.who),res === 'kept' ? 8 : -10);
      changed = true;
    }
    if (a.day?.d === f.day) return changed;
    const y = f.y, deed = !y.known ? 0 : y.clean ? 1 : y.lines === 2 ? -3 : y.lines ? -2 : -1;
    // Words are cheap: whoever knows the player judges by the day before.
    if (a.day && deed) for (const p of Object.values(a.met)) bump(p,deed);
    a.spirit = clamp(a.spirit - Math.sign(a.spirit),-10,10);
    a.day = {d:f.day, talk:{}, met:[]};
    return true;
  }
  const today = (a, id) => a.day.talk[id] ??= [];

  /* Text. "mood|line|line" becomes lines with a face. */
  const fill = (text, f) => text.replace(/\{(\w+)\}/g,(_, key) => {
    if (f[key] === undefined || f[key] === null) throw new Error('Eksik bilgi: ' + key);
    return typeof f[key] === 'number' ? f[key].toLocaleString('tr-TR') : f[key];
  });
  function lines(source, f, mood) {
    return [source].flat().filter(Boolean).flatMap(text => {
      const parts = text.split('|'), face = moods.includes(parts[0]) ? parts.shift() : mood;
      return parts.map(part => ({mood:face, text:fill(part,f)}));
    });
  }
  // Nobody talks about people who have not joined yet.
  const present = (list, f) => {
    const absent = Cast.people.filter(p => p.from > f.index).map(p => p.id === 'jacques' ? 'Jacques' : p.id === 'renaud' ? 'Doktor' : p.short);
    const ok = list.filter(text => !absent.some(name => text.includes(name)));
    return ok.length ? ok : list;
  };

  /* Skill checks: the player's real levels decide. The answer of a day stays the same. */
  function check({skill, hard}, f, key) {
    const have = f.levels[skill], need = Math.round([3,6,10][hard] * (1 + .45 * f.index)), chance = have >= need ? 1 : clamp((have / need) ** 1.4,.08,.95);
    return {skill, name:skillNames[skill], have, need, chance, pass:have >= need || roll(f.day + key) < chance};
  }

  const daysOld = (f, key) => Math.round((new Date(f.day + 'T12:00') - new Date(key + 'T12:00')) / 864e5);
  const round = [7,10,14,21,30,40,50,60,75,90,100,125,150,200,250,300,365];
  /* What the person brings up, most pressing first. */
  function subject(who, a, f) {
    const on = Words[who.id].on, p = known(a,who.id), used = today(a,who.id), y = f.y, own = roll(f.day + who.id + 'own') < .6;
    const word = a.promises.find(w => w.who === who.id && !w.told && (w.res === 'kept' || w.res === 'broken'));
    const list = [
      ['up',p.r !== undefined && f.index > p.r], ['down',p.r !== undefined && f.index < p.r],
      ['kept',word?.res === 'kept'], ['broken',word?.res === 'broken'],
      ['away',f.gone >= 3], ['sick',f.leave === 'sick'], ['rest',f.leave === 'rest'],
      ['both',y.known && y.creatine === false && y.teeth === false], ['creatine',y.known && y.creatine === false], ['teeth',y.known && y.teeth === false],
      ['trial',Boolean(f.trial)], ['streak',round.includes(f.streak)],
      ['night',f.late && Boolean(f.open)],
      ['gym',own && y.gym === true], ['nogym',own && y.gym === false], ['study',own && y.study === true], ['nostudy',own && y.study === false],
      ['rich',own && f.gold >= 500], ['poor',own && f.gold < 40], ['boss',own && Boolean(f.boss)], ['vow',own && Boolean(f.vow)],
      ['done',f.todayClean], ['bad',y.known && !y.clean], ['good',y.known && y.clean]
    ];
    const both = used.includes('both');
    return list.find(([id, ok]) => ok && on[id] && !used.includes(id) && !(both && (id === 'creatine' || id === 'teeth')))?.[0] || 'small';
  }

  /* One conversation. step() gives {lines, choices, mood}, pick(i) moves on. The memory is changed along the way. */
  function open(id, a, f) {
    dawn(a,f);
    return id.startsWith('er') ? openGuest(id,a,f) : openPerson(id,a,f);
  }
  function machine(who) {
    let current;
    const api = {
      who,
      step:() => current,
      pick(i) {
        const c = current.choices[i];
        if (!c || c.off) return current;
        return c.go();
      },
      show(said, choices, end = false) {
        current = {lines:said, choices, end};
        return current;
      }
    };
    return api;
  }
  const mark = (a, tag) => {const n = nature[tag]; if (n) a.me[n] = Math.min(999,(a.me[n] || 0) + 1);};
  const optionText = (c, f) => ({
    text:fill(c.text,f), check:c.check && {name:c.check.name, skill:c.check.skill, have:c.check.have, need:c.check.need, chance:Math.round(c.check.chance * 100)}, leave:c.leave, off:c.off, go:c.go
  });

  function openPerson(id, a, f0) {
    const who = person(id), w = Words[id], p = known(a,id), first = !p.n, mood = who.mood;
    const f = {...f0, ...tally(a), morale:morale(a,f0).word};
    const talk = machine(who), seed = f.day + id + p.n, asked = new Set();
    let fixed = false;
    const say = source => lines(source,f,mood);
    const like = tag => w.like[tag] ?? usual[tag] ?? 0;
    const later = (said, more) => talk.show(said,[{text:'Devam', go:more, next:true}]);

    // An answer in a certain tone: the reply, the trust it wins or costs and what others will hear about it.
    function reply(tag, text, topic, own) {
      mark(a,tag);
      charm(p,own ? clamp(like(tag),-3,3) : like(tag),f.day);
      if (!own) {
        a.heard = [{who:id, tag, text, day:f.day},...a.heard.filter(h => !(h.who === id && h.day === f.day))].slice(0,12);
        if (tag === 'firm' && vows.has(group[topic] || topic) && !fixed) p.w = f.day;
      }
      return say(own || choose(w.to[tag] || w.to[tag === 'grim' ? 'joke' : 'honest'],seed + tag + topic));
    }
    function toned(list, topic, next) {
      return list.map(([tag, text, own], i) => {
        if (own && !Array.isArray(own)) {
          const c = check(own,f,id + topic + i);
          return optionText({text, check:c, go() {
            charm(p,c.pass ? 4 : 0,f.day);
            a.me.kind = Math.min(999,(a.me.kind || 0) + (c.pass ? 1 : 0));
            const said = say(c.pass ? own.yes : own.no);
            said[0].result = c.pass ? 'pass' : 'fail';
            said[0].check = c.name;
            return next(said,tag,text);
          }},f);
        }
        return optionText({text, go:() => next(reply(tag,text,topic,own),tag,text)},f);
      });
    }

    function begin() {
      const used = today(a,id), before = [], old = p.d;
      if (!first && p.d !== f.day) charm(p,2,f.day);
      if (first) {
        Object.assign(p,{n:1, d:f.day, r:f.index});
        used.push('first');
        return talk.show(say(w.first.say),toned(w.first.pick,'first',said => hub(said)));
      }
      // Yesterday's "I will do it" is checked before anything else.
      if (p.w === f.yesterday && f.y.known) {
        before.push(...say(f.y.clean ? w.did : w.didnt));
        charm(p,f.y.clean ? 3 : -3,f.day);
      }
      if (p.w && p.w !== f.day) delete p.w;
      const topic = subject(who,a,f), word = a.promises.find(x => x.who === id && !x.told && x.res === topic);
      const facts = word ? {...f, promise:word.name} : f;
      if (word) word.told = true;
      used.push(topic);
      Object.assign(p,{n:p.n + 1, d:f.day, r:f.index});
      const pool = present(w.on[topic],f), text = topic === 'small' && !f.left ? pool.filter(t => !t.includes('{left}')) : pool;
      const said = [...before,...lines(choose(text,seed + topic),facts,mood)];
      fixed = group[topic] === 'miss' && (topic === 'both' ? f.creatineToday && f.teethToday : topic === 'teeth' ? f.teethToday : f.creatineToday);
      const list = special[topic] || answers[fixed ? 'fixed' : group[topic] || topic];
      return talk.show(said,toned(list.map(([tag, text]) => [tag === 'joke' && serious.has(topic) ? 'grim' : tag,text]),topic,said => hub(said)));
    }

    function hub(said) {
      const list = [], add = (key, text, go, extra) => {if (!asked.has(key)) list.push(optionText({text, go() {asked.add(key);return go();}, ...extra},f));};
      add('ask',w.ask[0],() => hub(say(w.ask[1](f))));
      const chapter = w.story[p.s];
      if (chapter && p.t >= STORY[p.s] && p.sd !== f.day) add('story',chapter.open,() => {
        const stage = p.s;
        p.s++;
        p.sd = f.day;
        return later(say(chapter.say),() => talk.show([],toned(chapter.pick,'story' + stage,said => hub(said))));
      });
      const quiz = w.quiz.find(q => !a.said[id + '.' + q.id]);
      if (quiz && p.qd !== f.day && p.n > 1) add('quiz','Bana sormak istediğin bir şey var mı?',() => {
        p.qd = f.day;
        return talk.show(say(quiz.say),quiz.pick.map(([key, tag, text, own]) => optionText({text, go() {
          a.said[id + '.' + quiz.id] = key;
          return hub(reply(tag,text,quiz.id,own));
        }},f)));
      });
      if (!a.promises.some(x => x.who === id && !x.res) && a.promises.filter(x => !x.res).length < 3 && f.tasks.length) add('word','Sana bir söz vereceğim.',() =>
        talk.show(say('Neyin sözü?'),[...f.tasks.slice(0,5).map(t => ({text:'“' + t.name + '” ' + (t.due === f.day ? 'bugün' : 'yarın') + ' yapılacak.', go() {
          a.promises = [...a.promises.filter(x => !x.res || !x.told && x.res !== 'void').slice(-11),{who:id, task:t.id, name:t.name, made:f.day, due:t.due}];
          return hub(say(w.word));
        }})),{text:'Vazgeçtim.', go:() => hub(say(choose(w.hub,seed + 'x')))}]));
      add('news','Ordugâhta ne konuşuluyor?',() => hub(news()));
      if (p.n > 1) add('me','Benim hakkımda ne düşünüyorsun?',() => hub(opinion()));
      list.push(optionText({text:'Sonra görüşürüz.', leave:true, go:() => talk.show(say(choose(w.bye,seed + 'bye')),[],true)},f));
      return talk.show(said,list);
    }

    // Word gets around: what was told to someone else comes back here.
    function news() {
      const old = a.heard.find(h => h.who !== id && camp(f.index).some(x => x.id === h.who) && daysOld(f,h.day) <= 3 && !(h.by || []).includes(id));
      if (old) {
        (old.by ??= []).push(id);
        return [...say(person(old.who).short + ' anlattı. “' + old.text + '” ' + (informal(id) ? 'demişsin.' : 'demişsiniz.')),
          ...say(w.trait[nature[old.tag]])];
      }
      return say(choose(present(w.gossip,f),f.day + id + 'gossip'));
    }
    function opinion() {
      const c = character(a), out = [p.t >= 58 ? w.me.high : p.t >= 30 ? w.me.mid : w.me.low];
      if (f.weekPlan) out.push(f.rate >= 65 ? w.me.good : w.me.bad);
      if (c.main) out.push(w.trait[c.main]);
      return say(out);
    }
    begin();
    return talk;
  }
  const informal = id => ['margot','armand','jacques'].includes(id);

  /* Three soldiers a day. */
  const looks = Cast.soldiers;
  function guests(f) {
    const R = Words.ranks, taken = {name:new Set(), matter:new Set(), look:new Set()};
    const one = (list, key, kind) => {
      let i = Math.floor(roll(f.day + key) * list.length);
      while (taken[kind]?.has(i)) i = (i + 1) % list.length;
      taken[kind]?.add(i);
      return i;
    };
    return [1,2,3].map(n => {
      const name = R.names[one(R.names,'name' + n,'name')], look = one(looks,'look' + n,'look'), matter = R.matters[one(R.matters,'matter' + n,'matter')];
      return {id:'er' + n, guest:n, name, short:name.split(' ')[0], role:'Er', mood:'calm', matter, kind:'er-' + look, look:looks[look],
        home:choose(R.homes,f.day + 'home' + n), trade:choose(R.trades,f.day + 'trade' + n)};
    });
  }
  function openGuest(id, a, f0) {
    const who = guests(f0).find(g => g.id === id), R = Words.ranks, f = {...f0, ...tally(a), morale:morale(a,f0).word, name:who.name, home:who.home, trade:who.trade};
    const talk = machine(who), say = source => lines(source,f,who.mood), done = a.day.met.includes(id), c = character(a);
    // The three of a day never open with the same sentence.
    const turn = key => (who.guest + Math.floor(roll(f.day + key) * 3)) % 3, shift = list => list.map((_, i) => list[(i + Math.floor(roll(f.day + 'shift') * list.length)) % list.length]);
    const news = [f.trial && 'trial',f.news,f.streak >= 7 && 'streak',f.y.known && (f.y.clean ? 'good' : 'bad'),'calm'].filter(Boolean).flatMap(key => shift(R.about[key]).slice(0,2));
    if (news.length < 3) news.push(...R.about.calm.filter(x => !news.includes(x)));
    const bye = said => talk.show(said,[{text:'Kolay gelsin.', leave:true, go:() => talk.show([],[],true)}]);
    if (done) {
      bye(say(choose(['Sağ olun {call}. Aklımda dediğiniz.','warm|Hâlâ düşünüyorum söylediğinizi.','Bir şey yok {call}, ateşe bakıyordum.'],f.day + id + 'again')));
      return talk;
    }
    const intro = say([R.hello[turn('hello')],news[turn('about')]]);
    if (c.main && !turn('called')) intro.push(...say(R.called[c.main]));
    const matter = () => talk.show(say(who.matter.say),who.matter.pick.map(([tag, text, own], i) => {
      const finish = (said, n) => {
        a.day.met.push(id);
        a.spirit = clamp(a.spirit + n,-10,10);
        return bye(said);
      };
      if (!Array.isArray(own)) {
        const c = check(own,f,id + who.matter.id + i);
        return optionText({text, check:c, go() {
          a.me.kind = Math.min(999,(a.me.kind || 0) + 1);
          const said = say(c.pass ? own.yes : own.no);
          said[0].result = c.pass ? 'pass' : 'fail';
          said[0].check = c.name;
          return finish(said,c.pass ? 2 : 0);
        }},f);
      }
      return optionText({text, go() {
        mark(a,tag);
        return finish(say(own),{kind:2, honest:1, firm:1, joke:1, humble:1, hard:-1, proud:-1}[tag] || 0);
      }},f);
    }));
    talk.show(intro,[{text:'Anlat, dinliyorum.', go:matter},{text:'Şimdi vaktim yok.', leave:true, go:() => talk.show(say('Peki {call}. Buralardayım.'),[],true)}]);
    return talk;
  }

  const tally = ({sum}) => ({kept:sum.kept || 0, broken:sum.broken || 0, promises:(sum.kept || 0) + (sum.broken || 0)});
  // Trust at which the next chapter of a person opens, or null.
  const nextStory = (id, p) => p.s < STORY.length ? STORY[p.s] : null;

  /* Who a unit consists of. The numbers add up to the men of the rank. */
  const parts = [
    [['Çavuş',1],['Onbaşı',3],['Trampetçi',1],['Er',25]], [['Çavuş',2],['Onbaşı',6],['Trampetçi',2],['Er',50]],
    [['Subay',3],['Çavuş',5],['Onbaşı',8],['Trampetçi',2],['Er',102]], [['Subay',24],['Çavuş ve onbaşı',96],['Trampetçi',14],['Piyade',560],['Avcı',106]],
    [['Subay',32],['Çavuş ve onbaşı',140],['Piyade',780],['Avcı',130],['Humbaracı',118]], [['Subay',60],['Çavuş ve onbaşı',230],['Piyade',1310],['Avcı',200],['Humbaracı',200]],
    [['Piyade',4100],['Süvari',500],['Topçu',240],['Kurmay ve geri hizmet',160]], [['Piyade',8000],['Süvari',900],['Topçu',700],['Kurmay ve geri hizmet',400]],
    [['Piyade',19000],['Süvari',3000],['Topçu',1800],['Kurmay ve geri hizmet',1200]], [['Piyade',29500],['Süvari',5500],['Topçu',3000],['Kurmay ve geri hizmet',2000]],
    [['Piyade',68000],['Süvari',16000],['Topçu',7500],['Muhafız',4000],['Kurmay ve geri hizmet',4500]], [['Piyade',214000],['Süvari',45000],['Topçu',20000],['Muhafız',9000],['Kurmay ve geri hizmet',12000]],
    [['Piyade',420000],['Süvari',95000],['Topçu',40000],['Muhafız',20000],['Kurmay ve geri hizmet',25000]]
  ];
  /* A saved camp from another device or a backup. What does not fit is left out. */
  function clean(raw) {
    const isObject = x => Boolean(x) && typeof x === 'object' && !Array.isArray(x), date = x => typeof x === 'string' && /^\d{4}-\d\d-\d\d$/.test(x) && !Number.isNaN(Date.parse(x));
    const whole = (n, min, max) => Number.isInteger(n) && n >= min && n <= max, text = (x, max) => typeof x === 'string' && x.trim().length > 0 && x.length <= max;
    const ids = Cast.people.map(p => p.id), list = x => Array.isArray(x) ? x : [], topics = ['first','small',...Object.values(Words).flatMap(w => Object.keys(w.on || {}))];
    if (!isObject(raw)) return undefined;
    const a = blank();
    for (const id of ids) {
      const p = isObject(raw.met) && raw.met[id];
      if (!isObject(p) || !whole(p.t,0,100) || !whole(p.n,0,99999) || !whole(p.s,0,STORY.length)) continue;
      const q = a.met[id] = {t:p.t, n:p.n, s:p.s};
      for (const key of ['d','w','qd','sd']) if (date(p[key])) q[key] = p[key];
      if (whole(p.r,0,parts.length - 1)) q.r = p.r;
      if (isObject(p.g) && date(p.g.d) && whole(p.g.n,0,GAIN)) q.g = {d:p.g.d, n:p.g.n};
    }
    for (const key of Object.keys(natures)) if (isObject(raw.me) && whole(raw.me[key],1,999)) a.me[key] = raw.me[key];
    for (const id of ids) for (const quiz of Words[id].quiz) {
      const key = id + '.' + quiz.id, value = isObject(raw.said) && raw.said[key];
      if (quiz.pick.some(([k]) => k === value)) a.said[key] = value;
    }
    a.heard = list(raw.heard).filter(h => isObject(h) && ids.includes(h.who) && nature[h.tag] && text(h.text,120) && date(h.day)).slice(0,12)
      .map(h => ({who:h.who, tag:h.tag, text:h.text, day:h.day, ...Array.isArray(h.by) && {by:h.by.filter(id => ids.includes(id)).slice(0,20)}}));
    a.promises = list(raw.promises).filter(w => isObject(w) && ids.includes(w.who) && text(w.task,80) && text(w.name,60) && date(w.made) && date(w.due)).slice(-14)
      .map(w => ({who:w.who, task:w.task, name:w.name, made:w.made, due:w.due, ...['kept','broken','void'].includes(w.res) && {res:w.res}, ...w.told === true && {told:true}}));
    for (const key of ['kept','broken','void']) if (isObject(raw.sum) && whole(raw.sum[key],1,99999)) a.sum[key] = raw.sum[key];
    if (whole(raw.spirit,-10,10)) a.spirit = raw.spirit;
    if (isObject(raw.day) && date(raw.day.d)) a.day = {d:raw.day.d, met:list(raw.day.met).filter(x => /^er[123]$/.test(x)).slice(0,3),
      talk:Object.fromEntries(ids.filter(id => isObject(raw.day.talk) && Array.isArray(raw.day.talk[id])).map(id => [id,raw.day.talk[id].filter(x => topics.includes(x)).slice(0,30)]))};
    return a;
  }
  // Has somebody something to say that should not wait?
  const urgent = new Set(['first','up','down','kept','broken','away','sick','both','creatine','teeth','trial','streak']);
  function calls(who, a, f) {
    if (!a.met[who.id]?.n) return 'first';
    const topic = subject(who,a,f);
    return urgent.has(topic) ? topic : null;
  }
  return {open, dawn, clean, calls, blank, ready, known, camp, person, guests, character, morale, trustWord, nextStory, natures, skillNames, parts, tally, subject, START, STORY, fill};
})(typeof ArmyCast !== 'undefined' ? ArmyCast : require('./army-cast.js'), typeof ArmyWords !== 'undefined' ? ArmyWords : require('./army-words.js'));
if (typeof module !== 'undefined') module.exports = ArmyTalk;
