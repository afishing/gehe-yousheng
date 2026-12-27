/* 隔河有声 · 现场烟尘、光迹和物件碎屑。场景独占，交火和命中仅由游戏事件触发。
   Post-tonemap palette in display sRGB. No texture, timer, overlay or light survives dispose(). */
(function(T){
'use strict'
const TAU=Math.PI*2, clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x, sat=x=>clamp(x), fract=x=>x-Math.floor(x)
const mix=(a,b,t)=>a+(b-a)*t, smooth=t=>t*t*(3-2*t)
function stream(seed){
 return ()=>(seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296
}
// Two wrapped noise fields and a soft, backlit smoke silhouette. The CPU atlas is
// independent of the renderer. Instances share one GPU copy for the current stage.
let field
function fieldPixels(){
 if(field)return field
 const n=256, next=stream(2087), lattice=Float32Array.from({length:65536},next)
 function noise(x,y,s){
  x*=s;y*=s
  const i=Math.floor(x),j=Math.floor(y),a=smooth(x-i),b=smooth(y-j)
  const l=i&(s-1),r=(i+1)&(s-1),t=(j&(s-1))<<8,u=((j+1)&(s-1))<<8
  return mix(mix(lattice[t+l],lattice[t+r],a),mix(lattice[u+l],lattice[u+r],a),b)
 }
 function f(x,y){
  return .37*noise(x,y,4)+.27*noise(x,y,8)+.18*noise(x,y,16)+.10*noise(x,y,32)+.06*noise(x,y,64)+.02*noise(x,y,128)
 }
 let out=field=new Uint8Array(n*n*4)
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const u=x/n,v=y/n,j=(y*n+x)*4
  let a=f(u+.07,v+.17),b=f(v-.48,-u+.27)
  const dx=2*u-1,dy=2*v-1,rad=Math.sqrt(dx*dx+dy*dy)
  const q=f(u+.23*(a-.5),v+.29*(b-.5))
  const rho=rad+(q-.5)*.49+(a-.5)*.28
  const softness=smooth(sat((.87-rho)*2.65))*sat((1-rad)*6)
  out[j]=255*sat(.5+(a-.5)*1.6)
  out[j+1]=255*sat(.5+(b-.5)*1.7)
  out[j+2]=255*softness*(.53+.47*q)
  out[j+3]=255*sat(.36+dy*.2+dx*.06+(q-.5)*1.53+(b-.5)*.74+rad*.21)
 }
 return out
}
const billboardVertex=[
 'attribute vec3 anchor; attribute vec4 spec; attribute vec4 rgba;',
 'varying vec4 tint; varying vec2 coord; varying float kind;',
 'void main(){',
 ' vec4 c=modelViewMatrix*vec4(anchor,1.);',
 ' float cs=cos(spec.z),sn=sin(spec.z);',
 ' c.xy+=mat2(cs,sn,-sn,cs)*(spec.xy*position.xy);',
 ' coord=position.xy+.5; kind=spec.w; tint=rgba;',
 ' tint.a*=smoothstep(.10,.45,-c.z);',
 ' gl_Position=projectionMatrix*c;',
 '}'
].join('\n')
const plumeFragment=[
 'uniform sampler2D field; uniform float clock;',
 'varying vec4 tint; varying vec2 coord; varying float kind;',
 'void main(){',
 ' vec2 p=coord*2.-1.;vec4 tex=texture2D(field,coord);',
 ' vec3 col=tint.rgb;float a=tint.a;',
 ' if(kind<1.){',
 // Soot. The coherent underlying card rotates and expands, while its details roll.
 '   vec2 drift=(tex.rg-.5)*(.08+.024*sin(clock*.46+kind*13.));',
 '   vec4 curl=texture2D(field,coord+drift+vec2(.07*sin(kind*17.),-clock*.027));',
 '   a*=tex.b*(.59+.60*curl.g);',
 '   float edge=clamp(.65*tex.a+.36*curl.a,0.,1.);',
 '   col*=.59+.83*edge;col+=vec3(.11,.072,.036)*edge*edge;',
 ' }else if(kind<2.){',
 // Flame. Heat is defined by a contour and advection, not a row of light discs.
 '   float t=clock*1.15+kind*11.;',
 '   vec2 uv=coord*vec2(.58,.75)+vec2(kind*18.,-.72*t);',
 '   vec2 n=texture2D(field,uv).rg-.5;',
 '   vec2 m=texture2D(field,uv*vec2(.7,1.25)+n*.18+vec2(t*.06,-t*.47)).gr-.5;',
 '   float v=coord.y;float u=p.x+(n.x*.38+m.x*.35+.12*sin(t+v*5.))*v;',
 '   float e=1.-abs(u)*1.3-v*.97+n.y*(.46+.71*v)+m.y*.62;',
 '   a*=smoothstep(-.04,.29,e)*smoothstep(.025,.16+n.x*.095,v)*(1.-smoothstep(.67,1.,v))*smoothstep(0.,.17,1.-abs(p.x));',
 '   col*=mix(vec3(.77,.15,.035),vec3(1.,.51,.075),smoothstep(.13,.53,e));',
 '   col+=vec3(0.,.37,.35)*smoothstep(.46,1.08,e);',
 ' }else if(kind<3.){',
 // Dust and the outer veil of steam.
 '   a*=tex.b*(.55+.87*tex.a); col*=.73+.51*tex.a;',
 ' }else{',
 // A thin twisting core inside each column of steam. It disperses at the top.
 '   float v=coord.y,t=clock*1.93+kind*11.;',
 '   vec2 n=texture2D(field,vec2(coord.x*.42,v*.82-clock*.15+kind*7.)).rg-.5;',
 '   float x=p.x+(sin(v*10.-t)*.24+.44*n.r)*(.41+v);',
 '   float a1=1.-smoothstep(.025,.15+v*.45,abs(x));',
 '   float a2=1.-smoothstep(.01,.12+v*.38,abs(x-.18+.32*sin(t*.71-v*6.)));',
 '   a*=(a1+.61*a2)*(.72+.5*n.g)*smoothstep(0.,.24,v)*(1.-smoothstep(.22,1.,v));',
 '   a*=1.-smoothstep(.76,1.,abs(p.x));',
 ' }',
 ' gl_FragColor=vec4(col,a);',
 '}'
].join('\n')
const glowFragment=[
 'varying vec4 tint; varying vec2 coord;',
 'void main(){vec2 p=2.*coord-1.;float d=max(0.,1.-dot(p,p));',
 ' gl_FragColor=vec4(tint.rgb,tint.a*d*d*d);}'
].join('\n')
const ribbonVertex=[
 'attribute vec4 tail;attribute vec4 tip;attribute vec4 rgba;attribute vec2 spec;',
 'varying vec4 tint;varying vec2 coord;varying float kind;',
 'void main(){',
 ' vec3 a=(modelViewMatrix*vec4(tail.xyz,1.)).xyz,b=(modelViewMatrix*vec4(tip.xyz,1.)).xyz;',
 ' vec2 span=b.xy*abs(a.z)-a.xy*abs(b.z);',
 ' vec2 up=vec2(-span.y,span.x)/max(.0001,length(span));',
 ' float t=position.x+.5;vec3 p=mix(a,b,t);',
 ' float r=mix(tail.w,tip.w,t);r=max(r,.00135*(-p.z)/projectionMatrix[1][1]);',
 ' p.xy+=up*(r*2.*position.y);',
 ' coord=vec2(t,position.y*2.);tint=rgba;kind=spec.x;',
 ' tint.a*=smoothstep(.19,.62,-p.z);',
 ' gl_Position=projectionMatrix*vec4(p,1.);',
 '}'
].join('\n')
const ribbonFragment=[
 'uniform sampler2D field;uniform float clock;',
 'varying vec4 tint;varying vec2 coord;varying float kind;',
 'void main(){',
 ' float t=coord.x,w=max(0.,1.-coord.y*coord.y),a=tint.a;',
 ' if(kind<.5){a*=w*w*(.26+.74*w*w*w*w)*smoothstep(0.,.29,t)*(.30+.70*t);}',
 ' else {',
 '   float n=texture2D(field,vec2(coord.y*.19+clock*.013,t*1.41)).r;',
 '   a*=w*w*(.63+.52*n)*smoothstep(0.,.05,t)*(1.-smoothstep(.91,1.,t));',
 '   if(kind>1.5)a*=(1.-t)*(1.-t);',
 ' }gl_FragColor=vec4(tint.rgb,a);',
 '}'
].join('\n')
const groundVertex=[
 'attribute vec3 base; attribute vec3 along; attribute vec3 across; attribute vec4 rgba;attribute float mode;',
 'varying vec4 tint;varying vec2 coord;varying float kind;',
 'void main(){coord=position.xy*2.;tint=rgba;kind=mode;',
 ' gl_Position=projectionMatrix*modelViewMatrix*vec4(base+coord.x*along+coord.y*across,1.);}'
].join('\n')
const groundFragment=[
 'uniform sampler2D field;uniform float clock;uniform vec2 shock;',
 'varying vec4 tint;varying vec2 coord;varying float kind;',
 'void main(){',
 ' vec4 n=texture2D(field,coord*.52);float d=length(coord);float f;',
 ' if(kind<.5){float r=d*(.87+.28*n.a);f=clamp(1.05-r,0.,1.);f=(.32+.54*n.r)*f*f+.66*(1.-smoothstep(.13,.35,r));}',
 ' else if(kind<1.5){f=max(0.,1.-d*d);f=f*f*(.65+.54*n.a);}',
 ' else if(kind<2.5){f=max(0.,1.-d);f=f*(.34+.66*f)*(.47+.75*n.g);}',
 // The panes of the night school, the open quay and the dark infirmary give
 // different reflections. On the medical table, only shelling disturbs them.
 ' else{',
 '   vec2 q=coord;float echo=length(q+vec2(.042,-.024))+.019*(n.r-.5)-1.68*shock.x;',
 '   float ring=shock.y*(1.-smoothstep(.012,.067,abs(echo))+.48*(1.-smoothstep(.005,.063,abs(echo+.32))));',
 '   q+=q/(d+.03)*ring*.16;',
 '   if(kind<3.6)q.y+=.018*sin(q.y*13.+clock*1.3+kind*6.)+.019*(n.r-.5);',
 '   float slit=abs(q.x+.34-.18*q.y);',
 '   float window=(1.-smoothstep(.145,.195,slit))*smoothstep(.02,.05,abs(q.y-.02))*smoothstep(.005,.023,slit);',
 '   if(kind>4.5)window=smoothstep(-.04,.02,q.y+.12*q.x)*(.68+.18*n.r);',
 '   float rim=(1.-smoothstep(.018,.064,abs(d-.952)))*smoothstep(.23,.94,-q.x-q.y*.61);',
 '   f=(.53*window+.75*rim+.085*(1.-q.x)+(.34+.68*abs(q.y-.29*q.x))*ring)*(1.-smoothstep(.91,1.,d));',
 ' }',
 ' gl_FragColor=vec4(tint.rgb,f*tint.a);',
 '}'
].join('\n')
function make(scene,id,options={}){
 const group=new T.Group();group.name='河岸 · 浮尘与战火';scene.add(group)
 let active=true,low=!!options.low,calm=!!options.calm,clock=0,airTime=0
 const dawn=!!scene.userData.dawn,night=id==='escape',war=night||id==='bank'||id==='fort'
 const fires=scene.userData.fxFire||[],smokes=scene.userData.fxSmoke||[]
 const random=stream(19371028),range=(a,b)=>a+(b-a)*random()
 const texture=new T.DataTexture(fieldPixels(),256,256,T.RGBAFormat,T.UnsignedByteType)
 texture.wrapS=texture.wrapT=T.RepeatWrapping
 texture.minFilter=T.LinearMipmapLinearFilter;texture.magFilter=T.LinearFilter;texture.generateMipmaps=true;texture.needsUpdate=true
 const owned=[texture]
 const uniforms={field:{value:texture},clock:{value:0},shock:{value:new T.Vector2()}}
 let concussion=-10,pressure=0
 function batch(vertexShader,fragmentShader,attributes,capacity,order,add=false){
  const geom=new T.InstancedBufferGeometry()
  geom.setIndex([0,1,2,2,3,0])
  geom.setAttribute('position',new T.Float32BufferAttribute([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0],3))
  const stride=Object.values(attributes).reduce((a,b)=>a+b,0)
  const buffer=new T.InstancedInterleavedBuffer(new Float32Array(capacity*stride),stride)
  buffer.setUsage(T.DynamicDrawUsage)
  let offset=0
  for(const name in attributes){
   const size=attributes[name]
   geom.setAttribute(name,new T.InterleavedBufferAttribute(buffer,size,offset))
   offset+=size
  }
  const material=new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,depthTest:true,depthWrite:false,transparent:true,toneMapped:false,
   side:T.DoubleSide,forceSinglePass:true,blending:add?T.AdditiveBlending:T.NormalBlending})
  const obj=new T.Mesh(geom,material);obj.name='fx.'+order;obj.frustumCulled=false;obj.renderOrder=order;obj.visible=false;group.add(obj)
  owned.push(material,geom)
  let count=0
  return {
   add(){if(count>=capacity)return
    const base=count++*stride;for(let i=0;i<stride;i++)buffer.array[base+i]=arguments[i]
   },
   begin(){count=0},
   finish(){geom.instanceCount=count;obj.visible=count>0
    if(count){
     if(buffer.clearUpdateRanges){buffer.clearUpdateRanges();buffer.addUpdateRange(0,count*stride)}
     buffer.needsUpdate=true
    }
   }
  }
 }
 const boardAttrs={anchor:3,spec:4,rgba:4},patchAttrs={base:3,along:3,across:3,rgba:4,mode:1}
 const marks=batch(groundVertex,groundFragment,patchAttrs,32,1)
 const pools=batch(groundVertex,groundFragment,patchAttrs,26,2,true)
 const smoke=batch(billboardVertex,plumeFragment,boardAttrs,148,3)
 const flames=batch(billboardVertex,plumeFragment,boardAttrs,64,4)
 const glow=batch(billboardVertex,glowFragment,boardAttrs,64,5,true)
 const beams=batch(ribbonVertex,ribbonFragment,{tail:4,tip:4,rgba:4,spec:2},246,6,true)
 const batches=[marks,pools,smoke,flames,glow,beams]

 // A fixed set of opaque chips. Truncated, asymmetrical stones and thin splinters
 // have different scales and tumbling velocities and settle against local ground.
 const rock=new T.DodecahedronGeometry(1,0),positions=rock.attributes.position
 for(let i=0;i<positions.count;i++){
  const x=positions.getX(i),y=positions.getY(i),z=positions.getZ(i)
  positions.setXYZ(i,x*(1+.18*y)+z*.15,y*.7+.25*x*z,z*(.95+.13*x))
 }
 rock.computeVertexNormals()
 const rockMaterial=new T.MeshLambertMaterial({color:0xffffff,flatShading:true})
 const chips=new T.InstancedMesh(rock,rockMaterial,96)
 chips.name='崩落 · 砖砂木屑';chips.frustumCulled=false;chips.visible=false
 chips.instanceMatrix.setUsage(T.DynamicDrawUsage)
 group.add(chips);owned.push(rock,rockMaterial,chips)
 const model=new T.Object3D(),color=new T.Color()
 // The west exterior has a raised loading platform. Stage geometry stays with
 // world.js. Floor heights here are only for scorch marks and settling chips.
 function floorAt(x,z){
  if(id!=='fort'||x>=-8)return 0
  return x>=-31.5&&x<=-14.5&&z>=1.12&&z<=7.24?-1.375:-2.085
 }
 // Laths and ember ends sit below the moving tongues of fire. Their silhouettes
 // keep the fire grounded when viewed at knee height on the quay.
 function burntWood(){
  const rng=stream(6039)
  const geo=new T.BoxGeometry(1,1,1),normals=geo.attributes.normal
  const shade=new Float32Array(normals.count*3)
  for(let i=0;i<normals.count;i++){
   const l=normals.getY(i)>.1?1:normals.getZ(i)>.1?.69:.47
   shade[i*3]=l;shade[i*3+1]=l;shade[i*3+2]=l
  }
  geo.setAttribute('color',new T.BufferAttribute(shade,3))
  const mat=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false})
  const pile=new T.InstancedMesh(geo,mat,fires.length*23)
  let k=0
  for(const fire of fires){
   const [x,,z,s]=fire,ground=floorAt(x,z)
   for(let j=0;j<23;j++){
    const plank=j<9,angle=TAU*rng(),r=rng()*(plank?.36:.52)
    const length=plank?.27+rng()*.57:.03+rng()*.104
    const height=plank?.024+rng()*.046:.011+rng()*.016
    const depth=plank?.034+rng()*.066:.023+rng()*.049
    const tilt=(rng()-.5)*(plank?.43:.19)
    model.position.set(x+s*r*Math.cos(angle),ground+s*(height*.49+.11*length*Math.abs(tilt)),z+s*r*Math.sin(angle)*.72)
    model.scale.set(s*length,s*height,s*depth)
    model.rotation.set(0,angle+.56+rng()*1.34,tilt,'YXZ')
    model.updateMatrix()
    pile.setMatrixAt(k,model.matrix)
    const hex=plank?[0x26171a,0x542a1b,0x391813,0x6a2d18][j%4]:[0xe8541b,0x8c3216,0xff932d,0x461e13][j%4]
    pile.setColorAt(k++,color.setHex(hex))
   }
  }
  pile.name='烧断的板条';group.add(pile);owned.push(geo,mat,pile)
 }
 if((night||id==='fort')&&fires.length)burntWood()
 // One local, falloff-limited light. Reuse it instead of creating lights for
 // every impact and forcing Three.js to recompile each scene material.
 const light=war?new T.PointLight(0xff9b54,0,6,2):null
 if(light){light.name='余火';group.add(light)}
 function pool(cap){
  const list=Array.from({length:cap},()=>({age:0,life:0}));let p=0
  return {list,take(life){const v=list[p];p=(p+1)%cap;v.age=0;v.life=life;v.fresh=true;return v}}
 }
 const streaks=pool(24),sparks=pool(116),pieces=pool(96),bursts=pool(12),scars=pool(26)
 function init(p,x,y,z,vx,vy,vz){p.x=x;p.y=y;p.z=z;p.vx=vx;p.vy=vy;p.vz=vz;return p}
 const loc=new T.Vector3(),normal=new T.Vector3(),tangent=new T.Vector3(),bitangent=new T.Vector3()
 const copy=(v,a)=>a?.isVector3?v.copy(a):v.fromArray(a)
 function trace(from,to,enemy=true){
  if(!active)return
  copy(loc,from);copy(normal,to)
  const length=loc.distanceTo(normal)
  if(length<.012||!Number.isFinite(length))return
  const o=init(streaks.take(.19+Math.min(.045,length*.0011)),loc.x,loc.y,loc.z,normal.x-loc.x,normal.y-loc.y,normal.z-loc.z)
  o.enemy=!!enemy;o.width=clamp(.009+.0007*length,.012,.031)
 }
 function eject(at,n,power,large){
  if(!active)return
  let p=clamp(Number(power)||0,0,2.4);if(!p)return
  copy(loc,at);copy(normal,n)
  if(!Number.isFinite(loc.x+loc.y+loc.z+normal.x+normal.y+normal.z))return
  if(normal.lengthSq()<.0001)normal.set(0,1,0);else normal.normalize()
  if(Math.abs(normal.y)>.94)tangent.set(1,0,0);else tangent.set(0,1,0)
  tangent.cross(normal).normalize();bitangent.crossVectors(tangent,normal)
  const x=loc.x+.009*normal.x,y=loc.y+.009*normal.y,z=loc.z+.009*normal.z
  if(large&&(id==='fort'||id==='bank')){
   const distance=id==='fort'?Math.hypot(x-3.74,z-3.72):Math.hypot(x-6.46,z-3.56)
   if(distance<24){
    pressure=sat(p/(1+.052*distance))*(1-smooth(sat((distance-18)/6)))
    concussion=clock
   }
  }
  const burst=init(bursts.take(large?2.85:1.04),x,y,z,normal.x,normal.y,normal.z)
  burst.p=p;burst.large=large;burst.seed=random()*TAU
  const ground=floorAt(x,z)
  const scar=init(scars.take(large?16:21),x,large?ground+.009:y,z,tangent.x,tangent.y,tangent.z)
  scar.sx=bitangent.x;scar.sy=bitangent.y;scar.sz=bitangent.z
  scar.size=(large?.88*sat(1-(y-ground)*.52):.129)*p
  if(light&&large){light.position.set(x,y+.76,z);light.distance=4.8+1.6*p}
  const wall=Math.abs(normal.y)<.6, scale=(low?.52:1)*(calm?.68:1)*Math.sqrt(p)
  for(let i=0;i<Math.round((large?25:9)*scale);i++){
   const a=random()*TAU,b=range(.3,1.27),c=Math.sin(b)
   const m=range(.43,1.12)*(large?6.85:3.37)*Math.sqrt(p)
   const j=Math.cos(a)*c*m,k=Math.sin(a)*c*m,h=Math.cos(b)*m
   const wood=wall&&i%3===0,sc=(large?.078:.037)*p*range(.28,1.04)
   const part=init(pieces.take(range(.74,1.55)),x,y,z,
    normal.x*h+tangent.x*j+bitangent.x*k,.52+normal.y*h+tangent.y*j+bitangent.y*k,
    normal.z*h+tangent.z*j+bitangent.z*k)
   part.w=sc*(wood?2.8:1);part.h=sc*(wood?.19:.67);part.l=sc*(wood?.29:.81)
   part.col=wood?(i%2?0xa78051:0x865637):[0x785440,0x64594c,0xa5957d,0xc0ad8e][i%4]
   part.spin=range(3,14);part.rot=range(-3,3)
   part.ground=Math.min(y,normal.y>.65&&!large?y:ground)
   const speed=Math.sqrt(part.vy*part.vy+19.6*(y-part.ground))
   part.hit=(part.vy+speed)/9.8
   part.rebound=speed*(wood?.15:.21)
  }
  for(let i=0;i<Math.round((large?35:10)*scale);i++){
   const a=random()*TAU,m=(large?8.3:4.7)*range(.33,1.23)*Math.sqrt(p)
   const u=m*Math.cos(a),v=m*Math.sin(a),w=m*range(.26,1.08)
   const s=init(sparks.take(range(.12,large?.86:.40)),x,y,z,
    normal.x*w+tangent.x*u+bitangent.x*v,.46+normal.y*w+tangent.y*u+bitangent.y*v,
    normal.z*w+tangent.z*u+bitangent.z*v)
   s.w=(large?.011:.006)*range(.58,1.23);s.temp=random()
  }
 }
 function impact(at,n=[0,1,0],power=1){eject(at,n,power,false)}
 function blast(at,power=1){eject(at,[0,1,0],power,true)}


 function tick(list,dt){
  for(let i=0;i<list.length;i++){
   const p=list[i];if(p.age>=p.life)continue
   if(p.fresh)p.fresh=false;else p.age+=dt
  }
 }
 // All temporal changes are sampled from stage time. No timers run in another chapter.
 function events(dt,eye){
  tick(streaks.list,dt);tick(sparks.list,dt);tick(pieces.list,dt);tick(bursts.list,dt);tick(scars.list,dt)
  let brightest=0
  for(const s of scars.list)if(s.age<s.life){
   const z=s.size
   marks.add(s.x,s.y,s.z,s.vx*z,s.vy*z,s.vz*z,s.sx*z,s.sy*z,s.sz*z,.062,.047,.03,.87*sat((s.life-s.age)*.52),0)
  }
  for(const s of streaks.list)if(s.age<s.life){
   const t=s.age/s.life,fade=(1-t)*(1-t)*(calm?.43:1)
   const head=sat(.71+t*2.7),tail=t*.84,n=s.width
   const x=s.x+s.vx*tail,y=s.y+s.vy*tail,z=s.z+s.vz*tail
   const a=s.x+s.vx*head,b=s.y+s.vy*head,c=s.z+s.vz*head
   beams.add(x,y,z,n*.45,a,b,c,n,1,s.enemy?.62:.87,s.enemy?.27:.49,.98*fade,0,0)
   if(!low&&!calm)beams.add(x,y,z,n*1.7,a,b,c,n*4,1,.41,.13,.32*fade,0,0)
   if(!calm)glow.add(a,b,c,n*13,n*13,0,0,1,.53,.2,.77*fade)
  }
  for(const s of sparks.list)if(s.age<s.life){
   const t=s.age+.018,h=Math.max(0,t-.021),f=1-Math.exp(-3.3*t),g=1-Math.exp(-3.3*h)
   const w=s.w
   beams.add(s.x+s.vx*g*.303,s.y+s.vy*g*.303-h*h*2.78,s.z+s.vz*g*.303,w*.37,
    s.x+s.vx*f*.303,s.y+s.vy*f*.303-t*t*2.78,s.z+s.vz*f*.303,w,
    1,.42+s.temp*.45,.09+s.temp*.27,(1-s.age/s.life)*(calm?.6:1),0,0)
  }
  let count=0
  for(const p of pieces.list)if(p.age<p.life){
   const t=p.age+.021,u=Math.min(t,p.hit),v=clamp(t-u,0,p.rebound/4.9)
   const flight=u*(1-.18*u)+v*.24
   const y=t>p.hit?p.ground+v*(p.rebound-4.9*v)+p.h*.57:p.y+p.vy*t-4.9*t*t
   const shrink=sat((p.life-p.age)*4)
   model.position.set(p.x+p.vx*flight,y,p.z+p.vz*flight)
   model.scale.set(p.w*shrink,p.h*shrink,p.l*shrink)
   const spin=p.spin*(u+.3*v),rolling=1-sat((t-u)*6)
   model.rotation.set((p.rot+spin)*rolling,p.rot-spin*.7,spin*rolling,'YXZ')
   model.updateMatrix()
   chips.setMatrixAt(count,model.matrix);chips.setColorAt(count,color.setHex(p.col));count++
  }
  chips.count=count;chips.visible=!!count
  if(count){chips.instanceMatrix.needsUpdate=true;chips.instanceColor.needsUpdate=true}
  for(const b of bursts.list)if(b.age<b.life){
   const t=b.age+.015,f=sat(t/b.life),p=b.p
   const size=(b.large?1.95:.57)*p
   const d2=eye?(eye.x-b.x)**2+(eye.y-b.y)**2+(eye.z-b.z)**2:1e6
   const visible=.22+.78*smooth(sat((Math.sqrt(d2)-.35)/(size*1.6)))
   const expand=1-Math.exp(-(b.large?3:6)*t)
   const x=b.x+b.vx*expand*size*.43,y=b.y+b.vy*expand*size*.41,z=b.z+b.vz*expand*size*.43
   const heat=Math.exp(-t*(b.large?4.3:19)),dimmer=visible*(calm?.25:1)
   const count=b.large?(low?4:9):(low?2:4)
   for(let j=0;j<count;j++){
    const angle=j*2.381+b.seed
    const radius=expand*(.13+.28*(j%3))*size
    const w=size*(.24+expand*(.6+.19*(j%3))),h=w*(.73+.26*(j%2))
    const vx=x+Math.sin(angle)*radius+.14*t
    const vy=y+t*(b.large?.94:.39)+Math.sin(angle*5.36)*radius*.31
    const vz=z+Math.cos(angle)*radius
    const tint=visible*(1-f)*(b.large?.56:.70)/(low?.84:1)
    if(b.large)smoke.add(vx,vy,vz,w*1.39,h*1.73,angle+.36*t,j*.09,
     .24+heat*.39,.223+heat*.192,.206+heat*.07,tint)
    else smoke.add(vx,vy,vz,w*1.18,h*1.32,angle+.62*t,2.2,
     .78,.67,.53,tint*.68)
   }
   if(b.large&&t<.84){
    const num=low?2:4
    for(let i=0;i<num;i++){
     const a=b.seed+i*2.3,r=expand*p*(1-t*.37),height=(.56+expand*3.6)*(1-t)*p
     flames.add(x+Math.cos(a)*r*.78,b.y+.38*height+expand*t*1.44,z+Math.sin(a)*r*.78,
      height*(1.12-.13*i),height,a*.045,1.14+.17*i,1,.96,.8,visible*sat(1-t/.84)*(calm?.41:.94))
    }
    const intensity=heat*dimmer
    if(!calm)brightest=Math.max(brightest,Math.min(16,p*16)*intensity)
    glow.add(x,y+size*.22,z,size*3,size*2.1,0,0,1,.44,.12,.87*intensity)
   }else if(!b.large&&t<.17){
    glow.add(x,y,z,p*.58,p*.51,0,0,1,.72,.37,heat*.78*dimmer)
   }
  }
  if(light)light.intensity=brightest
 }
 function ambientFires(t){
  const count=low?2:4,chars=low?4:15
  for(let j=0;j<fires.length;j++){
   const fire=fires[j],x=fire[0],y=fire[1],z=fire[2],s=fire[3],g=dawn?.45:1
   const n=.85+.12*Math.sin(t*7.9+x)+.06*Math.sin(t*11.4+z)
   const intensity=calm?.82:n
   // Scorched contact pools are depth-tested on the road, clear of the escape route.
   if(night||id==='fort'){
    const floor=floorAt(x,z)+.016
    const X=x,Z=night?z-.47:z
    marks.add(X,floor,Z,s*.68,0,0,0,0,s*.57,.088,.054,.03,.91,0)
    pools.add(X,floor+.003,Z,s*.99,0,0,0,0,s*1.23,.99,.38,.07,.61*intensity,2)
   }
   const level=night||id==='fort'?floorAt(x,z)-.028:y-1
   glow.add(x,level+.34*s,z,s*2.25,s*2.34,0,0,1,.37,.09,.38*intensity*g)
   for(let i=0;i<count;i++){
    const seed=.31+i*2.6+j*1.8
    const rise=(.76+.15*Math.sin(t*2.3+seed)+.16*Math.cos(seed*2.8))*s
    const u=x+Math.sin(seed)*s*.31,v=z+Math.cos(seed*1.1)*s*.31
    flames.add(u,level+rise*.47,v,rise*(.76+.32*(i%2)),rise,
     -.13+.10*Math.sin(t*2.13+seed),1.075+.192*i+.031*(j%5),.99,.93,.8,g*(.74+.13*intensity))
   }
   for(let i=0;i<chars;i++){
    const age=fract((i+1)*.6108+t*(.33+.041*(i%7))+.13*j)
    const phase=i*3.01+j*1.3,span=s*(.38+.45*age)
    const u=x+Math.sin(phase+t*.43)*span+.16*s*age
    const v=z+Math.sin(phase*1.63+t*.87)*span*.73
    const w=level+s*(.13+age*(1.1+.35*(i%3))),r=s*(.0018+.0011*(i%4))
    beams.add(u,w,v,r,u+.025*Math.cos(phase+t),w+.062*s,v,r*.29,.99,.49,.11,
     Math.sin(Math.PI*age)*g*(calm?.46:.81),0,0)
   }
  }
  for(let k=0;k<smokes.length;k++){
   let [x,y,z,s]=smokes[k]
   const count=low?6:11
   for(let j=0;j<count;j++){
    const phase=j*2.49+k*2.19
    const a=fract(j/count+t*(.021+.025/(s*.28)))
    const width=s*(.39+a*.89+.084*Math.sin(phase))
    const h=y+s*(.033+a*1.62)
    const wind=dawn?-.64:.85
    let u=x+s*(wind*a*(.52+.58*a)+.14*Math.sin(phase+t*.36))
    if(dawn)u=x<0?Math.min(u,-11-width*.49):Math.max(u,1+width*.48)
    const v=z+Math.cos(phase)*s*.16
    const alpha=sat(a*7)*(1-smooth(sat((a-.57)/.43)))*(low?.91:.68)
    const grey=night?.14+.02*a:dawn?.46+a*.14:.184+a*.08
    smoke.add(u,h,v,width,width*1.18,t*.076+phase,.068*j,grey*.97,grey,grey*1.03,alpha*(dawn?.37:.97))
   }
  }
 }
 // The moving light is an atmospheric sweep above the water, not an instruction
 // about when a scripted burst will fire. No damage or sound is generated here.
 function nightSearch(t){
  const x=1+Math.sin(t*.38+.21)*12.4,z=2.2+Math.cos(t*.53)*1.3
  const dx=19-x,dz=26-z,len=Math.sqrt(dx*dx+dz*dz)
  const opacity=calm?.61:1
  beams.add(19,15,26,.51,x,-.32,z,2.52,.72,.86,1,.188*opacity,1,0)
  if(!low)beams.add(19,15,26,.68,x,-.32,z,3.98,.65,.82,1,.073*opacity,1,0)
  pools.add(x,.012,z,dx/len*3.9,0,dz/len*3.9,-dz/len*1.98,0,dx/len*1.98,.76,.88,1,.37*opacity,1)
 }
 function hotTea(t,x,y,z,i,quay){
  const strength=quay?.72:1
  if(!low)smoke.add(x,y+.263,z,.147,.268,quay?-.23:0,3.16+.2*i,.99,.96,.89,.136*strength)
  for(let j=0;j<(low?3:6);j++){
   const k=fract(j*(low?1/3:1/6)+t*.37+.71*i),r=.056+.107*k
   const u=x+Math.sin((k+t*.21)*9.+i)*.028*k+(quay?.051*k:0)
   smoke.add(u,y+.162+.24*k,z,r,r*1.24,2.8*j+t*.68,2.2,.97,.94,.85,
    Math.sin(k*Math.PI)*(low?.13:.059)*strength)
  }
 }
 function quietLight(t){
  if(id==='fort')pools.add(3.74,1.0475,3.72,.067,0,0,0,0,.067,.9,.91,1,.34,4)
  if(id==='bank'){
   pools.add(6.46,1.3175,3.56,.067,0,0,0,0,.067,.9,.94,1,.28,5)
   if(!dawn)hotTea(t,6.46,1.18,3.56,0,true)
  }
  if(id==='home'){
   for(let i=0;i<2;i++){
    const x=i?-2.39:-2.71
    pools.add(x,1.0175,-4.04,.067,0,0,0,0,.067,1,.85,.58,.32,3+i*.3)
    hotTea(t,x,.88,-4.04,i,false)
   }
   for(let j=-1;j<2;j++){
    const z=j*4
    if(!low)beams.add(-5.03,2.48,z,.71,-1.15,.42,z+1.12,1.5,1,.81,.45,.074,2,0)
    pools.add(-3.86,.016,z,1.37,0,.33,-.28,0,.94,1,.73,.45,.081,1)
   }
  }
  if(id==='fort'&&!low){
   beams.add(-1.43,2.98,5.75,.44,1.85,.16,-2.14,1.29,1,.81,.61,.079,2,0)
   beams.add(-.66,2.93,5.75,.51,2.41,.16,-2.14,1.52,1,.83,.66,.058,2,0)
   for(const z of [-3.34,2.47])beams.add(-7.93,2.74,z,.89,-2.46,.21,z-1.6,1.72,.97,.79,.55,.09,2,0)
  }
 }
 function update(dt,cam){
  if(!active)return
  dt=Number.isFinite(dt)?clamp(dt,0,.28):0;clock+=dt
  airTime+=dt*(calm?.55:1)
  uniforms.clock.value=airTime
  uniforms.shock.value.set(Math.min(1,clock-concussion),pressure*(calm?.34:1))
  for(const b of batches)b.begin()
  if(war)ambientFires(airTime)
  if(night)nightSearch(airTime)
  quietLight(clock)
  events(dt,cam?.position)
  for(const b of batches)b.finish()
 }
 function set(opts={}){
  if('calm' in opts)calm=!!opts.calm
  if('low' in opts)low=!!opts.low
  if(calm&&light)light.intensity=0
 }
 function dispose(){
  if(!active)return
  active=false;group.removeFromParent()
  for(let i=0;i<owned.length;i++)owned[i].dispose()
  group.clear()
 }
 return {update,trace,impact,blast,set,dispose}
}
window.RiverFX={make}
})(THREE);

