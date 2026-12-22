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
 HKT:'CAN PVG PEK BKK CTU ALA TAS DXB KUL HKG',BKK:'CAN TAS DXB PEK PVG CTU IST DOH',
 DPS:'CAN SIN PVG DXB BKK KUL',CXR:'CAN CTU PEK BKK',HAN:'CAN PEK CTU PVG',SGN:'CAN PEK PVG BKK',
 TYO:'PEK PVG ICN CAN CTU',OSA:'PEK PVG CAN ICN',SEL:'PEK PVG CAN CTU',
 MLE:'DXB AUH DOH MCT DEL',CMB:'SHJ DXB AUH DOH DEL',KUL:'CAN DXB DOH PEK',MNL:'CAN PVG PEK DXB',DXB:'GYD TAS ALA BAH IST'
};
export const cityCode=c=>({PEK:'BJS',PKX:'BJS',PVG:'SHA',TFU:'CTU',KIX:'OSA',NRT:'TYO',HND:'TYO',ICN:'SEL',DMK:'BKK',SVO:'MOW',VKO:'MOW',ZIA:'MOW',GMP:'SEL',SAW:'IST',DWC:'DXB',ITM:'OSA',DME:'MOW'})[c]||c;
export function pilot(form){
 const dest=cityCode(form.dest?.code);
 if(cityCode(form.origin?.code)!=='MOW'||!corridors[dest]||form.noSplit)return [];
 const via=form.via?.code;
 const hubs=corridors[dest].split(' ');
 return [...new Set([via,...hubs])].filter(h=>cities[h]&&cityCode(h)!==dest);
}
const minutes=(a,b)=>(Date.parse(b)-Date.parse(a))/60000;
const nights=(a,b)=>Math.round(minutes(a.slice(0,10),b.slice(0,10))/1440);
const validLeg=s=>s&&s.transfers===0&&!s.timingUnverified&&minutes(s.departISO,s.arriveISO)>0;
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
 if(!validLeg(left)||!validLeg(right)||cityCode(left.toCode)!==cityCode(hub)||cityCode(right.fromCode)!==cityCode(hub))return;
 const unknown=!left.airportToKnown||!right.airportFromKnown;
 const change=!unknown&&left.toCode!==right.fromCode;
 const wait=minutes(left.arriveISO,right.departISO);
 const [lo,hi]=({short:[360,720],day:[720,1440],long:[1440,4320]})[stay]||[360,4320];
 if(wait<Math.max(lo,change||unknown?720:360)||wait>hi)return;
 return {...windowAtHub(left.arriveISO,wait),hubCode:hub,city:cities[hub][0],country:cities[hub][1],kind:'stop',waitMin:Math.floor(wait),
  nights:nights(left.arriveISO,right.departISO),from:left.arriveISO.slice(0,10),to:right.departISO.slice(0,10),unknown,change};
}
function singles(feed,rev,stay){
 const rows=[];
 for(const a of rev?feed.third:feed.first)for(const b of rev?feed.fourth:feed.second){
  const stop=join(a.legs[0],b.legs[0],feed.hub,stay);
  if(stop)rows.push({stop,units:[a,b],total:a.total+b.total});
 }
 return rows.sort((a,b)=>a.total-b.total).slice(0,16);
}
function direct(routes,rev){
 const result=new Map();
 for(const r of routes){
  if(r.agent||r.selfTransfer||!r.priced)continue;
  const s=r.segments?.[rev?1:0];
  if(validLeg(s)&&s.priceLive>0&&s.deepLink)result.set(s.departISO,{units:[{total:s.priceLive,legs:[s],url:s.deepLink}]});
 }
 return [...result.values()];
}
function shortId(value){
 let h=2166136261;
 for(const c of value)h=Math.imul(h^c.charCodeAt(0),16777619);
 return 'tw'+(h>>>0).toString(36);
}
export function assemble(form,base,feeds,independent=[]){
 const result=new Map(),dec=form.via?.code,round=form.round;
 const choices=[...base,...independent.map(s=>({priced:true,segments:s.direction==='return'?[null,s]:[s]}))];
 const outs=direct(choices,false),backs=round?direct(choices,true):[];
 const compare=base.filter(x=>x.priced&&!x.selfTransfer&&!x.stopover&&x.total>0).map(x=>x.total);
 const ref=compare.length?Math.min(...compare):0;
 function add(units,indices,split,out,back,strategy){
  if(!out&&!back||dec&&out?.hubCode!==dec||form.sameHub&&out&&back&&out.hubCode!==back.hubCode)return;
  const legs=indices.map(([u,l])=>units[u].legs[l]);
  if(legs.some(s=>!validLeg(s)))return;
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
  const bucket=key+":"+stops.map(s=>s.daylight>=180?"visit":"transit").join("-");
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
 for(const feed of feeds){
  const h=feed.hub;
  outs.push(...singles(feed,false,form.stay));
  if(!round)continue;
  backs.push(...singles(feed,true,form.stay));
  // Group by purchase, then materialize the physical order A B B A.
  const nests=(outer,inner,units,idx,strategy)=>{
   const out=join(outer[0],inner[0],h,form.stay),back=join(inner[1],outer[1],h,form.stay);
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
 const direct=base.filter(r=>r.priced!==false&&r.total>0&&r.durationMin>0&&r._q!=="partial"&&
   r.segments?.length===(r.roundTrip?2:1)&&r.segments.every(s=>validLeg(s)&&s.transferCountKnown!==false));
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
 const explicit=form.via||form.stay&&form.stay!=="any";
 const trips=viable.filter(r=>stops(r).some(s=>s.daylight>=180)&&
   (explicit||r.total<=best*1.15)&&stops(r).every(s=>!s.change||s.daylight>=360));
 return {tickets,trips};
}
