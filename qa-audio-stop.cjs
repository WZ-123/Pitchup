const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')

async function run(){
 const browser=await chromium.launch({headless:true,args:['--mute-audio','--enable-unsafe-swiftshader']})
 try{
  const page=await browser.newPage({hasTouch:true,viewport:{width:390,height:844}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.addInitScript(()=>{
   window.tracks=new Set()
   window.nodes=new Set()
   const play=HTMLMediaElement.prototype.play,start=AudioBufferSourceNode.prototype.start
   HTMLMediaElement.prototype.play=function(){tracks.add(this);return play.call(this)}
   AudioBufferSourceNode.prototype.start=function(...args){
    nodes.add(this)
    this.addEventListener('ended',()=>nodes.delete(this),{once:true})
    return start.apply(this,args)
   }
  })
  await page.goto(process.env.QA_URL||pathToFileURL('dist/index.html').href,{timeout:90000})
  await page.waitForFunction(()=>window.pet3D&&animals.length===10)
  const state=()=>page.evaluate(()=>({
   tracks:[...tracks].filter(a=>!a.paused&&!a.ended).length,
   loops:[...nodes].filter(n=>n.loop).length,
   voices:nodes.size
  }))
  const point=async i=>page.evaluate(i=>{
   select(i)
   const {x,y}=target(performance.now()/1000)
   const p=new DOMPoint(x,y).matrixTransform(pet.getScreenCTM())
   return {x:p.x,y:p.y}
  },i)
  const c=await page.context().newCDPSession(page)
  const touch=(type,p)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:p?[p]:[]})
  const order=await page.evaluate(()=>playable.filter(i=>i<8))
  for(const i of order){
   const p=await point(i)
   await touch('touchStart',p)
   if(i!==4)for(let j=1;j<=6;j++)await touch('touchMove',{...p,x:p.x+(j%2?7:-7)})
   await page.waitForTimeout(100)
   const during=await state()
   await touch('touchEnd')
   await page.waitForTimeout(750)
   const after=await state()
   console.log(i,{during,after})
   if([0,2,3,4,5].includes(i))assert.equal(during.tracks,1)
   if([0,1,2,7].includes(i))assert(during.voices>0)
   assert.equal(after.tracks,0)
   assert.equal(after.loops,0)
   if(during.voices){
    await page.waitForTimeout(1400)
    assert.deepEqual(await state(),{tracks:0,loops:0,voices:0})
   }
  }
  const dog=await point(0)
  await touch('touchStart',dog)
  await touch('touchMove',{...dog,x:dog.x+8})
  await touch('touchCancel')
  await page.waitForTimeout(500)
  assert.deepEqual(await state(),{tracks:0,loops:0,voices:0})
  for(const action of ['#audio','#roster','#next','#action']){
   const p=await point(0)
   await page.mouse.click(p.x,p.y)
   await page.mouse.click(p.x,p.y)
   assert.equal((await state()).tracks,1)
   await page.click(action)
   assert.equal((await state()).tracks,0)
   if(action==='#audio')await page.click('#audio')
   if(await page.locator('#dismiss').isVisible())await page.click('#dismiss')
  }
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
