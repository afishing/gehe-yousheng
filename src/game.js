/* 隔河有声：独立游戏脚本。所有剧情人物、台词、战斗细节均属虚构。 */
(()=>{
'use strict'
const $=id=>document.getElementById(id),T=THREE,V=T.Vector3,S=RiverSound,R=RiverPeople,PI=Math.PI,clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n)),lerp=(x,y,n)=>x+(y-x)*n,dist=(a,b)=>Math.hypot(a.x-b[0],a.z-b[2]),wrap=x=>Math.atan2(Math.sin(x),Math.cos(x))
const view=$('view'),key='gehesheng.1937.v2',touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>1
const read=(k,f=null)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}},write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}}
let settings=Object.assign({silent:false,voice:true,story:false,calm:matchMedia('(prefers-reduced-motion: reduce)').matches,low:false,speed:1},read(key+'.prefs',{})),save=read(key),finished=read(key+'.done',false),renderer,world,cam,rifle,flash,lamp
let preview=-1,checkpoint=null
let phase='menu',paused=false,cp=0,d={},main,side,queue=[],after,buttons=[],activePanel='',zoom=null,looking=null,keys={},mouse={},joy=[0,0],low=false,aim=false,clock=0,local=0,intro=0,last=0,step=0,bob=0,shock=0,red=0,seen=0,toastLife=0,block=0
let player=new V(),pitch=0,yaw=0,battle=null,carry=null,hit=0,focus=null,blink=0,aimT=0,hold=0,mark=[],stroke=null,drag=null,lastStamp=0
const info=[
 ['home','夜学散场','一九三六年冬','沪西 · 夜校','唐慧'],
 ['bank','借一块黑板','一九三七年十月二十八日','苏州河南岸','唐慧'],
 ['fort','隔河有声','同一天　稍后','四行仓库 · 南窗','沈印生'],
 ['fort','弹孔里的天','十月二十八日　午后','四行仓库 · 西墙','沈印生'],
 ['bank','让一让','十月二十九日　清晨','苏州河南岸','唐慧'],
 ['escape','熄灯以后','十月三十日深夜至三十一日凌晨','仓库东侧 · 向租界撤离','沈印生'],
 ['visit','最后一排','一九三九年秋','胶州路 · 孤军营','唐慧']
]
const $show=(id,on)=>$(id).hidden=!on,fx=(s,p)=>S.fx(s,p),act=()=>{S.start();S.pause(false);S.mute(settings.silent)},ui=()=>{write(key+'.prefs',settings);S.mute(settings.silent);S.voice(settings.voice);FX?.set({low:settings.low,calm:settings.calm});$show('again',!!spoken&&settings.voice&&!settings.silent);$('volume').innerHTML='<svg viewBox="0 0 24 24"><path d="M3 9h4l5-4v14l-5-4H3Z"/><path d="'+(settings.silent?'M16 9l5 6m0-6-5 6':'M16 8q4 4 0 8M19 5q7 7 0 14')+'"/></svg>'}
function button(where,txt,fn,cls=''){let b=document.createElement('button');b.textContent=txt;b.className=cls;b.onclick=e=>{e.stopPropagation();b.blur();fx('click');fn()};where.append(b);return b}
let unlockRequested=false
function unlock(){if(document.pointerLockElement){unlockRequested=true;document.exitPointerLock()}}
function lock(){if(touch||paused||!playing()||document.pointerLockElement||!view.requestPointerLock)return;try{view.requestPointerLock()?.catch(()=>{})}catch{}}
function clearKeys(){gripDown=false;keys={};mouse={};aim=false;low=false;drag=null;joy=[0,0];$('stick').firstChild.style.transform=''}
function playing(){return ['walk','fight','escort'].includes(phase)}
function change(p){
 phase=p;clearKeys();document.body.dataset.mode=p
 $show('cinema',p==='film');$show('care',p==='care')
 if(!['talk','care','film'].includes(p)){setView(null);direction={};S.endLine();speaker=spoken=''}
 if(p!=='talk')buttons=[]
 const play=playing()
 $show('hud',play);$show('dialog',p==='talk');$show('slate',p==='draw');$show('curtain',p==='menu');$show('pause',p!=='menu'&&p!=='credits');$show('touch',touch&&play)
 $show('combat',p==='fight'||p==='escort');$show('point',false);$show('sidepoint',false);$show('binocular',false)
 $('ret').className=p==='fight'?'gun':'';$('interact').textContent='';$('hit').style.opacity=0
 if(rifle)rifle.visible=p==='fight'
 if(!play)unlock()
 if(p==='talk')$show('binocular',!!zoom)
 for(let id of ['fire','reload','crouch'])$show(id,p==='fight')
 $('use').textContent=p==='fight'?'瞄准':p==='escort'?'向前跑':'互动'
 $('focus').textContent=p==='fight'?'对准':'转向'
}
function panel(id,sub,title,html,options){
 activePanel=id;clearKeys();unlock();$show('panel',true);$show('pause',false)
 $('card').innerHTML='<small>'+sub+'</small><h2>'+title+'</h2>'+html+'<div class="row"></div>'
 options.forEach(([txt,fn],i)=>button($('card').lastChild,txt,fn,i?'':'gold'))
 $('card').scrollTop=0
}
function hidePanel(){activePanel='';$show('panel',false);$show('pause',phase!=='menu'&&phase!=='credits')}
function menu(){
 preview=-1;resetTake();paused=false;S.pause(false);S.scene('menu');hidePanel();change('menu');if(world){world.scene.remove(cam);world.dispose();world=null}
 const m=$('nav');m.innerHTML=''
 if(save)button(m,'继续故事',()=>load(save.cp,save.d))
 button(m,save?'重新开始':'开始故事',()=>{if(!save)load(0,{});else panel('new','隔河有声','重新开始？','<p>会替换上一次的章节进度和黑板笔迹。</p>',[['从夜校开始',()=>load(0,{})],['返回',hidePanel]])})
 button(m,finished?'章节回看':'选章试玩',chapters)
 /*SLOTS*/button(m,'操作与设置',prefs);button(m,'史实与创作',history)
}
function chapters(){
 const hint=finished?'重走时沿用上次通关的选择和黑板笔迹。':'前面的选择未经历时，先借用一枚屋顶暗号和默认路线。第七章包含结局。'
 panel('chapters','七章　/　不改动故事存档',finished?'章节回看':'选章试玩','<p>'+hint+' 可随时从暂停菜单回到标题。</p>',[...info.map((a,i)=>[a[1],()=>{
  const past={mark:[[[35,67],[103,14],[175,67]],[[53,54],[53,122],[155,122],[155,54]],[[87,121],[87,78],[118,78],[118,121]]],spoke:true,intel:0,diagram:true,reply:1,view:1,confess:true}
  preview=i;load(i,{...past,...(finished||save?.d||{})})
 }]),['返回',hidePanel]])
}
function previewEnd(n){
 change('credits');S.endLine();S.stopCrowd()
 panel('previewEnd','本次试玩不会影响故事存档',info[cp][1]+'　·　完','<p>下一章　'+info[n][1]+'　 '+info[n][3]+'</p>',[
  ['接着试玩',()=>{preview=n;load(n)}],['重新选章',()=>{menu();chapters()}],['回到标题',menu]
 ])
}
function history(){
 panel('history','上海　/　1937—1939','喊声过不了河', '<p>1937 年 10 月下旬，谢晋元率中国守军留守苏州河北岸的四行仓库，抵抗日军进攻。守军对外称八百人。南岸市民曾挥手巾、拼黑板写大字、画图示警。</p><p>守军奉命向东撤入公共租界后被解除武装，继而遭到拘禁。孤军营后来开放团体参观，营中办课，也生产棉袜等日用品。</p><p>唐慧、沈印生、阿珍、满福和他们的遭遇均为虚构。夜校借鉴沪西工人教育。警报文字、地形、敌情和交火均经艺术化处理，标出的距离是游戏内距离。</p><p><b>十月二十九日清晨</b>　当时守军所用的中华民国国旗曾出现在仓库楼顶。关于送旗、升旗，记录不尽相同。本作只表现南岸仰望的一刻。合写的句子与认字课为虚构。</p><p><b>取材</b>　杨瑞符《八百孤军血战四日记》、陈德松《殊死报国的四行孤军》、上海立信会计学院志、叶君琰手稿及上海市民政局刊载的《胶州路上孤军营》等。</p><p>原创题图由 AI 生成。实时场景、人物、音乐与拟音由程序生成。四位虚构角色的部分对白及清晨人群声由 Sound 合成。没有使用历史人物的声音。Three.js（MIT）。含枪炮声、闪光与战争题材。建议戴耳机，适当降低音量。</p>',[['返回',back]])
}
function prefs(){
 panel('prefs','操作与设置','隔河有声',touch?'<p>横屏游玩。左手摇杆走动，右手划屏看向四周。转向键能找到当前目标，触碰对白继续。</p>':'<p><b>WASD</b> 走动　<b>Shift</b> 快走　<b>鼠标</b> 转身　<b>Q</b> 转向目标<br><b>E</b> 互动　<b>空格 / 单击</b> 继续　<b>数字键</b> 选择　<b>Esc / P</b> 暂停</p><p>左键射击，右键瞄准，R 装填，按住 C 蹲下。Q 可辅助对准。鼠标未锁定时可拖动画面或用方向键转身。</p>' ,[
 ['返回',back],['难度 · '+(settings.story?'叙事':'标准'),()=>{settings.story=!settings.story;ui();prefs()}],
 ['画面 · '+(settings.low?'流畅':'精细'),()=>{settings.low=!settings.low;ui();resize();prefs()}],
 ['关键配音 · '+(settings.voice?'开':'关'),()=>{settings.voice=!settings.voice;ui();prefs()}],
 ['减少晃动 · '+(settings.calm?'开':'关'),()=>{settings.calm=!settings.calm;ui();prefs()}],
 ['灵敏度 × '+settings.speed,()=>{settings.speed=settings.speed===1?1.4:settings.speed===1.4?.65:1;ui();prefs()}]])
 $('card').lastChild.insertAdjacentHTML('beforebegin','<p>叙事难度会减轻受击，同伴也会出手帮忙。每章自动保存。出现声波时可点「重听」或按 V。合力动作可按住 E，也可轻点一次完成。过场按空格跳过。</p>')
}
function back(){if(paused)pause();else if(phase==='credits')credits();else hidePanel()}
function pause(){
 if(!world||['credits','fail','menu'].includes(phase))return
 paused=true;S.pause(true)
 panel('pause',info[cp][2]+'　/　'+info[cp][4],info[cp][1],'<p>'+(effort?.title||$('goal').textContent)+'</p><p>'+(preview>=0?'选章试玩中。当前选择不会写入故事进度。':'本章已在进入时记录。回到标题后可从章首继续。')+'</p>',[['继续游戏',resume],['对白回顾',recap],['重试本章',retry],['操作与设置',prefs],['史实与创作',history],['回到标题',menu]])
}
function resume(){paused=false;hidePanel();act();lock()}
function retry(){load(cp,checkpoint)}
function resize(){
 if(!renderer)return
 renderer.setPixelRatio(Math.min(window.devicePixelRatio,settings.low?.78:1.55,Math.sqrt((settings.low?780000:2150000)/(innerWidth*innerHeight))))
 renderer.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();renderer.shadowMap.enabled=!settings.low;renderer.shadowMap.needsUpdate=true
}
function init(){
 if(renderer)return true
 try{
  renderer=new T.WebGLRenderer({canvas:view,antialias:true,powerPreference:'high-performance',alpha:false})
  renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false
  cam=new T.PerspectiveCamera(62,1,.035,225);cam.rotation.order='YXZ'
  rifle=R.rifle();cam.add(rifle);rifle.visible=false
  lamp=new T.PointLight(0xff9f4e,0,6);flash=new T.Sprite(new T.SpriteMaterial({map:RiverWorld.blob(true),color:0xff9d36,blending:T.AdditiveBlending,transparent:true,depthWrite:false}));flash.scale.set(.53,.53,1)
  rifle.userData.muzzle.add(flash,lamp)
  resize();return true
 }catch(err){
  console.error(err);panel('error','图形初始化失败','请开启硬件加速','<p>请用支持 WebGL 2 的新版 Chrome 或 Edge 打开本文件，开启浏览器图形加速后刷新。</p>',[['返回',hidePanel]]);return false
 }
}
function load(n,state=d){
 if(preview>=0&&n!==preview){previewEnd(n);return}
 act();if(!init())return
 memory=[];gripDown=false
 cp=n;d=structuredClone(state);checkpoint=structuredClone(d);let saved=true
 if(preview<0){save={cp,d:checkpoint};saved=write(key,save)}
 paused=false;hidePanel();zoom=null;looking=null;main=null;side=null;battle=null;carry=null;focus=null;clock=local=step=bob=red=shock=hit=toastLife=blink=aimT=hold=0
 $('black').style.transition='none';$('black').style.opacity='1';$('hurt').style.opacity='0'
 const [id,title,date,place,who]=info[cp];buildStage(id,false,n===4);lastStamp=0;S.preload(Object.keys(RiverLines))
 let [x,z,r]=world.spawn;player.set(x,1.56,z);yaw=r;pitch=-.033;cam.position.copy(player);cam.rotation.set(pitch,yaw,0,'YXZ');cam.fov=62;cam.updateProjectionMatrix()
 S.scene(n===3?'siege':n===4?'dawn':id);$('place').textContent=(preview>=0?'试玩　/　':'')+place+'　·　'+who;$('chapter').innerHTML='<small>'+date+'</small>'+['一','二','三','四','五','六','七'][n]+'　'+title
 $('chapter').style.opacity=1;intro=2.49;$('notice').textContent='';$('goal').textContent=title;$('tip').textContent=''
 change('walk');[home,bank,fort,siege,dawn,escape,visit][cp]();last=performance.now()
 if(!saved)note('浏览器限制了存档，本次进度仅在窗口中保留。',6)
 requestAnimationFrame(()=>{$('black').style.transition='opacity .52s';$('black').style.opacity=0})
}
function face(p,fov=62,hard=false){
 const v=new V(...p).sub(player);looking={yaw:Math.atan2(-v.x,-v.z),pitch:Math.atan2(v.y,Math.hypot(v.x,v.z)),fov}
 if(hard){yaw=looking.yaw;pitch=looking.pitch;cam.fov=fov}
}
function note(txt,time=3.7){$('notice').textContent=txt;toastLife=time}
/*cinema*/
function walk(label,goal,tip,fn,optional=null,range=2.14){
 change('walk');looking=null;zoom=null;main={label,goal,tip,fn,p:world.things[label],range};side=optional?{p:world.things[optional[0]],goal:optional[1],fn:optional[2]}:null
 $('goal').textContent=goal;$('tip').textContent=tip
 $('keys').textContent=touch?'':'W A S D　移动　　 Q　转向目标　　 E　互动　　 P　暂停'
 face(main.p);focus=.48;lock()
}
function interact(){
 if(paused||activePanel)return
 if(phase==='talk'){if(!buttons.length){fx('page');next()}return}
 if(phase!=='walk')return
 if(side&&dist(player,side.p)<1.76&&(dist(player,main.p)>main.range||dist(player,side.p)<dist(player,main.p))){side.fn();return}
 if(dist(player,main.p)<=main.range){fx('accept');main.fn()}else{orient();note('靠近金色标记，再互动。',2)}
}
function orient(){
 let p=main?.p
 if(phase==='fight'){
  let e=target(true);if(!e){note('等下一次枪口闪光。',1.45);return}
  p=e.a.position.clone().add(new V(0,1.22,0)).toArray()
 }
 if(p){face(p,62,true);looking=null;focus=null}
}
/*story*/
function draw(){change('draw');mark=[];padDraw();$('slatehint').textContent=''}
const pad=$('pad'),pen=pad.getContext('2d')
function padDraw(){
 pen.clearRect(0,0,420,280);pen.lineWidth=7;pen.lineCap=pen.lineJoin='round';pen.strokeStyle='#ffe1a3'
 for(let line of mark){pen.beginPath();for(let [x,y] of line)pen.lineTo(x*2,y*2);pen.stroke()}
}
function penPoint(e){let b=pad.getBoundingClientRect();return [Math.round(210*clamp((e.clientX-b.left)/b.width)),Math.round(140*clamp((e.clientY-b.top)/b.height))]}
pad.onpointerdown=e=>{pad.setPointerCapture(e.pointerId);if(mark.length>80)return;stroke=[penPoint(e)];mark.push(stroke);fx('chalk')}
pad.onpointermove=e=>{if(stroke&&stroke.length<800){stroke.push(penPoint(e));padDraw()}}
pad.onpointerup=pad.onpointercancel=()=>{stroke=null}
$('moon').onclick=()=>{mark=[[[122,10],[104,17],[83,31],[70,55],[72,79],[89,101],[113,110],[135,108],[156,92],[132,95],[111,86],[98,66],[98,43],[107,22],[122,10]]];padDraw();fx('chalk')}
$('lamp').onclick=()=>{mark=[[[35,67],[103,14],[175,67]],[[53,54],[53,122],[155,122],[155,54]],[[87,121],[87,78],[118,78],[118,121]],[[137,35],[137,17],[150,17],[150,45]]];padDraw();fx('chalk')}
for(let id of ['moon','lamp','erase'])$(id).addEventListener('click',e=>{if(e.detail!==0)e.currentTarget.blur()})
$('erase').onclick=()=>{mark=[];padDraw();fx('erase')}
$('keep').onclick=()=>{
 if(!mark.some(l=>l.length>1)){$('slatehint').textContent='还没有落笔。可以先点「一弯月」或「一间屋」。';return}
 d.mark=mark;world.changeBoard('我 愛 你',d);fx('chalk');inked()
}
function target(auto=false){
 cam.updateMatrixWorld();let best=Infinity,enemy=null
 for(let e of world.enemies){
  if(!e.alive)continue
  let v=e.a.position.clone().add(new V(0,1.18,0)).sub(player),len=v.length()
  let z=player.z+v.z*(-7.9-player.x)/v.x,y=player.y+v.y*(-7.9-player.x)/v.x
  if(y<.73||z< -5.7||z>5.58||Math.abs(z+.76)<.36)continue
  let err=v.angleTo(cam.getWorldDirection(new V())),score=auto?len+(e.ally?40:0):err
  if(!auto&&err>Math.atan((settings.story||touch?1.32:.79)/len))continue
  if(score<best){best=score;enemy=e}
 }
 return enemy
}
function drop(e,self=false){
 if(!e.alive)return;e.alive=false;e.down=true;e.fall=local;e.flash.visible=false;battle.total++
 if(self){hit=.26;fx('hit');battle.defended++}
}
function shoot(){
 if(phase!=='fight'||paused||battle.cool>0||battle.reload>0)return
 let b=battle;if(!b.ammo){reload();return}
 let e=target();b.shots++;b.ammo--;b.cool=.94;b.bolted=false;fx('shot');blink=.08;shock=.061;pitch+=.022
 let start=rifle.userData.muzzle.getWorldPosition(new V()).toArray()
 if(e){
  FX.trace(start,e.a.position.clone().add(new V(0,1.15,0)).toArray(),false);drop(e,true)
 }else{
  let dir=cam.getWorldDirection(new V()),p=cam.position.clone().addScaledVector(dir,20).toArray();FX.trace(start,p,false)
 }
 if(!b.ammo)note('按 R 装填，装填时可蹲下。',2)
}
function reload(){
 if(phase!=='fight'||battle.reload||battle.ammo===5)return
 battle.reload=1.82;aim=false;fx('bolt')
}
function damage(state,amt){
 state.hp=Math.max(0,state.hp-amt*(settings.story?.32:1));red=.85;shock=.066;fx('whiz',Math.random()>.5?1:-1)
 if(state.hp<=0){
  change('fail');S.pause(true)
  panel('fail',info[cp][3],'回到枪响前',cp===3?'<p>按 Q 辅助瞄准，左键开火。对方开枪前会有亮光。按住 C 蹲下，躲在沙袋后恢复。</p>':'<p>贴近沙袋停下，等射击间隙再快走。每一段沙袋后都能恢复。</p>',[['重试本章',retry],['改用叙事难度重试',()=>{settings.story=true;ui();retry()}],['回到标题',menu]])
 }
}
function gauge(state,txt){
 $('health').firstChild.style.width=state.hp+'%';$('health').firstChild.style.background=state.hp<38?'#ff7b55':'#f1d7ac';$('ammo').textContent=txt
}
function updateBattle(dt){
 if(local<6.56)stage.stretcher(local/6.56)
 else if(local>8)stage.stretcher((local-8)/5.96,true)
 else stage.stretcher(-1)
 let b=battle;b.cool=Math.max(0,b.cool-dt);if(!b.bolted&&b.cool<.54){b.bolted=true;fx('bolt')}
 if(b.reload){b.reload=Math.max(0,b.reload-dt);if(!b.reload){b.ammo=5;fx('bolt')}}
 const crouch=low||keys.KeyC||keys.ControlLeft
 if(crouch)b.hp=Math.min(100,b.hp+dt*13)
 if(mouse.fire)shoot()
 aimT=lerp(aimT,aim&&!b.reload?1:0,clamp(dt*12));R.aim(rifle,aimT);R.bolt(rifle,b.reload?1-b.reload/1.82:clamp((.69-b.cool)*2))
 rifle.position.set(Math.sin(step)*bob*.022*(1-aimT),-.012+Math.cos(step)*bob*.018,Math.max(0,b.cool-.78)*.38)
 rifle.rotation.x=Math.max(0,b.cool-.73)*.29-(b.reload?.32*Math.sin(b.reload/1.82*PI):0)
 flash.visible=blink>0;lamp.intensity=blink>0?5:0
 for(let e of world.enemies){
  let age=local-e.spawn;if(age<0)continue
  if(e.down){
   let f=clamp((local-e.fall)/.49);e.a.rotation.x=-1.42*f;e.a.position.y=(e.z<0?-2.07:-1.37)-.31*f;e.a.visible=local-e.fall<1.53;continue
  }
  if(!e.alive){
   e.alive=true;e.a.visible=true;e.fireAt=local+2.55;fx('enemy',Math.sign(-e.z)*.59)
   if(e.i===1)note('满福　　'+(d.intel?'灰顶':'红墙')+'我看着！',2.4)
   if(e.i===3){blast([-9.7,-1.91,-2.61],1.22,-.74);note('楼梯口　　担架还有一副！',2.34)}
  }
  let x=-29+Math.min(age*(e.z<0?2.45:1.55),e.z<0?16:12)
  e.a.position.x=x;e.a.position.z=e.z+.48*Math.sin(age+e.i);e.a.rotation.y=Math.atan2(player.x-x,player.z-e.a.position.z);e.a.userData.motion=age<1.55?'walk':'fire'
  e.flash.position.copy(e.a.position);e.flash.position.x+=1.02;e.flash.position.y+=1.39
  e.flash.visible=e.fireAt-local<.69&&e.fireAt-local>-.01;e.flash.scale.setScalar(1.76+Math.sin(local*30)*.57)
  if(e.ally&&age>1.91||settings.story&&age>8.6){
   fx('shot',e.z<0?.85:-.85);FX.trace(world.aid.position.clone().add(new V(-.88,1.33,0)).toArray(),e.a.position.clone().add(new V(0,1.15,0)).toArray(),false);drop(e);continue
  }
  if(local>=e.fireAt){
   e.fireAt+=3.08;fx('enemy',clamp(-e.z*.21,-1,1))
   let muzzle=e.flash.position.toArray()
   let strike=[-7.9,.815,clamp(player.z+(Math.random()-.5)*1.3,-5.24,5.02)]
   if(crouch||b.total%2===0){FX.trace(muzzle,strike,true);FX.impact(strike,[.4,.8,0],.85)}
   else FX.trace(muzzle,[player.x+2.3,1.62,player.z+1.35],true)
   let blocked=Math.abs(player.z+.76)<.48&&player.x<-5.1
   if(!crouch&&!blocked)damage(b,15)
   else fx('whiz',.65)
   if(phase==='fail')return
  }
 }
 if(!target(true)&&world.enemies.some(e=>e.alive)&&!crouch)$('interact').textContent='绕开立柱，走到西墙缺口'
 else $('interact').textContent=crouch?'沙袋后　·　恢复中':b.reload?'正在装填…':''
 gauge(b,b.reload?'装填中':'步枪　'+b.ammo+' / 5')
 $('goal').textContent='掩护担架转移　'+(b.total<3?'第一副':b.total<6?'第二副':'已撤下')
 if(b.total>=6){
  for(let e of world.enemies){e.a.visible=false;e.flash.visible=false}d.defended=b.defended;stage.stretcher(-1);world.aid.userData.motion='idle';world.aid.rotation.y=Math.atan2(player.x-world.aid.position.x,player.z-world.aid.position.z)
  rescued()
 }
}
function move(dt){
 const crouch=phase==='fight'&&(low||keys.KeyC||keys.ControlLeft)
 let x=(keys.KeyD?1:0)-(keys.KeyA?1:0)+joy[0],z=(keys.KeyS?1:0)-(keys.KeyW||mouse.forward?1:0)+joy[1],a=Math.max(1,Math.hypot(x,z))
 if(keys.ArrowLeft||keys.ArrowRight||keys.ArrowUp||keys.ArrowDown){focus=null;looking=null}
 yaw+=((keys.ArrowLeft?1:0)-(keys.ArrowRight?1:0))*dt*1.72;pitch=clamp(pitch+((keys.ArrowUp?1:0)-(keys.ArrowDown?1:0))*dt*1.1,-1.23,1.23)
 const run=keys.ShiftLeft||keys.ShiftRight||mouse.sprint||touch&&phase==='escort',speed=(crouch?1.52:aim?1.65:run?5.3:3.26),k=dt*speed/a
 let dx=(Math.cos(yaw)*x+Math.sin(yaw)*z)*k,dz=(-Math.sin(yaw)*x+Math.cos(yaw)*z)*k
 let [l,r,b,f]=world.rect,can=(x,z)=>!world.wall.some(w=>x>w[0]-.23&&x<w[1]+.23&&z>w[2]-.23&&z<w[3]+.23)
 if(can(player.x+dx,player.z))player.x=clamp(player.x+dx,l,r)
 if(can(player.x,player.z+dz))player.z=clamp(player.z+dz,b,f)
 player.y=lerp(player.y,crouch?.79:1.56,clamp(dt*13))
 let way=Math.hypot(dx,dz);step+=way*3.48;bob=lerp(bob,way>0?1:0,clamp(dt*9))
 if(Math.floor(step/PI)>Math.floor((step-way*3.48)/PI))fx(run?'run':'step')
}
function point(el,x,extra=false){
 if(!x)return
 const p=new V(...x.p),v=p.clone().sub(player),dir=cam.getWorldDirection(new V()),behind=v.dot(dir)<.03,dd=dist(player,x.p)
 let line=x.goal,free=dd<(extra?1.76:main.range||1.8)
 $show(el,!free||extra)
 let sideDir=wrap(Math.atan2(-v.x,-v.z)-yaw)>0
 p.project(cam)
 let edge=behind||Math.abs(p.x)>.86||Math.abs(p.y)>.78
 let px=behind?(sideDir?.14:.86):clamp(.5+p.x*.5,.135,.865),py=behind?.5:clamp(.5-p.y*.5,.24,.71)
 if(extra&&edge&&!free){$show(el,false);return}
 let t=$(el);t.style.left=(px*100)+'%';t.style.top=(py*100)+'%'
 t.lastChild.textContent=(edge?(sideDir?'◀ ':'▶ '):'')+(extra?line:edge?'按 Q 转向':Math.ceil(dd)+' 米')
}
function update(now){
 requestAnimationFrame(update)
 let dt=clamp((now-last)*.001,0,.08);last=now
 if(!world||paused||phase==='fail'||phase==='credits'||phase==='menu')return
 clock+=dt;local+=dt
 if(phase==='film')rollFilm(dt)
 else if(phase==='care')progress(dt)
 else if(phase==='talk'&&frame)frame.t+=dt
 if(!world||paused||phase==='menu'||phase==='credits')return
 let play=playing()
 if(play){
  intro-=dt;$('chapter').style.opacity=intro>0?1:0
  move(dt);if(focus!=null){focus-=dt;if(focus<=0){focus=null;looking=null}}
  if(phase==='fight')updateBattle(dt)
  else if(phase==='escort')updateEscort(dt)
  else{
   let near=dist(player,main.p)<=main.range,nearSide=side&&dist(player,side.p)<1.76&&(!near||dist(player,side.p)<dist(player,main.p))
   $('interact').textContent=nearSide||near? (touch?'触碰互动':'E')+'　'+(nearSide?side.goal:main.goal):''
  }
  toastLife-=dt;if(toastLife<=0)$('notice').textContent=''
 }
 play=playing()
 if(looking){
  let k=1-Math.exp(-dt*9.5);yaw+=wrap(looking.yaw-yaw)*k;pitch=lerp(pitch,looking.pitch,k)
 }
 red=Math.max(0,red-dt*1.3);shock*=Math.exp(-dt*11);blink-=dt;hit-=dt
 $('hurt').style.opacity=settings.calm?red*.55:red;$('hit').style.opacity=hit>0?1:0;$('hit').textContent='×'
 if(frame&&!play){
  positionView(frame,frame.t/frame.seconds)
 }else{
 let fov=looking?.fov??(phase==='fight'?62-aimT*19:62)
 if(cam.aspect<1&&phase!=='fight')fov=Math.min(103,2*Math.atan(Math.tan(fov*PI/360)/cam.aspect)*180/PI)
 cam.fov=lerp(cam.fov,fov,clamp(dt*11));cam.updateProjectionMatrix()
 cam.position.copy(player);cam.position.y+=Math.sin(clock*1.61)*.006+(play?Math.sin(step*2)*bob*.021:0)
 if(settings.calm)cam.position.y=player.y
 cam.rotation.set(pitch+(settings.calm?0:(Math.random()-.5)*shock),yaw+(settings.calm?0:(Math.random()-.5)*shock*.6),play&&!settings.calm?Math.sin(step)*bob*.004:0,'YXZ')
 }
 cam.updateMatrixWorld()
 if(phase==='walk'||phase==='escort'){point('point',main);if(side&&phase==='walk')point('sidepoint',side,true)}
 if(phase==='talk'&&zoom){$show('hud',true);$show('binocular',true);for(let id of ['top','keys','chapter','notice','ret','interact','touch'])$show(id,false)}
 else if(play)for(let id of ['top','keys','chapter','notice','ret','interact'])$show(id,true)
 if(phase==='talk'&&!zoom)$show('hud',false)
 if(!settings.low&&clock>lastStamp+.32){renderer.shadowMap.needsUpdate=true;lastStamp=clock}
 world.update(clock);animateCast(dt);FX?.update(dt,cam);renderer.render(world.scene,cam)
}
function look(dx,dy){
 if(!playing()||paused)return
 const m=settings.speed*(aim?.00135:.00255)*(touch?1.6:1);looking=null;focus=null
 yaw-=dx*m;pitch=clamp(pitch-dy*m,-1.23,1.23)
}
$('dialog').onclick=interact
view.oncontextmenu=e=>e.preventDefault()
view.onpointerdown=e=>{
 if(!playing()||paused)return
 if(document.pointerLockElement!==view){drag={id:e.pointerId,x:e.clientX,y:e.clientY};try{view.setPointerCapture(e.pointerId)}catch{};if(!touch)lock()}
 if(phase==='fight'&&e.pointerType!=='touch'){if(e.button===0){mouse.fire=true;shoot()}if(e.button===2)aim=true}
}
document.addEventListener('mousemove',e=>{if(document.pointerLockElement===view)look(e.movementX,e.movementY)})
view.onpointermove=e=>{if(document.pointerLockElement!==view&&drag?.id===e.pointerId){look(e.clientX-drag.x,e.clientY-drag.y);drag.x=e.clientX;drag.y=e.clientY}}
window.addEventListener('pointerup',e=>{if(e.pointerId===drag?.id)drag=null;if(e.button===0)mouse.fire=false;if(e.button===2)aim=false})
document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement&&unlockRequested){unlockRequested=false;return}if(!document.pointerLockElement&&playing()&&!paused&&!activePanel&&document.hasFocus())pause()})
function esc(){
 if(activePanel==='previewEnd')menu();else if(activePanel==='pause')resume();else if(['prefs','history','chapters','new','log'/*SLOT_BACK*/].includes(activePanel))back();else if(!activePanel)pause()
}
document.addEventListener('keydown',e=>{
 const k=e.code
 if(['KeyW','KeyS','KeyA','KeyD','KeyQ','KeyR','KeyC','KeyE','Space','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter'].includes(k)&&!activePanel&&phase!=='menu'&&e.target.tagName!=='BUTTON')e.preventDefault()
 if(e.repeat)return
 if(k==='Escape'||k==='KeyP'){esc();return}
 if(activePanel||paused||phase==='menu'||e.target.tagName==='BUTTON'&&(k==='Space'||k==='Enter'))return
 if(phase==='film'){if(['Space','Enter','KeyE'].includes(k))skipped();return}
 if(phase==='care'){if(k==='KeyE'||k==='Space')gripDown=true;if(k==='Enter'&&effort)effort.auto=true;return}
 if(phase==='talk'&&k==='KeyV'){replayLine();return}
 if(phase==='draw'){if(k==='Enter')$('keep').click();return}
 if(phase==='talk'){if(k.startsWith('Digit'))select(+k.slice(5)-1);else if(['Space','Enter','KeyE'].includes(k))interact();return}
 keys[k]=true
 if(k==='KeyE')interact();if(k==='KeyQ')orient();if(k==='KeyR')reload()
 if(k==='Space'&&phase==='fight')shoot()
})
document.addEventListener('keyup',e=>{keys[e.code]=false;if(e.code==='KeyE'||e.code==='Space')gripDown=false})
window.addEventListener('blur',()=>{clearKeys();if(playing()&&!activePanel)pause()})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!activePanel)pause()})
window.addEventListener('resize',resize)
$('pause').onclick=esc;$('volume').onclick=()=>{settings.silent=!settings.silent;ui();if(!paused)act();$('volume').blur()}
$('full').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.().catch(()=>{});$('full').blur()}
$('focus').onclick=orient;$('use').onclick=()=>{if(phase==='fight')aim=!aim;else interact()};$('use').onpointerdown=e=>{if(phase==='escort'){e.currentTarget.setPointerCapture(e.pointerId);orient();mouse.forward=true}};$('use').onpointerup=$('use').onpointercancel=$('use').onlostpointercapture=()=>{mouse.forward=false};$('reload').onclick=reload;$('crouch').onclick=()=>low=!low
$('fire').onpointerdown=e=>{e.currentTarget.setPointerCapture(e.pointerId);mouse.fire=true;shoot()};$('fire').onpointercancel=()=>mouse.fire=false
const stick=$('stick')
stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);stick.onpointermove(e)}
stick.onpointermove=e=>{if(!stick.hasPointerCapture(e.pointerId))return;let b=stick.getBoundingClientRect();joy=[clamp((e.clientX-b.x-54)/37,-1,1),clamp((e.clientY-b.y-54)/37,-1,1)];stick.firstChild.style.transform='translate('+joy[0]*32+'px,'+joy[1]*32+'px)'}
stick.onpointerup=stick.onpointercancel=()=>{joy=[0,0];stick.firstChild.style.transform=''}
let g=document.createElement('canvas');g.width=g.height=144;let ctx=g.getContext('2d');for(let i=0;i<6000;i++){ctx.fillStyle='rgba(255,244,227,'+Math.random()+')';ctx.fillRect(Math.random()*144,Math.random()*144,1,1)}$('grain').style.backgroundImage='url('+g.toDataURL()+')'
for(let i=0;i<43;i++){let b=document.createElement('i');b.style.cssText='left:'+Math.random()*96+'%;top:'+(38+Math.random()*64)+'%;animation-delay:-'+Math.random()*9+'s;animation-duration:'+(5+Math.random()*7)+'s';$('cinders').append(b)}
ui();menu();requestAnimationFrame(update)
/*TEST*/
})()
