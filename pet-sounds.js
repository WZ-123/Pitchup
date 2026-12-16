import rajang_pet from './audio/pets/rajang-pet.wav'
import rajang_happy from './audio/pets/rajang-happy.wav'
import rajang_annoyed from './audio/pets/rajang-annoyed.wav'
import rajang_warn from './audio/pets/rajang-warn.wav'
import rajang_angry from './audio/pets/rajang-angry.wav'
import cat_annoyed from './audio/pets/cat-annoyed.wav'
import cat_happy from './audio/pets/cat-happy.wav'
import cat_pet from './audio/pets/cat-pet.wav'
import dog_angry from './audio/pets/dog-angry.wav'
import dog_annoyed from './audio/pets/dog-annoyed.wav'
import dog_happy from './audio/pets/dog-happy.wav'
import dog_pet from './audio/pets/dog-pet.wav'
import dog_warn from './audio/pets/dog-warn.wav'
import raven_angry from './audio/pets/raven-angry.wav'
import raven_annoyed from './audio/pets/raven-annoyed.wav'
import raven_happy from './audio/pets/raven-happy.wav'
import raven_pet from './audio/pets/raven-pet.wav'
import raven_warn from './audio/pets/raven-warn.wav'
import tiger_angry from './audio/pets/tiger-angry.wav'
import tiger_annoyed from './audio/pets/tiger-annoyed.wav'
import tiger_happy from './audio/pets/tiger-happy.wav'
import tiger_pet from './audio/pets/tiger-pet.wav'
import tiger_warn from './audio/pets/tiger-warn.wav'
import combo1 from './audio/kitten-pet/combo-1.wav'
import combo2 from './audio/kitten-pet/combo-2.wav'
import combo3 from './audio/kitten-pet/combo-3.wav'
import {catHisses} from './wu.js'
import {readClip} from './voice.js'

const banks={
 7:{pet:rajang_pet,happy:rajang_happy,annoyed:rajang_annoyed,warn:rajang_warn,angry:rajang_angry},
 0:{pet:dog_pet,happy:dog_happy,annoyed:dog_annoyed,warn:dog_warn,angry:dog_angry},
 1:{pet:cat_pet,happy:cat_happy,annoyed:cat_annoyed,warn:[combo1,combo2,combo3],angry:catHisses},
 2:{pet:raven_pet,happy:raven_happy,annoyed:raven_annoyed,warn:raven_warn,angry:raven_angry},
 6:{pet:tiger_pet,happy:tiger_happy,annoyed:tiger_annoyed,warn:tiger_warn,angry:tiger_angry}
}

// Keep the direct sound centered and give it a short, diffuse stereo reflection.
function room(ctx){
 const filter=ctx.createBiquadFilter(),dry=ctx.createGain(),echo=ctx.createConvolver()
 filter.type='lowpass'
 filter.frequency.value=5200
 filter.Q.value=-3
 dry.gain.value=.46
 filter.connect(dry).connect(ctx.destination)
 const rate=ctx.sampleRate,ir=ctx.createBuffer(2,Math.round(rate*.52),rate)
 let seed=12345
 for(let ch=0;ch<2;ch++){
   const data=ir.getChannelData(ch)
   for(let i=Math.round(rate*.023);i<data.length;i++){
     seed=(Math.imul(seed,1664525)+1013904223)>>>0
     data[i]=(seed/2147483648-1)*Math.exp(-13*(i/rate-.023))*1.8/Math.sqrt(rate)
   }
   data[Math.round(rate*(.014+ch*.004))]=.069
   data[Math.round(rate*(.033-ch*.006))]=-.046
 }
 echo.normalize=false
 echo.buffer=ir
 filter.connect(echo).connect(ctx.destination)
 return filter
}

