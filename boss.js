import * as T from 'three'
import recording from './audio/boss-laugh.wav'

// Mono PCM16. Locate the data chunk after any encoder metadata.
const wav=new DataView(recording.buffer,recording.byteOffset,recording.byteLength)
let offset=12
while(wav.getUint32(offset)!==0x64617461){
 const size=wav.getUint32(offset+4,true)
 offset+=8+size+(size&1)
}
const rate=wav.getUint32(24,true)
const samples=new Float32Array(wav.getUint32(offset+4,true)/2)
const energy=[]
for(let i=0;i<samples.length;i++){
 samples[i]=wav.getInt16(offset+8+2*i,true)/32768
 const frame=Math.floor(i*30/rate)
 energy[frame]=(energy[frame]||0)+samples[i]**2*30/rate
}
let source,buffer
export function stopLaugh(){
 source?.stop()
 source=null
}
export function playLaugh(context,age){
 stopLaugh()
 if(!context||age>=samples.length/rate)return
 if(!buffer){
   buffer=context.createBuffer(1,samples.length,rate)
   buffer.copyToChannel(samples,0)
 }
 source=context.createBufferSource()
 source.buffer=buffer
 source.connect(context.destination)
 source.start(0,age)
}

// Reference at 30 fps. Frame, forward bend, side bend, torso turn,
// face roll and pitch, open eyes, wrist lift and hand separation.
// Positive pitch looks down. The feet stay planted through the turns.
const poses=[
 [0,.24,.19,0,.21,.08,0,0,0],
 [8,-.04,.13,.07,.15,-.15,0,.02,.04],
 [12,-.03,.08,.1,.09,-.14,0,0,.06],
 [16,.15,.02,.19,.03,.01,0,-.05,0],
 [20,.48,-.05,.33,-.05,.28,0,0,.03],
 [24,.68,-.09,.48,.06,.55,0,.14,.1],
 [29,.76,-.12,.56,.28,.69,0,.22,-.02],
 [32,.75,-.12,.54,.32,.67,0,.21,-.02],
 [36,.59,-.07,.38,.23,.51,0,.16,0],
 [40,.28,.02,.2,.11,.14,0,.03,.02],
 [43,.05,.09,.07,.16,-.11,0,.01,.11],
 [46,-.06,.16,-.02,.19,-.26,0,.015,.1],
 [49,-.04,.28,-.09,.19,-.32,0,0,-.02],
 [52,.17,.47,-.14,.26,-.24,0,-.04,-.04],
 [54,.43,.63,-.15,.42,-.21,0,.04,-.035],
 [56,.74,.66,-.15,.65,.04,0,.15,-.03],
 [58,.98,.56,-.1,.93,.44,0,.26,-.03],
 [61,1.13,.37,0,1.08,.74,0,.35,-.025],
 [64,1.15,.34,.025,1.09,.79,0,.36,-.04],
 [70,1.09,.35,.025,1.05,.7,0,.33,-.025],
 [76,.99,.35,.015,.97,.56,0,.27,-.025],
 [81,.81,.34,.02,.84,.34,0,.2,-.02],
 [85,.59,.32,.04,.72,.18,0,.14,0],
 [89,.28,.24,.08,.47,.03,0,.065,.02],
 [92,.02,.07,.12,.16,-.15,0,.06,.025],
 [95,-.21,-.06,.16,-.08,-.36,.86,.12,.01],
 [99,-.36,-.15,.19,-.22,-.49,1,.16,.015],
 [105,-.44,-.2,.2,-.28,-.56,1,.18,.02],
 [115,-.46,-.19,.21,-.27,-.57,1,.19,.025],
 [119,-.52,-.13,.17,-.25,-.63,1,.18,.1],
 [122,-.55,-.02,.07,-.21,-.64,1,.13,.21],
 [125,-.44,.11,-.06,-.03,-.47,1,.02,.21],
 [128,-.07,.29,-.13,.2,-.21,.78,-.1,.15],
 [130,.3,.47,-.15,.38,.02,.09,-.08,.06],
 [132,.78,.52,-.12,.76,.28,0,.12,-.02],
 [134,1.08,.4,-.02,1,.63,0,.28,-.04],
 [136,1.18,.31,.04,1.11,.77,0,.34,-.035],
 [140,1.13,.32,.045,1.08,.7,0,.34,-.03],
 [147,.96,.35,.025,.99,.48,0,.29,-.005],
 [154,.79,.36,.02,.86,.25,0,.25,.045],
 [164,.65,.37,.02,.76,.1,0,.21,.13],
 [174,.57,.38,.02,.7,-.02,0,.16,.04],
 [180,.54,.38,.02,.68,-.065,0,.15,-.025]
]
// Matching the second half against the first gives mirrored frame pairs
// (136/223, 119/240, 29/330). Only the audio accents are independent.
for(const [frame,...values] of poses.slice(1,-1).reverse()){
 poses.push([359-frame,...values])
}
poses.push([359,-.035,.12,.08,.15,-.13,0,0,.04],[372,0,0,0,0,0,0,0,0])
// Hermite interpolation keeps velocity through intermediate poses. Limit the
// slope at reversals so fast changes never overshoot the recorded extremes.
function curve(t,k){
 t*=30
 const i=Math.max(1,poses.findIndex(row=>row[0]>=t))
 const a=poses[i-1],b=poses[i],dt=b[0]-a[0]
 const u=T.MathUtils.clamp((t-a[0])/dt,0,1)
 function slope(j){
   const l=poses[j-1],m=poses[j],r=poses[j+1]
   if(!l||!r)return 0
   const v=(m[k]-l[k])/(m[0]-l[0]),w=(r[k]-m[k])/(r[0]-m[0])
   return v*w>0?2*v*w/(v+w):0
 }
 return T.MathUtils.lerp(a[k],b[k],u*u*(3-2*u))+dt*u*(1-u)*((1-u)*slope(i-1)-u*slope(i))
}
const envelope=energy.map((v,i)=>Math.min(1,2.6*Math.sqrt(
 .5*v+.25*((energy[i-1]||0)+(energy[i+1]||0)))))
