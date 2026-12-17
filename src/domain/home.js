import {parseDay} from "./route-state.js";
export function viaOutbound(route,code) {
  if (!code) return true;
  const leg = route.roundTrip ? route.outbound : route;
  if (leg?.stopover?.hubCode === code) return true;
  const segments = (leg?.segments || route.segments || []).filter(s=>s.direction!=="return");
  return segments.some((s,i)=>i>0 && segments[i-1].toCode===code && s.fromCode===code);
}

export function extraCountry(route,form,airports) {
  const stop=(route.outbound || route).stopover;
  const country=stop && airports.find(a=>a.code===stop.hubCode)?.country;
  return !!country && country!==form.origin?.country && country!==form.dest?.country;
}

export function previousFare(routes,form,airports) {
  if(form.children?.length) return null;
  const fares=routes.filter(r=>r.priced===true && !r.partialLive && r._q!=="partial" &&
    Number.isFinite(r.total) && r.total>0 && viaOutbound(r,form.via?.code) &&
    (form.goal!=="country" || extraCountry(r,form,airports)));
  return fares.length ? Math.min(...fares.map(r=>r.total)) : null;
}

export function nextEvent({timeline,today,nowHM}) {
  return timeline.find(e=>!["trip-start","trip-end"].includes(e.type) &&
    (e.date>today || (e.date===today && (!e.time || e.time>=nowHM))));
}


// Compare calendar dates, independently of time zones and daylight saving.
export function calendarGap(from,to) {
  if(!parseDay(from) || !parseDay(to)) return null;
  const n=(Date.parse(to)-Date.parse(from))/86400000;
  return n>=0?n:null;
}

export function homePlace(trip,airports,months) {
  const airport=airports.find(a=>a.code===trip.dc);
  const city=trip.dcName || airport?.city || "";
  const country=trip.destinationCountry || trip.country || airport?.country || "";
  const generated=city && months.some(m=>trip.title===city+" · "+m);
  const title=generated?city:trip.title || city || country || "Моя поездка";
  const detail=[city,country].filter((v,i,a)=>v && a.indexOf(v)===i && v!==title);
  return {title,detail:detail.join(", ")};
}
