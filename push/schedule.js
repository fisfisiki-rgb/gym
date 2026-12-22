// Turn the device's wall clock into a UTC deadline. Recalculate for each date
// to follow DST. A missing clock time on a spring-forward day is skipped.
export function nextAlarm(plan, now) {
  if (!plan.slots.length) return null;
  const format = new Intl.DateTimeFormat('sv-SE',{
    timeZone:plan.zone, year:'numeric',month:'2-digit',day:'2-digit',
    hour:'2-digit',minute:'2-digit',hourCycle:'h23'
  });
  const local = ms=>format.format(ms).replace(',','').replace(' ','T');
  const wall = ms=>Date.parse(local(ms)+':00Z');
  const start = wall(now);
  const offset = start - Math.floor(now/60000)*60000;
  for (let i=0;i<3;i++) {
    const date = new Date(start+i*86400000).toISOString().slice(0,10);
    for (const [time,skip] of plan.slots) {
      if (date === skip) continue;
      const target = date+'T'+time;
      const value = Date.parse(target+':00Z');
      if (value<=start) continue;
      let at = value-offset;
      at += value-wall(at);
      if (at>now && local(at)===target) return {at,time,date};
    }
  }
  throw new Error('Invalid schedule');
}
