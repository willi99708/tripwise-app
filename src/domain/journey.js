import {parseDay} from './route-state.js';

export const vacant=x=>!x.memberId&&/^Путешественник\s+\d+$/i.test(String(x.name||'').trim());
export const occupied=t=>(t.travelers||[]).filter(x=>x&&x.active!==false&&!vacant(x));
export const itinerary=t=>Array.isArray(t.checks?.stopsV1)?t.checks.stopsV1:[];
export function stopError(rows,df,dt) {
  if(!rows.length)return '';
  if(rows.length>24||rows.filter(x=>x.kind==='main').length!==1)return 'Выберите одно основное направление';
  let last=df;
  for(const x of rows){
    if(!x.city?.trim()||!x.country?.trim())return 'Укажите город и страну каждой остановки';
    if(!x.from&&!x.to)continue;
    if(!parseDay(x.from)||!parseDay(x.to)||x.from>x.to)return 'Проверьте даты в городе '+x.city;
    if((last&&x.from<last)||(dt&&x.to>dt))return 'Проверьте порядок и даты остановок · '+x.city;
    last=x.to;
  }
  return '';
}
export function ticketSummary(t){
  const items=[...(t.flightJourneys||[]),...(t.manualFlights||[])];
  const route=!!t.route;
  const routeDone=route&&!!(t.checks?.routeBought??t.checks?.tickets);
  const total=items.length+Number(route);
  const done=Number(routeDone)+items.filter(x=>x.done??(x.status?x.status==='confirmed':t.checks?.tickets)).length;
  return {total,done,routeDone,all:total>0&&done===total};
}
export function ticketSync(t){
  const summary=ticketSummary(t);
  if(!summary.total)return t;
  return {...t,checks:{...t.checks,tickets:summary.all,...(t.route?{routeBought:summary.routeDone}:{})}};
}
export function visiblePolls(list=[]){
  const voted=q=>Object.keys(q.votes||{}).length>0;
  return list.filter((q,i)=>!q.createdBy||q.status!=='open'||voted(q)||!list.some((x,j)=>
    (j<i||voted(x))&&x.createdBy===q.createdBy&&x.status==='open'&&x.title===q.title&&
    x.description===q.description&&x.type===q.type&&Math.abs(Date.parse(x.createdAt)-Date.parse(q.createdAt))<90000&&
    JSON.stringify(x.options)===JSON.stringify(q.options)));
}
export function syncProblem(code){
  return ({400:'Проверьте поля поездки',401:'Откройте поездку заново в Telegram',403:'Нет прав на изменение',409:'План изменился на другом устройстве',413:'Превышен размер поездки',422:'Сервер отклонил данные поездки'})[code]||'Сервер не подтвердил изменения';
}

