// The same back action handles edge gestures and Telegram's BackButton.
export function isBackSwipe(dx,dy,width){
 return dx>=Math.max(58,Math.min(96,width*.19))&&dx>Math.abs(dy)*1.8;
}
export function attachBackSwipe(back){
 let start=null;
 const cancel=()=>{start=null};
 function begin(e){
  cancel();
  if(e.touches.length!==1||e.target.closest?.('input,textarea,select,[contenteditable=true],[role=slider]'))return;
  const t=e.touches[0],root=document.querySelector(".app-root");
  const rect=root?.getBoundingClientRect();
  const x=t.clientX-(rect?.left||0);
  if(x<0||x>42)return;
  for(let el=e.target;el&&el!==document.body;el=el.parentElement){
   if(el.scrollWidth>el.clientWidth+2&&/auto|scroll/.test(getComputedStyle(el).overflowX))return;
  }
  start={x:t.clientX,y:t.clientY,id:t.identifier,width:rect?.width||innerWidth};
 }
 function move(e){
  if(!start||e.touches.length!==1)return cancel();
  const t=e.touches[0],dx=t.clientX-start.x,dy=Math.abs(t.clientY-start.y);
  if(dx< -8||dy>10&&dy>dx*.75)return cancel();
  if(dx>10&&e.cancelable)e.preventDefault();
 }
 function end(e){
  const s=start;cancel();
  const t=e.changedTouches[0];
  if(s&&t?.identifier===s.id&&isBackSwipe(t.clientX-s.x,t.clientY-s.y,s.width)){
   if(e.cancelable)e.preventDefault();
   back();
  }
 }
 const listeners={touchstart:begin,touchmove:move,touchend:end,touchcancel:cancel};
 for(const [name,fn] of Object.entries(listeners))document.addEventListener(name,fn,{capture:true,passive:name==="touchstart"||name==="touchcancel"});
 return ()=>{for(const [name,fn] of Object.entries(listeners))document.removeEventListener(name,fn,true)};
}

// Only the front window may consume a vertical scroll, including nested sheets.
const windows=new Map();
const locked=new Map();
let front=null,point=null;
function guard(e){
 if(e.type==="touchstart"){point=e.touches.length===1?e.touches[0]:null;return}
 let dx=e.deltaX,dy=e.deltaY;
 if(e.type==="touchmove"){
  const prev=point;point=e.touches[0];
  if(!prev||e.touches.length!==1)return;
  dx=prev.clientX-point.clientX;dy=prev.clientY-point.clientY;
 }
 if(!dy||Math.abs(dx)>Math.abs(dy)||!e.cancelable||!front)return;
 if(front.contains(e.target)){
  for(let el=e.target;el;el=el.parentElement){
   if(el.scrollHeight>el.clientHeight&&/auto|scroll/.test(getComputedStyle(el).overflowY)){
    if(dy<0?el.scrollTop>0:el.scrollTop+el.clientHeight<el.scrollHeight-0.5)return;
   }
   if(el===front)break;
  }
 }
 e.preventDefault();
}
function sync(){
 const top=[...windows.entries()].sort((a,b)=>b[1].layer-a[1].layer||b[1].id-a[1].id)[0];
 front=top?.[0]||null;
 const targets=new Set();
 if(front){
  for(const el of document.querySelectorAll("html,body,.tw-main-scroll"))targets.add(el);
  for(const [node,{pane}] of windows)if(node!==front&&pane)targets.add(pane);
 }
 for(const [el,old] of locked)if(!targets.has(el)){
  el.style.setProperty("overflow-y",old.value,old.priority);locked.delete(el);
 }
 for(const el of targets)if(!locked.has(el)){
  locked.set(el,{value:el.style.overflowY,priority:el.style.getPropertyPriority("overflow-y")});
  el.style.setProperty("overflow-y","hidden","important");
 }
}
export function lockWindow(node,layer,id){
 if(!windows.size)for(const type of ["touchstart","touchmove","wheel"])document.addEventListener(type,guard,{capture:true,passive:type==="touchstart"});
 windows.set(node,{layer,id,pane:node.matches(".tw-page")?node:node.querySelector(".tw-window")});
 sync();
 return ()=>{
  windows.delete(node);sync();
  if(!windows.size){
   point=null;
   for(const type of ["touchstart","touchmove","wheel"])document.removeEventListener(type,guard,true);
  }
 };
}
