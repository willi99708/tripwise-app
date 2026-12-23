import test from "node:test";
import assert from "node:assert/strict";
import {defaultAirport,changeDefault,passportStatus,legacySelections,picked} from "../src/domain/profile.js";
const a={city:"Москва",code:"MOW"}, b={city:"Пхукет",code:"HKT"};
test("origin defaults respect airport code, legacy city and manual edits",()=>{
 assert.equal(defaultAirport({homeAirport:"hkt",homeCity:a.city},[a,b]),b);
 assert.equal(defaultAirport({homeCity:" МОСКВА "},[a,b]),a);
 assert.equal(changeDefault({origin:null},null,a).origin,a);
 assert.equal(changeDefault({origin:a},a,b).origin,b);
 assert.equal(changeDefault({origin:b},a,null).origin,b);
 assert.equal(changeDefault({origin:a},a,null).origin,null);
});
test("passport checks ignore drafts and compare return across year boundary",()=>{
 const today="2026-12-23",trip={title:"Бангкок",df:"2026-12-30",dt:"2027-06-01"};
 assert.match(passportStatus("2027-05-01",today,[trip]).text,/Бангкок/);
 assert.ok(!passportStatus("2027-05-01",today,[{...trip,status:"draft"}]).warning);
 assert.ok(!passportStatus(trip.dt,today,[trip]).warning);
 assert.ok(passportStatus("2026-12-22",today,[]).warning);
 assert.ok(passportStatus("2027-01-01",today,[]).warning);
 assert.ok(!passportStatus("",today,[trip]).warning);
});
test("review legacy selections without assigning citizenship",()=>{
 assert.deepEqual(picked(),[]);
 assert.ok(!legacySelections({},{}));
 assert.ok(legacySelections({Россия:true,Казахстан:true},{}));
 assert.ok(legacySelections({},{"Шенгенская зона":true,США:true,Канада:true}));
});
