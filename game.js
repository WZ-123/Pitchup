const $=s=>document.querySelector(s), pet=$('#pet'), world=$('#world')
const poly=(c,p)=>`<polygon fill="#${c}" stroke="#${c}" stroke-width=".55" points="${p}"/>`
const faces=s=>s.split('|').map(row=>poly(row.split(' ')[0],row.slice(7))).join('')
const group=(transform,body)=>`<g transform="${transform}">${body}</g>`
const dot=(x,y,r,c,ry=r)=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${ry}" fill="#${c}"/>`
const line=(d,c,w)=>`<path d="${d}" fill="none" stroke="#${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`
const move=(x,y,b)=>group(`translate(${x} ${y})`,b)
const rotate=(a,x,y,b)=>group(`rotate(${a} ${x} ${y})`,b)
function landscape(sea){
 let seed=43, rand=()=> (seed=seed*16807%2147483647)/2147483647
 let w=600*innerWidth/innerHeight
 world.setAttribute('viewBox',`0 0 ${w} 600`)
 let b=`<defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="${sea?'#76ddd6':'#82d4ed'}"/><stop offset=".58" stop-color="${sea?'#318cac':'#fff6ce'}"/></linearGradient></defs><rect width="100%" height="100%" fill="url(#sky)"/>`
 if(!sea){
 b+=dot(.76*w,130,64,'fff9d945')+dot(.76*w,130,49,'fffbd6')
 for(let i=0;i<6;i++) b+=group(`translate(${w*(i%3*.39-.09+Math.floor(i/3)*.15)} ${100+i*29}) scale(${.5+rand()})`,poly('fffdf1ba','0,0 21,-13 48,-14 65,-37 100,-42 127,-14 155,-11 177,0'))
 }else for(let i=0;i<38;i++)b+=dot(rand()*w,rand()*380,2+rand()*6,'ffffff45')
 function hills(y,h,palette,n){
 let prev=[-1,y]
 for(let i=1;i<=n;i++){
 let x=w*i/n,py=y-h*rand()+Math.sin(i*Math.PI/n)*h*.55
 b+=poly(palette[i%palette.length],`${prev} ${x},${py} ${x},600 ${prev[0]},600`)+poly(palette[(i+1)%palette.length],`${prev} ${x},${py} ${x-28},${py+92}`)
 prev=[x,py]
 }}
 hills(304,137,['9cd2cf','acdcda','bce4dc','91cbca'],10)
 hills(338,86,['69b7ad','78c4b2','83cab4'],14)
 for(let i=0;i<w/10;i++){
 let x=rand()*w,y=366+rand()*30,h=(30+rand()*90)*(1.2-Math.sin(x/w*Math.PI)*.8)
 b+=group(`translate(${x} ${y}) scale(${h/100})`,faces('459e8b -26,0 0,-100 24,0|358d82 0,-100 24,0 2,0|66b795 -26,0 0,-100 -4,-35'))
 }
 hills(382,56,sea?['75bcb8','62adab','70b4be']:['96ca70','add775','c6e882'],9)
 hills(403,23,sea?['ffe1a6','f6d69a','ffebb8']:['d5ed89','c5e77f','bce17c'],8)
 hills(499,64,sea?['edc387','f4ce90','efc991']:['93cf6b','a8d967','b6df6d'],10)
 for(let i=0;i<w*.16;i++){
 let x=rand()*w,y=385+rand()*200
 if(Math.abs(x-w/2)<Math.min(w*.32,290)&&y<454) continue
 b+=move(x,y,poly(sea?'fff1bd':'ecffab', '-7,0 4,-2 10,0 0,2'))
 }
 for(let side of [0,1])for(let i=0;i<w*.046;i++){
 let x=rand()*w*.31,y=455+145*rand()+x/w*295
 let leaves=''
 for(let k=-2;k<=2;k++)leaves+=rotate(32*k,0,0,faces('388e68 0,0 -11,-34 0,-65 10,-32|65b855 0,0 -11,-34 0,-65'))
 if(sea)leaves=leaves.replaceAll("388e68","a44965").replaceAll("65b855","ff9578")
 if(!sea&&rand()<.43)leaves+=move(0,-46,Array.from({length:5},(_,j)=>rotate(j*72,0,0,poly('fffdf0','0,0 -6,-8 -4,-15 5,-14 7,-7'))).join('')+dot(0,0,5,'ffb632'))
 b+=group(`translate(${side?w-x:x} ${y}) scale(${.4+rand()*1.15})`,leaves)
 }
 world.innerHTML=b
}
const eye=(x,y,p,far=false)=>angry
 ? dot(x,y,8,'362837',7)+line(far?`M${x-10} ${y-11}l19 8`:`M${x-10} ${y-3}l19 -8`,'602d29',4)
 :p>.8?line(`M${x-8} ${y}q8 -9 16 0`,'362837',4):dot(x,y,9,'322735',11)+dot(x-3,y-4,3.3,'ffffff')
