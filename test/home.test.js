import test from "node:test";
import assert from "node:assert/strict";
import {viaOutbound,calendarGap,homePlace} from "../src/domain/home.js";

test("require the outbound hub, not a destination or a return stop",()=>{
  const legs=[{toCode:"SIN"},{fromCode:"SIN",toCode:"DPS"}];
  assert.equal(viaOutbound({segments:legs},"SIN"),true);
  assert.equal(viaOutbound({segments:legs},"DPS"),false);
  assert.equal(viaOutbound({roundTrip:true,segments:legs.map(s=>({...s,direction:"return"})),stopover:{hubCode:"SIN"}},"SIN"),false);
  assert.equal(viaOutbound({roundTrip:true,outbound:{stopover:{hubCode:"SIN"}}},"SIN"),true);
  assert.equal(viaOutbound({segments:[]},"SIN"),false);
  assert.equal(viaOutbound({},null),true);
});

import {extraCountry,previousFare,nextEvent} from "../src/domain/home.js";
const airports=[{code:"SIN",country:"Сингапур"},{code:"BKK",country:"Таиланд"}];
const form={origin:{country:"Россия"},dest:{country:"Таиланд"},goal:"country"};
const route={priced:true,total:31000,stopover:{hubCode:"SIN"}};

test("extra country needs a known outbound stop outside both endpoint countries",()=>{
  assert.equal(extraCountry(route,form,airports),true);
  assert.equal(extraCountry({...route,outbound:{}},form,airports),false);
  assert.equal(extraCountry({stopover:{hubCode:"BKK"}},form,airports),false);
  assert.equal(extraCountry({stopover:{hubCode:"XXX"}},form,airports),false);
  assert.equal(extraCountry(route,{...form,origin:airports[0]},airports),false);
});

test("exclude estimates, mismatched and partial fares on Home",()=>{
  const results=[route,{...route,total:20000,priced:false},{...route,total:5,partialLive:true},
    {...route,total:1000,stopover:null},{...route,total:0}];
  assert.equal(previousFare(results,form,airports),31000);
  assert.equal(previousFare(results,{...form,children:[3]},airports),null);
  assert.equal(previousFare(results,{...form,via:{code:"DXB"}},airports),null);
  assert.equal(previousFare([],form,airports),null);
});

test("active trip skips past events and synthetic day boundaries",()=>{
  const today="2026-12-17", future={date:"2026-12-18",time:"08:00",title:"Flight"};
  const timeline=[{date:today,time:"08:00"},{date:today,type:"trip-end"},future];
  assert.equal(nextEvent({today,nowHM:"10:00",timeline}),future);
  assert.equal(nextEvent({today,nowHM:"07:00",timeline}),timeline[0]);
});

test("home dates handle year boundaries, missing dates and DST",()=>{
  assert.equal(calendarGap("2026-12-30","2027-01-09"),10);
  assert.equal(calendarGap("2026-03-28","2026-03-30"),2);
  assert.equal(calendarGap("2026-12-30","2026-12-30"),0);
  assert.equal(calendarGap("2026-12-30","2026-12-29"),null);
  assert.equal(calendarGap("2026-12-30",""),null);
});
test("home removes auto month only, keeps custom titles and avoids duplicate countries",()=>{
  const bkk=[{code:"BKK",city:"Бангкок",country:"Таиланд"}];
  const trip={dc:"BKK",title:"Бангкок · дек"};
  assert.deepEqual(homePlace(trip,bkk,["дек"]),{title:"Бангкок",detail:"Таиланд"});
  assert.deepEqual(homePlace({...trip,title:"Праздники"},bkk,["дек"]),{title:"Праздники",detail:"Бангкок, Таиланд"});
  assert.equal(homePlace({dcName:"Мальдивы",country:"Мальдивы"},bkk,[]).detail,"");
});
