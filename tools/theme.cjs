/* 复核正式文件、各条游玩记录、因果与声音清单。同一句出现不能代表玩家受到触动。 */
const fs=require('node:fs'),crypto=require('node:crypto'),assert=require('node:assert/strict')
const build=require('./build.cjs')
const sha=x=>crypto.createHash('sha256').update(x).digest('hex')
const read=name=>JSON.parse(fs.readFileSync(name,'utf8'))
const title='隔河有声_第二版_双击开始.html',html=fs.readFileSync(title,'utf8')
const sha256=sha(html)
assert.equal(sha(build()),sha256,'源码和离线游戏不一致')
assert(!/window\.probe|shotRecorder|tapeQA|transfer\.private|voice_id|sediment:|<script\s+[^>]*src\s*=|<link\s+[^>]*href\s*=/i.test(html))
const evidence={sha256,bytes:Buffer.byteLength(html),routes:[],note:'成品中的次序和分支可见性。未测量玩家的情感。'}
const check=(file)=>{
 const obj=read('checks/'+file+'.json')
 assert.equal(obj.sha256,sha256,'重新测量后再复查 '+file)
 return obj
}
const main=[
 '迟半堂，还收不收我','care:把书往里挪','早来占过座了','我小妹学会了写信','右肩一抬高','中间那个字，我也不认得',
 '我家里没人在那幢楼里','脑袋摁下去了','借望远镜','他们也不认字','低头！','care:跟阿珍一起把黑板举起来',
 '这我认得。是张图。','care:接稳他手上的弹药盒','晓得。你就是后头那一个','在木箱上敲两下',
 'fight:掩护担架转移　第一副','fight:掩护担架转移　第二副','笃，笃','耳朵里怎么有只知了','梳个头都得歇两回','钢盔','care:松开手，和阿珍把黑板放下',
 '木刺','我还生他的气','热着饭','上海两个字','哪儿呀。我来了，她才学的',
 '咱们的国旗','门牌号。头一行不改','中国。上海。','care:给她扶住黑板',
 '鞋带好好的','我一闭眼','care:扶他站起来','escort:陪满福','care:抓住满福伸来的手','escort:跟上满福','手被你攥住',
 '你不是去买烟了吗','你倒让我送送你呀','把饭吃了','他娘为了他认的两个字','迟了半堂，收不收我','末一排还空着呢','care:给她腾出末一排的座位',
 '那天要是没有它','那个人的娘','歇歇胳膊','信封上头两个字没换','care:把写着「中國」的窄板','阿珍 · 中国，我爱你','末一排 · 中国，我爱你',
 '我想跟你多待一会儿','末一排。看得清吗','care:抽出手巾，向他挥一挥','这一回，看清了','panel:'
]
function chain(events,words){
 let i=-1
 return words.map(w=>{const next=events.findIndex((e,j)=>j>i&&e.includes(w));assert(next>i,'缺少有序事件 '+w+'，前一项位于 '+i+' '+events[i]);i=next;return [i,w]})
}
for(const [id,path,end] of [['chrome-1','111111','听见了'],['msedge-2','222222','再写一遍'],['extra-chrome-1','212121','听见了']]){
 const j=check('play-'+id+'-result')
 assert(j.result==='pass'&&!j.fileChangedDuringRun&&j.offline&&!j.remote.length&&!j.errors.length&&j.again&&j.reloaded&&j.paused)
 assert(j.combat>0&&j.escort>=2)
 assert.equal(j.choices.map(o=>o.selected[0]).join(''),path)
 assert(j.events.includes('panel:'+end))
 for(let shot of j.shots)assert(fs.statSync(shot).size>5000)
 let ordered=chain(j.events,main)
 let optional=id.includes('extra')
 for(let w of ['喝水前还是要转一下','洗的时候别拧','这次一人一个','把杯底那两道杠磨掉了'])assert.equal(j.events.some(e=>e.includes(w)),optional,w)
 if(optional){
  chain(j.events,['extra:缺口的搪瓷杯','extra:光饼和水','care:掰开一只饼','extra:药箱边的杯子','extra:一双棉袜'])
 }
 if(path[3]==='1')chain(j.events,['让陆师傅到前排来','我瞧够了','给陆师傅让了个位置'])
 else chain(j.events,['把木凳搬到栏杆边','扶稳陆师傅','后头的，凳子在这儿','好些人轮流站过'])
 if(path[1]==='1')chain(j.events,['标出敌人的来向','红墙交给我','红墙底下我守着','我认得砖缝'])
 else chain(j.events,['画出枪口的位置','灰顶交给我','我盯住灰顶','我认得那条屋脊'])
 for(let w of j.confirmedEchoes)assert(j.events.some(e=>e.includes(w)),w)
 const restart=j.events.findIndex(e=>e.startsWith('input:刷新离线'))
 const start=j.events.slice(0,restart).findLastIndex(e=>e.startsWith('film:'))
 const original=j.events.filter((e,i)=>(i<start||i>restart)&&e.startsWith('talk:'))
 evidence.routes.push({id,path,end,ordered,dialogueEvents:original.length,actions:j.actions.length,confirmed:j.confirmedEchoes.length})
}
const tests=check('cases'),sound=check('mix-check'),files=read('src/lines.json')
assert(tests.complete&&tests.passed.length>=10&&!tests.err.length&&!tests.remote.length)
assert(sound.summary.done==='credits'&&!sound.fast&&!sound.err.length&&Object.values(sound.extra).every(Boolean))
assert(sound.summary.peak<1&&sound.summary.peak>.1)
assert.equal(sound.report.length,26)
assert.deepEqual(sound.report.map(x=>x.id).sort(),Object.keys(files).filter(k=>k!=='quay').sort())
let prev=0
for(const x of sound.report){
 assert.equal(x.line,files[x.id].line);assert(x.from>=prev&&x.to>x.from);prev=x.to
}
for(const key of Object.keys(files))assert(fs.statSync('src/audio/'+key+'.mp3').size>5000)
assert(!/[爱愛]/.test(fs.readFileSync('checks/遮词审读.md','utf8')))
Object.assign(evidence,{extraTests:tests.passed.length,voice:sound.report.length,screenings:'unmeasured'})
fs.writeFileSync('checks/theme.json',JSON.stringify(evidence,null,1)+'\n')
console.log(sha256,evidence.routes.map(({id,path,end,ordered,dialogueEvents,actions,confirmed})=>[id,path,end,ordered.length,dialogueEvents,actions,confirmed]))
