import {cityVisit} from "./flight-display.js";
// Pilot corridors. Entries are search candidates, never inferred stops on a fare.
export const cities={
 PEK:['Пекин','Китай','Запретный город · парк Цзиншань'],
 PVG:['Шанхай','Китай','Набережная Вайтань · старый город'],
 CAN:['Гуанчжоу','Китай','Остров Шамянь · набережная Жемчужной реки'],
 CTU:['Чэнду','Китай','Чайные Народного парка · улица Цзиньли'],
 SZX:['Шэньчжэнь','Китай','Парк Ляньхуашань'],XIY:['Сиань','Китай','Городская стена'],
 HKG:['Гонконг','Гонконг','Паром Star Ferry · гавань Виктория'],
 DXB:['Дубай','ОАЭ','Аль-Фахиди · Дубай-Крик'],AUH:['Абу-Даби','ОАЭ','Набережная Корниш'],
 SHJ:['Шарджа','ОАЭ'],DOH:['Доха','Катар','Сук-Вакиф · Корниш'],MCT:['Маскат','Оман','Набережная Матрах'],
 IST:['Стамбул','Турция'],TAS:['Ташкент','Узбекистан','Базар Чорсу · сквер Амира Темура'],
 ALA:['Алматы','Казахстан'],NQZ:['Астана','Казахстан'],GYD:['Баку','Азербайджан'],BAH:['Манама','Бахрейн'],
 BKK:['Бангкок','Таиланд','Ват-Арун · река Чаупхрая'],KUL:['Куала-Лумпур','Малайзия','Башни Петронас · парк KLCC'],
 SIN:['Сингапур','Сингапур','Сады у залива · Марина-Бэй'],DEL:['Дели','Индия','Ворота Индии'],BOM:['Мумбаи','Индия'],
 ICN:['Сеул','Южная Корея','Дворец Кёнбоккун · Инсадон']
};
const corridors={
 HKT:'CAN PEK PVG BKK CTU ALA TAS DXB KUL HKG',BKK:'CAN TAS DXB PEK PVG CTU IST DOH',
 DPS:'CAN SIN PVG DXB BKK KUL',CXR:'CAN CTU PEK BKK',HAN:'CAN PEK CTU PVG',SGN:'CAN PEK PVG BKK',
 TYO:'PEK PVG ICN CAN CTU',OSA:'PEK PVG CAN ICN',SEL:'PEK PVG CAN CTU',
 MLE:'DXB AUH DOH MCT DEL',CMB:'SHJ DXB AUH DOH DEL',KUL:'CAN DXB DOH PEK',MNL:'CAN PVG PEK DXB',DXB:'GYD TAS ALA BAH IST'
};
export const cityCode=c=>({PEK:'BJS',PKX:'BJS',PVG:'SHA',TFU:'CTU',KIX:'OSA',NRT:'TYO',HND:'TYO',ICN:'SEL',DMK:'BKK',SVO:'MOW',VKO:'MOW',ZIA:'MOW',GMP:'SEL',SAW:'IST',DWC:'DXB',ITM:'OSA',DME:'MOW'})[c]||c;
export function pilot(form){
 const dest=cityCode(form.dest?.code);
 if(cityCode(form.origin?.code)!=='MOW'||!corridors[dest]||form.noSplit)return [];
 const via=form.via?.code,back=form.round&&!form.sameHub?form.returnVia?.code:null;
 const fixed=[...new Set([via,back])].filter(h=>cities[h]&&cityCode(h)!==dest);
 if(fixed.length&&((via&&back)||form.sameHub&&via||!form.round&&via))return fixed;
 const hubs=corridors[dest].split(' ');
 return [...new Set([...fixed,...hubs])].filter(h=>cities[h]&&cityCode(h)!==dest);
}
const minutes=(a,b)=>(Date.parse(b)-Date.parse(a))/60000;
const nights=(a,b)=>Math.round(minutes(a.slice(0,10),b.slice(0,10))/1440);
const timed=x=>typeof x==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d.*(?:Z|[+-]\d\d:?\d\d)$/.test(x);
const validLeg=s=>s&&!s.approx&&!s.approxDate&&s.transfers===0&&s.transferCountKnown!==false&&!s.timingUnverified&&
 timed(s.departISO)&&timed(s.arriveISO)&&minutes(s.departISO,s.arriveISO)>0&&minutes(s.departISO,s.arriveISO)<=1440;
