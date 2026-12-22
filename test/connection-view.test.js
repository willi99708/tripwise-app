import {test} from 'node:test';import assert from 'node:assert/strict';import {connectionAfter} from '../src/lib/connection-view.js';
test('outbound and return waits are attached to their actual connection, not the destination stay',()=>{const route={roundTrip:true,outbound:{stopover:{hubCode:'DEL'}},return:{stopover:{hubCode:'TAS'}},segments:[['MOW','DXB','outbound'],['DXB','DEL','outbound',345],['DEL','BKK','outbound',605],['BKK','TAS','return'],['TAS','MOW','return',695]].map(([fromCode,toCode,direction,connectMin])=>({fromCode,toCode,direction,connectMin}))};assert.deepEqual(connectionAfter(route,0),{stop:null,wait:345});assert.equal(connectionAfter(route,1).stop.hubCode,'DEL');assert.equal(connectionAfter(route,2),null);assert.equal(connectionAfter(route,3).wait,695);assert.equal(connectionAfter(route,4),null);});

import {opaqueLeg,incompleteFare,withinFlightLimit,ticketRows,shiftSearch} from '../src/domain/travel-view.js';
test('HKT–ZIA flight minutes exclude both layovers and cannot qualify for a time limit',()=>{
  const back={fromCode:'HKT',toCode:'ZIA',transfers:2,durationMin:795};
  const r={roundTrip:true,segments:[{transfers:0},back],durationOut:575,durationRet:795,durationMin:1370};
  assert.equal(opaqueLeg(back),true);
  assert.equal(incompleteFare(r),true);
  assert.equal(withinFlightLimit(r,18),false);
  const detailed={...r,segments:Array.from({length:4},()=>({transfers:0})),durationRet:795+605+485,durationMin:2460};
  assert.equal(incompleteFare(detailed),false);
  assert.equal(withinFlightLimit(detailed,24),false);
  assert.equal(withinFlightLimit(detailed,36),true);
  assert.deepEqual(ticketRows([r],[detailed,detailed]),[r,detailed]);
});
test('calendar shifts both dates by three days',()=>{
  const moved=shiftSearch({round:true,dep:'2027-02-08',ret:'2027-02-14'},3,'2026-12-22');
  assert.equal(moved.dep.getDate(),11);
  assert.equal(moved.ret.getDate(),17);
});
