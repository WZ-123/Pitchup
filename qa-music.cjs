const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')

async function main(){
 const browser=await chromium.launch({headless:true,args:['--mute-audio','--enable-unsafe-swiftshader']})
 try{
  for(const file of ['index.html','dist/index.html']){
   const page=await browser.newPage()
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   await page.addInitScript(()=>{
    window.tracks=[]
    const play=HTMLMediaElement.prototype.play
    HTMLMediaElement.prototype.play=function(){
     const result=play.call(this)
     if(this.src.includes('/Sound_track/')||this.src.startsWith('data:audio/wav'))
       result.then(()=>tracks.push(this.src.slice(0,150)),()=>tracks.push('failed'))
     return result
    }
   })
   await page.goto(process.env.QA_BASE?new URL(file,process.env.QA_BASE).href:pathToFileURL(file).href)
   await page.waitForFunction(()=>animals.length===10)
   for(const [i,folder] of [[0,'Flute'],[2,'Pipa'],[3,'Ocarina'],[4,file==='index.html'?'Maracas%20Cobra':'data:audio/wav']]){
    await page.click('#roster')
    await page.locator('nav button').nth(i).click()
    await page.waitForFunction(i=>index===i&&(i===3?modelTarget:document.querySelector('#animal')),i)
    const pt=await page.evaluate(()=>{
     const matrix=pet.getScreenCTM()
     const {x,y}=target(performance.now()/1000)
     tracks.length=0
     return new DOMPoint(x,y).matrixTransform(matrix).toJSON()
    })
    await page.mouse.click(pt.x,pt.y)
    await page.waitForFunction(()=>tracks.length>0,null,{timeout:5000})
    const played=await page.evaluate(()=>tracks)
    assert(played.some(t=>t.includes(folder)),JSON.stringify({file,folder,played}))
    console.log(file,folder,'OK')
   }
   assert.deepEqual(errors,[])
   await page.close()
  }
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
