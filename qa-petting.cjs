const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({headless:true,args:['--mute-audio','--enable-unsafe-swiftshader']})
 try{
   const page=await browser.newPage({viewport:{width:1100,height:700}})
   const errors=[]
   page.on('pageerror',e=>errors.push(e))
   await page.goto(process.env.QA_URL||'http://127.0.0.1:5173/dist/')
   await page.waitForFunction(()=>animals.length===10)
   await page.evaluate(()=>{
     window.voices=[]
     window.tones=0
     const osc=AudioContext.prototype.createOscillator
     AudioContext.prototype.createOscillator=function(){tones++;return osc.call(this)}
     const start=AudioBufferSourceNode.prototype.start
     AudioBufferSourceNode.prototype.start=function(...args){
       if(this.buffer){
         const analyser=this.context.createAnalyser()
         this.connect(analyser)
         const record={index,peak:0,offset:args[1]||0,duration:args[2]??this.buffer.duration}
         voices.push(record)
         const samples=new Float32Array(analyser.fftSize)
         const sample=()=>{
           analyser.getFloatTimeDomainData(samples)
           for(const v of samples)record.peak=Math.max(record.peak,Math.abs(v))
           if(record.peak<=.001)requestAnimationFrame(sample)
         }
         sample()
       }
       return start.apply(this,args)
     }
   })
   // Use real capture and inject exact movement timestamps for boundary checks.
   async function down(i){
     const pt=await page.evaluate(i=>{
       if(index!==i)select(i)
       const {x,y}=target(performance.now()/1000),m=pet.getScreenCTM()
       return {x:x*m.a+m.e,y:y*m.d+m.f}
     },i)
     await page.mouse.move(pt.x,pt.y)
     await page.mouse.down()
   }
   const slide=(ms,width=3)=>page.evaluate(([ms,width])=>{
     const {x,y}=target(performance.now()/1000),m=pet.getScreenCTM()
     let side=last.x>x?-1:1
     while(ms>0){
       const dt=Math.min(ms,100)
       pet.onpointermove({pointerType:'mouse',pointerId:pointer,timeStamp:lastMoveAt+dt,
         clientX:(x+side*width)*m.a+m.e,clientY:y*m.d+m.f})
       side*=-1
       ms-=dt
     }
     return scores[index]
   },[ms,width])
   await down(0)
   assert(Math.abs(await slide(1000)-.2)<1e-8)
   await page.mouse.up()
   await down(0)
   assert(Math.abs(await slide(1000,35)-.4)<1e-8)
   await page.evaluate(()=>pet.onpointermove({pointerType:'mouse',pointerId:pointer,timeStamp:lastMoveAt+3000,clientX:hand.getBoundingClientRect().x+40,clientY:hand.getBoundingClientRect().y+42}))
   assert(Math.abs(await page.evaluate(()=>scores[0])-.4)<1e-8)
   assert(Math.abs(await slide(2999)-.9998)<1e-8)
   assert.equal(await slide(1),1)
   await page.mouse.up()
   for(const i of [0,1,2,6,7]){
     if(i){
       await down(i)
       assert(await slide(1300)>0)
       await page.mouse.up()
     }
     await page.waitForFunction(i=>voices.filter(v=>v.index===i&&v.peak>.001).length>=2,i,{timeout:4000})
   }
   const bossVoices=()=>page.evaluate(()=>voices.filter(v=>v.index===9))
   await down(9)
   for(let i=0;i<3;i++){
     await slide(1249)
     assert.equal((await bossVoices()).length,i)
     assert(Math.abs(await slide(1)-(i+1)/4)<1e-8)
     await page.mouse.up()
     await page.waitForFunction(i=>voices.filter(v=>v.index===9&&v.peak>.001).length===i+1,i,{timeout:3000})
     const cue=(await bossVoices())[i]
     assert(cue.duration>1.15&&cue.duration<1.25)
     assert(Math.abs(cue.offset-i*1.52)<.01)
     await down(9)
   }
   assert.equal(await slide(1250),1)
   await page.mouse.up()
   await page.waitForFunction(()=>voices.some(v=>v.index===9&&v.duration===12&&v.peak>.001),null,{timeout:3000})
   assert.equal((await bossVoices())[3].duration,12)
   await page.evaluate(()=>reset())
   await down(9)
   await slide(1250)
   assert.equal((await bossVoices())[4].offset,0)
   await page.evaluate(()=>adjust(-200,performance.now()))
   await slide(201)
   await page.mouse.up()
   assert.equal((await bossVoices()).length,5)
   await page.click('#audio')
   await down(9)
   await slide(1250)
   await page.mouse.up()
   await page.click('#audio')
   await down(9)
   await slide(100)
   assert.equal((await bossVoices()).length,5)
   await slide(1150)
   await page.mouse.up()
   assert(Math.abs((await bossVoices())[5].offset-3.04)<.01)
   console.log(await bossVoices())
   assert.equal(await page.evaluate(()=>tones),0)
   assert.deepEqual(errors,[])
 }finally{await browser.close()}
})()
