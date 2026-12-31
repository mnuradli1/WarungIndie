// Ngetem (Sound), tiga seruan Kirana, dan efek mekanis responsif.
const SFX=(()=>{
 let ctx,bus,fxBus,voiceBus,noise,track,musicLevel,tone,muted=false,paused=false;
 const gains={music:1,fx:1,voice:1,muted:false};
 let section='menu',done=0,special=false;
 const lines=Object.create(null),sources=new Set();
 let talking=null,voiceSerial=0;
 const silent=()=>paused||muted||gains.muted||document.hidden;
 try{muted=localStorage.getItem('mm11-sound')==='off'}catch{}
 function normal(){
   return !special?.63:section==='jalan'?.69:section==='mampet'?.43:section==='hasil'?.67:.49+done*.053
 }
 function level(v){
   if(!track)return;
   v=Math.min(1,v*gains.music);
   track.muted=v===0;
   // Beberapa peramban mengabaikan volume elemen. Di sana Web Audio mengatur level.
   try{track.volume=v}catch{}
   if(musicLevel)musicLevel.gain.setTargetAtTime(v/(track.volume||1),ctx.currentTime,.023);
 }
 function scene(name,fulfilled=0,premium=false){
   section=name;done=fulfilled;special=premium;
   const cutoff=name==='mampet'?1320:name==='cek'?3200:name==='tata'?(special?3200+fulfilled*3400:10600):18800;
   if(tone)tone.frequency.setTargetAtTime(cutoff,ctx.currentTime,name==='jalan'?.19:.09);
   level(talking?.26:normal())
 }
 function mix(update){
   for(const k of ['music','voice','fx']){
     const v=update[k];
     if(Number.isFinite(v)&&v>=0&&v<=1)gains[k]=v
   }
   if(typeof update.muted==='boolean')gains.muted=update.muted;
   if(ctx){
     fxBus.gain.setTargetAtTime(gains.fx,ctx.currentTime,.011);
     voiceBus.gain.setTargetAtTime(gains.voice,ctx.currentTime,.011)
   }
   if(gains.voice===0)endLine();
   else if(talking?.pause)try{talking.volume=.55*gains.voice}catch{}
   level(talking?.26:normal());refresh()
 }
 function endLine(finished=false){
   voiceSerial++;
   const old=talking;talking=null;
   if(old){
     old.onended=old.onerror=null;
     if(old.pause){if(!finished)old.pause()}
     else{if(!finished)try{old.stop()}catch{}old.disconnect()}
   }
   level(normal())
 }
 function cut(){
   endLine();
   for(const node of sources){
     try{node.stop()}catch{}
     node.disconnect()
   }
   sources.clear()
 }
 function speak(key){
   endLine();
   if(silent()||gains.voice===0||!track||!Object.hasOwn(lines,key))return;
   const serial=voiceSerial;
   const start=voice=>{
     if(silent()||gains.voice===0||serial!==voiceSerial||!voice)return;
     level(.26);
     const finish=()=>{if(serial===voiceSerial)endLine(true)};
     if(voice instanceof HTMLMediaElement){
       talking=voice;
       try{voice.volume=.55*gains.voice;voice.currentTime=0}catch{}
       voice.onended=voice.onerror=finish;
       voice.play().catch(finish)
     }else{
       const clip=talking=ctx.createBufferSource(),gain=ctx.createGain();
       clip.buffer=voice;gain.gain.value=.71;
       clip.connect(gain);gain.connect(voiceBus);
       clip.onended=finish;clip.start()
     }
   };
   if(lines[key]?.then)lines[key].then(start).catch(()=>{});
   else start(lines[key])
 }
 function refresh(){
   const btn=document.getElementById('music');
   btn.toggleAttribute('data-portal-muted',gains.muted);
   btn.setAttribute('aria-label',(muted?'Nyalakan suara':'Matikan suara')+(gains.muted?' (portal bisu)':''));
   btn.setAttribute('aria-pressed',String(!muted));
   btn.firstElementChild.firstElementChild.setAttribute('href',muted||gains.muted?'#i-mute':'#i-sound');
   if(ctx)bus.gain.setTargetAtTime(silent()?0:.76,ctx.currentTime,.012);
   if(!track)return;
   if(silent()){cut();track.pause()}
   else if(track.paused)track.play().catch(()=>{})
 }
 function unlock(){
  if(!track){
   const AC=window.AudioContext||window.webkitAudioContext;
   track=new Audio('assets/ngetem.mp3');track.loop=true;
   if(AC){
     try{
       ctx=new AC();bus=ctx.createGain();bus.connect(ctx.destination);
       fxBus=ctx.createGain();fxBus.gain.value=gains.fx;fxBus.connect(bus);
       voiceBus=ctx.createGain();voiceBus.gain.value=gains.voice;voiceBus.connect(bus);
       noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate);
       const buf=noise.getChannelData(0);
       for(let i=0;i<buf.length;i++)buf[i]=Math.random()*2-1;
     }catch{ctx=null}
   }
   const file=location.protocol==='file:'&&!track.src.startsWith('data:');
   if(ctx&&!file&&ctx.createMediaElementSource){
     try{
       musicLevel=ctx.createGain();musicLevel.connect(ctx.destination);
       tone=ctx.createBiquadFilter();tone.type='lowpass';tone.Q.value=.35;tone.frequency.value=18800;
       ctx.createMediaElementSource(track).connect(tone);tone.connect(musicLevel)
     }catch{musicLevel=null}
   }
   scene(section,done,special);
   for(const key of ['kiri','macet','makasih']){
     const url='assets/'+key+'.mp3';
     if(!ctx||file)lines[key]=new Audio(url);
     else lines[key]=fetch(url).then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b))
       .then(voice=>lines[key]=voice).catch(()=>lines[key]=new Audio(url))
   }
   refresh()
  }
  if(silent())return;
  if(ctx&&(ctx.state==='suspended'||ctx.state==='interrupted'))ctx.resume().catch(()=>{});
  if(track.paused)track.play().catch(()=>{})
 }
 function pause(value){paused=value;refresh();if(!paused&&!silent()&&track)unlock()}
 function toggle(){
   muted=!muted;
   if(!muted)unlock();
   refresh();
   try{localStorage.setItem('mm11-sound',muted?'off':'on')}catch{}
   play('coin');return muted
 }
 function wave(type,a,b,d,vol,delay=0,attack=.006,hold=.24,filter=0){
  const t=ctx.currentTime+delay,g=ctx.createGain(),osc=type==='noise'?ctx.createBufferSource():ctx.createOscillator();
  if(type==='noise'){osc.buffer=noise;osc.loop=true}
  else{osc.type=type;osc.frequency.setValueAtTime(a,t);osc.frequency.exponentialRampToValueAtTime(b,t+d)}
  if(filter||type==='noise'){
    const f=ctx.createBiquadFilter();f.type=type==='noise'?'bandpass':'lowpass';f.Q.value=type==='noise'?1.8:1;
    f.frequency.setValueAtTime(filter||a,t);f.frequency.exponentialRampToValueAtTime(filter||b,t+d);
    osc.connect(f);f.connect(g)
  }else osc.connect(g);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+attack);
  g.gain.setValueAtTime(vol,t+Math.max(attack,d*hold));g.gain.exponentialRampToValueAtTime(.0001,t+d);
  g.connect(fxBus);sources.add(osc);
  osc.onended=()=>{sources.delete(osc);g.disconnect()};
  osc.start(t);osc.stop(t+d+.01)
 }
 function play(id,v=0){
   if(!ctx||silent()||!gains.fx)return;
   const k=1+v*.04;
   switch(id){
    case 'pick':wave('triangle',335*k,670*k,.1,.1);wave('noise',2600,600,.07,.08);break;
    case 'land':wave('sine',205*k,54,.19,.28);wave('noise',530,120,.23,.23);
      wave('triangle',390,260,.078,.055,.05);break;
    case 'turn':wave('noise',350,3600,.16,.09,0,.03);wave('triangle',195,650,.14,.102);break;
    case 'undo':wave('sine',550,180,.16,.14);break;
    case 'coin':wave('sine',1230*k,1270*k,.105,.093);wave('sine',1840*k,1810*k,.35,.11,.06);
      wave('sine',3610,3570,.25,.028,.07);break;
    case 'no':wave('triangle',168,75,.24,.24);wave('square',138,90,.14,.07,.085,.008,.4,650);break;
    case 'horn':
      for(const start of [0,.175])for(const a of [351,441]){
        wave('sawtooth',a*.98,a*1.016,start?.265:.134,.066,start,.016,.69,1430)
      }break;
    case 'motor':
      wave('sawtooth',47,99,.73,.176,0,.08,.67,320);wave('triangle',52,105,.66,.18,.07,.07,.61);
      wave('triangle',98,211,.56,.054,.026,.08,.52);
      wave('noise',130,560,.83,.3,0,.064,.5);
      wave('noise',445,158,.087,.17,.022,.004,.3);wave('triangle',262,88,.077,.074,.036,.005);break;
    case 'brake':
      wave('noise',1350,340,.32,.151);wave('sine',1520,890,.188,.031,.008,.016);wave('triangle',280,72,.18,.155,.135);break;
    case 'seat':
      wave('noise',620,190,.11,.12);wave('triangle',312,110,.14,.09,.025,.009);
      wave('sine',88,168,.12,.13,.095,.013);break;
    case 'package':
      wave('noise',880,220,.102,.22);wave('noise',450,190,.135,.145,.09);
      wave('triangle',151,68,.155,.19,.023);break;
    case 'stamp':
      wave('triangle',285,78,.116,.205);wave('noise',870,110,.13,.24,.014);
      wave('sine',1136,1280,.152,.048,.12);wave('sine',1702,1840,.25,.042,.2);break;
    case 'step':
      for(const dt of [0,.137]){
        wave('noise',530+v*56,170,.104,.22,dt);wave('triangle',142+v*8,66,.073,.112,dt+.014)
      }break;
    case 'door':
      wave('noise',228,1742,.28,.112,0,.03,.62);wave('triangle',330,90,.145,.141,.18);
      wave('noise',1543,302,.124,.135,.214);break;
    case 'win':
      for(let i=0;i<5;i++){wave('sine',1100+i*170,1080+i*170,.36,.08,i*.07);wave('noise',4200,600,.125,.07,i*.07)}
      break;
   }
 }

 document.addEventListener('visibilitychange',refresh);
 for(const e of ['pointerdown','keydown','click','pointerup'])document.addEventListener(e,event=>{
  if(!event.target.closest?.('#music')&&!silent())unlock()
 },{capture:true});
 refresh();
 return{play,toggle,speak,endLine,cut,pause,mix,scene,get muted(){return muted}};
})();
