/* 电影镜头与玩家动作。构建时同 game.js 共享闭包，按游戏时间推进；切章时全部注销。 */
let FX=null,frame=null,film=null,effort=null,direction={},moods={},lineTime=0,spoken='',speaker='',lastSpeech='',currentLine='',memory=[],cast={},stage=null,gripDown=false
const ease=u=>u*u*(3-2*u),joint=(a,b,u)=>a.map((x,j)=>lerp(x,b[j],u))
const alias={'周满福':'manfu','满福':'manfu','阿珍':'zhen','沈印生':'shen','唐慧':'tang','伤员':'hurt','陆师傅':'neighbour','接应的人':'guard'}
function resetTake(){
 S.endLine();FX?.dispose();FX=null;film=frame=effort=null;gripDown=false
 direction={};moods={};cast={};stage=null;spoken=speaker=lastSpeech=currentLine='';lineTime=0
}
function buildStage(id,returning=false,dawn=false){
 resetTake()
 if(world){world.scene.remove(cam);world.dispose()}
 world=RiverWorld.stage(id,d,returning,dawn);cast=world.named;stage=world.extra
 FX=RiverFX.make(world.scene,id,{low:settings.low,calm:settings.calm})
 world.scene.add(cam);renderer.shadowMap.needsUpdate=true
}
function aimView(p,q,f=43,end=p,to=q,zoomTo=f,seconds=4,roll=0,rollTo=0){
 return {p,q,f,end,to,zoomTo,seconds,roll,rollTo}
}
function setView(v){
 frame=v?{...v,t:0}:null
}
function positionView(v,u){
 if(!v)return
 const k=settings.calm?1:ease(clamp(u)),p=joint(v.p,v.end,k),q=joint(v.q,v.to,k)
 cam.position.set(...p);cam.lookAt(...q)
 if(!settings.calm){
  cam.rotateZ(lerp(v.roll,v.rollTo,k))
  if(shock>.0002){cam.rotateX(Math.sin(clock*83)*shock*.43);cam.rotateY(Math.sin(clock*51)*shock*.24)}
 }
 let f=lerp(v.f,v.zoomTo,k)
 if(cam.aspect<1.38)f=Math.min(106,Math.atan(Math.tan(f*PI/360)*1.38/cam.aspect)*360/PI)
 cam.fov=f;cam.updateProjectionMatrix()
}
function place(a,x,z,r,motion='idle',y=0){
 if(!a)return
 a.position.set(x,y,z);a.rotation.y=r;a.userData.motion=motion;a.visible=true
}
function pointAt(a,p){a.rotation.y=Math.atan2(p[0]-a.position.x,p[2]-a.position.z)}
function eye(a,offset=0){return [a.position.x,a.position.y+(a.userData.motion==='crouch'?1.04:1.474)+offset,a.position.z]}
function direct(who,mood='soft',gesture='none',look=null,target=null,weight=1){
 const k=alias[who]||who
 direction[k]={mood,gesture,look,target,weight};moods[k]=mood
}
function animateCast(dt){
 lineTime+=dt
 const voiceActive=S.active(),audioDrive=spoken&&voiceActive===spoken
 if(phase==='talk')$('again').classList.toggle('on',!!audioDrive)
 for(const [k,a] of Object.entries(cast)){
  if(!a?.visible)continue
  let cfg=direction[k]||{mood:moods[k]||'quiet'}
  let talk=phase==='talk'&&speaker===k
  let params={...cfg,speaking:!!(talk&&((spoken&&settings.voice&&!settings.silent)?audioDrive&&S.energy()>.14:lineTime<Math.min(5,currentLine.length*.206)))}
  if(params.look==='lens')params.look=cam.position.toArray()
  R.act(a,clock,dt,params)
 }
 if(stage.bearers)for(const a of stage.bearers)if(a.visible){
  R.act(a,clock,dt,{mood:'brave',gesture:'hold',weight:.95,look:a.localToWorld(new V(0,.82,1.42)).toArray(),target:a.parent.localToWorld(new V(-.292,.729,a.position.z)).toArray(),otherTarget:a.parent.localToWorld(new V(.292,.729,a.position.z)).toArray()})
 }
 if(stage.arm?.visible&&cp===5){
  const pt=R.hand(cast.manfu,1).getWorldPosition(new V())
  const v=cam.position.clone().add(new V(.237,-.203,.132)),wrist=cam.position.clone().add(new V(.015,-.385,.37))
  const k=stage.grasp??0
  if(effort&&!settings.calm){
    const u=effort.t/effort.seconds,weight=Math.sin(Math.pow(u,.82)*PI)**2
    const here=cam.getWorldDirection(new V()).multiplyScalar(cam.position.distanceTo(pt)).add(cam.position)
    const center=pt.clone().add(new V(.102,.062,-.069))
    cam.lookAt(here.lerp(center,.827*weight))
    cam.fov-=weight*18;cam.updateProjectionMatrix();cam.updateMatrixWorld()
  }
  stage.reach(v.lerp(pt,k).add(new V(-.028*k,.008,.015)).toArray(),wrist.toArray(),[0,-1,-.28])
 }
}
function carryBoard(angle,offset,walking=false){
 const pair=stage.partners(angle,offset,walking)
 for(const [i,name] of ['zhen','tang'].entries()){
  const a=pair[i]
  direction[name]={mood:'brave',gesture:'hold',look:walking?[-5,7.88,-53]:a,target:a,otherTarget:[a[0],a[1]-.196,a[2]],weight:1}
 }
}
// 使用演出帧的起止状态；直接跳过也会得到完全相同的道具、站位及剧情状态。
function take(seconds,view,begin=null,move=null,events=[],title=''){
 return {seconds,view,begin,move,events,title}
}
function filmStep(f,skip=false){
 const el=f.list[f.index]
 if(!el){
  let done=f.done;film=null;frame=null;$('shotDate').innerHTML='';done();return
 }
 f.phase=el;f.t=0;f.trigger=0
 el.begin?.(skip);setView(el.view)
 $('shotDate').innerHTML=el.title||'';if(el.title){intro=0;$('chapter').style.opacity=0}
 el.move?.(0,skip)
}
function shootFilm(list,done){
 change('film');direction={};speaker=spoken='';zoom=null;looking=null;S.endLine();film={list,index:0,done}
 filmStep(film)
}
function rollFilm(dt,skip=false){
 const f=film;if(!f)return
 do{
  let el=f.phase;f.t=skip?el.seconds:Math.min(el.seconds,f.t+dt)
  if(frame)frame.t=f.t
  el.move?.(f.t/el.seconds,skip)
  while(f.trigger<el.events.length&&el.events[f.trigger][0]<=f.t){
   const fn=el.events[f.trigger++][1];if(!skip)fn()
  }
  if(f.t<el.seconds)return
  f.index++;filmStep(f,skip)
 }while(skip&&film===f)
}
function skipped(){
 if(paused||!film)return
 S.stopCrowd();shock=0;rollFilm(90,true)
}
function together(title,tip,seconds,view,move,done,sound='cloth'){
 S.endLine();speaker=spoken='';zoom=null;looking=null
 change('care');setView(view);gripDown=false
 effort={title,t:0,seconds,move,done,auto:false,sound,step:-1};$('care').classList.toggle('reach',cp===5||cp===2)
 $('cueTitle').textContent=title;$('cueHint').textContent=tip
 $('grip').lastChild.textContent=touch?'按住这里':'按住 E 或此处';$('grip').blur();$('assist').blur()
 $('gauge').style.transform='scaleX(0)';move(0)
}
function progress(dt){
 if(!effort||(!effort.auto&&!gripDown))return
 const e=effort;e.t=Math.min(e.t+dt,e.seconds)
 if(e.sound&&e.step<Math.floor(e.t/(e.sound==='chalk'?.225:1.19))){e.step++;fx(e.sound)}
 const u=e.t/e.seconds
 e.move(u)
 $('gauge').style.transform='scaleX('+u+')'
 if(frame)frame.t=u*frame.seconds
 if(u>=1){gripDown=false;effort=null;stage.withdraw();e.done()}
}
$('grip').onpointerdown=e=>{
 if(paused||!effort)return
 e.preventDefault();e.currentTarget.setPointerCapture(e.pointerId);gripDown=true
}
$('grip').onpointerup=$('grip').onpointercancel=$('grip').onlostpointercapture=()=>{gripDown=false}
$('grip').onclick=e=>{if(e.detail===0&&effort)effort.auto=true}
$('assist').onclick=()=>{if(effort)effort.auto=true;$('assist').blur()}
$('cut').onclick=()=>{$('cut').blur();skipped()}
$('again').onclick=e=>{e.stopPropagation();$('again').blur();replayLine()}
function replayLine(){if(spoken&&settings.voice&&!settings.silent){lineTime=0;S.speak(spoken)}}
function recap(){
 panel('log',info[cp][1]+'　/　对白回顾','刚才的话','<div class="backlog">'+memory.map(([w,s])=>'<p><b>'+w+'</b>'+s+'</p>').join('')+'</div>',[['返回',back]])
 const a=$('card').querySelector('.backlog');a.scrollTop=a.scrollHeight
}
// 每句可给机位、动作和音效；录音与字幕从同一张剪辑表读取。
function line(w,text,view=null,mood=null,gesture='none',start=null,sound=null){
 return [w,text,null,sound,{view,mood,gesture,start}]
}
function choose(w,text,opts,view=null,mood=null,gesture='none',start=null){
 const row=line(w,text,view,mood,gesture,start);row[2]=opts;return row
}
function tell(lines,fn,at=null,fov=51){
 if(at){setView(null);face(at,fov)}after=fn;queue=[...lines];change('talk');next()
}
function next(){
 S.endLine();spoken=speaker='';let row=queue.shift()
 if(!row){let cb=after;after=null;cb?.();return}
 let [who,txt,opts,sound,cue={}]=row
 const clip=window.RiverLines[txt];if(clip){spoken=txt;txt=clip.line}
 speaker=alias[who.split('　')[0]]||'';lineTime=0;currentLine=txt
 if(cue.view)setView(cue.view)
 direction={}
 if(cue.mood&&speaker)direct(speaker,cue.mood,cue.gesture,'lens')
 cue.start?.()
 if(sound)fx(sound)
 if(spoken)S.speak(spoken)
 memory.push([who,txt]);if(memory.length>85)memory.shift()
 $('who').textContent=who;$('line').textContent=txt;buttons=opts||[];$('choices').innerHTML=''
 $show('again',!!spoken&&settings.voice&&!settings.silent);$show('next',!buttons.length)
 if(opts){unlock();opts.forEach(([s],i)=>button($('choices'),(i+1)+'　'+s,()=>select(i)))}
}
function select(i){
 const opt=buttons[i];if(!opt)return;buttons=[];memory.push(['你',opt[0]]);S.endLine();opt[1]()
}
function exposure(p,q,scale=1){
 FX.trace(p,q,true);FX.impact(q,[0,1,0],scale);fx('whiz',q[0]>player.x?.72:-.72)
}
function blast(at,power=1,pan=0){
 FX.blast(at,power);fx('boom',pan);fx('ring');shock=settings.calm?0:.092*power
}
