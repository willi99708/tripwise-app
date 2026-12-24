import test from "node:test";
import assert from "node:assert/strict";
import {isBackSwipe} from "../src/domain/navigation.js";
test("back requires a deliberate rightward swipe",()=>{
 for(const w of [320,375,430]){
  assert.equal(isBackSwipe(120,12,w),true);
  for(const [x,y] of [[-130,0],[40,0],[110,100],[0,150]])assert.equal(isBackSwipe(x,y,w),false);
 }
});
