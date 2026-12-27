// Planted soles through interruption, pause, restart, combat and rapid fire.
const assert=require('node:assert/strict')
global.window=global;global.THREE=require('../vendor/three.min.js');require('../src/people.js')
const R=RiverPeople,V=THREE.Vector3
let minHeight=1,maxSlide=0,steps=0,maxDelta=0,maxMuzzleDip=Infinity
for(const type of [['ally',1],['soldier'],['civilian',1],['woman'],['worker',1],['camp']]){
 const actor=R.make(...type),r=actor.userData.rig
 actor.position.set(-9.64,0,.15);actor.rotation.y=-Math.PI*.5
 let t=0,last=null
 const step=(motion,dt,props={})=>{
  t+=dt;R.pose(actor,t,motion);R.act(actor,t,dt,props)
  actor.updateMatrixWorld(true);steps++
  if(r.gun)maxMuzzleDip=Math.min(maxMuzzleDip,r.gun.localToWorld(new V(0,.008,.846)).y)
  return r.legs.map(l=>l.foot.localToWorld(new V(0,-.068,.032)))
 }
 const first=step('crouch',1/60)
 for(const [act,n,dt] of [['crouch',30,1/60],['idle',12,1/60],['idle',23,0],['crouch',6,1/60],['idle',49,1/60],['crouch',25,1/60],['idle',40,1/60]]){
  for(let i=0;i<n;i++){
   const prev=last
   const soles=step(act,dt,{gesture:'reach',mood:'brave',look:[-11,1.35,.71],target:[-10.081,1.12,.434]})
   last=r.hips.position.y
   if(prev!==null){
    const dh=last-prev
    maxDelta=Math.max(maxDelta,Math.abs(dh))
    if(dt===0)assert.equal(last,prev)
    // The base pose approximates hip roll. Allow one tenth millimetre at its seam.
    if(act==='idle')assert(dh>=-.0001,'sank on rising '+dh)
    if(act==='crouch')assert(dh<=.0001,'rose on crouching '+dh)
   }
   for(let j=0;j<2;j++){
    minHeight=Math.min(minHeight,soles[j].y)
    maxSlide=Math.max(maxSlide,soles[j].distanceTo(first[j]))
   }
  }
 }
 assert.equal(r.acting.crouch,0)
 const old=step('idle',1/60)
 step('crouch',.1);step('fire',1/60)
 assert.equal(r.acting.crouch,0)
 step('walk',1/60);assert.equal(r.acting.crouch,0)
 step('wave',1/60);assert(R.hand(actor,1).position.y>.68)
 R.release(actor)
}
assert(maxSlide<.001,'foot slide '+maxSlide);assert(minHeight>-.001);assert(maxDelta<.065,'height jump '+maxDelta)
const e=R.make('enemy',2),rig=e.userData.rig
for(let i=0;i<100;i++){
 const action=['crouch','idle','walk','wave','fire'][i%5]
 e.rotation.z=-Math.min(1,i/30)*Math.PI*.5
 R.pose(e,i/60,action)
 const old=rig.legs.map(l=>l.foot.getWorldPosition(new V()))
 const z=e.rotation.z,hips=rig.hips.position.clone()
 R.act(e,i/60,1/60,{})
 for(let j=0;j<2;j++)assert(old[j].distanceTo(rig.legs[j].foot.getWorldPosition(new V()))<1e-9)
 assert.equal(e.rotation.z,z);assert.equal(rig.acting.crouch,0);assert(hips.equals(rig.hips.position))
}
const a=R.make('ally',1)
a.position.set(-9.64,0,.15);a.rotation.y=-Math.PI*.5
for(let i=0;i<63;i++){
 R.pose(a,i/60,'crouch')
 R.act(a,i/60,1/60,{mood:'fear',gesture:'reach',look:[-9.742,.115,.345],target:[-9.782,.22,.366]})
}
const toe=a.userData.rig.legs[1].foot.localToWorld(new V(0,.052,.086)),finger=R.hand(a,1).localToWorld(new V(-.008,-.11,.023))
const error=toe.distanceTo(finger);assert(error<.013)
console.log({steps,minHeight,maxSlide,maxDelta,maxMuzzleDip,enemyFrames:100,fingerToKnot:error})

