// Treat a city visit as a possibility, never as a promise of entry.
export function cityVisit(stop){
 return !!stop && !stop.unknown && !stop.change && Number.isFinite(stop.daylight) && stop.daylight>=180;
}
export function fareGap(direct,plans,children=[]){
 if(children.length)return 0;
 const cheapest=rows=>Math.min(...rows.filter(r=>Number.isFinite(r.total)&&r.total>0).map(r=>r.total));
 const difference=cheapest(direct)-cheapest(plans);
 return Number.isFinite(difference)&&difference>0?difference:0;
}
export function inviteMessage(view,url){
 const place=[view.title,view.detail].filter(Boolean).join(', ');
 return ['✈️ '+place,view.dates,'','Поехали вместе? Подтверди участие в TripWiseAI'+(url?' ↓':'.'),url].filter(x=>x!=null).join('\n');
}

// A multi-day connection matters even when airport data rules out a walk estimate.
export function stopKind(stop){
 if(!stop)return null;
 if(cityVisit(stop))return 'visit';
 return Number.isFinite(stop.waitMin)&&stop.waitMin>=1440?'stay':'transit';
}
export function stopNights(stop){
 return stopKind(stop)!=='transit'&&stop?.waitMin>=720&&Number.isInteger(stop.nights)&&stop.nights>0?stop.nights:0;
}
