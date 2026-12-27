/* 七章。每一个留给别人的动作，至少有一次由另一双眼睛看见的机会。 */
const A=aimView,L=line,C=choose
const th='唐慧',sy='沈印生',az='阿珍',mf='周满福'
function chapterLabel(){return '<small>'+info[cp][2]+'　·　'+info[cp][3]+'</small>'+info[cp][1]}
function from(x,y,z,at,f=36){return A([x,y,z],at,f,[x+.047,y-.018,z-.07],at,f-1.6,4.52)}
function home(){
 let z=cast.zhen,s=cast.shen
 const faceZ=A([-1.81,1.51,3.8],[-3.13,1.385,4.217],37,[-1.95,1.49,3.73],[-3.12,1.391,4.204],35)
 const rear=A([.24,1.51,4.24],[1.624,1.425,4.35],38,[.33,1.49,4.13],[1.62,1.433,4.345],35)
 const seat=from(-1.06,1.27,4.11,[-1.99,.64,3.118],48)
 const blackboard=A([0,1.63,-2.61],[0,1.91,-5.61],59,[0,1.67,-2.86],[0,1.91,-5.6],56)
 shootFilm([
  take(2.84,A([-3.52,.251,3.942],[-3.643,.159,4.774],42,[-3.585,.424,3.86],[-3.811,.351,4.658],46,2.64),null,null,[],chapterLabel()),
  take(1.84,A([-1.92,.93,3.72],[-3.1,.964,4.27],42,faceZ.p,faceZ.q,37,1.84),()=>direct('zhen','quiet','none',[-2.197,1.21,3.734]),null,[[1.3,()=>fx('page')]])
 ],()=>tell([
  L(th,'阿珍，鞋烘干了。你怎么又穿着湿的走了两条街？',faceZ,null,'none',()=>direct(az,'quiet','none',[-2.318,1.21,3.566])),
  L(az,'想起来还有件事。怕赶不上您锁门。',null,'soft','nod'),
  L(az,'z-wait',null,'sad'),
  L(th,'t-seat',null,null,'none',()=>direct(az,'smile','nod','lens')),
  L(az,'可每回一推门，里头的人都要回头看我。',faceZ,'quiet','none',()=>direct(az,'quiet','none',[-1.8,.51,3.1])),
  L(th,'那就坐门边。来看。',seat)
 ],()=>walk('row','给阿珍腾一个座位','走到炉子旁，挪开末排凳上的书。',saveSeat,null,2.32)))
 function saveSeat(){
  player.set(-1.46,1.56,4.14)
  together('把书往里挪，给迟到的人留个座','她悄悄进来，就不用叫人起身。',1.45,seat,stage.clearSeat,()=>{
   fx('wood');stage.pencil.visible=true
   tell([
    L(th,'铅笔也搁这儿。谁问起来，就说你早来占过座了。',seat),
    L(az,'您可别把笔削得太尖。我手上有茧，老把笔芯摁断。',faceZ,'smile','nod'),
    L(th,'那你手上攥的是什么？'),
    L(az,'我小妹学会了写信，头一封就寄给我。这个念「我」，末了是个「你」。',A([-2.35,1.31,3.417],[-2.86,1.105,4.144],39),null,'none',()=>direct(az,'soft','offer',[-2.54,1.1,4.04],[-2.648,1.18,4.04])),
    L(az,'z-word',faceZ,'quiet','none'),
    L(th,'愛。上头这些笔画底下，藏着一颗「心」。'),
    L(az,'我跟娘说，把她送进学堂，学会记账就行。谁教她写这个的呀。',null,'smile','nod'),
    L(th,'你怎么给她回？'),
    L(az,'等我写得好看点儿，再告诉您。',null,'smile','nod')
   ],()=>{
    z.visible=false;stage.letter.visible=false
    tell([L(sy,'唐先生，末一排又看不清。',rear,'smile','nod'),L(th,'沈印生，你是来接我下课，还是来挑我毛病？'),L(sy,'排了一天小铅字，想看几个大的。就刚才那一句。',rear,'soft','point',()=>direct(sy,'soft','point',[0,2,-5.6],[1.35,1.32,3.76]))],start)
   })
  },'page')
 }
 function start(){
  walk('board','替明晚的识字班试写三个字','沿中间的过道走。讲台左边，水还热着。',lesson,
   d.cups?null:['cups','缺口的搪瓷杯',()=>{
    player.set(-2.51,1.56,-3.3);d.cups=true
    tell([L(th,'我这只杯沿缺了一口。他给我倒水，总把缺口转到左边。',A([-2.42,1.43,-3.27],[-2.52,1,-4.04],34,[-2.48,1.39,-3.38],[-2.613,1.02,-4.057],31),null,'none',null,'cup'),L(th,'前天吵了架，谁也没理谁。他倒完水，还是伸手转了一下。')],start)
   }])
 }
 function lesson(){
  player.set(0,1.56,-2.46)
  world.changeBoard('我 愛 你');fx('chalk')
  tell([
   L(sy,'三个字，写这么大。',blackboard),
   L(th,'就这三个，得自己会认。托人念，一屋子的人都听见了。'),
   L(sy,'那你在底下做个记号吧。往后我瞧见，就知道这句是给我的。',rear,'soft','heart')
  ],draw)
 }
}
function inked(){
 const black=A([0,1.5,-2.79],[0,1.91,-5.64],52)
 const shen=A([.126,1.475,4.02],[1.64,1.384,4.365],39,[.32,1.525,4.184],[1.634,1.437,4.345],32,4.6)
 tell([
  L(sy,'看不清。',black),
  L(th,'我都把粉笔横过来写了！'),
  L(sy,'你先把胳膊放下。右肩一抬高，晚上又要疼。',shen,'soft','reach'),
  L(sy,'不信你到我这儿来看看。')
 ],()=>walk('shen','去末一排找沈印生','从他的位置看看，字到底有多大。',()=>{
  player.set(.09,1.56,4.38)
  tell([L(th,'瞧瞧，隔了三排桌子，哪笔不清楚？',A([.14,1.541,4.35],[0,1.75,-5.6],29)),
   C(sy,'s-close',[['把这句话念给他听',()=>answer(true)],['让他把耳朵凑过来',()=>answer(false)]],shen,'smile','nod')
  ],null)
 },null,2.29))
 function answer(spoke){
  d.spoke=spoke
  tell(spoke?[L(th,'t-read',shen,null,'none',()=>direct(sy,'soft','none','lens')),L(sy,'再念一遍。',null,'smile','heart'),L(th,'沈先生，明晚可要收学钱了。'),L(sy,'那就明晚。',null,'smile','nod')]:
  [L(th,'把耳朵凑过来。',shen),L(th,'……锁门去。',A([.705,1.563,4.439],[1.61,1.506,4.327],34)),L(sy,'好。欠我一课。',shen,'smile','nod')],()=>load(1))
 }
}

