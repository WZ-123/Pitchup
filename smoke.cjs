const {chromium}=require('playwright')
const {pathToFileURL}=require('node:url')
const assert=require('node:assert/strict')

async function main(){
 const browser=await chromium.launch({headless:true,args:['--mute-audio','--enable-unsafe-swiftshader']})
 try{
  for(const file of ['index.html','dist/index.html']){
   const page=await browser.newPage({viewport:{width:960,height:680}})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
   page.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
   await page.goto(process.env.QA_BASE?new URL(file,process.env.QA_BASE).href:pathToFileURL(file).href)
   await page.waitForFunction(()=>window.pet3D && animals.length===10)
   assert.deepEqual(await page.evaluate(()=>[maracasCobraTracks.length,maracasCobraTracks.every(t=>t.startsWith('data:'))]),[15,file.startsWith('dist/')])
   await page.click('#roster')
   assert.equal(await page.locator('nav button').count(),9)
   assert.equal(await page.locator('.caption label').isVisible(),false)
   await page.locator('nav button').nth(5).click()
   await page.click('#next')
   assert.equal(await page.innerText('#latin'),'RAJANG')
   assert.equal(await page.innerText('#number'),'07')
   await page.click('#prev')
   assert.equal(await page.innerText('#latin'),'MOUSE')
   await page.click('#roster')
   await page.locator('nav button').nth(1).click()
   await page.waitForFunction(()=>index===1 && modelTarget && !document.querySelector('#model').hidden)
   await page.click('#action')
   await page.waitForSelector('#action.playing')
   if(process.env.QA_SHOTS)await page.screenshot({path:process.env.QA_SHOTS+'/'+file.replace('/','-')+'.png'})
   assert.deepEqual(errors,[])
   console.log(file,'OK')
   await page.close()
  }
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
