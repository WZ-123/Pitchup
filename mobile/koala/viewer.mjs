import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
const $=q=>document.querySelector(q),stage=$('#stage')
const scene=new T.Scene(),cam=new T.OrthographicCamera(-2,2,2,-2,.01,80)
const gl=new T.WebGLRenderer({alpha:true,antialias:true})
gl.setPixelRatio(Math.min(2,devicePixelRatio))
stage.append(gl.domElement)
gl.shadowMap.enabled=true
gl.shadowMap.type=T.PCFSoftShadowMap
const orbit=new OrbitControls(cam,gl.domElement)
orbit.enablePan=false;orbit.minZoom=.65;orbit.maxZoom=2.5;orbit.minPolarAngle=.18;orbit.maxPolarAngle=1.61
cam.position.set(1.43,3.85,11.1)
orbit.target.set(.48,2.166,0);orbit.update();orbit.saveState()
scene.add(new T.HemisphereLight(0xfffbf5,0xdde5fb,1.52))
const key=new T.DirectionalLight(0xffeccc,2)
key.position.set(-3,7,4);key.castShadow=true;key.shadow.mapSize.set(1024,1024)
Object.assign(key.shadow.camera,{left:-3,right:3,top:3,bottom:-3})
key.shadow.normalBias=.009;key.shadow.radius=5
scene.add(key)
const rim=new T.DirectionalLight(0xe6faff,1.63);rim.position.set(2,4,-3);scene.add(rim)
const plane=new T.Mesh(new T.PlaneGeometry(20,20),new T.ShadowMaterial({color:0x3d717d,opacity:.19}))
plane.rotation.x=-Math.PI/2;plane.position.y=-.001;plane.receiveShadow=true;scene.add(plane)
const shade=new T.Mesh(new T.PlaneGeometry(4.6,4.6),new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying vec2 c;void main(){c=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 c;void main(){vec2 p=abs(c-.5);float d=pow(pow(p.x,6.)+pow(p.y,6.),1./6.);gl_FragColor=vec4(.12,.31,.39,.34*(1.-smoothstep(.18,.334,d)));}'}))
shade.scale.set(1.2,.83,1);shade.position.x=.23;shade.rotation.x=-Math.PI/2;shade.position.y=.001;scene.add(shade)
function resize(){
 const w=stage.clientWidth,h=stage.clientHeight,t=Math.max(2.7,2.57*h/w)
 gl.setSize(w,h);cam.top=t;cam.bottom=-t;cam.right=t*w/h;cam.left=-cam.right;cam.updateProjectionMatrix()
}
new ResizeObserver(resize).observe(stage);resize()
const meshes=[],bones={},buttons=[...document.querySelectorAll('[data-k]')],keys=buttons.slice(1).map(o=>o.dataset.k)
const vals=Object.fromEntries(keys.map(k=>[k,0]))
let mode='Neutral',before='Neutral',last=0,tap=0,start,reduce=matchMedia('(prefers-reduced-motion:reduce)').matches
function choose(k){
 mode=k
 for(const b of buttons)b.setAttribute('aria-pressed',b.dataset.k===mode)
}
const trees=[]
function tree(v){
 $('#tree').setAttribute('aria-pressed',String(v))
 for(const m of trees)m.visible=v
 shade.visible=v
 plane.visible=v
}
$('#tree').onclick=()=>tree($('#tree').getAttribute('aria-pressed')!=='true')
for(const b of buttons)b.onclick=()=>{tap=0;choose(b.dataset.k)}
$('#reset').onclick=()=>{choose('Neutral');tap=0;tree(true);orbit.reset()}
const ray=new T.Raycaster()
function hit(e){
 const r=stage.getBoundingClientRect()
 ray.setFromCamera({x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/r.height},cam)
 for(const m of meshes){if(m.isSkinnedMesh){m.computeBoundingSphere();m.boundingBox=null}}
 const h=ray.intersectObjects(meshes.filter(m=>m.visible),false)[0]
 if(!h)return ''
 let a=h.object;while(a&&!a.userData.part)a=a.parent
 return a?.userData.part
}
stage.addEventListener('pointerdown',e=>{
 const zone=hit(e)
 start={x:e.clientX,y:e.clientY,zone}
 if(zone==='Head'||zone?.startsWith('Ear')){
  if(!tap)before=mode
  choose('Happy');tap=performance.now()+1050
 }
},true)
window.addEventListener('pointerup',e=>{
 if(start?.zone&&Math.hypot(e.clientX-start.x,e.clientY-start.y)<7){
  if(start.zone!=='Head'&&!start.zone.startsWith('Ear')){
   if(!tap)before=mode
   choose('Surprise');tap=performance.now()+940
  }
 }
 start=null
})
window.addEventListener('pointercancel',()=>{orbit.enabled=true;start=null})
function animate(now){
 const dt=Math.min(.06,(now-last)/1000);last=now
 const s=now/1000
 if(tap&&now>tap){if(mode==='Happy'||mode==='Surprise')choose(before);tap=0}
 for(const k of keys){
  let to=mode===k?1:0
  if(mode==='Neutral'&&k==='Blink'&&!reduce)to=Math.max(0,1-Math.abs(s%4.6-3.94)/.113)
  vals[k]=T.MathUtils.damp(vals[k],to,18,dt)
 }
 for(const o of meshes){
  for(const [key,i] of Object.entries(o.morphTargetDictionary??{}))o.morphTargetInfluences[i]=vals[key]
 }
 for(const side of ['L','R']){
  const e=bones['Ear.'+side]
  e.quaternion.copy(e.rest)
  if(!reduce)e.rotateX((.03+.16*vals.Happy)*Math.sin(s*(vals.Happy>.01?9:2)))
 }
 const head=bones.Head
 head.quaternion.copy(head.rest)
 if(!reduce){
  head.rotateZ(.036*Math.sin(1.6*s)+.092*vals.Happy)
  head.rotateX(.017*Math.cos(1.8*s)+.085*vals.Surprise-.085*vals.Angry)
 }
 gl.render(scene,cam);requestAnimationFrame(animate)
}
new GLTFLoader().parse(Uint8Array.from(atob(models[0]),v=>v.charCodeAt(0)).buffer,'',({scene:koala})=>{
 koala.traverse(o=>{
  if(o.isBone){bones[o.userData.part]=o;o.rest=o.quaternion.clone()}
  if(o.isMesh){meshes.push(o);if(!o.isSkinnedMesh)trees.push(o);o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false}
 })
 scene.add(koala)
 stage.dataset.ready='true'
 requestAnimationFrame(animate)
},()=>{$('#tip').innerText='加载失败，请使用支持 WebGL 2 的浏览器打开'})
