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
   const score=async()=>Number(await page.locator('#progress').getAttribute('aria-valuenow'))
   const anger=async()=>Number(await page.locator('#anger').getAttribute('aria-valuenow'))
   const body=process.argv.includes('--body')
   const shot=name=>page.screenshot({path:'qa-screenshots/eel-'+(body?'body-':'')+(mobile?'phone':'desktop')+'-'+name+'.png'})
   const touch=(type,pt)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:pt?[pt]:[]})
   // Fixed screen paths across the face, moving up in coarse steps as the eel rises.
   // No game coordinates, internal timers, or hit-test helpers.
   await wait(400)
   if(body){
     await page.click('#hint')
     await wait(200)
     await shot('hint')
     await wait(3450)
   }else await shot('start')
   for(let i=0;i<18;i++){
     const before=await score()
     const x=mobile?134:480
     const y=(mobile?300:239)-Math.round(before/25)*(mobile?17:19)
     const path=body?[0,10,20,30,40,30,20,10,0].map(dy=>({
       x:(mobile?209:565)-Math.round(dy*.34),y:(mobile?390:341)-dy
     })):[-26,-12,5,22,34,19,0,-18,-28].map((dx,k)=>({x:x+dx,y:y+Math.round(4*Math.sin(k))}))
     if(mobile)await touch('touchStart',path[0])
     else{await page.mouse.move(path[0].x,y);await page.mouse.down()}
     for(const pt of path.slice(1)){
       await wait(62)
       if(mobile)await touch('touchMove',pt)
       else await page.mouse.move(pt.x,pt.y)
     }
     const live=await score()
     if(!mobile)await wait(720)
     if(mobile)await touch('touchEnd')
     else await page.mouse.up()
     const after=await score(),bad=await anger()
     console.log({mobile,i,before,live,after,bad})
     if(!i)await shot('stroke')
     assert(live>before&&after>=live&&!bad)
     if(after===100)break
     await wait(mobile?1600:930)
   }
   assert.equal(await score(),100)
   await wait(450)
   await shot('win')
   assert.deepEqual(errors,[])
 }))
 }finally{await browser.close()}
})()
