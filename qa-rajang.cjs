const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const {resolve}=require('node:path')
;(async()=>{
 const b=await chromium.launch({headless:true,args:['--mute-audio','--enable-unsafe-swiftshader']})
 try{
 for(const touch of [false,true]){
   const p=await b.newPage({locale:'zh-CN',viewport:touch?{width:390,height:844}:{width:1100,height:700},hasTouch:touch})
   const errors=[]
   p.on('pageerror',e=>errors.push(e))
   const c=await p.context().newCDPSession(p)
   const shot=name=>p.screenshot({path:(process.env.QA_OUT||'qa-screenshots')+'/rajang-'+name+'.png'})
   await p.goto(pathToFileURL(resolve('dist/index.html')).href)
   await p.waitForFunction(()=>animals.length===10)
   await p.click('#roster')
   await p.locator('nav button').nth(7).click()
   await p.click('#hint')
   await p.waitForFunction(()=>document.querySelectorAll('#pet .effect ellipse').length===3)
   await shot(touch?'touch':'mouse')
   const check=()=>p.evaluate(()=>{
     const h=target(0),miss=[]
     for(const s of [h,...h.arms]){
       const a=(s.angle||0)*Math.PI/180
       for(let u=-s.rx;u<=s.rx;u+=3)for(let v=-s.ry;v<=s.ry;v+=3){
         if((u/s.rx)**2+(v/s.ry)**2>1)continue
         const x=s.x+u*Math.cos(a)-v*Math.sin(a),y=s.y+u*Math.sin(a)+v*Math.cos(a)
         if(pet3D.hit(x,y)?.sign!==1)miss.push([x,y])
       }
     }
     return miss.slice(0,5)
   })
   assert.deepEqual(await check(),[])
   const m=await p.evaluate(()=>{const {a,d,e,f}=pet.getScreenCTM();return {a,d,e,f}})
   async function stroke([x,y,X,Y],steps=12){
     for(let j=0;j<=steps;j++){
       const u=j/steps,pt={x:(x+(X-x)*u)*m.a+m.e,y:(y+(Y-y)*u)*m.d+m.f}
       if(j)await p.waitForTimeout(34)
       if(touch)await c.send('Input.dispatchTouchEvent',{type:j?'touchMove':'touchStart',touchPoints:[pt]})
       else{await p.mouse.move(pt.x,pt.y);if(!j)await p.mouse.down()}
     }
     if(touch)await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
     else await p.mouse.up()
     return p.evaluate(()=>[scores[7],anger[7]])
   }
   const paths=[[216,134,172,204],[378,134,424,204],[249,220,346,220]]
   let prev=0
   for(let j=0;j<15&&prev<1;j++){
     const [score,rage]=await stroke(paths[j%3])
     console.log(touch?'touch':'mouse',j%3,score,rage)
     assert(score>prev&&rage===0)
     prev=score
     if(j===2)assert.deepEqual(await check(),[])
   }
   assert.equal(prev,1)
   assert(await p.locator('#hint').isHidden())
   assert.equal(await p.locator('#action').innerText(),'挑战下一关')
   if(touch)await shot('passed')
   await p.click('#pet');await p.click('#reset')
   assert(await p.locator('#hint').isVisible())
   const [score,rage]=await stroke([271,121,315,121])
   assert(score===0&&rage>0)
   assert.deepEqual(await p.evaluate(()=>[[180,325],[417,325],[210,68],[375,68]].map(([x,y])=>pet3D.hit(x,y)?.sign)),[-1,-1,-1,-1])
   assert.deepEqual(errors,[])
   await p.close()
 }
 }finally{await b.close()}
})()
