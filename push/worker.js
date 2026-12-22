import { DurableObject } from 'cloudflare:workers';
import { buildPushPayload } from '@block65/webcrypto-web-push';
import { nextAlarm } from './schedule.js';

const origin = 'https://fisfisiki-rgb.github.io';
const cors = {
  'Access-Control-Allow-Origin':origin,
  'Access-Control-Allow-Methods':'POST, OPTIONS',
  'Access-Control-Allow-Headers':'Content-Type, Authorization',
  'Access-Control-Max-Age':'86400',
  'Cache-Control':'no-store'
};
const response = (data,status=200)=>Response.json(data,{status,headers:cors});
const paths = ['/key','/sync','/test','/disable','/status'];

export default {
  async fetch(req,env) {
    const path = new URL(req.url).pathname;
    if (path==='/' && req.method==='GET') return response({service:'LifeQuest Web Push'});
    if (req.headers.get('Origin')!==origin || !paths.includes(path)) return response({},403);
    if (req.method==='OPTIONS') return new Response(null,{status:204,headers:cors});
    const token = req.headers.get('Authorization') || '';
    if (req.method!=='POST' || !/^Bearer [a-f0-9-]{36}$/.test(token)) return response({},401);
    if (Number(req.headers.get('Content-Length')||0)>16384) return response({},413);
    try {
      return await env.DEVICES.getByName(token).fetch(req);
    } catch {
      return response({error:'device'},503);
    }
  }
};

function validate(plan) {
  const {subscription:sub,slots,zone} = plan;
  const url = new URL(sub.endpoint);
  const allowed = ['fcm.googleapis.com','web.push.apple.com','updates.push.services.mozilla.com'];
  if (url.protocol!=='https:' || !allowed.includes(url.hostname) || url.port ||
      url.username || url.password || sub.endpoint.length>2048 ||
      !/^[A-Za-z0-9_-]{87}$/.test(sub.keys.p256dh) || !/^[A-Za-z0-9_-]{22}$/.test(sub.keys.auth))
    throw new Error('Subscription');
  if (typeof zone!=='string' || zone.length>80 || !Array.isArray(slots) || slots.length>128)
    throw new Error('Plan');
  new Intl.DateTimeFormat('en',{timeZone:zone});
  const times = new Set();
  for (const [time,skip] of slots) {
    if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time) || times.has(time) ||
      (skip!==null && !/^\d{4}-\d{2}-\d{2}$/.test(skip))) throw new Error('Slot');
    times.add(time);
  }
  slots.sort(([a],[b])=>a<b?-1:1);
  return {subscription:sub,slots,zone};
}

async function createVapid() {
  const pair = await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign','verify']);
  const raw = new Uint8Array(await crypto.subtle.exportKey('raw',pair.publicKey));
  return {
    publicKey:btoa(String.fromCharCode(...raw)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,''),
    privateKey:(await crypto.subtle.exportKey('jwk',pair.privateKey)).d,
    subject:origin+'/gym/quest.html'
  };
}

export class Device extends DurableObject {
  async reset() {
    await this.ctx.storage.deleteAlarm();
    await this.ctx.storage.deleteAll();
  }

  async fetch(req) {
    const db = this.ctx.storage;
    const path = new URL(req.url).pathname;
    if (path==='/disable') {
      await this.reset();
      return response({ok:true});
    }
    if (path==='/key') {
      return this.ctx.blockConcurrencyWhile(async()=>{
        let keys = await db.get('keys');
        if (!keys) {
          keys = await createVapid();
          await db.put('keys',keys);
          await db.setAlarm(Date.now()+3600000);
        }
        return response({key:keys.publicKey});
      });
    }
    const keys = await db.get('keys');
    if (!keys) return response({},409);
    if (path==='/sync') {
      let plan;
      try {plan = validate(await req.json());} catch {return response({},400);}
      const previous = await db.get('plan');
      if (previous && previous.subscription.endpoint!==plan.subscription.endpoint) return response({},409);
      const next = nextAlarm(plan,Date.now());
      await db.put({plan,next});
      if (next) await db.setAlarm(next.at);
      else await db.deleteAlarm();
      return response({next:next?.at??null});
    }
    const plan = await db.get('plan');
    if (!plan) return response({},409);
    if (path==='/status') {
      const next = await db.get('next');
      return response({next:next?.at??null,last:await db.get('last')});
    }
    const last = (await db.get('test')) || 0;
    if (Date.now()-last < 15000) return response({},429);
    await db.put('test',Date.now());
    let result;
    try {
      result = await this.send(plan,keys,{test:true});
    } catch (error) {
      return response({error:error.name},502);
    }
    return response({ok:result},result?200:502);
  }

  async send(plan,keys,data) {
    const sub = plan.subscription;
    const init = await buildPushPayload({data,options:{ttl:300,urgency:'high'}},sub,keys);
    // The runtime computes the length from the encrypted binary payload.
    delete init.headers['content-length'];
    const res = await fetch(sub.endpoint,{...init,redirect:'manual'});
    await res.body?.cancel();
    if (res.status===410 || res.status===404) await this.reset();
    return res.ok;
  }

  async alarm() {
    const db = this.ctx.storage;
    const plan = await db.get('plan');
    if (!plan) return this.reset();
    const due = await db.get('next');
    if (!due) return;
    const now = Date.now();
    if (due.at>now) return db.setAlarm(due.at);
    const keys = await db.get('keys');
    // Keep tomorrow's reminders even if today's push service is unavailable.
    const next = nextAlarm(plan,now);
    await db.put('next',next);
    await db.setAlarm(next.at);
    if (now-due.at>=300000) return;
    let accepted = false;
    try {
      accepted = await this.send(plan,keys,due);
    } finally {
      if (await db.get('plan')) await db.put('last',{at:due.at,accepted});
    }
  }
}
