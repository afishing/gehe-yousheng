const fs=require('node:fs'),path=require('node:path')
process.chdir(path.join(__dirname,'..'))
const read=p=>fs.readFileSync(p,'utf8')
function build(probe=false,slots=false){
 let html=read('src/index.html')
 let clips=JSON.parse(read('src/lines.json')),sounds={};
 for(let k of Object.keys(clips))sounds[k]=fs.readFileSync('src/audio/'+k+'.mp3').toString('base64')
 html=html.replace('/*RECORDS*/',()=> 'window.RiverLines='+JSON.stringify(clips)+';window.RiverTakes='+JSON.stringify(sounds)+';')
 let files={STYLE:'src/style.css',THREE:'vendor/three.min.js',SOUND:'src/sound.js',PEOPLE:'src/people.js',STAGE:'src/stage.js',EFFECTS:'src/effects.js',WORLD:'src/world.js',GAME:'src/game.js'}
 for(let [k,path] of Object.entries(files)){
  let t=read(path)
  if(k==='STYLE')t=t.replace('COVER',()=> 'data:image/png;base64,'+fs.readFileSync('src/cover.png').toString('base64'))
  else{
   if(k==='THREE')t='/*\n'+read('vendor/LICENSE')+'\n*/\n'+t
   if(k==='GAME'){
    t=t.replace('/*SLOTS*/',()=>slots?read('tools/slots.js'):'')
       .replace('/*SLOT_BACK*/',slots?",'bookmarks'":'')
    for(let id of ['cinema','story'])t=t.replace('/*'+id+'*/',()=>read('src/'+id+'.js'))
    for(let hit of t.matchAll(/['"]([ztms]-[a-z]+)['"]/g))if(!clips[hit[1]])throw Error('Missing line '+hit[1])
   }
   if(probe&&k==='GAME')t=t.replace('/*TEST*/',()=>read('tools/probe.js'))
   new Function(t)
   t=t.replace(/<\/script/gi,'<\\/script')
  }
  html=html.replace('/*'+k+'*/',()=>t)
 }
 return html
}
module.exports=build
if(require.main===module){
 const args=process.argv.slice(2)
 if(new Set(args).size!==args.length || args.some(a=>!['--check','--slots'].includes(a))){
  console.error('用法：node tools/build.cjs [--slots] [--check]')
  process.exitCode=2
 }else{
  const slots=args.includes('--slots')
  const file=slots?'隔河有声_第二版_故事书签.html':'隔河有声_第二版_双击开始.html'
  const html=Buffer.from(build(false,slots),'utf8')
  const sha=data=>require('node:crypto').createHash('sha256').update(data).digest('hex')
  if(args.includes('--check')){
   if(!fs.existsSync(file)){
    console.error('找不到待核对的离线文件：',file)
    process.exitCode=1
   }else{
    const existing=fs.readFileSync(file)
    if(!html.equals(existing)){
     console.error('离线文件与源码构建结果不一致，已保留原文件。')
     console.error('现有文件',sha(existing))
     console.error('构建结果',sha(html))
     process.exitCode=1
    }else console.log('离线文件与源码一致',file,html.length,sha(html))
   }
  }else{
   fs.writeFileSync(file,html)
   console.log(file,html.length,sha(html))
  }
 }
}
