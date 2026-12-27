// Route hints only. These are never written to a booking or used as live times.
// Winter 26/27: PlaneFinder W599, flight.info W591, AirportOverview 9C7419,
// Skyscanner SL766, FlightStats FD4125/SU204, Trip.com VZ3718, AirNavRadar SU205.
const hints={W599:"SVO IKA",W591:"IKA CAN", "9C7419":"CAN BKK",SL766:"DMK HKT",FD4125:"HKT BKK",VZ3718:"BKK PKX",SU204:"SVO PKX",SU205:"PKX SVO"};
const aliases={SVO:"MOW",VKO:"MOW",DME:"MOW",ZIA:"MOW",DMK:"BKK",PKX:"BJS",PEK:"BJS",PVG:"SHA",NRT:"TYO",HND:"TYO"};
export const metro=c=>aliases[c]||c;
export const compactNo=n=>String(n||"").toUpperCase().replace(/[^A-Z0-9]/g,"").replace(/^([A-Z0-9]{2})0+(?=\d)/,"$1");
// Do not infer the local calendar day from an epoch without an airport timezone.
const datePart=value=>typeof value==="string"&&/^\d{4}-\d{2}-\d{2}/.test(value)?value.slice(0,10):"";
export const dayOf=l=>datePart(l?.date)||datePart(l?.departLocalDate)||datePart(l?.departISO);
function withPorts(l){
 const day=dayOf(l),pair=hints[compactNo(l.flightNumber)];
 if(!pair||!day||day<"2026-10-25"||day>"2027-03-27"||l.fromCode&&l.toCode)return l;
 const [fromCode,toCode]=pair.split(" ");
 if(l.fromCode&&l.fromCode!==fromCode||l.toCode&&l.toCode!==toCode)return l;
 return {...l,fromCode,toCode,hint:true};
}
// Local scheduled times, keyed by flight AND departure day. Display only.
// Sources: Flightradar24 W599, flight.info W591/SL766, AirportOverview 9C7419,
// FlyTeam (OAG) FD4125/VZ3718. Never apply to a different airport pair.
const schedules={
 "W599@2026-12-28":"12:05 16:30",
 "W591@2026-12-28":"20:20 07:55",
 "9C7419@2026-12-30":"05:55 07:50",
 "SL766@2026-12-31":"13:45 15:15",
 "FD4125@2027-01-04":"10:00 11:25",
 "VZ3718@2027-01-04":"17:00 22:40"
};
function clock(l,side){
 const v=l[side+"Time"]||l[side+"HM"]||String(l[side+"ISO"]||"").slice(11,16);
 return typeof v==="string"&&/^([01]\d|2[0-3]):[0-5]\d/.test(v)?v.slice(0,5):"";
}
export function legView(raw){
 const l=withPorts(raw),n=compactNo(l.flightNumber);
 const dep=clock(l,"depart"),arr=clock(l,"arrive");
 const pair=hints[n]===l.fromCode+" "+l.toCode&&schedules[n+"@"+dayOf(l)];
 if(pair&&!dep&&!arr&&!l.ticketVerified){
   const [departTime,arriveTime]=pair.split(" ");
   return {...l,departTime,arriveTime,scheduleHint:true};
 }
 return {...l,departTime:dep,arriveTime:arr};
}
// Only use a dated overnight hint for the published W591 departure (FlightRadar24).
function arrivalDay(l){
 return datePart(l.arriveLocalDate)||datePart(l.arriveISO)||(compactNo(l.flightNumber)==="W591"&&l.toCode==="CAN"&&dayOf(l)==="2026-12-28"?"2026-12-29":"");
}
export function ticketView(j){
 const legs=(j.legs||[j]).map(legView),first=legs[0]||{},last=legs.at(-1)||{};
 const from=first.fromCode,to=last.toCode,date=dayOf(first),arrival=arrivalDay(last);
 return {legs,from,to,date,arrival,hint:legs.some(l=>l.hint),label:from&&to?from+" → "+to:"Уточнить аэропорты"};
}
export function ticketSum(items,cost){
 const totals=new Map();let missing=0;
 for(const j of items){
  const c=cost(j);
  if(!c){missing++;continue}
  totals.set(c.currency,(totals.get(c.currency)||0)+c.total);
 }
 return {totals,missing};
}
export function flightPlan(t,segments,airport){
 const rows=[...t.flightJourneys||[],...t.manualFlights||[]].map(j=>({...ticketView(j),j}));
 const keys=new Set(rows.flatMap(r=>r.legs.map(l=>compactNo(l.flightNumber)+"@"+dayOf(l))));
 for(const s of segments)if(!s.flightNumber||!keys.has(compactNo(s.flightNumber)+"@"+dayOf(s)))rows.push({...ticketView(s),j:s,search:true});
 rows.sort((a,b)=>a.date.localeCompare(b.date));
 const points=[],visits=[],gaps=new Map(),home=metro(rows[0]?.from);
 let prev,previousCountry=airport(rows[0]?.from)?.country;
 for(const [i,r] of rows.entries()){
  // Round trip ending with a reversed lookup. Explicit ticket data always wins.
  const leg=r.legs[0];
  if(i===rows.length-1&&prev&&home&&r.legs.length===1&&!r.search&&
    metro(prev)!==home&&metro(r.from)===home&&metro(r.to)===metro(prev)&&
    !leg.ticketVerified&&((leg.hint&&!(r.j.legs?.[0]||r.j).fromCode&&!(r.j.legs?.[0]||r.j).toCode)||leg.source==="aerodatabox")){
    const from=r.to,to=r.from;
    r.legs=[{fromCode:from,toCode:to,flightNumber:leg.flightNumber,date:r.date,hint:true,reverseHint:true}];
    Object.assign(r,{from,to,label:from+" → "+to,hint:true,arrival:"",reverseHint:true});
    gaps.set(r.j,"Проверьте номер рейса · направление по маршруту");
  }
  if(prev&&r.from&&prev!==r.from)gaps.set(r.j,(metro(prev)===metro(r.from)?"Смена аэропорта":"Проверьте маршрут")+" · "+prev+" → "+r.from);
  for(const [k,l] of r.legs.entries()){
   const code=l.toCode,a=airport(code),next=r.legs[k+1]||rows[i+1]?.legs[0];
   const date=arrivalDay(l)||dayOf(l);
   const main=metro(code)===metro(t.dc||t.destCode)||(!t.dc&&a?.city===t.dcName);
   const explicit=Array.isArray(t.checks?.stopsV1)&&t.checks.stopsV1.find(p=>p?.city&&p.city===a?.city);
   const gap=next&&l.arriveISO&&next.departISO?(Date.parse(next.departISO)-Date.parse(l.arriveISO))/36e5:NaN;
   const stay=l.visitKind?l.visitKind==="stop":explicit?explicit.kind!=="transit":main||!next||l.stopover===true||gap>=24||
    (k===r.legs.length-1&&!r.search&&date&&dayOf(next)>date&&!(gap<8));
   if(!code||metro(code)===home&&i===rows.length-1&&!next||prev&&r.from&&metro(prev)!==metro(r.from)&&metro(code)===metro(prev)&&l.hint)continue;
   const entry={code,city:a?.city||code,country:a?.country,from:date,kind:stay?"stop":"transit",hint:!!l.hint,id:"air_"+code+"_"+date.replaceAll("-","")+"_"+k};
   if(stay&&metro(visits.at(-1)?.code)!==metro(code))visits.push(entry);
   if(!a?.country||!stay&&a.country===previousCountry)continue;
   if(stay&&previousCountry===a.country&&points.some(p=>p.kind!=="transit"&&p.country===a.country))continue;
   if(stay)previousCountry=a.country;
   points.push(entry);
  }
  prev=r.to;
 }
 return {rows,points,visits,gaps};
}
