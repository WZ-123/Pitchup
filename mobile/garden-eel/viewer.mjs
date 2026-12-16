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
cam.position.set(8.6,4.7,10)
orbit.target.set(0,1.67,0);orbit.update();orbit.saveState()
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
shade.rotation.x=-Math.PI/2;shade.position.y=.001;scene.add(shade)
function resize(){
 const w=stage.clientWidth,h=stage.clientHeight,t=Math.max(2.27,1.8*h/w)
 gl.setSize(w,h);cam.top=t;cam.bottom=-t;cam.right=t*w/h;cam.left=-cam.right;cam.updateProjectionMatrix()
}
new ResizeObserver(resize).observe(stage);resize()
const meshes=[],bones={},buttons=[...document.querySelectorAll('[data-k]')],keys=buttons.slice(1).map(o=>o.dataset.k)
const vals=Object.fromEntries(keys.map(k=>[k,0]))
let mode='Neutral',before='Neutral',last=0,tap=0,start,reduce=matchMedia('(prefers-reduced-motion:reduce)').matches
function choose(k){
 if(k==='Hide'&&mode==='Hide')k='Neutral'
 mode=k
 for(const b of buttons)b.setAttribute('aria-pressed',b.dataset.k===mode)
 $('#hide').innerText=k==='Hide'?'探头':'躲藏'
}
for(const b of buttons)b.onclick=()=>{tap=0;choose(b.dataset.k)}
$('#reset').onclick=()=>{choose('Neutral');tap=0;orbit.reset()}
const ray=new T.Raycaster()
function hit(e){
 const r=stage.getBoundingClientRect()
 ray.setFromCamera({x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/r.height},cam)
 for(const m of meshes){m.computeBoundingSphere();m.boundingBox=null}
 const h=ray.intersectObjects(meshes,false)[0]
 if(!h)return ''
 let a=h.object;while(a&&!a.userData.part)a=a.parent
 return h.object.material.name.startsWith('Head')?'Head':a?.userData.part
}
stage.addEventListener('pointerdown',e=>{
 const zone=hit(e)
 start={x:e.clientX,y:e.clientY,zone}
 if(zone==='Head'&&mode!=='Hide'){
  before=mode;choose('Happy');tap=performance.now()+990
  orbit.enabled=false
 }
},true)
stage.onpointermove=e=>{
 if(start?.zone==='Head'&&e.buttons&&mode==='Happy')tap=performance.now()+920
}
window.addEventListener('pointerup',e=>{
 orbit.enabled=true
 if(start&&Math.hypot(e.clientX-start.x,e.clientY-start.y)<7){
  if(mode==='Hide'||start.zone==='Base')choose('Hide')
  else if(start.zone==='Body'){before=mode;choose('Surprise');tap=performance.now()+770}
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
  vals[k]=T.MathUtils.damp(vals[k],to,k==='Hide'?8:18,dt)
 }
 const vis=1-vals.Hide
 for(const o of meshes){
  for(const [key,i] of Object.entries(o.morphTargetDictionary??{}))o.morphTargetInfluences[i]=vals[key]*(key==='Hide'?1:vis)
 }
 for(const [i,k] of ['Body','Body.01','Body.02','Body.03','Body.04','Head'].entries()){
  const joint=bones[k];joint.quaternion.copy(joint.rest)
  const a=reduce?0:vis*vis
  joint.rotateZ(a*(.032*Math.sin(1.68*s-.67*i)+vals.Happy*.048*Math.sin(6.2*s-.35*i)))
  joint.rotateX(a*(.014*Math.cos(1.61*s+i*.3)+vals.Happy*.023))
 }
 gl.render(scene,cam);requestAnimationFrame(animate)
}
new GLTFLoader().parse(Uint8Array.from(atob(models[0]),v=>v.charCodeAt(0)).buffer,'',({scene:eel})=>{
 eel.traverse(o=>{
  if(o.isBone){bones[o.userData.part]=o;o.rest=o.quaternion.clone()}
  if(o.isMesh){meshes.push(o);o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false}
 })
 scene.add(eel)
 stage.dataset.ready='true'
 requestAnimationFrame(animate)
},()=>{$('#tip').innerText='加载失败，请使用支持 WebGL 2 的浏览器打开'})