function beat(t){
 const f=30*t,j=Math.floor(f)
 return T.MathUtils.lerp(envelope[j]||0,envelope[j+1]||0,f-j)
}
const V=T.Vector3
// Solve each limb in character coordinates. The elbow/knee pole selects
// the bend direction. Preserve the original roll and end joint orientation.
function reach(root,chain,target,pole,tipRotation){
 const [a,b,c]=chain
 const start=root.worldToLocal(a.bone.getWorldPosition(new V()))
 const delta=target.clone().sub(start)
 const l=b.base.length(),m=c.base.length()
 // Ease into full arm extension so the elbows never snap straight.
 const distance=delta.length(),limit=l+m-.13
 const d=a.bone.userData.part.startsWith('Arm')&&distance>limit
   ?limit+.117*(1-Math.exp((limit-distance)/.117))
   :T.MathUtils.clamp(distance,Math.abs(l-m)+.001,l+m-.001)
 const axis=delta.normalize(),along=(l*l-m*m+d*d)/(2*d)
 const joint=pole.addScaledVector(axis,-pole.dot(axis)).normalize()
   .multiplyScalar(Math.sqrt(Math.max(0,l*l-along*along))).addScaledVector(axis,along)
 const parent=a.bone.parent.getWorldQuaternion(new T.Quaternion()).invert()
   .multiply(root.getWorldQuaternion(new T.Quaternion()))
 function aim(part,child,v){
   const rest=child.base.clone().applyQuaternion(part.rotation).normalize()
   const local=v.clone().normalize().applyQuaternion(parent)
   part.bone.quaternion.setFromUnitVectors(rest,local).multiply(part.rotation)
   parent.premultiply(part.bone.quaternion.clone().invert())
 }
 aim(a,b,joint)
 aim(b,c,axis.multiplyScalar(d).sub(joint))
 c.bone.quaternion.copy(parent).multiply(tipRotation)
}
export function poseBoss({bones,root,config},age,p,time){
 const active=age>=0&&age<12.4
 const t=active?age:12.4
 const fade=T.MathUtils.smoothstep(t,0,.085)*(1-T.MathUtils.smoothstep(t,12,12.4))
 const at=(k,lag=0)=>curve(T.MathUtils.clamp(t-lag,0,12.4),k)*fade
 const pulse=beat(t)*fade,breath=beat(t-.048)*fade,follow=beat(t-.094)*fade
 const flex=at(1),roll=at(2),turn=at(3),eyesOpen=T.MathUtils.smoothstep(at(6),.63,.93)
 const crouch=Math.max(0,at(1,-.045))
 const idle=.016*Math.sin(time*2.6)*(1-fade)
 const hips=bones.Body,waist=bones.Lumbar.bone,chest=bones.Thorax.bone
 const stomach=bones.Belly,neck=bones.Neck.bone,head=bones.Head
 const laugh=T.MathUtils.smoothstep(p,.12,.62)
 root.rotation.y=config.yaw-.27*p
 moveBone(hips,.21*roll+.28*turn,-.135*crouch-.04*breath,-.24*crouch)
 hips.bone.quaternion.copy(hips.rotation)
 hips.bone.rotateY(.5*turn)
 hips.bone.rotateZ(-.17*roll)
 hips.bone.rotateX(.28*at(1,-.04))
 waist.rotation.set(.39*flex+.04*pulse,.48*turn-.09*roll,.52*roll,'YXZ')
 chest.rotation.set(.52*at(1,.027)+.085*breath+idle,-.31*at(2,.03),1.02*at(2,.03),'YXZ')
 neck.rotation.set(.22*at(1,.04)+.16*at(5)-.06*follow,-.13*roll,.26*at(2,.04),'YXZ')
 // Keep the eye line independent of the torso. The authored laugh shape
 // already tips the face back, so compensate in the head's bind frame.
 const gaze=new T.Quaternion().setFromEuler(new T.Euler(
   at(5)*.76-.09*fade-.14*eyesOpen+.09*(breath-follow),-.36+.55*turn-.09*roll-.17*eyesOpen,at(4)*.94,'ZXY'))
 gaze.multiply(new T.Quaternion().setFromAxisAngle(new V(1,0,0),.94))
 head.bone.quaternion.copy(head.rotation)
 head.bone.rotateX(.52*laugh-idle)
 head.bone.quaternion.slerp(neck.getWorldQuaternion(new T.Quaternion()).invert().multiply(gaze),fade)
 stomach.bone.rotation.set(.105*flex,.16*roll,-.16*roll)
 stomach.bone.scale.set(1+.045*breath,1-.09*crouch-.04*breath,1+.08*follow+.045*crouch)
 stomach.bone.position.copy(stomach.base)
 stomach.bone.position.y+=idle-.04*breath
 bones.Tail.bone.quaternion.copy(bones.Tail.rotation)
 bones.Tail.bone.rotateX(-.25*at(1,.11))
 for(const side of ['L','R']){
   const s=side==='L'?1:-1
   const part=name=>bones[name+'.'+side]
   const shoulder=part('Clavicle').bone
   const shrug=beat(t-(s>0?.032:.068))*fade
   shoulder.rotation.set(0,-s*(.23*flex+.09*shrug),s*(.17*shrug-.09*flex))
   const palm=stomach.bone.localToWorld(new V(s*(.548-.205*p-.039*shrug+at(8)+.055*roll),
     .068-.065*p-.04*shrug+.065*s*roll+at(7)+.09*crouch,.648+.105*p-.1*at(8)))
   const handRotation=stomach.bone.getWorldQuaternion(new T.Quaternion())
   handRotation.premultiply(root.getWorldQuaternion(new T.Quaternion()).invert())
     .multiply(new T.Quaternion().setFromAxisAngle(new V(0,0,1),s*(.14*shrug-.13*flex)))
     .multiply(part('Hand').restWorld)
   reach(root,[part('Arm'),part('Forearm'),part('Hand')],root.worldToLocal(palm),
     new V(s*(1.05+.19*shrug),-.72+.52*flex,-.23),handRotation)
   const thigh=part('Leg')
   moveBone(thigh,.24*roll+.23*turn,-.135*crouch-.04*breath,-.21*crouch)
   reach(root,[thigh,part('Shin'),part('Foot')],part('Foot').anchor,
     new V(s*.39,0,1),part('Foot').restWorld)
 }
 return {eyesOpen,jaw:(.26*(1-pulse)+.1*Math.max(0,at(5)))*fade}
}
function moveBone({bone,base,inverse},x,y,z){
 bone.position.set(x,y,z).applyQuaternion(inverse).add(base)
}

