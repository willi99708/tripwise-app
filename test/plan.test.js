import test from 'node:test';
import assert from 'node:assert/strict';
import {occupied,ticketSummary,ticketSync,visiblePolls,stopError} from '../src/domain/journey.js';
import {lodgingGap} from '../src/domain/readiness.js';
test('individual purchases control the counters',()=>{
 const t={flightJourneys:[{done:true}],checks:{tickets:false}};
 assert.equal(ticketSummary(t).all,true);
 const mixed=ticketSync({...t,route:{},checks:{tickets:true},manualFlights:[{done:false}]});
 assert.equal(mixed.checks.tickets,false);assert.equal(mixed.checks.routeBought,true);
});
test('never hide votes or merge different authors',()=>{
 const q={createdAt:'2026-12-18T01:02Z',status:'open',createdBy:'1',title:'A'};
 const a={...q,votes:{person:1}},b={...q,createdBy:'2'};
 assert.deepEqual(visiblePolls([q,a,b]),[a,b]);assert.deepEqual(visiblePolls([a,a,q]),[a,a]);
});
test('offline people count but vacancies do not',()=>{
 assert.equal(occupied({travelers:[{name:'Путешественник 2'},{name:'Вера'},{memberId:'1',name:'Путешественник 1'}]}).length,2);
});
test('transit and overnight stop have distinct lodging requirements',()=>{
 const df='2026-12-30',dt='2027-01-09',mid='2026-12-31';
 const stopsV1=[{kind:'transit',city:'Пекин',country:'Китай',from:df,to:mid},{kind:'main',city:'Бангкок',country:'Таиланд',from:mid,to:dt}];
 const t={df,dt,checks:{stopsV1}};
 assert.equal(stopError(stopsV1,df,dt),'');assert.ok(stopError([...stopsV1].reverse(),df,dt));
 assert.equal(lodgingGap(t).from,mid);stopsV1[0].kind='stop';assert.equal(lodgingGap(t).from,df);
});
