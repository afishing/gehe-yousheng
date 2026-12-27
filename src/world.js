/* 隔河有声 | 程序化布景。北向 -Z，西向 -X，演员脚底 y=0。 */
const RiverWorld=(()=>{
 const T=THREE,V=T.Vector3, PI=Math.PI, TAU=2*PI;
 let seed=3291;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),rr=(a,b)=>a+(b-a)*rand(),pick=a=>a[Math.floor(rand()*a.length)];
 const texs={},mats={},geo=new T.BoxGeometry(1,1,1),quad=new T.PlaneGeometry(1,1);
 function paint(w,h,draw){
  const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
 }
 function grain(c,w,h,k){
  let d=c.getImageData(0,0,w,h),a=d.data;
  for(let i=0;i<a.length;i+=4){let e=(rand()+rand()-1)*k;a[i]+=e;a[i+1]+=e;a[i+2]+=e}c.putImageData(d,0,0)
 }
 function texture(kind){
  if(texs[kind])return texs[kind];
  const t=paint(512,512,(c,w,h)=>{
   const wood=kind==='wood',brick=kind==='brick',tile=kind==='tile';
   c.fillStyle=wood?'#dab082':brick?'#a5826d':tile?'#bfb7ae':'#d7d1c6';c.fillRect(0,0,w,h)
   if(brick||tile){
    let u=brick?64:128,v=brick?28:128;
    for(let j=0;j<20;j++)for(let i=-1;i<5+(brick?4:0);i++){
     let x=i*u+(brick&&j%2?u/2:0);c.fillStyle=brick?pick(['#955741','#99523d','#af715a','#a35f48','#874633']):pick(['#c9bfb1','#ddd0c2','#d9cdbf','#beb8ae'])
     c.fillRect(x,j*v,u-3,v-3);c.fillStyle='#40251055';c.fillRect(x,j*v,u-2,2)
    }
   }
   for(let i=0;i<2400;i++){
    c.fillStyle=pick(['#2517090a','#ffffff0a','#412a1807','#1b191212']);
    let x=rr(-2,w),y=rr(-2,h);
    c.fillRect(x,y,wood?rr(3,180):rr(.3,8),wood?rr(.2,2):rr(1,42))
   }
   if(wood)for(let y=0;y<512;y+=86){
    c.fillStyle='#321e1488';c.fillRect(0,y,512,3);c.fillStyle='#fff7e2aa';c.fillRect(0,y+3,512,1)
    for(let x of [8,504]){c.beginPath();c.arc(x,y+15,2,0,TAU);c.fillStyle='#1f1810';c.fill()}
   }
   for(let j=0;j<160;j++){
    let x=rr(0,w),y=rr(0,h),r=rr(4,86),g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'#2c221620');g.addColorStop(1,'#2c221600');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
   }
   grain(c,w,h,wood?26:39)
  })
  t.wrapS=t.wrapT=T.RepeatWrapping;texs[kind]=t;return t
 }
 function blob(sharp=false){
  const key='blob'+sharp;
  return texs[key]||(texs[key]=paint(128,128,c=>{
   let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#fff');g.addColorStop(.24,sharp?'#ffffff44':'#ffffffcc');g.addColorStop(.62,sharp?'#ffffff10':'#ffffff51');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,128,128)
  }))
 }
 function sign(text,bg='#192925',ink='#fff2ca',ratio=3,detail=''){
  return paint(1024,Math.round(1024/ratio),(c,w,h)=>{
   c.fillStyle=bg;c.fillRect(0,0,w,h);for(let i=0;i<300;i++){c.fillStyle=i%2?'#ffffff05':'#0e120d08';c.fillRect(rr(-30,w),rr(0,h),rr(5,270),rr(1,10))}
   let size=Math.min(h*(detail?.6:.8),w/(text.length+.5));c.font='bold '+size+'px KaiTi,STKaiti,serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle=ink;c.fillText(text,w/2,h*(detail?.41:.52))
   if(detail){c.font=''+h*.16+'px KaiTi,serif';c.fillText(detail,w/2,h*.85)}
   grain(c,w,h,20)
  })
 }
 function boardTex(word,d,small=''){
  if(d?.diagram&&/牆|頂/.test(word))return RiverStage.diagram(paint,word,d);
  const t=sign(word,'#19332e','#fff6da',2.55,small),c=t.image.getContext('2d');
  if(d&&d.mark){let p=d.mark;c.lineWidth=7;c.strokeStyle='#ffdc99';c.lineJoin=c.lineCap='round';for(const line of p){c.beginPath();for(let [x,y] of line)c.lineTo(858+x*.74,274+y*.74);c.stroke()}}
  return t
 }
 function mat(color,kind=''){
  const key=color+'_'+kind;
  return mats[key]||(mats[key]=kind==='lit'?new T.MeshBasicMaterial({color}):new T.MeshLambertMaterial({color,map:kind?texture(kind):null}))
 }
 function stage(id,data,returning=false,dawn=false){
  seed=7480;
  let reply,noticeBoard,raised;let scene=new T.Scene(),rect,spawn,wall=[],actors=[],ticks=[],batch=new Map,owned=[],things={},lamps=[],enemies=[],glass=[],aid,board,emitter;
  scene.userData.dawn=dawn;
  const named={};
  const night=id==='escape',peace=id==='home'||id==='visit',indoors=id==='fort'||id==='home';
  const fog=night?0x273342:peace?0xc7b193:dawn?0xd4b9a2:0xaf9786;
  scene.background=new T.Color(fog);scene.fog=new T.FogExp2(fog,night?.031:id==='home'?.022:peace?.014:dawn?.0067:.009);
  function put(g,m,x,y,z,sx,sy,sz,ry=0,rx=0,rz=0){
   const o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.rotation.set(rx,ry,rz,'YXZ');
   if(!batch.has(m))batch.set(m,[]);batch.get(m).push(o);return o
  }
  function box(x,y,z,w,h,b,col,k='',ry=0,rx=0,rz=0){
   return put(geo,mat(col,k),x,y,z,w,h,b,ry,rx,rz)
  }
  function newmat(m){owned.push(m);return m}
  function face(x,y,z,w,h,tex,ry=0,lit=false){
   let m=newmat(new (lit?T.MeshBasicMaterial:T.MeshLambertMaterial)({map:tex,side:T.DoubleSide}));owned.push(tex)
   const o=new T.Mesh(quad,m);o.position.set(x,y,z);o.scale.set(w,h,1);o.rotation.y=ry;scene.add(o);return o
  }
  function changeBoard(word,d,small=''){
   const t=boardTex(word,d,small);owned.push(t);board.material.map=t;board.material.needsUpdate=true
  }
  function post(x,y,z,h,r,col,k='',n=9,rz=0){
   let g=cyl[n]||(cyl[n]=new T.CylinderGeometry(1,1,1,n));return put(g,mat(col,k),x,y,z,r,h,r,0,0,rz)
  }
  function rod(a,b,r,col,k=''){
   const u=new V(...a),v=new V(...b),p=u.clone().lerp(v,.5),o=post(p.x,p.y,p.z,u.distanceTo(v),r,col,k,6);
   o.quaternion.setFromUnitVectors(new V(0,1,0),v.sub(u).normalize());return o
  }
  function wire(a,b,dip=.45,col=0x251e19){
   let p=a;
   for(let i=1;i<=9;i++){let t=i/9,q=a.map((v,j)=>v+(b[j]-v)*t-(j===1?Math.sin(t*PI)*dip:0));rod(p,q,.017,col);p=q}
  }
  function shadow(x,z,w,b,y=.008){
   put(quad,ao,x,y,z,w,b,1,0,-PI/2)
  }
  function solid(x,z,w,b){wall.push([x-w*.5,x+w*.5,z-b*.5,z+b*.5])}
  function actor(kind,x,z,yaw=0,variant=0,action='idle',y=0){
   const a=RiverPeople.make(kind,variant);a.position.set(x,y,z);a.rotation.y=yaw;a.userData.motion=action;scene.add(a);actors.push(a);if(y===0)shadow(x,z,1.3,1);return a
  }
  function halo(x,y,z,s,color,opacity=.6,fire=false){
   const m=newmat(new T.SpriteMaterial({map:blob(true),color,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending}));
   let a=new T.Sprite(m);a.position.set(x,y,z);a.scale.setScalar(s);scene.add(a);if(fire)ticks.push(t=>m.opacity=opacity*(.84+.13*Math.sin(t*24+x)+.11*Math.sin(t*8)));return a
  }
  function light(x,y,z,p,d,col=0xffbc68){let l=new T.PointLight(col,p,d,1.75);l.position.set(x,y,z);scene.add(l);lamps.push(l);return l}
  function makeLamp(x,z,y,top=4){
   rod([x,y,z],[x,top,z],.018,0x211c14);post(x,y+.13,z,.16,.07,0x2a2924);post(x,y+.02,z,.045,.24,0x343930);
   post(x,y-.07,z,.14,.07,0xffe6a3,'lit');halo(x,y-.12,z,2.4,0xffae52,.65);light(x,y-.16,z,12,6)
  }
  function chalkboard(x,y,z,w,txt,sub='',mode=false,ry=0){
   let h=w/2.55;
   box(x,y,z,w+.17,h+.17,.115,0x976138,'wood',ry);box(x,y-h/2-.055,z,w+.21,.06,.33,0x9b7751,'wood',ry)
   board=face(x,y,z+.065*Math.cos(ry),w,h,boardTex(txt,mode?data:null,sub),ry,mode);
   for(let i=0;i<4;i++)box(x-w*.3+i*.13,y-h/2+.006,z+.115,.095,.03,.036,i===2?0xe9b16b:0xf8efe4,'',0,0,0)
   if(z>-5&&y>0){for(let dx of [-.35,.35]){box(x+dx*w,y/2,z,.085,y+.42,.09,0x735033,'wood');box(x+dx*w,.055,z,.16,.1,1,0x62462d,'wood')}}
  }
  scene.add(new T.HemisphereLight(night?0x9fbce8:0xfff3de,night?0x393542:0x9e8778,night?1.05:indoors?1.0:1.55))
  let sun=new T.DirectionalLight(night?0xc3deff:0xffde9d,night?1.17:peace?2.16:1.9);sun.position.set(id==='home'?-14:-15,12,id==='fort'?17:-9);scene.add(sun);
  sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);let r=night?29:17;Object.assign(sun.shadow.camera,{left:-r,right:r,top:r,bottom:-r,near:.1,far:78});sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.025;sun.shadow.bias=-.00032
  const sky=new T.Mesh(sphere,newmat(new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{top:{value:new T.Color(night?0x0c1421:peace?0x56777e:dawn?0x51819a:0x485b64)},low:{value:new T.Color(night?0x965340:peace?0xffdda5:dawn?0xffdfa6:0xffb375)}},vertexShader:'varying vec3 v; void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 top,low;varying vec3 v;void main(){vec3 p=normalize(v);float a=pow(max(0.,dot(p,normalize(vec3(-.6,.24,-1.)))),12.);vec3 c=mix(low,top,smoothstep(-.1,.64,p.y))+a*low*.54;gl_FragColor=vec4(c,1.);\\n#include <colorspace_fragment>\\n}'.replaceAll('\\n','\n')})));sky.scale.setScalar(176);scene.add(sky)
  function fire(x,y,z,s){
   if(window.RiverFX){(scene.userData.fxFire ||= []).push([x,y,z,s]);return}
   halo(x,y+s*.29,z,s*3,0xff6617,.95,true);
   const p=Array.from({length:7},()=>{let a=halo(x+rr(-.45,.45)*s,y,z,s,0xff771e,.95);return [a,rand()]})
   ticks.push(t=>p.forEach(([a,k])=>{let f=(t*1.12+k)%1;a.position.y=y+f*s;a.scale.set(s*(1.1-f),s*(2-f),1);a.material.opacity=1.2-f}))
  }
  function smoke(x,y,z,s){
   if(window.RiverFX){(scene.userData.fxSmoke ||= []).push([x,y,z,s]);return}
   for(let i=0;i<9;i++){
    let m=newmat(new T.SpriteMaterial({map:cloud(),color:pick([0x1e2326,0x383c3e,0x242c2d]),transparent:true,opacity:.8,depthWrite:false,fog:false}));
    let a=new T.Sprite(m);scene.add(a);let k=rand();
    ticks.push(t=>{let f=(i/9+t*.029)%1;a.position.set(x+s*(f*.86+Math.sin(k*14+t*.28)*.14),y+s*f*1.85,z+k*2);a.scale.setScalar(s*(.55+f*.75));m.opacity=.74*Math.sin(f*PI)**.54;m.rotation=t*.043+k*6})
   }
  }
  function crate(x,z,s=1,y=0,col=0x9e744f){
   box(x,y+s*.5,z,s,s,s,col,'wood')
   for(let d of [-1,1]){
    for(let e of [-1,1])box(x+d*s*.46,y+s*.51,z+e*s*.46,s*.105,s*1.04,s*.11,0x83562e,'wood');
    box(x,y+s*.5,z+d*s*.509,1.2*s,s*.085,s*.04,0xb78551,'wood',0,0,.73)
    box(x+d*s*.508,y+s*.5,z,s*.04,s*.085,s*1.2,0x976a41,'wood',0,.72)
   }
   shadow(x,z,s*2.15,s*2.15)
  }
  function sacks(x,z,n,rows,axis=0,y=0){
   for(let j=0;j<rows;j++)for(let i=0;i<n;i++){
    let u=(i-(n-1)*.5)*.81+(j%2)*.14;
    put(sack,mat(pick([0x998360,0xb39c71,0xab976f,0x8c7c62]),'stone'),x+u*Math.cos(axis),y+.138+j*.248,z+u*Math.sin(axis),.45,.158,.28,-axis+rr(-.06,.06),rr(-.06,.06),rr(-.04,.04))
   }
   shadow(x,z,axis?1.8:n+.8,axis?n+.8:1.8,y+.01)
  }
  function debris(x,z,w,b,n=85,y=0){
   for(let i=0;i<n;i++){
    let a=rr(.044,.27);box(x+rr(-w,w)/2,y+a*.13,z+rr(-b,b)/2,a,rr(.015,.07),a*.68,pick([0xa9a08c,0x62544c,0x77523e,0x3c3934]),'stone',rr(-3,3),rr(-.3,.3),rr(-.2,.2))
   }
  }
  function bench(x,z,w=2.3,b=.6,h=.78,papers=false){
   box(x,h,z,w,.085,b,0x996543,'wood');box(x,h-.13,z,w-.1,.22,b-.08,0x775037,'wood');
   for(let dx of [-1,1])for(let dz of [-1,1])box(x+dx*(w*.5-.105),h*.5,z+dz*(b*.5-.075),.07,h,.085,0x694029,'wood')
   if(papers)for(let j=0;j<3;j++){let off=(j-1)*w*.29;box(x+off,h+.055,z,.32,.022,.23,0xeccf9d,'',rr(-.19,.19));box(x+off,h+.073,z,.014,.015,.15,0x613721,'',rr(-.9,.9))}
   shadow(x,z,w*1.42,b*2.4);solid(x,z,w,b)
  }
  function mug(x,y,z,c=0xdbd6b8){
   const chipped=id==='home'&&x<-2.5
   function rim(t){
    const chip=chipped?Math.max(0,1-Math.abs(t-2.65)*3.95):0
    return [x+.073*Math.cos(t),y+.163-chip*.025,z+.073*Math.sin(t)]
   }
   post(x,y+.067,z,.134,.074,c,'',28)
   for(let j=0;j<52;j++){
    let t=j*TAU/52,u=rim(t),v=rim(t+TAU/52)
    rod(u,v,.0053,chipped&&Math.abs(t-2.6)<.24?0x643a2a:0x193e54)
    let top=(u[1]+v[1])*.5-y
    box(x+.071*Math.cos(t+.06),y+.066+top*.5,z+.071*Math.sin(t+.06),.011,top-.13,.005,c,'',-t-.06+PI*.5)
   }
   post(x,y+.135,z,.003,.069,0x644333,'',28)
   const h=new T.TorusGeometry(.046,.009,7,21,PI)
   owned.push(h);put(h,mat(c),x+.071,y+.086,z,1,1,1,0,0,-PI/2)
   post(x,y+.012,z,.008,.075,0x25445a,'',22)
   if(chipped){
    rod([x-.067,y+.151,z+.035],[x-.06,y+.121,z+.045],.0023,0x754133)
    rod([x-.06,y+.121,z+.045],[x-.054,y+.117,z+.053],.0022,0x754133)
   }
  }
  function windowAt(x,z,y,w,h){
   box(x,y,z,.046,h,w,0xffdb9c,'lit')
   for(let i=0;i<=6;i++)box(x+.044,y,z-w/2+w*i/6,.14,h+.09,i%3?.038:.098,0x4f3927,'wood')
   for(let i=0;i<=4;i++)box(x+.05,y-h/2+h*i/4,z,.15,i%4?.04:.12,w+.12,0x513924,'wood');
   box(x+.16,y-h*.5,z,.38,.1,w+.3,0x997350,'wood');halo(x+.15,y,z,4.6,0xffc674,.33)
  }


  function canal(cx,cz,ground){
   const water=new T.Mesh(quad,newmat(new T.ShaderMaterial({uniforms:{clock:{value:0},night:{value:night?1:0}},vertexShader:'varying vec3 p;void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',fragmentShader:`
    varying vec3 p; uniform float clock,night;
    float hash(vec2 p){return fract(sin(dot(p,vec2(437.8,28.09)))*7842.73);}
    float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.)),f.x),f.y);}
    void main(){vec2 a=p.xz*vec2(1.,9.);float n=noise(a+vec2(clock*.36,clock))*0.6+noise(a*2.7-clock)*.26+noise(a*.42+clock*.32)*.29;
     float sun=exp(-abs(p.x+14.+(n-.5)*8.)*.16);
     vec3 c=mix(vec3(.029,.068,.071),vec3(.39,.34,.23),n*n)+vec3(1.,.51,.18)*sun*smoothstep(.32,.84,n);
     c=mix(c,c*vec3(.13,.175,.24),night);gl_FragColor=vec4(c,1.);
     #include <colorspace_fragment>
    }`})))
   water.position.set(cx,ground-1.6,cz);water.scale.set(250,48,1);water.rotation.x=-PI/2;scene.add(water);ticks.push(t=>water.material.uniforms.clock.value=t)
   for(let j of [-1,1]){
    let z=cz+j*22;box(0,ground-1.55,z,200,3,2,0x665d54,'stone');box(0,ground,z,200,.22,2.1,0x948679,'stone');
    for(let i=-16;i<17;i++){post(i*4,ground-.76,z-j*1.25,2.6,.19,0x534135,'wood');post(i*4,ground+.23,z-j*1.25,.13,.21,0x342c28)}
   }
   for(let x of [-32,10,26,-15,56]){
    const z=cz+(x<0?14:-15),y=ground-1.38;
    box(x,y,z,8,.56,2,0x543d2f,'wood');box(x,y+.34,z,8.35,.17,2.24,0x352a25,'wood')
    for(let j of [-1,1])box(x+j*4.5,y+.28,z,1.4,.51,2,0x593e31,'wood',0,0,.4*j);
    box(x+.4,y+.95,z,4.6,1.25,1.75,0x846548,'wood');box(x+.4,y+1.6,z,5,.13,2.2,0x473b2c,'wood');
    for(let j of [-1,1])box(x+.4,y+1.06,z+j*.89,3.8,.61,.05,0x2d2724)
    rod([x-2.6,y,z],[x-2.6,y+5,z],.05,0x543825);wire([x-2.6,y+4.8,z],[x+3.4,y+.5,z])
   }
   const bx=44;box(bx,ground+.12,cz,8,.8,53,0x695f51,'stone')
   for(let dx of [-3.9,3.9]){
    box(bx+dx,ground+1.56,cz,.17,.22,52,0x443b33);
    for(let i=-25;i<=25;i+=2){box(bx+dx,ground+.86,cz+i,.17,1.4,.16,0x413b32);box(bx+dx,ground+1,cz+i+.96,.12,.1,2.23,0x403633,'',0,.52)}
   }
  }
  function city(z,y,wide=18){
   for(let i=-wide;i<=wide;i++){
    let h=rr(5,16),x=i*7.1,zz=z+rr(-3,3),col=pick([0x65554a,0x967660,0x777066,0x564f4b]);
    box(x,y+h/2,zz,7.23,h,7,col,'stone')
    box(x,y+h,zz,7.57,.48,7.36,0x483e38)
    if(i%3===0)post(x+2,h+y+2,zz,5,.42,0x59423b,'brick')
    let zl=zz-Math.sign(z)*3.54;
    for(let a=1;a<h-1;a+=3)for(let k=-2;k<=2;k+=2){
     box(x+k,y+a,zl,1.05,1.55,.09,rand()>.82?0xe8a056:0x282e2b,rand()>.88?'lit':'')
    }
   }
  }
  function warehouse(){
   for(let i=0;i<2;i++){
    let x=-5+i*30,z=-53;
    box(x,10.4,z-10,30,20.8,20,i?0xb3a38b:0xc2aa8d,'stone');
    for(let q=-14;q<=14;q+=4){
     box(x+q,10.6,z+.21,.68,21.2,.43,0xcabb9d,'stone');box(x+q,20.6,z+.47,.85,.66,.29,0x9f907c,'stone')
     for(let j=0;j<5;j++){
      if(q===14||q===-2&&j<2)continue;
      let y=j*4+2.42;
      box(x+q+2,y,z+.03,3.14,1.94,.18,0x252928)
      for(let f=-1;f<=1;f++)box(x+q+2+f*.79,y,z+.14,.056,1.92,.1,0x756957);
      box(x+q+2,y,z+.14,3.1,.066,.12,0x776451);
      box(x+q+2,y-.98,z+.19,3.41,.2,.39,0x897562,'stone')
      if(rand()>.74)box(x+q+2,y-.62,z+.34,3,.18,.1,0x76513b,'wood',0,0,rr(-.21,.17))
     }
    }
    box(x,20,z+.22,30,.19,.56,0x6a5a50);box(x,20.87,z,30.1,.34,1,0xccb091,'stone')
    box(x,3.54,z+.27,5.25,7.09,.75,0xcbb89a,'stone');box(x,2.34,z+.69,4.31,4.68,.22,0x443c32,'wood')
    box(x,21,z,6,2.25,1.15,0xc3ac8f,'stone')
    for(let j=0;j<66;j++){let s=rr(.032,.21);box(x+rr(-14,14),rr(1,19.5),z+.23,s,s*1.2,.04,0x655b50,'',0,0,rr(0,3))}
   }
   box(-23.8,1.1,-49,7.4,2.2,3.4,0xa05e3f,'brick');box(-23,1.38,-47.18,1.46,1.75,.3,0x49352c,'wood')
   box(-33,3,-54,8.7,6,5,0xa9a199,'stone');box(-33,6,-54,9.3,.52,5.5,0x594f4b,'stone')
   if(!returning&&!dawn)for(let i=0;i<3;i++ ){
    let a=actor('enemy',-23.4-i*1.21,-46.48-i*.14,1.28,i,'walk')
    ticks.push(t=>{a.position.x=-25.85-i*1.18+((t*.5+i*.15)%5.1)})
    actor('enemy',-33+i*1.2,-52.6,1.73,i,i===1?'crouch':'fire',6.26)
   }
   fire(-39,1,-49,5);smoke(-39,3,-50,21);smoke(-15,14,-67,22);smoke(21,8,-75,29);fire(31,2,-56,6)
   for(let x of [-28,-12,4,20,36]){
    post(x,4,-47,8,.12,0x3c3024);box(x,7.4,-47,.21,.17,2,0x32281f);for(let z of [-47.8,-47.1,-46.3])wire([x,7.46,z],[x+16,7.46,z],.8)
   }
  }
  function helmet(x,y,z,s){
   const o=new T.Group();scene.add(o);o.position.set(x,y,z);o.scale.setScalar(s)
   for(let [geom,col,h] of [[new T.SphereGeometry(.18,20,10,0,TAU,0,PI/2),0x6f7964,.01],[new T.CylinderGeometry(.173,.202,.065,20),0x565c4c,-.025],[new T.CylinderGeometry(.216,.216,.012,20),0x919079,-.055],[new T.CylinderGeometry(.023,.026,1.09,12),0x7d4a25,-.61]]){
    owned.push(geom);let m=new T.Mesh(geom,mat(col));m.position.y=h;o.add(m)
   }
   let start=null
   ticks.push(t=>{if(!o.visible)return;if(start===null)start=t
    const a=t-start,f=data.reply===1?Math.sin(Math.min(1,a/2.5)*Math.PI*4):.035*Math.sin(t*5)
    o.position.x=x+f*.42;o.position.y=y+.036*Math.cos(t*2)-Math.max(0,1-(t-start)*1.7)*.8;o.rotation.z=-f*.31
   });return o
  }
  function hankie(x,y,z,sz=1){
   const g=new T.PlaneGeometry(1,1,14,5),m=newmat(new T.MeshLambertMaterial({color:0xfffaeb,side:T.DoubleSide}));owned.push(g);
   let h=new T.Mesh(g,m);h.position.set(x,y,z);h.scale.set(sz,sz,sz);scene.add(h)
   const pos=g.attributes.position
   ticks.push(t=>{for(let j=0;j<pos.count;j++){let i=j%15/14,k=Math.floor(j/15)/5;pos.setXYZ(j,-.76*i,.28*i-k*(.048+i*.43)+.13*i*Math.sin(i*6+t*4),.15*i*Math.sin(i*9+t*5+k*.37))}pos.needsUpdate=true;g.computeVertexNormals()})
   return h
  }
  function room(){
   rect=[-4.9,4.9,-5.45,5.45];spawn=[.1,4.55,0];
   box(0,-.12,0,11,.24,12,0xb1845a,'wood');box(0,4.25,0,11,.3,12,0x765039,'wood');
   for(let j of [-1,1]){
    box(0,2,j*5.93,10.6,4.2,.38,0xc7b99f,'stone');box(0,.52,j*5.69,10.6,1.04,.2,0x53695a,'wood')
    box(j*5.34,2,0,.33,4.2,12,0xc2ae90,'stone');box(j*5.11,.5,0,.19,1,11.8,0x53695a,'wood')
   }
   for(let z of [-4,0,4]){
    box(0,3.98,z,10.4,.34,.2,0x382d24,'wood');windowAt(-5.12,z,2.18,2.72,2.32)
    light(-4.56,2.34,z,8.5,6,0xffd692)
    box(5.09,2,z,.24,4,.27,0x63442e,'wood')
   }
   chalkboard(0,2.04,-5.64,4.54,'夜　學','識 字 班　　逢 二 、 四 、 六')
   face(3.59,2.06,-5.7,1.2,1.84,sign('學','#dfceac','#533a2d',.65,''))
   for(let z of [-1.76,.36,2.46])for(let x of [-2.46,2.46]){
    bench(x,z,2.84,.71,.74,true);bench(x,z+.69,2.54,.36,.43)
   }
   bench(-3.16,-4.29,1.93,.84,.83,true);mug(-2.39,.88,-4.04);mug(-2.71,.88,-4.04)
   for(let i=0;i<5;i++)box(-3.73,.9+.046*i,-4.34,.4,.045,.27,0x514330,'wood',rr(-.3,.3))
   makeLamp(0,-2.14,3.15);makeLamp(0,2.21,3.15)
   // Stove beside the lost shoes, under the rear window.
   post(-4.37,.46,4.76,.91,.35,0x333630);post(-4.37,.88,4.76,.094,.395,0x25231e)
   post(-4.55,2.48,4.83,3.3,.086,0x282620)
   box(-4.03,.4,4.76,.062,.27,.39,0xf07739,'lit');halo(-3.96,.4,4.76,1.15,0xfd8935,.63,true)
   shadow(-4.37,4.76,1.34,1.34);solid(-4.37,4.76,.82,.83)
   for(let x of [-3.6,-3.31]){
    box(x,.04,4.76,.174,.046,.33,0xcebb95,'',rr(-.1,.1))
    box(x,.106,4.76,.175,.094,.319,0x292925,'wood')
    box(x,.151,4.8,.103,.015,.15,0x141718)
   }
   named.shen=actor('man',1.64,4.35,-1.7);solid(1.64,4.35,.41,.42)
   things.cups=[-2.52,1,-4.04];things.board=[0,2,-5.38];things.shen=[.21,1.4,4.34];things.seat=[-2.46,.86,2.55]
  }
  function bank(){
   rect=[-8.8,8.8,-2.93,5.65];spawn=[0,4.8,.085];
   canal(0,-26,0);city(-76,0);city(14,0);warehouse()
   box(0,-.225,10.2,196,.45,29,0x98887b,'tile');box(0,-.26,-60,200,.5,28,0x6d6154,'stone');
   for(let i=-20;i<=20;i+=2){box(i,.48,-3.6,.2,.96,.2,0x584635,'wood');box(i,1,-3.6,.24,.1,.24,0x433e38)}
   box(0,.8,-3.59,41,.12,.105,0x4c3d30,'wood')
   for(let x of [-9.55,9.55]){
    for(let z of [4,1,-2]){crate(x,z,1.33);crate(x+Math.sign(x)*1.39,z,1.3);crate(x,z,1.28,1.33)}
    post(x,3,2,6,.16,0x4a392b,'wood');box(x,5.8,2,.17,.17,2,0x423629);
    for(let z of [1.4,2.2,2.8])wire([x,5.91,z],[x+19.1,5.91,z],.9)
   }
   for(let i=0;i<14;i++){
    let x=pick([-1,1])*rr(10.43,18.3);actor('civilian',x,rr(-3.1,-.8),PI+rr(-.33,.33),i%5===1?i+1:i,i%3?'idle':'wave')
   }
   for(let i of [-7,-2.6,5.4,7.6]){actor('civilian',i,-2.71,PI+rr(-.3,.42),i===5.4?2:4,'wave');solid(i,-2.71,.42,.42)}
   if(returning||!dawn){
    raised=new T.Group();scene.add(raised);raised.position.set(2.55,returning?1.57:1.28,-1.49)
    let w=new T.Mesh(geo,mat(0x94613c,'wood'));w.scale.set(3.78,1.58,.12);raised.add(w)
    board=face(0,0,.065,3.62,1.42,boardTex(''));raised.add(board)
   }else chalkboard(2.55,1.48,-1.49,3.62,'上　海','')
   solid(2.55,-1.49,3.8,.48)
   named.zhen=actor('civilian',-.21,-2.36,.1,1)
   bench(-5.1,-2.22,1.4,.65,.95)
   for(let x of [-5.25,-5]){rod([x,1.17,-2],[x,1.29,-2.49],.096,0x302a22);rod([x,1.27,-2.39],[x,1.31,-2.5],.129,0x57431e)}
   crate(6.7,3.5,1.16);solid(6.7,3.5,1.2,1.2);
   mug(6.46,1.18,3.56)
   box(6.91,1.175,3.45,.55,.013,.59,0x9e794e,'wood',.09)
   const cake=new T.TorusGeometry(.096,.073,10,26);owned.push(cake)
   for(let i=0;i<6;i++){
    let x=6.9+Math.sin(i*9)*.024,z=3.45+Math.sin(i*18)*.019
    put(cake,mat(i%2?0xd29044:0xe6a45e,'stone'),x,1.2+i*.046,z,1,1,.32,.1*i,PI/2)
    for(let j=0;j<14;j++)put(sack,mat(0xe4b671),x+Math.sin(j*3.23)*.102,1.223+i*.046,z+Math.cos(j*3.23)*.102,.003,.0015,.008,j)
   }
   if(returning){
    noticeBoard=helmet(-9,6.37,-52.38,.95)
    changeBoard(data.intel?'灰 頂':'紅 牆',data)
   }
   things.bin=[-5.1,1.35,-2.22];things.board=[2.55,1.55,returning?-1.49:-.58];things.zhen=[-.21,1.44,-2.36];things.food=[6.7,1.42,3.5];
  }


  function fort(){
   rect=[-7.34,6.63,-6.14,5.19];spawn=[.3,1.08,-PI];
   box(0,-.32,0,16,.64,12,0x92887c,'tile');box(0,4.42,0,16,.45,13,0x6a6255,'stone')
   for(let z of [-5.91,-.76,5.88]){
    box(0,3.98,z,16,.59,.56,0x8c8172,'stone')
    for(let x of [-7.93,-1.9,6.98]){
     box(x,2,z,.69,4.15,.66,0x968b76,'stone');box(x,3.64,z,1.12,.46,1.1,0x7d7365,'stone');box(x,.5,z,.73,1,.71,0x635543,'stone')
     shadow(x,z,2.4,2.4);solid(x,z,.73,.71)
    }
   }
   box(0,1.98,-6.36,16,4.18,.44,0x8b7b67,'brick');box(7.52,2,0,.54,4.1,13,0x756557,'stone')
   for(let x of [-5.36,4.62])box(x,2,5.9,5.1,4.1,.42,0x8e7c68,'brick')
   box(0,3.71,5.92,16,1.1,.43,0x6d6053,'stone');box(0,.39,5.91,16,.78,.42,0x85745f,'stone')
   sacks(-.36,5.53,6,3);box(.6,2.1,5.94,.09,2.78,.09,0x393127)
   box(-8,3.84,0,.43,.45,12,0x6c5a48,'stone')
   for(let z of [-3.34,2.47]){
    sacks(-7.91,z,6,3,PI/2);debris(-7.4,z,1,4.6,32)
    for(let i=0;i<12;i++){
     let f=rr(.11,.7);box(-8,3.78-f/2,z+rr(-2.2,2.2),.53,f,.43,0x655346,'brick',rr(-.2,.2),rr(-.35,.35))
    }
   }
   box(-26,-2.36,0,36,.55,29,0x897560,'stone')
   box(-28,.1,-11,48,8.75,3.51,0x83452f,'brick')
   box(-29,.1,9.5,50,5.69,3.51,0x594a40,'stone')
   for(let i=0;i<13;i++){
    let x=-11-2.61*i;box(x,rr(.1,2.7),-9.17,1.44,2.51,.18,0x2b2826);box(x,-.45,7.63,1.56,2.71,.19,0x251f1b);
    box(x,-.68,7.5,.1,3.42,.21,0x48342c);box(x,rr(2.94,4.26),-10,2.68,2,2.2,0x865642,'brick')
   }
   for(let i=0;i<4;i++){
    let h=rr(6.7,12.4);box(-35+i*.21,h/2-2.12,-4.9+i*3.25,4,h,3.4,0x754836,'brick')
    box(-34.9+i*.21,h-2.16,-4.9+i*3.25,4.65,.35,3.5,0xa48b6a,'stone')
    for(let n=0;n<3;n++)box(-32.8+i*.21,n*2.39-1,-4.9+i*3.25,.25,1.6,1.3,0x282222)
    box(-32.8,rr(.4,2.18),-4.9+i*3.25,.25,2.12,1.95,0x2e2925)
   }
   box(-20,-1.52,-6.8,10,1.36,.71,0x9c533c,'brick')
   box(-23,-1.72,4.18,17,.69,6.12,0x72685a,'stone')
   box(-14.6,-1.17,4.38,.29,.49,6.38,0x5c5145,'stone')
   for(let j=0;j<13;j++){
    const x=-12-j*1.52
    box(x,.98,7.44,.14,4.6,.21,0x574b42,'stone')
    box(x,-.64,7.38,1.54,.1,.33,0x65594b,'stone')
    box(x,.13,-9.1,.12,4.9,.26,0x725441,'stone')
    box(x,2.52,-9,1.54,.18,.28,0x9c7d61,'stone')
    if(j%3===0)wire([x,2.83,7.62],[x-.96,3.95,-9.25],rr(.94,2.1))
   }
   box(-23,2.95,7.51,25,.2,.44,0x574e46,'stone')
   for(let i=0;i<80;i++){
    const x=rr(-31,-10),s=rr(.08,.51)
    box(x,-1.37,rr(5.3,7.6),s,s*.76,s*.61,0x716356,'stone',rr(-3,3),rr(-1,1))
    box(x,-2,rr(-7.3,-5.7),s,s*.68,s*.61,0x794634,'brick',rr(-3,3),rr(-1,1))
   }
   for(let i=0;i<5;i++){
    crate(-12-i*3.4,-.79,rr(.8,1.47),-2.07);crate(-17-i*3.22,-7.3,1,-2.07);
    rod([-11-i*4,2,-9.6],[-10-i*4,4,-8.4],.08,0x433524)
   }
   debris(-20,0,22,17,200,-2);fire(-29,-1.7,-.71,4);fire(-14,-1.7,6.9,2.6);smoke(-27,.5,-4,9);smoke(-20,2,6,13)
   canal(0,34,-4);box(0,-4.41,59,160,.8,10,0x776a5d,'stone');city(68,-4)
   for(let i=0;i<16;i++)actor('civilian',i*1.67-12+rr(-.48,.55),56.9+rr(0,1.8),PI+rr(-.32,.19),i%5===1?i+1:i,i%3?'idle':'wave',-4)
   chalkboard(.28,-1.37,55.8,5.9,data.intel?'灰 頂':'紅 牆','',true,PI)
   for(let x of [-1.6,2.24]){rod([x,-3,55.94],[x,-1.37,55.94],.072,0x614529);actor('civilian',x,56.07,PI,x<0?2:4,'wave',-4)}
   actor('woman',-2.95,56.1,PI,1,'wave',-4)
   hankie(-2.6,-.19,55.68,1.2)
   reply=helmet(-.24,1.55,5.23,.86);reply.visible=false
   for(let [x,z,n] of [[5.24,-3.3,3],[5.19,3.6,2],[-4.3,-5.24,2],[5.47,.03,2],[2,-5.46,2]]){
    for(let j=0;j<n;j++)crate(x,z,1.21,j*1.21);solid(x,z,1.25,1.25)
   }
   bench(3.47,3.68,1.7,.74,.85);mug(3.74,.91,3.72)
   box(3.22,1.06,3.72,.46,.3,.28,0xb89c75,'wood');box(3.22,1.06,3.56,.071,.22,.02,0xa73529);box(3.22,1.06,3.56,.22,.072,.02,0xa73529)
   makeLamp(1,-2,3.16,4.2);light(-6,2.14,.28,8,7,0xffb271);light(.5,2,5.22,10,6)
   debris(-4.2,0,6,11,92)
   aid=actor('ally',-3.68,2.92,1.82,1);things.aid=[-3.68,1.47,2.92];things.board=[.11,1.52,5.26];things.place=[-6.57,1.01,2.55];things.box=[3.24,1.26,3.71]
   for(let j=0;j<6;j++){
    let a=actor('enemy',-30,-2,PI/2,j,'walk',-2);a.visible=false;
    const flash=halo(-31,0,0,2.7,0xff9928,1);flash.visible=false;
    enemies.push({a,flash})
   }
  }
  function escape(){
   rect=[-14.4,16.9,-2.61,3.76];spawn=[-13.59,1.19,-PI/2]
   box(0,-.24,0,72,.48,18,0x827b76,'tile')
   for(let x of [-23,-14,-5,4,14,24]){
    box(x,9,-7.14,9,18,7.7,0x7b6555,'stone')
    for(let i=0;i<5;i++)for(let dx of [-3,0,3])box(x+dx,2+i*3.41,-3.21,1.87,1.97,.24,i===0?0x242126:0x1d2123)
    box(x,4,-3.17,9.1,.22,.27,0x514b44);box(x+4,6,-3.08,.32,16,.52,0x4f4b45,'stone')
   }
   canal(0,29,0);city(60,0)
   for(let i of [-11,-3,5,13]){
    sacks(i,-1.62,4,5);solid(i,-1.62,3.25,.53)
    crate(i-1,3.33,1.44);solid(i-1,3.33,1.44,1.44);crate(i-1,3.33,1.36,1.44)
    post(i-2,2.75,4.86,5.5,.09,0x242021);wire([i-2,5.35,4.86],[i+6,5.35,4.86])
    for(let j=0;j<4;j++)box(i+.08*j,.01,-.74,.052,.02,1.11,0x977846,'',1.57)
   }
   for(let i of [-18,-8,2,14]){fire(i,0,5.4,2);smoke(i,.35,5.4,6)}
   light(-11.8,2.44,1.8,9,6,0xffd5a2);light(-8,1.45,3.63,11,9,0xff8a35);light(2,1.45,3.63,14,9,0xff8a35);light(14,2.2,2,18,8);debris(0,0,36,6,166)
   face(17.31,2,1.14,2.72,.85,sign('銀 行','#73502b','#ffeba2',3),-PI/2,true);
   box(18,1.56,1,1,3.17,5,0x443933,'wood');named.guard=actor('ally',16.43,2.58,-PI/2,3,'wave')
   aid=actor('ally',-9.64,.15,-PI/2,1,'crouch');things.aid=[-9.64,1,.15];things.end=[16,1.57,1.06]
   emitter=light(0,3.19,0,.1,22,0xff9a52)
  }
  function visit(){
   rect=[-5.8,5.8,-5.29,5.41];spawn=[.45,4.74,.04]
   box(0,-.12,0,52,.24,53,0xab9d80,'stone')
   for(let j of [-1,1]){
    box(0,1.66,j*7.55,19,3.32,2.46,0x98724e,'wood');box(0,3.44,j*7.52,19.5,.23,4.8,0x534b43,'tile',0,-.12*j)
    for(let k=-8;k<9;k+=2){
     box(k,1.86,j*6.28,1.46,1.3,.14,0x363733);box(k,1.91,j*6.14,.052,1.31,.1,0x8a6e4a)
     post(k+1,1.74,j*6.07,3.48,.06,0x704627)
    }
    for(let i=-16;i<=15;i+=3){post(j*6.8,1.48,i,3,.066,0x473d36);rod([j*6.8,2.9,i],[j*7.22,3.37,i],.038,0x302a21)}
    for(let i=0;i<13;i++)rod([j*6.8,.12+i*.227,-16],[j*6.8,.12+i*.227,16],.011,0x5c5148)
    for(let i=0;i<24;i++)rod([j*6.8,.08,i-14],[j*6.8,2.93,i-12.5],.009,0x4d483e)
   }
   city(-46,0,7);city(43,0,6)
   light(1.64,2.16,-1.78,2.22,4.5,0xffcb98);for(let x of [-4.6,4.6]){bench(x,2.6,1.73,.72,.76);bench(x,-.6,1.73,.72,.76,true);actor('worker',x,-1.32,.2,x>0?2:3)
    for(let i=0;i<6;i++){
      let u=x-.67+i*.248,y=.84+i*.003
      let knit=i===2||i===3?0xffe6bf:i===4||i===5?0x727265:0xb1a991
      box(u,y,2.525,.101,.027,.297,knit,'stone')
      put(sack,mat(knit,'stone'),u,y,2.671,.054,.016,.063)
      box(u+.048,y,2.68,.112,.026,.097,knit,'stone')
      put(sack,mat(knit,'stone'),u+.103,y,2.681,i===2||i===3?.073:.049,.017,.05)
      for(let j=0;j<17;j++)box(u-.051+j*.0064,y+.003,2.395,.005,.033,.059,knit,'stone')
      for(let a of [-1,1])box(u,y+.014,2.455+a*.01,.102,.003,.006,0x625e4f)
      for(let a=0;a<8;a++)box(u+.096,y+.015,2.645+a*.01,.005,.004,.004,0x9f8463)
    }
   }
   for(let x of [-2.7,2.7]){wire([x-1.6,2.39,-5.53],[x+1.6,2.39,-5.53],.18);for(let i=0;i<6;i++)box(x-1+i*.36,2.02,-5.53,.28,.59,.029,i%2?0xb5b7aa:0xede6cb,'',0,0,.085)}
   chalkboard(-.75,1.53,-3.68,3.51,'姓　名');solid(-.75,-3.68,3.58,.51);
   aid=actor('camp',1.67,-3.22,-.27);solid(1.67,-3.22,.43,.42);named.zhen=actor('civilian',.93,3.63,-.69,1);named.manfu=actor('worker',-3.13,-2.87,.76,1)
   things.aid=[1.67,1.48,-3.22];things.socks=[-4.63,.93,2.59];things.board=[-.75,1.57,-3.68];things.seat=[-.75,1,3.92]
  }
  ;({home:room,bank,fort,escape,visit})[id]()
  const extra=RiverStage.mount({id,scene,dawn,returning,named,things,aid,board,raised,actor,mat,geo,quad,face,owned,paint,sign,box,rod,light,post,shadow,ticks,solid,sun,hankie,changeBoard,data});
  let particles=new T.BufferGeometry(),pts=[],rgb=[];
  for(let i=0;i<330;i++){
   pts.push(rr(-11,11),rr(-.22,6),rr(-8,8));rgb.push(1,peace?.87:rr(.35,.8),peace?.66:.24)
  }
  particles.setAttribute('position',new T.Float32BufferAttribute(pts,3));particles.setAttribute('color',new T.Float32BufferAttribute(rgb,3));owned.push(particles)
  let ash=new T.Points(particles,newmat(new T.PointsMaterial({vertexColors:true,size:peace?.019:.036,opacity:peace?.32:.64,map:blob(),blending:T.AdditiveBlending,transparent:true,depthWrite:false})));scene.add(ash)
  ticks.push(t=>{let a=particles.attributes.position;for(let i=0;i<a.count;i++){a.setY(i,((pts[i*3+1]+t*(.09+i%6*.043))%6));a.setX(i,pts[i*3]+.65*Math.sin(i+t*.53))}a.needsUpdate=true})
  // Combine static surfaces per material, preserving metre-scale grain.
  for(let [m,list] of batch){
   let p=[],n=[],uv=[],ix=[],v=new V,q=new T.Matrix3;
   for(let a of list){
    a.updateMatrix();q.getNormalMatrix(a.matrix);let {position:P,normal:N,uv:U}=a.geometry.attributes,index=a.geometry.index,j=p.length/3
    for(let i=0;i<P.count;i++){
     v.fromBufferAttribute(P,i).applyMatrix4(a.matrix);p.push(v.x,v.y,v.z)
     v.fromBufferAttribute(N,i);let w=Math.abs(v.x)>.7?a.scale.z:a.scale.x,h=Math.abs(v.y)>.7?a.scale.z:a.scale.y;v.applyNormalMatrix(q);n.push(v.x,v.y,v.z)
     let div=m.map===texs.wood?2.45:3.74;uv.push(U.getX(i)*(m===ao?1:Math.max(.19,w/div)),U.getY(i)*(m===ao?1:Math.max(.19,h/div)))
    }
    for(let i=0;i<(index?index.count:P.count);i++)ix.push(j+(index?index.getX(i):i))
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);owned.push(g)
   const o=new T.Mesh(g,m);o.receiveShadow=true;o.castShadow=m!==ao&&!m.isMeshBasicMaterial;scene.add(o)
  }
  batch.clear();
  let waveCloth
  return {extra,named,raised,reply,noticeBoard,lower(u=1){raised.position.y=1.57-1.42*u;raised.rotation.x=-1.52*u},
   wave(cam){waveCloth=hankie(.19,-.108,-.7,.124);cam.add(waveCloth);ticks.push(t=>{waveCloth.position.x=.147+Math.sin(t*4.2)*.021;waveCloth.rotation.z=Math.sin(t*5)*.46;waveCloth.position.y=-.035+Math.sin(t*3.2)*.015})},
   stow(){if(waveCloth)waveCloth.visible=false},
   postReply(){reply.visible=true},scene,rect,spawn,wall,things,actors,aid,enemies,emitter,changeBoard,sun,board,
   update(t){for(let fn of ticks)fn(t);actors.forEach((a,i)=>{if(a.visible)RiverPeople.pose(a,t+i*.39,a.userData.motion)})},
   dispose(){extra.dispose?.();actors.forEach(a=>RiverPeople.release?.(a));waveCloth?.removeFromParent();owned.forEach(k=>k.dispose());sun.shadow.dispose()}
  }
 }
 const sphere=new T.SphereGeometry(1,24,16),sack=new T.SphereGeometry(1,10,7),cyl={},ao=new T.MeshBasicMaterial({map:blob(),color:0x130c07,transparent:true,depthWrite:false,opacity:.58})
 function cloud(){return texs.cloud||(texs.cloud=paint(192,192,c=>{for(let i=0;i<105;i++){
  let a=rand()*TAU,r=rr(0,59),x=96+Math.cos(a)*r,y=96+Math.sin(a)*r,R=rr(16,39),g=c.createRadialGradient(x,y,0,x,y,R);g.addColorStop(0,'#ffffff9c');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(x-R,y-R,2*R,2*R)
 }}))}
 return {stage,blob}
})()
