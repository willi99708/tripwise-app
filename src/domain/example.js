// Fixed illustrative data. No booking URLs or live-search state.
import {assemble,selectOffers} from './planner.js';
export function exampleFlights(){
 const form={round:true,origin:{code:'MOW'},dest:{code:'HKT'},dep:'2027-02-08',ret:'2027-02-17',adults:1};
 function leg(fromCode,toCode,start,end){
  const departISO='2027-02-'+start,arriveISO='2027-02-'+end;
  return {fromCode,toCode,departISO,arriveISO,departHM:start.slice(3,8),arriveHM:end.slice(3,8),
   transfers:0,transferCountKnown:true,airportFromKnown:true,airportToKnown:true,durationMin:(Date.parse(arriveISO)-Date.parse(departISO))/60000};
 }
 const unit=(total,...legs)=>({total,legs,url:'#example'});
 const a=leg('SVO','PEK','08T20:00+03:00','09T08:30+08:00');
 const b=leg('PEK','HKT','09T20:00+08:00','10T01:00+07:00');
 const c=leg('HKT','PEK','17T01:00+07:00','17T08:00+08:00');
 const d=leg('PEK','SVO','17T20:00+08:00','17T23:30+03:00');
 const feeds=[
  {hub:'CAN',first:[unit(9000,leg('SVO','CAN','08T19:00+03:00','09T09:00+08:00'))],
   second:[unit(4000,leg('CAN','HKT','09T19:00+08:00','09T21:40+07:00'))]},
  {hub:'PEK',first:[unit(17000,a)],second:[unit(6000,b)],third:[unit(5000,c)],fourth:[unit(11000,d)],
   outer:[unit(24000,a,d)],inner:[unit(10000,b,c)]}
 ];
 const segments=[leg('SVO','HKT','08T13:00+03:00','09T02:35+07:00'),leg('HKT','SVO','17T11:00+07:00','17T17:00+03:00')];
 const base=[{id:'sample',agent:true,roundTrip:true,priced:true,total:65000,segments,durationMin:segments.reduce((n,s)=>n+s.durationMin,0)}];
 return selectOffers(form,base,assemble(form,base,feeds)).tickets;
}
