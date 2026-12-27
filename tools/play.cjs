/* Play a real file:// build, with a fresh offline browser and only the player's controls.
   node tools/play.cjs 1 chrome   |   node tools/play.cjs 2 msedge
   A --preview run stops at the last cooperative prompt of chapter two. */
'use strict'
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const {chromium}=require('playwright-core'),{pathToFileURL}=require('node:url')
process.chdir(path.join(__dirname,'..'))
const branch=Number(process.argv[2]||1),head=process.argv[3]||'chrome',preview=process.argv.includes('--preview')
assert([1,2].includes(branch)&&['chrome','msedge'].includes(head),'Expected route 1 or 2 and chrome or msedge')
const file='隔河有声_第二版_双击开始.html'
const extras=process.argv.includes('--extras')
assert(!extras||branch===1)
const prefix='checks/play-'+(extras?'extra-':'')+(preview?'preview-':'')+head+'-'+branch+'-'
const digest=()=>require('node:crypto').createHash('sha256').update(fs.readFileSync(file)).digest('hex')
const report={file,sha256:digest(),started:new Date().toISOString(),channel:head,branch,preview,offline:true,
  viewport:{width:1280,height:720},errors:[],remote:[],events:[],choices:[],actions:[],shots:[]}
const {errors,remote,events,choices,actions}=report
const log=(event)=>{events.push(event);if(!event.startsWith('talk:'))console.log(event)}
const failed=()=>{if(errors.length)throw Error(errors[0]);assert.deepEqual(remote,[])}
function screen(){
 // No read or write of game state, storage, hidden probes, RAF, audio or WebGL.
 const g=id=>document.getElementById(id),v=id=>!!g(id)?.getClientRects().length,t=id=>v(id)?g(id).innerText.trim():''
 if(v('panel'))return ['panel',g('card').querySelector('h2').innerText]
 if(v('curtain'))return ['menu',t('nav')]
 if(v('slate'))return ['draw',t('slatehint')]
 if(v('cinema'))return ['film',t('shotDate').replaceAll('\n',' ')]
 if(v('care'))return ['care',t('cueTitle')]
 if(v('dialog'))return [t('choices')?'choice':'talk',t('who')+' · '+t('line')]
 if(v('combat'))return [/同行|带路/.test(t('ammo'))||/满福|接应处/.test(t('goal'))?'escort':'fight',t('goal')]
 return [t('interact')?'use':'walk',t('goal'),t('place'),t('interact'),t('point')]
}
async function run(){
 const browser=await chromium.launch({channel:head,headless:true,args:['--enable-unsafe-swiftshader','--disable-background-timer-throttling']})
 report.browser=browser.version()
 const page=await browser.newPage({viewport:report.viewport,offline:true})
 page.setDefaultTimeout(18000)
 page.on('pageerror',e=>{if(errors.length<10)errors.push(e.stack||e.message)})
 page.on('console',m=>{if(m.type()==='error'&&errors.length<10)errors.push(m.text())})
 const track=url=>{if(/^(?:https?|wss?):/i.test(url))remote.push(url)}
 page.on('request',r=>track(r.url()));page.on('websocket',s=>track(s.url()))
 const shot=async(name,delay=540)=>{
  let f=prefix+name+'.jpg';if(report.shots.includes(f))return
  await page.waitForTimeout(delay)
  await page.screenshot({path:f,quality:90});report.shots.push(f)
 }
 const key=k=>page.keyboard.press(k),get=()=>page.evaluate(screen),btn=s=>page.getByRole('button',{name:s,exact:true})
 const holding=async(keys,fn)=>{
  for(let k of keys)await page.keyboard.down(k)
  try{await fn()}finally{for(let k of [...keys].reverse())await page.keyboard.up(k)}
 }
 async function move(goal){
  await key('q')
  await page.waitForTimeout(100)
  if((await get())[0]==='use')return
  // The desk behind the stove-side seat is solid. Sidestep into the central aisle.
  if(goal.includes('识字班试写')){
   await holding(['d'],()=>page.waitForTimeout(430));await key('q')
  }
  for(let trial=1;trial<=3;trial++){
   await key('q')
   try{
    await holding(['w'],()=>page.waitForFunction(()=>document.getElementById('interact').innerText.trim()!=='',null,{timeout:8500}))
    return
   }catch(e){
    failed();if(e.name!=='TimeoutError'||trial===3)throw e
    log('turn:'+goal+' '+trial)
    await holding([trial===1?'d':'a'],()=>page.waitForTimeout(trial===1?418:822))
   }
  }
 }
 const visited=new Set()
 async function explore(goal){
  const stops=['识字班试写','借望远镜','靠近南窗','跟参观队伍去见']
  const location=stops.findIndex(k=>goal.includes(k))
  if(location<0||visited.has(location))return false
  let want=['缺口的搪瓷杯','光饼和水','药箱边的杯子','一双棉袜'][location]
  const until=async(keys)=>holding(keys,()=>page.waitForFunction(t=>document.getElementById('interact').innerText.includes(t),want,{timeout:4900}))
  await key('q');await page.waitForTimeout(100)
  if(location===0){
   await move(goal)
   await until(['a'])
  }else if(location===2){
   await until(['a','w'])
  }else{
   await holding([location===1?'ArrowRight':'ArrowLeft'],()=>page.waitForTimeout(location===1?1165:763))
   // Center on a visible optional label before walking.
   for(let tries=0;tries<6;tries++){
    const dx=await page.locator('#sidepoint').evaluate(e=>e.getClientRects().length?parseFloat(e.style.left)-50:null)
    if(dx===null||Math.abs(dx)<4)break
    await holding([dx>0?'ArrowRight':'ArrowLeft'],()=>page.waitForTimeout(Math.min(295,Math.abs(dx)*9)))
    await page.waitForTimeout(50)
   }
   await until(['w'])
  }
  assert((await get())[3]?.includes(want));visited.add(location)
  log('extra:'+want);await shot('extra-'+location,80);await key('e');return true
 }
 async function draw(){
  if(branch===1){
   const b=await page.locator('#pad').boundingBox()
   let p=(x,y)=>page.mouse.move(b.x+x*b.width,b.y+y*b.height,{steps:10})
   await p(.16,.76);await page.mouse.down();await p(.53,.19);await p(.84,.72);await p(.15,.76);await page.mouse.up()
   log('mark:手绘三角形')
  }else{
   await page.locator('#moon').click();log('mark:一弯月')
  }
  await page.locator('#keep').click()
 }
 let paused=false,reloaded=false,combat=0,escort=0,done=false,steps=0,again=false
 try{
  await page.goto(pathToFileURL(path.resolve(file)).href)
  await btn('开始故事').click()
  while(++steps<460){
   const [mode,t,place,prompt]=await get()
   failed()
   if(mode==='walk'&&!t){await page.waitForTimeout(96);continue}
   const event=mode+':'+(place?place+' · ':'')+t
   if(event!==events.at(-1))log(event)
   if(mode==='talk'&&t.includes('那天要是没有它'))await shot('recognition')
   if(mode==='talk'&&t.includes('中国，我爱你。'))await shot('china')
   if(mode==='film'){
    await key('Space')
   }else if(mode==='talk'){
    if(!again&&t.includes('迟半堂')&&await page.locator('#again').isVisible()){
     await key('v');assert.equal((await get())[1],t)
     log('input:重听本句后仍停在同一句');again=true
    }
    await key('Space')
   }else if(mode==='choice'){
    let opts=await page.locator('#choices button').allInnerTexts()
    let pick=extras?[2,1,2,1,2,1][choices.length]:branch
    assert(opts.length>=pick,'missing choice')
    choices.push({prompt:t,selected:opts[pick-1]})
    await key('Digit'+pick)
   }else if(mode==='care'){
    if(preview&&t.includes('黑板举起来')){
     await shot('lift')
     assert.equal(choices.length,2);assert(actions.length>=2)
     assert(paused&&reloaded)
     done=true;break
    }
    actions.push(t)
    if(branch===1){
     await holding(['e'],()=>page.waitForFunction(prev=>!document.getElementById('care').getClientRects().length||document.getElementById('cueTitle').innerText.trim()!==prev,t,{timeout:22000}))
    }else{
     await page.locator('#assist').click()
     await page.waitForFunction(prev=>!document.getElementById('care').getClientRects().length||document.getElementById('cueTitle').innerText.trim()!==prev,t,{timeout:22000})
    }
   }else if(mode==='draw'){
    await draw()
   }else if(mode==='walk'||mode==='use'){
    if(!paused){
     await key('p');await btn('对白回顾').click()
     await page.locator('.backlog p').first().waitFor()
     await btn('返回').click();await btn('继续游戏').click()
     assert.equal((await get())[1],t);paused=true;log('input:暂停、对白回顾、继续')
    }
    if(!reloaded&&t.includes('望远镜')){
     await page.reload();await btn('继续故事').click()
     reloaded=true;log('input:刷新离线文件并继续故事');continue
    }
    if(extras&&await explore(t))continue
    if(mode==='walk')await move(t)
    else {assert(prompt);await key('e')}
   }else if(mode==='fight'){
    if(!combat)await shot('combat',1200)
    combat++
    if(combat>100)throw Error('combat did not end')
    await key('q');await page.waitForTimeout(96)
    if((await get())[0]==='fight')await key('Space')
    if(combat%7===0)await key('r')
    await page.waitForTimeout(455)
   }else if(mode==='escort'){
    ++escort
    await key('q')
    await holding(['Shift','w'],()=>page.locator('#combat').waitFor({state:'hidden',timeout:26000}))
   }else if(mode==='panel'&&['听见了','再写一遍'].includes(t)){
    await shot('ending')
    assert.equal(t,branch===1?'听见了':'再写一遍')
    assert(paused&&reloaded&&combat>0&&escort>=2)
    assert.equal(choices.length,6)
    // Verify that the angle chosen on the bank, the hometown signal and the
    // words used in the evacuation each survive into the other viewpoint.
    if(extras)assert.equal(visited.size,4)
    const expected=extras?['欠了我好些时候','红墙交给我','红墙底下我守着','那顶帽子，一直在那里','让陆师傅到前排来','在马路上拿脚写的','我认得砖缝','后来还有顶钢盔。举了好久','你欠的那一课','喝水前还是要转一下','洗的时候别拧','这次一人一个','把杯底那两道杠磨掉了']:branch===1?
      ['我听她念过','红墙交给我','红墙底下我守着','左右晃了两下！','让陆师傅到前排来','替他听一半','我认得砖缝','后来还有顶钢盔。左右晃了两下','说好明晚的']:
      ['欠了我好些时候','灰顶交给我','我盯住灰顶','那顶帽子，一直在那里','扶稳陆师傅','在马路上拿脚写的','我认得那条屋脊','后来还有顶钢盔。举了好久','你欠的那一课']
    for(let text of [...expected,'接稳他手上的弹药盒','给她扶住黑板','抓住满福伸来的手','中国，我爱你','抽出手巾'])assert(events.some(e=>e.includes(text)),text)
    report.confirmedEchoes=expected
    await btn('回到标题').click();await page.reload();await btn('章节回看').click()
    const chapters=await page.locator('#card button').allInnerTexts()
    assert.deepEqual(chapters,['夜学散场','借一块黑板','隔河有声','弹孔里的天','让一让','熄灯以后','最后一排','返回'])
    log('input:刷新后七章均可回看')
    await btn('最后一排').click()
    await page.locator('#panel').waitFor({state:'hidden'})
    await page.waitForFunction(()=>['cinema','dialog','hud'].some(id=>document.getElementById(id).getClientRects().length))
    await page.waitForTimeout(350)
    log('input:从回看菜单重入末章 '+(await get()).slice(0,2).join(' '))
    done=true;break
   }else throw Error('unexpected '+event)
  }
  assert(done,'step limit')
  failed()
  Object.assign(report,{steps,paused,reloaded,combat,escort,again})
  report.result=preview?'preview-only':'pass'
  console.log(report.result,head,branch,steps,report.sha256)
 }catch(e){
  report.result='failed';report.failure=e.stack||e.message
  console.error('last',events.slice(-5),errors)
  await shot('failure',80).catch(()=>{})
  throw e
 }finally{
  report.end=new Date().toISOString()
  report.fileChangedDuringRun=report.sha256!==digest()
  fs.writeFileSync(prefix+'result.json',JSON.stringify(report,null,2))
  await browser.close()
 }
}
run().catch(e=>{console.error(e);process.exitCode=1})
