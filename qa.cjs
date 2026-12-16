const {chromium}=require('playwright')
;(async()=>{
const b=await chromium.launch({headless:true,args:['--mute-audio','--enable-unsafe-swiftshader']})
try{
for(const mobile of [false,true]){
const page=await b.newPage({viewport:mobile?{width:390,height:844}:{width:1100,height:700},hasTouch:mobile})
const errors=[];page.on('pageerror',e=>errors.push(e))
await page.goto(process.env.QA_URL||'http://127.0.0.1:5173/dist/')
await page.waitForSelector("#model:visible")
let c=await page.context().newCDPSession(page)
let shot=name=>page.screenshot({path:'qa-screenshots/'+name+'.png'})
await shot(mobile?'phone':'desktop')
for(let i=0;i<10;i++){
await page.click('#roster')
if(i===0)await shot(mobile?'gallery-phone':'gallery')
await page.locator('nav button').nth(i).click()
let value=()=>page.locator('#progress').getAttribute('aria-valuenow')
let rage=()=>page.locator('#anger').getAttribute('aria-valuenow')
async function drag(x,y,x2,shotName){
let [a,h,z]=await page.evaluate(([x,y,x2])=>{let m=document.querySelector('#pet').getScreenCTM();return [x*m.a+m.e,y*m.d+m.f,x2*m.a+m.e]},[x,y,x2])
if(mobile){
// Queue a short touch stroke without waiting a full browser frame per point.
const moves=[]
for(let j=0;j<=9;j++){moves.push(c.send('Input.dispatchTouchEvent',{type:j===0?'touchStart':j===9?'touchEnd':'touchMove',touchPoints:j===9?[]:[{x:a+(z-a)*j/8,y:h}]}))
if(i!==4)await moves[j]
if(j===7&&shotName){await Promise.all(moves);await shot(shotName)}
}
await Promise.all(moves)
if(await page.locator('#hand').isVisible())throw Error('touch hand stuck')
}else{await page.mouse.move(a,h);await page.mouse.down();await page.mouse.move(z,h,{steps:8});if(shotName)await shot(shotName);await page.mouse.up()}
}
const assert=(ok,why)=>{if(!ok)throw Error(i+' '+why)}
const wait=ms=>page.waitForTimeout(ms)
const visible=()=>page.locator('#anger').isVisible()
const reset=async()=>{
 if(await page.locator('#retry').isVisible())return page.click('#retry')
 if(!await page.locator('#action.playing').count())await page.click('#action')
 await page.click('#action')
 await page.click('#reset')
}
async function good(){
 let [x,y]=await page.evaluate(()=>{let {x,y}=target(performance.now()/1000);return [x,y]})
 await drag(x-30,y,x+30)
}
if(i===2&&!mobile)await shot('turtle')
await drag(40,300,90)
assert(!(await visible())&&await rage()=='0'&&await value()=='0','initial state')
if(i===0||i===2){
 const bad=async()=>{
   if(i===0)return drag(240,327,302)
   const fold=await page.evaluate(()=>withdrawal)
   return drag(260+fold*38,285+fold*6,328)
 }
 if(i===0){
   await drag(409,198,451)
   assert(+await value()>0,'tail')
   await reset()
   await drag(180,155,286,mobile?'touch':'drag')
   assert(+await value()>0,'head')
 }else{
   await drag(285,185,381)
   assert(await value()=='0'&&!(await visible()),'shell neutral')
   await drag(150,229,220)
   assert(+await value()>0,'neck')
   await good()
   await wait(400)
   if(!mobile)await shot('turtle-neck')
 }
 let before=+await value()
 await bad()
 assert(+await value()<before&&+await value()>0&&!(await visible()),'heart first')
 if(i===0){
   for(let j=0;j<3;j++)await drag(230,253,253)
 }else{
   await bad()
   await bad()
 }
 assert(+await rage()>0&&await value()=='0'&&await visible(),'cross zero')
 let sour=+await rage()
 await good()
 assert(+await rage()<sour,'soothe')
 await reset()
 for(let j=0;j<24&&await rage()!='100';j++){
   await bad()
   if(i===2)await wait(220)
   if(i===2&&!mobile&&j===2)await shot('turtle-tuck')
 }
 await page.locator('#retry').waitFor({state:'visible',timeout:1500})
 await wait(1200)
 if(i===2){await shot(mobile?'phone-shell':'shell')}
 else{
   await shot(mobile?'phone-loss':'loss')
   if(mobile){
     await page.setViewportSize({width:844,height:390})
     await wait(220)
     await shot('landscape-loss')
     await page.setViewportSize({width:390,height:844})
   }
 }
 await good()
 assert(await rage()=='100'&&await value()=='0','loss lock')
 await page.locator('#retry').click()
 assert(!(await visible())&&await rage()=='0','reset')
}
if(i>=5){
 const bad=[[325,310,375],[195,305,341],[246,125,355],[450,240,512],[255,120,331]][i-5]
 await page.locator('#hint').click()
 await page.waitForSelector('.effect ellipse')
 if(!mobile)await shot('hint'+i)
 await drag(...bad)
 assert(+await rage()>0,'disliked part')
 const before=+await rage()
 await good()
 assert(+await rage()<before,'soothe new pet')
 for(let k=0;k<12&&await rage()!=='100';k++)await drag(...bad)
 assert(await page.locator('#retry').isVisible(),'retry new pet')
 await page.locator('#retry').click()
 assert(await rage()==='0'&&await value()==='0','reset new pet')
}
if(i===1){
 for(const path of [[189,330,248],[265,265,340],[105,149,175]]){
   const before=+await value()
   await drag(...path)
   assert(+await value()>before&&!(await visible()),'dog')
 }
}
if(i===3){
 await drag(140,135,228)
 assert(await rage()=='0'&&await value()=='0'&&!(await visible()),'raven')
}
if(i===4){
 await good()
 const first=await value()
 assert(+first>0&&+first<40,'first pet')
 await good()
 assert(await value()===first,'rest lock')
 if(!mobile)await shot('eel-rest')
 await wait(1600)
 const [x,y]=await page.evaluate(()=>{const {x,y}=target(performance.now()/1000),m=document.querySelector('#pet').getScreenCTM();return [x*m.a+m.e,y*m.d+m.f]})
 if(mobile)await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]})
 else{await page.mouse.move(x,y);await page.mouse.down()}
 await wait(750)
 assert(await value()===first,'premature fear')
 await wait(1100)
 assert(+await rage()>0&&await value()=='0','one second limit')
 if(!mobile)await shot('eel-shy')
 if(mobile)await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
 else await page.mouse.up()
 await reset()
}
for(let j=0;j<12&&await value()!='100';j++){
 if(i===4&&j)await wait(1670)
 await good()
}
console.log(mobile,i,await value())
if(await value()!='100')throw Error('hit')
await page.waitForTimeout(430)
if(mobile)await shot('win'+i)
if(i===9&&!mobile)await shot('boss')
const freeze=await rage()
await drag(189,331,247)
if(!await page.locator('#back').isVisible()||await rage()!=freeze)throw Error('win lock')
await page.click('#back')
}
await page.click('#action')
if(!/挑战成绩.*10\/10/.test(await page.locator('h2').innerText()))throw Error('summary')
await page.click('#dismiss')
await page.click('#roster')
await page.locator('nav button').first().click()
await page.click('#hint')
await page.locator('#reset').click()
await page.click('#roster')
if(await page.locator('nav .done').count()!=9)throw Error('reset')
if(errors.length)throw errors[0]
await page.close()
}
}finally{await b.close()}
})()
