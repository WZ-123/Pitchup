import {launch,mobile} from './inspect.mjs'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
mkdirSync('screens',{recursive:true})
const browser=await launch()
try{
const p=await mobile(browser,390,844,1)
const snap=async(n)=>p.screenshot({path:'screens/'+n+'.png'})
const score=()=>p.locator('#score').innerText().then(Number)
const click=async(id)=>p.locator('#'+id).tap()
await snap('home')
await click('audio');await click('audio');await click('roster');await snap('roster');await click('dismiss')
const cdp=await p.context().newCDPSession(p)
const send=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type=='touchEnd'?[]:[{x,y}]})
const swipe=async(x,y,endX,endY,n=9)=>{
 await send('touchStart',x,y)
 for(let j=1;j<=n;j++)await send('touchMove',x+j*(endX-x)/n,y+j*(endY-y)/n)
 await send('touchEnd')
}
const strokes=[[109,282,232,282],[165,201,165,403],[179,261,260,261],[75,293,318,293],[118,236,232,236],[],[152,324,214,324]]
let failures=[]
for(let i=0;i<7;i++){
 await p.waitForTimeout(200)
 await snap('level'+i)
 if(i===5){await p.touchscreen.tap(192,314)}
 else await swipe(...strokes[i])
 console.log(i,await score(),await p.locator('#hint').innerText())
 if(!(await score()>0))failures.push(i)
 if(i===0){
  await snap('playing')
  await click('action');await snap('pause');await click('resume')
  for(let j=0;j<5&&await score()<100;j++)await swipe(...strokes[0])
  assert.equal(await score(),100)
  await snap('success')
  await p.touchscreen.tap(157,273)
  await click('back')
  assert.equal(await score(),100)
  await p.reload()
  await p.waitForTimeout(250)
  assert.equal(await score(),100)
 }
 if(i!==5&&i!==0){
  for(let j=0;j<16&&await score()<100;j++)await swipe(...strokes[i])
  console.log('finished',i,await score())
  if(i===6) await snap('bosswin')
  if(await score()!==100)failures.push('finish'+i)
 }
 if(i===5){
  for(let j=0;j<9&&await score()<100;j++){
   await p.waitForFunction(()=>document.querySelector('#hint span').textContent==='拍！',undefined,{timeout:2100})
   await p.touchscreen.tap(192,314)
   await p.waitForTimeout(450)
  }
  console.log('beat',await score())
  if(await score()!==100)failures.push('finish'+i)
 }
 await click('next')
}
await click('roster');await snap('collected')
await p.locator('[data-idx="1"]').tap()
for(const [width,height] of [[320,568],[360,740],[430,932],[1280,900]]){
 await p.setViewportSize({width,height})
 await p.waitForTimeout(230)
 await snap('size'+width)
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&document.querySelector('#action').getBoundingClientRect().bottom<=innerHeight))
}
assert.deepEqual(failures,[])
}finally{await browser.close()}
