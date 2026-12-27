/* 以 Chromium 的 AudioContext 输出检查关键句、暂停及切章。录音仅用于本地听审，不打包。 */
const build=require('./build.cjs'),{chromium}=require('playwright-core'),fs=require('fs'),{pathToFileURL}=require('url'),assert=require('node:assert/strict')
const hash=()=>require('crypto').createHash('sha256').update(build()).digest('hex')
const sha256=hash(),lines=JSON.parse(fs.readFileSync('src/lines.json','utf8')),prefix='checks/mix',f=process.cwd()+'/checks/mix-probe.html'
const delay=ms=>new Promise(r=>setTimeout(r,ms))
let fast=process.argv.includes('--fast')
fs.mkdirSync(prefix,{recursive:true})
const capture=String.raw`(()=>{
 const old=AudioNode.prototype.connect
 let ctx,buf=[],mon,cursor=0,peak=0,total=0
 const api=window.tapeQA={
  get t(){return ctx?.currentTime||0},
  get cursor(){return cursor},
  get state(){return ctx?.state},
  get rate(){return ctx?.sampleRate},
  get max(){return peak},
  get rms(){return Math.sqrt(total/Math.max(1,cursor))},
  drain(){const d=buf;buf=[];return d}
 }
 AudioNode.prototype.connect=function(node,...rest){
  const value=old.call(this,node,...rest)
  if(node instanceof AudioDestinationNode&&this instanceof DynamicsCompressorNode&&!mon){
   ctx=this.context
   mon=ctx.createScriptProcessor(2048,2,1)
   old.call(this,mon);old.call(mon,node)
   mon.onaudioprocess=e=>{
    let x=e.inputBuffer.getChannelData(0),y=e.inputBuffer.getChannelData(1),a=new Int16Array(x.length)
    for(let i=0;i<x.length;i++){let f=(x[i]+y[i])*.5
     peak=Math.max(peak,Math.abs(f));total+=f*f;a[i]=Math.max(-32768,Math.min(32767,Math.round(f*32767)))}
    cursor+=a.length
    buf.push(btoa(String.fromCharCode(...new Uint8Array(a.buffer))))
   }
  }
  return value
 }
})()`
;(async()=>{
let browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--disable-background-timer-throttling','--autoplay-policy=no-user-gesture-required']})
let report=[],err=[],extra={},p
try{
 p=await browser.newPage({offline:true,viewport:{width:792,height:445}});p.setDefaultTimeout(30000)
 p.on('pageerror',e=>{err.push(e.stack);console.error(e.stack)})
 await p.addInitScript(capture)
 fs.writeFileSync(f,build(true))
 await p.goto(pathToFileURL(f).href)
 await p.locator('#nav button').first().click()
 const get=()=>p.evaluate(()=>{let s=probe.s;return {phase:s.phase,cp:s.cp,voice:s.voice,active:s.active,who:s.speaker,line:s.dialog,action:s.action,act:s.tt,film:s.shot,state:tapeQA.state,t:tapeQA.t,pos:tapeQA.cursor,rate:tapeQA.rate}})
 let handle=prefix+'/scene-'+sha256.slice(0,8)+'.raw';fs.writeFileSync(handle,'')
 const drain=async()=>{let a=await p.evaluate(()=>tapeQA.drain());fs.appendFileSync(handle,Buffer.concat(a.map(s=>Buffer.from(s,'base64'))))}
 await p.evaluate(()=>probe.set({low:true}))
 let count=0,lastCP=-1
 while(++count<460){
  let s=await get()
  if(err.length)throw Error(err.at(-1))
  if(s.cp!==lastCP){
   lastCP=s.cp;await drain();console.log('Chapter',s.cp,'audio time',s.t.toFixed(2))
  }
  if(s.phase==='credits')break
  if(s.phase==='film'){
   if(fast&&s.cp!==4){await p.evaluate(()=>probe.advance());continue}
   await p.waitForFunction(()=>probe.s.phase!=='film',null,{timeout:35000});continue
  }
  if(s.phase==='talk'&&s.voice){
   let id=s.voice
   await p.waitForFunction(k=>probe.s.active===k,id)
   let a=await get()
   assert.equal(a.line,lines[id].line)
   if(!extra.pause){
    await delay(304);await p.keyboard.press('p');await delay(145)
    let t=await get();await delay(330);let r=await get()
    assert.equal(r.state,'suspended');assert(Math.abs(t.t-r.t)<.047);assert.equal(r.active,id)
    await p.keyboard.press('p');extra.pause=true
   }
   await p.waitForFunction(()=>!probe.s.active,null,{timeout:14500})
   let b=await get()
   assert(b.t-a.t>lines[id].duration-.89)
   report.push({id,who:a.who,line:a.line,cp:a.cp,from:s.pos/s.rate,to:b.pos/s.rate,duration:lines[id].duration})
   if(report.length%4===0)await drain()
   await delay(252)
  }else if(s.phase==='talk'){
   if(!fast)await delay(Math.max(670,Math.min(1905,s.line.length*67)))
   else await delay(169)
  }else if(s.phase==='care'&&!fast){
   await p.evaluate(()=>document.getElementById('assist').click())
   await p.waitForFunction(old=>probe.s.phase!=='care'||probe.s.action!==old,s.action,{timeout:20500});continue
  }else if(s.phase==='fight'&&!fast){
   await p.evaluate(()=>probe.set({story:true}));let i=0
   while((await get()).phase==='fight'&&++i<85){
    await p.keyboard.press('q');await p.keyboard.press('Space');await delay(412)
   }
   if((await get()).phase!=='fight')continue
  }else if(s.phase==='fail')throw Error('should not fail')
  await p.evaluate(()=>probe.advance(0))
 }
 assert(count<460)
 let summary=await p.evaluate(()=>({peak:tapeQA.max,rms:tapeQA.rms,seconds:tapeQA.t,sampleRate:tapeQA.rate,done:probe.s.phase}))
 await drain()
 assert.equal(summary.done,'credits');assert(summary.peak<1);assert(summary.rms>.002)
 assert.deepEqual(report.map(x=>x.id).sort(),Object.keys(lines).filter(x=>x!=='quay').sort())
 fs.writeFileSync(prefix+'/listening.json',JSON.stringify({sha256,fast,summary,report,err},null,1))
 await p.evaluate(()=>{probe.load(0,{});for(let n=0;n<10&&!probe.s.voice;n++)probe.advance()})
 await p.waitForFunction(()=>probe.s.active)
 await p.evaluate(()=>probe.load(2,{intel:0,diagram:true}))
 await delay(180);assert.equal((await get()).active,null);extra.transition=true
 await p.evaluate(()=>{probe.set({voice:false});probe.trigger('s-ask')});await delay(165)
 assert.equal((await get()).active,null);extra.voiceOff=true
 await p.evaluate(()=>{probe.set({voice:true});probe.trigger('t-flag');probe.trigger('m-line')});await delay(354)
 assert.equal((await get()).active,'m-line');extra.race=true
 assert.deepEqual(err,[])
 const out={sha256,fast,summary,extra,report,err}
 fs.writeFileSync('checks/mix-check.json',JSON.stringify(out,null,1))
 console.log(JSON.stringify({summary,extra,lines:report.length}))
}finally{await browser.close();if(fs.existsSync(f))fs.unlinkSync(f)}
})().catch(e=>{console.error(e.stack);process.exitCode=1})
