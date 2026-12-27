import React from "react";

export default function RouteBanner({plan,view,metro,shortDay,FlightArt}){
 const places=plan.visits;
 return <header className="felt-hero">
   <h1>{view.title}</h1><p>{view.dates}</p>
   <div className="felt-track" aria-label="Схема остановок">
    {places.map((p,i)=><div key={p.id+i}>
     {i>0&&<svg aria-hidden="true" viewBox="0 0 90 40"><path d="M0 36 Q45 -18 90 36" stroke="#ffe29d" strokeWidth="2.4" strokeDasharray="4 6" strokeLinecap="round" fill="none"/></svg>}
     <FlightArt code={metro(p.code)}/><b>{p.city}</b><small>{shortDay(p.from)}{p.hint?"*":""}</small>
    </div>)}
   </div>
   {places.some(p=>p.hint)&&<small>* Сверьте маршрут и даты с билетами</small>}
 </header>
}
