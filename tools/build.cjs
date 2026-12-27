const fs=require('node:fs'),path=require('node:path')
process.chdir(path.join(__dirname,'..'))
const read=p=>fs.readFileSync(p,'utf8')
function build(probe=false){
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
 let f='隔河有声_第二版_双击开始.html',html=build();fs.writeFileSync(f,html);console.log(f,Buffer.byteLength(html),require('node:crypto').createHash('sha256').update(html).digest('hex'))
}
