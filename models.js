import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import cat from './Kitten.glb'
import turtle from './Turtle.glb'

import mouse from './Mouse.glb'
import tiger from './Tiger.glb'
import gorilla from './Gorilla.glb'
import longCat from './LongCat.glb'
import boss from './FinalBoss.glb'

// Camera framing in the game's 600 × 400 play area, with local-space hint centers.
const roster=[
 {index:0,data:cat,scale:127,yaw:-.52,x:-39,y:-130,center:[0,1.55,.22],radius:[94,55]},
 {index:2,data:turtle,scale:157,yaw:-1.06,x:17,y:-73,center:[0,.63,1.13],radius:[57,47]},
 {index:5,data:mouse,name:'小老鼠',scale:150,yaw:-.32,x:-16,y:-127,center:[0,1.17,.32],radius:[72,53]},
 {index:6,data:tiger,name:'老虎',scale:110,yaw:-.42,x:-30,y:-124,center:[0,1.84,.44],radius:[85,55]},
 {index:7,data:gorilla,name:'大猩猩',scale:92,yaw:-.21,x:5,y:-123,center:[0,1.02,.55],radius:[51,32]},
 {index:8,data:longCat,name:'长条猫',scale:96,yaw:0,x:-10,y:-122,center:[0,1.62,.53],radius:[103,31]},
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
 root.scale.setScalar(scale)
 root.rotation.order='YXZ'
 root.rotation.y=yaw
 root.position.set(x,y,0)
 root.visible=false
 scene.add(root)
 pets.set(index,{root,bones,meshes,config})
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
 window.pet3D={draw,hit,shadow}
 // Use the actual models for portraits, in the same lighting as the play area.
 const icon=document.createElement('canvas')
 icon.width=300
 icon.height=175
 const ctx=icon.getContext('2d')
 const portraits=roster.map(({index,name})=>{
   draw(index,0,0,false,0,new DOMMatrix())
   const factor=canvas.width/600
   ctx.clearRect(0,0,300,175)
   ctx.drawImage(canvas,0,8*factor,canvas.width,350*factor,0,0,300,175)
   return {index,name,portrait:icon.toDataURL()}
 })
 canvas.hidden=true
 window.dispatchEvent(new CustomEvent('petsready',{detail:portraits}))
}
function move(part,x,y,z,scale=1){
 const {bone,base,inverse}=current.bones[part]
 bone.position.set(x,y,z).applyQuaternion(inverse).add(base)
 bone.scale.setScalar(scale)
}
function draw(index,p,r,angry,t,matrix){
 current=pets.get(index)
 canvas.hidden=!current
 if(!current)return
 const {root,bones,meshes,config}=current
 const isTurtle=index===2
 for(const pet of pets.values())pet.root.visible=pet===current
 const w=600*matrix.a,h=400*matrix.d
 const ratio=Math.min(devicePixelRatio,2,1800/w)
 if(canvas.width!==Math.floor(w*ratio)||canvas.height!==Math.floor(h*ratio))
   renderer.setSize(w*ratio,h*ratio,false)
 Object.assign(canvas.style,{left:matrix.e+'px',top:matrix.f+'px',width:w+'px',height:h+'px'})
 camera.rotation.x=isTurtle?-.31:-.09
 camera.position.set(0,0,1200).applyQuaternion(camera.quaternion)
 const shadow=window.pet3D.shadow
 shadow.position.set(isTurtle?8:0,isTurtle?-110+6*r:-135,-400)
 shadow.position.applyQuaternion(camera.quaternion)
 shadow.quaternion.copy(camera.quaternion)
 shadow.scale.set(isTurtle?515:config.index===8?585:405,isTurtle?94:52,1)
 const head=bones.Head
 if(!isTurtle){
   if(index!==9){
    head.bone.quaternion.copy(head.rotation)
    head.bone.rotateZ((.025+.13*p)*Math.sin(t*2.5))
   }else{
     root.position.y=config.y+Math.abs(Math.sin(t*10))*p*4
   }
   const tail=bones['Tail.01']
   if(tail){
     tail.bone.quaternion.copy(tail.rotation)
     tail.bone.rotateZ((.09+.16*p)*Math.sin(t*3))
   }
 }else{
   const close=T.MathUtils.smoothstep(r,.75,1)
   const tuck=.48*r+.52*close
   root.position.y=-73-49*r
   move('Head',0,.34*p-.1*r+.012*Math.sin(t*2),.34*p-.72*tuck,1-.76*tuck)
   for(const key of Object.keys(bones)){
     if(!/Flipper|Tail/.test(key))continue
     const {base,inverse}=bones[key]
     const pos=base.clone().applyQuaternion(inverse.clone().invert())
     move(key,-pos.x*tuck,.18*tuck,-pos.z*tuck,1-.84*tuck)
   }
 }
 const blink=Math.max(0,1-Math.abs((t%3.7)-3.4)*11)
 for(const mesh of meshes){
   mesh.visible=!isTurtle||r<.995||['Body','Shell'].includes(mesh.userData.part)
   mesh.boundingSphere=null
   if(!mesh.morphTargetInfluences)continue
   const weights=mesh.morphTargetInfluences,keys=mesh.morphTargetDictionary
   if(keys.Laugh!==undefined){
     const hands=T.MathUtils.smoothstep(p,.72,1)
     weights[keys.Laugh]=T.MathUtils.smoothstep(p,.12,.62)*(1-hands)
     weights[keys.HandsUp]=hands
   }
   if(keys.Angry===undefined)continue
   weights[keys.Angry]=angry?1:0
   weights[keys.Happy]=angry?0:Math.min(1,p*1.6)
   weights[keys.Blink]=angry?0:blink*(1-weights[keys.Happy])
 }
 renderer.render(scene,camera)
 const center=new T.Vector3(...config.center)
 const pos=center.applyMatrix4(root.matrixWorld)
 if(isTurtle){
   const pivot=head.bone.getWorldPosition(new T.Vector3())
   const rest=head.base.clone().applyMatrix4(head.bone.parent.matrixWorld)
   pos.sub(rest).multiplyScalar(head.bone.scale.x).add(pivot)
 }
 pos.project(camera)
 return {x:300+300*pos.x,y:200-200*pos.y,rx:config.radius[0],ry:config.radius[1]}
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
 else if(index===7)sign=/Body|Arm/.test(part)?1:/Head|Ear|Hand/.test(part)?-1:0
 else if(index===8)sign=/Body|Head|Ear/.test(part)?1:/leg|Tail/.test(part)?-1:0
 else if(index===9)sign=part==='Body'&&local.y<2.85||part.startsWith('Hand')?1:/Eye|Head|Foot|Leg/.test(part)||local.y>3?-1:0
 else if(index===0){
   if(/Head|Ear|Tail/.test(part))sign=1
   else if(part==='Body')sign=local.z<0||Math.abs(local.x)>.38?1:-1
   else if(local.y<.27)sign=-1
   else if(part.startsWith('Haunch'))sign=1
 }else if(part==='Head')sign=1
 else if(/Flipper|Tail/.test(part))sign=-1
 return {part,sign}
}
window.addEventListener('DOMContentLoaded',()=>init().catch(error=>console.error('PitchUp 3D',error)),{once:true})
