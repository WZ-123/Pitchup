const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
;(async()=>{
 const browser=await chromium.launch({headless:true,args:['--mute-audio','--enable-unsafe-swiftshader']})
 try{
 await Promise.all([false,true].map(async mobile=>{
   const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1100,height:700},hasTouch:mobile})
   const errors=[]
   page.on('pageerror',e=>errors.push(e))
   await page.goto(pathToFileURL('dist/index.html').href)
   await page.waitForFunction(()=>animals.length===10)
   await page.click('#roster')
   await page.locator('nav button').nth(4).click()
   const c=await page.context().newCDPSession(page)
   const wait=ms=>page.waitForTimeout(ms)
   const state=()=>page.evaluate(()=>[scores[4],anger[4],restUntil>performance.now()])
   const shot=name=>page.screenshot({path:'qa-screenshots/eel-'+name+'.png'})
   const touch=(type,pt)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:pt?[pt]:[]})
   const up=()=>mobile?touch('touchEnd'):page.mouse.up()
   async function down(offset=0,body=false){
     const pt=await page.evaluate(([offset,body])=>{
       const {x,y}=target(performance.now()/1000),m=pet.getScreenCTM()
       if(body)return {x:314*m.a+m.e,y:290*m.d+m.f}
       return {x:(x+offset)*m.a+m.e,y:y*m.d+m.f}
     },[offset,body])
     if(mobile)await touch('touchStart',pt)
     else{await page.mouse.move(pt.x,pt.y);await page.mouse.down()}
     return pt
   }
   await page.evaluate(()=>{
     window.gestures=[]
     for(const type of ['pointerdown','pointerup'])pet.addEventListener(type,e=>gestures.push(e.timeStamp))
   })
   await wait(350)
   await page.click('#hint')
   await wait(150)
   if(mobile)await shot('body-hint')
   await down(0,true)
   await wait(250)
   assert.equal((await state())[0],0)
   await up()
   const bodyScore=await state()
   assert(bodyScore[0]>0&&!bodyScore[1]&&bodyScore[2])
   await page.click('#action')
   await page.click('#reset')
   await page.evaluate(()=>{gestures.length=0})
   await wait(350)
   await down()
   await wait(530)
   await up()
   const first=await state()
   const duration=await page.evaluate(()=>gestures[1]-gestures[0])
   console.log({mobile,first,duration})
   assert(duration<=1000&&duration>=510&&Math.abs(first[0]*5000-duration)<.01&&!first[1]&&first[2])
   assert(Math.abs(await page.evaluate(()=>restUntil-gestures[1])-1500)<.01)
   if(mobile)await shot('released')
   await down()
   await wait(250)
   await up()
   assert.deepEqual(await state(),first)
   await wait(1550)
   await down()
   await wait(800)
   assert.equal((await state())[1],0)
   await wait(670)
   if(!mobile)await shot('overtime')
   await up()
   const late=await state()
   console.log({mobile,late})
   assert(late[1]>0&&late[2])
   await page.click('#action')
   await page.click('#reset')
   await wait(450)
   for(let i=0;i<16;i++){
     const before=(await state())[0]
     const pt=await down(-15)
     for(let j=1;j<=5;j++){
       await wait(75)
       const p={x:pt.x+j*(mobile?3:5),y:pt.y}
       if(mobile)await touch('touchMove',p)
       else await page.mouse.move(p.x,p.y)
     }
     if(i===0){
       const out={x:pt.x-(mobile?65:130),y:pt.y}
       if(mobile)await touch('touchMove',out)
       else await page.mouse.move(out.x,out.y)
     }
     await up()
     const [score,bad]=await state()
     console.log({mobile,i,score,bad})
     assert(score>before&&score<=before+.200001&&!bad)
     if(score===1)break
     await wait(1650)
   }
   assert.equal(await page.locator('#progress').getAttribute('aria-valuenow'),'100')
   await wait(480)
   if(mobile)await shot('passed')
   assert.deepEqual(errors,[])
 }))
 }finally{await browser.close()}
})()
