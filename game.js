const $=s=>document.querySelector(s), pet=$('#pet')
const poly=(c,p)=>`<polygon fill="#${c}" stroke="#${c}" stroke-width=".55" points="${p}"/>`
const faces=s=>s.split('|').map(row=>poly(row.split(' ')[0],row.slice(7))).join('')
const group=(transform,body)=>`<g transform="${transform}">${body}</g>`
const dot=(x,y,r,c,ry=r)=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${ry}" fill="#${c}"/>`
const line=(d,c,w)=>`<path d="${d}" fill="none" stroke="#${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`
const move=(x,y,b)=>group(`translate(${x} ${y})`,b)
const rotate=(a,x,y,b)=>group(`rotate(${a} ${x} ${y})`,b)
const eye=(x,y,p,far=false)=>angry
 ? dot(x,y,8,'362837',7)+line(far?`M${x-10} ${y-11}l19 8`:`M${x-10} ${y-3}l19 -8`,'602d29',4)
 :p>.8?line(`M${x-8} ${y}q8 -9 16 0`,'362837',4):dot(x,y,9,'322735',11)+dot(x-3,y-4,3.3,'ffffff')
function tail(p,t,dog){
 let a=(dog?-63:-84)*p+Math.sin(t*(p?7:2))*(3+p*6)
 return rotate(a,413,240,faces('ce602e 398,224 456,235 510,258 550,247 569,254 560,282 510,295 452,279 405,260|f68b39 410,224 466,234 517,259 548,245 558,276 510,285 453,266|ffb04c 410,224 466,234 517,259 469,254|be5328 471,237 485,244 475,276|c4582b 493,248 504,253 498,282|fff3d5 518,258 548,245 565,245 574,258 560,282 529,290|e8cfad 518,258 560,282 529,290'))
}
function mammal(p,t,dog){
 let b=part('like',tail(p,t,dog))+faces('a54b29 195,232 257,258 230,336 179,336 173,324 190,310|b45a32 326,245 386,245 355,336 300,336 295,325 321,310|f38a37 156,188 217,146 311,166 383,157 434,183 455,239 424,310 425,340 358,340 373,280 264,286 251,338 193,340|ffb24b 211,149 311,166 383,157 434,183 345,207 249,206|ff9e36 250,206 345,207 308,262|d7642c 345,207 434,183 396,230|e77830 396,230 434,183 455,239|c35b2c 396,230 455,239 424,310 402,307|e67730 345,207 396,230 402,307 371,280|fff0ce 157,189 231,209 308,262 371,280 266,295 236,275 194,299|e7c49e 236,275 307,262 371,280 266,295|ffab45 203,235 262,224 271,266 251,330 218,325|e77a32 262,224 271,266 251,330 239,307|fff9e8 210,306 250,312 254,336 244,345 190,345 184,334 191,319|efd6b7 250,312 254,336 244,345 190,345 225,336|fff5da 380,307 424,310 430,338 414,345 355,345 350,333 358,320|e8c9a4 424,310 430,338 414,345 355,345 400,335')
 if(!dog)b+=faces('cb5c28 285,161 306,165 294,196|bb5229 319,165 344,162 333,199|cb5c28 356,161 375,158 365,188')
 let head=dog?poly('833e28','86,146 73,83 108,70 146,118'):faces('e97632 80,143 84,55 149,98|ffac49 84,55 149,98 112,111|fa9074 92,75 129,104 93,131')
 head+=faces('f89b3a 78,126 111,90 180,78 230,118 241,182 205,222 136,236 87,209 61,174|ffbd57 78,126 111,90 180,78 158,127|ffaa42 158,127 180,78 230,118 241,182|e6762e 158,127 241,182 205,222|ffc65b 78,126 158,127 112,173|fff8e2 61,174 112,160 144,180 201,180 205,222 136,236 87,209|f4d9b6 87,209 139,212 205,222 136,236|fff3db 144,180 210,164 205,222')
 head+=dog?faces('89442e 168,99 218,84 257,114 253,176 232,211 199,199 185,147|b65b2f 168,99 218,84 257,114 209,132|67352a 209,132 257,114 253,176 232,211|fff1d6 43,167 114,158 139,192 105,215 58,205|eac6a4 58,205 139,192 105,215|352837 40,166 54,159 76,165 69,182 51,186'):faces('ffae47 150,119 218,49 224,145|d86631 218,49 224,145 205,132|f58870 171,117 209,70 205,132|ce6028 113,90 128,87 124,115|ce6028 138,85 152,82 139,111|ce6028 198,150 235,141 237,155|ce6028 206,166 239,162 240,176|ae5545 78,173 99,173 87,184')
 head+=eye(139,151,p)+eye(79,147,p,true)
 if(!dog)head+=line('M87 183q5 12 17 4M87 183q-3 9 -10 5','673a32',2.6)+line('M138 184l49 -6M138 192l47 8M66 183l-31 -6M66 191l-31 7','946040',1.7)
 else head+=line('M70 194q20 12 40 -3','603427',3)
 if(dog)b=b.replaceAll('f38a37','c07640').replaceAll('ffb24b','e99950').replaceAll('ff9e36','d98a49').replaceAll('e67730','bd673a').replaceAll('ffab45','e39452').replaceAll('f68b39','ba6035')
 return b+rotate((dog?12:6)*p+Math.sin(t*1.8)*1.5,192,194,part('like',head))
}
const part=(kind,body)=>`<g data-part="${kind}">${body}</g>`
function turtle(p,t){
 // The shell settles towards the ground while the feet slide under its rim.
 const r=withdrawal, close=Math.max(0,(r-.83)/.17)
 const sink=36*r, tuck=45*r+44*close
 const x=-47*p+116*r+25*close, y=-109*p+48*r+2*Math.sin(t*2)
 const foot=faces('584235 -32,2 31,4 23,51 8,73 -40,73 -45,62 -26,39|856043 -32,2 4,25 -26,39 -45,62|3f3432 4,25 31,4 23,51 8,73|b77d45 -31,45 -10,40 -18,54|ae7448 -39,58 -21,54 -28,65|e6b66b -44,65 -34,63 -49,74|ffcf83 -28,65 -18,63 -33,74|efba70 -12,66 -3,64 -16,74')
 let limbs=move(218+34*r,260-tuck,foot)+move(434-31*r,259-tuck,foot)
 limbs+=move(244+33*r,270-tuck,foot)+move(405-23*r,270-tuck,foot)
 limbs+=move(-73*r,-21*r,faces('6b4331 425,241 506,259 549,283 462,277|ab6b37 452,243 507,258 549,283 486,265'))
 let neck=poly('855333',`253,209 ${132+x},${179+y} ${98+x},${235+y} 192,289 251,287`)+poly('df9345',`${98+x},${235+y} 192,289 244,276 ${172+x},${225+y}`)
 const head=faces('a06536 72,183 112,157 156,162 188,201 164,234 103,247 61,219|c18b4b 72,183 112,157 156,162 131,182|714432 131,182 156,162 188,201 164,234|ffcc50 110,188 148,179 185,196 151,191 110,202|efab51 61,216 116,214 164,234 103,247 67,232|ffd87b 67,228 116,227 152,238 103,247')
 neck+=move(x,y,head+dot(108,197,14,'e8b747')+eye(108,197,p)+dot(75,206,3,'462c23')+line('M64 219q26 8 46 -3','633927',3))
 // Two hinged plastron plates lift to seal the front and rear openings.
 const plates=poly('492b26','309,277 354,277 346,304 335,308 323,304')+rotate(14*close,335,308,faces('492b26 183,269 337,278 337,308 221,300 183,284|bb7134 183,281 245,293 335,297 335,308 218,301'))+
 rotate(-13*close,335,308,faces('392624 335,278 488,264 483,284 443,300 335,308|87512b 335,297 443,291 483,279 443,300 335,308'))
 const shell=faces('422923 174,258 200,169 255,110 326,88 399,106 456,157 492,251 466,275 332,291 198,274|89502f 181,238 204,171 245,190 254,247|643922 205,165 258,112 293,143 248,184|a06335 264,110 326,91 382,105 364,136 298,137|844629 388,108 451,157 405,178 370,141|673421 408,185 455,164 486,239 389,249|90522c 252,190 298,144 365,144 402,184 380,249 262,249|ad6a37 252,190 298,144 365,144 324,181|713921 252,190 324,181 380,249 262,249|b47439 272,205 309,167 351,167 367,188 347,178 311,179|f0b443 225,142 260,106 324,85 395,102 434,134 388,112 324,98 263,116|f8c344 168,242 272,256 389,256 498,240 489,262 385,280 270,280 177,263|ffdf65 168,242 272,256 385,256 300,266 184,257|c98026 273,266 389,256 498,240 414,265 338,276')
 return move(0,sink,(r>=.999?'':part('avoid',limbs)+part('like',neck))+plates+shell)
}
function raven(p,t){
 let b=''
 for(let x of [268,335])b+=move(x,280,line('M0 0l-6 51 -40 8M-6 51l20 7M-6 51l-22 12','353146',8))
 const wag=10*p*Math.sin(2*Math.PI*4*t)*(.8+.2*Math.sin(5*t))
 b+=rotate(-48*p+wag,360,228,faces('27263c 349,195 546,279 512,315 331,260|414464 349,195 546,279 473,273|191c33 349,219 527,299 512,315'))
 b+=faces('232339 159,154 245,120 356,169 414,244 361,291 272,307 203,276 171,225|323550 171,225 245,120 272,307 203,276|474568 171,225 245,120 228,221 206,259|171b31 272,307 282,213 414,244 361,291')
 b+=rotate(-p*24,282,198,faces('343755 249,193 293,150 373,171 468,269 329,265 278,243|555d86 249,193 293,150 373,171 318,193|414666 249,193 318,193 373,171 354,220 278,243|20243e 278,243 354,220 468,269 329,265|262a49 373,171 468,269 354,220|62688d 318,193 373,171 354,220'))
 return b+rotate(11*p+Math.sin(t*2)*2,213,170,faces('282944 107,127 133,85 195,65 247,85 275,145 248,207 192,235 133,191|51577b 107,127 133,85 195,65 247,85 173,103|3e4569 173,103 247,85 275,145 234,177|191d32 107,127 173,103 234,177 192,235 133,191|16172a 128,119 66,135 31,171 117,186 162,155|555874 128,119 66,135 31,171 118,146 162,155|363956 31,171 162,155 117,180')+dot(172,129,14,'a3cde0')+eye(172,129,p))
}
function eelPose(p,t){
 const retract=Math.min(1,shy/.99)
 return {h:164+103*p-149*retract,reach:1-retract,sway:9*Math.sin(t*2)}
}
function eelSpine(u,{reach,sway}){
 return 314+reach*(-59*u+34*Math.sin(u*4)+sway*u)
}
function eel(p,t){
 const pose=eelPose(p,t),{h,reach}=pose
 let b='',spots='',x=314,y=347
 for(let i=1;i<=22;i++){
 let u=i/22,a=eelSpine(u,pose),v=347-h*u
 b+=poly('fff3ce',`${x-32},${y} ${x+32},${y} ${a+32},${v} ${a-32},${v}`)+poly('e2bb8b',`${x+6},${y} ${x+32},${y} ${a+32},${v} ${a+8},${v}`)
 if(i%3===0)spots+=dot(a-9,v,6,'593e39')+dot(a+18,v,4,'593e39')
 x=a;y=v
 }
 return (reach>0?b+spots:'')+move(x,y,faces('ffedc6 -32,7 -72,-6 -77,-38 -38,-58 4,-51 32,-25 32,7|fff9df -77,-38 -38,-58 4,-51 -24,-31|e1b787 4,-51 32,-25 32,7 9,8|efaa3d -32,5 -10,-13 9,8 8,22 -32,17')+dot(-33,-30,15,'ffbd34')+eye(-33,-30,p)+line('M-73 -16q14 5 20 -3','593e39',3)+dot(5,-26,5,'533936'))+'<g class="effect">'+faces('e7b574 217,351 268,326 322,340 361,324 416,351|ffdf99 217,351 268,326 310,351|ffefc2 310,351 361,324 416,351')+'</g>'
}
const animals=[
 ['小狗',(p,t)=>mammal(p,t,true),'23 38 240 240',209,133,48,55],
 ['小猫',mammal,'30 28 235 235',357,185,86,43],
 ['渡鸦',raven,'23 26 257 257',326,210,74,43],
 ['黄缘闭壳龟',turtle,'34 121 166 166',130,208,55,42],
 ['花园鳗',eel,'136 99 140 140',207,162,82,60]
]
const hand=$('#hand'), retry=$('#retry')
const scores=animals.map(()=>0), anger=animals.map(()=>0)
const initialAnger=animals.map(()=>0)
const fullPetMs=5000
let bossCuesPlayed=0
const angerMs=fullPetMs*360/275
// Suppress rounding error when a stroke is split across many samples.
const fraction=ms=>ms>=fullPetMs-1e-6?1:Math.max(0,ms/fullPetMs)
// Keep valid contact time across visits, including strokes crossing the anger boundary.
let wuElapsed=0
const wu=window.wuAudio.createWu({
 audio:()=>sound?context:null,
 refresh:update,
 earn(now,ms){
   if(ms<=0)return
   wuElapsed+=ms
   const mood=window.wuAudio.wuMood(wuElapsed,initialAnger[8])
   anger[8]=mood.rage
   scores[8]=mood.affection
   if(scores[8]===1){finish=now;showUntil=0;return true}
 }
})
const lost=()=>index===8?wu.lost:anger[index]===1
const finished=()=>scores[index]===1||lost()
let angry=false, irritatedUntil=0, withdrawal=0
const maracasCobraTracks=window.embeddedCobraTracks??Array.from({length:15},(_,i)=>
 `Sound_track/Maracas%20Cobra/maracas%20Cobra%20${String(i+1).padStart(2,'0')}.wav`
)
const petMusic={
 DOG:{folder:'Flute',prefix:'flute ',count:9,suffix:['curious','happy','surprised','complaining','sleepy','annoyed','requesting-food','scared','content']},
 MOUSE:{folder:'Battery',prefix:'battery ',count:30},
 TIGER:{folder:'Trompets',prefix:'trompets ',count:30},
 RAVEN:{folder:'Pipa',prefix:'pipa ',count:30},
 TURTLE:{folder:'Ocarina',prefix:'ocarina ',count:30}
}
let instrumentAudio,fadeTimer
function stopInstrument(){
 clearInterval(fadeTimer)
 if(!instrumentAudio)return
 instrumentAudio.pause()
 instrumentAudio=null
}
function fadeInstrument(){
 if(!instrumentAudio)return
 clearInterval(fadeTimer)
 const start=performance.now(),volume=instrumentAudio.volume
 fadeTimer=setInterval(()=>{
   const remaining=1-(performance.now()-start)/300
   if(remaining<=0||instrumentAudio.ended)stopInstrument()
   else instrumentAudio.volume=volume*remaining
 },25)
}
function playTrack(track){
 stopInstrument()
 const audio=new Audio(track)
 instrumentAudio=audio
 audio.volume=.65
 audio.play().catch(()=>{if(instrumentAudio===audio)stopInstrument()})
}
function playPetMusic(){
 playTrack(maracasCobraTracks[Math.floor(Math.random()*maracasCobraTracks.length)])
}
function playInstrumentTrack(instrument){
 const {folder,prefix,count,suffix}=instrument
 const number=String(Math.floor(Math.random()*count)+1).padStart(2,'0')
 const label=suffix?'-'+suffix[Number(number)-1]:''
 const track=`Sound_track/${encodeURIComponent(folder)}/${encodeURIComponent(prefix+number+label+'.wav')}`
 playTrack(track)
}
let eelStart=null, restUntil=0, lastTick=0, shy=0
let eelDragging=false, eelAnchor=null
const restTime=1500
function releaseEel(now){
 if(eelStart!==null)fadeInstrument()
 if(eelStart!==null)restUntil=(eelDragging?lastTick:now)+restTime
 eelStart=null
 eelAnchor=null
 eelDragging=false
}
// Keep the original penalties for disliked parts and eel overtime.
function adjust(deltaMs,now){
 const mood=scores[index]*fullPetMs-anger[index]*angerMs+deltaMs
 scores[index]=fraction(mood)
 if(index===9&&bossCuesPlayed<3&&mood+1e-6>=(bossCuesPlayed+1)*fullPetMs/4){
   if(sound)window.petSounds.bossCue(bossCuesPlayed,context)
   bossCuesPlayed++
 }
 anger[index]=Math.max(0,Math.min(1,-mood/angerMs))
 irritatedUntil=deltaMs<0?now+380:0
 if(finished()){
   fadeInstrument()
   finish=now;showUntil=0
   if(index===7&&lost())hideHand()
   if(index===9&&scores[index]===1){
     hideHand()
     if(sound)window.pet3D.playLaugh(context,0)
   }
 }
}
function tickEel(now,moving=false){
 if(index!==4||eelStart===null||finished()||now<=lastTick)return
 // macOS can keep the mouse button down after a three-finger drag stops.
 // Only movement confirms more contact after a mouse drag has started.
 if(eelDragging){
   if(now-lastTick>200){releaseEel(lastTick);return}
   if(!moving)return
 }
 const limit=eelStart+1000
 const gain=Math.min(now,limit)-lastTick
 const overtime=now-Math.max(lastTick,limit)
 lastTick=now
 if(gain>0)adjust(gain,now)
 if(overtime>0&&!finished())adjust(-overtime*.13*fullPetMs/275,now)
 if(gain>0||overtime>0)update()
}
function hideHand(){
 hand.hidden=true
 hand.classList.remove('pressing')
}
function moveHand(e){
 if(index===9&&scores[index]===1||index===7&&lost())return
 // The center of the palm follows the mouse. Lift the palm above a real finger.
 const offset=e.pointerType==='touch'?-26:0
 hand.style.transform=`translate(${e.clientX-38}px,${e.clientY-42+offset}px)`
 hand.hidden=false
}
let index=0, progress=0, showUntil=0, pointer=null, last, lastMoveAt, finish=0
const stage=$('#actor'),panel=$('#panel'),action=$('#action'),hint=$('#hint span')
// Keep model, sound and score IDs stable while skipping hidden levels.
const playable=[]
function adjacentLevel(step){
 return playable[(playable.indexOf(index)+step+playable.length)%playable.length]
}
const nav=document.createElement('nav')
nav.className='gridlist'
const svg=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>'
const tr=i18n.t
const levels=[
 ['dog','DOG',1,'lime',0],
 ['kitten','KITTEN',1,'blue',1],
 ['raven','RAVEN',2,'blue',4],
 ['turtle','TURTLE',2,'lime',2],
 ['eel','EEL',3,'blue',0],
 ['mouse','MOUSE',1,'lime',0],
 ['tiger','TIGER',2,'lime',4],
 ['rajang','RAJANG',3,'blue',5],
 ['wu','Nooooo',2,'blue',3],
 ['boss','NAIWA',3,'lime',6]
]
let playing=false,sound=true,context,note=0
function audioIcon(){
 $('#audio').innerHTML=svg(sound?'sound':'mute')
 $('#audio').setAttribute('aria-label',tr(sound?'mute':'unmute'))
}
function unlock(){
 if(!sound)return
 try{context??=new(window.AudioContext||window.webkitAudioContext)();if(context.state==='suspended')context.resume()}catch{}
}
function attackAge(ms){
 return index===7&&lost()&&finish?Math.max(0,(ms-finish)/1000):-1
}
function laughAge(ms){
 return index===9&&scores[index]===1&&finish?Math.max(0,(ms-finish)/1000):-1
}
$('#audio').onclick=()=>{
 sound=!sound;audioIcon();unlock()
 const age=laughAge(performance.now())
 if(!sound){stopTouchAudio();window.wuAudio.silence();window.pet3D?.stopLaugh();context?.suspend()}
 else if(index===7&&lost())window.petSounds.resumeAttack(context,attackAge(performance.now()))
 else if(index===8)wu.syncAudio(performance.now())
 else if(age>=0&&age<12)window.pet3D.playLaugh(context,age)
}
const keys=['C4','D4','E4','F4','G4','A4','B4','C5']
$('#progress').innerHTML='<i></i>'.repeat(20)
function stopTouchAudio(){
 stopInstrument()
 window.petSounds.stop(0)
}
function select(i){
 stopTouchAudio()
 wu.cancel()
 window.pet3D?.stopLaugh()
 releaseEel(performance.now())
 hideHand()
 index=i
 withdrawal=index===3?(anger[index]===1?1:anger[index]*.78):0
 shy=index===4?anger[4]:0
 irritatedUntil=showUntil=finish=0
 pointer=null;progress=scores[index];playing=false
 note=Math.floor(progress*7)
 refreshLevel()
 if(index===8&&!finished()){
   unlock()
   wu.enter(performance.now())
 }
 update();resize();render(performance.now())
}
const levelName=i=>tr(levels[i][0])
const levelTip=()=>tr(levels[index][0]+'Tip')
function refreshLevel(){
 const [key,label,diff,bg,id]=levels[index]
 const name=tr(key)
 $('#stage').dataset.id=id
 $('#stage').classList.toggle('wu',index===8)
 $('#app').style.setProperty('--bg','var(--'+bg+')')
 $('h1').textContent=name
 $('#latin').textContent=label
 $('#number').textContent=String(playable.indexOf(index)+1).padStart(2,'0')
 $('.level b').textContent='/ '+String(playable.length).padStart(2,'0')
 $('.difficulty span').textContent=tr(['','easy','medium','hard'][diff])
 document.querySelectorAll('.difficulty i').forEach((el,j)=>el.className=j<diff?'':'empty')
 $('#stage').setAttribute('aria-label',name+' '+levelTip())
}
function refreshLanguage(){
 document.title=tr('title')
 for(const id of ['language','roster','prev','next','dismiss'])$('#'+id).setAttribute('aria-label',tr(id))
 $('#language').title=tr('language')
 $('#progress').setAttribute('aria-label',tr('affection'))
 retry.textContent=tr('retry')
 audioIcon()
 Array.from(nav.children).forEach((btn,i)=>labelButton(btn,playable[i]))
 refreshLevel()
 update()
 if(panel.open)refreshPanel()
}
function languages(){
 const list=document.createElement('div')
 list.className='languages'
 for(const [code,name] of i18n.options()){
   const btn=document.createElement('button')
   btn.value=code
   if(code!=='auto')btn.lang=code
   btn.textContent=name
   btn.setAttribute('aria-pressed',String(code===i18n.preference))
   btn.onclick=()=>{
     panel.close()
     i18n.choose(code)
     refreshLanguage()
   }
   list.append(btn)
 }
 showPanel(tr('language'),list,languages)
}
$('#language').onclick=languages
window.addEventListener('languagechange',()=>{
 if(i18n.preference==='auto'){
   i18n.resolve()
   refreshLanguage()
 }
})
function update(){
 const p=scores[index],bad=anger[index],done=p===1
 const count=index===8?wu.marks:0
 if(wu.phase==='hiss'&&count>Number(hand.dataset.marks||0)){
   const frames=[[0,0],[-8,3],[7,-5],[-5,2],[3,-1],[0,0]]
   $('#app').animate(frames.map(([x,y])=>({left:x+'px',top:y+'px'})),240)
   $('#stage').animate([{boxShadow:'inset 0 0 80px 30px #f00029cc',filter:'brightness(1.23)'},{boxShadow:'inset 0 0 0 0 transparent',filter:'brightness(1)'}],320)
   hand.querySelector('svg').animate([{scale:'1.35',rotate:'-18deg'},{scale:'1',rotate:'0deg'}],280)
 }
 hand.dataset.marks=count
 $('#wounds').hidden=!count
 $('#wounds').dataset.marks=count
 $('#wounds').setAttribute('aria-label',tr('scratches')+' '+count+' / 3')
 const n=index===8&&bad?Math.max(1,Math.round(bad*100)):Math.floor((bad||p)*100)
 $('#score').value=n
 const angerLabel=tr(index===8?'rage':'irritation')
 $('.caption label').hidden=!(index===8&&bad)
 $('.caption label').textContent=bad?angerLabel:tr('affection')
 $('#anger').setAttribute('aria-label',angerLabel)
 $('#anger').hidden=!bad
 $('#anger').setAttribute('aria-valuenow',index===8&&bad?n:Math.round(bad*100))
 $('#progress').setAttribute('aria-valuenow',Math.floor(p*100))
 $('#progress').setAttribute('aria-hidden',String(!!bad))
 Array.from($('#progress').children).forEach((el,i)=>el.style.setProperty('--fill',Math.max(0,Math.min(1,n/5-i))*100+'%'))
 retry.hidden=!lost()
 action.hidden=!retry.hidden
 note=Math.floor(p*7)
 if(finished())playing=false
 $('#hint').hidden=index===7&&done
 hint.textContent=done?(index===7?'':tr('perfect')):lost()?tr('retry'):levelTip()
 if(index===8&&!finished()){
   if(wu.phase!=='chew')showUntil=0
   hint.textContent=['intro','growl','hiss'].includes(wu.phase)?tr(wu.phase):levelTip()
   $('#hint').dataset.alert=String(wu.phase==='growl')
 }else $('#hint').dataset.alert='false'
 action.className=playing?'playing':''
 const text=tr(done?(index===playable.at(-1)?'results':'advance'):p||bad!==initialAnger[index]?'resume':'start')
 const content=playing?'<strong>'+keys[note]+'</strong>'+keys.map((_,i)=>'<i style="--h:'+(7+i*3)+'px" class="'+(i<=note?'on':'')+'"></i>').join(''):text
 const markup=svg(playing?'note':done?'check':'wave')+'<span>'+content+'</span>'+svg(playing?'pause':'arrow')
 if(action.dataset.state!==content){
   action.innerHTML=markup
   action.dataset.state=content
 }
 action.setAttribute('aria-label',playing?tr('pitch')+' '+keys[note]:text)
}
function labelButton(btn,i){
 btn.setAttribute('aria-label',levelName(i))
 btn.querySelector('span').textContent=levelName(i)
}
function addButton(content,i){
 if(levels[i][0]==='tiger')return
 playable.push(i)
 const btn=document.createElement('button')
 btn.innerHTML=content+'<small>'+String(playable.length).padStart(2,'0')+'</small><span></span><b></b>'
 labelButton(btn,i)
 btn.onclick=()=>{panel.close();select(i)}
 nav.append(btn)
}
animals.forEach(([,draw],i)=>addButton(`<svg viewBox="0 0 600 360">${draw(0,0)}</svg>`,i))
window.addEventListener('petsready',({detail})=>{
 for(const {index:i,name,portrait,rage=0} of detail){
   if(i<animals.length){
     const img=new Image()
     img.src=portrait
     img.alt=''
     nav.children[playable.indexOf(i)].firstElementChild.replaceWith(img)
     continue
   }
   addButton(`<img src="${portrait}" alt="" draggable="false">`,animals.length)
   animals.push([name])
   scores.push(0)
   initialAnger.push(rage)
   anger.push(rage)
 }
 refreshLevel()
 if(panel.open)refreshPanel()
 resize()
 render(performance.now())
},{once:true})
let refreshPanel
function showPanel(title,body,redraw){
 refreshPanel=redraw
 if(!panel.open){
   stopTouchAudio()
   if(index===8)wu.pause(performance.now())
   pointer=null;hideHand();releaseEel(performance.now())
 }
 $('h2').textContent=title
 $('#content').replaceChildren()
 if(typeof body==='string')$('#content').innerHTML=body
 else $('#content').append(body)
 if(!panel.open)panel.showModal()
 panel.scrollTop=0
}
function roster(summary=false){
 Array.from(nav.children).forEach((btn,position)=>{
   const i=playable[position]
   const n=Math.floor(scores[i]*100)
   btn.setAttribute('aria-current',String(i===index))
   btn.classList.toggle('done',n===100)
   btn.style.setProperty('--pct',n+'%')
   btn.querySelector('b').innerHTML='<i></i>'+n+'%'
 })
 showPanel(tr(summary?'summary':'roster')+'  '+playable.filter(i=>scores[i]===1).length+'/'+playable.length,nav,()=>roster(summary))
}
function reset(){
 if(index===9)bossCuesPlayed=0
 if(index===1)window.petSounds.resetGrowls()
 if(index===8){wu.cancel(true);wuElapsed=0}
 panel.close()
 if(index===4){eelStart=null;restUntil=0}
 scores[index]=0
 anger[index]=initialAnger[index]
 select(index)
}
function pause(){
 showPanel(tr('paused'),`<p>${levelTip()}</p><button class="big" id="resume">${tr('resume')}</button><button class="secondary" id="reset">${tr('reset')}</button>`,pause)
 $('#resume').onclick=()=>panel.close()
 $('#reset').onclick=reset
}
function replay(){
 showPanel(tr('completed'),`<p>${tr('warning')}</p><button class="big" id="reset">${tr('replay')}</button><button class="secondary" id="back">${tr('keep')}</button>`,replay)
 $('#reset').onclick=reset
 $('#back').onclick=()=>panel.close()
}
function start(){
 unlock()
 playing=true
 update()
}
$('#roster').onclick=()=>roster()
$('#prev').onclick=()=>select(adjacentLevel(-1))
$('#next').onclick=()=>select(adjacentLevel(1))
$('#dismiss').onclick=()=>panel.close()
function resumeWu(){
 if(index===8&&!panel.open&&!document.hidden)wu.resume(performance.now())
}
panel.addEventListener('close',resumeWu)
window.addEventListener('focus',resumeWu)
document.addEventListener('visibilitychange',resumeWu)
retry.onclick=reset
$('#hint').onclick=()=>{
 if(scores[index]===1)replay()
 else if(lost())reset()
 else if(index!==8||wu.phase==='chew')showUntil=performance.now()+3500
}
action.onclick=()=>{
 if(playing)pause()
 else if(scores[index]===1){
   if(index===playable.at(-1))roster(true)
   else select(adjacentLevel(1))
 }else start()
}
document.addEventListener('visibilitychange',()=>{if(document.hidden){stopTouchAudio();if(playing&&!panel.open)pause()}})
function resize(){
 const {width,height}=stage.getBoundingClientRect()
 if(!width||!height)return
 // Keep the model, hints and pointer coordinates on the same scale.
 const zoom=index===7?1.2:index===9?1.595:1
 const heightZoom=index===7?1.1:index===9?1.452:1
 const size=Math.min(width/600*zoom,height/350*heightZoom)
 const centerY=index===9?195:182
 pet.setAttribute('viewBox',`${300-width/size/2} ${centerY-height/size/2} ${width/size} ${height/size}`)
}
window.addEventListener('resize',resize)
if(window.ResizeObserver)new ResizeObserver(resize).observe(stage)
let modelTarget
function target(t){
 if(modelTarget)return modelTarget
 let [,,,x,y,rx,ry]=animals[index]
 if(index===3){x+=116*withdrawal-47*progress;y+=84*withdrawal-109*progress}
 if(index===4){
   const pose=eelPose(progress,t)
   return {x:eelSpine(1,pose)-22,y:347-pose.h-21,rx,ry,pose}
 }
 return {x,y,rx,ry}
}
function point(e){return new DOMPoint(e.clientX,e.clientY).matrixTransform(pet.getScreenCTM().inverse())}
// Share the drawing's spine with the hit area and hint. Allow a finger margin on both sides.
function eelBounds(y,{x,y:cy,rx,ry,pose}){
 const dy=(y-cy)/ry
 const half=rx*Math.sqrt(Math.max(0,1-dy*dy))
 let left=half?x-half:Infinity,right=half?x+half:-Infinity
 const u=(347-y)/pose.h
 if(pose.reach>0&&u>=0&&u<=1){
   const center=eelSpine(u,pose)
   left=Math.min(left,center-48)
   right=Math.max(right,center+48)
 }
 return [left,right]
}
function eelHint(shape){
 const left=[],right=[]
 for(let y=shape.y-shape.ry+1;y<=347;y+=3){
   const [a,b]=eelBounds(y,shape)
   if(a<=b){left.push([a,y]);right.push([b,y])}
 }
 return `<polygon points="${left.concat(right.reverse()).join(' ')}" stroke="white" stroke-width="4" stroke-dasharray="8 6" fill="#ffffff40"/>`
}
function contactEel(point,now,dragging=false){
 if(finished()||now<restUntil)return
 const shape=target(performance.now()/1000)
 const inside=area=>{
   const [left,right]=eelBounds(point.y,area)
   return point.x>=left&&point.x<=right
 }
 // Keep the starting pose valid while the eel rises under the hand.
 if(!inside(shape)&&!(eelAnchor&&inside(eelAnchor))){
   releaseEel(now)
   return
 }
 if(eelStart===null){
   eelStart=lastTick=now
   eelAnchor=shape
 }
 eelDragging=dragging
}
pet.onpointerdown=e=>{
 if(e.button!==0||pointer!==null)return
 if(scores[index]===1){replay();return}
 if(lost())return
 if(index===8&&!wu.down())return
 if(!playing)start()
 pointer=e.pointerId
 last=point(e)
 lastMoveAt=e.timeStamp
 if(index===8){
   const now=performance.now()
   wu.contact(window.pet3D.hit(last.x,last.y),now)
 }
 if(index===4){
   contactEel(last,e.timeStamp)
   if(sound&&eelStart!==null)playPetMusic()
 }
 const instrument=petMusic[levels[index][1]]
 if(sound&&instrument&&(modelTarget?window.pet3D.hit(last.x,last.y):e.target.closest('#animal')))playInstrumentTrack(instrument)
 pet.setPointerCapture(pointer)
 moveHand(e)
 hand.classList.add('pressing')
}
pet.onpointerleave=()=>{if(pointer===null)hideHand()}
pet.onpointerup=pet.onpointercancel=pet.onlostpointercapture=e=>{
 if(pointer!==e.pointerId)return
 const now=performance.now()
 if(index===8)wu.up(now,e.type!=='pointerup')
 if(index===4){tickEel(e.timeStamp);releaseEel(e.timeStamp)}
 if(e.type!=='pointerup')stopTouchAudio()
 else if(index!==4)fadeInstrument()
 pointer=null
 hand.classList.remove('pressing')
 if(e.pointerType!=='mouse'||e.type==='pointercancel')hideHand()
}
window.addEventListener('blur',()=>{stopTouchAudio();if(index===8)wu.pause(performance.now());releaseEel(performance.now());pointer=null;hideHand()})
function preference(hit,px,py,inside){
 if(index===0)return 1
 if(index===2)return inside?1:0
 const part=hit.closest('[data-part]')?.dataset.part
 if(part)return part==='like'?1:-1
 if(index===3)return 0
 if(py>=304 || (px>=249&&px<374&&py>=243))return -1
 return py<=222&&px>=196?1:0
}
pet.onpointermove=e=>{
 if(pointer!==null&&e.pointerId!==pointer)return
 if(e.pointerType==='mouse'||e.pointerId===pointer)moveHand(e)
 if(e.pointerId!==pointer||finished())return
 const q=point(e),dx=q.x-last.x,dy=q.y-last.y,d=Math.hypot(dx,dy)
 if(index===4){
   if(d){
     tickEel(e.timeStamp,true)
     contactEel(q,e.timeStamp,e.pointerType==='mouse')
     last=q
   }
   return
 }
 const now=performance.now(),{x,y,rx,ry}=target(now/1000)
 const n=Math.ceil(d/4), matrix=pet.getScreenCTM()
 if(!n)return
 // Divide each moving interval across the sampled path. Ignore long stationary gaps.
 const elapsed=e.timeStamp-lastMoveAt
 lastMoveAt=e.timeStamp
 const gain=elapsed>0&&elapsed<=200?elapsed/n:0
 const penalty=-d/n*fullPetMs/275
 let strokeSign=0
 // Sample in stroke order so the first full meter always wins.
 for(let i=0;i<n&&!finished();i++){
   const u=(i+.5)/n, px=last.x+dx*u, py=last.y+dy*u
   if(modelTarget){
     const contact=window.pet3D.hit(px,py)
     if(index===8)wu.contact(contact,now)
     else if(contact?.sign){
       strokeSign=contact.sign
       adjust(strokeSign>0?gain:penalty,now)
     }
     continue
   }
   const hit=document.elementFromPoint(matrix.a*px+matrix.e,matrix.d*py+matrix.f)
   if(!hit?.closest('#animal'))continue
   const inside=((px-x)/rx)**2+((py-y)/ry)**2<=1
   const sign=preference(hit,px,py,inside)
   if(!sign)continue
   strokeSign=sign
   adjust(sign>0?gain:penalty,now)
 }
 if(strokeSign&&sound){
   if(scores[index]===1)window.petSounds.success(index,context)
   else window.petSounds.stroke(index,strokeSign,anger[index],context)
 }
 last=q
 update()
}
function render(ms){
 if(index===8)wu.tick(ms)
 // Allow queued input to arrive before the frame advances contact past release.
 tickEel(eelDragging?ms:ms-40)
 if(sound&&playing&&!panel.open){
   window.petSounds.idle(index,scores[index],anger[index],context)
 }
 let t=ms/1000,p=scores[index]
 const resting=index===4&&!finished()&&ms<restUntil
 const holding=index===4&&!finished()&&eelStart!==null
 const contactTime=(eelDragging?lastTick:ms)-eelStart
 const startled=holding&&contactTime>=1000
 const fold=index===3?(anger[index]===1?1:anger[index]*.78):0
 withdrawal+=(fold-withdrawal)*.105
 if(index===4)shy=anger[4]
 progress=index===8?p:progress+(p-progress)*.18
 const pettingWu=index===8&&wu.petting
 angry=index===8?wu.alert:index!==4&&(anger[index]===1||ms<irritatedUntil)
 const matrix=pet.getScreenCTM(),bounds=stage.getBoundingClientRect()
 matrix.e-=bounds.left
 matrix.f-=bounds.top
 modelTarget=window.pet3D?.draw(index,progress,withdrawal,angry,t,matrix,anger[index],laughAge(ms),wu,attackAge(ms))
 let {x,y,rx,ry}=target(t)
 let b=modelTarget?'':dot(308,341,index===4?121:206,'54723638',19)
 if(!modelTarget)b+='<g id="animal">'+animals[index][1](progress,t)+'</g>'
 b+='<g class="effect">'
 if(holding||resting){
   const fraction=resting?1-(restUntil-ms)/restTime:Math.min(1,contactTime/1000)
   const color=resting?'#247f98':startled?'#ea623a':'#ffb332'
   b+=move(340,122,`<circle r="20" fill="#ffffffad" stroke="#ffffff" stroke-width="6"/><circle r="20" fill="none" stroke="${color}" stroke-width="6" pathLength="1" stroke-dasharray="${fraction} 1" transform="rotate(-90)"/>`+(resting?line('M-5 -6v12M5 -6v12','247f98',5):dot(0,0,5,color.slice(1))))
 }
 if(modelTarget?.impact){
   const {x,y,u}=modelTarget.impact
   let dust='<ellipse rx="'+(34+82*u)+'" ry="'+(6+15*u)+'" stroke="#fff5ba" stroke-width="'+(6-5*u)+'" fill="none"/>'
   for(let j=0;j<10;j++){
     const side=j%2?1:-1
     const height=18+(j*23)%56
     const dx=side*(18+u*(52+8*j)),dy=-height*4*u*(1-u)
     dust+=move(dx,dy,rotate(j*71+u*220,0,0,poly(j%3?'ffe791':'704431','-6 2 -3 -5 5 -3 4 4')))
   }
   b+=move(x,y,'<g opacity="'+(1-u*u)+'">'+dust+'</g>')
 }
 if(angry){
   let [ax,ay]=modelTarget?[x+rx*.75,y-ry*.8]:[[250,90],[247,93],[264,86],[162+94*withdrawal-47*progress,134-109*progress-45*withdrawal],[263,116-103*progress]][index]
   if(index===7){ax=465;ay=80}
   if(index===8){ax=163;ay=58}
   const mark='M-14 -5Q-5 -5 -5 -14M5 -14Q5 -5 14 -5M14 5Q5 5 5 14M-5 14Q-5 5 -14 5'
   b+=move(ax,ay+3*Math.sin(t*8),line(mark,'fff8e4',10)+line(mark,'ec4a28',6))
 }
 if(ms<showUntil&&!resting){
   if(index===4)b+=eelHint(target(t))
   const hints=index===4?[]:[{x,y,rx,ry}]
   if(modelTarget?.arms)hints.push(...modelTarget.arms)
   if(modelTarget?.spine)hints.push(modelTarget.spine)
   for(const h of hints){
     b+=`<ellipse cx="${h.x}" cy="${h.y}" rx="${h.rx}" ry="${h.ry}" transform="rotate(${h.angle||0} ${h.x} ${h.y})" stroke="white" stroke-width="4" stroke-dasharray="8 6" fill="#ffffff40"/>`
   }
 }
 if(index===8&&wu.phase==='hiss'){
   const u=(ms-wu.since-150)/300
   if(u>0&&u<1)b+='<g opacity="'+Math.sin(u*Math.PI)+'">'+[0,1,2].map(k=>move(k*13,0,'<path d="M246 189 Q180 264 90 300 Q190 279 246 189" fill="white" stroke="#ed2845" stroke-width="2"/>')).join('')+'</g>'
 }
 if((p>0||pettingWu)&&!angry&&!(index===9&&p===1)){
 let age=(ms-finish)/1000
 if(pettingWu||p===1||p-progress>.001)for(let i=0;i<(p===1?5:1);i++){
 let u=p===1?(age*.6+i*.2)%1:.35
 b+=group(`translate(${x+Math.sin(i*4+t)*44} ${Math.max(10,y-ry-85*u)}) scale(${Math.sin(u*Math.PI)*.82})`,poly('ff6266','0,11 -14,-3 -14,-10 -7,-15 0,-10 7,-15 14,-10 14,-3'))
 }}
 pet.innerHTML=b+'</g>'
}
function frame(ms){
 render(ms)
 requestAnimationFrame(frame)
}
refreshLanguage();select(0);requestAnimationFrame(frame)
