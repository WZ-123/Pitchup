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
   assert((await state())[0]>0, "body contact scores before release")
   await up()
   const bodyScore=await state()
   assert(bodyScore[0]>0&&!bodyScore[1]&&bodyScore[2])
   await page.click('#action')
   await page.click('#reset')
   await page.evaluate(()=>{gestures.length=0})
   await wait(350)
   await down()
   await wait(250)
   const live=(await state())[0]
   assert(live>0)
   await wait(230)
   assert((await state())[0]>live)
   if(mobile)await shot('live')
   await up()
   const first=await state()
   const duration=await page.evaluate(()=>gestures[1]-gestures[0])
   console.log({mobile,first,duration})
   assert(duration<=1000&&duration>=450&&Math.abs(first[0]*5000-duration)<.01&&!first[1]&&first[2])
   assert(Math.abs(await page.evaluate(()=>restUntil-gestures[1])-1500)<.01)
   if(mobile)await shot('released')
   await down()
   await wait(250)
   await up()
   assert.deepEqual(await state(),first)
   await wait(1550)
   await down()
   if(!mobile){
     const pt=await page.evaluate(()=>{
       const {x,y}=target(performance.now()/1000),m=pet.getScreenCTM()
       return {x:x*m.a+m.e,y:y*m.d+m.f}
     })
     for(let i=0;i<7;i++){
       await wait(85)
       await page.mouse.move(pt.x+i+1,pt.y)
     }
     const moving=await state()
     assert(moving[0]>first[0]&&!moving[1])
     await wait(900)
     const delayed=await state()
     console.log({moving,delayed})
     assert.equal(delayed[0],moving[0])
     assert(delayed[2]&&!delayed[1])
     await shot('delayed')
     await up()
     assert.deepEqual(await state(),delayed)
     await wait(850)
     await down()
   }
   await wait(720)
   assert.equal((await state())[1],0)
   await wait(1700)
   if(!mobile)await shot('overtime')
   if(!mobile){
     await page.waitForFunction(()=>anger[4]>.49)
     await shot('half')
     await wait(await page.evaluate(()=>lastTick+(.993-anger[4])*angerMs*275/(.13*fullPetMs)-performance.now()))
   }
   await up()
   const late=await state()
   console.log({mobile,late})
   assert(late[1]>0&&late[2])
   if(!mobile){
     assert.equal(Math.floor(late[1]*100),99)
     await wait(1650)
     await page.mouse.move(30,30)
     await shot('99')
     await down()
     await wait(410)
     await up()
     assert((await state())[1]<late[1])
   }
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
