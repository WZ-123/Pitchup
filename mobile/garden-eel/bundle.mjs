import {build} from 'esbuild'
import {readFileSync,writeFileSync} from 'node:fs'
const models=[readFileSync('GardenEel.glb').toString('base64')]
const script=(await build({entryPoints:['viewer.mjs'],bundle:true,minify:true,write:false})).outputFiles[0].text
const license=readFileSync('../node_modules/three/LICENSE','utf8')
const template=readFileSync('template.html','utf8')
writeFileSync('GardenEel.html',template+'\n<!-- '+license+' -->\n<script>const models='+JSON.stringify(models)+';'+script.replace(/<\/script/ig,'<\\/script')+'</script></body></html>')
