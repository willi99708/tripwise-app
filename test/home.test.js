import test from "node:test";
import assert from "node:assert/strict";
import {viaOutbound} from "../src/domain/home.js";

test("require the outbound hub, not a destination or a return stop",()=>{
  const legs=[{toCode:"SIN"},{fromCode:"SIN",toCode:"DPS"}];
  assert.equal(viaOutbound({segments:legs},"SIN"),true);
  assert.equal(viaOutbound({segments:legs},"DPS"),false);
  assert.equal(viaOutbound({roundTrip:true,segments:legs.map(s=>({...s,direction:"return"})),stopover:{hubCode:"SIN"}},"SIN"),false);
  assert.equal(viaOutbound({roundTrip:true,outbound:{stopover:{hubCode:"SIN"}}},"SIN"),true);
  assert.equal(viaOutbound({segments:[]},"SIN"),false);
  assert.equal(viaOutbound({},null),true);
});
