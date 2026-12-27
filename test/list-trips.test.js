import test from 'node:test';
import assert from 'node:assert/strict';
import handler from '../api/list-trips.js';

async function run(body){
 const res={setHeader(key,value){assert.equal(key,'Cache-Control');assert.match(value,/no-store/)},status(code){this.code=code;return this},json(value){return [this.code,value]}};
 return handler({method:'POST',body},res);
}
test('trip fallback forwards only signed input to the fixed list endpoint',async t=>{
 t.mock.method(globalThis,'fetch',async (url,options)=>{
   assert.equal(url,'https://functions.yandexcloud.net/d4e3hpvr0lrijksc8i1r?action=list-trips');
   assert.deepEqual(JSON.parse(options.body),{initData:'test'});
   return Response.json({ok:true,trips:[{id:1}],debug:'omit'});
 });
 assert.deepEqual(await run({initData:'test',action:'other'}),[200,{ok:true,trips:[{id:1}]}]);
});
test('trip fallback fails closed for invalid and absent sessions',async t=>{
 t.mock.method(globalThis,'fetch',async()=>Response.json({ok:false,error:'invalid initData'}));
 assert.equal((await run({}))[0],400);
 assert.equal((await run({initData:'test'}))[0],401);
});
test('malformed upstream never becomes an empty list',async t=>{
 t.mock.method(globalThis,'fetch',async()=>Response.json({ok:true}));
 assert.equal((await run({initData:'test'}))[0],502);
});
