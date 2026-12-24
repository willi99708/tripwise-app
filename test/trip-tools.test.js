import test from "node:test";
import assert from "node:assert/strict";
import {parsePass,displayAmount,vehicleFor} from "../src/domain/trip-tools.js";
test("mode defaults to no vehicle and explicit ground mode takes priority",()=>{
 assert.equal(vehicleFor({}),"");
 assert.equal(vehicleFor({transport:[{name:"Автобус до Анапы"}]}),"bus");
 assert.equal(vehicleFor({transport:[{name:"Поезд"}]}),"train");
 assert.equal(vehicleFor({checks:{travelMode:"car"},route:{}}),"car");
 assert.equal(vehicleFor({manualFlights:[{flightNumber:"SU220"}]}),"plane");
});
test("group editable amounts without rounding",()=>{
 assert.equal(displayAmount("1234567.09"),"1 234 567,09");
 assert.equal(displayAmount("8000."),"8 000,");
 assert.equal(displayAmount(""),"");
});
const leg="REDACTDSVOCANSU 0220 364Y001A00001100";
const pair="M2"+"TEST/USER".padEnd(20)+"E"+leg+leg.replace("SVOCAN","CANHKT").replace("364","001");
test("extract only route fields across new year",()=>{
 assert.deepEqual(parsePass(pair,"2026-12-30"),[
 {fromCode:"SVO",toCode:"CAN",flightNumber:"SU220",date:"2026-12-30"},
 {fromCode:"CAN",toCode:"HKT",flightNumber:"SU220",date:"2027-01-01"}]);
 for(const x of [pair.slice(0,55),pair.replace("364","000"),pair.replace("100","1GG"),"not a boarding pass"])assert.deepEqual(parsePass(x,"2026-12-30"),[]);
});
import {flightCards} from "../src/domain/trip-tools.js";
test("combine a through itinerary, preserve separate tickets and original daily events",()=>{
 const date="2026-12-28",trip={df:date};
 const route=[{type:"trip-start",id:"trip-start",date},
 ...["W5099","W5091"].flatMap((flightNumber,i)=>[
  {type:"flight",id:"fl-"+i,bundle:"booking",date,raw:{flightNumber}},
  {type:"flight-arrival",id:"fl-arr-"+i,date:i?"2026-12-29":date}
 ])];
 const cards=flightCards(route,trip);
 assert.equal(cards.length,1);
 assert.equal(cards[0].start,true);
 assert.deepEqual(cards[0].legs.map(l=>l.flightNumber),["W5099","W5091"]);
 assert.equal(route.length,5);
 assert.equal(flightCards(route.map(e=>({...e,bundle:null})),trip).length,2);
 assert.equal(flightCards(route.slice(0,1),trip)[0].type,"trip-start");
});
