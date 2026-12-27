/* 隔河有声 | 人物与持枪。全部形体、肌理和动作由本文件生成，单位为米。 */
(function(T){
'use strict';
const PI=Math.PI, TAU=2*PI, V=(...a)=>new T.Vector3(...a), Y=V(0,1,0), DOWN=V(0,-1,0);
const cache=new Map(), tint=new Map();
const matte=new T.MeshStandardMaterial({vertexColors:true,roughness:.89,flatShading:true});
const steel=new T.MeshStandardMaterial({vertexColors:true,metalness:.45,roughness:.34});
function child(parent,x=0,y=0,z=0){
  const g=new T.Group(); g.position.set(x,y,z); if(parent)parent.add(g);return g;
}
// Bake all details on each rigid part into a single draw.
function build(parent,key,draw,material=matte){
  let geo=cache.get(key);
  if(!geo){
    const p=[],colors=[],norm=[],ix=[];
    function add(shape,c,pos,q){
      const a=shape.attributes.position,n=shape.attributes.normal, id=shape.index,base=p.length/3;
      if(!tint.has(c))tint.set(c,new T.Color(c));
      const col=tint.get(c), v=V();
      for(let i=0;i<a.count;i++){
        v.fromBufferAttribute(a,i); if(q)v.applyQuaternion(q); v.add(pos);
        p.push(v.x,v.y,v.z); colors.push(col.r,col.g,col.b);
        v.fromBufferAttribute(n,i); if(q)v.applyQuaternion(q); norm.push(v.x,v.y,v.z);
      }
      for(let i=0;i<(id?id.count:a.count);i++)ix.push(base+(id?id.getX(i):i));
      shape.dispose();
    }
    const rot=(r)=>r&&new T.Quaternion().setFromEuler(new T.Euler(...r));
    function box(c,x,y,z,w,h,d,r){add(new T.BoxGeometry(w,h,d),c,V(x,y,z),rot(r));}
    function oval(c,x,y,z,w,h,d,r,n=9){
      add(new T.SphereGeometry(1,n,Math.max(4,Math.floor(n*.62))).scale(w,h,d),c,V(x,y,z),rot(r));
    }
    function rod(c,a,b,r,r2=r,n=7){
      const v=V(...a),u=V(...b),dir=u.clone().sub(v);
      add(new T.CylinderGeometry(r2,r,dir.length(),n),c,v.add(u).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(Y,dir.normalize()));
    }
    // Sections in ascending Y: height, half width, half depth, forward offset, lateral offset.
    function loft(c,sections,n=12){
      const pts=[],idx=[];
      sections.forEach(([y,w,d,z=0,x=0],j)=>{
        for(let i=0;i<n;i++){
          const a=TAU*(i+.5)/n;
          pts.push(x+w*Math.sin(a),y,z+d*Math.cos(a));
          const u=j*n+i,v=j*n+(i+1)%n;
          if(j)idx.push(u-n,v-n,u,v-n,v,u);
        }
      });
      const e=(sections.length-1)*n;
      for(let i=1;i<n-1;i++)idx.push(0,i+1,i,e,e+i,e+i+1);
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(idx);g.computeVertexNormals();
      add(g,c,V());
    }
    function ring(c,x,y,z,r,wire,rx=0,ry=0){
      add(new T.TorusGeometry(r,wire,5,20),c,V(x,y,z),rot([rx,ry,0]));
    }
    function cord(c,points,r,n){
      const thread=new T.CatmullRomCurve3(points.map(x=>V(...x)));
      add(new T.TubeGeometry(thread,n,r,5,false),c,V());
    }
    draw({box,oval,rod,loft,ring,cord});
    geo=new T.BufferGeometry();
    for(const [k,a] of [['position',p],['normal',norm],['color',colors]])geo.setAttribute(k,new T.Float32BufferAttribute(a,3));
    geo.setIndex(ix);geo.computeBoundingSphere();cache.set(key,geo);
  }
  const m=new T.Mesh(geo,material);m.castShadow=true;m.receiveShadow=true;m.name=key;parent.add(m);return m;
}
const brass=0xb08a4d, leather=0x5c362a, dark=0x372924, black=0x211c1b, shirt=0xdfd5bd;
const clamp=T.MathUtils.clamp;
const mix=T.MathUtils.lerp;
const skinMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.86});
const featuresMat=new T.MeshLambertMaterial({vertexColors:true});
const contours=new Map(),restFaces=new Map();
let sequence=0;

// Cross sections are measured relative to the eye line. The front is flatter across
// the eyes and narrows again at the cheekbone and chin. Facial ribbons follow it.
function makeContour(key,opt){
  if(contours.has(key)) return contours.get(key);
  const {woman,manfu,azhen,hero,skin}=opt;
  const w=manfu?1.046:azhen?1.015:woman?.964:hero?.982:1;
  const chin=manfu?.97:azhen?.92:woman?.945:hero?1.025:1;
  const rows=[
    [-.105,.014,.063,.002],[-.101,.031,.077,-.022],[-.089,.049,.085,-.037],
    [-.072,.065,.089,-.052],[-.058,.072,.089,-.060],[-.046,.076,.091,-.065],
    [-.033,.080,.090,-.069],[-.018,.085,.092,-.075],[-.007,.087,.092,-.079],
    [ .003,.088,.090,-.083],[.020,.089,.092,-.087],[.037,.09,.093,-.092],
    [ .057,.089,.089,-.096],[.08,.085,.083,-.093],[.102,.074,.071,-.081],
    [ .123,.055,.048,-.062],[.136,.032,.030,-.04],[.139,.001,-.002,-.006]
  ].map(([y,r,f,b])=>[y<0?y*chin:y,r*w*(azhen&&y<-.048?1.044:1),f,b]);
  function depth(x,y){
    let a=0;
    for(;a<rows.length-2&&rows[a+1][0]<y;a++){}
    const r=rows[a],s=rows[a+1],k=clamp((y-r[0])/(s[0]-r[0]),0,1);
    const width=mix(r[1],s[1],k),front=mix(r[2],s[2],k),mid=(front+mix(r[3],s[3],k))/2;
    return mid+(front-mid)*Math.pow(Math.max(.001,1-(x/width)**2),.414);
  }
  const p=[],col=[],idx=[],base=new T.Color(skin);
  const add=(x,y,z,shade)=>{
    p.push(x,y,z);col.push(shade.r,shade.g,shade.b);
  };
  const n=28;
  rows.forEach(([y,r,f,b],j)=>{
    for(let i=0;i<n;i++){
      const a=i*TAU/n,x=r*Math.sin(a),z=Math.cos(a)>=0?depth(x,y):((f+b)+(f-b)*Math.cos(a))*.5;
      const blush=z>0?Math.exp(-((Math.abs(x)-.049)**2/.00046+(y+.024)**2/.00032)):0;
      const shadow=clamp((-y-.044)/.064,0,1)*(woman?.07:hero?.23:.175);
      const eye=z>0?Math.exp(-((Math.abs(x)-.036)**2/.00032+(y-.002)**2/.00011)):0;
      const c=base.clone().lerp(new T.Color(woman?0xd0795e:0xb66d55),blush*(woman?.45:.31));
      c.multiplyScalar(1-shadow-eye*.21);
      add(x,y,z,c);
      if(j){const u=j*n+i,v=j*n+(i+1)%n;idx.push(u-n,v-n,u,v-n,v,u)}
    }
  });
  const last=(rows.length-1)*n;
  for(let i=1;i<n-1;i++)idx.push(0,i+1,i,last,last+i,last+i+1);
  // The nose bridge and alae feather into the skin without separated spheres.
  const nose=[[-.037,.009,.0001],[-.035,.014,.004],[-.031,.016,.011],
    [-.026,.015,.020],[-.021,.013,.021],[-.012,.011,.015],
    [.002,.010,.009],[.017,.010,.002],[.028,.009,.0001]];
  const step=12;
  nose.forEach(([y,r,h],j)=>{
    for(let i=0;i<=step;i++){
      const u=i/step*2-1,x=u*r*(manfu?1.11:1),dy=y<0?y*chin:y;
      const wings=Math.exp(-((Math.abs(u)-.673)**2/.077+(y+.029)**2/.000014));
      const z=depth(x,dy)+h*Math.pow(1-u*u,1.52)*(woman?.78:1)+.0039*wings-.00049;
      const v=p.length/3,shade=base.clone().multiplyScalar(y<-.03?.93:1.01);
      add(x,dy,z,shade);
      if(i&&j)idx.push(v-step-2,v-step-1,v-1,v-1,v-step-1,v);
    }
  });
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();
  // Soften the seam around the bridge where the nose fans into the cheeks.
  const normals=g.attributes.normal;
  for(let i=rows.length*n;i<normals.count;i++){
    const r=(i-rows.length*n)%(step+1),j=Math.floor((i-rows.length*n)/(step+1));
    const f=r===0||r===step||j===0||j===nose.length-1?.78:.22;
    const nrm=V().fromBufferAttribute(normals,i).lerp(V(0,0,1),f).normalize();
    normals.setXYZ(i,nrm.x,nrm.y,nrm.z);
  }
  g.computeBoundingSphere();
  const contour={skin:g,depth,w,chin};
  contours.set(key,contour);return contour;
}

