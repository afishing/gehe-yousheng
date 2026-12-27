/* 只把已经确实出现在成品里的动作与话语取出，去掉直接点题、菜单标签、重复刷新与片尾。
   这是供编辑自查的文本，不把已知剧情的编辑冒充首次玩家。 */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
process.chdir(path.join(__dirname,'..'))
const read=n=>JSON.parse(fs.readFileSync(n,'utf8'))
const text=['# 把点题的话遮住以后\n','只读两条已实跑路线中的对白和动作。隐藏直接点题的句子与片尾标题，剔除刷新重播段。逐场记下谁因为谁改变过行动，哪些回应看起来突然。这里没有影像、口气与操作感受，也没有首次试玩反馈。\n']
for(const [id,title] of [['chrome-1','甲'],['msedge-2','乙'],['extra-chrome-1','丙']]){
 let file='checks/play-'+id+'-result.json'
 if(id.startsWith('extra')&&!fs.existsSync(file))continue
 const src=read(file)
 assert.equal(src.result,'pass')
 let events=[...src.events], b=events.findIndex(s=>s.includes('刷新离线文件并继续故事'))
 if(b!==-1){
   let a=events.slice(0,b).findLastIndex(s=>s.startsWith('film:'))
   assert(events[b+1]===events[a]);events.splice(a,b-a+1)
 }
 text.push('## 路线'+title+'\n')
 let chosen=0
 const skip=st=>/[爱愛]/.test(st)
 for(const line of events){
   const i=line.indexOf(':'),k=line.slice(0,i),s=line.slice(i+1)
   if(k==='panel')break
   if(k==='film'&&s)text.push('### '+s+'\n')
   else if(k==='talk'&&!skip(s)){
    if(s.startsWith('一九三九年秋'))text.push('### 最后一排\n')
    text.push(s+'\n')
   }else if(['care','fight','escort','mark','extra'].includes(k))text.push('**〔'+s+'〕**\n')
   else if(k==='choice'){
    const selected=src.choices[chosen++].selected.slice(2)
    if(!skip(s))text.push(s+'\n')
    if(!skip(selected))text.push('〔选择〕'+selected+'\n')
   }
 }
 assert.equal(chosen,6)
}
assert(!/[爱愛]/.test(text.join('')))
fs.writeFileSync('checks/遮词审读.md',text.join('\n'))
console.log('已生成遮词审读稿。仅供作者查漏。')
