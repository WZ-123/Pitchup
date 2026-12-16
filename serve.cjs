const http=require('node:http')
const fs=require('node:fs')
const path=require('node:path')
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.wav':'audio/wav'}
const server=http.createServer((req,res)=>{
 let file
 try{
  const url=new URL(req.url,'http://localhost')
  file=decodeURIComponent(url.pathname).slice(1).replace(/(^|\/)$/,'$1index.html')
 }catch{res.writeHead(400).end();return}
 if(!['index.html','dist/index.html','game.js','models.bundle.js'].includes(file)
    && !/^Sound_track\/(?:Maracas Cobra\/maracas Cobra \d{2}|Ocarina\/ocarina \d{2}|Pipa\/pipa \d{2}|Flute\/flute \d{2}(?:-[a-z]+)?|Battery\/battery \d{2}|Trompets\/trompets \d{2})\.wav$/.test(file)){
  res.writeHead(404).end();return
 }
 res.setHeader('Content-Type',types[path.extname(file)])
 fs.createReadStream(file).on('error',()=>res.destroy()).pipe(res)
})
server.on('error',err=>{
 if(err.code!=='EADDRINUSE')throw err
 server.listen(0,'127.0.0.1')
})
server.on('listening',()=>console.log('http://127.0.0.1:'+server.address().port+'/'))
server.listen(5173,'127.0.0.1')
