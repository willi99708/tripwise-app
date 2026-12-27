import React from "react";
import {land,coords} from "./geo.js";

const pins={MOW:0,BJS:1,BKK:2,HKT:3};
const names={MOW:"Москва",BJS:"Пекин",BKK:"Бангкок",CAN:"Гуанчжоу",HKT:"Пхукет"};
const W=360,H=222;
function layout(route){
 const unique=[...new Map(route.map(p=>[p.code,p])).values()];
 if(unique.length<2||unique.some(p=>!coords[p.code]))return null;
 const origin=coords[route[0].code][0];
 function project(p){
   const [lon,lat]=coords[p.code];
   return [360+2*(origin+((lon-origin+540)%360-180)),183-2.15*lat];
 }
 const xy=unique.map(project),xs=xy.map(v=>v[0]),ys=xy.map(v=>v[1]);
 const x=Math.min(...xs),y=Math.min(...ys),w=Math.max(...xs)-x,h=Math.max(...ys)-y;
 const z=Math.min(5,238/w,136/h);
 const dx=(W-w*z)/2-x*z,dy=(H-h*z)/2-y*z+8;
 const dots=unique.map((p,i)=>({...p,x:dx+xy[i][0]*z,y:dy+xy[i][1]*z}));
 const boxes=[];
 for(const p of dots){
   const candidates=[...(p.code==="CAN"?[[43,9]]:p.code==="BKK"?[[-44,0]]:p.code==="HKT"?[[44,0]]:[]),[0,-23],[32,-23],[-32,-23],[-44,0],[44,0],[-38,23],[38,23],[0,26],[-64,-10],[64,-10],[-78,15],[78,15]];
   for(const [a,b] of candidates){
     const u=Math.max(34,Math.min(W-34,p.x+a)),v=Math.max(24,Math.min(H-18,p.y+b));
     if(boxes.some(q=>Math.abs(q.u-u)<66&&Math.abs(q.v-v)<42)||dots.some(q=>Math.abs(q.x-u)<32&&Math.abs(q.y-v)<20))continue;
     boxes.push({...p,u,v});break;
   }
 }
 return {dots,boxes,dx,dy,z,chain:route.map(p=>dots.find(q=>q.code===p.code))};
}
export default function RouteBanner({plan,view,metro,shortDay,FlightArt}){
 const places=plan.visits,first=plan.rows[0],last=plan.rows.at(-1),start=metro(first?.from);
 const route=[...(start?[{code:start}]:[]),...places.map(p=>({...p,code:metro(p.code)}))];
 if(start&&metro(last?.to)===start&&route.at(-1).code!==start)route.push({code:start});
 const map=layout(route);
 return <header className="felt-hero">
   <h1>{view.title}</h1><p>{view.dates}</p>
   {map&&<div className="geo-plane" role="img" aria-label={route.map(p=>names[p.code]||p.city||p.code).join(" → ")}>
    <svg viewBox="0 0 360 222" aria-hidden="true">
     <defs>
      <linearGradient id="tw-land" x2=".35" y2="1"><stop stopColor="#285979"/><stop offset="1" stopColor="#106160"/></linearGradient>
      <pattern id="tw-fibre" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 1l2 2m0-2 2-1" stroke="#90dbc9" strokeOpacity=".14" strokeWidth=".8"/></pattern>
      <path id="tw-earth" d={land} fillRule="evenodd"/>
      <linearGradient id="tw-feather"><stop stopColor="black"/><stop offset=".13" stopColor="white"/><stop offset=".87" stopColor="white"/><stop offset="1" stopColor="black"/></linearGradient>
      <linearGradient id="tw-height" href="#tw-feather" x1="0" x2="0" y1="0" y2="1"/>
      <mask maskUnits="userSpaceOnUse" x="0" y="0" width="360" height="222" id="tw-edges"><rect width="360" height="222" fill="url(#tw-feather)"/></mask>
      <mask maskUnits="userSpaceOnUse" x="0" y="0" width="360" height="222" id="tw-poles"><rect width="360" height="222" fill="url(#tw-height)"/></mask>
     </defs>
     <g mask="url(#tw-edges)"><g mask="url(#tw-poles)">
     <g className="geo-coast" transform={`translate(${map.dx} ${map.dy}) scale(${map.z})`}>
      {[-720,0,720].map(x=><g key={x} transform={`translate(${x})`}>
       <use href="#tw-earth" fill="url(#tw-land)" stroke="#5697aa" strokeWidth={1/map.z}/>
       <use href="#tw-earth" fill="url(#tw-fibre)" stroke="#a4e7de" strokeDasharray={3/map.z} strokeWidth={.65/map.z}/>
      </g>)}
     </g>
     </g></g>
     {map.chain.slice(1).map((b,i)=>{
       const a=map.chain[i],k=-.10;
       return <path key={i} d={`M${a.x} ${a.y} Q${(a.x+b.x)/2+(b.y-a.y)*k} ${(a.y+b.y)/2-(b.x-a.x)*k} ${b.x} ${b.y}`} fill="none" stroke="#ffdb83" strokeWidth="2" strokeDasharray="4 5" strokeLinecap="round"/>;
     })}
     {map.boxes.map(p=><line key={p.code} x1={p.x} y1={p.y} x2={p.u} y2={p.v} stroke="#bceee8" strokeWidth=".9"/>)}
     {map.dots.map(p=><circle key={p.code} cx={p.x} cy={p.y} r="4" fill="#07243b" stroke="#a6ffdc" strokeWidth="2.4"/>)}
    </svg>
    {map.boxes.map(p=><div key={p.code} className="geo-pin" style={{left:p.u/W*100+"%",top:p.v/H*100+"%"}}>
      {pins[p.code]!=null?<i style={{backgroundPosition:(pins[p.code]%2)*100+"% "+(pins[p.code]>1?100:0)+"%"}}/>:<FlightArt code={p.code}/>}
      <b>{names[p.code]||(p.city?.length<=10?p.city:p.code)}</b>
    </div>)}
   </div>}
   <div className="felt-track" aria-label="Остановки">{places.map((p,i)=><div key={p.id+i}><b>{p.city}</b><small>{shortDay(p.from)}{p.hint?"*":""}</small></div>)}</div>
   {places.some(p=>p.hint)&&<small>* Сверьте маршрут и даты с билетами</small>}
 </header>
}
