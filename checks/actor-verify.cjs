// Deterministic local checks for pose/act. No renderer or outside model files.
const assert=require('node:assert/strict')
global.window=global;global.THREE=require('../vendor/three.min.js');require('../src/people.js')
const R=RiverPeople,V=THREE.Vector3
const actors=[['man'],['woman'],['camp'],['worker',1],['ally',1],['civilian',1],['soldier'],['enemy',3]]
const gestures=['none','cover','heart','reach','support','point','offer','hold','write','nod']
const actions=['idle','walk','wave','crouch','fire']
const moods=['quiet','brave','smile','soft','sad','fear']
const v=new V()
let frames=0,bones=0,maxLengthError=0,maxRifleOffset=0,blinks=0,contacts=0,minMuzzle=Infinity
for(const type of actors){
 const g=R.make(...type),r=g.userData.rig,orig=r.expressions.geometry
 const group=new THREE.Group()
 group.position.set(1,.5,-2);group.rotation.y=.72;group.add(g);g.rotation.y=-.59
 const at=(x,y,z)=>g.localToWorld(new V(x,y,z))
 const targetA=at(-.12,1.31,.45),targetB=at(.12,1.29,.44),look=at(.25,1.48,.78)
 let t=0
 for(const action of actions)for(let k=0;k<gestures.length;k++)for(let f=0;f<31;f++){
  const dt=1/(k%2?60:30);t+=dt
  const p={gesture:gestures[k],mood:moods[k%moods.length],speaking:f<14,weight:f<25?1:0,look:f<24?look:null}
  const directed=k===7&&action==='idle'
  if(directed){p.target=r.gun?targetB:targetA;p.otherTarget=targetB.toArray()}
  R.pose(g,t,action);R.act(g,t,dt,p);group.updateMatrixWorld(true)
  frames++
  assert(r.dynamic&&r.dynamic!==orig)
  assert(r.dynamic.attributes.position.array.every(Number.isFinite))
  g.traverse(o=>assert(o.matrixWorld.elements.every(Number.isFinite)))
  if(r.acting.blink>.86)blinks++
  if(r.gun)minMuzzle=Math.min(minMuzzle,r.gun.localToWorld(v.set(0,.008,.846)).y-group.position.y)
  for(const a of r.arms){
   const {up,lo,hand,s}=a
   assert.equal(hand,R.hand(g,s))
   for(const [a,b] of [[up,lo],[lo,hand]]){
    assert(Math.abs(a.quaternion.length()-1)<1e-8)
    const err=Math.abs(a.position.distanceTo(b.position)-.308)
    maxLengthError=Math.max(maxLengthError,err);bones++
    assert(err<1e-8)
   }
   if(a.grip)assert(a.grip.reduce((sum,n)=>sum+n,0)<1.001)
   if(r.gun&&s===-1){
    v.set(-.011,-.043,.026).applyQuaternion(r.gun.quaternion).add(r.gun.position)
    maxRifleOffset=Math.max(maxRifleOffset,v.distanceTo(hand.position))
   }
   if(directed&&f===24&&(!r.gun||s===1)){
    const err=hand.getWorldPosition(v).distanceTo(s===1?targetB:targetA)
    assert(err<.001,'hand missed target: '+err);contacts++
   }
  }
 }
 R.pose(g,0);R.act(g,0,0,{look:[NaN],target:[NaN],gesture:'hold',otherTarget:[NaN]})
 R.release(g);assert.equal(r.dynamic,null);assert.equal(r.expressions.geometry,orig)
 R.pose(g,.01);R.act(g,.01,.01,{});R.release(g)
}
let fps=R.rifle()
for(let i=0;i<101;i++){R.aim(fps,i/100);R.bolt(fps,i/100);fps.updateMatrixWorld(true);fps.traverse(o=>assert(o.matrixWorld.elements.every(Number.isFinite)))}
assert(blinks>0);assert(maxRifleOffset<1e-8);assert(minMuzzle>.04,String(minMuzzle))
console.log({actors:actors.length,frames,bones,maxLengthError,maxRifleOffset,minMuzzle,blinks,contacts})

