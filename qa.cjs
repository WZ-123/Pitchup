const {chromium}=require('playwright')
;(async()=>{
const b=await chromium.launch({headless:true,args:['--mute-audio','--enable-unsafe-swiftshader']})
try{
for(const mobile of [false,true]){
if(process.env.QA_DEVICE&&process.env.QA_DEVICE!==(mobile?'touch':'mouse'))continue
const page=await b.newPage({locale:'zh-CN',viewport:mobile?{width:390,height:844}:{width:1100,height:700},hasTouch:mobile})
const errors=[];page.on('pageerror',e=>errors.push(e))
await page.goto(process.env.QA_URL||'http://127.0.0.1:5173/dist/')
await page.waitForFunction(()=>animals.length===10)
const onlyWu=process.env.QA_ONLY==='nooooo'
let c=await page.context().newCDPSession(page)
let shot=name=>page.screenshot({path:'qa-screenshots/'+name+'.png'})
if(!onlyWu)await shot(mobile?'phone':'desktop')
const order=await page.evaluate(()=>playable)
for(const [position,i] of order.entries()){
if(onlyWu&&i!==8)continue
if(process.env.QA_FROM&&i<Number(process.env.QA_FROM))continue
await page.click('#roster')
if(i===0||onlyWu)await shot(mobile?'gallery-phone':'gallery')
 // Sample the real audio graph before it reaches the muted browser output.
 if(i===8)await page.evaluate(()=>{
   window.samples=[]
   const connect=AudioNode.prototype.connect
   AudioNode.prototype.connect=function(destination,...rest){
     if(this instanceof AudioBufferSourceNode&&destination instanceof GainNode){
       const analyser=this.context.createAnalyser()
       connect.call(destination,analyser)
       const record={phase:wu.phase,clip:wu.intro,duration:this.buffer.duration,peak:0}
       window.samples.push(record)
       const data=new Float32Array(analyser.fftSize)
       const start=performance.now()
       function sample(){
         analyser.getFloatTimeDomainData(data)
         for(const v of data)record.peak=Math.max(record.peak,Math.abs(v))
         if(record.peak>.001&&!record.onset)record.onset=Math.round(performance.now()-start)
         if(performance.now()-start<4600&&record.phase===wu.phase&&record.clip===wu.intro)requestAnimationFrame(sample)
       }
       sample()
     }
     return connect.call(this,destination,...rest)
   }
 })
await page.locator('nav button').nth(position).click()
let value=()=>page.locator('#progress').getAttribute('aria-valuenow')
let rage=()=>page.locator('#anger').getAttribute('aria-valuenow')
async function drag(x,y,x2,shotName,stepMs=0){
let [a,h,z]=await page.evaluate(([x,y,x2])=>{let m=document.querySelector('#pet').getScreenCTM();return [x*m.a+m.e,y*m.d+m.f,x2*m.a+m.e]},[x,y,x2])
if(mobile){
// Queue a short touch stroke without waiting a full browser frame per point.
const moves=[]
for(let j=0;j<=9;j++){moves.push(c.send('Input.dispatchTouchEvent',{type:j===0?'touchStart':j===9?'touchEnd':'touchMove',touchPoints:j===9?[]:[{x:a+(z-a)*j/8,y:h}]}))
if(i!==4)await moves[j]
if(stepMs&&j<8)await wait(stepMs)
if(j===7&&shotName){await Promise.all(moves);await shot(shotName)}
}
await Promise.all(moves)
if(await page.locator('#hand').isVisible())throw Error('touch hand stuck')
}else{await page.mouse.move(a,h);await page.mouse.down();for(let j=1;j<=8;j++){if(stepMs)await wait(stepMs);await page.mouse.move(a+(z-a)*j/8,h)};if(shotName)await shot(shotName);await page.mouse.up()}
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
 await drag(x-18,y,x+18,null,75)
}
if(i===3&&!mobile)await shot('turtle')
if(i===8){
 assert(await page.locator('h1').innerText()==='老吴'&&await page.locator('#latin').innerText()==='Nooooo','name')
 assert(await rage()==='99'&&await page.locator('#score').innerText()==='99','starting anger')
 await shot(mobile?'nooooo-phone':'nooooo')
}
await drag(40,300,90)
assert(await visible()===(i===8)&&await rage()===(i===8?'99':'0')&&await value()==='0','initial state')
if(i===1||i===3){
 const bad=async()=>{
   if(i===1)return drag(240,327,302)
   const fold=await page.evaluate(()=>withdrawal)
   return drag(260+fold*38,285+fold*6,328)
 }
 if(i===1){
   await drag(410,313,453,null,35)
   assert(+await value()>0,'tail')
   await reset()
   await drag(180,155,286,mobile?'touch':'drag',70)
   assert(+await value()>0,'head')
 }else{
   await drag(285,185,381)
   assert(await value()=='0'&&!(await visible()),'shell neutral')
   await drag(150,229,220,null,60)
   assert(+await value()>0,'neck')
   await good()
   await wait(400)
   if(!mobile)await shot('turtle-neck')
 }
 for(let j=0;j<5&&+await value()<27;j++)await good()
 let before=+await value()
 await bad()
 assert(+await value()<before&&+await value()>0&&!(await visible()),'heart first')
 for(let j=0;j<8&&await rage()==='0';j++)await bad()
 assert(+await rage()>0&&await value()=='0'&&await visible(),'cross zero')
 let sour=+await rage()
 await good()
 assert(+await rage()<sour,'soothe')
 await reset()
 for(let j=0;j<24&&await rage()!='100';j++){
   await bad()
   if(i===3)await wait(220)
   if(i===3&&!mobile&&j===2)await shot('turtle-tuck')
 }
 await page.locator('#retry').waitFor({state:'visible',timeout:1500})
 await wait(1200)
 if(i===3){await shot(mobile?'phone-shell':'shell')}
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
if(i===8){
 const press=async(x,y)=>{
   const pt=await page.evaluate(([x,y])=>{const m=pet.getScreenCTM();return {x:m.e+m.a*x,y:m.f+m.d*y}},[x,y])
   if(mobile)await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[pt]})
   else {await page.mouse.move(pt.x,pt.y);await page.mouse.down()}
 }
 const up=()=>mobile?c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]}):page.mouse.up()
 const phase=name=>page.waitForFunction(n=>wu.phase===n,name,{timeout:5500})
 const marks=()=>page.locator('#wounds').getAttribute('data-marks')
 assert(await page.evaluate(()=>wu.phase==='intro'),'intro on selection')
 await press(104,146);await up()
 assert(await value()==='0'&&await marks()==='0','intro lock')
 const freshChew=()=>page.waitForFunction(()=>wu.phase==='chew'&&performance.now()-wu.since<1450,null,{timeout:13000})
 await freshChew()
 const total=()=>page.evaluate(()=>scores[8]>0?4000+scores[8]*5000:4000*(1-anger[8]/.99))
 const posture=alert=>page.evaluate(a=>angry===a&&document.querySelector('#hint').dataset.alert===String(a)&&
   Math.abs(target(0).spine.angle-12-16*anger[8])<.01,alert)
 assert(await posture(false)&&await rage()==='99','safe before first score')
 if(mobile)await shot('wu-safe')
 await phase('growl')
 assert(await posture(true),'idle warning')
 if(mobile)await shot('wu-danger')
 await phase('chew')
 assert(await posture(false),'idle recovery')
 await page.click('#hint')
 const checkSpine=async()=>assert(await page.evaluate(()=>{
   const s=target(0).spine,a=s.angle*Math.PI/180
   for(let u=-s.rx;u<=s.rx;u+=3)for(let v=-s.ry;v<=s.ry;v+=3){
     if((u/s.rx)**2+(v/s.ry)**2>=1)continue
     if(pet3D.hit(s.x+u*Math.cos(a)-v*Math.sin(a),s.y+u*Math.sin(a)+v*Math.cos(a))?.sign!==1)return false
   }
   return pet3D.hit(447,145)?.sign===1&&pet3D.hit(490,200)?.sign===-1&&pet3D.hit(456,238)?.sign===-1
 }),'spine accepts touch, thigh rejects it')
 await checkSpine()
 if(!mobile)await shot('hint8')
 if(mobile)await shot('wu-chew')
 await press(104,146);await wait(150)
 assert(await page.evaluate(()=>wu.petting&&!angry&&scores[8]===0&&anger[8]<.99&&Math.abs(target(0).spine.angle-12-16*anger[8])<.01),'anger and back change during first contact')
 if(mobile)await shot('wu-first-contact')
 await up()
 const head=await total()
 assert(head>0&&head<400,'quick head tap')
 await wait(550)
 assert(+await rage()>0&&+await rage()<99&&+await value()===0,'anger falls before affection')
 assert(await posture(false),'back follows remaining anger')
 if(mobile)await shot('wu-calm')
 await checkSpine()
 assert(await page.evaluate(()=>{
   const h=target(0)
   for(let dx=-h.rx;dx<=h.rx;dx+=4)for(let dy=-h.ry;dy<=h.ry;dy+=4){
     if((dx/h.rx)**2+(dy/h.ry)**2<=1&&pet3D.hit(h.x+dx,h.y+dy)?.sign!==1)return false
   }
   return pet3D.hit(300,160)?.sign===-1
 }),'head hint and body')
 for(const [x,y] of [[48,110],[140,81]]){
   await freshChew()
   const before=await total()
   await press(x,y);await wait(150);await up()
   assert(await total()>before,'ear '+x)
 }
 await freshChew()
 const ears=await total()
 await page.waitForFunction(()=>wu.phase==='chew'&&performance.now()-wu.since>=3300)
 await press(447,145);await wait(1250)
 assert(await page.evaluate(()=>wu.petting&&wu.phase==='chew'),'safe touch through idle deadline')
 await up()
 let both=await total()
 assert(both-ears>=1200&&both-ears<=1500,'tail root')
 await wait(1550)
 assert(await posture(false)&&await page.evaluate(()=>wu.phase==='chew'),'calm after late release')
 if(mobile)await shot('wu-after-release')
 await press(490,200);await phase('growl');await up()
 assert(await total()===both&&await marks()==='0','old thigh target should not score')
 // The idle warning must start with no contact at all.
 await phase('growl')
 if(mobile)await shot('wu-warning')
 await press(104,146);await wait(800)
 assert(await page.evaluate(()=>wu.phase==='growl')&&await marks()==='0','new contact has release time')
 await up();await phase('chew')
 assert(await total()===both,'warning touch cannot earn points')
 await freshChew()
 await press(104,146);await phase('growl')
 await wait(800);await up();await phase('chew')
 assert(Math.abs(await total()-both-1500)<.01&&await marks()==='0','long touch keeps only safe time')
 both=await total()
 for(let n=1;n<=3;n++){
   await phase('growl')
   await press(104,146)
   await phase('hiss')
   if(mobile&&n===1){await wait(85);await shot('wu-paw')}
   await page.waitForFunction(n=>wu.marks===n,n,{timeout:1600})
   if(mobile&&n===2)await shot('wu-impact')
   await phase(n===3?'quiet':'chew')
   assert(+await marks()===n&&await total()===both,'warning lock and one mark per press')
   assert(await page.locator('#retry').isVisible()===(n===3),'third strike')
   if(mobile&&n===3)await shot('wu-loss')
   await up()
 }
 const samples=await page.evaluate(()=>window.samples)
 console.log(samples)
 const intro=samples.filter(r=>r.phase==='intro'&&r.peak>.001).map(r=>r.duration.toFixed(2))
 assert(intro.join(',')==='4.41,2.08,1.71','audible intro sequence')
 for(const name of ['growl','chew','hiss'])assert(samples.some(r=>r.phase===name&&r.peak>.001),name+' silent')
 await page.click('#retry')
 assert(await marks()==='0'&&await rage()==='99'&&await value()==='0','retry')
 await freshChew()
 for(let n=0;n<30&&await value()!=='100';n++){
   await phase('chew')
   const prev=await total()
   await press(447,145);await wait(820)
   assert(await total()>prev,'live progress before release')
   if(n===1||n===2||n===4){
     assert(await posture(false)&&await page.evaluate(()=>wu.petting&&pointer!==null&&pet.innerHTML.includes('ff6266')),'heart and back while held')
     if(mobile)await shot('wu-live-'+n)
   }
   if(n===4)assert(+await value()>0&&+await rage()===0,'live affection before release')
   await wait(110);await up()
   const gain=await total()-prev
   if(n===1||n===2||n===4){
     await wait(550)
     assert(await posture(false),'back matches meter')
     await checkSpine()
     assert(n===4?+await value()>0&&+await rage()===0:+await rage()>0&&+await value()===0,'anger then affection')
     if(mobile)await shot('wu-step-'+n)
   }
   assert(gain>0&&gain<=1500,'chew score')
 }
}
if(i>=5&&i!==8){
 const bad=[[325,310,375],[195,305,341],[246,125,355],null,[255,120,331]][i-5]
 await page.locator('#hint').click()
 await page.waitForSelector('.effect ellipse')
 if(!mobile)await shot('hint'+i)
 await drag(...bad)
 assert(+await rage()>0,'disliked part')
 const before=+await rage()
 await good()
 assert(+await rage()<before,'soothe new pet')
 for(let k=0;k<30&&!await page.locator('#retry').isVisible();k++)await drag(...bad)
 assert(await page.locator('#retry').isVisible(),'retry new pet')
 await page.locator('#retry').click()
 assert(await rage()==='0'&&await value()==='0','reset new pet')
}
if(i===0){
 for(const path of [[189,330,248],[265,265,340],[105,149,175]]){
   const before=+await value()
   await drag(...path,null,40)
   assert(+await value()>before&&!(await visible()),'dog')
 }
}
if(i===2){
 await drag(140,135,228)
 assert(await rage()=='0'&&await value()=='0'&&!(await visible()),'raven')
}
if(i===4){
 await good()
 const first=await value()
 assert(+first>0&&+first<=20,'first pet')
 await good()
 assert(await value()===first,'rest lock')
 if(!mobile)await shot('eel-rest')
 await wait(1600)
 const [x,y]=await page.evaluate(()=>{const {x,y}=target(performance.now()/1000),m=document.querySelector('#pet').getScreenCTM();return [x*m.a+m.e,y*m.d+m.f]})
 if(mobile)await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]})
 else{await page.mouse.move(x,y);await page.mouse.down()}
 await wait(750)
 assert(+await value()>+first&&await rage()==='0','live eel gain')
 await wait(1350)
 assert(+await rage()>0&&await value()=='0','one second limit')
 if(!mobile)await shot('eel-shy')
 if(mobile)await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
 else await page.mouse.up()
 await reset()
}
for(let j=0;j<20&&await value()!='100';j++){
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
if(process.env.QA_FROM){
 if(errors.length)throw errors[0]
 await page.close()
 continue
}
if(onlyWu){
 await page.click('#hint')
 await page.click('#reset')
 if(await page.locator('#score').innerText()!=='99')throw Error('replay anger')
 if(errors.length)throw errors[0]
 await page.close()
 continue
}
await page.click('#action')
if(!/挑战成绩.*9\/9/.test(await page.locator('h2').innerText()))throw Error('summary')
await page.click('#dismiss')
await page.click('#roster')
await page.locator('nav button').first().click()
await page.click('#hint')
await page.locator('#reset').click()
await page.click('#roster')
if(await page.locator('nav .done').count()!=8)throw Error('reset')
if(errors.length)throw errors[0]
await page.close()
}
}finally{await b.close()}
})()