// One mesh for all changing features. Base faces are shared by distant extras.
// Only an actively directed actor takes a private position buffer.
function facialFeatures(rig,geometry,blink=0,horiz=0,vert=0,open=0,purse=0){
  const {hero,woman,manfu,azhen,contour}=rig;
  const {depth,chin,w}=contour;
  const mood=rig.feel;
  const smile=mood.smile+.27*mood.soft,soft=mood.soft,sad=mood.sad,brave=mood.brave,fear=mood.fear;
  const first=!geometry,p=first?[]:geometry.attributes.position.array,c=[],norm=[],ix=[];
  let k=0;
  const put=(x,y,bias,color)=>{
    const z=depth(x,y)+bias;
    p[k++]=x;p[k++]=y;p[k++]=z;
    if(first){
      if(!tint.has(color))tint.set(color,new T.Color(color));
      const v=tint.get(color);c.push(v.r,v.g,v.b);
      const len=Math.hypot(x*10.4,y*3.1,1);
      norm.push(x*10.4/len,y*3.1/len,1/len);
    }
  };
  // Stack a strip from lower to upper edge; correct winding for both eyes.
  function pair(i,s,x,bottom,top,d,col,high=col){
    if(first&&i){
      const a=k/3,b=a-2;
      if(s>0)ix.push(b,a,b+1,b+1,a,a+1);else ix.push(b,b+1,a,b+1,a+1,a);
    }
    put(x,bottom,d,col);put(x,top,d,high);
  }
  const closure=1-clamp(blink,0,1);
  const height=(woman?.0125:manfu?.0118:.0114)*closure*(1+fear*.34-sad*.09-smile*.21-brave*.16-soft*.07);
  for(const s of [-1,1]){
    const width=(azhen?.018:woman?.0186:hero?.0176:.0179),xc=.0345*w;
    const slant=woman?.0016:manfu?-.0003:.00055;
    const lookx=clamp(horiz,-1,1)*.0085*s;
    const looky=clamp(vert,-1,1)*.004;
    const mid=u=>.0005+slant*u+smile*.0024*(1+u*.48)-sad*.0018*u-.00135*blink;
    const bottom=u=>mid(u)-height*.415*(1-u*u);
    const top=u=>mid(u)+height*.585*(1-u*u);
    const lash=woman?0x372022:0x432820;
    const skinShadow=woman?0xb57259:0xa36148;
    // Lid undercolour, whites, dark limbus, brown iris, pupil, glint.
    for(let i=0;i<=12;i++){
      const u=i/6-1,x=s*(xc+u*width),r=1-u*u;
      pair(i,s,x,bottom(u)-.0024*r,top(u)+.0023*r,.00136,skinShadow,0x985442);
    }
    for(let i=0;i<=14;i++){
      const u=i/7-1;
      pair(i,s,s*(xc+u*width),bottom(u),top(u),.00188,0xe9d8bd,0xc3ac96);
    }
    function disk(r,col,offset,xShift=0,yShift=0){
      for(let i=0;i<=12;i++){
        const u=(i/6-1),dx=lookx+r*u+xShift*s,h=r*Math.sqrt(Math.max(0,1-u*u));
        const a=clamp(dx/width,-1,1),y=mid(0)+looky+yShift+.0006;
        const lo=bottom(a),hi=top(a);
        pair(i,s,s*(xc+dx),clamp(y-h,lo,hi),clamp(y+h,lo,hi),offset,col);
      }
    }
    disk(woman?.00742:.0068,0x251916,.0023);
    disk(woman?.00628:.0058,0x5b3524,.00264);
    disk(woman?.00452:.0042,0x21191a,.00298);
    disk(.00148,0xffefd8,.00328,-.00188,.00187);
    for(let i=0;i<=16;i++){
      const u=i/8-1,x=s*(xc+u*width),y=top(u),l=.00038+(.00058+.00023*u)*(woman?1.44:1);
      pair(i,s,x,y-l*.78,y+l,.00361,lash);
    }
    for(let i=0;i<=10;i++){
      const u=i/5-1,x=s*(xc+u*width*.91),y=top(u)+.004-.00093*u;
      pair(i,s,x,y-.00073*(1-u*u),y,.00145,woman?0xac684b:0x9c5e40);
    }
    // Tapered brows. Raised inner corners read as worry, not general surprise.
    const brow=hero?0x35231f:woman?0x462c21:0x33231c;
    for(let i=0;i<=13;i++){
      const v=i/13,hump=Math.sin(v*PI*.86),tail=clamp((v-.69)/.31,0,1);
      const x=s*((woman?.013:.0118)+.048*v);
      const y=(hero?.023:.021)+.0049*hump-.0052*tail+
        (.0108*sad+.0094*fear+.0025*soft-.0066*brave)*(1-v)+fear*.003-sad*v*.003+
        (smile*.0009+open*.0011)*(s<0?.85:1.2);
      const r=(woman?.0026:.0038)*(.74+.34*Math.sin(PI*v))*(1-tail*.82);
      pair(i,s,x,y-r,y+r,.00218,brow,0x553727);
    }
  }
  // Upper and lower lip surfaces share a moving parting line.
  const center=chin*(-.0526+smile*.00085-sad*.0017-open*.0023);
  const radius=(woman?.0208:hero?.022:.0238)+.0076*smile-.0042*purse+.00093*brave;
  const gape=.00074+open*(.0126+fear*.0028)+.00158*fear+.0006*smile;
  for(let band=0;band<4;band++){
    for(let i=0;i<=20;i++){
      const u=i/10-1,q=1-u*u,edge=u*u;
      const y=center+edge*(.0068*smile-.0047*sad-.0013*fear+.0013*soft+.0028*open)+u*.00075*(smile+brave);
      const upper=y+q*gape*.43, lower=y-q*gape*.57;
      const cupid=.00146*Math.exp(-((Math.abs(u)-.22)**2/.019));
      if(band===0)pair(i,1,u*radius,lower-.0039*q,lower,.0018,woman?0xaa5144:0x914f40,woman?0xe18b73:0xc27a62);
      if(band===1)pair(i,1,u*radius,upper,upper+q*(.0028+cupid),.00194,woman?0x813731:0x733e34,woman?0xad5643:0x9b5541);
      if(band===2)pair(i,1,u*radius,lower,upper,.00226,0x542a24,0x421d20);
      if(band===3)pair(i,1,u*radius,upper-clamp((gape-.004)*.29,0,.00235)*q*q,upper,.00259,0xddb698);
    }
  }
  if(first){
    geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(p,3));
    geometry.setAttribute('normal',new T.Float32BufferAttribute(norm,3));
    geometry.setAttribute('color',new T.Float32BufferAttribute(c,3));
    geometry.setIndex(ix);geometry.computeBoundingSphere();geometry.boundingSphere.radius+=.03;
  }else geometry.attributes.position.needsUpdate=true;
  return geometry;
}
// Hands share topology, so an open hand can settle onto a prop without a mesh swap.
// The palm centre is the attachment pivot. Fingers extend along local -Y, palm +Z.
function makePalm(skin,s,shape){
  const key='palm/'+skin+'/'+s+'/'+shape;
  if(cache.has(key))return cache.get(key);
  const grip=shape==='grip',pinch=shape==='pinch',point=shape==='point',flat=shape==='flat';
  const g=build(new T.Group(),key,({oval,rod})=>{
    oval(skin,0,.001,-.002,.039,.051,.023,undefined,10);
    oval(skin,0,.036,-.006,.032,.028,.021,undefined,8);
    for(let i=0;i<4;i++){
      const length=[.076,.082,.077,.061][i];
      let x=-s*(.0258-.0173*i),y=-.032+(i===3?.005:0),z=.002;
      const curl=point&&!i?[.006,.011,.035]:pinch&&!i?[.48,1.15,1.83]:
        grip||point?[.57,1.62,2.51]:flat?[0,.036,.082]:pinch?[.42,.84,1.27]:[.118,.261,.40];
      for(let j=0;j<3;j++){
        const l=length*[.435,.315,.25][j];
        const angle=curl[j]+(point&&!i?0:i*.023);
        const spread=(grip||pinch?0:(i-1.42)*.00116*s),dy=-Math.cos(angle)*l,dz=Math.sin(angle)*l;
        const r=.0099-.00067*j-(i===3?.001:0);
        oval(skin,x+spread*.5,y+dy*.5,z+dz*.5,r,l*.69+.002,r*.962,[-angle,0,spread*.9/l],7);
        x+=spread;y+=dy;z+=dz;
      }
    }
    const tx=-s*(pinch?.028:grip||point?.015:flat?.048:.043),ty=pinch?-.067:grip||point?-.039:-.032;
    const h=pinch?.052:grip||point?.057:flat?.019:.036;
    const hinge=[-s*(pinch?.046:grip||point?.041:.047),-.014,flat?.015:.028];
    rod(skin,[-s*.024,.022,.006],hinge,.016,.013,8);
    rod(skin,hinge,[tx,ty,h],.0128,.010,8);oval(skin,tx,ty,h,.010,.011,.010,undefined,7);
  }).geometry;
  return g;
}
const palmForms=['grip','pinch','point','flat'];
// Scuffed canvas shoes. The welt, tongue, lacing and knot are baked onto the
// foot pivot, so they remain in contact through a crouch or a change of gait.
function marchingShoe({loft,oval,cord,rod}){
  loft(0x221b18,[[-.068,.058,.118,.032],[-.064,.061,.124,.034],[-.048,.062,.125,.034]],16);
  loft(0x5e4937,[[-.049,.0625,.125,.034],[-.044,.062,.125,.034]],16);
  loft(0x42322b,[[-.045,.062,.124,.034],[-.018,.06,.123,.034],[.004,.054,.113,.031],
    [.023,.049,.097,.03],[.038,.044,.075,.026],[.047,.042,.053,.018]],16);
  const lace=0xd6bc8e,over=0xe0c69e;
  const holes=[[.043,.087],[.034,.105],[.024,.12],[.013,.132]];
  const knot=[0,.052,.086];
  for(const s of [-1,1]){
    cord(0x806044,[[s*.048,-.018,.109],[s*.036,.005,.111],[s*.024,.03,.096],[s*.027,.038,.06]],.0022,6);
    for(let i=0;i<holes.length;i++){
      const [y,z]=holes[i],x=s*(.02-i*.0015);
      oval(0x9c7951,x,y-.002,z,.005,.0035,.005,[.54,0,0],6);
      if(i){
        const [py,pz]=holes[i-1];
        cord(s<0?lace:over,[[x,y,z],[0,(y+py)*.5+(s<0?.005:.0095),(z+pz)*.5+.003],
          [-x-.0015*s,py,pz]],.00244,4);
      }else rod(lace,[x,y,z],knot,.00245,.0028,5);
    }
    // Two uneven loops and two loose ends. The forward ends lie on the vamp.
    cord(over,[knot,[s*.022,.06,.078+s*.004],[s*.039,.051,.081+s*.005],
      [s*.043,.044,.091+s*.005],[s*.034,.045,.099+s*.004],[s*.016,.049,.093],knot],.00272,16);
    cord(lace,[knot,[s*.018,.047,.099],[s*.03,.034,.104],[s*.035,.017,.111+s*.006],
      [s*.041,-.004,.116+s*.005]],.0025,9);
    rod(0x957953,[s*.041,-.004,.116+s*.005],[s*.041,-.011,.118+s*.006],.0026,.0023,6);
  }
  oval(lace,0,.052,.086,.009,.0063,.0075,[.25,-.2,.18],9);
  cord(0xead6ac,[[-.002,.048,.095],[-.002,.059,.089],[.003,.058,.082],[.002,.046,.08]],.0024,6);
}
function rigHand(arm,skin){
  if(arm.grip)return;
  const s=arm.s,key='palmRig/'+skin+'/'+s;
  let g=cache.get(key);
  if(!g){
    g=makePalm(skin,s,'open').clone();
    g.morphAttributes.position=palmForms.map(shape=>makePalm(skin,s,shape).attributes.position);
    g.computeBoundingSphere();cache.set(key,g);
  }
  arm.mesh.geometry=g;
  arm.mesh.updateMorphTargets();
  arm.grip=arm.mesh.morphTargetInfluences;
}
function character(kind,variant=0){
  const j=Math.abs(variant|0)%5, woman=kind==='woman'||(kind==='civilian'&&j%2===1),enemy=kind==='enemy',
        hero=['man','soldier','camp'].includes(kind), armed=enemy||kind==='ally'||kind==='soldier',
        uniform=armed||kind==='camp'||kind==='worker',robe=woman||kind==='man'||kind==='civilian'&&j===0;
  const azhen=kind==='civilian'&&variant===1,manfu=(kind==='ally'||kind==='worker')&&variant===1;
  const skin=hero?0xd89b77:azhen?0xd8956e:woman?0xe7b393:manfu?0xcb8d66:[0xc18564,0xd39872,0xaa7457,0xb77d5c,0xc99372][j];
  const coat=enemy?[0xa48347,0x927342,0x8c704a,0x9b7d4a,0xac8c53][j]:uniform?(hero?0x50687a:[0x657376,0x5c6e7c,0x546a70,0x617078,0x697e84][j]):kind==='woman'?0x296264:hero?0x3e4c54:[0x665549,0x7d5550,0x3d4749,0x6d7268,0x948069][j];
  const edge=uniform?(enemy?0x73582b:0x394751):woman?0x193e40:0x262930;
  const pants=uniform?coat:0x35373a,card=kind==='woman'?0x365865:azhen?0xb38260:0x8e816b,hair=0x251e1d;
  const root=child(),hips=child(root,0,.89,0),body=child(hips),head=child(body,0,.667,.012);
  const k=kind+'/'+(hero||kind==='woman'?0:j)+(azhen?'A':manfu?'M':'');
  const arms=[],legs=[];
  root.name=kind;
  root.userData.variant=variant;
  if(!hero) root.scale.setScalar(woman?.953:1+[0,-.041,.025,-.025,.012][j]);
  const contour=makeContour(k,{hero,manfu,woman,azhen,skin});
  const face=new T.Mesh(contour.skin,skinMat);face.name=k+'/face';face.castShadow=true;face.receiveShadow=true;head.add(face);
  build(head,k+'/portrait',({loft,oval,rod,ring,box})=>{
    for(const s of [-1,1]){
      oval(skin,.086*s,-.009,-.007,.014,.027,.016,[.13,0,-s*.13],10);
      oval(0xb07157,.096*s,-.009,-.004,.004,.015,.009,[0,0,-s*.13],8);
      if(woman)oval(0xf4cf93,.092*s,-.034,.002,.004,.005,.004);
      oval(woman?0xaa6754:0x97543d,s*.0073,-.0316*contour.chin,woman?.098:.099,.00257,.00127,.00148,[0,s*.28,s*.12],8);
      if(hero){
        ring(0x4c3730,s*.036,-.002,.102,.029,.00168,0,s*.108);
        rod(0x51392a,[s*.065,.002,.099],[s*.091,.011,.017],.00166);
        rod(0x51392a,[s*.091,.011,.017],[s*.094,.014,-.014],.0017);
        oval(0x9a6c45,s*.066,.002,.098,.0027,.0025,.0029);
        rod(0x493027,[s*.094,.014,-.014],[s*.09,.001,-.034],.0023);
      }
    }
    if(hero)rod(0x654636,[-.008,.003,.105],[.008,.003,.105],.00177);
    if(manfu)oval(0x603827,.046,-.034,contour.depth(.046,-.034),.00275,.0025,.00225,undefined,8);
    oval(hair,0,.054,-.031,.097,.097,.093,undefined,13);
    if(!armed)oval(hair,0,.094,.012,.096,.058,.081,undefined,13);
    for(const s of [-1,1]) oval(hair,s*.079,.046,.006,.017,.05,.058,[.22,0,-s*.10]);
    if(azhen){
      // A cloth-wrapped knot and a small rust-coloured pin set A-Zhen apart
      // from Teacher Tang's bob, even in a three-quarter silhouette.
      oval(hair,0,.016,-.083,.095,.089,.054,[.2,0,0],12);
      oval(hair,-.006,.014,-.131,.064,.06,.053,[.2,.1,.15],13);
      oval(0x502e24,0,.018,-.115,.063,.055,.011,[.16,0,0],12);
      for(const s of [-1,1]){
        oval(0x2d211f,s*.049,.084,.046,.063,.043,.058,[-.06,s*.34,-s*.42],12);
        oval(hair,s*.083,.051,.003,.024,.044,.074,[.06,0,s*.11],11);
        rod(0x33231e,[s*.069,.067,.067],[s*.082,.011,.036],.009,.0009);
        rod(hair,[s*.075,.05,.058],[s*.084,-.014,.028],.004,.00035);
        for(let i=0;i<3;i++){
          const x=s*(.012+i*.014);
          rod(0x48302a,[x,.096-i*.007,.098-i*.004],[s*.073,.067-i*.004,.075-i*.004],.0012,.00052);
        }
      }
      rod(0xc3583b,[-.073,.063,.083],[-.112,.045,.02],.0047);
      oval(0xf8bd82,-.096,.055,.057,.0065,.005,.0064);
    }else if(woman){
      oval(hair,0,.003,-.069,.107,.136,.075);
      for(const s of [-1,1]){
        oval(hair,s*.087,.007,-.009,.023,.107,.077,[.19,0,s*.107]);
        oval(hair,s*.09,-.066,-.017,.024,.044,.074,[.16,0,s*.22]);
      }
      oval(0x312320,-.024,.093,.064,.083,.037,.053,[-.08,-.32,.42],12);
      oval(hair,.068,.071,.053,.032,.066,.044,[0,.34,.51]);
      for(let i=0;i<2;i++)rod(i?0xd4a15b:brass,[.092,.056-i*.01,.061],[.11,.043-i*.01,.023],.0024);
      rod(0x32221d,[-.016,.083,.099],[-.061,.043,.078],.007,.0008);
      rod(0x392722,[.061,.084,.081],[.072,.022,.058],.0042,.0004);
    }else if(!armed){
      if(manfu){
        oval(0x29211c,0,.094,-.004,.098,.058,.104,undefined,15);
        for(let i=-6;i<=6;i++){
          let a=i*.185;
          rod(0x261e1b,[.084*Math.sin(a),.089,.091*Math.cos(a)],[.093*Math.sin(a+.03),.05+.014*Math.cos(a*2.7),.09*Math.cos(a)],.014,.008);
        }
      }else{
        oval(hair,-.021,.099,.05,.082,.043,.058,[0,-.28,.25],12);
        oval(0x302320,-.024,.097,.076,.072,.029,.035,[0,-.24,.26],12);
        oval(hair,.067,.079,.04,.028,.05,.046,[0,0,.31]);
        for(let i=0;i<3;i++)rod(i?0x39251f:0x241914,[.033,.09+i*.006,.096],[.068,.066-i*.009,.059],.005,.00055);
        if(hero)rod(hair,[-.032,.073,.098],[-.057,.05,.077],.0055,.00075);
      }
      if(kind==='civilian'&&j===2){
        oval(0x3d3936,0,.099,0,.111,.065,.13);
        oval(black,0,.063,.071,.096,.01,.09);
      }
    }else{
      const cap=enemy?0x756339:0x394a42;
      loft(cap,[[.035,.126,.136,-.018],[.059,.111,.124,-.01],[.113,.104,.11],[.155,.076,.083],[.173,.042,.047],[.176,.007,.01]],14);
      if(!enemy)loft(cap,[[-.014,.125,.11,-.051],[.04,.121,.11,-.041]],14);
      oval(cap,0,.049,.05,.118,.008,.103);
      loft(enemy?0x68502d:0x293633,[[.046,.117,.13,-.011],[.055,.115,.129,-.01]],14);
      for(const s of [-1,1]){
        rod(leather,[s*.1,.045,.033],[s*.084,-.037,.042],.0057);
        rod(leather,[s*.084,-.037,.042],[s*.061,-.082,.045],.0057);
        rod(leather,[s*.061,-.082,.045],[s*.032,-.099,.04],.0057);
        rod(leather,[s*.032,-.099,.04],[0,-.105,.043],.005);
      }
      if(enemy){
        for(let i=0;i<5;i++){
          const a=i*TAU/5;
          rod(0xcfaa5c,[0,.092,.116],[.014*Math.sin(a),.092+.014*Math.cos(a),.115],.005,.0004);
        }
      }else{
        oval(0x304777,-.105,.09,.019,.006,.022,.022);
        oval(0xdfded1,-.111,.09,.019,.003,.009,.009);
      }
    }
  });
  const shoulder=woman?.162:.19;
  build(body,k+'/tailoring',({box,oval,rod,loft})=>{
    rod(skin,[0,.477,0],[0,.619,.019],.067,.056);
    if(woman){
      loft(coat,[[-.389,.199,.139],[-.12,.186,.127],[.012,.173,.118],[.173,.122,.098],[.33,.16,.123,.009],[.431,.174,.098],[.487,.133,.079],[.516,.082,.071]]);
      loft(edge,[[-.392,.201,.141],[-.378,.2,.14]]);
      oval(card,0,.309,-.078,.19,.207,.066);
      for(const s of [-1,1]){
        loft(card,[[.046,.067,.072,.012,s*.11],[.21,.055,.091,.002,s*.098],[.403,.077,.105,.006,s*.113],[.48,.065,.075,.0,s*.096],[.501,.044,.057,0,s*.067]],10);
        rod(0xd09769,[s*.039,.48,.069],[s*.069,.334,.125],.008);
        rod(0xd09769,[s*.069,.334,.125],[s*.057,.046,.091],.008);
      }
      for(let i=0;i<4;i++)oval(0xd2a46a,.056,.29-i*.062,.119-i*.008,.006,.006,.005);
      rod(0xe1b568,[0,.504,.077],[.053,.461,.086],.003);
    }else{
      loft(coat,[[robe?-.369:-.124,.197,.144],[.004,.184,.128],[.173,.158,.122],[.367,.207,.13],[.44,.199,.113],[.497,.1,.078]]);
      if(!uniform){
        rod(edge,[0,.394,.128],[0,robe?-.365:-.12,.141],.005);
        rod(edge,[0,.403,.126],[.129,.373,.104],.004);
        for(let i=0;i<6;i++)rod(edge,[-.026,.452-i*.083,.131],[.023,.452-i*.083,.131],.005);
        if(hero){
          box(0x465659,-.106,.302,.109,.106,.112,.02,[0,-.34,0]);
          rod(brass,[-.072,.351,.126],[-.072,.39,.128],.005);
        }
      }else{
        for(let i=0;i<5;i++)oval(brass,0,.447-i*.073,.13,.007,.007,.004);
        for(const s of [-1,1]){
          box(coat,s*.101,.312,.115,.096,.117,.031,[0,s*.32,0]);
          box(edge,s*.101,.35,.129,.1,.028,.024,[0,s*.32,0]);
          oval(brass,s*.101,.346,.143,.006,.006,.005);
          box(edge,s*.145,.482,0,.129,.019,.052,[0,0,-s*.36]);
          box(enemy?0xa03929:0x9d7033,s*.073,.483,.077,.044,.026,.008,[0,s*.4,-s*.29]);
        }
        loft(leather,[[.064,.187,.136],[.116,.178,.138]]);
        box(brass,0,.09,.14,.058,.048,.012);box(leather,0,.09,.148,.04,.031,.009);
        for(let i=-1;i<=1;i+=2){
          for(let a=0;a<2;a++){
            const x=i*(.083+a*.064),z=.14-a*.031;
            box(leather,x,.068,z,.068,.097,.046,[0,i*.47,0]);
            box(dark,x,.092,z+.009,.071,.038,.057,[0,i*.47,0]);
            oval(brass,x,.081,z+.039,.006,.006,.005);
          }
        }
        if(armed){
          const strap=[[-.155,.473,.067],[-.086,.375,.148],[-.025,.282,.157],[.097,.099,.149]];
          for(let i=1;i<strap.length;i++)rod(leather,strap[i-1],strap[i],.021);
          rod(leather,[-.155,.473,-.063],[.109,.091,-.147],.021);
          box(0x6d6650,.022,.283,-.167,.321,.333,.132);
          oval(0x88816a,.024,.409,-.199,.178,.052,.073);
          for(const s of [-1,1])box(leather,s*.083,.301,-.25,.027,.325,.013);
        }
        if(!enemy){
          box(0xc3b89e,.115,.317,.14,.074,.054,.005,[0,.3,0]);
          for(let i=0;i<3;i++)box(0x56514a,.115,.331-i*.014,.144,.052,.004,.002,[0,.3,0]);
        }
      }
    }
    rod(uniform?edge:shirt,[0,.486,.005],[0,.548,.008],.084,.072);
    rod(coat,[0,.486,.005],[0,.537,.008],.087,.076);
    oval(brass,0,.521,.08,.006,.006,.005);
  });
  for(const s of [-1,1]){
    const hip=child(hips,s*.087,0,0),knee=child(hip,0,-.412,0);
    const foot=child(knee,0,-.404,0);legs.push({hip,knee,foot,s});
    build(hip,k+'/thigh',({rod,oval})=>{
      rod(pants,[0,0,0],[0,-.41,0],woman?.07:.099,woman?.052:.076);
      oval(pants,0,-.398,.004,woman?.056:.077,.083,.078);
    });
    build(knee,k+'/shin',({rod,oval,box})=>{
      rod(pants,[0,0,0],[0,-.366,0],woman?.055:.075,.048);
      if(uniform)for(let i=0;i<8;i++)rod(i%2?edge:coat,[0,-.056-.037*i,0],[0,-.101-.037*i,0],.077-.003*i,.074-.003*i);
      rod(dark,[0,-.317,0],[0,-.408,0],.052,.062);
    });
    if(uniform&&!enemy)build(foot,'tied-shoe',marchingShoe);
    else build(foot,k+'/shoe',({oval,box})=>{
      oval(black,0,-.013,.031,.061,.049,.119);
      oval(0x1b1b19,0,-.052,.031,.062,.016,.119);
      if(!uniform)box(0x8d7f6a,0,-.052,.03,.095,.015,.196);
    });
    const up=child(body,s*shoulder,.418,0),lo=child(body),hand=child(body);
    const mesh=new T.Mesh(makePalm(skin,s,armed?'grip':'open'),matte);
    mesh.name=k+'/palm'+s;mesh.receiveShadow=mesh.castShadow=true;hand.add(mesh);
    hand.name=s===-1?'right palm':'left palm';
    arms.push({s,up,lo,hand,mesh});
    const sleeve=woman?card:coat;
    build(up,k+'/upper',({rod,oval})=>{
      oval(sleeve,0,0,0,.078,.073,.086);
      rod(sleeve,[0,0,0],[0,-.306,0],.078,.062);
      oval(sleeve,0,-.308,0,.063,.068,.061);
    });
    build(lo,k+'/forearm',({rod})=>{
      rod(sleeve,[0,0,0],[0,-.26,0],.064,.049);
      rod(woman?0xd89a69:edge,[0,-.214,0],[0,-.253,0],.054,.051);
      rod(uniform?skin:shirt,[0,-.253,0],[0,-.277,0],.043,.042);
    });
  }
  let gun=null;
  if(armed){
    gun=child(body);
    build(gun,'field-rifle',({rod,box,oval})=>{
      const w=0x70412a, m=0x373a38;
      box(w,0,-.028,.24,.046,.063,.57);
      rod(w,[0,-.08,-.233],[0,-.027,-.035],.051,.032);
      rod(m,[0,.008,-.044],[0,.008,.846],.018,.012);
      rod(m,[0,0,.034],[0,0,.222],.032);
      box(m,0,-.05,.138,.049,.061,.068);
      rod(m,[-.023,0,.032],[-.069,-.01,.018],.009);
      oval(m,-.07,-.01,.018,.014,.014,.014);
      box(m,0,.024,.804,.009,.032,.018);
      for(const z of [.331,.507])box(m,0,-.017,z,.05,.086,.024);
      rod(leather,[0,-.112,-.191],[0,-.069,.483],.007);
    });
  }
  const rig=root.userData.rig={hips,body,head,arms,legs,gun,hero,woman,armed,robe,enemy,phase:j*1.94,
    face,contour,azhen,manfu,k,skin,feel:{smile:0,soft:0,brave:0,sad:0,fear:0},serial:sequence++};
  if(!restFaces.has(k))restFaces.set(k,facialFeatures(rig));
  rig.expressions=new T.Mesh(restFaces.get(k),featuresMat);
  rig.expressions.name=k+'/lids and lips';rig.expressions.receiveShadow=true;head.add(rig.expressions);
  pose(root,0);return root;
}
const axis=V(),pole=V(),tmp=V(),wrist=V();
function solveArm(arm,elbow,weight=0){
  const {s,up,lo,hand}=arm;
  axis.subVectors(hand.position,up.position);
  const length=clamp(axis.length(),.07,.613);if(axis.lengthSq()<1e-8)axis.set(0,-1,.0001);
  axis.normalize();hand.position.copy(up.position).addScaledVector(axis,length);
  pole.set(s*.41,-1,-.49);
  if(elbow&&weight>0)pole.lerp(elbow,weight);
  pole.addScaledVector(axis,-pole.dot(axis));
  if(pole.lengthSq()<.004){
    pole.set(s,0,-.8);pole.addScaledVector(axis,-pole.dot(axis));
  }
  pole.normalize();
  lo.position.copy(up.position).addScaledVector(axis,length*.5).addScaledVector(pole,Math.sqrt(Math.max(0,.308*.308-length*length*.25)));
  up.quaternion.setFromUnitVectors(DOWN,tmp.subVectors(lo.position,up.position).normalize());
  lo.quaternion.setFromUnitVectors(DOWN,wrist.subVectors(hand.position,lo.position).normalize());
  hand.quaternion.copy(lo.quaternion);
}
function graspGun(a,gun){
  const {s,hand}=a;
  hand.position.set(s===-1?-.011:.009,-.043,s===-1?.026:.34).applyQuaternion(gun.quaternion).add(gun.position);
  solveArm(a);
  if(s===1)hand.rotation.set(-1.32,-.22,.32,'YXZ');
  else hand.rotation.set(-.32,1.18,.37,'YXZ');
  hand.quaternion.premultiply(gun.quaternion);
}
function pose(root,time,action='idle',speed=1){
  const rig=root.userData.rig;if(!rig)return root;
  rig.action=action;
  const {hips,body,head,arms,legs,gun,woman,phase}=rig;
  const t=time*speed+phase, walk=action==='walk',fire=action==='fire',low=action==='crouch',wave=action==='wave';
  const gait=walk?Math.sin(t*7.9):0, breath=.004*Math.sin(t*2.7), recoil=fire?Math.pow(.5+.5*Math.cos(t*9),8):0;
  hips.position.set(0,0,0); body.position.set(0,breath,0);
  body.rotation.set((low?.31:fire?.17:.036)+breath-.05*recoil,-.068*gait+(gun?-.09:0),.014*gait);
  head.rotation.set(-body.rotation.x+.045*Math.cos(t*1.35),-body.rotation.y+(fire?0:.094*Math.sin(t*1.01)),.027*Math.sin(t*1.29));
  head.position.x=fire?-.042:0;
  for(const {s,hip,knee,foot} of legs){
    const step=s*gait;
    hip.rotation.x=low?-1.03:(gun?-.12:.014)+step*(rig.robe?.165:.406)-(rig.robe?.095:.185)*Math.max(0,-s*Math.cos(t*7.9))*(walk?1:0);
    hip.rotation.z=s*(gun?.144:.047);
    knee.rotation.x=low?2.037:(gun?.19:.032)+(walk?.58*Math.max(0,-s*Math.cos(t*7.9)):0);
    const bend=hip.rotation.x+knee.rotation.x;
    foot.quaternion.copy(hip.quaternion).multiply(knee.quaternion).invert();
    hips.position.y=Math.max(hips.position.y,.068+(.412*Math.cos(hip.rotation.x)+.404*Math.cos(bend))*Math.cos(hip.rotation.z));
  }
  if(gun){
    gun.position.set(fire?-.078:-.104,fire?.498+.018*recoil:.216+breath,.195-.038*recoil);
    gun.rotation.set(fire?-.06*recoil:low?.025:.29,fire?.09:.535,fire?0:-.126);
  }
  for(const a of arms){
    const {s,hand}=a;
    const raised=wave&&s===1;
    if(raised)rigHand(a,rig.skin);
    if(a.grip){
      a.grip.fill(0);
      if(raised)a.grip[3]=1;
      else if(gun)a.grip[0]=1;
    }
    if(gun&&!raised){graspGun(a,gun);continue}
    if(raised)hand.position.set(.307+.083*Math.sin(5.15*t),.738+.025*Math.sin(t*2.7),.26);
    else hand.position.set(s*(woman?.195:.221),-.142+.061*Math.abs(gait),.123+s*gait*.241);
    solveArm(a,tmp.set(s*.49,-1,-.87),raised?1:0);
    if(raised)hand.rotation.set(.09,.15,PI+.145*Math.sin(t*5.15));
    else hand.rotateY(-s*1.14);
  }
  return root;
}
// Directed acting is layered on the freshly solved pose. Time is simulation time;
// no wall-clock callbacks survive a pause, skipped line, camera cut or restart.
const gestureNames=['reach','point','cover','heart','support','nod','hold','write','offer'];
const moodNames=['smile','soft','sad','brave','fear'];
const driveArm=V(),bend=V(),otherInBody=V(),direction=V(),basePalm=V(),targetInBody=V(),eyeGoal=V();
const qDrive=new T.Quaternion(),qPalm=new T.Quaternion(),qRoll=new T.Quaternion();
const palmEuler=new T.Euler();
const toLocal=(obj,item,to)=>{
  if(item.isVector3)to.copy(item);
  else if(Array.isArray(item)||ArrayBuffer.isView(item))to.fromArray(item);
  else to.set(item.x,item.y,item.z);
  obj.worldToLocal(to);
  return Number.isFinite(to.x+to.y+to.z);
};
const damp=(rate,dt)=>1-Math.exp(-dt*rate);
const smooth=x=>x*x*(3-2*x);
function hand(root,side=-1){
  return root?.userData?.rig?.arms?.[side>0?1:0]?.hand||null;
}
function release(root){
  const rig=root?.userData?.rig;
  if(!rig)return;
  if(rig.dynamic){
    rig.expressions.geometry=restFaces.get(rig.k);
    rig.dynamic.dispose();rig.dynamic=null;
  }
  rig.acting=null;
  rig.face.scale.y=rig.expressions.scale.y=1;
  for(const name of moodNames)rig.feel[name]=0;
  for(const a of rig.arms){
    a.stage=null;
    if(a.grip){a.grip.fill(0);if(rig.gun)a.grip[0]=1}
  }
}
function actingState(rig,t){
  const seed=(rig.serial*1.33313+rig.phase*.711)%TAU;
  return rig.acting={
    seed,time:t,gest:'none',gestAge:0,strength:0,winkAt:t+1.79+seed*.337,blink:0,
    crouch:rig.action==='crouch'&&!rig.enemy?1:0,
    nod:0,turn:0,lean:0,roll:0,guard:0,lift:0,neck:0,
    talk:0,voicePhase:0,speaking:false,gazeX:0,gazeY:0,targetLock:0,
    breathing:seed
  };
}
// Only actors driven through act() blend their stance. A walk, shot, enemy
// recoil or un-directed pose is never delayed by an old cinematic transition.
function settleStance(rig,state,dt){
  const {action,legs,hips,body,head,gun}=rig;
  if(rig.enemy||action!=='crouch'&&action!=='idle'){
    state.crouch=0;
    return action==='crouch'?1:0;
  }
  const low=action==='crouch';
  state.crouch=clamp(state.crouch+dt*(low?1/.285:-1/.485),0,1);
  if(!state.crouch)return 0;
  const u=smooth(state.crouch);
  // Solve the bend from the standing ankle positions. As the actor rises the
  // knees come back together while both soles stay planted, including in pause.
  const k=gun?.19:.032,h=gun?-.12:.014,splay=gun?.144:.047;
  const rest=.412+.404*Math.cos(k),width=rest*Math.sin(splay);
  // Sit back into the heels. Keeping the ankle under the pelvis would drive
  // the puttees through the knot and put the centre of mass beyond the toes.
  const retreat=(gun?.174:.111)*u;
  const forward=-rest*Math.cos(splay)*Math.sin(h)-.404*Math.sin(k)*Math.cos(h)+retreat;
  const angle=mix(k,2.037,u),along=.412+.404*Math.cos(angle),depth=.404*Math.sin(angle);
  const side=Math.asin(width/along),drop=along*Math.cos(side),reach=Math.hypot(drop,depth);
  const thigh=-Math.atan2(depth,drop)-Math.asin(forward/reach);
  hips.position.y=.068+Math.sqrt(reach*reach-forward*forward);
  hips.position.z=-retreat;
  body.position.z+=.039*u;
  for(const {s,hip,knee,foot} of legs){
    hip.rotation.set(thigh,0,s*side);
    knee.rotation.x=angle;
    foot.quaternion.copy(hip.quaternion).multiply(knee.quaternion).invert();
  }
  // A little forward weight shift before the knees straighten.
  const lean=(u-(low?1:0))*(.31-.036)+.105*u+.073*Math.sin(PI*u);
  body.rotation.x+=lean;
  head.rotation.x-=lean;
  if(gun&&u<1){
    gun.rotation.x=mix(.29,.025,u);
    for(const arm of rig.arms)graspGun(arm,gun);
  }
  return u;
}
function directedArm(rig,a,gest,active,weight,phase,p,hasTarget,hasLook,dt){
  const {s,up,hand}=a,state=rig.acting,gun=!!rig.gun;
  const both=gest==='hold'&&!gun;
  if(gun&&rig.action==='fire'){a.stage=null;return}
  const animating=(both||s===active)&&gest!=='none'&&gest!=='nod'&&weight>0;
  if(!animating&&!a.stage)return;
  const v=a.stage||(a.stage={pos:hand.position.clone(),q:hand.quaternion.clone(),elbow:V(.42*s,-1,-.48),
    curl:gun?[1,0,0,0]:[0,0,0,0],active:0,held:false});
  if(!animating&&v.active<.0008){a.stage=null;return}
  rigHand(a,rig.skin);
  basePalm.copy(hand.position);qPalm.copy(hand.quaternion);
  const show=animating?weight:0;
  const blend=damp(gest==='cover'?24:gest==='write'?21:13,dt);
  const old=v.active;
  v.active=mix(v.active,show,damp(show>old?13:10,dt));
  const amount=smooth(clamp(v.active,0,1));
  if(animating){
    // At full extension the pole still stays outboard, preserving the elbow side.
    let style=-1;
    bend.set(s*.51,-1,-.46);
    qDrive.identity();
    const gestureSway=Math.sin(phase*1.74)*.008;
    switch(gest){
      case 'reach':{
        driveArm.set(s*.119,.365+gestureSway,.563);
        // A hand reaching down towards a boot hangs from the wrist. Its fingers
        // point at the ground instead of continuing forward as in a hand-off.
        const down=hasTarget?state.crouch*smooth(clamp((.095-targetInBody.y)/.18,0,1)):0;
        if(down)bend.lerp(tmp.set(-s*.34,-.35,.98),down);
        qDrive.setFromEuler(palmEuler.set(mix(-1.39,.524-rig.body.rotation.x,down),-s*.13*(1-down),0,'YXZ'))
          .multiply(qRoll.setFromAxisAngle(DOWN,s*(1.12+.19*down)));
        break;
      }
      case 'support':
        driveArm.set(s*.593,.388+gestureSway,.321);
        bend.set(s*.18,-1,-.43);
        // Lay curved fingers across a specified shoulder. With no partner target
        // the actor extends the hand to the side, palm up to steady an arm.
        if(hasTarget)qDrive.setFromEuler(palmEuler.set(1.47,PI+s*.12,0,'YXZ'));
        else qDrive.setFromEuler(palmEuler.set(-1.13,s*.81,0,'YXZ'));
        break;
      case 'point':{
        if(hasTarget)direction.subVectors(targetInBody,up.position);
        else if(hasLook)direction.subVectors(eyeGoal,up.position);
        else direction.set(.16*s,.14,1);
        if(direction.lengthSq()<1e-8)direction.set(0,0,1);
        direction.normalize();
        if(direction.z<.12){direction.z=.12;direction.normalize()}
        driveArm.copy(up.position).addScaledVector(direction,.589);
        qDrive.setFromUnitVectors(DOWN,direction).multiply(qRoll.setFromAxisAngle(DOWN,s*1.37));
        bend.set(s*.47,-1,-.49);style=2;
        break;
      }
      case 'cover':
        driveArm.set(-s*.059,.754+.009*Math.sin(phase*4),.189);
        bend.set(s*.62,-.42,.61);
        qDrive.setFromEuler(palmEuler.set(.08,PI,.5*s*PI,'YXZ'));
        style=3;
        break;
      case 'heart':
        driveArm.set(s*.034,.345+gestureSway,.163+(gun?.021:0));
        bend.set(s*.79,-1,.29);
        qDrive.setFromEuler(palmEuler.set(.025,PI,s*1.81,'YXZ'));
        style=3;
        break;
      case 'hold':
        driveArm.set(s*.233,.384+gestureSway,.399);
        qDrive.setFromEuler(palmEuler.set(.42,-s*1.14,PI,'YXZ'));style=0;
        break;
      case 'write':{
        const pen=state.gestAge;
        driveArm.set(s*.119+.06*Math.sin(pen*3.1)+.019*Math.sin(pen*8.9),.561+.054*Math.sin(pen*4.3+.32),
          .504+.009*Math.cos(pen*7.7));
        qDrive.setFromEuler(palmEuler.set(-1.97,-s*.21,s*.93+.141*Math.cos(pen*4.3),'YXZ'));
        style=1;break;
      }
      case 'offer':
        driveArm.set(s*.11,.245+gestureSway,.509);
        qDrive.setFromEuler(palmEuler.set(-1.54,-s*.19,-s*.107,'YXZ'));
        style=3;break;
    }
    const aimHere=hasTarget&&s===active,aimOther=both&&s!==active&&p.otherTarget&&toLocal(rig.body,p.otherTarget,otherInBody);
    if(aimHere)driveArm.copy(targetInBody);
    else if(aimOther)driveArm.copy(otherInBody);
    // A matched target can be attached directly to the hand once settled.
    if(!v.held){
      v.pos.copy(driveArm);v.q.copy(qDrive);v.elbow.copy(bend);v.held=true;
    }else{
      v.pos.lerp(driveArm,(aimHere||aimOther)&&amount>.993?1:blend);
      v.q.slerp(qDrive,blend);v.elbow.lerp(bend,blend);
    }
    for(let i=0;i<4;i++)v.curl[i]=mix(v.curl[i],i===style?1:0,blend);
  }
  hand.position.copy(basePalm).lerp(v.pos,amount);
  // The wrist travels around the breast rather than through it.
  hand.position.z+=Math.sin(amount*PI)*.071;
  if(gun&&a.s===1)hand.position.x+=.057*Math.sin(amount*PI);
  solveArm(a,v.elbow,amount);
  hand.quaternion.copy(qPalm).slerp(v.q,amount);
  for(let i=0;i<4;i++){
    const base=gun&&!(rig.action==='wave'&&a.s===1)&&i===0?1:rig.action==='wave'&&a.s===1&&i===3?1:0;
    a.grip[i]=mix(base,v.curl[i],amount);
  }
}
function act(root,t,dt,params={}){
  const rig=root?.userData?.rig;
  if(!rig)return root;
  params=params||{};
  if(!Number.isFinite(t))t=0;
  const {body,head,gun,feel}=rig;
  const a=rig.acting&&rig.acting.time<=t+.001?rig.acting:actingState(rig,t);
  dt=Number.isFinite(dt)?clamp(dt,0,.1):1/60;
  a.time=t;
  const low=settleStance(rig,a,dt);
  const phase=t+a.seed,firing=rig.action==='fire';
  const gest=gestureNames.includes(params.gesture)?params.gesture:'none';
  const w=Number.isFinite(params.weight)?clamp(params.weight,0,1):1;
  const active=gun?1:params.side===1?1:-1;
  if(a.gest!==gest){a.gest=gest;a.gestAge=0}
  a.gestAge+=dt;
  const expressionSpeed=params.mood==='fear'?17:6.1;
  for(const key of moodNames)feel[key]=mix(feel[key],key===params.mood?1:0,damp(expressionSpeed,dt));
  const anxious=feel.fear,care=feel.soft,troubled=feel.sad,resolve=feel.brave,glad=feel.smile;
  const speaking=!!params.speaking;
  if(speaking&&!a.speaking)a.voicePhase=0;
  a.speaking=speaking;
  a.voicePhase+=dt;
  a.talk=mix(a.talk,speaking?1:0,damp(speaking?23:19,dt));
  const q=a.voicePhase*(1+anxious*.128-troubled*.14);
  const phrase=clamp(.65+.45*Math.sin(q*2.35+.63)+.25*Math.cos(q*4.3),0,1);
  const vowel=.54+.33*Math.sin(q*22.2)+.18*Math.sin(q*13.8+.41)+.13*Math.sin(q*31.7);
  const speech=a.talk*clamp((vowel-.12)/.86,0,1)*(.35+phrase*.65);
  const round=a.talk*clamp(.38+.55*Math.sin(q*11.4),0,1);
  const pending=gest==='nod'&&a.gestAge<.8?w*Math.sin(a.gestAge/.8*PI*1.63)*Math.sin(a.gestAge/.8*PI)**1.66:0;
  a.nod=mix(a.nod,pending,damp(23,dt));
  const lipPulse=phrase*a.talk;
  a.guard=mix(a.guard,gest==='cover'&&!firing?w:0,damp(gest==='cover'?19:7,dt));
  a.lift=mix(a.lift,['reach','support','offer','write','hold'].includes(gest)&&!firing?w:0,damp(10,dt));
  a.strength=mix(a.strength,gun&&!firing&&gest!=='none'&&gest!=='nod'?w:0,damp(14,dt));
  // Let a held gun settle to the right hip before releasing the supporting hand.
  if(gun&&!firing&&a.strength>.0005){
    const f=smooth(a.strength);
    const barrel=mix(.71,rig.enemy?.37-a.guard*.22:.139-a.guard*.23,low);
    gun.rotation.set(mix(gun.rotation.x,barrel,f),mix(gun.rotation.y,-.47,f),mix(gun.rotation.z,.119,f),'YXZ');
    gun.position.x=mix(gun.position.x,-.225,f);
    gun.position.y=mix(gun.position.y,.227,f);
    gun.position.z=mix(gun.position.z,.177,f);
    graspGun(rig.arms[0],gun);
  }
  a.breathing+=dt*(1.71+anxious*2.68+resolve*.23+lipPulse*.62);
  const inhale=Math.sin(a.breathing)+.19*Math.sin(a.breathing*2.1-.56);
  const breath=inhale*(.0038+anxious*.0087+troubled*.0022);
  const brace=firing?.089:1;
  body.position.y+=breath*brace;
  body.position.x+=brace*(Math.sin(phase*.84)*.004+active*a.lift*.017-active*a.guard*.015);
  body.rotation.x+=brace*(a.guard*.205+a.lift*.055+troubled*.037+care*.019-resolve*.029-anxious*.019+breath*.86+lipPulse*.015);
  body.rotation.z+=brace*(a.guard*active*.103-active*a.lift*.039+Math.sin(phase*.77)*.0096);
  const hasLook=!!params.look&&toLocal(body,params.look,eyeGoal);
  let yaw=0,pitch=0;
  if(hasLook){
    direction.subVectors(eyeGoal,head.position);
    const d=Math.hypot(direction.x,direction.z);
    yaw=clamp(Math.atan2(direction.x,Math.max(.016,direction.z)),-1.34,1.34);
    pitch=clamp(-Math.atan2(direction.y,Math.max(.015,d)),-.62,.65);
  }
  a.turn=mix(a.turn,hasLook?yaw*.196:0,damp(5.5,dt));
  body.rotation.y+=a.turn*brace;
  a.lean=mix(a.lean,hasLook?clamp(yaw*.72,-.953,.953):0,damp(7.21,dt));
  a.neck=mix(a.neck,hasLook?(pitch+body.rotation.x)*.86:0,damp(7.66,dt));
  a.targetLock=mix(a.targetLock,hasLook?1:0,damp(9.43,dt));
  a.roll=mix(a.roll,care*.059-glad*.039+troubled*.064-a.guard*active*.146,damp(5.9,dt));
  const listening=1-.86*a.targetLock;
  const recoil=anxious*(Math.sin(t*21.31)+Math.cos(t*13.4))*.004;
  head.rotation.x=mix(head.rotation.x,-body.rotation.x,a.targetLock)+brace*(a.neck+a.nod*.20+troubled*.135+care*.04-resolve*.017+
    .026*lipPulse*Math.sin(q*8.4)+speech*.019+recoil);
  head.rotation.x=mix(head.rotation.x,.51-body.rotation.x,a.guard*.86*brace);
  // The brim hides the entire face if the neck takes all the pitch toward
  // the ground. Let the eyes finish looking down beyond a modest chin dip.
  const chinDip=body.rotation.x+head.rotation.x;
  if(gun&&!firing&&!rig.enemy&&chinDip>.19){
    head.rotation.x=.19+.215*Math.tanh((chinDip-.19)/.215)-body.rotation.x;
  }
  head.rotation.y=head.rotation.y*listening+brace*(a.lean+.017*lipPulse*Math.cos(q*5.22)-active*a.guard*.17);
  head.rotation.z+=brace*(a.roll+.008*lipPulse*Math.sin(q*8.4)+recoil);
  const onset=t-a.winkAt;
  if(onset>=0&&onset<.23){
    const x=onset<.073?onset/.073:1-(onset-.073)/.157;
    a.blink=smooth(clamp(x,0,1));
  }else if(onset>=.23){
    a.blink=0;
    a.winkAt=t+2.42+1.71*(.5+.5*Math.sin(phase*7.1))-anxious*.95+resolve*.93;
  }else a.blink=0;
  const blink=Math.max(a.blink,.55*a.guard);
  const flick=Math.sin(phase*8.48)+Math.sin(phase*11.41);
  const gazeX=(hasLook?yaw-a.lean-a.turn:0)*2.12+.053*flick;
  const gazeY=(hasLook?-pitch+head.rotation.x:0)*2.6-.41*troubled+.05*Math.sin(phase*4.7);
  a.gazeX=mix(a.gazeX,clamp(gazeX,-1,1),damp(25,dt));
  a.gazeY=mix(a.gazeY,clamp(gazeY,-1,1),damp(25,dt));
  if(!rig.dynamic){
    rig.dynamic=rig.expressions.geometry.clone();
    rig.dynamic.attributes.position.setUsage(T.DynamicDrawUsage);
    rig.expressions.geometry=rig.dynamic;
  }
  rig.face.scale.y=rig.expressions.scale.y=1+speech*.033;
  facialFeatures(rig,rig.dynamic,blink,a.gazeX,a.gazeY,speech,round);
  const hasTarget=!!params.target&&toLocal(body,params.target,targetInBody);
  if(hasLook&&gest==='point')toLocal(body,params.look,eyeGoal);
  for(const arm of rig.arms)directedArm(rig,arm,gest,active,w,phase,params,hasTarget,hasLook,dt);
  return root;
}
// First person. The -Z barrel axis coincides with the view line in iron sights.
function rifle(){
  const root=child(),g=child(root),handle=child(g,0,0,-.309),muzzle=child(g,0,0,-1.16);
  root.userData.muzzle=muzzle;root.userData.receiver=g;root.userData.handle=handle;
  const m=0x343936,h=0x838981,blue=0x404a4b,d=0x22292c;
  build(g,'stock',({loft,rod,box,oval})=>{
    const col=0x894327;
    rod(0x64321f,[0,-.079,.057],[0,-.044,-.29],.053,.033,14);
    rod(col,[0,-.053,-.229],[0,-.033,-.472],.043,.037,14);
    rod(0x904826,[0,-.025,-.452],[0,-.015,-.93],.039,.023,16);
    rod(0x97502b,[0,-.003,-.494],[0,.001,-.909],.028,.018,16);
    box(col,0,-.034,-.363,.073,.043,.202);
    for(const s of [-1,1]){
      rod(0xa85932,[s*.033,-.021,-.295],[s*.034,-.019,-.448],.006);
      rod(0x542a1b,[s*.034,-.014,-.522],[s*.026,-.008,-.79],.005,.003);
      rod(0x683823,[s*.032,-.009,-.525],[s*.025,-.005,-.79],.004,.003);
      oval(0x52311e,s*.038,-.039,-.327,.002,.006,.008);
    }
    // Wandering linear grain, deterministically cut into the walnut.
    for(let i=0;i<32;i++){
      const a=i/32*TAU, radius=.033+Math.sin(i*17)*.002;
      const start=-.303+(i%7)*.006;
      let prev=[Math.cos(a)*radius,-.05+Math.sin(a)*radius,start];
      for(let j=1;j<=6;j++){
        const z=start+.032*j,u=a+.043*Math.sin(i+j), r=radius+.001*j;
        const next=[Math.cos(u)*r,-.048-.003*j+Math.sin(u)*r,z];
        rod(i%3===0?0xb86a40:0x552c1d,prev,next,.0005,.0011,4);prev=next;
      }
    }
    rod(leather,[.002,-.092,-.234],[.002,-.146,-.576],.008);
    rod(leather,[.002,-.146,-.576],[.002,-.052,-.871],.008);
  });
  build(g,'hardware',({box,oval,rod,ring})=>{
    rod(m,[0,0,-.419],[0,0,-1.155],.022,.013,18);
    rod(d,[0,0,-1.124],[0,0,-1.161],.015,.015,18);
    rod(blue,[0,0,-.289],[0,0,-.504],.031,.03,18);
    for(const s of [-1,1]){
      box(m,s*.025,.012,-.376,.012,.02,.157);
      box(h,s*.029,.022,-.376,.003,.001,.153);
      rod(h,[s*.035,-.028,-.322],[s*.041,-.028,-.322],.005,.005,12);
      box(d,s*.041,-.028,-.322,.001,.002,.009,[.47,0,0]);
    }
    for(const z of [-.31,-.457,-.49,-.733,-.901]){
      const r=z<-.8?.029:z<-.7?.034:.037;
      rod(z===-.49?blue:m,[0,-.008,z],[0,-.008,z-.02],r,r,16);
      ring(h,0,-.008,z,r,.0009);
    }
    box(d,0,-.066,-.426,.058,.043,.104);
    const b=[[0,-.062,-.292],[0,-.105,-.313],[0,-.108,-.359],[0,-.078,-.388]];
    for(let i=0;i<3;i++)rod(m,b[i],b[i+1],.005);
    rod(blue,[0,-.064,-.351],[0,-.093,-.344],.005);
    box(m,0,.03,-.558,.049,.021,.129);
    box(h,0,.04,-.573,.033,.005,.083);
    box(d,0,.043,-.575,.026,.004,.087);
    for(let i=0;i<10;i++)box(h,0,.045,-.538-.008*i,i%2?.014:.023,.001,.001);
    box(m,0,.045,-.521,.054,.018,.02);
    for(const s of [-1,1]){
      box(blue,s*.015,.056,-.519,.02,.015,.013);
      box(h,s*.015,.063,-.519,.02,.001,.013);
      box(0xe4c999,s*.011,.058,-.512,.003,.003,.001);
    }
    rod(m,[0,0,-1.086],[0,0,-1.109],.019,.019,14);
    box(m,0,.029,-1.098,.023,.033,.024);
    box(d,0,.052,-1.098,.006,.022,.012);
    box(0xe7d4a3,0,.061,-1.091,.005,.003,.003);
  },steel);
  build(handle,'action',({rod,oval,box,ring})=>{
    rod(0x868880,[0,0,.06],[0,0,-.129],.024,.024,24);
    rod(m,[0,0,.007],[0,0,.059],.029,.026,16);
    rod(d,[0,0,.06],[0,0,.072],.018,.018,16);
    for(let i=0;i<4;i++)ring(blue,0,0,.063+i*.003,.018,.0011);
    box(m,0,.024,.044,.023,.024,.036);
    box(h,0,.035,.044,.011,.003,.032);
    rod(blue,[0,0,0],[.045,.001,.004],.015,.011,14);
    rod(m,[.045,.001,.004],[.092,-.023,.022],.011,.008,14);
    oval(0x555d5d,.1,-.027,.023,.022,.021,.021,undefined,16);
    ring(h,0,0,.048,.027,.001);
  },steel);
  build(g,'hands',({rod,oval,box})=>{
    const skin=0xce8d66;
    rod(0x435664,[-.295,-.299,-.218],[-.086,-.108,-.655],.092,.064,12);
    rod(0x344452,[-.119,-.134,-.589],[-.085,-.107,-.661],.074,.069,14);
    rod(0x657481,[-.094,-.116,-.645],[-.084,-.107,-.662],.071,.068,14);
    rod(skin,[-.081,-.103,-.669],[-.022,-.055,-.696],.049,.048,12);
    oval(skin,-.018,-.054,-.704,.054,.038,.071,[.03,0,-.41],13);
    rod(skin,[-.061,-.053,-.66],[-.046,-.011,-.714],.023,.017,10);
    oval(skin,-.046,-.011,-.714,.017,.017,.023,undefined,10);
    oval(0xe6b491,-.059,-.008,-.719,.005,.011,.015,[0,.19,-.18]);
    for(let i=0;i<4;i++){
      const z=-.661-.026*i;
      rod(skin,[.003,-.071,z],[.042,-.043,z],.015,.014,9);
      rod(skin,[.042,-.043,z],[.033,-.009,z-.006],.014,.012,9);
      oval(skin,.042,-.043,z,.014,.014,.014);
    }
    rod(0x536773,[.255,-.255,.033],[.078,-.133,-.231],.098,.069,12);
    rod(0x394b59,[.118,-.154,-.181],[.077,-.13,-.234],.081,.068,14);
    oval(skin,.054,-.087,-.267,.046,.069,.056,[.21,.2,-.26],14);
    rod(skin,[.053,-.073,-.257],[.038,-.038,-.241],.023,.019,12);
    oval(skin,.038,-.04,-.24,.021,.018,.028);
    rod(skin,[.054,-.051,-.292],[.039,-.065,-.366],.014,.011,10);
    for(let i=0;i<3;i++)rod(skin,[.052,-.066-i*.022,-.292],[.0,-.086-i*.015,-.319+i*.009],.016,.014);
  });
  root.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=false;}});
  aim(root,0);return root;
}
function aim(root,t){
  const a=1-T.MathUtils.clamp(t,0,1),g=root.userData.receiver;
  g.position.set(.167*a,-.064-.125*a,-.037*a);
  g.rotation.set(.089*a,.102*a,-.064*a,'YXZ');
}
function bolt(root,t){
  const a=T.MathUtils.clamp(t,0,1),b=root.userData.handle;
  const ease=(v)=>.5-.5*Math.cos(PI*T.MathUtils.clamp(v,0,1));
  b.rotation.z=1.28*(ease(a/.22)-ease((a-.78)/.22));
  b.position.z=-.309+.099*(ease((a-.18)/.28)-ease((a-.53)/.28));
}
window.RiverPeople={make:character,pose,act,hand,release,rifle,aim,bolt};
})(THREE);

