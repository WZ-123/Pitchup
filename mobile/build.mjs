import {readFileSync as read,writeFileSync as write,existsSync} from 'node:fs'
import {build} from 'esbuild'
const base64=p=>read(p).toString('base64')
const models={}, sprites={}
for(const key of ['Mouse','Kitten','LongCat','Turtle','Tiger','Gorilla','FinalBoss']){
 models[key]=base64('assets/'+key+'.glb')
 if(existsSync('assets/'+key+'.webp'))sprites[key]='data:image/webp;base64,'+base64('assets/'+key+'.webp')
}
const tambour=Array.from({length:15},(_,i)=>'data:audio/wav;base64,'+base64('../Sound_track/Tambour/Tambour '+String(i+1).padStart(2,'0')+'.wav'))
const result=await build({entryPoints:['game.js'],write:false,bundle:true,minify:true,format:'iife',target:'es2020',define:{__GLBS__:JSON.stringify(models),__SPRITES__:JSON.stringify(sprites),__TAMBOUR__:JSON.stringify(tambour)}})
const css=read('ui.css','utf8').replaceAll(/font\((.*?)\)/g,(_,name)=>'url(data:font/woff2;base64,'+base64('node_modules/@fontsource/'+name.split('/')[0]+'/files/'+name.split('/')[1]+'.woff2')+')')
const html=read('template.html','utf8').replace('<!--CSS-->',()=>'<style>'+css+'</style>').replace('<!--JS-->',()=>'<script>'+result.outputFiles[0].text.replaceAll('</script','<\\/script')+'</script>')
const licenses=['three','@fontsource/space-mono','@fontsource/archivo-black'].map(name=>name+'\n'+read('node_modules/'+name+'/LICENSE','utf8')).join('\n\n')
write('index.html',html.replace('</head>',()=>'<script type="text/plain" id="third-party-notices">'+licenses+'</script></head>'))
