import {chromium} from 'playwright-core'
import {build} from 'esbuild'
import {readFileSync,writeFileSync} from 'node:fs'
const scenes=['Forest','Reef','Cavern','Volcano']
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--enable-unsafe-swiftshader']})
try{
 const p=await browser.newPage({viewport:{width:1608,height:1608},deviceScaleFactor:1})
 p.on('pageerror',console.error)
 for(const dir of ['Backgrounds','Cast']){
  const images=scenes.map(n=>readFileSync(dir+'/'+n+'.png').toString('base64'))
  await p.setContent('<style>body{margin:0;display:grid;grid-template-columns:800px 800px;gap:8px;background:#fffaf3}img{width:800px;height:800px}</style>'+images.map(i=>'<img src="data:image/png;base64,'+i+'">').join(''))
  await p.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())))
  await p.screenshot({path:dir+'-Overview.jpg',type:'jpeg',quality:94})
 }
 const script=await build({stdin:{contents:`
 import * as T from 'three'
 import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
 const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
 r.setSize(470,470)
 r.toneMapping=T.AgXToneMapping
 window.check=async(data)=>{
   const {scene,cameras}=await new GLTFLoader().parseAsync(Uint8Array.from(atob(data),x=>x.charCodeAt(0)).buffer,'')
   let tris=0,lights=0
   scene.traverse(o=>{
     if(o.isLight)lights++
     if(o.isMesh){
       if(!o.geometry.attributes.position.array.every(Number.isFinite))throw Error('Bad geometry')
       tris+=o.geometry.index.count/3
     }
   })
   if(!cameras.length||lights<3)throw Error('Incomplete scene')
   r.render(scene,cameras[0])
   let pic=new Image()
   pic.src=r.domElement.toDataURL()
   document.body.append(pic)
   await pic.decode()
   return {tris,lights,calls:r.info.render.calls}
 }`,resolveDir:process.cwd()},write:false,bundle:true})
 await p.setViewportSize({width:942,height:942})
 await p.setContent('<style>body{margin:0;display:grid;grid-template-columns:470px 470px;gap:2px}</style><body></body>')
 await p.addScriptTag({content:script.outputFiles[0].text})
 const result={}
 for(const n of scenes)result[n]=await p.evaluate(d=>window.check(d),readFileSync('glb/'+n+'.glb').toString('base64'))
 console.log(result)
 writeFileSync('verified.json',JSON.stringify(result,null,2))
 await p.screenshot({path:'Realtime.png'})
} finally {await browser.close()}
