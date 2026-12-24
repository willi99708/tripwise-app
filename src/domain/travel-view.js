import { localDay, parseDay } from './route-state.js';

const covers = [
  ['kuban', /анап[аеуьы]?|сочи|краснодар|геленджик|новороссийск|туапсе|адлер|ейск|лазаревск|кабардинк|тамань|витязево|красная поляна|архипо-осиповка|джубга|горячий ключ|армавир|тихорецк|славянск-на-кубани|кропоткин|\b(aaq|krr|gdz|aer|anapa|sochi|krasnodar|gelendzhik|novorossiysk|tuapse|adler|kuban)\b/i],
  ['bangkok', /бангкок|bangkok|\b(bkk|dmk)\b/i],
  ['phuket', /пхукет|phuket|\bhkt\b/i],
  ['bali', /(?:^|[^а-я])бали(?:$|[^а-я])|денпасар|\b(bali|denpasar|dps)\b/i],
  ['maldives', /мальдив|\b(maldives|mle)\b/i],
  ['tokyo', /токио|\b(tokyo|tyo|hnd|nrt)\b/i],
  ['dubai', /дуба[йяе]|\b(dubai|dxb|dwc)\b/i],
  ['istanbul', /стамбул|\b(istanbul|ist|saw)\b/i],
  ['paris', /париж|\b(paris|par|cdg|ory)\b/i],
  ['petersburg', /петербург|питер|спб|\b(petersburg|led)\b/i],
];
export function coverKey(trip={}) {
  for (const value of [trip.dc,trip.destCode,trip.dcName,trip.destName,trip.destination,trip.country,trip.title]) {
    if (!value) continue;
    const match=covers.find(([,pattern])=>pattern.test(value));
    if (match) return match[0];
  }
  return 'journey';
}
export const coverSrc = trip => coverKey(trip)==='kuban'?'/graphics/atlas/kuban.webp':'/graphics/trip-'+coverKey(trip)+'.webp';

export function shiftSearch(form,delta,today=localDay()) {
  if (!form?.dep || !Number.isInteger(delta) || !delta || Math.abs(delta)>3) return null;
  const shift = value => {
    const d = parseDay(value instanceof Date ? localDay(value) : value);
    if (d) d.setDate(d.getDate()+delta);
    return d;
  };
  const dep=shift(form.dep), ret=form.round ? shift(form.ret) : null;
  if (!dep || localDay(dep)<today || (form.round && (!ret || ret<dep))) return null;
  return {...form,dep,ret};
}
export function orderedRoutes(rows,sort) {
  const time = r => incompleteFare(r)
    ? Infinity : r.durationMin;
  if (sort==='time') return [...rows].sort((a,b)=>time(a)-time(b)||a.total-b.total);
  if (sort==='price') return [...rows].sort((a,b)=>a.total-b.total||time(a)-time(b));
  if (sort==='stops') return [...rows].sort((a,b)=>Number(!!b.stopover)-Number(!!a.stopover));
  return rows;
}
export function connectionRisk(route) {
  const segs=route.segments||[];
  const change=segs.find((s,i)=>i>0 && s.direction===segs[i-1].direction &&
    s.fromCode && segs[i-1].toCode && s.fromCode!==segs[i-1].toCode);
  if (change) return 'Смена аэропорта · проверьте трансфер';
  if (route.selfTransfer) return 'Отдельные билеты · проверьте багаж';
  if (route._q==='partial') return 'Расписание нужно уточнить';
  return '';
}

// A supplier row with internal stops has no elapsed time including waits.
export const opaqueLeg = s => !!s.timingUnverified || s.transferCountKnown===false || Number(s.transfers)>0;
export const incompleteFare = r => r._q==='partial' || !r.durationMin || !!r.segments?.some(opaqueLeg);
export function withinFlightLimit(r,hours) {
  if (!hours) return true;
  if (incompleteFare(r)) return false;
  const times=r.roundTrip?[r.durationOut,r.durationRet]:[r.durationMin];
  return times.every(t=>t>0 && t<=hours*60);
}
export function ticketRows(routes,plans) {
  const seen=new Set();
  return [...routes,...plans].filter(r=>{
    const key=JSON.stringify([r.total,r.segments.map(s=>[s.fromCode,s.toCode,s.departISO,s.flightNumber,s.transfers,s.ticket]),r.bookingLinks?.length]);
    if(seen.has(key))return false;
    seen.add(key);
    return true;
  });
}
