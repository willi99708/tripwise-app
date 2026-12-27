// Requires Playwright with Chromium. Run against vite preview --port 5188 after npm run build.
const {chromium}=require("playwright");
(async()=>{
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
const assert=require("node:assert/strict");
await Promise.all(["err","ok","malformed","hang","auth","sdk","offline"].map(async mode=>{
const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
const errors=[];let calls=0;
p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(()=>window.Telegram={WebApp:{initData:'user=%7B%22id%22%3A123%7D',initDataUnsafe:{user:{id:123}},BackButton:{show(){},hide(){},onClick(){},offClick(){}},ready(){},expand(){},onEvent(){},offEvent(){}}})
 const trip={id:'123',country:"Таиланд",dc:"HKT",dcName:"Пхукет",title:"Пхукет",df:"2098-12-28",dt:"2099-01-05",baseCurrency:"RUB",checks:{},_viewer:{id:"123",isCreator:true},travelers:[{id:"a",name:"QA",memberId:"123"}],flightJourneys:[{id:"f",legs:[{flightNumber:"QA 100",date:"2098-12-28"}]}]};
await p.route('**/*',r=>{
 const u=r.request().url();
 if(u.includes('list-trips')){
   calls++;
   if(mode==='auth')return r.fulfill({status:401,json:{ok:false,error:'invalid initData'}});
   if(mode==='malformed')return r.fulfill({json:{ok:true}});
   if(mode==='hang'&&calls===1)return;
   if(mode==='offline'||(mode==='err'&&calls===1))return r.abort();
   return r.fulfill({json:{ok:true,trips:[trip]}});
 }
 if(u.includes('telegram.org')&&mode==='sdk')return;
 if(u.includes('localhost'))return r.continue();
 return r.abort()
});
await p.goto('http://localhost:5188',{waitUntil:'commit'});
if(mode==='sdk')await p.getByText('Повторить запуск').waitFor({timeout:16000});
else if(['auth','offline','malformed'].includes(mode))await p.locator('[role=alert]').waitFor({timeout:6000});
else{
 await p.locator('.tw-home').waitFor({timeout:15000});
 await p.getByText("Пхукет",{exact:true}).first().click({timeout:3000});
 await p.locator('.jr-detail').waitFor({timeout:3000});
}
console.log(mode,calls,errors);
assert.equal(calls,mode==='sdk'?0:['hang','offline','err'].includes(mode)?2:1);assert.deepEqual(errors,[]);
}));
}finally{await browser.close()}})()
