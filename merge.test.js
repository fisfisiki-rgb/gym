'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const Merge = require('./merge.js');

const D = '2026-12-30', Y = '2026-12-29';
const task = (id,extra) => ({id, name:id, time:'08:00', gold:10, icon:'water', skill:'focus', created:'2026-12-01', ...extra});
const record = extra => ({tasks:[task('su'),task('kitap'),task('spor')], rewards:[{id:'film',name:'Film',gold:75}], purchases:[], days:{}, kept:{}, bonuses:{}, counts:{},
  skipped:{}, archive:{}, earnedSkills:{}, earnedXP:{}, hits:{}, subticks:{}, plans:{}, owned:[], inventory:[], focus:{}, freezes:0, seen:D, ...extra});
const copy = v => JSON.parse(JSON.stringify(v));
const change = (data,fn) => {const next = copy(data);fn(next);return next;};
// Both directions: neither device may depend on which of them does the joining.
function merge(base,a,b,check) {
  for (const [x,y] of [[a,b],[b,a]]) {
    const frozen = [base,x,y].map(copy);
    check(Merge.records(base,x,y).data);
    assert.deepEqual([base,x,y],frozen);
  }
}
const tick = (data,id,date = D,gold = 10) => {
  (data.days[date] ??= {})[id] = gold;
  (data.earnedXP[date] ??= {})[id] = 10;
  (data.earnedSkills[date] ??= {})[id] = 'focus';
};

test('İki cihazda ayrı ayrı verilen tikler birlikte kalır', () => {
  const base = record();
  merge(base,change(base,d => tick(d,'su')),change(base,d => {tick(d,'kitap');tick(d,'spor',Y);}),d => {
    assert.deepEqual(d.days,{[D]:{su:10,kitap:10},[Y]:{spor:10}});
    assert.deepEqual(d.earnedXP,{[D]:{su:10,kitap:10},[Y]:{spor:10}});
  });
  // The same tick on both devices counts once.
  merge(base,change(base,d => tick(d,'su')),change(base,d => tick(d,'su')),d => assert.deepEqual(d.days,{[D]:{su:10}}));
});

test('Bir cihazda geri alınan tik geri gelmez', () => {
  const base = record();
  tick(base,'su');
  merge(base,change(base,d => {delete d.days[D];delete d.earnedXP[D];delete d.earnedSkills[D];}),change(base,d => tick(d,'kitap')),d => {
    assert.deepEqual(d.days,{[D]:{kitap:10}});
    assert.deepEqual(d.earnedXP,{[D]:{kitap:10}});
  });
});

test('Eklenen, düzenlenen ve silinen görevler birleşir', () => {
  const base = record();
  const phone = change(base,d => {d.tasks.push(task('telefon'));d.tasks[0].name = 'Su iç';d.tasks = d.tasks.filter(t => t.id!=='spor');d.archive.spor = {name:'spor',created:Y,deleted:D};});
  const desk = change(base,d => {d.tasks.push(task('laptop'));d.tasks[0].time = '09:30';});
  merge(base,phone,desk,d => {
    assert.deepEqual(d.tasks.map(t => t.id).sort(),['kitap','laptop','su','telefon']);
    const su = d.tasks.find(t => t.id==='su');
    assert.deepEqual([su.name,su.time],['Su iç','09:30']);
    assert.ok(d.archive.spor);
  });
  // Deleted here without a history, ticked there: the tick needs its task.
  merge(base,change(base,d => {d.tasks = d.tasks.filter(t => t.id!=='spor');}),change(base,d => tick(d,'spor')),d => assert.ok(d.tasks.some(t => t.id==='spor')));
});

test('Alışverişler toplanır, tek parça eşya iki kez ödenmez', () => {
  const base = record({purchases:[{id:'eski',rewardId:'film',name:'Film',gold:75,date:Y,used:false}]});
  const phone = change(base,d => {d.purchases[0].used = true;d.purchases.push({id:'t1',name:'Oyun',gold:30,date:D,used:false},{id:'t2',name:'Kılıç',gold:200,date:D,kind:'gear',used:true});d.inventory.push('sword');});
  const desk = change(base,d => {d.purchases.push({id:'l1',name:'Kahve',gold:20,date:D,used:false},{id:'l2',name:'Kılıç',gold:200,date:D,kind:'gear',used:true});d.inventory.push('sword');});
  merge(base,phone,desk,d => {
    assert.deepEqual(d.purchases.map(p => p.name).sort(),['Film','Kahve','Kılıç','Oyun']);
    assert.equal(d.purchases.find(p => p.id==='eski').used,true);
    assert.deepEqual(d.inventory,['sword']);
  });
});

