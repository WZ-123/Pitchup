import {chromium} from 'playwright-core'
import {writeFileSync} from 'node:fs'
export async function launch(){
 return chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--enable-unsafe-swiftshader']})
}
export async function mobile(browser,w=390,h=844,scale=2){
 const page=await browser.newPage({viewport:{width:w,height:h},deviceScaleFactor:scale,hasTouch:true,isMobile:true,reducedMotion:'reduce'})
 page.on('pageerror',e=>console.error(e))
 page.on('console',msg=>{if(msg.type()==='error')console.log(msg.text().slice(0,200))})
 await page.goto(new URL('./index.html',import.meta.url).href)
 await page.waitForTimeout(400)
 return page
}
if(process.argv[1].endsWith('inspect.mjs')){
const browser=await launch()
const page=await mobile(browser)
await page.screenshot({path:'preview.png'})
console.log(await page.evaluate(()=>[document.querySelector('#actor').innerHTML.slice(0,200),innerHeight,innerWidth]))
for(const key of ['Mouse','Kitten','Turtle','LongCat','Tiger','Gorilla','FinalBoss']){
 await page.waitForFunction(()=>document.querySelector('canvas')?.style.visibility==='',undefined,{timeout:3500})
 await page.waitForTimeout(150)
 const data=await page.evaluate(()=>document.querySelector('canvas').toDataURL('image/webp',.92))
 writeFileSync('assets/'+key+'.webp',Buffer.from(data.split(',')[1],'base64'))
 await page.locator('#next').click()
}
await browser.close()
}