function tail(p,t,dog){
 let a=(dog?-63:-84)*p+Math.sin(t*(p?7:2))*(3+p*6)
 return rotate(a,413,240,faces('ce602e 398,224 456,235 510,258 550,247 569,254 560,282 510,295 452,279 405,260|f68b39 410,224 466,234 517,259 548,245 558,276 510,285 453,266|ffb04c 410,224 466,234 517,259 469,254|be5328 471,237 485,244 475,276|c4582b 493,248 504,253 498,282|fff3d5 518,258 548,245 565,245 574,258 560,282 529,290|e8cfad 518,258 560,282 529,290'))
}
function mammal(p,t,dog){
 let b=tail(p,t,dog)+faces('a54b29 195,232 257,258 230,336 179,336 173,324 190,310|b45a32 326,245 386,245 355,336 300,336 295,325 321,310|f38a37 156,188 217,146 311,166 383,157 434,183 455,239 424,310 425,340 358,340 373,280 264,286 251,338 193,340|ffb24b 211,149 311,166 383,157 434,183 345,207 249,206|ff9e36 250,206 345,207 308,262|d7642c 345,207 434,183 396,230|e77830 396,230 434,183 455,239|c35b2c 396,230 455,239 424,310 402,307|e67730 345,207 396,230 402,307 371,280|fff0ce 157,189 231,209 308,262 371,280 266,295 236,275 194,299|e7c49e 236,275 307,262 371,280 266,295|ffab45 203,235 262,224 271,266 251,330 218,325|e77a32 262,224 271,266 251,330 239,307|fff9e8 210,306 250,312 254,336 244,345 190,345 184,334 191,319|efd6b7 250,312 254,336 244,345 190,345 225,336|fff5da 380,307 424,310 430,338 414,345 355,345 350,333 358,320|e8c9a4 424,310 430,338 414,345 355,345 400,335')
 if(!dog)b+=faces('cb5c28 285,161 306,165 294,196|bb5229 319,165 344,162 333,199|cb5c28 356,161 375,158 365,188')
 let head=dog?poly('833e28','86,146 73,83 108,70 146,118'):faces('e97632 80,143 84,55 149,98|ffac49 84,55 149,98 112,111|fa9074 92,75 129,104 93,131')
 head+=faces('f89b3a 78,126 111,90 180,78 230,118 241,182 205,222 136,236 87,209 61,174|ffbd57 78,126 111,90 180,78 158,127|ffaa42 158,127 180,78 230,118 241,182|e6762e 158,127 241,182 205,222|ffc65b 78,126 158,127 112,173|fff8e2 61,174 112,160 144,180 201,180 205,222 136,236 87,209|f4d9b6 87,209 139,212 205,222 136,236|fff3db 144,180 210,164 205,222')
 head+=dog?faces('89442e 168,99 218,84 257,114 253,176 232,211 199,199 185,147|b65b2f 168,99 218,84 257,114 209,132|67352a 209,132 257,114 253,176 232,211|fff1d6 43,167 114,158 139,192 105,215 58,205|eac6a4 58,205 139,192 105,215|352837 40,166 54,159 76,165 69,182 51,186'):faces('ffae47 150,119 218,49 224,145|d86631 218,49 224,145 205,132|f58870 171,117 209,70 205,132|ce6028 113,90 128,87 124,115|ce6028 138,85 152,82 139,111|ce6028 198,150 235,141 237,155|ce6028 206,166 239,162 240,176|ae5545 78,173 99,173 87,184')
 head+=eye(139,151,p)+eye(79,147,p,true)
 if(!dog)head+=line('M87 183q5 12 17 4M87 183q-3 9 -10 5','673a32',2.6)+line('M138 184l49 -6M138 192l47 8M66 183l-31 -6M66 191l-31 7','946040',1.7)
 else head+=line('M70 194q20 12 40 -3','603427',3)
 if(dog)b=b.replaceAll('f38a37','c07640').replaceAll('ffb24b','e99950').replaceAll('ff9e36','d98a49').replaceAll('e67730','bd673a').replaceAll('ffab45','e39452').replaceAll('f68b39','ba6035')
 return b+rotate((dog?12:6)*p+Math.sin(t*1.8)*1.5,192,194,head)
}
function turtle(p,t){
 let b=faces('477447 222,270 285,272 247,332 181,334|477447 360,273 423,266 450,330 388,332|85aa46 408,248 535,271 467,288')
 let y=-109*p+2*Math.sin(t*2),x=-47*p
 b+=poly('92bb50',`247,235 ${154+x},${193+y} ${112+x},${240+y} 192,295 256,289`)+poly('d3db70',`${112+x},${240+y} 192,295 240,287 ${172+x},${248+y}`)
 b+=move(x,y,faces('a4cc56 77,184 118,155 165,163 191,204 171,239 109,252 68,228|c7e96d 77,184 118,155 165,163 140,187|82b248 140,187 165,163 191,204 171,239|e5e589 68,221 123,224 171,239 109,252 68,228')+eye(111,198,p)+dot(80,210,3,'456239')+line('M70 222q28 9 46 -3','51662e',3))
 for(let i of [230,399])b+=move(i,263,faces('88aa49 0,0 52,9 45,60 31,80 -32,80 -39,63 -19,45|649540 0,0 52,9 45,60 11,51|abc957 -19,45 11,51 -39,63|f3dc8c -32,80 -24,64 -15,80|f3dc8c -12,80 -2,65 5,80'))
 return b+faces('714a30 189,246 210,170 270,119 354,107 427,140 475,201 489,263 437,290 292,305 202,280|c6863d 189,246 210,170 251,191 260,250|9b572e 210,170 270,119 301,144 251,191|e5aa4c 270,119 354,107 379,145 301,144|ac622c 354,107 427,140 379,145|cf8937 379,145 427,140 475,201 412,207|aa622e 412,207 475,201 489,263 391,255|d28b39 257,192 304,150 374,151 405,206 382,251 273,249|efa949 257,192 304,150 374,151 332,189|ae632f 257,192 332,189 382,251 273,249|ffdc77 175,242 280,255 497,255 488,274 303,291 187,268|e5a14c 187,268 303,291 488,274 432,299 275,309')
}
function raven(p,t){
 let b=''
 for(let x of [268,335])b+=move(x,280,line('M0 0l-6 51 -40 8M-6 51l20 7M-6 51l-22 12','353146',8))
 b+=rotate(-48*p,360,228,faces('27263c 349,195 546,279 512,315 331,260|414464 349,195 546,279 473,273|191c33 349,219 527,299 512,315'))
 b+=faces('232339 159,154 245,120 356,169 414,244 361,291 272,307 203,276 171,225|323550 171,225 245,120 272,307 203,276|474568 171,225 245,120 228,221 206,259|171b31 272,307 282,213 414,244 361,291')
 b+=rotate(-p*24,282,198,faces('343755 249,193 293,150 373,171 468,269 329,265 278,243|555d86 249,193 293,150 373,171 318,193|414666 249,193 318,193 373,171 354,220 278,243|20243e 278,243 354,220 468,269 329,265|262a49 373,171 468,269 354,220|62688d 318,193 373,171 354,220'))
 return b+rotate(11*p+Math.sin(t*2)*2,213,170,faces('282944 107,127 133,85 195,65 247,85 275,145 248,207 192,235 133,191|51577b 107,127 133,85 195,65 247,85 173,103|3e4569 173,103 247,85 275,145 234,177|191d32 107,127 173,103 234,177 192,235 133,191|16172a 128,119 66,135 31,171 117,186 162,155|555874 128,119 66,135 31,171 118,146 162,155|363956 31,171 162,155 117,180')+dot(172,129,14,'a3cde0')+eye(172,129,p))
}
function eel(p,t){
 let b='',spots='',x=314,y=347,h=164+103*p
 for(let i=1;i<=22;i++){
 let u=i/22,a=314-59*u+34*Math.sin(u*4)+9*u*Math.sin(t*2),v=347-h*u
 b+=poly('fff3ce',`${x-32},${y} ${x+32},${y} ${a+32},${v} ${a-32},${v}`)+poly('e2bb8b',`${x+6},${y} ${x+32},${y} ${a+32},${v} ${a+8},${v}`)
 if(i%3===0)spots+=dot(a-9,v,6,'593e39')+dot(a+18,v,4,'593e39')
 x=a;y=v
 }
 return b+spots+move(x,y,faces('ffedc6 -32,7 -72,-6 -77,-38 -38,-58 4,-51 32,-25 32,7|fff9df -77,-38 -38,-58 4,-51 -24,-31|e1b787 4,-51 32,-25 32,7 9,8|efaa3d -32,5 -10,-13 9,8 8,22 -32,17')+dot(-33,-30,15,'ffbd34')+eye(-33,-30,p)+line('M-73 -16q14 5 20 -3','593e39',3)+dot(5,-26,5,'533936'))+'<g class="effect">'+faces('e7b574 217,351 268,326 322,340 361,324 416,351|ffdf99 217,351 268,326 310,351|ffefc2 310,351 361,324 416,351')+'</g>'
}
const animals=[
 ['小猫',mammal,'30 28 235 235',357,185,86,43],
 ['小狗',(p,t)=>mammal(p,t,true),'23 38 240 240',209,133,48,55],
 ['乌龟',turtle,'37 120 166 166',163,249,43,31],
 ['渡鸦',raven,'23 26 257 257',326,210,74,43],
 ['花园鳗',eel,'136 99 140 140',202,147,45,29]
]
const nav=$('nav'), hand=$('#hand'), retry=$('#retry')
const scores=animals.map(()=>0), anger=animals.map(()=>0)
const finished=()=>scores[index]===1 || anger[index]===1
let angry=false, irritatedUntil=0
function hideHand(){
 hand.hidden=true
 hand.classList.remove('pressing')
}
function moveHand(e){
 // Keep the index fingertip at the pointer. Touch shows the palm above the finger.
 const sx=e.clientX>innerWidth-50?-1:1
 const sy=e.pointerType==='touch' ? (e.clientY<60?1:-1) : (e.clientY>innerHeight-65?-1:1)
 hand.style.transformOrigin='10px 6px'
 hand.style.transform=`translate(${e.clientX-10}px,${e.clientY-6}px) scale(${sx},${sy})`
 hand.hidden=false
}
let index=0, progress=0, showUntil=0, pointer=null, last, finish=0
function select(i){
 hideHand()
 irritatedUntil=0
 pointer=null;index=i;progress=scores[i];showUntil=finish=0
 Array.from(nav.children).forEach((btn,j)=>btn.setAttribute('aria-pressed',j===i))
 update();resize();render(performance.now())
}
function update(){
 let p=scores[index]
 $('#fill').style.width=p*100+'%'
 $('#rage').style.width=anger[index]*100+'%'
 $('#anger').setAttribute('aria-valuenow',Math.round(anger[index]*100))
 retry.hidden=anger[index]!==1
 $('main').classList.toggle('failed',!retry.hidden)
 $('#meter').setAttribute('aria-valuenow',Math.round(p*100))
 nav.children[index].classList.toggle('done',p===1)
}
animals.forEach(([name,draw,box],i)=>{
 let btn=document.createElement('button')
 btn.setAttribute('aria-label',name)
 btn.innerHTML=`<svg viewBox="${box}">${draw(0,0)}</svg>`
 btn.onclick=()=>select(i)
 nav.append(btn)
})
$('#reset').onclick=retry.onclick=()=>{scores[index]=anger[index]=0;select(index)}
$('#hint').onclick=()=>{if(!finished())showUntil=performance.now()+3500}
function resize(){
 landscape(index===4)
 let scale=Math.min(innerWidth/620,innerHeight/(innerWidth<=560&&innerHeight>500?760:innerWidth<=innerHeight?675:innerHeight<540?610:565))
 pet.setAttribute('viewBox',`${300-innerWidth/scale/2} ${345-innerHeight*.715/scale} ${innerWidth/scale} ${innerHeight/scale}`)
}
window.onresize=resize
function target(t){
 let [,,,x,y,rx,ry]=animals[index]
 if(index===2){x-=42*progress;y-=98*progress}
 if(index===4){x+=9*Math.sin(t*2);y-=103*progress}
 return {x,y,rx,ry}
}
function point(e){return new DOMPoint(e.clientX,e.clientY).matrixTransform(pet.getScreenCTM().inverse())}
pet.onpointerdown=e=>{
 if(e.button!==0||pointer!==null)return
 pointer=e.pointerId
 last=point(e)
 pet.setPointerCapture(pointer)
 moveHand(e)
 hand.classList.add('pressing')
}
pet.onpointerleave=()=>{if(pointer===null)hideHand()}
pet.onpointerup=pet.onpointercancel=pet.onlostpointercapture=e=>{
 if(pointer!==e.pointerId)return
 pointer=null
 hand.classList.remove('pressing')
 if(e.pointerType!=='mouse'||e.type==='pointercancel')hideHand()
}
window.addEventListener('blur',()=>{pointer=null;hideHand()})
pet.onpointermove=e=>{
 if(pointer!==null&&e.pointerId!==pointer)return
 if(e.pointerType==='mouse'||e.pointerId===pointer)moveHand(e)
 if(e.pointerId!==pointer||finished())return
 const q=point(e),dx=q.x-last.x,dy=q.y-last.y,d=Math.hypot(dx,dy)
 const now=performance.now(),{x,y,rx,ry}=target(now/1000)
 const n=Math.ceil(d/4), matrix=pet.getScreenCTM()
 // Sample in stroke order so the first full meter always wins.
 for(let i=0;i<n&&!finished();i++){
   const u=(i+.5)/n, px=last.x+dx*u, py=last.y+dy*u
   const hit=document.elementFromPoint(matrix.a*px+matrix.e,matrix.d*py+matrix.f)
   if(!hit?.closest('#animal'))continue
   if(((px-x)/rx)**2+((py-y)/ry)**2<=1){
     scores[index]=Math.min(1,scores[index]+d/n/275)
     irritatedUntil=0
   }else{
     anger[index]=Math.min(1,anger[index]+d/n/360)
     irritatedUntil=now+380
   }
 }
 last=q
 if(finished()){finish=now;showUntil=0}
 update()
}
function render(ms){
 let t=ms/1000,p=scores[index]
 progress+=(p-progress)*.18
 let {x,y,rx,ry}=target(t)
 angry=anger[index]===1||ms<irritatedUntil
 let b=dot(308,341,index===4?121:206,'54723638',19)
 b+='<g id="animal">'+animals[index][1](progress,t)+'</g><g class="effect">'
 if(angry){
   const [ax,ay]=[[247,93],[250,90],[167-47*progress,140-109*progress],[264,86],[263,116-103*progress]][index]
   const mark='M-14 -5Q-5 -5 -5 -14M5 -14Q5 -5 14 -5M14 5Q5 5 5 14M-5 14Q-5 5 -14 5'
   b+=move(ax,ay+3*Math.sin(t*8),line(mark,'fff8e4',10)+line(mark,'ec4a28',6))
 }
 if(ms<showUntil)b+=`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" stroke="white" stroke-width="4" stroke-dasharray="8 6" fill="#ffffff40"/>`
 if(p>0&&!angry){
 let age=(ms-finish)/1000
 if(p===1||p-progress>.001)for(let i=0;i<(p===1?5:1);i++){
 let u=p===1?(age*.6+i*.2)%1:.35
 b+=group(`translate(${x+Math.sin(i*4+t)*44} ${Math.max(10,y-ry-85*u)}) scale(${Math.sin(u*Math.PI)*.82})`,poly('ff6266','0,11 -14,-3 -14,-10 -7,-15 0,-10 7,-15 14,-10 14,-3'))
 }}
 pet.innerHTML=b+'</g>'
}
function frame(ms){
 render(ms)
 requestAnimationFrame(frame)
}
select(0);requestAnimationFrame(frame)