// Bake the seam once. The audio clock keeps looping even between pointer events.
function loopBuffer(ctx,index,kind){
 const pool=banks[index][kind]
 const clips=(Array.isArray(pool)?pool:[pool]).map(bytes=>readClip(bytes,ctx))
 const {sampleRate:rate,numberOfChannels:channels}=clips[0]
 // Tiger chuffs, like raven calls, need their entire onset and a breath between phrases.
 const sustained=kind==='pet'?(index===0||index===1):kind==='annoyed'&&index!==2&&index!==7
 const overlap=sustained?Math.round(.19*rate):0
 const rest=sustained?0:{pet:.32,happy:1.65,annoyed:.85,warn:.28,angry:2.1}[kind]
 const starts=[],ends=[]
 let length=0
 for(const clip of clips){
   starts.push(length/rate)
   length+=clip.length
   ends.push(length/rate)
   length+=Math.round(rest*rate)
 }
 const buffer=ctx.createBuffer(channels,length-overlap,rate)
 for(let ch=0;ch<channels;ch++){
   const out=buffer.getChannelData(ch)
   clips.forEach((clip,k)=>{
     const x=clip.getChannelData(ch)
     if(overlap){
       out.set(x.subarray(overlap))
       for(let i=0;i<overlap;i++){
         const a=i/overlap*Math.PI/2,j=out.length-overlap+i
         out[j]=out[j]*Math.cos(a)+x[i]*Math.sin(a)
       }
     }else{
       const start=Math.round(starts[k]*rate)
       for(let i=0;i<x.length;i++){
         const envelope=Math.min(1,i/(rate*.012),(x.length-1-i)/(rate*.125))
         out[start+i]=x[i]*envelope
       }
     }
   })
 }
 return {buffer,starts,ends}
}

let active,combo=0,released=false,idleAt=0
const rooms=new WeakMap()
function position(){
 const {source,started,starts,offset}=active
 const time=(source.context.currentTime-started+offset)%source.buffer.duration
 let part=0
 while(part+1<starts.length&&time>=starts[part+1])part++
 return {part,time}
}
function stop(fade=.09){
 if(!active)return
 const {source,gain,sequence}=active,t=source.context.currentTime
 if(sequence)combo=(position().part+1)%3
 gain.gain.setTargetAtTime(0,t,fade/4)
 source.stop(t+fade*1.5)
 active=null
 idleAt=0
}
function play(index,kind,ctx,age=0,once=false){
 stop(.24)
 if(!rooms.has(ctx))rooms.set(ctx,{input:room(ctx),loops:new Map()})
 const {input,loops}=rooms.get(ctx),key=index+kind
 if(!loops.has(key))loops.set(key,loopBuffer(ctx,index,kind))
 const {buffer,starts,ends}=loops.get(key)
 const sequence=index===1&&kind==='warn'
 const attack=index===7&&kind==='angry'
 if(attack&&(age<0||age>=ends[0]))return
 const offset=sequence?starts[combo]:attack?age:0
 const source=ctx.createBufferSource(),gain=ctx.createGain(),started=ctx.currentTime
 source.buffer=buffer
 source.loop=!attack&&!once
 gain.gain.setValueAtTime(0,started)
 gain.gain.setTargetAtTime(sequence ? .5 : 1,started,kind==='angry' ? .009 : .028)
 source.connect(gain).connect(input)
 source.onended=()=>{
   if(once&&active?.source===source)active=null
   source.disconnect();gain.disconnect()
 }
 source.start(started,offset)
 active={index,kind,source,gain,started,starts,ends,offset,sequence}
}
function success(index,context){
 if(banks[index]&&context)play(index,'happy',context,0,true)
}
function stroke(index,sign,anger,now,context){
 if(!banks[index]||!context)return
 const kind=anger===1?'angry':sign>0?'pet':anger>0?'warn':''
 if(!kind){stop();return}
 if(active?.kind!==kind||active.index!==index||(released&&active.sequence))play(index,kind,context)
 released=false
 idleAt=context.currentTime+.35
}
function release(){
 released=true
 if(active?.kind==='warn'){
   const {part,time}=position()
   idleAt=active.source.context.currentTime+Math.max(0,active.ends[part]-time)
 }
}
function idle(index,score,anger,now,context,age=0){
 if(!banks[index]||!context||context.currentTime<idleAt)return
 const kind=anger===1?'angry':anger>0?'annoyed':score>0?'happy':''
 if(!kind){stop();return}
 if(active?.kind!==kind||active.index!==index)play(index,kind,context,age)
}
export const petSounds={success,stroke,idle,stop,release,resetCombo(){stop();combo=0}}
