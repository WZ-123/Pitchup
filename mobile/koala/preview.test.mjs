import {mkdirSync} from 'node:fs'
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
mkdirSync('../screens',{recursive:true})
const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{
const page=await browser.newPage({viewport:{width:390,height:780},hasTouch:true})
const errors=[]
page.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,130))})
await page.goto(new URL('Koala.html',import.meta.url).href)
await page.waitForSelector('[data-ready]',{timeout:6000})
await page.waitForTimeout(650)
await page.screenshot({path:'../screens/koala-phone.png'})
assert(await page.evaluate(()=>document.documentElement.scrollWidth===390))

const active=()=>page.locator('[data-k][aria-pressed=true]').innerText()
await page.touchscreen.tap(141,307)
assert.equal(await active(),'开心')
await page.touchscreen.tap(132,451)
assert.equal(await active(),'惊讶')
await page.locator('#tree').tap()
assert.equal(await page.locator('#tree').getAttribute('aria-pressed'),'false')
await page.locator('#reset').tap()
assert.equal(await active(),'默认')
assert.equal(await page.locator('#tree').getAttribute('aria-pressed'),'true')
for (const label of ['眨眼','惊讶','生气','开心']){
 await page.getByRole('button',{name:label}).tap()
 await page.waitForTimeout(160)
 assert.equal(await active(),label)
}
await page.setViewportSize({width:1024,height:720})
await page.waitForTimeout(1050)
await page.screenshot({path:'../screens/koala-desktop.png'})
console.log(errors)
assert.equal(errors.length,0)
}finally{await browser.close()}