function bank(){
 const z=cast.zhen
 const city=A([-.43,1.8,-1.23],[-5,8,-52.7],41,[-2.8,1.69,-1.61],[-7,6,-51],32,6)
 const edge=A([3.78,1.084,-.39],[4.09,.812,-1.403],34,[3.831,1.027,-.473],[4.113,.792,-1.396],33,2.867)
 const zface=A([1.37,1.49,-.063],[.32,1.39,-1.203],33,[1.22,1.491,-.13],[.355,1.404,-1.243],32)
 const front=A([2.5,1.35,1.28],[2.5,1.175,-1.49],53)
 const pair=A([1.61,1.58,1.7],[1.98,1.18,-1.475],48,[1.77,1.44,1.48],[1.97,1.251,-1.46],47)
 const start=()=>walk('bin','借望远镜看仓库西侧','去左边的木桌。右边还有刚送到的光饼和热水。',scan,d.food?null:['food','光饼和水',share])
 function share(){
  player.set(6.39,1.56,4.76);d.food=true
  place(z,5.81,3.69,.99)
  let food=A([6.18,1.562,4.43],[6.682,1.249,3.61],42,[6.31,1.488,4.33],[6.624,1.235,3.716],34)
  tell([
   L(az,'收容所的人凑了饭钱买的。有人不肯留名字，怕家里人知道她又没吃。',food),
   L(th,'阿珍，你吃了没？',from(6.64,1.62,4.547,[5.85,1.4,3.69],37)),
   L(az,'……我没凑钱，我只帮着搬的。',null,'quiet','none')
  ],()=>together('掰开一只饼，分她一半','水还烫，慢点喝。',1.25,food,u=>{
   stage.share(u);direct(az,'soft','reach',[6.46,1.2,3.64],[6.17,1.24,3.792],u)
  },()=>{
   tell([L(az,'你也得吃。我数着呢，刚才你光给别人发了。',from(6.73,1.59,4.46,[5.842,1.401,3.7],39),'smile','offer')],()=>{place(z,.35,-1.25,.89);start()})
  },'page'))
 }
 function scan(){
  player.set(-5.1,1.56,-1.15);zoom=true;fx('wood');setView(null);face([-24.9,1.15,-46],12,true)
  tell([L('唐慧　·　红墙','红砖矮墙外头，三个戴钢盔的。一个挨着一个，往墙角贴。'),L(az,'再朝西一点。矮屋上头。')],()=>{
   face([-31.95,7.36,-52.7],11)
   tell([L('唐慧　·　灰顶','灰屋顶上也有。枪都架起来了。'),L(az,'楼里的人看不见！喂——楼上的！',null,null,'none',null,'enemy')],()=>{
    zoom=null
    tell([L(th,'t-chalk',pair,null,'none',()=>direct(az,'brave','nod','lens'))],()=>{
     walk('board','和阿珍在黑板上示警','两个人只够抬一块。选一处最急的，写对岸认得的地物。',warn)
    })
   })
  })
 }
 function warn(){
  player.set(2.42,1.56,1.148)
  tell([C(az,'红墙底下的人越来越近。灰屋顶上那挺枪也没动。先叫他们防哪儿？',[
    ['红墙　·　贴近的步兵',()=>warned(0)],['灰顶　·　高处的射手',()=>warned(1)]
   ],pair,'brave','point',()=>direct(az,'brave','point',[-12,6,-53],[.757,1.5,-1.61]))],null)
 }
 function warned(intel){
  d.intel=intel;d.diagram=true;let word=intel?'灰 頂':'紅 牆'
  world.changeBoard(word);fx('chalk')
  tell([
   L(th,'我把粉笔掰成两截。阿珍退到十步开外，又跑了回来。',front),
   L(az,'z-picture',zface,'brave','point',()=>direct(az,'brave','point','lens',[.808,1.18,-1.346])),
   L(th,intel?'你勾屋脊，我来画箭头。':'你把砖缝画出来。箭头我来。',pair)
  ],()=>{
   let draw=stage.diagram();stage.chalk.visible=true
   together(intel?'沿屋脊画出枪口的位置':'补上砖缝，标出敌人的来向','先跟着她勾地物，再添箭头。角落里还有一点空。',2.76,pair,u=>{
    draw(u);direct(az,'brave','write',[1.24,1.37,-1.43],[.806,1.24+.118*Math.cos(u*14),-1.339],1)
   },()=>{
    stage.chalk.visible=false;world.changeBoard(word,d);place(z,4.619,-1.131,-1.787,'crouch')
    tell([
     L(az,'角上这笔，河那边有人认得？',edge,'soft','support',()=>direct(az,'soft','support',[4.129,.757,-1.401],[4.145,.776,-1.338])),
     L(th,'有一个人认得。',null,null,'none',()=>direct(az,'soft','support',[4.129,.757,-1.401],[4.145,.776,-1.338])),
     L(az,'z-edge',edge,'soft','hold',()=>direct(az,'soft','hold',[4.07,.77,-1.451],[4.421,1.002,-1.306])),
    ],hitBank)
   },'chalk')
  })
 }
 function hitBank(){
  place(z,.354,-1.25,.875)
  shootFilm([
   take(1.34,A([-.26,1.621,-2.14],[-9,6.12,-52.81],15,[-.14,1.63,-2.31],[-11,5.5,-52.7],12,1.25),null,null,[
    [.2,()=>{fx('enemy',-.63);FX.trace([-27,3,-47],[-12,5.14,-52.41]);FX.impact([-12,5.14,-52.41],[0,0,1],1.3)}],
    [.65,()=>blast([-13.62,.02,-47.18],1.58,-.32)]
   ]),
   take(.48,A([1.215,1.52,.244],[.396,1.44,-1.242],51,[1.085,.711,-.041],[.357,.906,-1.25],49,.46,0,.099),
    ()=>{z.userData.motion='crouch';direct(az,'fear','cover',[.45,.68,-1.14])},null,[[.07,()=>fx('whiz',.7)]]),
   take(.8,A([1.085,.711,-.041],[.357,.906,-1.25],49,[1.06,.788,-.13],[.356,.964,-1.25],39,.8,.099,.009))
  ],()=>{
   z.userData.motion='crouch'
   tell([L(az,'z-down',A([1.06,.788,-.13],[.356,.964,-1.25],41),'fear','cover'),
    L(th,'我的手腕被她攥得发疼。等枪声远了，她还没松手。'),
    L(az,'您别站直。把手巾扎在高处，他们瞧得见！',null,'brave','support')
   ],()=>{
    z.userData.motion='idle';stage.hankie.visible=true
    const lift=A([2.614,1.438,2.63],[2.491,1.168,-1.522],47,[2.471,1.472,2.532],[2.493,1.544,-1.525],45,2)
    together('跟阿珍一起把黑板举起来','手巾系好了。两边一起用力。',1.97,lift,u=>{
     stage.raise(u);world.raised.position.z=-1.49+.321*ease(u);carryBoard(0,-.108-.313*u)
    },()=>{
     fx('wood')
     shootFilm([
      take(3.21,A([1.62,1.56,3.413],[2.361,1.386,-1.204],48,[3.371,1.55,3.166],[2.554,1.468,-1.389],45,3.21),null,u=>{
       world.raised.position.z=-1.169-.211*ease(u);carryBoard(PI*ease(u),-.429,u>.05&&u<.95)
      },[[.287,()=>fx('step')],[.975,()=>fx('step')],[1.33,()=>fx('cloth')],[1.6,()=>fx('step')],[2.296,()=>fx('step')]]),
      take(2.42,A([2.449,1.44,2.83],[2.497,1.655,-1.38],45,[2.55,2.073,3.122],[-3.615,6.178,-52.7],39,2.38),null,u=>{
       world.raised.position.z=-1.38-.781*ease(u);carryBoard(PI,-.429,u<.82)
      },[[1.42,()=>fx('cloth')]])
     ],()=>load(2))
    },'cloth')
   })
  })
 }
 shootFilm([
  take(2.88,city,null,null,[[1.27,()=>{FX.impact([-8.6,6,-52.58],[0,0,1],1.13);fx('enemy',-.5)}]],chapterLabel())
 ],()=>tell([
  L('一九三七年十月二十八日　·　上海','沈印生离开印刷所投军后，唐慧再没见过他。八月，夜校停课。她和阿珍在收容所教孩子认字。',city),
  L('苏州河南岸','谢晋元率部留守四行仓库。隔着一条河，南岸市民看得见日军绕向守军的死角。'),
       L(az,'唐先生，您从收容所走过来，问了五回。八十八师的，到底是不是在这幢楼里？',zface,'soft','none',()=>place(z,.352,-1.25,.875)),
     L(th,'你呢？你家谁在里头？'),
     L(az,'z-stranger',null,'quiet','nod'),
     L(az,'刚才西边第三扇窗，伸出来一只手，把旁边那个人的脑袋摁下去了。',city),
     L(az,'我盯着那只手看半天了。',zface,'sad','none'),
  L(az,'卖煤的陆师傅借了架望远镜。他说那边有人摸上去了。',zface,'brave','point',()=>direct(az,'brave','point',[-5,1.33,-2.211],[-.058,1.249,-1.49]))
 ],start))
}
function fort(){
 const m=cast.manfu
 const camM=A([-2.29,1.51,2.875],[-3.72,1.373,2.925],38,[-2.48,1.461,2.76],[-3.67,1.396,2.911],37,4)
 const windowView=A([-1.14,1.64,1.368],[-.2,1.36,5.98],53,[-.54,1.589,3.126],[.03,1.31,7.23],45,3.1)
 const tray=A([3.63,1.45,3.12],[3.61,1.05,3.74],30)
 const hurt=A([1.422,1.104,1.86],[2.65,.91,2.417],38,[1.55,1.101,1.913],[2.64,.93,2.414],34)
 const start=()=>walk('board','靠近南窗，看对岸举起的黑板','去沙袋后，用望远镜辨认。',see,d.cup?null:['box','药箱边的杯子',()=>{
  player.set(3.43,1.56,2.88);d.cup=true
  tell([L(sy,'药箱旁的杯底刻着两道杠。我以为是磕的。',tray,null,'none',null,'cup'),L(mf,'别蹭掉了，那是个「二」。我叫周满福，家里行二。',camM,'smile','nod'),L(sy,'以后我教你把名字刻上。'),L(mf,'那你先给我留个底大点的杯子。',null,'smile')],start)
 }])
 function see(){
  player.set(0,1.56,4.59);zoom=true;setView(null);face([.28,-1.37,55.8],8.75,true);fx('wood')
  tell([
   L(mf,'m-line'),
   L(mf,d.intel?'屋脊。箭头在上头。那一溜灰瓦，有枪手！':'砖缝。那是西边那道矮墙，有人绕过来了！'),
   L(sy,d.intel?'二班，盯紧灰屋顶！':'二班，留心红墙底下！'),
   L(mf,'你说找你媳妇，河边这么多人，哪个是她？'),
   L(sy,'s-look',null,null,'none',()=>face([-2.28,-2.14,55.8],4.7)),
   L(mf,'角上这一小笔是什么字？'),
   L(sy,d.spoke?'我听她念过。就念给我一个人听的。':'得她自己念。欠了我好些时候了。')
  ],()=>{
   zoom=null
   walk('hurt','接过伤员递来的弹药','右边药箱旁，还有人叫你。',help,d.cup?null:['box','药箱边的杯子',()=>{
    d.cup=true;tell([L(sy,'满福的杯底刻了两道杠。他说那是个「二」，他在家里行二。',tray)],()=>walk('hurt','接过伤员递来的弹药','回药箱旁边。',help))
   }],1.79)
  })
 }
 function help(){
  player.set(1.44,1.56,1.87);let a=cast.hurt
  direct('hurt','sad','offer',[1.46,1.1,1.74],[2.31,.84,2.215])
  tell([L('伤员','小兄弟，腾只手。',hurt,'sad','offer',()=>direct('hurt','sad','offer','lens',[2.31,.84,2.215])),
   L(sy,'担架都到门口了，你还往回爬？'),
   L('伤员','他们搬我的时候，把这盒落下了。腿上挨的，手又没挨。',null,'brave','offer',()=>direct('hurt','brave','offer','lens',[2.31,.84,2.215]))
  ],()=>{
   let item=A([1.61,1.06,1.803],[2.297,.881,2.239],36,[1.598,1.04,1.673],[2.04,.835,2.047],39,1.34)
   together('接稳他手上的弹药盒','别叫他再撑着胳膊。',1.45,item,u=>{
    const k=ease(clamp((u-.22)/.78)),p=stage.parcel
    p.position.set(2.31-.424*k,.84+.086*Math.sin(u*PI)-.12*k,2.215-.254*k)
    stage.reach([p.position.x-.113-.198*(1-ease(clamp(u*3.48))),p.position.y-.035,p.position.z+.054],[1.562,.577,1.91],[.67,1,0]);p.rotation.y=.142*u;direct('hurt','soft','offer','lens',[2.299-.058*u,.845,2.213],1-.72*k)
   },()=>{
    stage.parcel.visible=false
    tell([L('伤员','行了，别等我。后头还有人。',hurt,'soft','nod'),L(mf,'晓得。你就是后头那一个。',camM,'brave','nod')],()=>walk('aid','把弹药带给周满福','刚才看懂那幅图的兵，在西边等你。',assign))
   },'wood')
  })
 }
 function assign(){
  player.set(-2.103,1.56,2.62);pointAt(m,player.toArray())
  tell([
   L(mf,d.intel?'有箭头的灰顶交给我。你到红墙这边来。':'红墙交给我。你留心高处的灰顶。',camM,'brave','point'),
   L(sy,'刚才不敢认那两个字，图倒看得真快。'),
   L(mf,'要是光写字，我还得满楼找人问。回头替我谢她。',null,'soft','nod'),
   L(sy,'等担架过了再换位置。'),
   L(mf,'担架下去了，我就在木箱上敲两下。听见了，记得答应我。',null,'brave','point',null,'bolt')
  ],()=>load(3))
 }
 shootFilm([
  take(2.54,windowView,null,null,[[1.65,()=>fx('enemy',-.71)]],chapterLabel()),
  take(1.48,tray,null,null,[[.27,()=>blast([-5.4,.15,3.28],1.15,-.83)],[.62,()=>fx('cup',.45)]])
 ],()=>tell([L(mf,'沈排字，快看！河那头有人摇手巾！',camM,'brave','point',()=>direct(mf,'brave','point',[0,1.46,5.38],[-3.203,1.496,3.315])),L(sy,'我把半杯凉水往里挪了两寸。转过脸，窗边又落下来一层灰。',windowView)],start))
}

