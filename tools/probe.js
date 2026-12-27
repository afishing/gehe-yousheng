window.probe={
 load,act,go(p){player.set(...p)},face(p,f=62){face(p,f,true)},world:()=>world,
 get s(){
  return {phase,cp,paused,activePanel,choices:buttons.length,main,side,player:player.toArray(),yaw,pitch,local,battle,carry,info:renderer?.info.render,camera:cam?.position.toArray(),enemies:world?.enemies.map(e=>({alive:e.alive,z:e.z})),data:d,gl:renderer?.getContext().getError(),voice:spoken,active:S.active(),energy:S.energy(),
  speaker:$('who').textContent,dialog:$('line').textContent,action:effort?.title,tt:effort?.t,dur:effort?.seconds,shot:film?.index,total:film?.list.length,t:film?.t,caption:$('shotDate').textContent,camFov:cam?.fov,shadows:renderer?.shadowMap.enabled,clock}
 },
 advance(which=0,optional=false){
  if(phase==='film')skipped()
  else if(phase==='care'){gripDown=true;progress(40)}
  else if(phase==='talk')buttons.length?select(which):next()
  else if(phase==='walk'){let t=optional&&side?side:main;player.set(...t.p);player.y=1.56;t.fn()}
  else if(phase==='draw'){$(which?'lamp':'moon').click();$('keep').click()}
  else if(phase==='fight'){
    for(let i=0;i<320&&phase==='fight';i++){local+=.08;clock+=.08;updateBattle(.08);orient();shoot();if(!battle.ammo)reload()}
  }else if(phase==='escort'){player.x=carry.leading?15.05:0;player.z=1.1;updateEscort(.01)}
 },
 seekCare(u){if(effort){gripDown=true;progress(effort.seconds*u-effort.t);gripDown=false}},
 seekFilm(i,u=.8){if(film){while(film&&film.index<i)rollFilm(100);if(film&&film.index===i)rollFilm(Math.max(0,film.phase.seconds*u-film.t))}},
 skip(t){for(let i=0;i<t;i++){if(phase==='fight')updateBattle(.08);if(phase==='escort')updateEscort(.08);local+=.08}},
 feel(){phase==='fight'&&orient()},resume,menu,pause,retry,resetTake,world:()=>world,
 settle(n=40){
  if(frame&&phase==='talk')frame.t+=1.276;
  if(looking){yaw=looking.yaw;pitch=looking.pitch;cam.fov=looking.fov}
  for(let i=0;i<n;i++){world.update(clock);animateCast(.04)}
 },
 filmHold(value){window.freezeFilm=value},
 shot(dir){if(dir)setView(aimView(...dir));return frame},
 set(a){Object.assign(settings,a);ui();resize()},
 atlas(){return {phase,cp,label:main?.label,line:currentLine,speaker,cam:cam.position.toArray(),look:cam.getWorldDirection(new V()).toArray(),fov:cam.fov,at:frame?.q,
  characters:Object.fromEntries(Object.entries(cast).filter(([k,a])=>a?.visible).map(([k,a])=>[k,{feet:a.position.toArray(),eyes:eye(a),hand:R.hand(a,k==='manfu'&&cp!==6?1:-1).getWorldPosition(new V()).toArray()}]))}},
 trigger(k){S.speak(k)},beats(){return memory},render(){world.update(clock);animateCast(.04);renderer.render(world.scene,cam)}
}
