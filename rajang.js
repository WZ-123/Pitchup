import {Vector3 as V,Quaternion,Euler,MathUtils} from 'three'

const smooth=MathUtils.smoothstep
const rotation=(x,y,z)=>new Quaternion().setFromEuler(new Euler(x,y,z,'YXZ'))
// Express a model-space rotation in the joint's resting parent frame.
function turn(joint,q){
 const {bone,inverse,rotation}=joint
 bone.quaternion.copy(inverse).multiply(q).multiply(inverse.clone().invert()).multiply(rotation)
}

// Keep each segment at its original length while the elbow swings out.
function reach(root,arm,elbow,wrist,target,side,weight){
 const position=j=>root.worldToLocal(j.bone.getWorldPosition(new V()))
 const shoulder=position(arm)
 const axis=target.clone().sub(shoulder)
 const a=elbow.base.length(),b=wrist.base.length()
 const distance=MathUtils.clamp(axis.length(),b-a+.03,a+b-.001)
 axis.normalize()
 const along=(distance*distance+a*a-b*b)/(2*distance)
 const pole=new V(side,.2,-.6)
 pole.addScaledVector(axis,-pole.dot(axis)).normalize()
 const bend=shoulder.clone().addScaledVector(axis,along).addScaledVector(pole,Math.sqrt(Math.max(0,a*a-along*along)))
 function aim(start,end,to){
   const origin=position(start)
   const q=new Quaternion().setFromUnitVectors(position(end).sub(origin).normalize(),to.clone().sub(origin).normalize())
   const parent=root.getWorldQuaternion(new Quaternion()).invert().multiply(start.bone.parent.getWorldQuaternion(new Quaternion()))
   const local=parent.clone().invert().multiply(q).multiply(parent).multiply(start.rotation)
   start.bone.quaternion.slerp(local,weight)
 }
 aim(arm,elbow,bend)
 aim(elbow,wrist,target)
}

// Five impacts at 0.46, 0.94, 1.42, 1.90 and 2.38 s in rajang-angry.wav.
export function poseRajang({root,bones,config},age,camera){
 for(const name of ['Body','Arm.L','Arm.R','Forearm.L','Forearm.R','Hip.L','Hip.R']){
   const joint=bones[name]
   joint.bone.quaternion.copy(joint.rotation)
   joint.bone.position.copy(joint.base)
 }
 root.position.set(config.x,config.y,0)
 root.scale.setScalar(config.scale)
 // Lift the chin clear of the chest at rest, keeping the original attack pose.
 const weight=smooth(age,0,.24)*(1-smooth(age,2.53,3.05))
 const rest=1-weight
 const head=bones.Head
 head.bone.position.copy(head.base).add(new V(0,.84*rest,0).applyQuaternion(head.inverse))
 head.bone.scale.setScalar(1-.09*rest)
 head.bone.quaternion.premultiply(rotation(-.32*rest,0,0))
 if(age<0||age>=3.05)return
 const beat=(age-.46)/.48
 const step=MathUtils.clamp(Math.round(beat),0,4)
 const side=step%2?-1:1
 const dt=age-(.46+.48*step)
 const impact=Math.exp(-Math.pow((dt-.036)/.086,2))*weight
 const twist=Math.cos(beat*Math.PI)*weight
 const body=rotation(.06*weight+.23*impact,-.45*twist,-.24*twist)
 turn(bones.Body,body)
 // Hold the hind legs in place as the chest pivots around the pelvis.
 for(const s of ['L','R']){
   const hip=bones['Hip.'+s]
   const inverse=body.clone().invert()
   turn(hip,inverse)
   hip.bone.position.applyQuaternion(hip.inverse.clone().invert()).applyQuaternion(inverse).applyQuaternion(hip.inverse)
 }
 bones.Head.bone.rotateX(-.18*weight+.21*impact)
 root.position.x+=26*twist
 root.scale.setScalar(MathUtils.lerp(config.scale,61,weight)*(1+.075*weight+.025*impact))
 for(const sign of [-1,1]){
   const suffix=sign===1?'.L':'.R'
   const n=MathUtils.clamp(Math.round((beat-(sign===1?0:1))/2)*2+(sign===1?0:1),sign===1?0:1,sign===1?4:3)
   const offset=age-(.46+.48*n)
   const lift=smooth(offset,-.68,-.19)*(1-smooth(offset,-.19,.005))
   const swing=smooth(offset,-.22,0)*(1-smooth(offset,.06,.38))
   const target=new V(sign*(1.84+.62*lift-1.04*swing),.42+3.62*lift,1.06+1.31*lift+1.26*swing)
   reach(root,bones['Arm'+suffix],bones['Forearm'+suffix],bones['Hand'+suffix],target,sign,weight)
 }
 if(dt<0||dt>.23)return
 const hand=bones[side>0?'Hand.L':'Hand.R'].bone.getWorldPosition(new V()).project(camera)
 return {x:300+300*hand.x,y:200-200*hand.y+22,u:dt/.23}
}