function siege(){
 const lane=d.intel?-3.51:2.73
 player.set(-5.61,1.56,lane);place(world.aid,-6.48,d.intel?2.36:-3.24,-PI/2,'fire');stage.injured(false)
 const begin=()=>{
  stage.stretcher(-1)
  face([-23,d.intel?-.87:-.24,lane],62,true);looking=null
  change('fight');lock();local=0;intro=.65
  battle={hp:100,ammo:5,cool:0,reload:0,bolted:true,total:0,shots:0,defended:0,breath:0}
  $('keys').textContent=touch?'':'左键 射击　　右键 瞄准　　R 装填　　按住 C 蹲下　　Q 对准'
  $('goal').textContent='守住'+(d.intel?'红墙':'灰顶')+'，掩护伤员转移';$('tip').textContent=touch?'按「对准」找人影，再开火。蹲下恢复。':'看见枪口的亮光，按 Q 对准人影，再开火。按 C 蹲下恢复。'
  world.enemies.forEach((e,i)=>{
   let ally=i===1||i===4,z=(ally?-lane:lane)+(i%3-1)*.86
   Object.assign(e,{i,ally,z,spawn:[.65,2.1,5.1,8.6,10.3,13.4][i],alive:false,down:false,fireAt:0,glint:0})
   e.a.position.set(-29,z<0?-2.07:-1.37,z);e.a.rotation.y=PI/2;e.a.visible=false
  })
 }
 const m=cast.manfu,v=m.position.z
 const shoulder=A([-4.63,1.58,v+.941],[-6.47,1.274,v],41,[-5.09,1.51,v+.813],[-6.47,1.3,v],39)
 shootFilm([
  take(2.88,A([-.186,1.364,-3.645],[-3.5,.92,-3.67],43,[-.018,1.084,-2.013],[-3.53,.89,-2.58],40,2.88),null,u=>stage.stretcher(.08+u*.247),[[.43,()=>fx('run')],[.93,()=>fx('run')],[1.5,()=>fx('step')]],chapterLabel()),
  take(1.79,A([-4.56,1.24,v+.9],[-8.26,1.22,v-.7],52,[-4.73,.95,v+1.01],[-6.702,1.07,v],47,1.7,-.034,0),null,null,[
   [.27,()=>{fx('enemy',-.65);exposure([-20,1,-2],[-7.85,.78,v+.37],1.2)}],
   [.81,()=>{fx('enemy',.53);FX.trace([-20,.4,2.71],[-7.68,1.3,-.67],true);FX.impact([-7.68,1.3,-.67],[1,0,0],.85)}]
  ])
 ],()=>{
  stage.stretcher(-1)
  tell([L(mf,d.intel?'我盯住灰顶，红墙交给你。':'红墙底下我守着。你看好灰顶。',shoulder,'brave'),L('楼梯口','第一副，走！头放低，别磕着！',null,null,'none',null,'wood'),L(sy,'我看见一只手从担架边上垂下来，冲这儿竖了一下大拇指。')],begin)
 })
}
function rescued(){
 const m=cast.manfu,v=m.position.z
 world.aid.userData.motion='idle';m.rotation.y=1.82
 const view=A([-4.766,1.541,v-.361],[-6.47,1.38,v],34,[-4.965,1.454,v-.221],[-6.507,1.402,v],32)
 shootFilm([
  take(2.86,A([-5.649,1.24,.148],[-3.5,1.001,1.752],49,[-5.466,.93,-1.949],[-3.5,.931,-2.274],51,2.86),null,u=>stage.stretcher(.31+u*.454,true),[[.19,()=>fx('heart')],[1.49,()=>fx('step')]]),
  take(1.3,view,()=>{stage.stretcher(-1);direct(mf,'fear','cover',[player.x,1.08,player.z])},null,[[.12,()=>fx('ring')],[.46,()=>fx('wood',-.62)],[.93,()=>fx('wood',-.62)]])
 ],()=>{
  tell([
   L('木箱上','笃，笃。',view),L(sy,'听见了，满福。',null,null,'none',null,'wood'),L(mf,'……沈排字，我耳朵里怎么有只知了？',view,'fear','cover'),
   L(sy,'我也有。听得见我说话吗？'),
   L(mf,'大点声。',null,'quiet','nod'),
   L(sy,'我说，听见了！'),
   L(mf,'……南窗。沈排字，快看。她们还举着呢！',view,'brave','point')
  ],returnSignal)
 })
}

