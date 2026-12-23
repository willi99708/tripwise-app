import {occupied} from "./journey.js";
export function documentChecked(t,person,id){
 const own=t.travelerStates?.[person?.id]?.docs?.[id];
 if(own!==undefined)return !!own;
 return (!person||occupied(t).length<=1) && !!t.checks?.docs?.[id];
}
export function orderedChecks(items){
 const rank=x=>x.done?8:({late:0,urgent:1,early:7}[x.status?.key]??(x.kind==="doc"?2:x.kind==="ask"?3:4));
 const deadline=x=>x.entry?Date.parse(x.entry)-(x.days||0)*86400000:Infinity;
 return [...items].sort((a,b)=>rank(a)-rank(b)||deadline(a)-deadline(b));
}
export function recommendedCheck(items){
 return orderedChecks(items).find(x=>!x.done&&x.status?.key!=="early");
}
export function checkSummary(items,empty){
 if(!items.length)return empty;
 const left=items.filter(x=>!x.done).length;
 return left?"Осталось "+left:"✓ Готово";
}
