const allowedHosts = new Set([
  'fcm.googleapis.com',
  'web.push.apple.com',
  'updates.push.services.mozilla.com'
]);

function isAllowedHost(host) {
  return allowedHosts.has(host) ||
    /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.notify\.windows\.com$/.test(host);
}

export function validatePlan(plan) {
  if (!plan || typeof plan !== 'object') throw new Error('Plan');
  const {subscription:sub,slots,zone,weekdays={}} = plan;
  if (!sub || typeof sub !== 'object' || typeof sub.endpoint !== 'string' ||
      !sub.keys || typeof sub.keys !== 'object')
    throw new Error('Subscription');
  const url = new URL(sub.endpoint);
  const rawP256dh = sub.keys.p256dh;
  const rawAuth = sub.keys.auth;
  if (url.protocol!=='https:' || !isAllowedHost(url.hostname) || url.port ||
      url.username || url.password || sub.endpoint.length>2048 ||
      typeof rawP256dh!=='string' || typeof rawAuth!=='string' ||
      !/^[A-Za-z0-9_-]{87}=?$/.test(rawP256dh) || !/^[A-Za-z0-9_-]{22}(?:==)?$/.test(rawAuth))
    throw new Error('Subscription');
  if (typeof zone!=='string' || zone.length>80 || !Array.isArray(slots) || slots.length>128)
    throw new Error('Plan');
  new Intl.DateTimeFormat('en',{timeZone:zone});
  const times = new Set();
  const normalized = [];
  for (const entry of slots) {
    if (!Array.isArray(entry) || entry.length!==2) throw new Error('Slot');
    const [time,skip] = entry;
    if (typeof time!=='string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time) || times.has(time) ||
      (skip!==null && (typeof skip!=='string' || !/^\d{4}-\d{2}-\d{2}$/.test(skip))))
      throw new Error('Slot');
    times.add(time);
    normalized.push([time,skip]);
  }
  // Clock times that do not repeat every day. Older clients leave this out.
  if (!weekdays || typeof weekdays !== 'object' || Array.isArray(weekdays)) throw new Error('Weekdays');
  for (const [time,days] of Object.entries(weekdays)) {
    if (!times.has(time) || !Array.isArray(days) || !days.length || new Set(days).size!==days.length ||
        days.some(d=>!Number.isInteger(d) || d<0 || d>6)) throw new Error('Weekdays');
  }
  normalized.sort(([a],[b])=>a<b?-1:1);
  return {
    subscription:{
      endpoint:sub.endpoint,
      keys:{
        p256dh:rawP256dh.replace(/=+$/,''),
        auth:rawAuth.replace(/=+$/,'')
      }
    },
    slots:normalized,
    weekdays:Object.fromEntries(Object.entries(weekdays)),
    zone
  };
}
