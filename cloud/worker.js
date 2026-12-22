import { DurableObject } from 'cloudflare:workers';

const origin = 'https://fisfisiki-rgb.github.io';
const headers = {
  'Access-Control-Allow-Origin':origin,
  'Access-Control-Allow-Headers':'Authorization, Content-Type',
  'Access-Control-Allow-Methods':'POST, OPTIONS',
  'Access-Control-Max-Age':'86400',
  'Cache-Control':'no-store'
};
const reply = (value,status=200)=>Response.json(value,{headers,status});

export default {
  async fetch(request,env) {
    const path = new URL(request.url).pathname;
    if (request.headers.get('Origin') !== origin ||
        !['/read','/save','/previous','/delete'].includes(path)) return reply({},403);
    if (request.method==='OPTIONS') return new Response(null,{status:204,headers});
    const auth = request.headers.get('Authorization') || '';
    if (request.method!=='POST' || !/^Bearer [a-f0-9]{64}$/.test(auth)) return reply({},401);
    const size = Number(request.headers.get('Content-Length'));
    if (!size || size>1500000) return reply({},413);
    return env.PROFILES.getByName(auth).fetch(request);
  }
};

// One object per high-entropy bearer credential. Only ciphertext and revision metadata
// are persisted. All reads and conditional writes below are synchronous after parsing.
export class Profile extends DurableObject {
  async fetch(req) {
    const input = await req.json().catch(()=>null);
    if (!Number.isSafeInteger(input?.rev) || input.rev<0) return reply({},400);
    const sql = this.ctx.storage.sql;
    sql.exec('CREATE TABLE IF NOT EXISTS snapshots (rev INTEGER PRIMARY KEY, stamp INTEGER, change TEXT, blob TEXT)');
    const path = new URL(req.url).pathname;
    const current = sql.exec('SELECT rev,stamp,change FROM snapshots ORDER BY rev DESC LIMIT 1').toArray()[0];
    const rev = current?.rev || 0;
    if (path==='/previous' || path==='/read') {
      if (path==='/read' && current && rev===input.rev) return reply(current);
      const row = sql.exec('SELECT * FROM snapshots ORDER BY rev DESC LIMIT 1 OFFSET ?',path==='/previous'?1:0).toArray()[0];
      return row ? reply(row) : reply({},404);
    }
    if (path==='/save' && current && input.change===current.change) return reply(current);
    if (rev!==input.rev) return reply({rev,stamp:current?.stamp},409);
    if (path==='/delete') {
      await this.ctx.storage.deleteAll();
      return reply({removed:true});
    }
    if (typeof input.blob!=='string' || !/^[a-zA-Z0-9_\-]{50,1450000}$/.test(input.blob) ||
        !/^[a-f0-9-]{36}$/.test(input.change)) return reply({},400);
    const stamp = Date.now();
    this.ctx.storage.transactionSync(()=>{
      sql.exec('INSERT INTO snapshots VALUES (?,?,?,?)',rev+1,stamp,input.change,input.blob);
      sql.exec('DELETE FROM snapshots WHERE rev<?',rev);
    });
    return reply({rev:rev+1,stamp,change:input.change});
  }
}
