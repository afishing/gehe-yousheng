/* 隔河有声 · 第二版。手写板、动态道具、街巷与担架走位。 */
const RiverStage=(()=>{
 'use strict'
 const T=THREE,P=Math.PI,sat=(u)=>Math.max(0,Math.min(1,u)),mix=(a,b,t)=>a+(b-a)*t,ease=u=>u*u*(3-2*u)
 // 示警板不依赖文字。粉笔先勾地物，后画来向。两岸读取同一份笔画。
 const roof=[[[440,236],[612,112],[856,112],[965,236],[440,236]],[[515,236],[515,327],[903,327],[903,236]],[[600,236],[657,112]],[[695,236],[724,112]],[[794,236],[790,112]],[[538,38],[725,38],[825,87]],[[769,94],[825,87],[799,39]]]
 const brick=[[[442,166],[926,166],[926,328],[442,328],[442,166]],[[442,220],[926,220]],[[442,275],[926,275]],...Array.from({length:3},(_,j)=>Array.from({length:j===1?4:3},(_,i)=>[[442+(i+(j===1?.5:1))*121,166+j*54],[442+(i+(j===1?.5:1))*121,220+j*54]])).flat(),[[942,78],[732,78],[508,132]],[[542,84],[508,132],[569,154]]]
 function letter(c,txt,x,y,size,color='#ffeed1'){
  c.textAlign='center';c.textBaseline='middle';c.font='bold '+size+'px KaiTi,STKaiti,"Noto Serif CJK SC",serif'
  c.fillStyle=color;c.fillText(txt,x,y);c.save();c.globalAlpha=.22;c.fillText(txt,x+2,y+2);c.restore()
 }
 function marks(c,d,x=837,y=278,scale=.75){
  c.strokeStyle='#ffdc99';c.lineWidth=7;c.lineJoin=c.lineCap='round'
  for(const line of d.mark||[]){c.beginPath();for(let [a,b] of line)c.lineTo(x+a*scale,y+b*scale);c.stroke()}
 }
 function shade(c,w,h){
  c.fillStyle='#153a33';c.fillRect(0,0,w,h)
  for(let i=0;i<550;i++){
   c.fillStyle=i%2?'#ffffff06':'#080a0c0b';c.fillRect(((i*79)%1091)-24,(i*101.347)%h,5+(i*137)%223,1+(i*5.7)%9)
  }
  let g=c.createRadialGradient(w/2,h/2,80,w/2,h/2,w*.68);g.addColorStop(0,'#fffac20c');g.addColorStop(1,'#0b171977');c.fillStyle=g;c.fillRect(0,0,w,h)
 }
 function diagram(paint,word,d){
  return paint(1024,402,(c,w,h)=>{
   shade(c,w,h);letter(c,word.replace(/\s/g,''),214,199,192)
   c.strokeStyle='#ebe3c773';c.lineWidth=3;c.beginPath();c.moveTo(412,36);c.lineTo(411,366);c.stroke()
   const lines=d.intel?roof:brick;c.lineJoin=c.lineCap='round'
   let progress=(d.trace??1)*lines.length
   for(let j=0;j<lines.length&&j<progress;j++){
    c.strokeStyle=j>=lines.length-2?'#ffc478':'#fff5d8';c.lineWidth=j>=lines.length-2?14:7
    let l=lines[j],upto=(l.length-1)*sat(progress-j)
    c.beginPath();c.moveTo(...l[0])
    for(let i=0;i<upto;i++){let p=l[i],q=l[i+1],u=sat(upto-i);c.lineTo(mix(p[0],q[0],u),mix(p[1],q[1],u))}
    c.stroke()
   }
   marks(c,d,907,326,.49)
  })
 }
 function mount(env){
  let {id,scene,dawn,returning,named,things,aid,board,raised,actor,mat,geo,quad,face,owned,paint,sign,box,rod,light,post,shadow,ticks,solid,sun,hankie,changeBoard,data}=env
  const out={}
  function group(x,y,z,parent=scene){let g=new T.Group();g.position.set(x,y,z);parent.add(g);return g}
  function part(m,x,y,z,w,h,b,col,k='',geometry=geo){
   let a=new T.Mesh(geometry,typeof col==='object'?col:mat(col,k));a.scale.set(w,h,b);a.position.set(x,y,z);a.castShadow=a.receiveShadow=true;m.add(a);return a
  }
  const ell=new T.SphereGeometry(1,14,9),round=new T.CylinderGeometry(1,1,1,12);owned.push(ell,round)
  // 主观镜头里，袖管从画外延至腕部，掌心依动作碰到的物件定位。
  function hands(){
   let a=RiverPeople.make(id==='fort'||id==='escape'?'camp':'woman',0)
   let base=group(0,0,0),hand=RiverPeople.hand(a,-1).clone()
   RiverPeople.release(a);hand.rotation.set(0,0,0);hand.position.set(0,0,0);hand.scale.setScalar(1.05);base.add(hand)
   const military=id==='fort'||id==='escape'
   let sleeve=part(base,0,.224,0,.067,.335,.063,military?0x4c6069:0x28555a,'',round)
   let cuff=part(base,0,.084,0,.059,.067,.054,military?0x48585c:0xeddbb8,'',round)
   part(base,0,.116,0,.062,.007,.057,military?0x343a34:0x255053,'',round)
   part(base,0,.057,0,.036,.034,.033,military?0xc38d67:0xe7b393,'',round)
   base.visible=false
   const vector=new T.Vector3(),wrist=new T.Vector3(),side=new T.Vector3(),front=new T.Vector3(),basis=new T.Matrix4()
   out.arm=base;out.reach=(at,wristAt,normal=[0,-1,0])=>{
    base.visible=true;base.position.set(...at)
    vector.set(...wristAt).sub(base.position);wrist.copy(vector).normalize()
    side.crossVectors(wrist,front.set(...normal)).normalize()
    front.crossVectors(side,wrist).normalize()
    basis.makeBasis(side,wrist,front);base.quaternion.setFromRotationMatrix(basis)
    sleeve.scale.y=Math.max(.31,vector.length()-.08);sleeve.position.y=.08+sleeve.scale.y*.5
   }
   out.withdraw=()=>{base.visible=false}
  }
  hands()
  function book(parent,x,y,z,angle,col,title=''){
   let b=group(x,y,z,parent);b.rotation.y=angle
   part(b,0,0,0,.24,.048,.31,col);part(b,.01,0,0,.228,.038,.303,0xd1bb93)
   for(let i=0;i<4;i++)part(b,-.098,.0236,i*.07-.105,.041,.002,.006,0xe5d1a2)
   if(title){let label=face(0,.026,-.074,.146,.053,sign(title,'#d7c299','#3c2616',2.75));label.rotation.x=-P/2;b.add(label)}
   return b
  }
  function bench(x,z,w=1.28){
   let g=group(x,0,z)
   part(g,0,.434,0,w,.079,.32,0xad6e3f,'wood');part(g,0,.356,0,w-.1,.108,.13,0x684121,'wood')
   for(let a of [-1,1])for(let f of [-1,1])part(g,a*(w*.5-.13),.197,f*.09,.067,.417,.081,0x875531,'wood').rotation.z=a*.12
   return g
  }
  function handProp(a,side=-1){
   let g=group(0,0,.03,RiverPeople.hand(a,side));g.visible=false
   part(g,0,0,.009,.014,.134,.014,0xffeed1,'',round).rotation.z=.34;return g
  }
  // 通过改变纹理内容逐笔显影，不在每帧分配纹理。
  function reveal(panel,draw){
   let tex=paint(1024,402,()=>{});owned.push(tex);panel.material.map=tex;panel.material.needsUpdate=true
   let c=tex.image.getContext('2d'),n=-1
   let fn=u=>{let k=Math.round(sat(u)*74);if(k!==n){n=k;draw(c,k/74);tex.needsUpdate=true}};fn(0);return fn
  }
  function showWords(s,d={},subtitle=''){
   return reveal(board,(c,u)=>{
    shade(c,1024,402);c.save();c.beginPath();c.rect(0,0,Math.ceil(u*1024),402);c.clip()
    letter(c,s,510,subtitle?165:201,Math.min(247,905/(s.length+.1)))
    if(subtitle)letter(c,subtitle,512,328,58,'#fac786')
    marks(c,d);c.restore()
   })
  }
  out.showWords=showWords
  if(id==='home'){
   let z=named.zhen=actor('civilian',-3.1,4.27,1.98,1)
   let paper=group(0,-.077,.014,RiverPeople.hand(z,-1));part(paper,0,.036,.01,.147,.102,.008,0xe6d6ad)
   for(let j=0;j<5;j++)part(paper,-.045+.023*j,.036,.015,.006,.051,.003,0xb8a282)
   paper.rotation.set(-.04,.02,-.04)
   things.row=[-1.68,.67,3.14];let pile=group(-1.78,.5,3.12)
   book(pile,0,0,0,.13,0x644633);book(pile,0,.049,0,-.045,0x475243);book(pile,.01,.098,.03,.19,0x24414b,'識字課')
   let pencil=part(pile,-.042,.131,.073,.008,.199,.008,0x923934,'',round);pencil.rotation.z=1.3
   out.clearSeat=u=>{pile.position.x=-1.78-.93*ease(u);pile.position.y=.5+.103*Math.sin(P*u);pile.rotation.y=.17*u
    let x=pile.position.x+.15+.116*(1-sat(u*5)),y=pile.position.y+.071
    out.reach([x,y,pile.position.z+.034],[-.25,.283,3.911],[-1,-.28,0])
   }
   out.letter=paper;light(-2.51,1.88,3.27,2.4,3.3,0xffc580);light(1,1.98,3.15,2.1,3.4,0xffcc99)
   out.pencil=part(scene,-1.69,.494,3.12,.01,.185,.01,0xb43423,'',round);out.pencil.rotation.z=1.28;out.pencil.visible=false
  }
  if(id==='bank'){
   let z=named.zhen,food=group(6.6,1.23,3.84)
   const loaf=new T.TorusGeometry(.093,.066,10,26,P);owned.push(loaf)
   let half=part(food,0,0,0,1,1,.39,0xd08b47,'stone',loaf);half.rotation.x=P/2
   let another=part(food,0,0,-.019,1,1,.39,0xe3aa64,'stone',loaf);another.rotation.set(P/2,0,P)
   out.share=u=>{half.position.y=.137*Math.sin(P*u);half.position.x=-.26*u;half.position.z=.06*u;another.position.x=.13*u;out.reach([6.665+.119*u,1.27,3.875],[6.68,1.146,4.66],[0,-1,0])}
   if(raised){
    // 脚架只承托靠岸的一面。图字与背后的两条木衬随黑板一起抬起。
    for(const k of [-1,1]){
     part(raised,k*1.35,0,-.074,.072,1.55,.064,0x603e21,'wood')
     part(raised,k*1.43,-.412,-.099,.175,.064,.015,0x54382a,'wood')
     part(raised,k*1.83,.719,.067,.082,.038,.018,0xad956b)
    }
    let h=out.hankie=hankie(-1.784,.679,0,.83);raised.add(h);h.visible=returning
    out.diagram=()=>{
     const word=data.intel?'灰 頂':'紅 牆'
     return reveal(board,(c,u)=>{diagram((w,h,draw)=>draw(c,w,h),word,{...data,trace:u,mark:u>=1?data.mark:null})})
    }
    out.raise=u=>{raised.position.y=1.28+.5*ease(u);raised.rotation.z=.032*Math.sin(P*2*u);raised.position.z=-1.49-.74*u}
    z.position.set(.35,0,-1.25);z.rotation.y=.89;things.zhen=[.35,1.49,-1.25]
    out.chalk=handProp(z)
    // 书写时靠两只矮木凳承重，起板后两人从南向北把字转给对岸。
    for(const x of [1.32,3.74]){
     let feet=bench(x,-1.49,.72);feet.position.y=.014;feet.rotation.y=P/2
    }
    const tang=named.tang=actor('woman',4.735,-1.21,-.981,1)
    tang.visible=false
    const V=T.Vector3
    out.partners=(angle,reachY,walking=false)=>{
     raised.rotation.y=angle;raised.updateMatrixWorld(true)
     for(const [a,sign] of [[z,-1],[tang,1]]){
      const p=raised.localToWorld(new V(sign*2.186,0,.133))
      a.position.set(p.x,0,p.z);a.rotation.y=angle-sign*P*.535
      a.visible=true;a.userData.motion=walking?'walk':'idle'
     }
     return [raised.localToWorld(new V(-1.844,reachY,.033)).toArray(),raised.localToWorld(new V(1.844,reachY,.033)).toArray()]
    }
    if(returning){
     raised.position.set(2.55,1.684,-2.16);out.partners(P,-.302)
    }
   }
   if(dawn){
    sun.position.set(13,9,-11);sun.color.setHex(0xffdfae);sun.intensity=2.24
    z.position.set(-1.35,0,.6);z.rotation.y=2.3;things.zhen=[-1.35,1.49,.6]
    things.opening=[-.31,1.01,-2.62];things.board=[2.55,1.55,-.76]
    const b=out.stool=bench(-1.32,-1.6,.94)
    out.shareView=u=>{b.position.x=-1.32+1.01*ease(u);b.position.y=.04*Math.sin(P*u);b.position.z=-1.6-.895*ease(u);out.reach([b.position.x+.367,b.position.y+.458,b.position.z+.172],[1.2,.042,-.824],[0,-.8,-.52])}
    out.chalk=handProp(z)
    named.neighbour=actor('civilian',-.95,1.99,2.88,4)
    named.next=actor('civilian',.069,-.547,-2.98,3);named.next.visible=false
    out.address=reveal(board,(c,u)=>{
     shade(c,1024,402);letter(c,'上海',752,201,196);c.save();c.beginPath();c.rect(0,0,Math.ceil(u*516),402);c.clip();letter(c,'中國',251,201,196);c.restore()
    })
    for(let [x,z0,a] of [[-3.1,.12,3],[-3.72,-.92,2],[4.4,1.5,4],[5.22,.31,0],[6.58,-1.74,2],[.86,3.08,3]])actor('civilian',x,z0,P+.1,a,'idle')
    // 演的是早晨已经看得见的旗。不表演送旗、接旗、登楼或具体升旗过程。
    let poleX=-7.17,h=26.22,pz=-53.59
    post(poleX,23.5,pz,5.86,.049,0x69432b,'wood');post(poleX,h+.27,pz,.16,.084,0xd0ad73)
    rod([poleX-.09,21.2,pz],[poleX-.06,h,pz],.013,0xf5ebca)
    let tex=paint(1152,768,(c,w,height)=>{
     c.fillStyle='#d82325';c.fillRect(0,0,w,height);c.fillStyle='#142e7f';c.fillRect(0,0,w/2,height/2)
     c.translate(w*.25,height*.25);c.fillStyle='#fffbea'
     for(let j=0;j<12;j++){c.rotate(P/6);c.beginPath();c.moveTo(-26,-68);c.lineTo(0,-144);c.lineTo(26,-68);c.closePath();c.fill()}
     for(let [r,col] of [[81,'#142e7f'],[72,'#fffefa']]){c.beginPath();c.arc(0,0,r,0,P*2);c.fillStyle=col;c.fill()}
    })
    let cloth=new T.PlaneGeometry(1,1,30,18),m=new T.MeshLambertMaterial({map:tex,side:T.DoubleSide,emissive:0x240907,fog:true})
    let flag=out.flag=new T.Mesh(cloth,m);scene.add(flag);flag.frustumCulled=false;flag.position.set(poleX,h,pz)
    owned.push(tex,cloth,m);const pos=cloth.attributes.position,uv=cloth.attributes.uv
    ticks.push(t=>{
     const wind=.72+.23*Math.sin(t*1.8)
     for(let j=0;j<pos.count;j++){
      const u=uv.getX(j),v=1-uv.getY(j),a=u*11-t*5.1+v*.85,b=4.4*u-t*2+v*.65
      pos.setXYZ(j,u*(4.31-.13*Math.sin(b))+.036*u*Math.sin(2*a),-v*2.88-u*.42+u*wind*(.24*Math.sin(b)+.068*Math.sin(a)),u*wind*(.43*Math.sin(a)+.21*Math.sin(b)*v)+.18*Math.sin(a)*Math.min(u*4,1))
     }
     pos.needsUpdate=true;cloth.computeVertexNormals()
    })
    out.flagAt=[-5,24.66,pz]
   }
  }
  if(id==='fort'){
   named.manfu=aid
   const hurt=named.hurt=actor('ally',2.64,2.4,-1.92,3,'crouch')
   things.hurt=[2.52,.96,2.39]
   let wrap=part(scene,2.57,.302,2.29,.116,.127,.106,0xc3b89e,'',round)
   let pack=group(2.31,.84,2.215)
   part(pack,0,0,0,.235,.13,.159,0x684d34,'wood')
   part(pack,0,.073,0,.24,.028,.17,0x9c7752,'wood')
   for(let j of [-1,1])part(pack,.078*j,0,0,.024,.153,.177,0xbc9446)
   out.parcel=pack;out.injured=vis=>{wrap.visible=hurt.visible=pack.visible=vis}
   // 观察者能辨认的两副担架。两名抬担架的人在同一中心线上，手握两根木杆。
   const sling=group(-3.52,0,-5),blanket=group(0,.728,0,sling);sling.visible=false
   const bearers=[-1.24,1.24].map((z0,i)=>{
    const a=actor('worker',-3.52,z0-5,0,i===0?2:3,'walk')
    sling.add(a);a.position.set(0,0,z0);a.visible=false;return a
   })
   for(const k of [-1,1])part(blanket,k*.292,0,0,.028,2.98,.028,0x89542d,'wood',round).rotation.x=P/2
   part(blanket,0,-.055,0,.58,.063,1.924,0xb4a98b)
   part(blanket,0,.024,.74,.36,.069,.352,0xb4a392)
   part(blanket,0,.112,.72,.127,.137,.148,0xae7950,'',ell)
   part(blanket,0,.118,.794,.137,.144,.123,0x493423,'',ell)
   part(blanket,0,.225,.718,.126,.024,.085,0xd4cabc,'',ell)
   for(let k of [-1,1])part(blanket,k*.049,.245,.66,.024,.009,.006,0x472d22,'',ell)
   part(blanket,0,.084,.055,.266,.156,.677,0x746e52,'',ell)
   for(let k of [-1,1]){
    part(blanket,k*.097,.072,-.54,.122,.103,.371,0x696b50,'',ell)
    part(blanket,k*.094,.118,-.84,.077,.131,.091,0x423930,'',ell)
   }
   for(let j=0;j<7;j++)part(blanket,0,.085,.433-.123*j,.265,.155,.029,0x858064,'',ell).rotation.y=.035*j
   out.bearers=bearers
   out.stretcher=(progress,back=false)=>{
    let v=progress>=0&&progress<=1
    sling.visible=v;bearers.forEach(a=>a.visible=v)
    if(!v)return
    let u=sat(progress)
    sling.position.set(-3.53+.07*Math.sin(u*5),.016*Math.sin(u*P*17),mix(-5.29,4.52,back?1-u:u));sling.rotation.y=back?P:0
    blanket.rotation.z=.017*Math.sin(u*36);blanket.rotation.x=.021*Math.sin(u*32)
    sling.updateMatrixWorld(true)
   }
   out.wounds=wrap
  }
  if(id==='escape'){
   named.manfu=aid
   // 手臂由当前位置和救助者的掌心定位，参见 reach()。
   let rim=light(.22,1.34,.41,0,3.8,0xffdb9c);out.rescueLamp=rim
  }
  if(id==='visit'){
   named.shen=aid
   out.chalk=handProp(named.manfu);out.chalkS=handProp(aid)
   out.stool=bench(-1.08,4.59,1.83)
   solid(-1.08,4.59,1.83,.34)
   let pile=group(-1.45,.503,4.59)
   book(pile,0,0,0,.04,0x624333);book(pile,0,.049,0,-.148,0x304545,'國文')
   out.clearSeat=u=>{pile.position.x=-1.45+.98*ease(u);pile.position.y=.503+.142*Math.sin(P*u);pile.rotation.y=.17*u
    out.reach([pile.position.x-.166-.17*(1-sat(u*5)),pile.position.y+.063,4.569],[-2.462,.22,3.868],[1,-.31,0])
   }
   const pencil=part(scene,-1.485,.486,4.61,.011,.201,.011,0xa43628,'',round)
   pencil.rotation.z=-1.34;out.pencil=pencil;pencil.visible=false
   // 另一块窄板沿木槽推入，两个字与主板的句子能同时看清。
   let extra=out.left=group(-3.49,.55,-3.645)
   part(extra,0,0,0,1.79,1.48,.113,0x94613c,'wood')
   let panel=face(0,0,.063,1.655,1.341,paint(507,403,(c,w,h)=>{
    shade(c,w,h);letter(c,'中國',236,207,197);letter(c,'，',473,232,72)
   }))
   extra.add(panel);extra.visible=false;out.join=u=>{extra.visible=u>0;extra.position.set(-3.805+.354*u,.741+.789*ease(u),-3.18-.465*u);extra.rotation.z=(u-1)*.231}
   out.hankie=hankie(0,.03,.004,.43);RiverPeople.hand(aid,1).add(out.hankie);out.hankie.visible=false
   light(-2,2.33,-2.16,2.54,4.67,0xffdba9)
   things.gate=[2.96,1.5,5.28]
   // 留一道实际能走到的门。
   for(let x of [2.01,4.03]){
    post(x,1.4,5.87,2.81,.086,0x59402a,'wood')
    box(x,2.8,5.87,.252,.071,.252,0x67452e,'wood')
   }
   box(3.02,2.59,5.87,2.12,.14,.146,0x80552f,'wood')
   face(3.02,2.53,5.78,.93,.34,sign('出　口','#c1ab80','#4a241a',2.8),P)
   for(let d of [-1,1]){
    let x=3.02+d*.467
    box(x,1.237,5.99,.926,2.479,.076,0x53402e,'wood')
    for(let yp of [.31,1.254,2.176])box(x,yp,5.912,.921,.127,.072,0x765633,'wood')
    box(x,1.261,5.914,.097,1.865,.053,0x896a48,'wood',0,0,d*.427)
    box(3.02+.144*d,1.27,5.821,.059,.22,.111,0x443825)
   }
   light(3.21,2.58,4.72,2.92,4.34,0xffc073)
  }
  return out
 }
 return {mount,diagram}
})()
