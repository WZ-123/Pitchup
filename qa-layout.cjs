const { chromium, webkit } = require('playwright')
const assert = require('node:assert/strict')
const sizes = [[320,480],[360,640],[375,667],[390,844],[412,915],[430,932],
  [540,540],[768,1024],[1024,768],[568,320],[667,375],[844,390],[932,430]]

async function check(engine) {
  const browser = await engine.launch({headless:true, args:engine===chromium?['--mute-audio','--enable-unsafe-swiftshader']:[]})
  try {
    const page = await browser.newPage({hasTouch:true,isMobile:true})
    const errors = []
    page.on('pageerror', e=>errors.push(e.message))
    await page.goto(process.env.QA_URL || 'http://127.0.0.1:5173/dist/')
    const supports3D=await page.evaluate(()=>!!document.createElement('canvas').getContext('webgl2'))
    if(supports3D)await page.waitForFunction(()=>animals.length===10,null,{timeout:5000})
    console.log(engine.name(),supports3D?'3D':'SVG fallback')
    for(const [width,height] of sizes) {
      await page.setViewportSize({width,height})
      await page.waitForTimeout(250)
      const issues = await page.evaluate(()=>{
        const problems = []
        const box = selector=>document.querySelector(selector).getBoundingClientRect()
        const stage = box('#stage')
        for(const el of document.querySelectorAll('header button,.identity button')){
          const r = el.getBoundingClientRect()
          if(Math.abs(r.width-r.height)>.5 || r.width<20 || r.left<0 || r.right>innerWidth ||
            r.top<0 || r.bottom>innerHeight) problems.push(el.outerHTML.slice(0,55))
        }
        let pet
        if(document.querySelector('#model').hidden)pet=box('#animal')
        else{
          // Measure the visible pixels, not the transparent canvas margins.
          const canvas=document.querySelector('#model'),rect=box('#model')
          const {width:w,height:h}=canvas
          const copy=document.createElement('canvas')
          copy.width=w;copy.height=h
          const ctx=copy.getContext('2d')
          render(performance.now())
          ctx.drawImage(canvas,0,0)
          const pixels=ctx.getImageData(0,0,w,h).data
          let x0=w,y0=h,x1=0,y1=0
          for(let j=0;j<w*h;j++){
            if(pixels[4*j+3]<128)continue
            x0=Math.min(x0,j%w);x1=Math.max(x1,j%w)
            y0=Math.min(y0,Math.floor(j/w));y1=Math.max(y1,Math.floor(j/w))
          }
          if(x1<=x0||y1<=y0)problems.push('blank model')
          pet={left:rect.left+rect.width*x0/w,right:rect.left+rect.width*x1/w,
               top:rect.top+rect.height*y0/h,bottom:rect.top+rect.height*y1/h}
        }
        if(pet.bottom>=box('#hint').top || pet.top<=stage.top ||
           pet.left<stage.left || pet.right>stage.right) problems.push('animal outside play area')
        if(box('.brand').right>box('#language').left||box('#action').bottom>innerHeight||
          box('#next').right>innerWidth)problems.push('controls overlap or outside viewport')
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
