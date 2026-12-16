import test from 'node:test';
import assert from 'node:assert/strict';
import {localDay} from '../src/domain/route-state.js';
import {calculateReadiness,lodgingGap,pendingTasks,tripDocCompletion} from '../src/domain/readiness.js';
import {shiftSearch,orderedRoutes,connectionRisk} from '../src/domain/travel-view.js';

test('move both dates across year boundary and keep children',()=>{
  const form={dep:'2026-12-31',ret:'2027-01-03',round:true,children:[5]};
  const next=shiftSearch(form,1,'2026-12-31');
  assert.equal(localDay(next.dep),'2027-01-01');
  assert.equal(localDay(next.ret),'2027-01-04');
  assert.deepEqual(next.children,[5]);
  assert.equal(shiftSearch(form,-1,'2026-12-31'),null);
  assert.equal(shiftSearch({...form,round:false},1,'2026-12-31').ret,null);
});
test('unverified timing cannot win by duration, price sort is not destructive',()=>{
  const rows=[{durationMin:5,total:1,_q:'partial'},{durationMin:90,total:2}];
  assert.equal(orderedRoutes(rows,'time')[0].total,2);
  assert.equal(orderedRoutes(rows,'price')[0].total,1);
  assert.equal(rows[0].total,1);
});
test('airport changes do not cross the destination stay',()=>{
  const segs=[{direction:'outbound',toCode:'HND'},{direction:'return',fromCode:'NRT'}];
  assert.equal(connectionRisk({segments:segs}),'');
  assert.match(connectionRisk({segments:[segs[0],{...segs[1],direction:'outbound'}]}),/Смена/);
});
const trip={df:'2027-02-01',dt:'2027-02-05',oc:'MOW',dc:'BKK',blocksOn:{tickets:false,transport:false}};
test('first gap ignores unconfirmed bookings and handles overlapping stays',()=>{
  const stay=(a,b,done=true)=>({startDate:'2027-02-0'+a,endDate:'2027-02-0'+b,done});
  const t={...trip,stays:[stay(4,5),stay(1,3),stay(2,4,false)]};
  assert.deepEqual(lodgingGap(t),{from:'2027-02-03',to:'2027-02-04'});
  assert.ok(calculateReadiness(t).pct<100);
  t.stays[2].done=true;
  assert.equal(lodgingGap(t),null);assert.equal(calculateReadiness(t).pct,100);
});
test('hidden blocks, budget lines and optional activities cannot block readiness',()=>{
  const t={...trip,lodgingOff:true,transport:[{}],custom:[{budgetOnly:true},{required:false}],activities:[{}]};
  assert.equal(calculateReadiness(t).pct,100);
  assert.equal(Object.values(pendingTasks(t)).some(Boolean),false);
});
test('document completion is per active traveler',()=>{
  const t={travelers:[{id:'a'},{id:'b'},{id:'c',active:false}],travelerStates:{a:{docs:{visa:true}}}};
  assert.deepEqual(tripDocCompletion(t,{id:'visa'}),{all:false,done:1,total:2});
});
