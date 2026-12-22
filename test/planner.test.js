import test from 'node:test';
import assert from 'node:assert/strict';
import {assemble,pilot,selectOffers} from '../src/domain/planner.js';
import {tripMatchesRoute} from '../src/domain/route-state.js';
const form={origin:{code:'MOW'},dest:{code:'HKT'},round:true};
const leg=(fromCode,toCode,departISO,arriveISO)=>({fromCode,toCode,departISO,arriveISO,transfers:0,airportFromKnown:true,airportToKnown:true,departHM:departISO.slice(11,16),arriveHM:arriveISO.slice(11,16),arriveLocalDate:arriveISO.slice(0,10),durationMin:(Date.parse(arriveISO)-Date.parse(departISO))/60000});
const fare=(total,...legs)=>({legs,total,url:'https://www.aviasales.ru/search/test'});
function feed(hub){
 const a=leg('SVO',hub,'2026-12-28T12:05+03:00','2026-12-29T02:55+08:00');
 const b=leg(hub,'HKT','2026-12-30T10:00+08:00','2026-12-30T13:25+07:00');
 const c=leg('HKT',hub,'2027-01-05T09:00+07:00','2027-01-05T14:00+08:00');
 const d=leg(hub,'SVO','2027-01-06T09:00+08:00','2027-01-06T14:00+03:00');
 return {hub,first:[fare(12000,a)],second:[fare(5000,b)],third:[fare(6000,c)],fourth:[fare(14000,d)],outer:[fare(24000,a,d)],inner:[fare(10000,b,c)]};
}
const base=[{priced:true,total:65000,agent:true,roundTrip:true}];
test('four strategies for one itinerary, RT charged just once',()=>{
 const rows=assemble(form,base,[feed('PEK')]);
 assert.deepEqual(rows.map(r=>[r.strategy,r.total,r.bookingLinks.length]),[['nested',34000,2],['outer',35000,3],['inner',36000,3],['split',37000,4]]);
 const r=rows[0];assert.equal(r.resortNights,6);assert.equal(r.endDate,'2027-01-06');
 assert.equal(r.savings,31000);assert.equal(r.outbound.stopover.waitMin,1865);
 assert.deepEqual(r.segments.map(s=>s.ticket),[1,2,2,1]);
 assert.deepEqual(r.bookingLinks.map(l=>l.indices),[[0,3],[1,2]]);
 assert.equal(tripMatchesRoute({route:{...r,searchReturn:'2027-01-05'},dt:r.endDate},r,{dt:'2027-01-05',a:1,ch:[],df:''}),true);
});
test('different outbound and inbound cities, filters and one way',()=>{
 const f=feed('CAN'),g=feed('PVG');f.fourth=[];g.first=[];
 const mixed=opts=>assemble({...form,...opts},base,[f,g]).filter(r=>r.strategy==='split');
 assert.equal(mixed({}).length,1);assert.equal(mixed({sameHub:true}).length,0);assert.equal(mixed({via:{code:'PVG'}}).length,0);
 assert.equal(mixed({minimum:7}).length,0);assert.equal(mixed({round:false})[0].total,17000);
 assert.equal(mixed({stay:'short'}).length,0);
});
test('no invented city for a packaged flight, no short, reversed, or unconfirmed direct segments',()=>{
 const f=feed('PEK');assert.equal(assemble(form,base,[]).length,0);
 f.first[0].legs[0].airportToKnown=false;
 assert.equal(assemble({...form,noChange:true},base,[f]).length,0);
 f.first[0].legs[0].arriveISO='2026-12-30T09:00+08:00';
 assert.equal(assemble(form,base,[f]).length,0);
 f.first[0].legs[0].arriveISO='2026-12-30T15:00+08:00';
 assert.equal(assemble(form,base,[f]).length,0);
 assert.equal(pilot({...form,via:{code:'SZX'}})[0],'SZX');
 assert.deepEqual(pilot({...form,noSplit:true}),[]);
});
test('single stop either way from independent direct fares',()=>{
 const a=feed('CAN');
 const segments=[leg('SVO','HKT','2026-12-28T10:00+03:00','2026-12-28T23:00+07:00'),leg('HKT','SVO','2027-01-05T10:00+07:00','2027-01-05T15:00+03:00')].map(s=>({...s,priceLive:22000,deepLink:'link'}));
 const rows=assemble(form,[{segments,priced:true,total:44000}],[a]);
 assert.equal(rows.filter(r=>r.transfers===1).length,2);
});
test('seat price beats opaque and duplicate combinations only when useful',()=>{
 const f=feed('PEK');
 const plans=assemble(form,base,[f]);
 const direct={...base[0],durationMin:1200,segments:[leg('SVO','HKT','2026-12-28T10:00+03:00','2026-12-28T23:00+07:00'),leg('HKT','SVO','2027-01-05T10:00+07:00','2027-01-05T15:00+03:00')]};
 const bad={...direct,total:100,_q:'partial'};
 const selected=selectOffers(form,[bad,direct],plans);
 assert.deepEqual(selected.tickets,[direct]);
 assert.deepEqual(selected.trips.map(x=>x.strategy),['nested']);
 const short={...plans[0],outbound:{...plans[0].outbound,stopover:{waitMin:600,daylight:240}}};
 assert.equal(selectOffers(form,[direct],[short]).tickets[0],short);
 assert.deepEqual(selectOffers(form,[direct],[{...short,total:64000}]).tickets,[direct]);
});
test('night wait with no daytime and a short airport change are rejected',()=>{
 const f=feed('CAN');
 f.first[0].legs[0].arriveISO='2026-12-29T23:10+08:00';
 f.second[0].legs[0].departISO='2026-12-30T06:00+08:00';
 assert.equal(assemble(form,base,[f]).length,0);
 const b=feed('PEK');b.first[0].legs[0].toCode='PKX';b.second[0].legs[0].departISO='2026-12-29T18:00+08:00';
 assert.equal(assemble(form,base,[b]).length,0);
});
