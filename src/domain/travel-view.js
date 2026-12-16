import { localDay, parseDay } from './route-state.js';

const covers = [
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
export const coverSrc = trip => '/graphics/trip-'+coverKey(trip)+'.webp';

export function shiftSearch(form,delta,today=localDay()) {
  if (!form?.dep || ![-1,1].includes(delta)) return null;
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
  const time = r => r._q==='partial'||!r.durationMin||r.segments?.some(s=>s.timingUnverified)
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
