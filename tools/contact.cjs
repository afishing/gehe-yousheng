/* 只拼接本地验收帧，页码跟随镜头号，用于查构图。 */
const fs=require('fs'),{chromium}=require('playwright-core')
process.chdir(require('path').join(__dirname,'..'))
let prefix=process.argv[2]||'desk',chapters=process.argv[3]||'0123456'
;(async()=>{
let b=await chromium.launch({channel:'chrome',headless:true}),p=await b.newPage({offline:true})
try{
for(let ch of ['sample','frame'].includes(chapters)?[chapters]:chapters){
 let dir='checks/'+prefix+'/',all=fs.readdirSync(dir).filter(x=>x.startsWith(ch+'-')&&x.endsWith('.jpg')).sort()
 if(!all.length)continue
 let w=300,h=169,g=14,cols=4
 for(let j=0;j<all.length;j+=24){
  let files=all.slice(j,j+24),a=files.map(x=>[x.split('.')[0],fs.readFileSync(dir+x).toString('base64')])
  let html='<style>*{margin:0}body{display:flex;flex-wrap:wrap;background:black;color:white;font:12px monospace}img{display:block;width:'+w+'px;height:'+h+'px}figure{height:'+(h+g)+'px}</style>'+a.map(([name,s])=>'<figure><img src="data:image/jpeg;base64,'+s+'">'+name+'</figure>').join('')
  await p.setViewportSize({width:cols*w,height:Math.ceil(a.length/cols)*(h+g)})
  await p.setContent(html);await p.screenshot({path:dir+'sheet'+ch+'-'+Math.floor(j/24)+'.jpg',quality:90})
 }
 console.log(ch,all.length)
}
}finally{await b.close()}
})()
