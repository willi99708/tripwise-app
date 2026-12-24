import test from 'node:test';
import assert from 'node:assert/strict';
import {cityVisit,fareGap,inviteMessage} from '../src/domain/flight-display.js';
import {exampleFlights} from '../src/domain/example.js';
test('allow a visit on the return without promoting outbound transit',()=>{
 const transit={waitMin:450,daylight:90};
 const visit={waitMin:720,daylight:360};
 assert.deepEqual([transit,visit].map(cityVisit),[false,true]);
 assert.equal(cityVisit({...visit,daylight:180}),true);
 for(const s of [null,{}, {...visit,unknown:true},{...visit,change:true},{daylight:179}])assert.equal(cityVisit(s),false);
});
test('tab savings compare lowest eligible fares, omit missing prices and child fares',()=>{
 const [cheap,nested,fast]=exampleFlights();
 assert.equal(fareGap([fast],[nested,cheap]),36000);
 for(const pair of [[[],[cheap]],[[fast],[]],[[cheap],[fast]],[[fast],[cheap],[4]]])assert.equal(fareGap(...pair),0);
});
test('share text has a single optional link after destination and dates',()=>{
 const view={title:'Пхукет',detail:'Таиланд',dates:'28 дек — 5 янв'};
 const url='https://t.me/test';
 assert.equal(inviteMessage(view,url).split('\n').at(-1),url);
 assert.match(inviteMessage(view),/^✈️ Пхукет, Таиланд\n28 дек — 5 янв/);
 assert.equal(inviteMessage(view).includes('https:'),false);
});
