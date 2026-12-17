export function viaOutbound(route,code) {
  if (!code) return true;
  const leg = route.roundTrip ? route.outbound : route;
  if (leg?.stopover?.hubCode === code) return true;
  const segments = (leg?.segments || route.segments || []).filter(s=>s.direction!=="return");
  return segments.some((s,i)=>i>0 && segments[i-1].toCode===code && s.fromCode===code);
}
