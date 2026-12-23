import {assemble,pilot} from './planner.js';

// Cache successful public fare sets only, scoped to a single mounted app.
export function fareReader(fetcher,clock=Date.now){
 const cache=new Map();
 return async (query,signal)=>{
  const key=JSON.stringify(query),entry=cache.get(key);
  if(signal.aborted)throw new Error('cancelled');
  if(entry&&clock()-entry.at<180000)return entry.data;
  const data=await fetcher(query,signal);
  if(!signal.aborted&&data.version===1&&!data.partial&&!data.stale&&
   (data.routes?.length||data.singleLegs?.length||data.first?.length||data.third?.length||data.outer?.length||data.inner?.length||Object.keys(data.dates||{}).length)){
   cache.set(key,{at:clock(),data});
   if(cache.size>24)cache.delete(cache.keys().next().value);
  }
  return data;
 };
}

// One base request and at most two hub feeds in flight. Never wait for
// the slowest provider before publishing an already usable itinerary.
export async function exploreFares(form,query,read,signal,publish){
 const plan=backgroundPlanner(signal);
 const all=pilot(form),queue=all.slice(0,5),extra=all.slice(queue.length),feeds=[];
 let base={routes:[]},dates={},rows=[],pending=queue.length+1,partial=false,stale=false,halt=false,error=null,success=false;
 const update=(baseChanged=false)=>{
  if(signal.aborted)return;
  publish({base,baseChanged,rows,dates,pending,partial,stale,checked:feeds.map(f=>f.hub),
   error:!pending&&!base.routes.length&&!rows.length&&(!success||halt)?error:null,
   more:!halt&&extra.length?more:null,next:extra.slice(0,2)});
 };
 async function run(hub){
  const calendar=hub==='calendar';
  if(signal.aborted)return;
  let changed=false;
  try{
   const data=await read(hub?{...query,plannerHub:hub}:query,signal);
   if(signal.aborted||halt)return;
   if(calendar){dates=data.dates||{};return}
   if(hub){
    if(data.version!==1||data.hub!==hub)throw new Error('Unexpected feed');
    feeds.push(data);
   }else{
    base=data;changed=true;
    if(data.version!==1){halt=true;partial=!!all.length}
   }
   success=true;
   stale||=!!data.stale;partial||=!!data.partial;
   if(feeds.length){
    if(changed){update(true);changed=false}
    const result=await plan(form,base.routes,[...feeds],base.singleLegs);
    if(result)rows=result;
   }
  }catch(e){
   if(!calendar){
    partial=true;error=e.status||true;
    if([401,403,422,429].includes(e.status)&&(!hub||e.status!==422))halt=true;
   }
  }finally{
   if(!calendar)pending--;
   if(halt){pending-=queue.length;queue.length=0}
   update(changed);
  }
 }
 async function worker(){
  while(!signal.aborted&&!halt&&queue.length)await run(queue.shift());
 }
 async function more(){
  if(signal.aborted||pending||halt||!extra.length)return;
  queue.push(...extra.splice(0,2));pending=queue.length;update();
  await Promise.all([worker(),worker()]);
 }
 update();
 await Promise.all([run(null),worker(),worker()]);
 if(!signal.aborted&&!halt&&success)await run('calendar');
}

// A newer snapshot subsumes all earlier feeds. Keep at most one queued
// snapshot while the worker is busy, and stop work on navigation.
function backgroundPlanner(signal){
 let worker,current,next;
 function finish(result){
  current.resolve(result);
  current=null;
  if(next){
   const work=next;next=null;
   start(work);
  }else dispose();
 }
 function dispose(){
  worker?.terminate();worker=null;
  signal.removeEventListener('abort',cancel);
 }
 function cancel(){
  next?.resolve(null);current?.resolve(null);next=current=null;dispose();
 }
 function fallback(){
  dispose();
  if(!current)return;
  try{finish(assemble(...current.args))}
  catch(e){current.reject(e);current=null}
 }
 function start(work){
  current=work;
  try{
   if(!worker){
    worker=new Worker(new URL('./planner.worker.js',import.meta.url),{type:'module'});
    worker.onmessage=e=>finish(e.data);
    worker.onerror=fallback;
    signal.addEventListener('abort',cancel,{once:true});
   }
   worker.postMessage(work.args);
  }catch{fallback()}
 }
 return (...args)=>{
  if(typeof Worker==='undefined')return assemble(...args);
  return new Promise((resolve,reject)=>{
   const work={args,resolve,reject};
   if(!current)start(work);
   else{next?.resolve(null);next=work}
  });
 };
}
