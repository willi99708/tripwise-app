import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {routeChanges,tripMatchesRoute} from '../src/domain/route-state.js';
import {matchHotelPromos} from '../src/domain/promos.js';
import {coverSrc} from '../src/domain/travel-view.js';
import deliver from '../api/document-delivery.js';

test('unique route identity independent of supplier slot id',()=>{
  const route={id:'gen-ow-1',segments:[{flightNumber:'A1'}]};
  const t={oc:'MOW',dc:'BKK',df:'2027-01-01',dt:'',route,checks:{tickets:true}};
  const search={oc:t.oc,dc:t.dc,df:t.df,dt:'',a:1,ch:[]};
  assert.equal(tripMatchesRoute(t,{...route,id:'other'},search),true);
  assert.equal(tripMatchesRoute(t,{...route,segments:[{flightNumber:'A2'}]},search),false);
  assert.equal(routeChanges(t,{...search,dc:'HKG',df:'2027-02-01'}).length,3);
});
test('all cover keys resolve to existing assets; airport takes priority over title',()=>{
  const keys={DPS:'bali',NRT:'tokyo',HKT:'phuket',MLE:'maldives',BKK:'bangkok',LED:'petersburg',PAR:'paris',DXB:'dubai',IST:'istanbul'};
  for (const [dc,name] of Object.entries(keys)){
    const src=coverSrc({dc,title:'через Бангкок'});
    assert.equal(src,'/graphics/trip-'+name+'.webp');
    assert.ok(existsSync(new URL('../public'+src,import.meta.url)));
  }
  assert.ok(coverSrc({dc:'XXX'}).endsWith('journey.webp'));
});
test('hotel offers need a referral, verified code, correct city and stay window',()=>{
  const promo={verified:true,code:'SAMPLE',city:'Пхукет',stayTo:'2027-01-31',refUrl:'https://example.org/?ref=sample'};
  const filters={today:'2027-01-01',city:'пхукет',from:'2027-01-05',to:'2027-01-10'};
  const match=(p,q)=>matchHotelPromos([{id:'s',promos:[{...promo,...p}]}],{...filters,...q}).length;
  assert.equal(match(),1);assert.equal(match({verified:false}),0);
  assert.equal(match({refUrl:'https://example.org'}),0);
  assert.equal(match({city:'Бангкок'}),0);assert.equal(match({},{to:'2027-02-01'}),0);
  assert.equal(match({},{from:'2026-12-20'}),0);
});
test('partial receipts keep missing fields, never resend claimed files or report full success',async t=>{
  const prev=process.env.PROXY_SHARED_SECRET;
  process.env.PROXY_SHARED_SECRET='test-only';
  t.after(()=>{if(prev===undefined) delete process.env.PROXY_SHARED_SECRET;else process.env.PROXY_SHARED_SECRET=prev;});
  const calls=[];
  t.mock.method(globalThis,'fetch',async (url,options)=>{
    const {format}=JSON.parse(options.body);calls.push(url);
    return {ok:true,json:async()=>format==='pdf'?{status:'uncertain',missing:['date']}:{status:'sent',missing:['date','name']}};
  });
  const res={setHeader(){},status(){return this},json(x){return x}};
  const result=await deliver({method:'POST',body:{initData:'fixture',formats:['pdf','docx']}},res);
  assert.equal(result.ok,false);assert.deepEqual(result.missing,['date','name']);
  assert.ok(calls.length===2&&calls.every(url=>url.endsWith('relay-claim')));
});
