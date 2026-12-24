export const vehicles={plane:"Самолёт",train:"Поезд",car:"Машина",bus:"Автобус"};
export function vehicleFor(t){
 const choice=t.checks?.travelMode;
 if(Object.hasOwn(vehicles,choice))return choice;
 if(t.route||t.flightJourneys?.length||t.manualFlights?.length)return "plane";
 for(const event of t.transport||[]){
  const name=event.name||"";
  if(/поезд|электричк|сапсан|ласточка|ржд|train/i.test(name))return "train";
  if(/автобус|bus\b/i.test(name))return "bus";
  if(/машин|авто|прокат|car\b/i.test(name))return "car";
 }
 return "";
}
export function displayAmount(value){
 return String(value??"").replace(/\s/g,"").replace(/^(\d+)/,digits=>digits.replace(/\B(?=(\d{3})+(?!\d))/g," ")).replace(".",",");
}
export function parsePass(text,reference){
 // Only extract itinerary data from the mandatory part of an IATA boarding pass.
 const src=String(text).replace(/[\r\n]/g,"");
 if(!/^M[1-4]/.test(src))return [];
 const ref=Date.parse(reference)||Date.now(),year=new Date(ref).getUTCFullYear(),legs=[];
 let offset=23;
 for(let i=0;i<Number(src[1]);i++){
  const leg=src.slice(offset,offset+37);
  const fromCode=leg.slice(7,10),toCode=leg.slice(10,13),carrier=leg.slice(13,16).trim(),num=leg.slice(16,21).trim(),day=Number(leg.slice(21,24));
  if(leg.length<37||!/^([A-Z]{6})$/.test(fromCode+toCode)||!/^[A-Z0-9]{2,3}$/.test(carrier)||!/^\d{1,4}[A-Z]?$/.test(num)||!Number.isInteger(day)||day<1||day>366||!/^[0-9A-F]{2}$/i.test(leg.slice(35)))return [];
  const stamp=[year-1,year,year+1].map(y=>Date.UTC(y,0,day)).filter(ms=>Math.abs(ms-ref)<184*86400000&&new Date(ms).getUTCMonth()!==(day===366?0:-1)).sort((a,b)=>Math.abs(a-ref)-Math.abs(b-ref))[0];
  if(!stamp)return [];
  legs.push({fromCode,toCode,flightNumber:carrier+num.replace(/^0+(?=\d)/,""),date:new Date(stamp).toISOString().slice(0,10)});
  offset+=37+parseInt(leg.slice(35),16);
 }
 return legs;
}
export async function scanPass(file,ref){
 if(!file||file.size>15000000)throw Error("Выберите изображение до 15 МБ");
 const image=new Image(),url=URL.createObjectURL(file);
 try{
  image.src=url;
  const [lib]=await Promise.all([import("@zxing/library"),image.decode()]);
  const canvas=document.createElement("canvas"),ctx=canvas.getContext("2d",{willReadFrequently:true});
  for(const angle of [0,90]){
   const k=Math.min(1,2200/Math.max(image.width,image.height));
   canvas.width=Math.round(k*(angle?image.height:image.width));
   canvas.height=Math.round(k*(angle?image.width:image.height));
   ctx.fillStyle="white";ctx.fillRect(0,0,canvas.width,canvas.height);
   if(angle){ctx.translate(canvas.width,0);ctx.rotate(Math.PI/2)}
   ctx.scale(k,k);ctx.drawImage(image,0,0);
   const {data,width,height}=ctx.getImageData(0,0,canvas.width,canvas.height);
   const gray=new Uint8ClampedArray(width*height);
   for(let p=0;p<gray.length;p++)gray[p]=(data[4*p]+2*data[4*p+1]+data[4*p+2])>>2;
   try{
    const reader=new lib.MultiFormatReader();
    const code=reader.decode(new lib.BinaryBitmap(new lib.HybridBinarizer(new lib.RGBLuminanceSource(gray,width,height))),new Map([[lib.DecodeHintType.TRY_HARDER,true]]));
    const legs=parsePass(code.getText(),ref);
    if(legs.length)return legs;
   }catch{}
  }
  return [];
 }finally{URL.revokeObjectURL(url)}
}

export function flightCards(events,trip){
 const groups=new Map(),output=[];
 for(const e of events){
  if(e.type!=="flight"){output.push(e);continue}
  const group=e.bundle||e.id;
  let card=groups.get(group);
  if(!card){
   card={...e,legs:[],aliases:[],start:e.date===trip.df};
   groups.set(group,card);output.push(card)
  }
  card.legs.push(e.raw);
  card.aliases.push(e.id,e.id.replace("fl-","fl-arr-"));
 }
 const arrivals=new Set([...groups.values()].flatMap(c=>c.aliases));
 const first=output.find(e=>e.type==="flight"&&e.start);
 for(const c of groups.values())c.start=c===first;
 return output.filter(e=>!(first&&e.type==="trip-start")&&!(e.type==="flight-arrival"&&arrivals.has(e.id)));
}
