const fs=require('fs')
const js=fs.readFileSync('game.js','utf8')
new Function(js)
require('esbuild').buildSync({
 entryPoints:['models.js'],bundle:true,minify:true,loader:{'.glb':'binary','.wav':'binary'},
 outfile:'models.bundle.js',banner:{js:'/*! '+fs.readFileSync('node_modules/three/LICENSE','utf8')+' */'}
})
fs.mkdirSync('dist',{recursive:true})
const html=fs.readFileSync('index.html','utf8')
fs.writeFileSync('dist/index.html',html.replace(/<script src="(models.bundle|game).js"><\/script>/g,
 (_,name)=>'<script>'+fs.readFileSync(name+'.js','utf8')+'</script>'))
fs.cpSync('Sound_track/Maracas Cobra','dist/Sound_track/Maracas Cobra',{recursive:true})
