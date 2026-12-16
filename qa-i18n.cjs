const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
const url=process.env.QA_URL||pathToFileURL(require('node:path').resolve('dist/index.html')).href
const cases={'zh-CN':'小狗','zh-TW':'小狗',en:'Puppy',fr:'Chiot',de:'Welpe',es:'Cachorro',ja:'子犬',ru:'Щенок'}
async function main(){
 const browser=await chromium.launch({headless:true,args:['--mute-audio','--enable-unsafe-swiftshader']})
 try{
 const p=await browser.newPage({locale:'zh-HK',viewport:{width:390,height:844},hasTouch:true})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 const lang=()=>p.locator('html').getAttribute('lang')
 const change=async code=>{
   await p.click('#language')
   await p.click('.languages button[value="'+code+'"]')
 }
 const prefer=tags=>p.evaluate(tags=>{
   Object.defineProperty(navigator,'languages',{configurable:true,value:tags})
   dispatchEvent(new Event('languagechange'))
 },tags)
 const shot=name=>p.screenshot({path:'qa-screenshots/i18n-'+name+'.png'})
 await p.goto(url)
 await p.waitForFunction(()=>animals.length===10,null,{timeout:10000})
 assert.equal(await lang(),'zh-TW')
 await p.click('#language')
 const ja=await p.locator('.languages [value=ja]').boundingBox()
 const ru=await p.locator('.languages [value=ru]').boundingBox()
 assert(ja.y===ru.y&&ja.x<ru.x&&Math.abs(ja.width-ru.width)<1)
 await shot('menu')
 await p.click('#dismiss')
 await p.click('#audio')
 for(const [code,name] of Object.entries(cases)){
   await change(code)
   assert.equal(await lang(),code)
   assert.equal(await p.innerText('h1'),name)
   await p.click('#roster')
   assert.equal(await p.locator('.gridlist button').count(),9)
   if(code==='fr')await shot('fr')
   if(code==='ru'){
     assert.match(await p.innerText('h2'),/^Животные/)
     await shot('ru-roster')
   }
   if(code==='ja'){
     assert.match(await p.innerText('h2'),/^動物図鑑/)
     assert.equal(await p.innerText('#action'),'チャレンジ開始')
     assert.equal(await p.innerText('#hint'),'好きなところをなでてね！')
     await shot('ja-roster')
   }
   await p.click('#dismiss')
   for(const [width,height] of [[320,480],[568,320],[390,844]]){
     await p.setViewportSize({width,height})
     await p.click('#roster')
     const overflow=await p.evaluate(()=>[...document.querySelectorAll('.gridlist button')].filter(b=>b.scrollWidth>b.clientWidth+1).map(b=>b.innerText))
     if(overflow.length)errors.push([code,width,overflow])
     await p.click('#dismiss')
     if(code==='fr'&&width===320){
       await p.click('#roster')
       await p.locator('.gridlist button').nth(6).click()
       await p.waitForTimeout(350)
       await shot('small')
     }
     const issues=await p.evaluate(()=>{
       const out=[]
       for(const i of playable){
         select(i)
         if($('.brand').getBoundingClientRect().right>$('#language').getBoundingClientRect().left)out.push([i,'brand'])
         if(i===8)hint.textContent=levelTip()
         for(const el of document.querySelectorAll('header,.identity,#hint,.caption,#action')){
           const r=el.getBoundingClientRect()
           if(el.scrollWidth>el.clientWidth+1||r.left<0||r.right>innerWidth+1||r.bottom>innerHeight+1)out.push([i,el.id||el.className||el.tagName])
         }
       }
       select(0)
       return out
     })
     if(issues.length)errors.push([code,width,issues])
   }
 }
 await p.click('#next')
 await p.click('#action')
 await p.evaluate(()=>{scores[index]=.37;update()})
 await change('de')
 assert.deepEqual(await p.evaluate(()=>[index,playing,scores[index],sound]),[1,true,.37,false])
 await p.click('#action')
 assert.equal(await p.innerText('h2'),'Pause')
 await p.click('#resume')
 await p.evaluate(()=>{scores[index]=1;update()})
 await p.click('#hint')
 assert.equal(await p.innerText('h2'),'Level geschafft')
 await p.click('#back')
 await p.click('#action')
 await p.evaluate(()=>{select(3);anger[index]=1;update()})
 await change('fr')
 assert.equal(await p.innerText('#retry'),'Réessayer')
 await p.click('#retry')
 assert.equal(await p.innerText('#score'),'0')
 await change('de')
 await p.reload()
 await p.waitForFunction(()=>animals.length===10)
 assert.equal(await lang(),'de')
 await prefer(['fr-CA'])
 assert.equal(await lang(),'de')
 await change('auto')
 assert.equal(await lang(),'fr')
 await p.click('#roster')
 await prefer(['it','es-MX'])
 assert.equal(await p.innerText('h2').then(s=>s.split(' ')[0]),'Animales')
 await p.click('#dismiss')
 for(const [tag,expected] of Object.entries({'zh-Hant':'zh-TW','zh-Hans-HK':'zh-CN','en-GB':'en','de-AT':'de','it':'zh-CN'})){
   await prefer([tag])
   assert.equal(await lang(),expected)
 }
 await prefer(['ru-RU'])
 assert.equal(await lang(),'ru')
 assert.equal(await p.innerText('#action'),'Начать')
 await shot('ru')
 await prefer(['ja-JP'])
 assert.equal(await lang(),'ja')
 await change('en')
 await change('ja')
 await p.reload()
 await p.waitForFunction(()=>animals.length===10)
 assert.equal(await lang(),'ja')
 await shot('ja')
 await change('es')
 await p.click('#audio')
 await p.click('#roster')
 await p.locator('.gridlist button').nth(6).click()
 await p.waitForTimeout(450)
 await shot('es')
 assert.deepEqual(errors,[])
 console.log('Eight languages, nine levels, browser preferences and persistence passed')
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1})
