import test from "node:test";
import assert from "node:assert/strict";
import {documentChecked,orderedChecks,recommendedCheck,checkSummary} from "../src/domain/preparation.js";
import {readinessGroups,calculateReadiness,tripDocCompletion} from "../src/domain/readiness.js";
const a={id:"a",name:"Иван"},b={id:"b",name:"Аня"},slot={id:"c",name:"Путешественник 3"};
const trip={df:"2026-12-28",dt:"2027-01-05",travelers:[a,b,slot],checks:{docs:{pass:true}},travelerStates:{a:{docs:{pass:true}}}};
test("vacancies and legacy marks match group document totals",()=>{
 for(const travelers of [[a,slot],[a,b,slot],[b,slot]]){
  const t={...trip,travelers};
  const real=travelers.filter(x=>x!==slot);
  assert.equal(real.filter(p=>documentChecked(t,p,"pass")).length,tripDocCompletion(t,{id:"pass"}).done);
 }
 assert.equal(documentChecked(trip,b,"pass"),false);
});
test("prioritize deadlines by stop, skip unopened windows and completed tasks",()=>{
 const late={kind:"doc",status:{key:"late"}},early={kind:"doc",status:{key:"early"}};
 const done={...late,done:true},task={kind:"task"};
 const first={kind:"doc",entry:"2026-12-29"},second={kind:"doc",entry:"2026-12-31"};
 const list=[done,early,second,task,first,late];
 assert.deepEqual(orderedChecks(list),[late,first,second,task,early,done]);
 assert.equal(recommendedCheck([done,early,task]),task);
 assert.equal(recommendedCheck([done,early]),undefined);
 assert.equal(checkSummary([done,early,task]),"Осталось 2");
 assert.equal(checkSummary([done]),"✓ Готово");
 assert.equal(checkSummary([],"Добавить"),"Добавить");
});
test("the summary uses the same weighted checks as the trip",()=>{
 const docs=[{id:"pass"}],groups=readinessGroups(trip,docs);
 assert.deepEqual(groups.map(g=>g.key),["dates","tickets","lodging","docs"]);
 assert.deepEqual(calculateReadiness(trip,docs),{total:5,done:2,pct:31});
});
