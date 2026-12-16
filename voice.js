let voice
export function silence(){
 if(!voice)return
 const {source,gain}=voice,t=source.context.currentTime
 gain.gain.setTargetAtTime(0,t,.004)
 source.stop(t+.025)
 voice=null
}

export function readClip(bytes,context){
 // Read PCM16 synchronously so the warning begins on the contact frame.
 const wav=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)
 let start=12
 while(wav.getUint32(start)!==0x64617461){
   const size=wav.getUint32(start+4,true)
   start+=8+size+(size&1)
 }
 const channels=wav.getUint16(22,true)
 const count=wav.getUint32(start+4,true)/(2*channels),rate=wav.getUint32(24,true)
 if(!context)return {duration:count/rate}
 const buffer=context.createBuffer(channels,count,rate)
 for(let c=0;c<channels;c++){
   const data=buffer.getChannelData(c)
   for(let i=0;i<count;i++)data[i]=wav.getInt16(start+8+2*(i*channels+c),true)/32768
 }
 return buffer
}

export function playClip(bytes,context,volume=1,offset=0,loop=false){
 silence()
 const buffer=readClip(bytes,context)
 if(context){
   const source=context.createBufferSource(),gain=context.createGain()
   source.buffer=buffer
   gain.gain.value=volume
   source.connect(gain).connect(context.destination)
   source.onended=()=>{if(voice?.source===source)voice=null}
   source.loop=loop
   source.start(0,loop?offset%buffer.duration:offset)
   voice={source,gain}
 }
 return buffer.duration*1000
}
