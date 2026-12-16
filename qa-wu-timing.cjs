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
 wu.tick(0)
 assert.equal(wu.phase,'chew')
 return {wu,earned:()=>earned}
}
function touch(wu,t,sign=1){
 assert(wu.down(t))
 wu.contact({sign},t)
}
// Waiting alone must cycle both ways, even on mute and before scoring.
{
 const {wu,earned}=scenario()
 for(let cycle=0;cycle<5;cycle++){
   const start=wu.since
   wu.tick(start+3499)
   assert.equal(wu.alert,false)
   wu.tick(start+4500)
   assert.equal(wu.phase,'growl')
   assert.equal(wu.alert,true)
   wu.tick(start+7901)
   assert.equal(wu.phase,'chew')
 }
 assert.equal(earned(),0)
 assert.equal(wu.marks,0)
}
// Include a late input before a new frame has presented the warning.
for(const t of [3499,3500,4501]){
 const {wu,earned}=scenario()
 touch(wu,t)
 wu.tick(t+1500)
 assert.equal(wu.phase,'chew')
 wu.up(t+1500)
 assert.equal(earned(),1500)
 wu.tick(t+3499)
 assert.equal(wu.phase,'chew')
 assert.equal(wu.alert,false)
 wu.tick(t+3500)
 assert.equal(wu.phase,'growl')
 assert.equal(wu.marks,0)
}
{
 const {wu,earned}=scenario()
 touch(wu,2600)
 wu.contact({sign:-1},2900)
 wu.tick(3600)
 assert.equal(earned(),300)
 assert.equal(wu.phase,'chew')
 wu.contact({sign:1},3700)
 wu.tick(4000)
 assert.equal(earned(),600)
 wu.tick(3990)
 assert.equal(earned(),600)
 wu.up(4100)
 assert.equal(earned(),700)
 touch(wu,4101)
 wu.contact({sign:1},5600)
 wu.tick(5602)
 assert.equal(wu.phase,'growl')
 wu.up(6702)
 assert.equal(wu.marks,0)
}
for(const mode of ['wrong','long','during warning']){
 const {wu,earned}=scenario()
 if(mode==='during warning')wu.tick(4500)
 const t=mode==='during warning'?6700:1400
 touch(wu,t,mode==='wrong'?-1:1)
 const warning=t+(mode==='long'?1501:0)
 wu.tick(warning)
 assert.equal(wu.phase,'growl')
 wu.contact({sign:1},warning+1150)
 wu.up(warning+1199)
 assert.equal(wu.phase,'chew')
 assert.equal(earned(),mode==='long'?1500:0)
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
// Use valid strokes, crossing 4 seconds with carried-over contact, then reaching 9.
for(const split of [[1500,1500,999,1,1],[1200,1200,1200,401]]){
 const {wu,earned}=scenario()
 let now=0
 for(const ms of [...split,1500,1500,1500,498,1]){
   touch(wu,now)
   const before=earned()
   wu.tick(now+ms)
   assert.equal(earned(),before+ms)
   wu.up(now+ms)
   assert.equal(earned(),before+ms)
   now+=ms+100
   const {rage,affection}=api.exports.wuMood(earned(),.99)
   if(earned()===3999)assert(rage>0)
   if(earned()<=4000)assert.equal(affection,0)
   if(earned()>=4000)assert.equal(rage,0)
   if(earned()===4001)assert.equal(affection,.0002)
   if(earned()===8999)assert.equal(affection,.9998)
 }
 assert.equal(earned(),9000)
 assert.deepEqual(api.exports.wuMood(earned(),.99),{rage:0,affection:1})
}
assert.equal(api.exports.wuMood(2000,.99).rage,.495)
assert.equal(api.exports.wuMood(6500,.99).affection,.5)
console.log('Wu timing boundaries passed')
