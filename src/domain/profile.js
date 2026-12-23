export function defaultAirport(profile, airports) {
 const city = (profile.homeCity || "").trim().toLowerCase();
 const code = (profile.homeAirport || "").trim().toUpperCase();
 return airports.find(a=>a.code===code) || airports.find(a=>a.city.toLowerCase()===city) || null;
}
export function changeDefault(form,previous,next){
 if(form.origin && form.origin.code!==previous?.code)return form;
 return {...form,origin:next};
}
export function passportStatus(expiry, today, trips){
 if(!expiry)return {text:"Добавьте срок действия для проверки поездок"};
 if(expiry<today)return {warning:true,text:"Срок действия истёк "+expiry.split("-").reverse().join(".")};
 const conflict=trips.filter(t=>t.df && t.dt && t.dt>=today && t.dt>expiry && !["cancelled","completed","draft"].includes(t.status)).sort((a,b)=>a.df.localeCompare(b.df))[0];
 if(conflict)return {warning:true,text:"Срок истекает до возвращения · "+(conflict.title||conflict.country||conflict.dt)};
 const days=(Date.parse(expiry)-Date.parse(today))/86400000;
 if(days<=90)return {warning:true,text:days===0?"Срок истекает сегодня":"До окончания срока · "+days+" дн."};
 return {text:"Действует до "+expiry.split("-").reverse().join(".")};
}
export const picked=map=>Object.keys(map||{}).filter(k=>map[k]===true);
export const legacySelections=(cit,vis)=>picked(cit).sort().join("|")==="Казахстан|Россия"||picked(vis).sort().join("|")==="Канада|США|Шенгенская зона";
