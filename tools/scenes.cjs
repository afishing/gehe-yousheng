/* 仅验收副本启用 probe，按章步进至所有不同机位。 */
const build=require('./build.cjs'),{chromium}=require('playwright-core'),fs=require('fs'),{pathToFileURL}=require('url'),assert=require('node:assert')
const group=process.argv[2]||'0123456',branch=+(process.argv[3]||0),prefix=process.argv[4]||'desk',base='checks/'+prefix
fs.mkdirSync(base,{recursive:true})
const at=process.env.QA_SHOT||'',takeAll=!!process.env.QA_ALL
;(async()=>{
let browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--disable-background-timer-throttling']})
let report=[],err=[],f=process.cwd()+'/checks/'+prefix+'-test.html'
try{
 let p=await browser.newPage({offline:true,viewport:{width:1152,height:648}});p.setDefaultTimeout(7500)
 p.on('pageerror',e=>{err.push(e.stack);console.error(e.stack)});p.on('console',m=>{if(m.type()==='error')err.push(m.text())})
 fs.writeFileSync(f,build(true).replace("if(phase==='film')rollFilm(dt)","if(phase==='film'&&!window.freezeFilm)rollFilm(dt)"))
 await p.goto(pathToFileURL(f).href)
 await p.locator('#nav button').first().click()
 const get=()=>p.evaluate(()=>probe.s)
 await p.evaluate(()=>{probe.filmHold(true);probe.set({silent:true})})
 const user={mark:[[[35,67],[103,14],[175,67]],[[53,54],[53,122],[155,122],[155,54]]],intel:branch,reply:branch+1,confess:!branch,view:branch+1,spoke:!branch,diagram:true}
 for(let ch of group){
  await p.evaluate(x=>probe.load(+x.ch,x.user),{ch,user:ch==='0'?{}:user})
  let lastSet='',stats=[],seen={},n=0,st
  async function snap(tag){
   let id=String(ch)+'-'+String(n).padStart(3,'0')+'-'+tag
   if(at&&!id.match(new RegExp(at)))return
   await p.evaluate(async()=>{
    probe.settle(8)
    await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
   })
   let t=await p.evaluate(()=>probe.atlas())
   stats.push({id,...t})
   await p.screenshot({path:base+'/'+id+'.jpg',quality:88})
  }
  for(n=0;n<148;n++){
   st=await get();let {phase,cp,dialog,choices}=st
   if(cp!=+ch||phase==='credits')break
   if(err.length)throw Error(err[0])
   if(phase==='film'){
    for(let i=0;i<st.total;i++){await p.evaluate(i=>probe.seekFilm(i,.68),i);await snap('film'+i)}
   }else if(phase==='care'){
    await p.evaluate(()=>probe.seekCare(.65));await snap('care')
   }else if(phase==='talk'){
    let v=await p.evaluate(()=>probe.shot())
    let id=v?JSON.stringify([v.p,v.q,v.f]):'@'+st.yaw+st.pitch
    if(takeAll||lastSet!==id||st.voice||choices)await snap('talk')
    lastSet=id
   }else if(phase==='walk'||phase==='draw'){
    if(phase==='walk'){await p.waitForTimeout(140);await snap('walk')}
   }else if(phase==='fight'||phase==='escort')await snap(phase)
   else throw Error('phase '+phase+' '+JSON.stringify(st.activePanel))
   let opt=phase==='walk'&&st.side&&!seen[st.side.goal]
   if(opt)seen[st.side.goal]=true
   await p.evaluate(({branch,opt})=>probe.advance(branch,opt),{branch,opt})
  }
  fs.writeFileSync(base+'/'+ch+'.json',JSON.stringify(stats,null,1))
  report.push({ch,n,shots:stats.length,end:st.phase,next:st.cp})
  console.log(JSON.stringify(report.at(-1)))
  assert(n<148)
 }
 assert.deepEqual(err,[])
}finally{await browser.close();if(fs.existsSync(f))fs.unlinkSync(f);fs.writeFileSync(base+'/summary.json',JSON.stringify({report,err},null,1))}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
