// Entry point inside menu(). Use chapter checkpoints, never the temporary preview state.
button(m,'故事书签',()=>showBookmarks())

function validPoint(point){
 return point && Number.isInteger(point.cp) && point.cp>=0 && point.cp<info.length &&
        point.d && typeof point.d==='object' && !Array.isArray(point.d) &&
        (!Object.hasOwn(point.d,'mark') || (Array.isArray(point.d.mark) &&
         point.d.mark.every(stroke=>Array.isArray(stroke) && stroke.every(pair=>
          Array.isArray(pair) && pair.length===2 && pair.every(Number.isFinite)))))
}
function describe(point){
 return validPoint(point)?'第 '+(point.cp+1)+' 章 · '+info[point.cp][1]:'暂无进度'
}
function showBookmarks(message=''){
 const options=[]
 for(let i=1;i<=3;i++){
  const name=key+'.bookmark.'+i
  const entry=read(name)
  const label='书签 '+i+'　'+(entry?validPoint(entry.point)?describe(entry.point):'无法读取':'空')
  options.push([label,()=>editBookmark(i,name,entry)])
 }
 options.push(['返回标题',hidePanel])
 panel('bookmarks','故事书签　/　保存在当前浏览器','留在这一页',
  '<p>当前章首　'+describe(save)+'</p><p>'+(message||'保留三条故事路线，包括章首时的选择和黑板笔迹。选章试玩不影响书签。')+'</p>',options)
}
function editBookmark(i,name,entry){
 const options=[]
 const valid=validPoint(entry?.point)
 if(valid)options.push(['恢复这条路线',()=>{
  panel('bookmarks','书签 '+i,'替换当前章首？','<p>恢复到 '+describe(entry.point)+'。当前进度会被替换，三个书签都保留。</p>',[
   ['返回',()=>editBookmark(i,name,entry)],['确认恢复',()=>{
    if(!write(key,entry.point))return showBookmarks('浏览器未允许写入，当前章首未更改。')
    save=structuredClone(entry.point)
    menu()
    showBookmarks('已恢复。返回标题，选择「继续故事」即可接着玩。')
   }]
  ])
 }])
 if(validPoint(save))options.push([entry?'替换书签':'保存当前章首',()=>{
  const storePoint=()=>{
   const ok=write(name,{point:save,at:Date.now()})
   showBookmarks(ok?'已保存到书签 '+i+'。':'保存失败，请检查浏览器存储权限和剩余空间。')
  }
  if(!entry)return storePoint()
  panel('bookmarks','书签 '+i,'确认替换书签？','<p>将以 '+describe(save)+' 替换这枚书签。其他书签不变。</p>',[
   ['取消',()=>editBookmark(i,name,entry)],['确认替换',storePoint]
  ])
 }])
 options.push(['返回',()=>showBookmarks()])
 const when=valid && Number.isFinite(entry.at)?new Date(entry.at).toLocaleString():''
 panel('bookmarks','书签 '+i,valid?describe(entry.point):entry?'书签无法读取':'空书签',
  '<p>'+(when||'进入故事后，可以把当前章首留在这里。')+'</p><p>当前章首　'+describe(save)+'</p>',options)
}
