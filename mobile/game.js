import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
const files=__GLBS__,sprites=__SPRITES__
const tambourTracks=__TAMBOUR__
const $=q=>document.querySelector(q),svg=(id)=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>'
const actor=$('#actor'),stage=$('#stage'),panel=$('#panel'),hint=$('#hint span'),action=$('#action')
const low=matchMedia('(prefers-reduced-motion: reduce)').matches
const levels=[
 ['Mouse','小老鼠','MOUSE','左右滑动，摸摸我！','随意滑动，摸摸小老鼠。',1,'lime',-.24,.21],
 ['Kitten','小花猫','KITTEN','顺着毛，往下摸！','用手指从头顶往下滑，再抬起手指重复。',1,'blue',-.18,.19],
 ['Turtle','小乌龟','TURTLE','轻轻擦擦我的壳！','在龟壳上来回滑动。',2,'lime',-.77,.52],
 ['LongCat','长条猫','LONG CAT','从左到右，顺毛摸！','从脸颊往尾巴方向滑动，抬手后再来一次。',2,'blue',.04,.17],
 ['Tiger','小老虎','TIGER','只许摸头哦！','在老虎的额头和脸颊之间来回滑动。',2,'lime',-.16,.19],
 ['Gorilla','大猩猩','GORILLA','跟着节拍点点我！','每当亮起“拍！”时，点一下大猩猩。每拍只能得分一次。',3,'blue',-.22,.17],
 ['FinalBoss','大魔王','BOSS','揉揉肚子，逗我笑！','在浅色肚皮上反复滑动，看它笑得捧住脑袋。',3,'lime',-.31,.17]
]
let index=0,status='ready',scores=levels.map(()=>0),sound=true,context,note=0,model,head,tail,headAngle,tailAngle,fit
let pointer,beatStart=0,hitBeat=-1,feedbackUntil=0,bump=0,turn=0,noteAt=0,loadId=0
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x))
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem('pitchup.'+k))??d}catch{return d}}
const save=(k,v)=>{try{localStorage.setItem('pitchup.'+k,JSON.stringify(v))}catch{}}
const saved=read('progress',[])
scores=scores.map((_,i)=>clamp(Number(saved[i])||0,0,100))
sound=read('audio',true)
let renderer
try{
 const canvas=document.createElement('canvas')
 if(canvas.getContext('webgl2',{alpha:true,antialias:true,preserveDrawingBuffer:true})){
  renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true})
  actor.append(canvas)
 }
}catch{}
const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,100),loader=new GLTFLoader()
const pivot=new T.Group(),sun=new T.DirectionalLight(0xfff4dc,2.12),rim=new T.DirectionalLight(0xfffffa,2.22)
sun.position.set(-4,6,5);rim.position.set(2,3,-4)
scene.add(pivot,new T.HemisphereLight(0xffffff,0xffe1f3,1.98),sun,rim)
const shadow=new T.Mesh(new T.CircleGeometry(1,40),new T.MeshBasicMaterial({color:0x000000,side:T.DoubleSide}))
shadow.rotation.x=-Math.PI/2
scene.add(shadow)
const loaderCache=new Map(),ray=new T.Raycaster(),uv=new T.Vector2()
async function asset(key){
 if(!loaderCache.has(key)){
  const bytes=Uint8Array.from(atob(files[key]),c=>c.charCodeAt(0))
  loaderCache.set(key,loader.parseAsync(bytes.buffer,'').then(({scene})=>scene))
 }
 return loaderCache.get(key)
}
function frame(pitch,yaw){
 if(!model)return
 const ratio=actor.clientWidth/actor.clientHeight
 pivot.rotation.set(0,yaw,0)
 pivot.position.set(0,0,0)
 pivot.scale.setScalar(1)
 pivot.updateMatrixWorld(true)
 const box=new T.Box3().setFromObject(pivot,true),center=box.getCenter(new T.Vector3())
 const size=box.getSize(new T.Vector3())
 pivot.position.set(-center.x,0,-center.z)
 shadow.position.set(0,box.min.y-.005,0)
 shadow.scale.set(size.x*(index===3?.46:.419),Math.min(size.z*.53,size.y*.40),1)
 const target=size.y*.48+box.min.y
 camera.position.set(0,target+12*Math.sin(pitch),12*Math.cos(pitch))
 camera.lookAt(0,target,0)
 camera.updateMatrixWorld(true)
 // Measure the full projected silhouette including feet and shadow.
 let lo=Infinity,hi=-Infinity,w=0
 scene.updateMatrixWorld(true)
 const v=new T.Vector3()
 scene.traverse(o=>{
  if(!o.isMesh)return
  for(let i=0;i<o.geometry.attributes.position.count;i++){
   o.getVertexPosition(i,v).applyMatrix4(o.matrixWorld).applyMatrix4(camera.matrixWorldInverse)
   lo=Math.min(lo,v.y);hi=Math.max(hi,v.y);w=Math.max(w,Math.abs(v.x))
  }
 })
 const height=Math.max((hi-lo)/.88,2*w/ratio/(index===3?.9:.766)),mid=(hi+lo)/2
 fit={yaw,height,base:pivot.position.x}
 camera.top=mid+height/2;camera.bottom=mid-height/2;camera.left=-height*ratio/2;camera.right=-camera.left
 camera.updateProjectionMatrix()
 renderer.render(scene,camera)
}
function resize(){if(!renderer||!actor.clientHeight||!actor.clientWidth)return
 renderer.setPixelRatio(Math.min(devicePixelRatio,2.5))
 renderer.setSize(actor.clientWidth,actor.clientHeight,false)
 if(model)frame(levels[index][8],levels[index][7])
}
new ResizeObserver(resize).observe(actor)
async function display(){
 const seq=++loadId,[key]=levels[index]
 if(model){pivot.remove(model);model=head=tail=null}
 const img=new Image();img.alt=levels[index][1]
 actor.querySelector('img')?.remove()
 if(sprites[key]){img.src=sprites[key];actor.append(img)}
 if(!renderer)return
 renderer.domElement.hidden=true;renderer.domElement.style.visibility='hidden'
 const loaded=await asset(key)
 if(seq!==loadId)return
 model=loaded;pivot.add(model)
 model.traverse(o=>{
   if(o.isMesh)o.frustumCulled=false
   if(o.isBone&&o.name==='Head')head=o
   if(o.isBone&&o.name==='Tail')tail=o
   if(o.morphTargetInfluences)o.morphTargetInfluences.fill(0)
   if(!o.isMesh){o.userData.rest??=o.rotation.clone();o.rotation.copy(o.userData.rest)}
 })
 headAngle=head?.rotation.clone();tailAngle=tail?.rotation.clone()
 resize();img.remove()
 renderer.domElement.hidden=false;renderer.domElement.style.visibility=''
}
function animate(t){
 requestAnimationFrame(animate)
 if(document.hidden||panel.open)return
 if(index===5&&status==='play'){
  const phase=(t-beatStart)/820
  const on=Math.abs(phase-Math.round(phase))<.29
  if(t>feedbackUntil)hint.textContent=on?'拍！':'跟着节拍…'
  if(on&&noteAt!==Math.round(phase)){noteAt=Math.round(phase);tone(196,.085);bump=.35}
 }
 if(!model||!renderer)return
 if(animate.last&&t-animate.last<(low?33:status==='play'?16:33))return
 animate.last=t
 const idle=low?0:Math.sin(t*.0026),happy=low?0:bump
 const mood=scores[index]/100
 pivot.rotation.y=fit.yaw+(low?0:.035*Math.sin(t*.0013)+turn*.11)
 pivot.scale.y=1+idle*.009+happy*.045
 if(head){head.rotation.copy(headAngle);head.rotation.z+=idle*.045+happy*.115;head.rotation.x+=happy*.15}
 if(tail){tail.rotation.copy(tailAngle);tail.rotation.y+=idle*.125+happy*.19}
 const blink=low?0:clamp(1-Math.abs((t%3480)-3150)/102)
 const delight=status==='won'?1:happy*.85
 model.traverse(o=>{
  if(!o.morphTargetInfluences)return
  const d=o.morphTargetDictionary
  if('Happy' in d)o.morphTargetInfluences[d.Happy]=delight
  if('Blink' in d)o.morphTargetInfluences[d.Blink]=blink*(1-delight)
  if('Laugh' in d)o.morphTargetInfluences[d.Laugh]=mood<.65?mood/.65:1-(mood-.65)/.35
  if('HandsUp' in d)o.morphTargetInfluences[d.HandsUp]=clamp((mood-.65)/.35)
 })
 bump*=.83;turn*=.91
 renderer.render(scene,camera)
}
function audioIcon(){
 $('#audio').innerHTML=svg(sound?'sound':'mute')
 $('#audio').setAttribute('aria-label',sound?'关闭音效':'开启音效')
}
function unlock(){
 if(!sound)return
 try{context??=new(window.AudioContext||window.webkitAudioContext)();if(context.state==='suspended')context.resume()}catch{}
}
function tone(freq,length=.18,delay=0){
 if(!sound||!context)return
 const osc=context.createOscillator(),gain=context.createGain(),t=context.currentTime+delay
 osc.type='triangle';osc.frequency.value=freq;gain.gain.setValueAtTime(.001,t)
 gain.gain.exponentialRampToValueAtTime(.135,t+.009);gain.gain.exponentialRampToValueAtTime(.0001,t+length)
 osc.connect(gain);gain.connect(context.destination);osc.start(t);osc.stop(t+length+.015)
}
function playGorillaTrack(){
 const track=tambourTracks[Math.floor(Math.random()*tambourTracks.length)]
 const audio=new Audio(track)
 audio.volume=.65
 audio.play().catch(()=>{})
}
$('#audio').onclick=()=>{sound=!sound;save('audio',sound);audioIcon();unlock();if(sound)tone(523);else context?.suspend()}
const keys=['C4','D4','E4','F4','G4','A4','B4','C5'],freq=[261.63,293.66,329.63,349.23,392,440,493.88,523.25]
function meter(){
 const n=scores[index]
 $('#score').value=Math.floor(n)
 $('#progress').setAttribute('aria-valuenow',Math.floor(n))
 Array.from($('#progress').children).forEach((el,i)=>el.style.setProperty('--fill',clamp(n/5-i)*100+'%'))
}
function message(msg,ms=690){
 feedbackUntil=performance.now()+ms;hint.textContent=msg
 clearTimeout(message.timer)
 message.timer=setTimeout(()=>{if(status!=='won')hint.textContent=levels[index][3]},ms)
}
function button(){
 const play=status==='play',done=status==='won'
 action.className=play?'playing':''
 action.innerHTML=svg(play?'note':done?'check':'wave')+'<span>'+(play?'<strong>'+keys[note]+'</strong>'+keys.map((_,i)=>`<i style="--h:${7+i*3}px" class="${i<=note?'on':''}"></i>`).join(''):done?(index===6?'查看成绩':'挑战下一关'):scores[index]?'继续挑战':'开始挑战')+'</span>'+svg(play?'pause':'arrow')
 action.setAttribute('aria-label',play?'暂停挑战，当前音高 '+keys[note]:action.textContent)
}
function select(i){
 pointer=null;index=(i+levels.length)%levels.length
 clearTimeout(message.timer);feedbackUntil=0;turn=bump=0
 const [,name,label,tip,,diff,bg]=levels[index]
 status=scores[index]>=100?'won':'ready'
 stage.dataset.id=index
 note=Math.floor(scores[index]*.07)
 $('#app').style.setProperty('--bg','var(--'+bg+')')
 $('h1').textContent=name;$('#latin').textContent=label;$('#number').textContent=String(index+1).padStart(2,'0')
 $('.difficulty span').textContent=['','简单','进阶','困难'][diff]
 document.querySelectorAll('.difficulty i').forEach((el,j)=>el.className=j<diff?'':'empty')
 hint.textContent=status==='won'?'满分！再摸摸我？':tip
 $('#effects').replaceChildren()
 stage.setAttribute('aria-label',name+'。'+tip+' 也可按空格键抚摸。')
 button();meter();display()
}
function start(){
 unlock()
 if(scores[index]===100){scores[index]=0;meter();save('progress',scores)}
 status='play';beatStart=performance.now();hitBeat=-1;noteAt=-1
 note=Math.floor(scores[index]*.07);button()
 hint.textContent=levels[index][3]
 if(index!==5)tone(freq[note],.12)
}
function point(x,y){
 const box=actor.getBoundingClientRect(),u=(x-box.left)/box.width,v=(y-box.top)/box.height
 if(!model||!renderer){
  if(u<.08||u>.92||v<.04||v>.96)return null
  if(index===2&&v<.57)return 'Shell'
  if(index===6&&v>.36&&v<.73&&Math.abs(u-.5)<.19)return 'Belly'
  return v<.51?'Head':'Body'
 }
 ray.setFromCamera(uv.set(2*u-1,1-2*v),camera)
 const hit=ray.intersectObject(model,true)[0]
 if(!hit)return null
 if(hit.object.material.name.includes('Custard'))return 'Belly'
 let node=hit.object
 while(node&&!node.userData.part)node=node.parent
 return node?.userData.part||'Body'
}
function pop(x,y,heart=false){
 if(low)return
 const b=stage.getBoundingClientRect(),el=document.createElement('i')
 el.style.left=clamp(x-b.left,28,b.width-30)+'px';el.style.top=y-b.top+'px'
 el.innerHTML=heart?svg('heart'):keys[note]
 $('#effects').append(el);setTimeout(()=>el.remove(),660)
}
function win(){
 status='won';pointer=null;bump=1
 hint.textContent='好感度满了！';button()
 ;[523,659,784,1046].forEach((f,i)=>tone(f,.28,i*.093))
 const b=stage.getBoundingClientRect()
 for(let j=0;j<7;j++)setTimeout(()=>{if(status==='won')pop(b.left+b.width*(j+1)/8,b.top+b.height*(.6+.13*(j%2)),true)},65*j)
}
function earn(amount,x,y){
 const last=scores[index]
 scores[index]=Math.min(100,last+amount)
 const next=Math.floor(scores[index]*.07)
 meter();bump=.96
 if(next!==note||Math.floor(last/10)!==Math.floor(scores[index]/10)){
  note=next;tone(freq[note]);pop(x,y,next%2===1);button()
  save('progress',scores)
  if(index!==5)message(['好舒服！','再来一次！','就这样！','喜欢！'][Math.floor(scores[index]/10)%4],530)
 }
 if(scores[index]>=100)win()
}
function beat(e){
 const phase=(performance.now()-beatStart)/820,n=Math.round(phase)
 if(Math.abs(phase-n)<.29&&hitBeat!==n){hitBeat=n;earn(20,e.clientX,e.clientY);if(status==='play')message('好准！',230)}
 else if(hitBeat!==n)message('等下一拍！',220)
}
stage.onpointerdown=e=>{
 if(panel.open||pointer||e.button!==0)return
 const part=point(e.clientX,e.clientY)
 if(!part){if(status!=='won')message('摸摸我身上！');return}
 if(status==='won'){replay();return}
 if(status!=='play')start()
 stage.setPointerCapture(e.pointerId)
 pointer={id:e.pointerId,x:e.clientX,y:e.clientY,part}
 if(index===5){if(sound)playGorillaTrack();beat(e)}
 else if(index===0)earn(4,e.clientX,e.clientY)
}
stage.onpointermove=e=>{
 if(!pointer||e.pointerId!==pointer.id||status!=='play'||index===5)return
 const {clientX:x,clientY:y}=e,dx=x-pointer.x,dy=y-pointer.y,d=Math.hypot(dx,dy)
 if(d<1)return
 const part=point(x,y),was=pointer.part
 pointer={id:pointer.id,x,y,part}
 if(!part||!was)return
 if(index===1&&dy<=0){if(dy< -3)message('从上往下摸 ↓');return}
 if(index===2&&part!=='Shell'){message('摸摸我的龟壳！');return}
 if(index===3&&dx<=0){if(dx< -3)message('往右摸 →');return}
 if(index===4&&!/Head|Ear/.test(part)){message('摸脑袋才行！');return}
 if(index===6&&part!=='Belly'){message('揉揉浅色肚皮！');return}
 turn=clamp(dx*.17,-1,1)
 earn(Math.min(50,index===1?dy:index===3?dx:d)*[.23,.20,.19,.16,.16,0,.17][index]*360/stage.clientWidth,x,y)
}
function release(){pointer=null;save('progress',scores)}
stage.onpointerup=stage.onpointercancel=stage.onlostpointercapture=release
stage.onkeydown=e=>{
 if(![' ','Enter'].includes(e.key)||e.repeat)return
 e.preventDefault()
 if(status==='won'){replay();return}
 if(status!=='play')start()
 const rect=actor.getBoundingClientRect(),x=rect.left+rect.width/2,y=rect.top+rect.height/2
 if(index===5)beat({clientX:x,clientY:y});else earn(10,x,y)
}
function close(){
 panel.close()
 if(status==='play'&&index===5){beatStart=performance.now()+500;hitBeat=-1;noteAt=-1}
}
function open(title,html){
 release();$('h2').textContent=title;$('#content').innerHTML=html
 if(!panel.open)panel.showModal()
 panel.scrollTop=0
}
function roster(summary=false){
 const count=scores.filter(v=>v>=100).length
 open((summary?'挑战成绩':'动物图鉴')+'  '+count+'/7','<div class="gridlist">'+levels.map(([key,name],i)=>
 '<button data-idx="'+i+'" aria-current="'+(index===i)+'">'+(sprites[key]?'<img src="'+sprites[key]+'" alt="">':'')+'<small>0'+(i+1)+'</small>'+name+'<b style="--pct:'+Math.floor(scores[i])+'%"><i></i>'+Math.floor(scores[i])+'%</b></button>').join('')+'</div>')
 document.querySelectorAll('[data-idx]').forEach(el=>el.onclick=()=>{close();select(+el.dataset.idx)})
}
function replay(){
 open('本关已完成','<p>好感度已满。重新挑战会清空本关的分数。</p><button class="big" id="again">再玩一次</button><button class="secondary" id="back">保留成绩</button>')
 $('#again').onclick=()=>{close();start()}
 $('#back').onclick=close
}
function pause(){
 open('暂停挑战','<p>'+levels[index][4]+'</p><p>好感度越高，音调越高。集满 100 点即可过关。</p><button class="big" id="resume">继续挑战</button><button class="secondary" id="retry">重新开始本关</button>')
 $('#resume').onclick=close
 $('#retry').onclick=()=>{close();scores[index]=0;save('progress',scores);select(index);start()}
}
$('#roster').onclick=()=>roster()
$('#prev').onclick=()=>select(index-1)
$('#next').onclick=()=>select(index+1)
$('#dismiss').onclick=close
panel.oncancel=e=>{e.preventDefault();close()}
action.onclick=()=>{
 if(status==='ready'){start();if(index!==5)message('开始啦！',440)}
 else if(status==='play')pause()
 else if(index===6)roster(true)
 else select(index+1)
}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&status==='play'&&!panel.open)pause()})
$('#progress').innerHTML='<i></i>'.repeat(20)
audioIcon();select(0);requestAnimationFrame(animate)
