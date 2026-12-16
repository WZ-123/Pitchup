import {poseRajang} from './rajang.js'
import {petSounds} from './pet-sounds.js'
window.petSounds=petSounds
import {createWu,silence,wuMood} from './wu.js'
window.wuAudio={createWu,silence,wuMood}
import {prepareBoss,poseBoss,playLaugh,stopLaugh} from './boss.js'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import cat from './Kitten.glb'
import turtle from './Turtle.glb'

import mouse from './Mouse.glb'
import tiger from './Tiger.glb'
import rajang from './mobile/arena/glb/Rajang.glb'
import longCat from './LongCat.glb'
import boss from './FinalBoss.glb'

// Camera framing in the game's 600 × 400 play area, with local-space hint centers.
const roster=[
 {index:1,data:cat,scale:127,yaw:-.52,x:-39,y:-130,center:[0,1.55,.22],radius:[94,55]},
 {index:3,data:turtle,scale:157,yaw:-1.06,x:17,y:-73,center:[0,.63,1.13],radius:[57,47]},
 {index:5,data:mouse,name:'小老鼠',scale:150,yaw:-.32,x:-16,y:-127,center:[0,1.17,.32],radius:[72,53]},
 {index:6,data:tiger,name:'老虎',scale:110,yaw:-.42,x:-30,y:-124,center:[0,1.84,.44],radius:[85,55]},
 {index:7,data:rajang,name:'金狮子',scale:67,yaw:-.055,x:0,y:-135,center:[0,1.73,.8],radius:[51,25]},
 {index:8,data:longCat,name:'老吴',rage:.99,scale:96,yaw:0,x:-10,y:-122,center:[-1.94,1.92,.85],radius:[58,42]},
 {index:9,data:boss,name:'最终 Boss',scale:68,yaw:-.18,x:0,y:-128,center:[0,1.82,1],radius:[47,29]}
]

const canvas=document.querySelector('#model')
const scene=new T.Scene(), camera=new T.OrthographicCamera(-300,300,200,-200,.1,3000)
const ray=new T.Raycaster(), loader=new GLTFLoader()
const pets=new Map()
let renderer,current

