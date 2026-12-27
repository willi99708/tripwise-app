// Requires Playwright with Chromium. Run against vite preview --port 5188 after npm run build.
const {chromium}=require("playwright");
(async()=>{
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH});
try{
const assert=require("node:assert/strict");
await Promise.all(["deadline","reconnect","missing","bundle","slow","retry","err","ok","malformed","hang","auth","sdk","offline"].map(async mode=>{
const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
const errors=[],actions=[];let calls=0;
p.on('pageerror',e=>errors.push(e.message));
 if(mode!=="missing")await p.addInitScript(()=>window.Telegram={WebApp:{initData:'user=%7B%22id%22%3A123%7D',initDataUnsafe:{user:{id:123}},BackButton:{show(){},hide(){},onClick(){},offClick(){}},ready(){},expand(){},onEvent(){},offEvent(){}}})
 const trip={id:'123',country:"Таиланд",dc:"HKT",dcName:"Пхукет",title:"Пхукет",df:"2098-12-28",dt:"2099-01-05",baseCurrency:"RUB",checks:{},_viewer:{id:"123",isCreator:true},travelers:[{id:"a",name:"QA",memberId:"123"}],flightJourneys:[{id:"f",legs:[{flightNumber:"QA 100",date:"2098-12-28"}]}]};
await p.route('**/*',r=>{
 const u=r.request().url();
 if(u.includes('localhost')&&u.endsWith('.js')&&mode==='bundle')return;
 if(u.includes('action='))actions.push(new URL(u).searchParams.get('action'));
 if(u.includes('list-trips')){
   calls++;
   if(mode==='deadline')return;
   if(mode==='reconnect'&&calls<3)return r.abort();
   if(mode==='hang'&&calls===2)assert.equal(new URL(u).pathname,'/api/list-trips');
   if(mode==='retry'&&calls===1)return r.fulfill({json:{ok:true}});
   if(mode==='slow')return setTimeout(()=>r.fulfill({json:{ok:true,trips:[trip]}}),2300);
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
await p.goto('http://localhost:5188'+(mode==='missing'?'#tgWebAppData=test':''),{waitUntil:'commit'});
if(['sdk','bundle','missing'].includes(mode))await p.getByText(mode==='bundle'?/S2/:/S1/).waitFor({timeout:16000});
else if(mode==='deadline'){
 await p.locator('.tw-tools').waitFor({timeout:3000});
 await p.getByText('Скидки',{exact:true}).last().click({timeout:2500});
 await p.locator('h1').filter({hasText:'промокоды'}).waitFor({timeout:2000});
 await p.getByText('Документы',{exact:true}).last().click({timeout:2500});
 await p.locator('h1').filter({hasText:'для поездки'}).waitFor({timeout:2000});
 await p.getByText('Поездки',{exact:true}).last().click({timeout:2500});
 await p.locator('[role=alert]').waitFor({timeout:15000});
}
else if(mode==='reconnect'){
 await p.locator('[role=alert]').waitFor({timeout:5000});
 await p.evaluate(()=>window.dispatchEvent(new Event('online')));
 await p.getByText('Пхукет',{exact:true}).first().waitFor({timeout:4000});
}
else if(mode==='slow'){
 await p.locator('.tw-connect').waitFor({timeout:1900});
 assert.equal(await p.getByText('Пхукет',{exact:true}).count(),0);
 await p.locator('.tw-search').click({timeout:1500});
 await p.getByText('Куда летим?').first().waitFor({timeout:1500});
 await p.locator('.tw-connect').first().waitFor({state:'detached',timeout:5000});
 assert.ok(await p.getByText('Куда летим?').first().isVisible());
}
else if(mode==='retry'){
 await p.getByText('Повторить подключение').click({timeout:5000});
 await p.getByText('Пхукет',{exact:true}).first().waitFor({timeout:5000});
}
else if(['auth','offline','malformed'].includes(mode))await p.locator('[role=alert]').waitFor({timeout:6000});
else{
 await p.locator('.tw-home').waitFor({timeout:15000});
 await p.getByText("Пхукет",{exact:true}).first().click({timeout:13000});
 await p.locator('.jr-detail').waitFor({timeout:3000});
}
console.log(mode,calls,actions,errors);
if(calls)assert.equal(actions[0],'list-trips');
assert.equal(calls,['bundle','sdk','missing'].includes(mode)?0:mode==='reconnect'?3:['deadline','retry','hang','offline','err'].includes(mode)?2:1);assert.deepEqual(errors,[]);
}));
}finally{await browser.close()}})()
