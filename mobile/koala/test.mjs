import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {readFileSync, readdirSync, writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const results=[]
for(const dir of ['.'])for(const name of readdirSync(dir).filter(f=>f.endsWith('.glb'))){
 const glb=readFileSync(dir+'/'+name)
 const {scene}=await new GLTFLoader().parseAsync(glb.buffer.slice(glb.byteOffset,glb.byteOffset+glb.byteLength),'')
 const bones=[], meshes=[], expr=new Set()
 let head
 scene.traverse(o=>{
   if(o.isBone) bones.push(o)
   if(!o.isMesh && o.userData.part==='Head')head=o
   if(o.isMesh && o.isSkinnedMesh) {
    assert(o.isSkinnedMesh)
    meshes.push(o)
    Object.keys(o.morphTargetDictionary??{}).forEach(k=>expr.add(k))
    let x=o;while(x&&!x.userData.part)x=x.parent
    assert(x)
    const a=o.geometry.attributes.skinWeight
    for(let i=0;i<a.count;i++) assert(Math.abs(a.getX(i)+a.getY(i)+a.getZ(i)+a.getW(i)-1)<1e-5)
   }
 })
 let triangles=0
 scene.traverse(o=>{if(o.isMesh)triangles+=o.geometry.index.count/3})
 if(name==='Eucalyptus.glb'){assert(!bones.length && triangles>50);results.push({name,triangles});continue}
 assert(head?.isBone && bones.length===16, name)
 function positions(){
  scene.updateMatrixWorld(true)
  for(const m of meshes)m.skeleton.update()
  const v=new T.Vector3(),vr=[]
  for(const m of meshes)for(let i=0;i<m.geometry.attributes.position.count;i++){
   m.getVertexPosition(i,v).applyMatrix4(m.matrixWorld)
   vr.push(v.x,v.y,v.z)
  }
  assert(vr.every(Number.isFinite))
  return vr
 }
 const rest=positions()
 const delta=()=>positions().reduce((a,b,i)=>Math.max(a,Math.abs(b-rest[i])),0)
 assert(Math.min(...rest.filter((_,i)=>i%3===1))>.3,name)
 for(const bone of bones){
  const q=bone.quaternion.clone()
  bone.rotateX(.12)
  assert(delta()>.0001,[name,bone.name].join(' '))
  bone.quaternion.copy(q)
 }
 for(const k of ['Blink','Happy','Surprise','Angry']){
  assert(expr.has(k))
  for(const m of meshes)if(m.morphTargetDictionary?.[k]!==undefined)m.morphTargetInfluences[m.morphTargetDictionary[k]]=1
  assert(delta()>.005,name+' '+k)
  for(const m of meshes)m.morphTargetInfluences?.fill(0)
 }
 assert(delta()<.00001)
 results.push({name,triangles,bones:bones.length,expressions:[...expr],meshCount:meshes.length})
 console.log(name,bones.length,expr.size)
}
assert.equal(results.length,4)
writeFileSync('verified.json',JSON.stringify(results,null,2))