const day=d=>!d?null:typeof d==='string'?d.slice(0,10):[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
function directFare(form,r){
 const legs=r.segments,round=!!form.round;
 if(!Number.isFinite(r.total)||r.total<=0||r.priced===false||r.stopover||r._q==='partial'||!(r.durationMin>0)||
    legs?.length!==(round?2:1)||!legs.every(validLeg))return false;
 const matches=(s,a,b,d)=>cityCode(s.fromCode)===cityCode(a.code)&&cityCode(s.toCode)===cityCode(b.code)&&(!d||day(s.departISO)===day(d));
 return matches(legs[0],form.origin,form.dest,form.dep)&&(!round||matches(legs[1],form.dest,form.origin,form.ret)&&
  minutes(legs[0].arriveISO,legs[1].departISO)>=360&&nights(legs[0].arriveISO,legs[1].departISO)>=(form.minimum||0));
}
function cleanFeed(feed){
 const result={hub:feed.hub};
 for(const k of ['first','second','third','fourth','outer','inner']){
  const count=k==='outer'||k==='inner'?2:1;
  const bySchedule=new Map();
  for(const u of Array.isArray(feed[k])?feed[k]:[]){
   if(!Number.isFinite(u?.total)||u.total<=0||!u.url||u.legs?.length!==count||!u.legs.every(validLeg))continue;
   const key=JSON.stringify(u.legs.map(s=>[s.fromCode,s.toCode,s.departISO,s.arriveISO,s.airportFromKnown,s.airportToKnown]));
   if(!bySchedule.has(key)||bySchedule.get(key).total>u.total)bySchedule.set(key,u);
  }
  result[k]=[...bySchedule.values()];
 }
 return result;
}
// Only count usable local time between 08:00 and 21:00, after airport buffers.
function windowAtHub(arrival,wait){
 const start=Number(arrival.slice(11,13))*60+Number(arrival.slice(14,16));
 let daylight=0,night=0;
 for(let day=0;day<=4;day++){
  const base=day*1440;
  daylight+=Math.max(0,Math.min(start+wait-180,base+1260)-Math.max(start+180,base+480));
  night+=Math.max(0,Math.min(start+wait,base+360)-Math.max(start,base));
 }
 return {daylight,night};
}
function join(left,right,hub,stay){
 if(cityCode(left.toCode)!==cityCode(hub)||cityCode(right.fromCode)!==cityCode(hub))return;
 const unknown=!left.airportToKnown||!right.airportFromKnown;
 const change=!unknown&&left.toCode!==right.fromCode;
 const wait=minutes(left.arriveISO,right.departISO);
 const [lo,hi]=({short:[360,720],day:[720,1440],long:[1440,4320]})[stay]||[360,4320];
 if(!Number.isFinite(wait)||wait<Math.max(lo,change||unknown?720:360)||wait>hi)return;
 return {...windowAtHub(left.arriveISO,wait),hubCode:hub,city:cities[hub][0],country:cities[hub][1],kind:'stop',waitMin:Math.floor(wait),
  nights:nights(left.arriveISO,right.departISO),from:left.arriveISO.slice(0,10),to:right.departISO.slice(0,10),unknown,change};
}
function singles(feed,rev,connect){
 const rows=[];
 for(const a of rev?feed.third:feed.first)for(const b of rev?feed.fourth:feed.second){
  const stop=connect(a.legs[0],b.legs[0]);
  if(stop)rows.push({stop,units:[a,b],total:a.total+b.total});
 }
 // Keep useful city visits even when the cheapest connections all have little daylight.
 const price=(a,b)=>a.total-b.total||a.stop.waitMin-b.stop.waitMin;
 rows.sort(price);
 return [...new Set([...rows.slice(0,10),...rows.filter(x=>cityVisit(x.stop)).slice(0,5),
  ...rows.sort((a,b)=>a.stop.waitMin-b.stop.waitMin||price(a,b)).slice(0,4),
  ...rows.sort((a,b)=>b.stop.daylight-a.stop.daylight||price(a,b)).slice(0,3)])];
}
function direct(routes,rev){
 const result=new Map();
 for(const r of routes){
  if(r.agent||r.selfTransfer||!r.priced)continue;
  const s=r.segments?.[rev?1:0];
  if(!validLeg(s)||!Number.isFinite(s.priceLive)||s.priceLive<=0||!s.deepLink)continue;
  const key=[s.departISO,s.fromCode,s.toCode,s.arriveISO].join('/');
  if(!result.has(key)||result.get(key).units[0].total>s.priceLive)result.set(key,{units:[{total:s.priceLive,legs:[s],url:s.deepLink}]});
 }
 return [...result.values()];
}
function shortId(value){
 let h=2166136261;
 for(const c of value)h=Math.imul(h^c.charCodeAt(0),16777619);
 return 'tw'+(h>>>0).toString(36);
}
export function assemble(form,base,feeds,independent=[]){
 if(form.noSplit)return [];
 const result=new Map(),dec=form.via?.code,round=form.round,ret=round&&!form.sameHub&&form.returnVia?.code;
 const df=day(form.dep),dt=day(form.ret);
 const choices=[...base,...independent.map(s=>({priced:true,segments:s.direction==='return'?[null,s]:[s]}))];
 const outs=direct(choices,false),backs=round?direct(choices,true):[];
 const compare=base.filter(x=>directFare(form,x)).map(x=>x.total);
 const ref=compare.length?Math.min(...compare):0;
 function add(units,indices,split,out,back,strategy){
  if(!out&&!back||dec&&out?.hubCode!==dec||ret&&back?.hubCode!==ret||round&&form.sameHub&&out?.hubCode!==back?.hubCode)return;
  const legs=indices.map(([u,l])=>units[u].legs[l]);
  if(df&&day(legs[0].departISO)!==df||round&&dt&&day(legs[split].departISO)!==dt)return;
  if(cityCode(legs[0].fromCode)!==cityCode(form.origin.code)||cityCode(legs[split-1].toCode)!==cityCode(form.dest.code))return;
  if(round&&(cityCode(legs[split].fromCode)!==cityCode(form.dest.code)||cityCode(legs.at(-1).toCode)!==cityCode(form.origin.code)))return;
  const dest=legs[split-1],leave=legs[split],rest=round?nights(dest.arriveISO,leave.departISO):null;
  if(round&&(!(minutes(dest.arriveISO,leave.departISO)>=360)||rest<Number(form.minimum||0)))return;
  if(form.noChange&&[out,back].some(s=>s?.unknown||s?.change))return;
  const total=units.reduce((sum,u)=>sum+u.total,0);
  const durationOut=minutes(legs[0].departISO,dest.arriveISO),durationRet=round?minutes(leave.departISO,legs.at(-1).arriveISO):0;
  const durationMin=durationOut+durationRet;
  const key=[out?.hubCode,back?.hubCode,strategy].join(':');
  const stops=[out,back].filter(Boolean);
  if(stops.some(s=>s.change&&s.waitMin<1080||s.night>=240&&s.daylight<180))return;
  const rank=total+Math.max(1,form.adults||1)*(durationMin*6+stops.reduce((v,s)=>v+(s.change?4500:s.unknown?1200:0),0));
  const bucket=key+":"+stops.map(s=>cityVisit(s)?"visit":"transit").join("-");
  const better=result.get(bucket);
  if(better&&better.rank<=rank&&result.get(bucket+":price")?.total<=total)return;
  const segments=legs.map((s,i)=>({...s,direction:i<split?'outbound':'return',ticket:indices[i][0]+1,
   ...(i===1&&out?{connectMin:out.waitMin}:i===split+1&&back?{connectMin:back.waitMin}:{})}));
  const bookingLinks=units.map((unit,i)=>({url:unit.url,total:unit.total,indices:indices.flatMap(([u],j)=>u===i?[j]:[]),
   from:unit.legs[0].fromCode,to:unit.legs[0].toCode,departISO:unit.legs[0].departISO,returnISO:unit.legs[1]?.departISO}));
  const id=shortId(JSON.stringify([key,legs.map(s=>[s.departISO,s.fromCode,s.toCode,s.flightNumber])]));
  const item={id,rank,segments,bookingLinks,strategy,total,priced:true,priceKind:'cached',roundTrip:round,
   selfTransfer:true,stopover:out||back,outbound:{segments:segments.slice(0,split),stopover:out,durationMin:durationOut},
   ...(round?{return:{segments:segments.slice(split),stopover:back,durationMin:durationRet}}:{}),
   durationMin,durationOut,durationRet,transfers:Number(!!out)+Number(!!back),baseTotal:ref,savings:ref?ref-total:0,
   resortNights:rest,endDate:legs.at(-1).arriveISO.slice(0,10),notes:['Отдельные билеты. Проверьте багаж, аэропорты и условия въезда.']};
  if(!better||rank<better.rank)result.set(bucket,item);
  const low=result.get(bucket+":price");
  if(!low||total<low.total||total===low.total&&rank<low.rank)result.set(bucket+":price",item);
 }
 for(const raw of feeds){
  if(!cities[raw?.hub])continue;
  const feed=cleanFeed(raw),h=feed.hub;
  const cache=new Map();
  function connect(a,b){
   if(!cache.has(a))cache.set(a,new Map());
   const row=cache.get(a);
   if(!row.has(b)){
    const s=join(a,b,h,form.stay);
    const bad=!s||form.noChange&&(s.unknown||s.change)||s.change&&s.waitMin<1080||s.night>=240&&s.daylight<180;
    row.set(b,bad?null:s);
   }
   return row.get(b);
  }
  if(!dec||dec===h)outs.push(...singles(feed,false,connect));
  if(!round)continue;
  if(!ret||ret===h)backs.push(...singles(feed,true,connect));
  if(dec&&dec!==h||ret&&ret!==h)continue;
  // Group by purchase, then materialize the physical order A B B A.
  const nests=(outer,inner,units,idx,strategy)=>{
   const out=connect(outer[0],inner[0]),back=connect(inner[1],outer[1]);
   if(out&&back)add(units,idx,2,out,back,strategy);
  };
  for(const a of feed.outer){
   for(const b of feed.inner)nests(a.legs,b.legs,[a,b],[[0,0],[1,0],[1,1],[0,1]],'nested');
   for(const b of feed.second)for(const c of feed.third)nests(a.legs,[b.legs[0],c.legs[0]],[a,b,c],[[0,0],[1,0],[2,0],[0,1]],'outer');
  }
  for(const b of feed.inner)for(const a of feed.first)for(const d of feed.fourth)
   nests([a.legs[0],d.legs[0]],b.legs,[a,b,d],[[0,0],[1,0],[1,1],[2,0]],'inner');
 }
 for(const a of outs)for(const b of round?backs:[{units:[]}]){
  const units=a.units.concat(b.units);
  add(units,units.map((_,i)=>[i,0]),a.units.length,a.stop,b.stop,'split');
 }
 return [...new Set(result.values())].sort((a,b)=>a.rank-b.rank);
}

// Compare purchase strategies on the same physical flights before ranking.
export function selectOffers(form,base,plans){
 const adults=Math.max(1,Number(form.adults)||1);
 const direct=base.filter(r=>directFare(form,r));
 const best=Math.min(...direct.map(r=>r.total));
 const winners=rows=>{
  const byFlight=new Map();
  for(const r of rows){
   const key=JSON.stringify(r.segments.map(s=>[s.fromCode,s.toCode,s.departISO,s.arriveISO]));
   const prev=byFlight.get(key);
   if(!prev||r.total<prev.total||r.total===prev.total&&r.bookingLinks?.length<prev.bookingLinks?.length)byFlight.set(key,r);
  }
  return [...byFlight.values()];
 };
 const stops=r=>[r.outbound?.stopover,r.return?.stopover].filter(Boolean);
 const viable=winners(plans).filter(r=>r.total>0&&r.segments.every(validLeg));
 const value=viable.filter(r=>{
  if(stops(r).some(s=>s.change||s.waitMin>1440))return false;
  const penalty=adults*stops(r).reduce((n,s)=>n+Math.max(2500,5*s.waitMin)+(s.unknown?1500:0),0);
  return best-r.total>=Math.max(penalty,best*.08)||!Number.isFinite(best);
 });
 const score=r=>r.total+adults*(r.durationMin*6+stops(r).length*1800);
 const tickets=winners([...direct,...value]).sort((a,b)=>score(a)-score(b));
 const explicit=form.via||form.round&&form.returnVia||form.sameHub&&form.round||form.stay&&form.stay!=="any";
 const trips=viable.filter(r=>(explicit||stops(r).some(cityVisit))&&
   (explicit||r.total<=best*1.15)&&stops(r).every(s=>!s.change||s.daylight>=360));
 return {tickets,trips,direct};
}
