const {chromium}=require('playwright')
;(async()=>{
const b=await chromium.launch({headless:true,args:['--mute-audio']})
try{
for(const mobile of [false,true]){
const page=await b.newPage({viewport:mobile?{width:390,height:844}:{width:1100,height:700},hasTouch:mobile})
const errors=[];page.on('pageerror',e=>errors.push(e))
await page.goto(process.env.QA_URL||'http://127.0.0.1:5173/dist/')
let c=await page.context().newCDPSession(page)
let shot=name=>page.screenshot({path:'qa-screenshots/'+name+'.png'})
await shot(mobile?'phone':'desktop')
for(let i=0;i<5;i++){
await page.locator('nav button').nth(i).click()
let value=()=>page.locator('#meter').getAttribute('aria-valuenow')
let rage=()=>page.locator('#anger').getAttribute('aria-valuenow')
async function drag(x,y,x2,shotName){
let [a,h,z]=await page.evaluate(([x,y,x2])=>{let m=document.querySelector('#pet').getScreenCTM();return [x*m.a+m.e,y*m.d+m.f,x2*m.a+m.e]},[x,y,x2])
if(mobile){
for(let j=0;j<=9;j++){await c.send('Input.dispatchTouchEvent',{type:j===0?'touchStart':j===9?'touchEnd':'touchMove',touchPoints:j===9?[]:[{x:a+(z-a)*j/8,y:h}]})
if(j===7&&shotName)await shot(shotName)
}
if(await page.locator('#hand').isVisible())throw Error('touch hand stuck')
}else{await page.mouse.move(a,h);await page.mouse.down();await page.mouse.move(z,h,{steps:8});if(shotName)await shot(shotName);await page.mouse.up()}
}
const [a,y,bx]=[[110,155,225],[310,226,404],[292,204,400],[140,135,228],[301,280,350]][i]
await drag(40,300,90)
if(await rage()!='0')throw Error('background rage')
await drag(a,y,bx,i===0?(mobile?'touch':'drag'):null)
if(+await rage()<=0||await value()!='0')throw Error('anger')
for(let j=0;j<15&&await rage()!='100';j++)await drag(a,y,bx)
await page.locator('#retry').waitFor({state:'visible',timeout:1500})
await page.waitForTimeout(450)
if(i===0){
 await shot(mobile?'phone-loss':'loss')
 if(mobile){
   await page.setViewportSize({width:844,height:390})
   await page.waitForTimeout(180)
   await shot('landscape-loss')
   await page.setViewportSize({width:390,height:844})
 }
}
await drag(325,180,400)
if(await rage()!='100'||await value()!='0')throw Error('loss lock')
await page.locator('#retry').click()
if(await rage()!='0')throw Error('anger reset')
await drag(40,300,90)
if(await value()!='0')throw Error('miss')
for(let j=0;j<12&&await value()!='100';j++){
let [x,y]=await page.evaluate(()=>{let {x,y}=target(performance.now()/1000);return [x,y]})
await drag(x-30,y,x+30)
}
console.log(mobile,i,await value())
if(await value()!='100')throw Error('hit')
await page.waitForTimeout(430)
if(mobile)await shot('win'+i)
const freeze=await rage()
await drag(a,y,bx)
if(await rage()!=freeze)throw Error('win lock')
}
await page.locator('nav button').first().click()
await page.locator('#reset').click()
if(await page.locator('nav .done').count()!=4)throw Error('reset')
if(errors.length)throw errors[0]
await page.close()
}
}finally{await b.close()}
})()
