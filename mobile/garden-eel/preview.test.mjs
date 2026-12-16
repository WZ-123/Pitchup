import {mkdirSync} from 'node:fs'
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
mkdirSync('inspection',{recursive:true})
const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{
const page=await browser.newPage({viewport:{width:390,height:780},hasTouch:true})
const errors=[]
page.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,130))})
await page.goto(new URL('GardenEel.html',import.meta.url).href)
await page.waitForSelector('[data-ready]',{timeout:6000})
await page.waitForTimeout(650)
await page.screenshot({path:'inspection/phone.png'})
assert(await page.evaluate(()=>document.documentElement.scrollWidth===390))
await page.touchscreen.tap(185,201)
assert.equal(await page.locator('[aria-pressed=true]').innerText(),'开心')
await page.touchscreen.tap(159,508)
assert.equal(await page.locator('[aria-pressed=true]').innerText(),'探头')
await page.touchscreen.tap(158,512)
assert.equal(await page.locator('[aria-pressed=true]').innerText(),'默认')
for (const label of ['眨眼','开心','惊讶','生气','躲藏']){
 const opt=page.getByRole('button',{name:label})
 await opt.tap()
 await page.waitForTimeout(150)
}
await page.waitForTimeout(1000)
await page.screenshot({path:'inspection/tuck.png'})
await page.getByRole('button',{name:'探头'}).tap()
await page.setViewportSize({width:1024,height:720})
await page.waitForTimeout(1050)
await page.screenshot({path:'inspection/desktop.png'})
console.log(errors)
assert.equal(errors.length,0)
}finally{await browser.close()}
