const fs=require('fs')
const js=fs.readFileSync('game.js','utf8')
new Function(fs.readFileSync('i18n.js','utf8')+'\n'+js)
require('esbuild').buildSync({
 entryPoints:['models.js'],bundle:true,minify:true,loader:{'.glb':'binary','.wav':'binary'},
 outfile:'models.bundle.js',banner:{js:'/*! '+fs.readFileSync('node_modules/three/LICENSE','utf8')+' */'}
})
fs.mkdirSync('dist',{recursive:true})
const html=fs.readFileSync('index.html','utf8')
const tracks=Array.from({length:15},(_,i)=>{
 const file='Sound_track/Maracas Cobra/maracas Cobra '+String(i+1).padStart(2,'0')+'.wav'
 return 'data:audio/wav;base64,'+fs.readFileSync(file,'base64')
})
fs.writeFileSync('dist/index.html',html.replace(/<script src="(models\.bundle|i18n|game)\.js"><\/script>/g,
 (_,name)=>'<script>'+(name==='game'?'window.embeddedCobraTracks='+JSON.stringify(tracks)+';':'')+fs.readFileSync(name+'.js','utf8')+'</script>'))
fs.cpSync('Sound_track/Pipa','dist/Sound_track/Pipa',{recursive:true})
fs.cpSync('Sound_track/Ocarina','dist/Sound_track/Ocarina',{recursive:true})
fs.cpSync('Sound_track/Flute','dist/Sound_track/Flute',{recursive:true})
fs.cpSync('Sound_track/Battery','dist/Sound_track/Battery',{recursive:true})
fs.cpSync('Sound_track/Trompets','dist/Sound_track/Trompets',{recursive:true})
// Keep redistribution notices beside both offline and deployed builds.
for (const file of ['LICENSE', 'NOTICE']) fs.copyFileSync(file, 'dist/' + file)
fs.copyFileSync('audio/pets/README.md', 'dist/ASSET-CREDITS.md')
