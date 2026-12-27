/* 隔河有声 · 原创配乐《那头》
 * 4/4，四分音符 = 68。E4 → A4 → F♯4 是问句，D4 延至相见才落下。
 * 右侧为弱起的双弦击弦琴，左侧为带气息的管声和低音弦。
 * 每段按拍记谱。段尾无缝接环境声，等到下一轮才重新起句。
 * 配乐和拟音由 Web Audio 合成。对白试配及河岸人群为游戏内置的录音。
 */
(() => {
  'use strict';
  const W = window, beat = 60 / 68, rand = (a,b) => a + (b-a)*Math.random();
  const hz = key => 440 * 2 ** ((key-69)/12);
  let ac, master, tape, live, timer, selected = 'menu', muted = false, paused = false;
  const strings = new Map();
  // [起拍, MIDI, 强度, 管声持续拍数]，无末项为击弦。末尾留出的拍数也计入循环。
  const question = [[.1,64,.85],[.82,69,.79],[2.5,66,.89]];
  const reply = [[4.5,59,.55],[5,64,.60],[6.5,62,.91]];
  const offset = (seq,n) => seq.map(([t,...note])=>[t+n,...note]);
  const songs = {
    menu: [44, [
      [0,47,.50],[.62,54,.43],...offset(question,1),[3,57,.42],
      [5.5,50,.44],[6.25,57,.46],[7,64,.45,3.8],[10,61,.38],
      [13,54,.39],[13.62,61,.38],[14,57,.46,3],[16.4,59,.57]
    ]],
    home: [52, [
      ...question,[1,50,.45],[1.5,57,.41],[4,47,.54],[4.5,54,.35],[5,59,.53,2.4],
      [7,62,.55],[8,64,.57],[8.65,66,.48],[10,57,.64],[11,61,.5],
      [12,43,.42],[12.52,50,.40],[13,62,.46,4],[15.4,59,.39],[16,57,.55],
      [20.5,54,.52],[21.5,64,.45],[22.3,61,.51]
    ]],
    dawn: [57, [
      [0,47,.38,4],[1.5,59,.4],[2.5,64,.55,3],[6,57,.48],[6.5,61,.38],[8,69,.65,2.4],
      [10,66,.56],[12,52,.43,3],[14,54,.43],[15,59,.31],[16,62,.68,4],
      [18,57,.47],[19,64,.46],[21,66,.52],[22,62,.45],[23,50,.39,3]
    ]],
    bank: [56, [
      [0,47,.51],[.58,54,.44],[2,64,.54,3.2],[3,57,.41],[5.5,69,.62],
      [7,66,.65],[9,52,.56],[9.63,59,.43],[11,62,.44,2.5],[14,61,.49],
      [20,47,.42],[21,52,.38],[22.5,57,.45]
    ]],
    fort: [64, [
      [1,40,.44,4],[3.5,59,.48],[5,54,.5],[9,47,.40],[12,52,.41],
      [12.83,57,.48],[14.5,54,.48],[19,49,.46,4]
    ]],
    siege: [68, [[6,35,.28,5],[10,42,.27,3],[29,40,.30,4.5]]],
    escape: [40, [
      [0,35,.60,5],[1,54,.38],[2,57,.35],[3.5,61,.42],[4.5,59,.47],
      [6,40,.45,4],[7,52,.35],[9,57,.42],[11,54,.40,4],[14,49,.39]
    ]],
    visit: [60, [
      ...question,...reply,[2,47,.45,3],[5,45,.38],[6.5,50,.45],[7.25,57,.38],
      [9,64,.44,1],[9.84,69,.43,1.8],[11.52,66,.51,1.6],[13,43,.43],[13.56,50,.38],
      [14,59,.67],[15.4,64,.64],[17,62,.75,3.5],[17.04,50,.41],[17.69,57,.41],
      [20,66,.48],[21,64,.36],[22,62,.55]
    ]],
    credits: [48, [
      [0,50,.54],[.57,57,.43],[1,64,.58,1],[1.8,69,.55,1.9],
      [3.5,66,.70,2],[4,47,.46],[4.54,54,.39],...offset(reply,1),
      [7.54,50,.48],[8.15,57,.39],[9.5,62,.59,2],[11,64,.47,1.6],
      [12,43,.51],[12.6,50,.41],[13,71,.68],[14.5,69,.69],[16,66,.73],
      [17,45,.43],[17.55,52,.41],[18.3,64,.55,3.8],
      [20,47,.5],[20.7,54,.45],...offset(question,21),...offset(reply,21),
      [24,43,.42],[24.6,50,.46],[25,59,.51,2.5],[27.56,50,.52],
      [28.15,57,.41],[28.93,66,.35],[30,62,.45,3]
    ]]
  };
  // 风、河水、屋内底噪、远炮平均间隔秒数、配乐增益。
  const mix = {
    menu:[.034,.037,.008,0,.91], home:[.014,.009,.020,0,.91],
    dawn:[.025,.032,.004,24,.87], bank:[.032,.034,.003,14,.80], fort:[.020,.012,.030,10,.80],
    siege:[.026,.006,.040,9,.68], escape:[.044,.027,.014,7,.80],
    visit:[.024,0,.010,0,1], credits:[.022,.032,.006,0,1]
  };
  function amp(v, out) {
    const n=ac.createGain(); n.gain.value=v; n.connect(out); return n;
  }
  function stereo(p,out) {
    if (!ac.createStereoPanner || !p) return out;
    const n=ac.createStereoPanner(); n.pan.value=Math.min(1,Math.max(-1,p)); n.connect(out); return n;
  }
  function filter(type, f, q, out) {
    const n=ac.createBiquadFilter(); n.type=type;
    n.frequency.value=f; n.Q.value=q; n.connect(out); return n;
  }
  function source(s, node, out, t, length, skip=0) {
    node.connect(out); s.voices.add(node);
    node.onended=()=>{s.voices.delete(node); node.disconnect();};
    if (skip) node.start(t,skip); else node.start(t);
    if (length) node.stop(t+length+.015);
  }
  function env(out,t,length,v,rise) {
    const g=amp(0,out), a=g.gain;
    a.setValueAtTime(0,t);
    a.linearRampToValueAtTime(v,t+rise);
    a.exponentialRampToValueAtTime(.00001,t+length);
    return g;
  }
  function tone(s,t,p,f,end,v,d,attack=.002) {
    const n=ac.createOscillator(); n.frequency.setValueAtTime(f,t);
    if (end!==f) n.frequency.exponentialRampToValueAtTime(end,t+d*.65);
    source(s,n,env(stereo(p,s.out),t,d,v,attack),t,d);
  }
  function hiss(s,t,p,type,f,q,v,d,attack=.002,end=0) {
    const b=ac.createBufferSource(); b.buffer=tape; b.loop=true;
    const eq=filter(type,f,q,env(stereo(p,s.out),t,d,v,attack));
    if(end) {eq.frequency.setValueAtTime(f,t);eq.frequency.exponentialRampToValueAtTime(end,t+d*.86);}
    source(s,b,eq,t,d,rand(0,tape.duration*.93));
  }
  // 弦桥上的两根略微失谐的弦，分音越高衰减越快。按音高缓存，避免反复生成。
  function wire(key) {
    if (strings.has(key)) return strings.get(key);
    const rate=24000, f=hz(key), len=2.85*(220/f)**.24;
    const b=ac.createBuffer(1,Math.ceil(rate*len),rate), a=b.getChannelData(0);
    for (const [k,v,loss,detune] of [[1,.53,6.6,0],[1,.34,7,1.45],[2,.31,10,.9],[3,.19,14,1.4],[4,.071,20,2],[6,.044,34,4],[8,.025,52,9]]) {
      const step=2*Math.PI*(f*k*(1+.00013*k*k)+detune)/rate;
      const fall=Math.exp(-loss/a.length);
      let level=v;
      for (let i=0;i<a.length && level>.00008;i++,level*=fall) a[i]+=level*Math.sin(i*step);
    }
    for(let i=0;i<180;i++) a[i]=a[i]*Math.min(1,i/78)+rand(-.047,.047)*Math.sin(i*Math.PI/180);
    strings.set(key,b); return b;
  }
  function note(s,t,key,v,len) {
    const f=hz(key); v*=rand(.95,1.04);
    if (!len) {
      const b=ac.createBufferSource(); b.buffer=wire(key);
      b.detune.value=rand(-1.5,1.5);
      source(s,b,amp(.135*v,stereo(key<57?-.17:.20,s.music)),t,b.buffer.duration);
      return;
    }
    const d=len*beat, low=key<50, pan=stereo(low?.06:-.19,s.music);
    const g=amp(0,pan), a=g.gain, v0=v*(low?.13:.091);
    a.setValueAtTime(0,t);
    a.linearRampToValueAtTime(v0,t+Math.min(d*.34,low?.83:.25));
    a.linearRampToValueAtTime(v0*.72,t+d*.74);
    a.exponentialRampToValueAtTime(.0001,t+d+.35);
    const vib=ac.createOscillator(), vibrato=ac.createGain();
    vibrato.gain.value=low?2.5:6;
    vib.frequency.value=rand(4.1,4.7);
    for(const [k,gain] of [[1,1],[2,low?.54:.16],[3,low?.24:.059]]) {
      const o=ac.createOscillator(); o.frequency.setValueAtTime(f*k*.987,t);
      o.frequency.exponentialRampToValueAtTime(f*k,t+.12);
      vibrato.connect(o.detune);
      source(s,o,amp(gain,g),t,d+.4);
    }
    source(s,vib,vibrato,t,d+.4);
    const air=ac.createBufferSource(); air.buffer=tape; air.loop=true;
    source(s,air,filter('bandpass',f*4,2,amp(.18,g)),t,d+.37,rand(0,3));
  }
  function bed(s,type,f,q,p,v,rate) {
    if(!v) return;
    const g=amp(v,stereo(p,s.out));
    const lfo=ac.createOscillator(); lfo.frequency.value=rate;
    source(s,lfo,amp(v*.33,g.gain),ac.currentTime);
    const b=ac.createBufferSource(); b.buffer=tape; b.loop=true; b.playbackRate.value=rand(.8,1.1);
    source(s,b,filter(type,f,q,g),ac.currentTime,0,rand(0,4));
  }
  function distant(s,t,p,v) {
    tone(s,t,p,84,37,v*.31,2.25,.04);
    hiss(s,t,p,'lowpass',550,.77,v,2.7,.04,90);
    hiss(s,t+.19,-p*.5,'lowpass',310,.9,v*.6,3,.11,95);
  }
  function tick() {
    const s=live;
    if(!s || ac.state!=='running' || paused || document.hidden) return;
    const now=ac.currentTime, until=now+.34;
    // 卡帧时丢弃过时的音，不能一起补响。
    const [bar,seq]=songs[s.name];
    if(now>s.at+bar*beat) {s.at+=Math.floor((now-s.at)/(bar*beat))*bar*beat;s.index=0;}
    while (s.index<seq.length) {
      const [b,key,v,d]=seq[s.index], t=s.at+b*beat;
      if(t>until) break;
      if(t>=now-.07) note(s,Math.max(now,t),key,v,d);
      s.index++;
    }
    const [,water,,guns]=mix[s.name];
    if(guns && s.far<until) {
      distant(s,Math.max(now,s.far),rand(-.83,.83),rand(.056,.123));
      s.far=now+guns*rand(.66,1.44);
    }
    if(water && s.swell<until) {
      const t=Math.max(now,s.swell), p=rand(-.78,.78);
      hiss(s,t,p,'bandpass',rand(480,770),.84,water*1.52,rand(1.7,3.1),rand(.31,.77),255);
      hiss(s,t+.15,p,'bandpass',1800,.8,water*.35,.87,.13,740);
      s.swell=now+rand(1.3,3.9);
    }
    if(s.quiet<until) {
      const t=Math.max(now,s.quiet), p=rand(-.8,.8);
      if (s.name==='visit'||s.name==='home') {
        // 远处的鸟只短短叫两声。
        tone(s,t,p,1710,2270,.009,.195,.037);
        tone(s,t+.24,p,2060,1460,.007,.28,.033);
      } else if (s.name==='bank'||s.name==='menu'||s.name==='credits') {
        tone(s,t,p,184,180,.021,3.5,.55);
        tone(s,t,p,277,270,.010,3.4,.51);
      }
      s.quiet=now+rand(13,28);
    }
  }
  function end(s) {
    const t=ac.currentTime, ramp=ac.state==='running'?.19:0;
    s.out.gain.cancelScheduledValues(t);
    s.out.gain.setTargetAtTime(0,t,.024);
    for(const n of s.voices) { try { n.stop(t+ramp); } catch(_){} }
    setTimeout(()=>s.out.disconnect(),250);
  }
  function enter() {
    if (live) end(live);
    const now=ac.currentTime, name=selected, out=amp(0,master);
    const [wind,water,room,,score]=mix[name];
    const s=live={name,out,voices:new Set(),music:amp(score,out),index:0,at:now+.57,
      far:now+rand(2,6),swell:now+.48,quiet:now+rand(4,11),foot:1};
    out.gain.setTargetAtTime(1,now,.082);
    // 两层无反馈早期反射，仅送配乐。枪栓等定位音保持干声。
    for(const [delay,volume,p] of [[.118,.17,-.55],[.231,.095,.64]]) {
      const tap=ac.createDelay(.4); tap.delayTime.value=delay;
      s.music.connect(tap); tap.connect(filter('lowpass',1950,.59,amp(volume,stereo(p,out))));
    }
    bed(s,'lowpass',395,.73,-.28,wind*1.8,.075);
    bed(s,'bandpass',845,.74,.34,wind*.49,.13);
    bed(s,'bandpass',s.name==='bank'||s.name==='dawn'?945:1520,.55,-.25,water*.78,.22);
    bed(s,'lowpass',245,1.1,.12,room*2.35,.043);
    tick();
  }
  function playFX(name,p) {
    const s=live, t=ac.currentTime+.006;
    const noise=(dt,f,q,v,d,r=.002,e=0,type='bandpass')=>hiss(s,t+dt,p,type,f,q,v,d,r,e);
    const ring=(dt,f,e,v,d,a)=>tone(s,t+dt,p,f,e,v,d,a);
    switch(name) {
      case 'step': case 'run': {
        const run=name==='run', v=rand(.83,1.03)*(run?1.27:1);
        p+=.12*(s.foot*=-1);
        const pitch=rand(115,150);
        ring(0,pitch,65,.066*v,.135,.007);
        noise(0,490,.82,.16*v,.15,.006,182);
        noise(run?.052:.09,rand(1100,1710),.7,.050*v,.18,.012,700);
        if(s.name==='fort'||s.name==='siege') noise(.047,320,.94,.062,.27);
        break;
      }
      case 'chalk': {
        if(t<s.chalk) return;
        s.chalk=t+.093;
        const f=rand(1320,2530);
        noise(0,2660,.81,.132,.157,.021,1220);
        noise(.028,f,9,.17,.148,.019,f*1.3);
        noise(.094,3670,1,.047,.107,.008,1560);
        ring(.084,f*1.02,f*.87,.009,.062,.01);
        break;
      }
      case 'erase':
        if(t<s.erase) return;
        s.erase=t+.26;
        noise(0,710,.7,.172,.51,.092,1730); noise(.23,1470,.66,.114,.4,.054,510); break;
      case 'wood':
        ring(0,183,141,.137,.22); ring(.012,381,344,.056,.16);
        noise(0,930,.91,.26,.12);noise(.065,570,1,.135,.15);break;
      case 'click':
        noise(0,2150,1.2,.12,.064);ring(0,754,480,.029,.063);break;
      case 'shot':
        noise(0,3800,.9,.82,.19);noise(.005,1280,.68,.94,.33,.003,440);
        ring(0,162,43,.47,.39);ring(.003,281,78,.17,.109);
        noise(.032,620,.77,.71,.67,.011,113,'lowpass');
        hiss(s,t+.107,-.66,'bandpass',1410,.76,.19,.35);
        hiss(s,t+.188,.57,'lowpass',1370,.69,.27,.87,.019,210);break;
      case 'bolt':
        noise(0,3750,1,.26,.081);ring(.012,1650,1470,.041,.092);
        noise(.043,1540,1.27,.178,.24,.046,3720);
        noise(.168,2750,.91,.244,.124);ring(.169,674,491,.053,.145);
        noise(.24,1870,.94,.175,.094);break;
      case 'enemy':
        noise(0,2460,1,.315,.141);noise(.003,834,.86,.514,.29,.003,382);
        ring(.008,188,82,.104,.23);
        hiss(s,t+.125,-p*.6,'lowpass',1500,.76,.21,.56,.01,320);break;
      case 'hit':
        noise(0,1880,.77,.30,.15);ring(0,155,48,.235,.41);
        noise(.031,520,.77,.44,.49,.032,115,'lowpass');break;
      case 'whiz':
        if(t<s.whiz) return;
        s.whiz=t+.09;
        p=p||rand(-.7,.7);
        noise(0,4290,4,.28,.213,.047,1160);ring(.014,2190,710,.029,.20,.02);
        hiss(s,t+.075,-p,'bandpass',2320,1.7,.17,.18,.009,735);break;
      case 'boom':
        noise(0,1730,.75,.56,.34,.004,430);ring(0,140,38,.31,.76,.015);
        distant(s,t+.019,p,.68);noise(.21,2680,.7,.079,1.09,.06,670);break;
      case 'bell':
        for(const [k,v,d] of [[1,.091,2.77],[2.04,.046,1.81],[3.12,.024,1.07],[4.9,.012,.52]])
          ring(0,592*k,588*k,v,d);
        noise(0,3640,1,.101,.092);break;
      case 'page':
        noise(0,1830,1,.083,.32,.067,4410);noise(.106,3230,.73,.106,.27,.046,710);
        noise(.226,830,.7,.106,.16);break;
      case 'ring':
        ring(0,1770,1630,.029,2.64,.104);ring(.02,1781,1690,.017,1.9,.12);noise(.043,520,.46,.115,1.34,.075,215);break;
      case 'cup':
        ring(0,1510,1470,.037,.66,.003);ring(.018,3060,3060,.018,.35);noise(0,1920,.64,.041,.19);break;
      case 'cloth':
        noise(0,2900,.8,.085,.38,.034,600);noise(.145,1603,.71,.07,.29,.031,880);break;
      case 'heart':
        for(let i=0;i<3;i++){ring(i*.76,88,41,.133,.28,.036);ring(i*.76+.18,78,40,.088,.24,.046);noise(i*.76,140,.9,.16,.34,.012,70,'lowpass')}break;
      case 'accept':
        note(s,t,64,.52);note(s,t+.166,69,.38);break;
    }
  }
  function sync() {
    if(!ac) return;
    const asleep=paused||document.hidden;
    master.gain.setTargetAtTime(muted||asleep?0:.93,ac.currentTime,.014);
    if(asleep) {
      clearInterval(timer); timer=0;
      if(ac.state!=='closed') ac.suspend().catch(()=>{});
    } else {
      if(!timer) timer=setInterval(tick,106);
      ac.resume().catch(()=>{});
    }
  }
  // 录音与游戏时钟共享同一个 AudioContext，暂停时保留当前位置。
  // 异步解码成功时再次核对场景、行号，已经跳过的句子不能在下一句响起。
  let speaking=null,stamp=0,ambient=null,trail=0,voiced=true;
  const decoded=new Map();
  function getClip(id){
    if (!ac || !W.RiverTakes?.[id]) return Promise.resolve(null);
    if (!decoded.has(id)) {
      let b=atob(W.RiverTakes[id]),arr=new Uint8Array(b.length);
      for(let j=0;j<b.length;j++) arr[j]=b.charCodeAt(j);
      decoded.set(id,ac.decodeAudioData(arr.buffer).catch(()=>null));
    }
    return decoded.get(id);
  }
  function releaseSample(node){
    if(!node) return;
    let t=ac.currentTime;
    node.bus.gain.cancelScheduledValues(t);node.bus.gain.setTargetAtTime(0,t,.008);
    try{node.src.stop(t+.04)}catch{}
  }
  function duck(volume){
    if(!live||!ac)return;
    const g=live.out.gain,t=ac.currentTime;
    g.cancelScheduledValues(t);g.setTargetAtTime(volume,t,volume<1?.04:.235);
  }
  function endLine(){
    stamp++;if(speaking){releaseSample(speaking);speaking=null;duck(1)}
  }
  function stopCrowd(){
    trail++;if(ambient){releaseSample(ambient);ambient=null}
  }
  function sample(id,pan=0,crowd=false){
    if(crowd)stopCrowd();else endLine();
    if(!id||!ac||!live||(!crowd&&!voiced))return;
    const serial=crowd?trail:stamp,room=live;
    getClip(id).then(buffer=>{
      if(!buffer||live!==room||serial!==(crowd?trail:stamp))return;
      const src=ac.createBufferSource(),bus=amp(crowd?.78:1.04,stereo(pan,crowd?room.out:master));
      src.buffer=buffer;src.connect(bus);
      const n={src,bus,id,at:ac.currentTime+.012,data:buffer.getChannelData(0),rate:buffer.sampleRate};
      if(crowd)ambient=n;else{speaking=n;duck(.59)}
      src.onended=()=>{
        if(ambient===n)ambient=null;
        if(speaking===n){speaking=null;duck(1)}
        bus.disconnect();src.disconnect();
      }
      src.start(n.at);
    });
  }
  function energy(){
    if(!speaking||!ac)return 0;
    const {at,data,rate}=speaking;
    let i=Math.floor((ac.currentTime-at+.029)*rate),e=0;
    if(i<0||i>data.length-280)return 0;
    for(let n=i;n<i+280;n+=4)e+=data[n]**2;
    return Math.min(1,Math.sqrt(e/70)*12);
  }
  W.RiverSound={
    speak(id,p=0){sample(id,p)},
    voice(value){voiced=!!value;if(!voiced)endLine()},
    active(){return speaking?.id||null},
    crowd(){sample('quay',0,true)},stopCrowd,endLine,energy,
    preload(ids){if(ac)for(let k of ids)getClip(k)},
    start() {
      try {
        if (!ac) {
          const Context=W.AudioContext||W.webkitAudioContext;
          if(!Context) return false;
          ac=new Context({latencyHint:'interactive'});
          const limiter=ac.createDynamicsCompressor();
          limiter.threshold.value=-14; limiter.knee.value=9; limiter.ratio.value=5;
          limiter.attack.value=.003; limiter.release.value=.22;
          limiter.connect(ac.destination); master=amp(0,limiter);
          tape=ac.createBuffer(1,Math.floor(ac.sampleRate*5.25),ac.sampleRate);
          const a=tape.getChannelData(0);
          for(let i=0;i<a.length;i++) a[i]=Math.random()*2-1;
          enter();
          document.addEventListener('visibilitychange',sync);
        }
        sync(); return true;
      } catch(_) { return false; }
    },
    scene(name) {
      endLine();stopCrowd()
      if(!Object.prototype.hasOwnProperty.call(songs,name) || selected===name) return;
      selected=name;
      if(ac && master && tape) enter();
    },
    fx(name,pan=0) {
      if(!live||muted||paused||document.hidden) return;
      playFX(name,Number.isFinite(pan)?pan:0);
    },
    mute(value) { muted=!!value; if(master) sync(); },
    pause(value) { paused=!!value; if(master) sync(); }
  };
})();
