import test from "node:test";
import assert from "node:assert/strict";
import {hotelOffers} from "../src/domain/hotel-offers.js";
const find=(params={})=>hotelOffers({today:"2026-12-23",from:"2026-12-30",to:"2027-01-08",country:"Таиланд",...params});
test("New Year code checks stay, booking deadline, minimum nights and cap",()=>{
  assert.equal(find({amount:81035})[0].saving,2000);
  assert.equal(find({amount:10000})[0].saving,1500);
  for(const p of [{from:"2026-12-28"},{to:"2027-01-11"},{to:"2026-12-31"},{today:"2027-01-10"},{from:""},{to:"2026-12-29"}])
    assert.ok(!find(p).some(o=>o.code));
});
test("local offers match country, optional city and number of nights",()=>{
  const cities=p=>find(p).filter(o=>o.city).map(o=>o.city);
  assert.deepEqual(cities({}),["Паттайя"]);
  assert.deepEqual(cities({city:"Пхукет"}),[]);
  assert.deepEqual(cities({country:"Китай"}),["Санья"]);
  assert.deepEqual(cities({country:"Китай",to:"2027-01-02"}),[]);
  assert.deepEqual(cities({country:"Россия"}),["Красная Поляна"]);
});
