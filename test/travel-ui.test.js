import test from 'node:test';
import assert from 'node:assert/strict';
import {coverKey,coverSrc} from '../src/domain/travel-view.js';
import {roadChecks} from '../src/domain/readiness.js';
import {existsSync} from 'node:fs';

test('Black Sea resort artwork works with city names, region and airport codes',()=>{
 for(const dc of ['AAQ','AER','GDZ','KRR','Анапа','Сочи','Краснодарский край','Геленджик','Новороссийск','Адлер']){
  assert.equal(coverKey({dc}),'kuban');
  assert.ok(existsSync('public'+coverSrc({dc})));
 }
 assert.equal(coverKey({dc:'HKT'}),'phuket');
});
test('road uses confirmed tickets and transport, respects enabled sections',()=>{
 const t={route:{},checks:{tickets:false,routeBought:true},manualFlights:[{name:'SU123',done:false}],transport:[{name:'Поезд',done:true}]};
 assert.deepEqual(roadChecks(t).map(x=>[x.section,x.done]),[['tickets',true],['tickets',false],['transport',true]]);
 assert.equal(roadChecks({blocksOn:{tickets:false}})[0].section,'transport');
 assert.deepEqual(roadChecks({blocksOn:{tickets:false,transport:false}}),[]);
 assert.equal(roadChecks({})[0].done,false);
 assert.equal(roadChecks({transport:t.transport}).length,1);
});