function afterSignal(){
 buildStage('fort');stage.injured(false);S.scene('fort')
 player.set(-2.218,1.56,2.104);$('place').textContent='四行仓库 · 南窗　·　沈印生'
 const m=cast.manfu,v=m.position.z;pointAt(m,player.toArray());world.board.visible=false
 const view=A([-2.285,1.519,2.23],[-3.716,1.372,2.922],37,[-2.462,1.4,2.318],[-3.704,1.362,2.899],35,6)
 tell([
  L('四行仓库　·　南窗','黑板总算放下了。',A([3.63,1.45,3.12],[3.61,1.05,3.74],30)),
  L(sy,'刚才我想说，等歇了我教你写字。',view),
   L(mf,'先帮我个忙。你们印报纸的，上海两个字，能不能排大些？',view,'soft','none'),
   L(sy,'嫌小？'),
   L(mf,'我娘逢集都去报摊找。只认得「上海」。找着了，就拉个识字的问，这一段讲的什么。',null,'quiet','none',()=>direct(mf,'quiet','none',[-3.05,.78,v+.04])),
   L(sy,'她来过上海？'),
   L(mf,'m-ma',view,'soft','nod'),
   L(sy,'那咱们也先从好写的来。两笔，写个「人」。',null,null,'none',null,'page')
 ],()=>load(4))
}
function returnSignal(){
 player.set(-5.3,1.56,2.38)
 walk('board','回南窗看看，板子放下了吗','枪声停了。去看看对岸的人。',()=>{
  player.set(0,1.56,4.23);zoom=true;setView(null);face([.28,-1.37,55.8],8.74,true)
  tell([L(sy,'还举着。'),L(mf,'咱们已经看见了呀。'),L(sy,'是啊。可没人告诉她。'),L(sy,'s-tired'),
   C(mf,'这儿有顶空钢盔。把它搁在木棍上，别把头探出去。',[
    ['左右摇两下，让她看见',()=>signal(1)],['举稳了，等她先放下',()=>signal(2)]
   ])
  ],null)
 })
 function signal(n){
  d.reply=n;zoom=null
  const sill=A([.065,1.442,4.014],[-.271,1.523,5.257],45,[.142,1.464,3.924],[-.241,1.512,5.228],38)
  fx('wood');world.postReply()
  shootFilm([take(2.94,sill,null,null,[[1.27,()=>fx('cloth')]])],()=>tell([
   L(sy,n===1?'一下。再一下。':'我把胳膊抵住了窗台。',sill),
   L(mf,'她看得见吗？'),L(sy,'不知道。再举一会儿。')
  ],otherBank))
 }
 function otherBank(){
  buildStage('bank',true);lastStamp=0
  S.scene('bank');player.set(-5.1,1.56,-1.15);zoom=true;face([-9,6.37,-52.38],3.7,true);$('place').textContent='苏州河南岸　·　唐慧'
  tell([L('苏州河南岸　·　唐慧','旁边伸过来一双手，托住了黑板。我腾出左手，把借来的望远镜按到眼睛上。'),
   L(az,d.reply===1?'二楼！那顶帽子，左右晃了两下！':'二楼那顶帽子，一直在那里。有人拿着呢。'),
   L(th,'他们看清了。'),L(az,'那还举着做什么？手给我。')
  ],()=>{
   zoom=null;player.set(2.55,1.56,1.41);face(world.things.board,59,true)
   const z=cast.zhen
   const down=A([2.449,1.673,2.003],[2.573,1.475,-2.16],48,[2.52,1.268,1.76],[2.578,.342,-2.16],49,2.24)
   const her=A([1.419,1.492,-.178],[.385,1.38,-1.237],36,[1.304,1.439,-.161],[.358,1.393,-1.242],33,5)
   together('松开手，和阿珍把黑板放下','木框刮着掌心。让她先放那一头。',2.24,down,u=>{
    const k=ease(u),b=world.raised
    b.position.y=1.684-1.534*k;b.rotation.x=1.52*k;world.noticeBoard.visible=u<.6
    carryBoard(PI,-.33+.34*k)
    for(let n of [z,cast.tang])n.userData.motion=u>.49?'crouch':'idle'
   },()=>{
    fx('wood');cast.tang.visible=false;place(z,.352,-1.25,.875)
    tell([
     L(th,'我一根一根地松开手指。掌心里扎了好几根木刺。',her,null,'none',()=>direct(az,'soft','support',[.86,1.09,-.72],[.72,1.087,-.917])),
     L(az,'别哭。木刺挑掉就好了。',null,'soft','support'),
     L(th,'阿珍，我刚才想的是，他要是活着，我还生他的气。'),
     L(az,'气他什么？',her,'quiet','none'),
     L(th,'走那天说去买包烟。'),
     L(th,'我还在灶上给他热着饭呢。'),
     L(az,'扎得深的这根，得拿针。晚上我陪您挑。',null,'soft','support',()=>direct(az,'soft','support',[.836,1.023,-.74],[.736,1.07,-.919]))
    ],afterSignal)
   },'cloth')
  })
 }
}