async function load(config){
 const {index,data,scale,yaw,x,y}=config
 const {scene:root}=await loader.parseAsync(data.buffer,'')
 const bones={},meshes=[]
 root.updateMatrixWorld(true)
 root.traverse(o=>{
   if(o.isBone){
     bones[o.userData.part]={bone:o,base:o.position.clone(),rotation:o.quaternion.clone(),
       inverse:o.parent.getWorldQuaternion(new T.Quaternion()).invert()}
   }
   if(!o.isMesh)return
   let node=o
   while(node&&!node.userData.part)node=node.parent
   o.userData.part=node.userData.part
   o.frustumCulled=false
   meshes.push(o)
 })
 if(index===8){
   config.poseTail=prepareWuTail(meshes,bones.Body.bone.getWorldPosition(new T.Vector3()))
   const iris=meshes.find(m=>m.material.name.includes('Butter'))
   iris.material=new T.MeshBasicMaterial({color:0xffe33e})
   // Offset both pupils in the same face-space direction despite the opposite lid slopes.
   const eyes=new T.Group()
   for(const [x,y,angle,w] of [[-2.40,1.87,-.33,.29],[-1.68,2.08,.75,.36]]){
     const eye=new T.Group()
     eye.position.set(x,y,1.21)
     eye.rotation.z=angle
     for(const [width,height,z,color,offset] of [[w,.116,0,0x160e0e,0],[w-.034,.078,.026,0xffdf26,0],[.083,.053,.052,0x100b0c,.035]]){
       const patch=new T.Mesh(new T.SphereGeometry(1,20,10),new T.MeshBasicMaterial({color}))
       patch.scale.set(width,height,.014)
       patch.position.set(offset?w*.32:0,offset&&angle>0?.008:offset,z)
       if(offset)patch.rotation.z=-angle*.65
       eye.add(patch)
     }
     eyes.add(eye)
   }
   root.add(eyes)
   bones.Head.bone.attach(eyes)
   bones.Head.glare=eyes
 }
 if(index===9)prepareBoss(meshes,bones)
 if(index===1){
   // Bend around the kitten's front axis, expressed in each joint's rest frame.
   for(const [part,angle] of [['Tail.01',-.92],['Tail.02',-.44],['Tail.03',1.22]]){
     const joint=bones[part]
     const axis=new T.Vector3(0,0,1).applyQuaternion(joint.inverse)
     joint.lowered=new T.Quaternion().setFromAxisAngle(axis,angle).multiply(joint.rotation)
   }
 }
 if(index===3)config.poseNeck=prepareTurtle(meshes,bones.Head)
 root.scale.setScalar(scale)
 root.rotation.order='YXZ'
 root.rotation.y=yaw
 root.position.set(x,y,0)
 root.visible=false
 scene.add(root)
 pets.set(index,{root,bones,meshes,config,arch:index===8?prepareArch(root,meshes):null})
}
async function init(){
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true})
 if(!gl)return
 renderer=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true})
 camera.position.z=1200
 scene.add(new T.HemisphereLight(0xfff9e8,0xe2e1f4,1.69))
 for(const [x,y,z,color,strength] of [[-4,6,4,0xfff3d7,2.05],[3,4,-2,0xe4f6ff,2.3],[4,2,4,0xffffff,.38]]){
   const light=new T.DirectionalLight(color,strength)
   light.position.set(x,y,z)
   scene.add(light)
 }
 const shadow=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({
   transparent:true,depthWrite:false,
   vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'varying vec2 v;void main(){gl_FragColor=vec4(.12,.22,.16,.36*(1.-smoothstep(.0,.5,distance(v,vec2(.5)))));}'
 }))
 scene.add(shadow)
 await Promise.all(roster.map(load))
 window.pet3D={draw,hit,shadow,playLaugh,stopLaugh}
 // Use the actual models for portraits, in the same lighting as the play area.
 const icon=document.createElement('canvas')
 icon.width=300
 icon.height=175
 const ctx=icon.getContext('2d')
 const portraits=roster.map(({index,name,rage=0})=>{
   draw(index,0,0,rage>0,0,new DOMMatrix(),rage)
   const factor=canvas.width/600
   ctx.clearRect(0,0,300,175)
   ctx.drawImage(canvas,0,8*factor,canvas.width,350*factor,0,0,300,175)
   return {index,name,rage,portrait:icon.toDataURL()}
 })
 canvas.hidden=true
 window.dispatchEvent(new CustomEvent('petsready',{detail:portraits}))
}
// LongCat's tail is a curled tube. Its four bones leave kinks when fully
// straightened, so pose the original cross-sections along a continuous arc.
function prepareWuTail(meshes,spineEnd){
 const parts=meshes.filter(m=>m.userData.part==='Tail')
 const rings=[],lookup=new Map()
 // The GLB stores ten points per ring, duplicated at facet and stripe seams.
 // Coat contains the first ten rings, Stripe shares six and adds the tip.
 for(const mesh of parts){
   const pos=mesh.geometry.attributes.position
   for(let i=0;i<pos.count;i++){
     const point=new T.Vector3().fromBufferAttribute(pos,i)
     const key=point.toArray().join(',')
     if(!lookup.has(key)){
       if(lookup.size%10===0)rings.push([])
       const vertex={point,refs:[]}
       rings.at(-1).push(vertex)
       lookup.set(key,vertex)
     }
     lookup.get(key).refs.push({pos,i})
   }
 }
 const centers=rings.map(r=>r.reduce((v,a)=>v.add(a.point),new T.Vector3()).divideScalar(r.length))
 const lengths=centers.map((c,i)=>i?c.distanceTo(centers[i-1]):0)
 rings.forEach((r,i)=>r.forEach(({point})=>point.sub(centers[i])))
 // Body is the last spinal joint between the hips. The first segment
 // stays inside the rump. Keep the original arc length outside the coat.
 const exit=spineEnd.clone().add(new T.Vector3(.44,.37,0))
 const outside=lengths.reduce((a,b)=>a+b,0)
 const scale=outside/(outside-lengths[1])
 const tucked=[0,.42,.72,.94,1.12,1.35,1.74,2.04,2.37,2.68]
 const x=new T.Vector3(1,0,0),y=new T.Vector3(0,1,0),z=new T.Vector3(0,0,1)
 const base=new T.Quaternion(),frame=new T.Quaternion(),center=new T.Vector3(),v=new T.Vector3()
 let previous
 return (p,t)=>{
   if(p===0&&previous===0)return
   previous=p
   const lift=T.MathUtils.smoothstep(p,0,1)
   const rise=T.MathUtils.smoothstep(p,.18,.84)
   const straight=T.MathUtils.smoothstep(p,.34,.82)
   const tilt=T.MathUtils.lerp(-1.05,Math.PI/2-.045,rise)
   base.setFromAxisAngle(z,tilt).multiply(frame.setFromAxisAngle(x,-Math.PI*(1-lift)))
   // Sweep behind the hips while uncoiling, then return to the side view.
   const sweep=T.MathUtils.smoothstep(p,.19,.48)*(1-T.MathUtils.smoothstep(p,.52,.79))
   base.premultiply(frame.setFromAxisAngle(y,.55*sweep))
   const tip=.26+.07*Math.sin(t*2.5)
   const angles=tucked.map((a,i)=>T.MathUtils.lerp(a,tip*T.MathUtils.smoothstep(i,7,9),straight))
   rings.forEach((ring,i)=>{
     if(i<2){
       center.copy(i===0?spineEnd:exit)
       // Keep both centers fixed. Turn the outer ring perpendicular to the
       // shaft so its projected thickness does not collapse at high angles.
       if(i===0)frame.identity()
       else frame.copy(base)
     }else{
       const j=i-2,angle=angles[j]
       frame.setFromAxisAngle(z,angle).premultiply(base)
       center.addScaledVector(v.copy(x).applyQuaternion(frame),lengths[i]*scale)
       frame.setFromAxisAngle(z,(angle+(angles[j+1]??angle))/2).premultiply(base)
     }
     ring.forEach(({point,refs},j)=>{
       const theta=j*Math.PI/5,r=point.length()*(i===1?1.13:1)
       v.set(0,r*Math.sin(theta),-r*Math.cos(theta)).applyQuaternion(frame).add(center)
       for(const {pos,i} of refs)pos.setXYZ(i,v.x,v.y,v.z)
     })
   })
   for(const {geometry} of parts){
     geometry.attributes.position.needsUpdate=true
     geometry.computeVertexNormals()
     geometry.computeBoundingSphere()
   }
 }
}
const backCurve=x=>Math.max(0,1-(x/1.85)**2)**2
// Bend the coat and its stripes together. Keep the shoulder and hip joints fixed.
function prepareArch(root,meshes){
 const body=meshes.filter(m=>m.userData.part==='Body')
 const original=body.map(m=>m.geometry.attributes.position.array.slice())
 const coat=body.find(m=>m.material.name.includes('Coat')).material
 const tufts=[]
 for(let i=0;i<14;i++){
   const x=-1.49+i*.224
   const w=.18+.045*Math.cos(i*2),h=.29+.085*Math.sin(i*2.45)
   const geometry=new T.BufferGeometry()
   geometry.setAttribute('position',new T.Float32BufferAttribute([
     -w,0,.07, w,0,.07, 0,-.04,.39, 0,0,-.19, .09+x*.056,h,.14
   ],3))
   geometry.setIndex([0,2,4,2,1,4,1,3,4,3,0,4])
   geometry.computeVertexNormals()
   const tuft=new T.Mesh(geometry,coat)
   tuft.userData.part='Body'
   root.add(tuft)
   meshes.push(tuft)
   tufts.push({tuft,x})
 }
 let previous=-1
 return rage=>{
   const lift=.76*rage
   if(previous===rage)return lift
   previous=rage
   body.forEach(({geometry},j)=>{
     const pos=geometry.attributes.position,base=original[j]
     for(let i=0;i<pos.count;i++){
       const bend=backCurve(base[i*3])
       pos.setY(i,base[i*3+1]+bend*lift)
       pos.setZ(i,base[i*3+2]*(1+.14*bend*rage))
     }
     pos.needsUpdate=true
     geometry.computeVertexNormals()
   })
   for(const {tuft,x} of tufts){
     tuft.position.set(x,2.08+backCurve(x)*lift,0)
     tuft.rotation.z=Math.atan(-4*x/1.85**2*(1-(x/1.85)**2)*lift)
     tuft.scale.setScalar(Math.max(.001,rage))
   }
   return lift
 }
}
// The neck base is bound to Body. Only the middle and tip follow Head.
function prepareTurtle(meshes,head){
 const pivot=head.bone.getWorldPosition(new T.Vector3())
 const rim=[],neck=[]
 for(const mesh of meshes){
   const part=mesh.userData.part
   if(part!=='Shell'&&part!=='Body'&&!(part==='Head'&&mesh.material.name.includes('Chartreuse')))continue
   const pos=mesh.geometry.attributes.position
   for(let i=0;i<pos.count;i++){
     const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i)
     if(part==='Body'){
       // Keep the shoulders behind the open rim as the upper shell rises.
       if(z>.3)rim.push({pos,i,y,lift:(y-.42)*1.25*T.MathUtils.smoothstep(z,.3,.55)})
     }else if(part==='Shell'){
       // Split the two lips along the underside of the gold trim.
       const upper=y>.51||Math.abs(y-.45)<.001||
         Math.abs(y-.405)<.001
       const lift=T.MathUtils.smoothstep(z,.22,.91)*(upper ? .30 : -.18)
       if(lift)rim.push({pos,i,y,lift})
     }else if(z<.6||Math.abs(z+.414*(y-.457)-.797)<.003){
       // The middle ring lies in a tilted plane in the bind pose.
       const base=z<.6
       neck.push({pos,i,base,x:x*(base ? .62 : .78),y:(y-(base ? .362 : .457))*(base ? .38 : .62)})
     }
   }
 }
 return (p,r,close,t)=>{
   const open=1-close
   const size=.9-.48*r-.19*close
   const cy=.63+.30*p-.17*r+.012*Math.sin(t*2)
   const cz=1.37+.31*p-.28*r-.67*close
   move('Head',0,cy-pivot.y-size*(.63-pivot.y),cz-pivot.z-size*(1.13-pivot.z),size)
   for(const {pos,i,y,lift} of rim){
     pos.setY(i,y+lift*open)
     pos.needsUpdate=true
   }
   // Only the middle ring needs to undo the head transform.
   const radius=Math.min(1,size*1.45)*open
   // Keep the underside clear of the plastron. Tilt the bend beyond the lip.
   for(const {pos,i,base,x,y} of neck){
     const height=base ? .49 : .52+.055*p-.02*r
     const depth=base ? .66 : 1.04+.12*p-y*(.06+.1*p)
     if(base)pos.setXYZ(i,x*radius,height+y*radius,depth)
     else pos.setXYZ(i,x*radius/size,.63+(height+y*radius-cy)/size,
       1.13+(Math.min(depth,cz-.04)-cz)/size)
     pos.needsUpdate=true
   }
 }
}
function move(part,x,y,z,scale=1){
 const {bone,base,inverse}=current.bones[part]
 bone.position.set(x,y,z).applyQuaternion(inverse).add(base)
 bone.scale.setScalar(scale)
}
function draw(index,p,r,angry,t,matrix,rage=0,laughAge=-1,wu,attackAge=-1){
 current=pets.get(index)
 canvas.hidden=!current
 if(!current)return
 const {root,bones,meshes,config}=current
 // A safe window permits contact. Only earned affection softens Wu's face and back.
 if(index===8&&p<=0)angry=true
 const lift=current.arch?.(rage)
 const isTurtle=index===3
 for(const pet of pets.values())pet.root.visible=pet===current
 // Give the upright tail headroom without rescaling the cat or its hit targets.
 const headroom=index===8&&wu?84:0
 const w=600*matrix.a,h=(400+headroom)*matrix.d
 const ratio=Math.min(devicePixelRatio,2,1800/w)
 if(canvas.width!==Math.floor(w*ratio)||canvas.height!==Math.floor(h*ratio))
   renderer.setSize(w*ratio,h*ratio,false)
 Object.assign(canvas.style,{left:matrix.e+'px',top:(matrix.f-headroom*matrix.d)+'px',width:w+'px',height:h+'px'})
 camera.rotation.x=isTurtle?-.31:-.09
 camera.position.set(0,0,1200).applyQuaternion(camera.quaternion)
 const shadow=window.pet3D.shadow
 shadow.position.set(isTurtle?8:0,isTurtle?-110+6*r:-135,-400)
 shadow.position.applyQuaternion(camera.quaternion)
 shadow.quaternion.copy(camera.quaternion)
 shadow.scale.set(isTurtle?515:config.index===8?585:405,isTurtle?94:52,1)
 const face=index===9?poseBoss(current,laughAge,p,t):0
 const head=bones.Head
 if(!isTurtle){
   if(index!==8&&index!==9){
    head.bone.quaternion.copy(head.rotation)
    head.bone.rotateZ((.025+.13*p)*Math.sin(t*2.5))
   }
   const tail=bones['Tail.01']
   if(index===1){
     const lift=(p+T.MathUtils.smoothstep(p,0,1))*.5
     for(const joint of [tail,bones['Tail.02'],bones['Tail.03']]){
       joint.bone.quaternion.slerpQuaternions(joint.lowered,joint.rotation,lift)
     }
     const swayAxis=new T.Vector3(0,1,0).applyQuaternion(tail.inverse)
     tail.bone.rotateOnWorldAxis(swayAxis,.11*lift*Math.sin(t*3))
   }else if(index===8){
     config.poseTail(p,t)
   }else if(tail){
     tail.bone.quaternion.copy(tail.rotation)
     tail.bone.rotateZ((.09+.16*p)*Math.sin(t*3))
   }
 }else{
   const close=T.MathUtils.smoothstep(r,.75,1)
   const tuck=.48*r+.52*close
   root.position.y=-73-49*r
   config.poseNeck(p,r,close,t)
   for(const key of Object.keys(bones)){
     if(!/Flipper|Tail/.test(key))continue
     const {base,inverse}=bones[key]
     const pos=base.clone().applyQuaternion(inverse.clone().invert())
     move(key,-pos.x*tuck,.18*tuck,-pos.z*tuck,1-.84*tuck)
     // Sweep the far forefoot back so it stays clear of the raised chin.
     if(key==='ForeFlipper.R'){
       const {bone,rotation}=bones[key]
       const axis=new T.Vector3(0,1,0).applyQuaternion(inverse)
       bone.quaternion.copy(rotation).premultiply(new T.Quaternion().setFromAxisAngle(axis,-1.08*(1-tuck)))
     }
   }
 }
 const chewing=index===8&&wu?.phase==='chew'
 const bite=chewing ? .5-.5*Math.cos((t-wu.since/1000)*Math.PI*5):0
 if(index===8){
   head.bone.position.copy(head.base)
   head.bone.position.y-=.055*bite
   const age=t*1000-wu?.since
   const attack=wu?.phase==='hiss'
   const raise=attack?T.MathUtils.smoothstep(age,0,150)*(1-T.MathUtils.smoothstep(age,155,310)):0
   const slash=attack?T.MathUtils.smoothstep(age,145,270)*(1-T.MathUtils.smoothstep(age,290,550)):0
   const leg=bones['Foreleg.R']
   const axis=new T.Vector3(0,0,1).applyQuaternion(leg.inverse)
   leg.bone.quaternion.copy(leg.rotation).premultiply(new T.Quaternion().setFromAxisAngle(axis,1.72*raise-.43*slash))
   const paw=bones['FrontPaw.R']
   paw.bone.scale.setScalar(1+.75*(raise+slash))
   root.position.x=config.x+12*raise+3*slash
   head.glare.visible=angry
 }
 const impact=index===7?poseRajang(current,attackAge,camera):null
 const blink=Math.max(0,1-Math.abs((t%3.7)-3.4)*11)
 for(const mesh of meshes){
   mesh.visible=!isTurtle||r<.995||['Body','Shell'].includes(mesh.userData.part)
   if(mesh.isSkinnedMesh)mesh.boundingSphere=null
   if(!mesh.morphTargetInfluences)continue
   const weights=mesh.morphTargetInfluences,keys=mesh.morphTargetDictionary
   if(keys.Laugh!==undefined){
     const open=face[mesh.userData.facePose]||0
     weights[keys.Laugh]=/Leg|Foot/.test(mesh.userData.part)?0:T.MathUtils.smoothstep(p,.12,.62)*(1-open)
     weights[keys.HandsUp]=open
   }
   if(keys.Angry===undefined)continue
   const opening=chewing&&mesh.material.name.includes('Cocoa')?bite:0
   if(index===8)weights[keys.Surprise]=opening
   weights[keys.Angry]=angry?1-opening:0
   weights[keys.Happy]=angry||index===9?0:Math.min(1,p*1.6)*(1-opening)
   weights[keys.Blink]=angry||laughAge>=0?0:blink*(1-weights[keys.Happy])
 }
 if(headroom){
   camera.top+=headroom
   camera.updateProjectionMatrix()
 }
 renderer.render(scene,camera)
 if(headroom){
   camera.top-=headroom
   camera.updateProjectionMatrix()
 }
 const center=new T.Vector3(...config.center)

 const pos=center.applyMatrix4(root.matrixWorld)
 if(isTurtle){
   const pivot=head.bone.getWorldPosition(new T.Vector3())
   const rest=head.base.clone().applyMatrix4(head.bone.parent.matrixWorld)
   pos.sub(rest).multiplyScalar(head.bone.scale.x).add(pivot)
 }
 pos.project(camera)
 const target={impact,x:300+300*pos.x,y:200-200*pos.y,rx:config.radius[0],ry:config.radius[1]}
 if(index===7){
   target.arms=[-1,1].map(side=>{
     const arm=new T.Vector3(side*1.47,2.62,.6).applyMatrix4(root.matrixWorld).project(camera)
     return {x:300+300*arm.x,y:200-200*arm.y,rx:28,ry:37,angle:-side*24}
   })
 }
 if(index===8){
   // Keep the petting area on the dorsal coat just ahead of the fixed tail base.
   const x=1.64
   const spine=new T.Vector3(x,1.85+backCurve(x)*lift,.18).applyMatrix4(root.matrixWorld).project(camera)
   target.spine={x:300+300*spine.x,y:200-200*spine.y,rx:36,ry:21,angle:12+16*rage}
   current.wuTarget=target
 }
 return target
}
function hit(x,y){
 ray.setFromCamera({x:x/300-1,y:1-y/200},camera)
 const contact=ray.intersectObjects(current.meshes,false).find(h=>h.object.visible)
 if(!contact)return null
 const part=contact.object.userData.part
 const local=current.root.worldToLocal(contact.point)
 let sign=0
 const {index}=current.config
 if(index===5)sign=/Head|Ear/.test(part)?1:/Foot|Tail/.test(part)?-1:0
 else if(index===6)sign=/Head|Ear|Body/.test(part)?1:/Tail|Foreleg|Haunch/.test(part)?-1:0
 else if(index===7){
   // The elbow cap shares a mesh with the forearm. The high mane belongs to Body.
   const upper=part.startsWith('Arm.')||part.startsWith('Forearm.')&&local.y>=1.58
   const chest=part==='Body'&&local.y<2.88&&local.z>-.3
   sign=upper||chest?1:/Head|Horn|Ear|Hand/.test(part)?-1:0
 }
 else if(index===8){
   const hint=current.wuTarget
   const s=hint.spine,a=s.angle*Math.PI/180,dx=x-s.x,dy=y-s.y
   const base=part==='Body'&&((dx*Math.cos(a)+dy*Math.sin(a))/s.rx)**2+((dy*Math.cos(a)-dx*Math.sin(a))/s.ry)**2<=1
   const inHead=((x-hint.x)/hint.rx)**2+((y-hint.y)/hint.ry)**2<=1
   sign=part==='Head'||part.startsWith('Ear.')||inHead||base?1:-1
 }
 else if(index===9)sign=part==='Body'&&local.y<2.85||part.startsWith('Hand')?1:/Eye|Head|Foot|Leg/.test(part)||local.y>3?-1:0
 else if(index===1){
   if(/Head|Ear|Tail/.test(part))sign=1
   else if(part==='Body')sign=local.z<0||Math.abs(local.x)>.38?1:-1
   else if(local.y<.27)sign=-1
   else if(part.startsWith('Haunch'))sign=1
 }else if(part==='Head')sign=1
 else if(/Flipper|Tail/.test(part))sign=-1
 return {part,sign}
}
window.addEventListener('DOMContentLoaded',()=>init().catch(error=>console.error('PitchUp 3D',error)),{once:true})
