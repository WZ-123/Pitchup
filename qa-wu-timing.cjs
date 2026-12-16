// Run with node qa-wu-timing.cjs. Use real clip durations and a silent clock.
const assert=require('node:assert/strict')
const {outputFiles}=require('esbuild').buildSync({
 entryPoints:['wu.js'],bundle:true,write:false,platform:'node',loader:{'.wav':'binary'}
})
const api={}
new Function('module',outputFiles[0].text)(api)
function scenario(){
 let earned=0
 const wu=api.exports.createWu({audio:()=>null,refresh(){},earn(t,ms){earned+=ms}})
 wu.react('chew',0)
 wu.tick(1499)
 assert.equal(wu.phase,'chew')
 return {wu,earned:()=>earned}
}
function touch(wu,t,sign=1){
 assert(wu.down(t))
 wu.contact({sign},t)
}
// The timer has expired but no frame has presented the next phase yet.
for(const t of [1499,1500,2600]){
 const {wu,earned}=scenario()
 touch(wu,t)
 wu.tick(t+699)
 assert.equal(wu.phase,'chew')
 wu.up(t+699)
 assert.equal(earned(),699)
 assert.equal(wu.marks,0)
}
for(const mode of ['wrong','long','during warning']){
 const {wu,earned}=scenario()
 if(mode==='during warning')wu.tick(2600)
 const t=mode==='during warning'?4800:1400
 touch(wu,t,mode==='wrong'?-1:1)
 const warning=t+(mode==='long'?700:0)
 wu.tick(warning)
 assert.equal(wu.phase,'growl')
 wu.contact({sign:1},warning+1150)
 wu.up(warning+1199)
 assert.equal(wu.phase,'chew')
 assert.equal(earned(),0)
 assert.equal(wu.marks,0)
}
const {wu}=scenario()
touch(wu,100,-1)
wu.contact({sign:-1},1299)
assert.equal(wu.phase,'growl')
wu.tick(1300)
assert.equal(wu.phase,'hiss')
wu.tick(1560)
wu.tick(3000)
wu.contact({sign:-1},3001)
wu.up(3200)
assert.equal(wu.marks,1)
console.log('Wu timing boundaries passed')