function dawn(){
 const z=cast.zhen,g=cast.neighbour,F=stage.flagAt
 const crowd=A([-2.63,1.095,2.426],[-1.315,1.332,.646],46,[-2.612,1.443,1.892],[-1.284,1.338,.617],41,2.25)
 const back=A([.044,1.518,2.669],[-1.308,1.387,.621],39,[.003,1.489,2.166],[-1.35,1.395,.599],37,4.35)
 const far=A([-.337,1.633,-2.62],[-5,14,-53],36,[-.386,1.676,-2.692],F,13,4.91)
 const pole=A([-.35,1.684,-2.624],F,10,[-.281,1.668,-2.64],[-4.994,24.53,-53],7.28,5.45)
 const old=A([-1.034,1.522,-.033],[-1.032,1.368,1.98],37,[-1.147,1.47,.172],[-.989,1.388,1.985],34)
 const names=A([2.57,1.49,1.512],[2.55,1.415,-1.47],46)
 place(z,-1.35,.6,1.26);place(g,-.95,1.99,2.96)
 shootFilm([
  take(2.91,crowd,()=>direct(az,'quiet','none',[-1.152,.66,.242]),null,[],chapterLabel())
 ],()=>tell([
  L(th,'天刚放亮，有人敲收容所的窗。陆师傅连炉门都没关好，手里头还拿着火钳。',back),
  L('陆师傅','哎，往边上让一让。后头还有人哪。',old,'brave','point'),
  L(az,'我那封信，昨儿晚上写完了。想给您瞧一眼来着。',back,'soft','nod'),
  L(th,'给你小妹的？'),
  L(az,'嗯。先收着。您快去栏杆边，那儿有个空。',null,'smile','point',()=>direct(az,'smile','point',[-.31,1.36,-2.62],[-.961,1.283,.22]))
 ],()=>walk('opening','从人群留出的空隙看过去','走到栏杆边，看看仓库顶上有什么。',lookUp,null,1.44)))
 function lookUp(){
  player.set(-.286,1.56,-2.54)
  place(z,-1.38,-.839,-2.746);pointAt(z,F);place(g,-1.103,.29,-2.9)
  shootFilm([
   take(1.43,A([.51,.94,-.169],[-1.31,1.062,-.816],41,[-.501,1.264,-.386],[-1.413,1.433,-.817],37,1.43),
    skip=>{direct(az,'brave','point',F,[-1.45,1.58,-1.237]);if(!skip)S.crowd()}),
   take(3.43,A([-.337,1.58,-2.59],[-9,6.21,-52.38],23,[-.351,1.68,-2.633],F,10,3.43),null,null,[[2.56,()=>fx('cloth')]]),
   take(2.64,pole)
  ],()=>{
   tell([L(az,'z-morning',pole),
    L(th,'昨天下午，我们一直数二楼的窗子。今天，整条河岸的人都仰起了头。',far),
    L('陆师傅','小唐，你看见了？飘开没有？',old,'quiet','none',()=>{place(g,-.95,1.99,2.96);direct('neighbour','quiet','none','lens')}),
    C(th,'他扶着后腰，踮了两回脚，都没看见。',[
     ['退出空隙，把位置让给陆师傅',()=>share(1)],
     ['把木凳搬过来，扶他站上去',()=>share(2)]
    ],old)
   ],null)
  })
 }
 function share(which){
  d.view=which
  let stool=which===2
  const p=A([-2.526,1.552,-2.421],[-.804,1.031,-.367],59,[-2.492,1.272,-2.668],[-.371,1.061,-2.381],61,2.95)
  place(z,-1.59,-.68,1.134);place(g,-.76,-.44,-3.02)
  const moveSeat=A([.664,1.06,-.916],[-1.077,.434,-1.599],53,[.744,1.122,-1.699],[-.317,.426,-2.497],49,1.444)
  const invite=()=>together(stool?'扶稳陆师傅的胳膊':'侧过身，让陆师傅到前排来','他起先还想把你推回去。',2.45,p,u=>{
   const f=ease(u)
   g.userData.motion=u<.87?'walk':'idle';g.position.set(-.76+.451*f,stool?.468*ease(clamp((u-.61)/.36)):0,-.44-2.057*f);pointAt(g,F)
   player.x=-.286-1.687*f;player.z=-2.54+.96*f
   direct('neighbour','soft','support',F)
   z.position.set(-1.59+.42*f,0,-.68-1.02*f);z.userData.motion=u<.86?'walk':'idle'
   direct(az,'brave','support',eye(g),[g.position.x-.21,1.16+g.position.y,g.position.z+.125])
  },()=>{
   g.userData.motion=z.userData.motion='idle';pointAt(z,F)
   const profile=A([-1.923,1.724+g.position.y,-3.385],[-.34,1.375+g.position.y,-2.517],36,[-1.711,1.713+g.position.y,-3.366],[-.347,1.393+g.position.y,-2.542],32)
   tell([
    L(th,stool?'我在底下给您扶着。站稳了，看得见吗？':'t-flag',profile,null,'none',()=>direct('neighbour','soft','none',F)),
    L('陆师傅','看见了。',null,'soft','nod',()=>direct('neighbour','soft','nod',F)),
    L('陆师傅','昨儿我家小囡问我，信封上的住址要改吗？',profile,'quiet','none',()=>direct('neighbour','quiet','none',[-1.58,1.466,-2.93])),
    L('陆师傅','我们从闸北逃出来，原来那条弄堂，烧得连弄堂牌子都没了。'),
    L(th,'您怎么跟她说的？'),
    L('陆师傅','我说改门牌号。头一行不改。',profile,'brave','nod',()=>direct('neighbour','brave','nod',F)),
    L('陆师傅','中国。上海。',pole),
    L(az,'陆师傅，带她来收容所吧。我给她写个样子，她好照着描。',back,null,'none',()=>{place(z,-1.35,.6,.683);direct(az,'soft','offer','lens')})
   ],()=>{
    passAlong(stool)
   })
  },'step')
  if(stool)together('把木凳搬到栏杆边','等他站稳了再松手。',1.32,moveSeat,stage.shareView,invite,'wood')
  else invite()
 }
 function passAlong(stool){
  const n=cast.next
  place(n,.069,-.547,-2.98);place(z,-1.35,.621,1.99)
  let look=A([-2.784,1.534,-3.279],[-.315,1.316,-1.926],54,[-2.524,1.552,-3.391],[-.674,1.313,-1.848],52,3.4)
  tell([L('陆师傅',stool?'我下来了。后头的，凳子在这儿。手给我。':'我瞧够了。后头的，来，站我这儿。',look,'soft','offer',()=>{pointAt(g,n.position.toArray());direct('neighbour','smile','offer',eye(n))})],()=>{
   shootFilm([
    take(3.62,look,null,u=>{
     let v=ease(clamp(u/.614)),k=ease(clamp((u-.22)/.78))
     place(g,-.313-1.024*v,-2.495+.666*v,1.35,v>.02&&v<.93?'walk':'idle',stool?.468*(1-ease(clamp(v*1.6))):0)
     place(n,.069-.386*k,-.547-1.964*k,PI,k>.022&&k<.99?'walk':'idle',stool?.468*ease(clamp((k-.696)/.304)):0)
     pointAt(g,eye(n));pointAt(n,F)
     direct('neighbour','soft','support',eye(n),[n.position.x-.26,n.position.y+1.084,n.position.z+.076],.94*(1-ease(clamp((u-.76)/.24))))
     direct('next','soft','none',F)
    },[[.566,()=>fx('step')],[1.468,()=>fx('cloth')],[2.685,()=>fx(stool?'wood':'step')]])
   ],()=>{
    place(z,.228,-1.124,.71)
    walk('board','陪阿珍给孩子写信封上的第一行','远处的黑板上，只写了「上海」。',address)
   })
  })
 }
 function address(){
  player.set(2.38,1.56,1.29)
  let a=A([1.37,1.53,.174],[.257,1.37,-1.12],34)
  tell([L(th,'「上海」两个字我来写。前头空着的，你会不会？',names),
   L(az,'会。「中」字先写口，再从中间穿一竖。',a,'smile','write'),
   L(th,'这回我替你看着。后头有人来，你只管写。',names)
  ],()=>{
   const words=stage.address
   stage.chalk.visible=true
   together('给她扶住黑板','把「中国」写在「上海」前面。',2.31,A([1.62,1.46,1.536],[1.97,1.351,-1.446],49),u=>{
    words(u);direct(az,'brave','write',[1.28,1.58,-1.47],[.728,1.44+.133*Math.sin(u*19),-1.341])
   },()=>{
    stage.chalk.visible=false;pointAt(z,[1.37,1.53,.174])
    tell([L(az,'写得端正吗？',a,'soft','nod'),
     L(th,'端正。'),
     L(az,'我给小妹回信，写错了两个字。她写给我的那一句，我写得最好。',null,'smile','none'),
     L(th,'她要是也拿着信，找谁轻轻地念一遍呢？',names)
    ],()=>load(5))
   },'chalk')
  })
 }
}

