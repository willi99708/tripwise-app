import {assemble} from './planner.js';
self.onmessage=({data})=>{
 self.postMessage(assemble(...data));
};
