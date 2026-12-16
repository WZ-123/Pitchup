const { chromium, webkit } = require('playwright')
const assert = require('node:assert/strict')
const sizes = [[320,480],[360,640],[375,667],[390,844],[412,915],[430,932],
  [540,540],[768,1024],[1024,768],[568,320],[667,375],[844,390],[932,430]]

async function check(engine) {
  const browser = await engine.launch({headless:true, args:engine===chromium?['--mute-audio']:[]})
  try {
    const page = await browser.newPage({hasTouch:true,isMobile:true})
    const errors = []
    page.on('pageerror', e=>errors.push(e.message))
    await page.goto(process.env.QA_URL || 'http://127.0.0.1:5173/dist/')
    for(const [width,height] of sizes) {
      await page.setViewportSize({width,height})
      await page.waitForTimeout(250)
      const issues = await page.evaluate(()=>{
        const problems = []
        const box = selector=>document.querySelector(selector).getBoundingClientRect()
        const stage = box('main')
        for(const el of document.querySelectorAll('header button,nav button,nav svg,.gauge:not([hidden]) svg')){
          const r = el.getBoundingClientRect()
          if(Math.abs(r.width-r.height)>.5 || r.width<20 || r.left<0 || r.right>stage.width ||
            r.top<0 || r.bottom>stage.height) problems.push(el.outerHTML.slice(0,55))
        }
        const pet=box('#animal')
        if(pet.bottom>=box('nav').top || pet.top<=box('#meter').bottom ||
           pet.left<0 || pet.right>stage.width) problems.push('animal outside play area')
        const logo=box('.logo'), heart=box('#meter svg')
        if(logo.right>heart.left && logo.bottom>heart.top) problems.push('logo overlaps heart')
        return problems
      })
      assert.deepEqual(issues,[],engine.name()+' '+width+'x'+height+' '+issues)
      if(engine===webkit && [320,390,568,768].includes(width))
        await page.screenshot({path:'qa-screenshots/webkit-'+width+'.png'})
    }
    assert.deepEqual(errors,[])
    console.log(engine.name(),sizes.length,'sizes passed')
  } finally {await browser.close()}
}
;(async()=>{for(const engine of [webkit,chromium])await check(engine)})()
