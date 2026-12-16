import {playClip,silence} from './voice.js'
export {silence}
import growl1 from './audio/kitten-warning/growl-1.wav'
import growl2 from './audio/kitten-warning/growl-2.wav'
import hiss1 from './audio/kitten-warning/hiss-1.wav'
import hiss2 from './audio/kitten-warning/hiss-2.wav'
import hiss3 from './audio/kitten-warning/hiss-3.wav'
import chew1 from './audio/kitten-chew/chew-1.wav'
import chew2 from './audio/kitten-chew/chew-2.wav'
import chew3 from './audio/kitten-chew/chew-3.wav'
import chew4 from './audio/kitten-chew/chew-4.wav'
import chew5 from './audio/kitten-chew/chew-5.wav'

import combo1 from './audio/kitten-pet/combo-1.wav'
import combo2 from './audio/kitten-pet/combo-2.wav'
import combo3 from './audio/kitten-pet/combo-3.wav'

const clips={intro:[combo1,combo2,combo3],growl:[growl1,growl2],hiss:[hiss1,hiss2,hiss3],chew:[chew1,chew2,chew3,chew4,chew5]}
export const catGrowls=clips.growl,catHisses=clips.hiss
const minChew=3500,chewVariation=1000,afterPet=2000,safeTouch=1500,grace=1200,impact=260
export function wuMood(elapsed,initialRage){
 const calmMs=4000,affectionMs=5000
 return {
   rage:elapsed>=calmMs-1e-6?0:initialRage*(1-elapsed/calmMs),
   affection:elapsed>=calmMs+affectionMs-1e-6?1:Math.max(0,(elapsed-calmMs)/affectionMs)
 }
}
export function createWu({audio,refresh,earn}){
 let deadline=0,held=false,touched=false,contactAt=0,validSince=null,credited=false,struck=false
 let pausedAt=null,clip=null,audioEnd=0
 function release(){
   held=touched=false
   validSince=null
   credited=false
 }
 return {
   phase:'quiet',marks:0,since:0,intro:0,
   get lost(){return this.marks===3},
   get alert(){return this.phase==='intro'||this.phase==='growl'||this.phase==='hiss'||this.lost},
   get petting(){return this.phase==='chew'&&validSince!==null},
   cancel(reset=false){
     silence()
     release()
     clip=null
     pausedAt=null
     if(reset)this.marks=0
     this.phase='quiet'
   },
   enter(now){
     this.intro=0
     this.react('intro',now)
   },
   pause(now){
     if(pausedAt!==null||!clip)return
     release()
     pausedAt=now
     silence()
   },
   resume(now){
     if(pausedAt===null)return
     const delta=now-pausedAt
     deadline+=delta
     this.since+=delta
     pausedAt=null
     this.syncAudio(now)
   },
   syncAudio(now){
     if(!clip||pausedAt!==null)return
     const ctx=audio(),offset=Math.max(0,now-this.since)/1000
     const duration=playClip(clip,ctx,1,offset,this.phase==='chew')
     audioEnd=ctx?ctx.currentTime+duration/1000-offset:0
   },
   down(){
     // Accept the phase last shown on screen, even at the end of a frame.
     if(pausedAt!==null||this.lost||!['chew','growl'].includes(this.phase))return false
     held=true
     return true
   },
   contact(hit,now){
     if(!held)return
     if(!hit&&!touched)return
     if(!touched){
       touched=true
       contactAt=now
       // Never shorten a valid touch or borrow time from an earlier warning.
       if(this.phase==='growl')deadline=now+grace
       else if(hit.sign<0){
         this.react('growl',now)
         return
       }
     }
     this.tick(now)
     if(!held||this.phase!=='chew')return
     // A slip pauses scoring without cancelling or renewing the safe window.
     if(hit?.sign>0)validSince??=now
     else validSince=null
   },
   react(phase,now){
     this.phase=phase
     this.since=now
     const pool=clips[phase]
     clip=pool[phase==='intro'?this.intro:Math.floor(Math.random()*pool.length)]
     const ctx=audio()
     const duration=playClip(clip,ctx,1,0,phase==='chew')
     audioEnd=ctx?ctx.currentTime+duration/1000:0
     deadline=now+duration
     if(phase==='chew'){
       // Vary the interruption independently of player input and clip choice.
       deadline=now+minChew+Math.random()*chewVariation
     }
     if(phase==='growl'&&touched)deadline=now+grace
     if(phase==='hiss')release()
     struck=false
     refresh()
   },
   tick(now){
     if(pausedAt!==null||!clip)return
     if(this.phase==='hiss'&&!struck&&now-this.since>=impact){
       struck=true
       this.marks++
       refresh()
     }
     if(this.phase==='chew'&&touched){
       // Frames and pointer events share a cursor. Never count a slice twice.
       const limit=contactAt+safeTouch
       const end=Math.min(now,limit)
       if(validSince!==null&&end>validSince){
         const delta=end-validSince
         validSince=end
         credited=true
         if(earn(end,delta)){
           this.cancel()
           refresh()
           return
         }
         refresh()
       }
       if(now<=limit)return
       this.react('growl',now)
       return
     }
     if(now<deadline)return
     // A newly created audio context may start later than the animation clock.
     const ctx=audio()
     if(this.phase==='intro'&&ctx?.state==='running'&&ctx.currentTime<audioEnd)return
     switch(this.phase){
       case 'intro':
         this.react(++this.intro<clips.intro.length?'intro':'chew',now)
         break
       case 'chew':this.react('growl',now);break
       case 'growl':this.react(touched?'hiss':'chew',now);break
       case 'hiss':
         if(this.lost)this.cancel()
         else this.react('chew',now)
         break
     }
   },
   up(now,aborted=false){
     this.tick(now)
     const valid=held&&touched
     const extend=credited&&!aborted
     release()
     if(!valid)return
     if(this.phase==='growl')this.react('chew',now)
     else if(this.phase==='chew'&&extend)deadline=Math.max(deadline,now+afterPet)
   }
 }
}
