import {launch} from './inspect.mjs'
import {readFileSync} from 'node:fs'
const browser=await launch()
try{
 const page=await browser.newPage({viewport:{width:1306,height:916},deviceScaleFactor:1})
 const pictures=['home','size430','roster'].map(name=>readFileSync('screens/'+name+'.png').toString('base64'))
 await page.setContent('<style>body{margin:0;background:#f3f3f3;display:flex;justify-content:space-evenly;align-items:center;height:100vh}img{display:block;width:390px;height:844px;border:3px solid;box-shadow:6px 6px black}</style>'+pictures.map(src=>'<img src="data:image/png;base64,'+src+'">').join(''))
 await page.screenshot({path:'Overview.png'})
}finally{await browser.close()}