// The supplied Laugh shape tilts the entire face back and closes the eyes.
// Reorient the original open eyes into that pose for the two upward glances.
export function prepareBoss(meshes,bones){
 for(const part of Object.values(bones)){
   part.restWorld=part.bone.getWorldQuaternion(new T.Quaternion())
   part.anchor=part.bone.getWorldPosition(new V())
 }
 for(const mesh of meshes){
   const eye=mesh.userData.part.startsWith('Eye')
   const mouth=mesh.userData.part==='Head'||mesh.material.name==='08 | Mouth'
   if(!eye&&!mouth)continue
   const g=mesh.geometry,base=g.attributes.position
   // Reuse the discarded hands-up shape slot for an independent face pose.
   const open=g.morphAttributes.position[mesh.morphTargetDictionary.HandsUp]
   const laugh=g.morphAttributes.position[mesh.morphTargetDictionary.Laugh]
   const v=new T.Vector3(),axis=new T.Vector3(1,0,0)
   const origin=new T.Vector3(0,3.78,.62),target=new T.Vector3(0,3.91,-.04)
   for(let i=0;i<base.count;i++){
     v.fromBufferAttribute(base,i)
     if(eye)v.sub(origin).applyAxisAngle(axis,-1.04).add(target)
     else{
       v.x+=laugh.getX(i)
       v.y+=laugh.getY(i)
       v.z+=laugh.getZ(i)
       // Keep the tongue behind the lower lip when the jaw turns towards the camera.
       if(mesh.material.name==='09 | Tongue'){
         v.y-=.073
         v.z-=.051
         v.x*=.83
       }else if(mesh.material.name==='08 | Mouth'){
         v.y+=.022
         v.z+=.012
         v.x*=1.07
       }
       laugh.setXYZ(i,v.x-base.getX(i),v.y-base.getY(i),v.z-base.getZ(i))
       const gap=(v.z-.02)*.86-(v.y-3.7)*.51
       v.y+=gap*.34
       v.z-=gap*.58
     }
     open.setXYZ(i,v.x-base.getX(i),v.y-base.getY(i),v.z-base.getZ(i))
   }
   mesh.userData.facePose=eye?'eyesOpen':'jaw'
 }
}
