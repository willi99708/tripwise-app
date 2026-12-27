import test from "node:test";
import assert from "node:assert/strict";
import {compactNo,ticketView,ticketSum,flightPlan} from "../src/domain/flight-plan.js";
const airport=c=>({city:c,country:({SVO:"RU",IKA:"IR",CAN:"CN",DMK:"TH",HKT:"TH",BKK:"TH",PKX:"CN"})[c]});
function trip(){
 const flightJourneys=["W5 099,W5 091","9C7419","SL766","FD4125","VZ3718","SU204"].map((n,i)=>({
 total:[24797,10906,6296,6296,14833,24308][i],currency:"RUB",legs:n.split(",").map(flightNumber=>({flightNumber,date:["2026-12-28","2026-12-30","2026-12-31","2027-01-04","2027-01-04","2027-01-06"][i]}))
 }));
 return {dc:"HKT",flightJourneys};
}
test("seven legs are six purchases, four visits and two separate China entries",()=>{
 const t=trip(),p=flightPlan(t,[],airport);
 assert.equal(p.rows.length,6);
 assert.equal(ticketSum(t.flightJourneys,x=>x).totals.get("RUB"),87436);
 assert.deepEqual(p.visits.map(v=>v.code),["CAN","BKK","HKT","PKX"]);
 assert.deepEqual(p.points.map(v=>[v.country,v.kind,v.from]),[["IR","transit","2026-12-28"],["CN","stop","2026-12-29"],["TH","stop","2026-12-30"],["CN","stop","2027-01-04"]]);
 assert.match(p.gaps.get(t.flightJourneys[2]),/Смена аэропорта/);
 assert.match(p.gaps.get(t.flightJourneys[5]),/Проверьте/);
 assert.equal(t.flightJourneys[0].legs[0].fromCode,undefined);
 t.flightJourneys[5].legs[0].flightNumber="SU205";
 assert.equal(flightPlan(t,[],airport).gaps.size,1);
});
test("manual corrections override hints and transit takes precedence",()=>{
 const t=trip(),leg=t.flightJourneys[1].legs[0];
 leg.visitKind="transit";
 assert.ok(!flightPlan(t,[],airport).visits.some(x=>x.code==="BKK"));
 leg.fromCode="AAA";leg.toCode="BBB";
 assert.equal(ticketView(leg).label,"AAA → BBB");
 assert.equal(compactNo("W5-0099"),"W599");
 assert.equal(ticketView({flightNumber:"SU204",date:"2029-01-02"}).from,undefined);
});
test("currencies and missing prices stay distinct",()=>{
 const s=ticketSum([{total:2,currency:"EUR"},null,{total:3,currency:"RUB"}],x=>x);
 assert.deepEqual([...s.totals],[["EUR",2],["RUB",3]]);
 assert.equal(s.missing,1);
});
test("legacy values do not break home or produce epoch-based local dates",()=>{
 const t=trip();
 t.checks={stopsV1:false};
 const l=t.flightJourneys[1].legs[0];
 l.arriveLocalDate=1798579200000;
 assert.equal(ticketView(l).arrival,"");
 l.arriveISO="2026-12-30T09:00:00+07:00";
 assert.equal(ticketView(l).arrival,"2026-12-30");
 assert.equal(flightPlan(t,[],airport).rows.length,6);
});
test('reverse lookup is a display hint only and never reuses opposite times',()=>{
 const t=trip(),j=t.flightJourneys.at(-1),raw=j.legs[0];
 const row=flightPlan(t,[],airport).rows.at(-1);
 assert.equal(row.label,'PKX → SVO');
 assert.ok(row.reverseHint);
 assert.equal(raw.fromCode,undefined);
 assert.ok(!row.legs[0].departTime);
 Object.assign(raw,{ticketVerified:true,fromCode:'SVO',toCode:'PKX'});
 assert.equal(flightPlan(t,[],airport).rows.at(-1).label,'SVO → PKX');
});
test('schedule never overrides entered time or applies on another departure day',()=>{
 const l={flightNumber:'SL 766',date:'2026-12-31'};
 assert.equal(ticketView(l).legs[0].departTime,'13:45');
 assert.equal(ticketView({...l,date:'2027-01-01'}).legs[0].departTime,'');
 assert.equal(ticketView({...l,departTime:'11:05'}).legs[0].departTime,'11:05');
});