function escape(){
 const m=cast.manfu
 const shoes=A([-10.084,.294,.468],[-9.735,.095,.339],32,[-9.976,.246,.276],[-9.744,.084,.344],30,2.1)
 const close=A([-11.054,1.05,.435],[-9.631,.932,.16],38,[-10.902,1.034,.336],[-9.62,.952,.152],35)
 shootFilm([
  take(2.62,A([-12.9,.755,1.88],[-3.211,1.061,.14],55,[-11.47,.727,1.17],[-7.87,1.001,.4],47,2.57),null,null,[
   [.69,()=>{fx('enemy',-.66);exposure([-6,6,-3.15],[-7.677,.025,.236])}],
   [1.01,()=>exposure([-5.27,8,-3.15],[-8.212,.02,1.48])],[1.14,()=>fx('enemy',-.5)]
  ],chapterLabel()),
  take(1.95,A([-10.49,.426,.276],[-9.769,.22,.209],33,[-10.287,.27,.249],[-9.747,.15,.349],33,1.95),()=>direct(mf,'fear','reach',[-9.742,.115,.345],[-9.782,.22,.366]),null,[[.11,()=>fx('heart')]])
 ],()=>tell([
  L('十月三十日深夜','守军接到撤退命令，向东穿过日军火力封锁的路面，进入公共租界。',A([-13.379,1.569,.965],[-6.141,1.04,.36],48)),
  L(sy,'满福！你不是跟着担架先走了吗？',close,null,'none',()=>direct(mf,'fear','none',[-9.64,.15,.145])),
  L(mf,'我蹲下来系鞋带。',shoes),
  L(mf,'……你看，鞋带好好的。',close,'sad','none',()=>direct(mf,'sad','none',[-9.742,.115,.345]))
 ],()=>walk('aid','蹲到满福身边','先让他看见你。',()=>{
  player.set(-11.46,1.56,.46)
  tell([
   L(mf,'m-shake',close,'fear','cover',()=>direct(mf,'fear','cover',[-10.85,.715,.092])),
   C(mf,'刚才人一跑过去，我想答应她一声，没喊出来。',[
    ['「我也怕。咱俩一起走。」',()=>takeStep(true)],['「满福，看我的脚。」',()=>takeStep(false)]
   ],close,'quiet','none')
  ],null)
 })))
 function takeStep(confess){
  d.confess=confess
  tell(confess?[L(sy,'我也怕。咱俩一起走。',close),L(mf,'你也怕？',null,'quiet','nod'),L(sy,'我怕过了这条路，还是没脸去见她。出门的时候，连声再见都没说。'),L(mf,'那你先过了这条路。她要骂你，我替你听一半。',null,'soft','nod')]:
  [L(sy,'看我的脚。左脚一撇，右脚一捺。',close),L(mf,'「人」？',null,'quiet','nod'),L(sy,'对。写得歪点不要紧。')],()=>{
   together('扶他站起来','他先抬头，看你有没有走。',1.64,A([-10.787,1.071,.388],[-9.74,.844,.267],53,[-11.053,1.53,.61],[-9.759,1.198,.214],49,1.64),u=>{
    m.userData.motion=u>.49?'idle':'crouch';direct(mf,'brave','reach',[-11,1.08+u*.44,.71],[-10.118,.889+u*.362,.386]);stage.grasp=ease(clamp(u*2));stage.arm.visible=true
   },()=>startRun(false),'cloth')
  })
 }
}
function startRun(leading){
 const m=cast.manfu
 stage.arm.visible=false;stage.grasp=0;stage.rescueLamp.intensity=0
 change('escort');lock();looking=null;local=0
 if(!leading)carry={hp:100,last:-1,cover:false,report:0,leading:false}
 else{carry.leading=true;carry.hp=Math.max(68,carry.hp);carry.last=-1}
 main={p:world.things.end,goal:'东侧接应处'}
 $('goal').textContent=leading?'跟上满福，穿过最后一段路':'陪满福跑到东侧接应处';$('tip').textContent='贴近左侧沙袋恢复。枪声停下时快走。'
 $('keys').textContent=touch?'':'W A S D　移动　　 Shift　快走　　 Q　朝向接应处'
 orient();m.userData.motion='walk';m.rotation.y=PI/2
}
function stumble(){
 const m=cast.manfu;world.emitter.intensity=0;stage.rescueLamp.intensity=1.19;player.set(-.34,1.56,.74)
 const ground=A([-.354,.294,.668],[.756,.706,.843],55,[-.28,.434,.721],[.758,.843,.879],47,1.34,.173,.066)
 const hand=A([-.364,.479,.695],[.72,.922,.876],46,[-.304,.514,.737],[.731,.932,.873],44,3.8,.062,.032)
 const help=u=>{
  direct(mf,'brave','reach',[-.237,.505+u,.689],[.234,.819+u*.42,.945])
 }
 shootFilm([
  take(.72,A([-1,1.56,.76],[4.433,1,.954],58,[-.6,1.47,.711],[2.45,.535,1.27],60,.72),()=>{
   place(m,-.781,1.63,PI/2,'walk')
  },u=>{m.position.x=-.781+1.328*u},[[.13,()=>{fx('enemy',-.82);exposure([4.3,5,-3.17],[1.94,.04,.327])}],[.34,()=>blast([2.93,0,1.026],1.3,.57)]]),
  take(.66,A([-.6,1.468,.711],[2.41,.664,1.224],60,[-.354,.294,.668],[.778,.384,.837],55,.616,-.022,.186),null,u=>{
   m.rotation.y=PI/2+PI*u;m.position.set(.547+.212*u,0,1.63-.763*ease(u));m.userData.motion=u<.63?'walk':'crouch'
  },[[.47,()=>fx('hit')],[.62,()=>fx('heart')]]),
  take(1.42,ground,()=>{place(m,.759,.867,-1.69,'crouch');help(0)})
 ],()=>{
  place(m,.759,.867,-1.69,'crouch')
  tell([
   L(sy,'我先听见枪托磕在石头上。想把腿抽出来，没抽动。',ground,null,'none',()=>help(0)),
   L(mf,'m-hand',hand,'brave','reach',()=>help(0))
  ],()=>{
   stage.arm.visible=true
   together('抓住满福伸来的手','他没有松手。',2.54,A([-.319,.473,.578],[.649,.74,.92],61,[-.451,1.353,.538],[.596,1.107,.958],55,2.54,.041,0),u=>{
    let k=ease(clamp((u-.45)/.55));stage.grasp=ease(clamp(u/.37));m.userData.motion=k<.27?'crouch':'idle';help(k)
   },()=>{
    stage.arm.visible=false
    tell([L(mf,d.confess?'等见着她，你先说。剩下的半顿骂，我认。':'你看。一撇，一捺，站住了。',A([-.49,1.506,.72],[.761,1.396,.874],40),'soft','nod')],()=>startRun(true))
   },'cloth')
  })
 })
}
function updateEscort(dt){
 const a=world.aid,lead=carry.leading
 let dx=player.x+(lead?1.52:-.52)-a.position.x,dz=clamp(player.z+(lead?.66:.896),-.68,2.35)-a.position.z,len=Math.hypot(dx,dz)
 a.userData.motion=len>.31?'walk':'idle';if(len>.24){a.rotation.y=Math.atan2(dx,dz);let f=clamp(dt*(lead?14:7));a.position.x=clamp(a.position.x+dx*f,-13.6,15.92);a.position.z+=dz*f}
 let cover=[-11,-3,5,13].some(x=>Math.abs(player.x-x)<2.06&&player.z<.49&&player.z>-1.6)
 let k=local%5.8,danger=k>3.78,beat=Math.floor(local*3.1)
 world.emitter.position.x=player.x;world.emitter.intensity=danger&&!settings.calm?6+Math.sin(local*32)*4:0
 if(danger&&beat!==carry.last){
  carry.last=beat;fx('enemy',-.91)
  const px=player.x;exposure([px-1.6,6.17,-3.05],[px+1.76+Math.random()*.42,.023,cover?-1.98:player.z+.146],.83)
  if(!cover)damage(carry,8)
  if(phase==='fail')return
 }
 if(cover){carry.hp=Math.min(100,carry.hp+dt*16);a.userData.motion='crouch'}
 $('interact').textContent=(cover?'掩体内　·　':'')+(danger?'火力扫过路面':k>2.91?'枪声将至，靠向沙袋':'射击间隙　'+(3.78-k).toFixed(1)+' 秒')
 gauge(carry,lead?'周满福　带路':'周满福　同行')
 if(!lead&&player.x>-.68){stumble();return}
 if(player.x>14.83&&Math.abs(player.z-1.06)<2.62){
  world.emitter.intensity=0;d.saved=carry.hp>45;place(a,15.544,.264,-.957)
  tell([
   L('接应的人','进来！不要停在路口！',A([14.752,1.494,1.226],[16.43,1.323,2.587],43),'brave','point',null,'wood'),
   L(mf,'我喊了你三遍，你没应。',A([14.49,1.51,1.036],[15.549,1.378,.253],38),'fear','none'),
   L(sy,'听见了。手被你攥住，我就不怕了。'),
   L(mf,d.confess?'往后见着她，别不吭声。':'沈先生，今天这个字，我会了。',null,'soft','nod'),
   L('十月三十一日','他们没能归队。守军被租界当局解除武装，押往胶州路一带的营地，铁丝网围了起来。',A([14.36,1.524,.79],[17.31,1.72,1.141],49))
  ],()=>load(6))
 }
}