test('Seri koruma aynı gün için iki kez harcanmaz, yapılan gün korumayı geri verir', () => {
  const base = record({freezes:2, seen:Y});
  const spent = change(base,d => {d.freezes = 1;d.kept[Y] = 'frozen';d.seen = D;});
  merge(base,change(spent,d => tick(d,'su')),change(spent,d => tick(d,'kitap')),d => assert.deepEqual([d.freezes,d.kept[Y]],[1,'frozen']));
  // The day looked empty on one device while it was finished offline on the other.
  merge(base,spent,change(base,d => {tick(d,'su',Y);d.kept[Y] = true;}),d => assert.deepEqual([d.freezes,d.kept[Y]],[2,true]));
  // One bought here, one spent there.
  merge(base,change(base,d => {d.freezes = 3;}),spent,d => assert.deepEqual([d.freezes,d.kept[Y]],[2,'frozen']));
});

test('Bardaklar toplanır ama görev kendiliğinden bitmez', () => {
  const base = record({tasks:[task('su',{target:8})], counts:{[D]:{su:2}}});
  merge(base,change(base,d => {d.counts[D].su = 4;}),change(base,d => {d.counts[D].su = 3;}),d => assert.equal(d.counts[D].su,5));
  merge(base,change(base,d => {d.counts[D].su = 3;}),change(base,d => {d.counts[D].su = 3;}),d => assert.equal(d.counts[D].su,4));
  merge(base,change(base,d => {d.counts[D].su = 7;}),change(base,d => {d.counts[D].su = 6;}),d => assert.equal(d.counts[D].su,7));
  merge(base,change(base,d => {delete d.counts[D];tick(d,'su');}),change(base,d => {d.counts[D].su = 5;}),d => {
    assert.deepEqual(d.counts,{});
    assert.equal(d.days[D].su,10);
  });
});

test('İngilizce kartları, konuşmalar ve karargâh kayıtları kaybolmaz', () => {
  const card = (a,n) => ({s:1,d:D,a,n,f:0,u:0});
  const base = record({english:{own:[],cards:{a:card(Y,1)},days:{[D]:{n:1,r:0,g:0}}}, army:{met:{ali:{t:50,n:2,s:1}},me:{sert:1},said:{},heard:[],promises:[{who:'ali',task:'su',made:Y,due:D}],sum:{},past:[]}, command:{since:Y}});
  const phone = change(base,d => {d.english.cards.a = card(D,2);d.english.days[D].r = 1;d.army.met.ali.t = 54;d.army.met.ali.n = 3;d.army.promises[0].res = 'kept';d.army.sum.kept = 1;d.command.motto = 'İleri';});
  const desk = change(base,d => {d.english.cards.b = card(D,1);d.english.days[D].n = 2;d.army.met.ali.t = 47;d.army.met.ali.n = 3;d.army.sum.kept = 1;d.army.met.can = {t:50,n:1,s:0};d.command.unit = 'Kartallar';});
  merge(base,phone,desk,d => {
    assert.deepEqual([d.english.cards.a.n,Boolean(d.english.cards.b),d.english.days[D]],[2,true,{n:2,r:1,g:0}]);
    assert.deepEqual(d.army.met,{ali:{t:51,n:3,s:1},can:{t:50,n:1,s:0}});
    // Both devices noticed the same kept promise.
    assert.equal(d.army.sum.kept,1);
    assert.deepEqual(d.army.promises,[{who:'ali',task:'su',made:Y,due:D,res:'kept'}]);
    assert.deepEqual(d.command,{since:Y,motto:'İleri',unit:'Kartallar'});
  });
});

test('Değişmeyen kayıt aynen kalır ve ikisinin de dokunduğu günler bildirilir', () => {
  const base = record({plans:{[D]:['su','kitap']}, subticks:{[D]:{spor:[0]}}});
  tick(base,'su',Y);
  assert.ok(Merge.same(Merge.records(base,base,base).data,base));
  const phone = change(base,d => {tick(d,'kitap',Y);d.subticks[D].spor = [0,2];}), desk = change(base,d => {tick(d,'spor',Y);d.subticks[D].spor = [0,1];});
  assert.deepEqual(Merge.records(base,phone,desk).dates,[Y]);
  assert.deepEqual(Merge.records(base,phone,base).dates,[]);
  merge(base,phone,desk,d => assert.deepEqual(d.subticks[D].spor,[0,1,2]));
});
