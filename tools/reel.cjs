/* 演出审阅片。使用与离线文件相同的模型、机位、动作和录音。固定步长截取，另排片中字幕。 */
const fs=require('node:fs'),path=require('node:path'),{spawn,execFileSync}=require('node:child_process'),{chromium}=require('playwright-core'),{pathToFileURL}=require('url'),assert=require('node:assert')
const build=require('./build.cjs');const dir=path.join(process.cwd(),'checks','reel');fs.mkdirSync(dir,{recursive:true})
const html=path.join(dir,'private.html'),audit=JSON.parse(fs.readFileSync('checks/mix-check.json'))
let fp=audit.sha256.slice(0,8),raw='checks/mix/scene-'+fp+'.raw'
if(!fs.existsSync(raw))throw Error('请先运行混音检查工具')
let FPS=24,W=1280,H=720
let ff=execFileSync('python',['-c','import imageio_ffmpeg as f;print(f.get_ffmpeg_exe())'],{encoding:'utf8'}).trim()
const voices=Object.fromEntries(audit.report.map(a=>[a.id,a]))
const inputs=[],filename=path.join(dir,'shots.mp4')
function tape(id,images,pre=.16,post=.21){
 let loc=voices[id],len=Math.ceil((loc.to-loc.from+pre+post)*FPS)
 inputs.push({id,start:loc.from-pre,frames:len,subtitle:loc.line,who:loc.who.split('　')[0],images})
}
function clip(label,start,end,images,subtitle='',who=''){
 inputs.push({id:label,start,frames:Math.round((end-start)*FPS),images,subtitle,who})
}
function cue(id,x=0){return voices[id].from+x}
const t=(chapter,key)=>[chapter,'line',key],v=(chapter,n,at=0)=>[chapter,'film',n,at],c=(chapter,w)=>[chapter,'care',w]
const design=()=>{
 clip('night',.38,3.98,[[1,v(0,0)]],'一九三六年冬　·　沪西夜校','章')
 tape('z-wait',[[1,t(0,'z-wait')]],.19,.12)
 tape('t-seat',[[.46,t(0,'t-seat')],[.54,c(0,'把书往里挪')]],.08,.38)
 tape('s-close',[[.385,t(0,'隔了三排桌子')],[.615,t(0,'s-close')]],.16,.144)
 tape('t-read',[[1,t(0,'t-read')]],.073,.59)
 clip('bank',cue('z-stranger',-6.95),cue('z-stranger',-3.82),[[1,v(1,0)]],'一九三七年十月　·　苏州河','章')
 clip('whom',cue('z-stranger',-3.74),cue('z-stranger',-.235),[[1,t(1,'你家谁在里头')]],'你呢？你家谁在里头？','唐慧')
 tape('z-stranger',[[1,t(1,'z-stranger')]],.185,.31)
 tape('t-chalk',[[.48,t(1,'红砖矮墙')],[.52,t(1,'t-chalk')]],.189,.216)
 tape('z-picture',[[.581,t(1,'z-picture')],[.419,c(1,'砖缝')]],.173,.351)
 clip('down',cue('z-down',-2.81),cue('z-down',-.183),[[1,v(1,1)]])
 tape('z-down',[[1,t(1,'z-down')]],.137,.25)
 clip('raise',cue('z-down',5.31),cue('z-down',11.16),[[.322,c(1,'举起来')],[.678,v(1,2)]])
 tape('m-line',[[1,t(2,'m-line')]],.208,.312)
 tape('s-look',[[.48,t(2,'s-look')],[.52,t(1,'z-edge')]],.222,.247)
 clip('medics',cue('m-ma',-66.1),cue('m-ma',-61.05),[[1,v(3,0)]])
 tape('s-tired',[[.602,t(3,'s-tired')],[.398,v(3,2)]],.252,.37)
 clip('flag',cue('z-morning',-7.03),cue('z-morning',-.215),[[1,v(4,1)]])
 tape('z-morning',[[1,t(4,'z-morning')]],.124,.233)
 tape('t-flag',[[.527,c(4,'侧过身')],[.473,t(4,'t-flag')]],.288,.362)
 clip('shoes',cue('m-shake',-6.61),cue('m-shake',-4.77),[[1,v(5,0,2.63)]])
 tape('m-shake',[[.243,t(5,'我蹲下来系鞋带')],[.757,t(5,'m-shake')]],.271,.31)
 clip('fall',cue('m-hand',-3.78),cue('m-hand',-1.153),[[1,v(5,1)]])
 tape('m-hand',[[.463,t(5,'m-hand')],[.537,c(5,'抓住')]],.108,.38)
 clip('visit',cue('t-smoke',-7.17),cue('t-smoke',-3.86),[[1,t(6,'营地开放分批参观')]],'一九三九年秋　·　胶州路','章')
 tape('z-late',[[1,t(6,'z-late')]],.292,.119)
 tape('m-welcome',[[.621,t(6,'m-welcome')],[.379,c(6,'末一排')]],.073,.341)
 clip('title',cue('z-china',-10.142),cue('z-china',-5.562),[[1,t(0,'隔了三排桌子')]],'隔河有声','标题')
}
design()