function visit(){
 const m=cast.manfu,s=cast.shen,z=cast.zhen
 const crowd=A([.572,1.617,4.846],[1.488,1.316,-3.22],37,[.131,1.571,3.911],[1.59,1.362,-3.18],32,4)
 const shirt=A([.671,1.35,-1.89],[1.681,1.127,-3.17],31,[.83,1.541,-1.74],[1.65,1.36,-3.26],34,2)
 const near=A([.96,1.51,-1.77],[1.676,1.406,-3.207],34,[1.12,1.513,-1.862],[1.696,1.436,-3.222],33,5.63)
 const gaze=A([1.37,1.581,-2.047],[1.684,1.445,-3.217],32,[1.415,1.533,-2.137],[1.685,1.427,-3.21],30,4.72)
 const sideView=A([.183,1.547,-2.093],[1.656,1.348,-3.213],38,[.293,1.523,-2.184],[1.621,1.403,-3.265],37,4.84)
 const seeM=A([-1.823,1.517,-1.47],[-3.13,1.384,-2.884],37,[-1.972,1.47,-1.732],[-3.133,1.406,-2.88],34,3.25)
 const full=A([-.372,1.544,.532],[-.747,1.455,-3.63],44)
 const yest=A([-.77,1.54,-.54],[-.76,1.424,-3.68],46)
 const student=from(-2.083,1.47,2.127,[-2.747,1.356,3.922],33)
 const mail=from(-1.655,1.084,3.232,[-1.32,.557,4.594],46)
 const seat=A([-.773,1.396,3.718],[-.753,1.461,-3.675],27)
 function start(){
  walk('aid','跟参观队伍去见沈印生','可以先看看左手边织袜桌上那一双。',meet,d.sock?null:['socks','一双棉袜',()=>{
   player.set(-4.6,1.56,3.42);d.sock=true
   tell([
    L(th,'一双袜子，两只脚尖都收得鼓鼓的。',A([-4.59,1.44,3.226],[-4.643,.85,2.583],37,[-4.57,1.31,3.07],[-4.597,.846,2.582],33)),
    L(mf,'嫂子，他拆了三遍。说你第二个脚趾比大脚趾长，外头买的总要顶破。',seeM,'smile','offer'),
    L(th,'他记得这个呀。')
   ],start)
  }])
 }
 function meet(){
  player.set(1.13,1.56,-1.16);pointAt(s,player.toArray())
  const a=[
   L(th,'沈印生。',shirt,null,'none',()=>direct(sy,'quiet','none',[1.48,.93,-3.002])),
   L(sy,'哎。',near,'soft','nod'),
   L(th,'你往前一点。'),
   L(sy,'哎。',gaze,'soft','reach'),
   L(th,'你怎么只会哎？'),
   L(sy,'排队的时候，隔着铁丝网，我看见你了。想了有十来句。',near,'quiet','none',()=>direct(sy,'quiet','none',[1.23,1.162,-2.368])),
   L(th,'t-smoke',gaze,null,'none',()=>direct(sy,'sad','none',[1.214,1.202,-2.368])),
   L(sy,'我没进烟纸店。在弄堂口，看楼上的灯。一会儿亮，一会儿暗。',sideView,'sad','none',()=>direct(sy,'sad','none',[-1.47,1.527,.5])),
   L(th,'你在底下站了多久？'),
   L(sy,'s-leave',near,'sad','none'),
   L(th,'t-bye',gaze,null,'none',()=>direct(sy,'sad','none','lens')),
   L(sy,'我以为你会拦我。',near,'sad','none',()=>direct(sy,'sad','none',[1.24,1.143,-2.36])),
   L(th,'会。拦你一会儿。',sideView,null,'none',()=>direct(sy,'quiet','none',[1.41,1.324,-2.02])),
   L(th,'把饭吃了。我好送你到街口。',gaze,null,'none',()=>direct(sy,'soft','nod','lens'))
  ]
  if(d.cups)a.push(L(sy,'你那只杯子，缺口还在左边吗？',near,'soft'),L(th,'换了个新的。喝水前还是要转一下。',null,null,'none',null,'cup'))
  if(d.sock)a.push(L(th,'袜子我拿了。'),L(sy,'洗的时候别拧。那线不牢。',near,'soft','nod'))
  if(d.food)a.push(L(th,'阿珍让我带了光饼。这次一人一个，谁也不准省。'))
  if(d.cup)a.push(L(sy,'满福把杯底那两道杠磨掉了。听听他怎么报名字。',near,'soft','point',()=>direct(sy,'soft','point',[-3.1,1.4,-2.874],[1.201,1.31,-3.04])))
  else a.push(L(sy,'我带你去见个人。那天拉我过马路的，周满福。',near,'soft','point'))
  a.push(L(mf,'周满福。周是四周的周。满是饭盛满的满。福，过年贴在门上的福。',seeM,'smile','heart'),
   L(mf,d.confess?'嫂子，我答应过他，要挨骂的话，我替他听一半。':'嫂子，他教我第一个字，是在马路上拿脚写的。',null,'soft','nod'),
   L(th,d.confess?'不用了。我攒了两年，刚才见了他，只记得一句。':'你们两个走过来，那就是个「从」字。'),
   L(mf,'我也在这儿教人认字了。今儿第一堂课，嫂子赏个脸？',seeM,'smile','offer')
  )
  tell(a,()=>{
   place(z,-2.78,3.917,2.82);walk('board','听满福上一堂识字课','去看看他教的头两个字。',lesson)
  })
 }
 function lesson(){
  player.set(-.75,1.56,-.88);world.changeBoard('上　海');fx('chalk')
  tell([
   L(mf,'头两个字，「上海」。',full,'soft','point',()=>direct(mf,'soft','point',[-.78,1.43,-3.61],[-2.66,1.376,-3.123])),
   L(sy,'这是他娘为了他认的两个字。他说，得写到末一排也看得清。',yest),
   L(az,'z-late',student,'smile','nod'),
   L(mf,'m-welcome',seeM,'smile','offer'),
   L(az,'唐先生，您瞧。连书搁的地方都跟当年一样。',mail)
  ],()=>{
   together('给她腾出末一排的座位','两年多了，这次连她都能教别人认字了。',1.437,mail,stage.clearSeat,()=>{
    fx('wood');world.changeBoard(d.intel?'灰 頂':'紅 牆',d);fx('chalk')
    tell([
     L(mf,'还有两个字，我想问问是哪位先生画的图。',yest),
     L(az,'我。怕你们跟我一样，碰着认不得的字。',student,'soft','heart'),
     L(mf,d.intel?'我认得那条屋脊。那天要是没有它，我还在楼里找人念。':'我认得砖缝。那天要是没有它，我还在楼里找人念。',seeM,'quiet','nod'),
     L(mf,'那天欠你的谢，拖到今天，我自己说。',null,'soft','nod',()=>direct(mf,'soft','nod',eye(z))),
     L(az,'别。那天我在栏杆边，看见有人把另一个人的头按了下去。',student,'soft','none'),
     L(az,'窗子那么小。那个人的娘要是也在我旁边，多想看见这一下。',null,'sad','none'),
     L(th,'二楼那扇窗子里，后来还有顶钢盔。'+(d.reply===1?'左右晃了两下。':'举了好久。'),yest),
     L(th,'我一直没敢跟人说，我以为那是你。',near),
     L(sy,'是我。',gaze,'soft','nod'),
     L(sy,'我就想叫你歇歇胳膊。',null,'soft','reach')
    ],country)
   },'page')
  })
 }
 function country(){
  place(z,1.296,-2.694,-.824);place(s,2.291,-2.095,-.51)
  let zFace=A([.51,1.5,-1.43],[1.309,1.394,-2.691],33,[.58,1.481,-1.552],[1.312,1.397,-2.688],32)
  let panels=A([-1.389,1.57,.84],[-1.638,1.39,-3.65],45,[-1.52,1.522,.47],[-1.646,1.447,-3.613],42,4)
  world.changeBoard('我 愛 你',d);fx('chalk')
  tell([
   L(az,'我妹妹信上这三个字，我学了好久。',zFace,'soft','heart'),
   L(az,'从前，这一句只敢请唐先生轻轻地念给我听。',yest),
   L(az,d.view===1?'看见旗的那天，您给陆师傅让了个位置。转眼，他又让给别人了。':'看见旗的那天，您搬来的那条凳子，好些人轮流站过。',zFace,'quiet','none'),
   L(az,'他家小囡学会写「中国」，就给她爹写信。门牌号换了，信封上头两个字没换。'),
   L(mf,'我娘寄来的信，头一行也是这么写的。',seeM,'soft','nod'),
   L(az,'那一天，我想喊，又没敢。今天我想当着大伙儿的面，念一遍。',zFace,'brave','nod')
  ],()=>{
   place(m,-4.637,-2.839,.851)
   together('把写着「中國」的窄板和她的黑板并在一起','她来念第一遍。',2.52,panels,u=>{
    stage.join(u)
    direct(mf,'brave','hold',[-2.862,1.53,-3.62],[-4.422,1.061+.346*u,-3.249])
    direct(az,'soft','support',[-1.846,1.71,-3.61],[.901,1.428,-3.139])
   },()=>{
    fx('wood')
    tell([
     L(az,'z-china',panels,'brave','none',()=>direct(az,'brave','none',[-1.23,1.556,-3.64])),
     L('末一排','中国，我爱你。',A([-1.658,1.521,2.94],[-1.65,1.47,-3.6],31)),
     L(mf,'唐先生，这回，我娘要是问起来，我就能把一整句念给她听。',A([-3.668,1.526,-1.62],[-4.591,1.398,-2.883],34),'soft','heart'),
     L(az,'角上这一小笔，我给你们留着。',A([1.033,1.509,-2.204],[.677,1.066,-3.593],29),'smile','nod')
    ],()=>{
     stage.join(0);place(z,-4.216,1.397,.12);place(m,-3.401,1.767,-1.732);place(s,1.67,-3.22,-.27)
     tell([
      L(th,'你眼睛这么好，当年在教室里，怎么天天说看不清？',near),
      L(sy,'从印刷所跑来，三条街。替你擦完黑板，只消两下。',null,'quiet','none'),
      L(sy,'我想跟你多待一会儿。',gaze,'soft','none'),
      L(th,'傻子。黑板背面也能写。我干吗天天等你来擦？',null,null,'none',()=>direct(sy,'smile','nod','lens'))
     ],lastRow)
    })
   },'wood')
  })
 }
 function lastRow(){
  walk('seat','退到末一排，替他看看字','这一次，他站在讲台上。',()=>{
   player.set(-.753,1.56,3.764);world.changeBoard('我 愛 你',d);fx('chalk')
   pointAt(s,player.toArray())
   tell([
    L(sy,d.spoke?'唐先生，那天说好明晚的。一直拖到今天。':'唐先生，你欠的那一课，我自己学会了。',seat,'soft','nod'),
    C(sy,'s-ask',[
     ['「看得清。沈印生，我爱你。」',()=>answer(true)],
     ['「太小了。再写一遍。」',()=>answer(false)]
    ],seat,'soft')
   ],null)
  },null,1.39)
 }
 function answer(clear){
  d.clear=clear
  if(clear){
   tell([L(th,'看得清。沈印生，我爱你。',seat,null,'none',()=>direct(sy,'soft','none',player.toArray())),L(sy,'我听见了。',A([-.21,1.65,3.616],[1.65,1.439,-3.223],11),'smile','nod')],leave)
  }else{
   world.changeBoard('');fx('erase')
   tell([L(sy,'……好。',seat,'soft','nod'),L(th,'再慢一点。')],()=>{
    const write=stage.showWords('我 愛 你',d)
    stage.chalkS.visible=true;place(s,.886,-3.062,-2.134)
    shootFilm([take(4.29,A([-.943,1.353,-.479],[-.711,1.387,-3.671],42,[-.694,1.582,-.234],[-.522,1.457,-3.68],43,4.22),null,u=>{
     write(u);s.position.x=-2.004+2.883*ease(u);s.userData.motion=u>.965?'idle':'walk'
     direct(sy,'soft','write',[-1.713+u*2.88,1.496,-3.666],[s.position.x+.204,1.436+.14*Math.sin(u*48),-3.548])
    },[.19,.47,.77,1.16,1.59,1.89,2.24,2.72,3.2,3.53,3.98].map(t=>[t,()=>fx('chalk')]))],()=>{
     stage.chalkS.visible=false;place(s,1.67,-3.22,-.27)
     tell([L(th,'这次，我也想跟你多待一会儿。',seat),L(sy,'我知道。再慢一点。',null,'soft','nod')],leave)
    })
   })
  }
 }
 function leave(){
  tell([L('营门　·　铃响','末一批，清点人数。请往前走。',seat,null,'none',null,'bell'),
   L(th,'下回还给我留个座。'),
   L(sy,'铅笔我替你放好。',A([-.424,1.54,3.347],[1.622,1.404,-3.241],11),'soft','nod')
  ],()=>walk('gate','随队伍走到营门','离开以前，听听身后的声音。',()=>{
   player.set(2.94,1.56,4.808)
   const way=A([2.93,1.44,4.206],[3.022,1.679,5.89],67)
   tell([L(sy,'唐先生！',way)],()=>{
    const end=A([2.93,1.591,4.8],[1.588,1.401,-3.221],23,[2.874,1.558,4.649],[1.677,1.435,-3.217],16,3.5)
    shootFilm([
     take(1.28,A([2.93,1.44,4.206],[3.022,1.679,5.89],67,[2.953,1.552,4.746],[-2.4,1.363,4.143],63,1.28)),
     take(1.73,A([2.954,1.552,4.746],[-2.4,1.363,4.143],63,[2.93,1.591,4.8],[1.588,1.401,-3.221],23,1.73),()=>{pointAt(s,player.toArray());direct(sy,'soft','reach',player.toArray())})
    ],()=>{
     together('抽出手巾，向他挥一挥','让末一排的人也看得清。',1.82,end,u=>{
      if(!stage.waving){stage.waving=true;world.wave(cam)}
      if(u>.39){s.userData.motion='wave';stage.hankie.visible=true}
      direct(sy,'smile','none',player.toArray())
     },()=>{
      fx('cloth')
      tell([L(th,'t-end',A([2.874,1.558,4.649],[1.677,1.435,-3.217],16),null,'none',()=>direct(sy,'smile','none',player.toArray()))],coda)
     },'cloth')
    })
   })
  },null,1.054))
 }
 function coda(){
  world.stow();stage.hankie.visible=false
  const p=stage.pencil,bench=A([-2.271,1.111,5.216],[-1.222,.641,4.58],45,[-2.102,.83,5.15],[-1.437,.512,4.597],36,3.354)
  place(s,-1.559,4.033,.42,'crouch')
  let pencil=u=>{
   const k=ease(clamp((u-.07)/.52))
   p.visible=true;p.position.set(-1.399-.113*k,.767-.28*k,4.357+.236*k)
   p.rotation.set(0,.1,-.825-.495*k)
   const pos=[p.position.x+.018,p.position.y+.027,p.position.z-.042]
   direct(sy,'soft','write',[-1.507,.481,4.589],pos,1-ease(clamp((u-.6)/.27)))
  }
  shootFilm([
   take(3.48,bench,null,pencil,[[1.973,()=>fx('page')],[2.05,()=>fx('click')]]),
   take(2.42,A([-1.89,.812,5.12],[-1.269,.487,4.591],38,[-1.943,.848,5.191],[-1.06,.525,4.581],43,2.38),()=>{s.visible=false}),
   take(2.63,A([-.758,1.441,3.966],[-.75,1.442,-3.68],31,[-.758,1.461,4.33],[-.75,1.465,-3.669],33,2.63))
  ],credits)
 }
 place(z,.933,3.52,-.72)
 tell([
  L('一九三九年秋　·　胶州路','营地开放分批参观。唐慧跟着慰问队，凭券入营。队伍里的人都走得很慢。',crowd),
  L(az,'唐先生，您别拽我袖口了。往前看，他拿粉笔的样子，倒跟您一模一样。',A([-.356,1.5,4.31],[.92,1.399,3.541],34),'soft','point',()=>{pointAt(z,[-.35,1.48,4.3]);direct(az,'smile','point',[1.67,1.48,-3.21],[1.049,1.184,3.106])})
 ],start)
}
function credits(){
 if(preview<0){finished=structuredClone(d);write(key+'.done',finished);write(key,null);save=null}
 change('credits');S.scene('credits')
 panel('credits',preview>=0?'选章试玩　/　终':'隔河有声　/　终',d.clear?'听见了':'再写一遍','<p>阿珍给小妹写回信。满福的娘在报纸上找上海。有人记得给迟到的人留一个座，有人在炮声里替陌生人举起一块黑板。</p><p>故事中的人名与遭遇出自虚构。1937 年，确有许多市民在苏州河南岸向四行仓库守军示警。守军撤入租界后被拘禁了四年多。</p><p><b>谨以此作，纪念四行仓库守军和支援他们的市民。</b></p><p>原创配乐《那头》　·　主题「我爱你」</p>',[['回到标题',menu],['史实与创作',history]])
}
