/* 边界与中断。除触摸部分外为带探针的独立副本，不覆盖正式版。 */
const build=require('./build.cjs'),{chromium}=require('playwright-core'),fs=require('fs'),{pathToFileURL}=require('url'),assert=require('node:assert/strict')
const hash=bytes=>require('crypto').createHash('sha256').update(bytes).digest('hex')
const file='隔河有声_第二版_双击开始.html',prefix='checks/case-',f=process.cwd()+'/'+prefix+'probe.html'
const output={sha256:hash(fs.readFileSync(file)),passed:[],err:[],remote:[]}
const pass=m=>{output.passed.push(m);console.log('PASS',m)}
const url=pathToFileURL(process.cwd()+'/'+file).href
const bind=p=>{
 p.setDefaultTimeout(10500);p.on('pageerror',e=>{output.err.push(e.stack);console.error(e.message)})
 p.on('request',r=>{if(/^(https?|wss?):/.test(r.url()))output.remote.push(r.url())})
}
;(async()=>{
let browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--disable-background-timer-throttling']})
try{
 assert.equal(output.sha256,hash(build()))
 let p=await browser.newPage({offline:true,viewport:{width:1280,height:720}});bind(p)
 let press=k=>p.keyboard.press(k),get=()=>p.evaluate(()=>probe.s),step=(i=0,extra=false)=>p.evaluate(x=>probe.advance(...x),[i,extra])
 async function open(ch,extra={}){await p.evaluate(x=>probe.load(x.ch,{mark:[[[3,3],[140,52],[72,128]]],reply:2,intel:1,diagram:true,spoke:true,view:2,...x.extra}),{ch,extra})}
 async function until(fn,max=106){
  for(let i=0;i<max;i++){let s=await get();if(fn(s))return s;await step()}
  const s=await get();throw Error('not reached '+fn+' '+s.cp+' '+s.phase+' '+s.dialog)
 }
 let snap=async t=>p.screenshot({path:prefix+t+'.jpg',quality:90})
 fs.writeFileSync(f,build(true));await p.goto(pathToFileURL(f).href)
 await p.locator('#nav button').first().click()
 await p.waitForTimeout(540);await press('p');let a=await get();assert(a.paused);assert.equal(a.phase,'film')
 await p.waitForTimeout(359);assert.equal((await get()).t,a.t);await press('p');await press('Space')
 assert.equal((await get()).phase,'talk')
 await until(s=>s.phase==='care')
 await p.keyboard.down('e');await p.waitForTimeout(565);await p.keyboard.up('e')
 a=await get();assert(a.tt>0&&a.tt<a.dur)
 await press('p');await p.waitForTimeout(373);assert((await get()).paused);await press('p')
 await p.waitForTimeout(251);assert.equal((await get()).tt,a.tt)
 await p.locator('#assist').click();await p.locator('#dialog').waitFor({state:'visible'})
 pass('镜头暂停、跳过、动作中途松手暂停后点按续做')
 await until(s=>s.phase==='draw');await p.locator('#keep').click()
 assert((await p.locator('#slatehint').innerText()).includes('还没有'))
 await p.locator('#lamp').click();await p.locator('#erase').click();await p.locator('#moon').click();await press('Enter')
 assert((await get()).data.mark.length)
 pass('空画板保护、预置、擦除与确认')
 await open(3);await until(s=>s.phase==='fight')
 await p.mouse.down({button:'right'});await p.waitForTimeout(560);await snap('aim');await p.mouse.up({button:'right'})
 await p.mouse.click(634,364);assert((await get()).battle.ammo<5);await press('r');assert((await get()).battle.reload>0)
 await p.evaluate(()=>probe.skip(31));assert.equal((await get()).battle.ammo,5)
 await p.keyboard.down('c');const hp=(await get()).battle.hp;await p.evaluate(()=>probe.skip(37));assert((await get()).battle.hp>=hp);await p.keyboard.up('c')
 await p.evaluate(()=>probe.skip(1020));a=await get();assert.equal(a.phase,'fail')
 await p.getByRole('button',{name:'重试本章',exact:true}).click()
 a=await get();assert([a.cp,a.phase].join()==='3,film');assert.equal(a.data.intel,1)
 pass('瞄准、开火、装填、蹲下恢复、战斗失败重试与分工保留')
 await open(5);await until(s=>s.phase==='escort')
 await p.evaluate(()=>{probe.go([-6.51,1.56,1.33]);probe.skip(479)})
 assert.equal((await get()).phase,'fail')
 await p.getByRole('button',{name:'改用叙事难度重试'}).click()
 await until(s=>s.phase==='escort');await step();await until(s=>s.action?.includes('抓住'))
 await p.evaluate(()=>probe.seekCare(.5));await p.waitForTimeout(532);await snap('reach')
 await press('p');await p.getByRole('button',{name:'重试本章'}).click();a=await get();assert.equal(a.cp,5);assert(!a.carry);assert.equal(a.phase,'film')
 pass('撤离失败、叙事难度、反向扶人和握手过程中重试')
 // 对照各章存档重载，不接受初始点落入墙或长凳。
 for(let i=0;i<=6;i++){
  await open(i);let state=await get()
  assert.equal(state.cp,i);assert.equal(state.gl,0)
  assert(await p.evaluate(()=>{let [x,y,z]=probe.s.player;return !probe.world().wall.some(w=>x>w[0]-.23&&x<w[1]+.23&&z>w[2]-.23&&z<w[3]+.23)}),'spawn '+i)
 }
 pass('七章出生点可移动且首帧未报告 WebGL 错误')
 await p.evaluate(()=>probe.set({low:true,calm:true,silent:true}))
 await open(1);await until(s=>s.action?.includes('黑板举起来'));await p.evaluate(()=>probe.seekCare(.9));await p.waitForTimeout(530);await snap('board')
 await step();await step();let q=await get();assert.equal(q.cp,2);assert(q.data.diagram);assert.equal(q.data.intel,0)
 await until(s=>s.voice==='m-line');await p.waitForTimeout(321);await snap('picture')
 pass('低画质、减少晃动、静音下抬板换岸，图示和笔迹已传入仓库')
 await open(4);await until(s=>s.phase==='talk'&&s.choices>0)
 await step(1);await until(s=>s.action?.includes('给她扶住黑板'));await step()
 await p.waitForTimeout(425);await snap('morning');assert.equal((await get()).data.view,2)
 pass('搬凳、扶人、传下去、补写中国')
 for(let [i,label,match] of [[0,'cups','转到左边'],[1,'food','省下'],[2,'box','杯底'],[6,'socks','脚趾']]){
  await open(i);let state=await until(s=>s.phase==='walk'&&!!s.side);await step(0,true)
  let tab=(await get()).dialog;await step();tab+=(await get()).dialog
  assert(tab.includes(match)||label==='food'&&tab.includes('饭钱'),label+tab)
  await p.waitForTimeout(261);await snap(label)
 }
 pass('额外小事均能进入。探针调用互动，不声称从出生点走到')
 const storage=()=>p.evaluate(()=>localStorage.getItem('gehesheng.1937.v2'))
 await open(2);let checkpoint=await storage();await p.evaluate(()=>probe.menu())
 const pick=p.getByRole('button',{name:'选章试玩',exact:true})
 await pick.click();await p.getByRole('button',{name:'让一让',exact:true}).click()
 await until(s=>s.activePanel==='previewEnd')
 assert.equal(await storage(),checkpoint)
 await p.getByRole('button',{name:'接着试玩'}).click()
 assert.equal((await get()).cp,5)
 await press('p');await p.getByRole('button',{name:'回到标题'}).click()
 await pick.click();await p.getByRole('button',{name:'最后一排'}).click()
 await until(s=>s.activePanel==='credits')
 assert.equal(await storage(),checkpoint)
 assert.equal(await p.evaluate(()=>localStorage.getItem('gehesheng.1937.v2.done')),null)
 await p.reload();await p.getByRole('button',{name:'继续故事'}).click()
 assert.equal((await get()).cp,2)
 pass('选章试玩下一章、末章均不污染进度，不误解锁，刷新能回原存档')
 await p.close()
 p=await browser.newPage({offline:true,viewport:{width:896,height:414},hasTouch:true,deviceScaleFactor:1,isMobile:true});bind(p)
 let tap=t=>p.getByRole('button',{name:t,exact:true}).tap()
 await p.goto(url);await tap('选章试玩');await tap('夜学散场')
 await p.locator('#cut').tap()
 for(let i=0;i<19&&await p.locator('#dialog').isVisible();i++)await p.touchscreen.tap(302,230)
 await snap('phone-first');await p.locator('#use').waitFor({state:'visible'})
 await p.locator('#focus').tap()
 if(!(await p.locator('#interact').innerText()).length){
  const c=await p.context().newCDPSession(p),r=await p.locator('#stick').boundingBox()
  let x=r.x+r.width*.5,y=r.y+r.height*.5
  await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]})
  await c.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x,y:y-33}]})
  await p.waitForFunction(()=>!!document.getElementById('interact').innerText)
  await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
 }
 await p.locator('#use').tap();await p.locator('#care').waitFor({state:'visible'});await snap('phone')
 await p.locator('#assist').tap();await p.locator('#dialog').waitFor({state:'visible'})
 await p.locator('#pause').tap();await tap('操作与设置')
 await p.locator('button').filter({hasText:'减少晃动'}).last().tap()
 await tap('返回');await tap('继续游戏')
 await p.setViewportSize({width:390,height:844});await p.waitForTimeout(603);await snap('portrait')
 let inside=await p.locator('#talk').boundingBox();assert(inside.x>=0&&inside.x+inside.width<=391&&inside.y>=0)
 pass('触摸仿真，正式 HTML 选章、跳过、对白、互动、暂停、改设置及竖屏字幕')
 assert.deepEqual(output.err,[]);assert.deepEqual(output.remote,[])
 assert.equal(output.sha256,hash(build()))
 output.complete=true
}finally{
 fs.writeFileSync('checks/cases.json',JSON.stringify(output,null,1))
 if(fs.existsSync(f))fs.unlinkSync(f)
 await browser.close()
}
})().catch(err=>{console.error(err.stack);process.exitCode=1})