let filmset=inputs.map(o=>({id:o.id,start:o.start,frames:o.frames,who:o.who,subtitle:o.subtitle}))
fs.writeFileSync(path.join(dir,'edl.json'),JSON.stringify({sha:audit.sha256,raw,FPS,filmset},null,1))
console.log('total',inputs.reduce((s,x)=>s+x.frames,0)/FPS)
let helper=String.raw`
// 为录像机固定步长，跳过菜单与自动抖动；不改场景素材。
const so=document.createElement('canvas'),sw=1280,sh=720;so.width=sw;so.height=sh;const painter=so.getContext('2d',{alpha:false})
settings.silent=true;settings.story=true
window.shotRecorder={
 find([chapter,kind,key,start=0]){
  const context={mark:[[[35,67],[103,14],[175,67]],[[53,54],[53,122],[155,122],[155,54]],[[87,121],[87,78],[118,78],[118,121]]],intel:0,reply:1,view:1,spoke:true,confess:true,diagram:true}
  load(chapter,context);if(chapter===1){d.mark=context.mark}
  let num=0,found=false
  for(let j=0;j<142;j++){
   if(cp!==chapter)break
   if(kind==='line'&&phase==='talk'&&(spoken===key||currentLine.includes(key))||
      kind==='care'&&phase==='care'&&effort.title.includes(key)||
      kind==='film'&&phase==='film'&&num===key){found=true;break}
   if(phase==='film')num++
   probe.advance(0)
  }
  if(!found)throw Error('未找到片段 '+[chapter,kind,key,cp,phase,currentLine,num])
  if(kind==='line'&&currentLine.includes('隔了三排')){world.changeBoard('我 愛 你',context)}
  if(looking){yaw=looking.yaw;pitch=looking.pitch;cam.fov=looking.fov}
  clock=kind==='film'?0.46:4.225;last=0
  for(let i=0;i<6;i++){world.update(clock);animateCast(.04)}
  lineTime=0
  if(start>0)for(let i=0;i<Math.round(start*24);i++)update(last+1000/24)
  return [phase,cp,currentLine]
 },
 image(u,count,caption,role,fade,progress){
  if(effort&&phase==='care'){
   gripDown=false
   progressCare(u*.964)
  }
  update(last+1000/24)
  let c=painter;c.drawImage(view,0,0,1280,720)
  let v=c.createRadialGradient(640,341,230,640,341,755);v.addColorStop(0,'rgba(12,9,7,0)');v.addColorStop(1,'rgba(14,9,6,.49)');c.fillStyle=v;c.fillRect(0,0,sw,sh)
  let g=c.createLinearGradient(0,407,0,720);g.addColorStop(0,'rgba(4,10,11,0)');g.addColorStop(1,'rgba(4,9,10,.74)');c.fillStyle=g;c.fillRect(0,407,sw,313)
  c.fillStyle='#070e0e';c.fillRect(0,0,sw,39);c.fillRect(0,681,sw,39)
  c.textAlign='center';c.textBaseline='middle'
  let serif=' STZhongsong,SimSun,serif'
  c.save();c.shadowColor='#080c0f';c.shadowBlur=8;c.shadowOffsetY=2
  if(role==='标题'){
   c.fillStyle='rgba(4,11,13,'+(.34+progress*.49)+')';c.fillRect(0,0,sw,sh)
   c.globalAlpha=Math.min(1,progress*3)
   c.fillStyle='#ffe9c9';c.font='102px STXingkai,KaiTi,serif';c.fillText(caption,640,332)
   c.fillStyle='#dbb87f';c.font='21px'+serif;c.fillText('四 行 仓 库　　·　　一 九 三 七',640,441)
  }else if(role==='章'){
   c.textAlign='left';c.fillStyle='#ffdfa8';c.font='30px'+serif;c.fillText(caption,99,595)
  }else if(caption){
   c.fillStyle='#f7c788';c.font='22px'+serif;c.fillText(role,640,575)
   c.fillStyle='#fff5e3';c.font='33px'+serif;c.fillText(caption,640,624,1130)
  }
  c.restore()
  if(fade>0){c.fillStyle='rgba(7,12,12,'+fade+')';c.fillRect(0,0,sw,sh)}
  return so.toDataURL('image/jpeg',.952).split(',')[1]
 }
}
function progressCare(u){if(effort){gripDown=true;progress(Math.max(0,effort.seconds*u-effort.t));gripDown=false}}
`
let dry=process.argv.includes('--dry')
;(async()=>{
let browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--disable-background-timer-throttling']})
let proc,reported=[],p=await browser.newPage({offline:true,viewport:{width:W,height:H},deviceScaleFactor:1})
p.on('pageerror',e=>{reported.push(e.stack);console.error(e.message)})
const frame=async args=>Buffer.from(await p.evaluate(args=>shotRecorder.image(...args),args),'base64')
const find=async cue=>await p.evaluate(cue=>shotRecorder.find(cue),cue)
try{
 fs.writeFileSync(html,build(true).replace('function lock(){','function lock(){return;').replaceAll('requestAnimationFrame(update)','void 0').replace('window.probe={',()=>helper+'\nwindow.probe={'))
 p.setDefaultTimeout(45000);await p.goto(pathToFileURL(html).href)
 await p.locator('#nav button').first().click()
 if(dry){
  for(let item of inputs)for(let [n,o] of item.images){
   await find(o);const buf=await frame([.45,12,item.subtitle,item.who,0,.4])
   fs.writeFileSync(path.join(dir,'sample-'+item.id+'.jpg'),buf)
  }
  assert.equal(reported.length,0);console.log('索引就绪');return
 }
 proc=spawn(ff,['-loglevel','error','-y','-f','image2pipe','-framerate',String(FPS),'-vcodec','mjpeg','-i','-','-an','-vcodec','libx264','-preset','veryfast','-threads','4','-pix_fmt','yuv420p','-crf','16',filename],{windowsHide:true,stdio:['pipe','ignore','pipe']})
 proc.stderr.on('data',d=>process.stderr.write(d))
 const result=new Promise((res,rej)=>{proc.on('close',code=>code===0?res():rej(Error('ffmpeg '+code)));proc.on('error',rej)})
 let total=0
 for(let item of inputs){
  let j=0
  for(let [piece,[fraction,cue]] of item.images.entries()){
   await find(cue)
   let length=piece===item.images.length-1?item.frames-j:Math.round(fraction*item.frames)
   for(let i=0;i<length;i++,j++){
    let alpha=['night','visit','bank'].includes(item.id)?Math.max(0,1-j/12):['title','m-hand','t-read'].includes(item.id)?Math.max(0,1-(item.frames-j-1)/(item.id==='title'?23:10)):0
    let buf=await frame([i/length,length,item.subtitle,item.who,alpha,j/item.frames])
    if(i===Math.floor(length*.62))fs.writeFileSync(path.join(dir,'frame-'+item.id+'-'+piece+'.jpg'),buf)
    if(!proc.stdin.write(buf))await new Promise(r=>proc.stdin.once('drain',r))
    if(reported.length)throw Error(reported.at(-1))
   }
  }
  total+=j;console.log(item.id,j,total)
 }
 proc.stdin.end();await result;assert.equal(reported.length,0)
 console.log('completed',total)
}finally{
 if(proc&&!proc.killed&&!proc.stdin.writableEnded)proc.stdin.end();await browser.close();if(fs.existsSync(html))fs.unlinkSync(html)
}
})().catch(err=>{console.error(err.stack);process.exitCode=1})
