const Sound=(()=>{
  let ctx,bus,score,buffer,noise,playing=false,muted=false,source,media
  const musicFile="assets/gang.mp3"
  const active=new Set()
  function gain(param,to,seconds=.04){
    param.setTargetAtTime(to,ctx.currentTime,seconds)
  }
  function start(){
    if(!ctx||!buffer||source||muted)return
    source=ctx.createBufferSource()
    source.buffer=buffer
    source.loop=true
    source.connect(score)
    source.start()
  }
  function unlock(){
    if(muted)return
    const AC=window.AudioContext||window.webkitAudioContext
    if(!AC){
      if(!media){
        media=new Audio(musicFile)
        media.loop=true
        media.volume=playing?.24:.48
      }
      if(!document.hidden&&media.paused)media.play().catch(()=>{})
      return
    }
    if(!ctx){
      ctx=new AC()
      bus=ctx.createGain()
      score=ctx.createGain()
      score.gain.value=playing?.27:.56
      bus.gain.value=.86
      score.connect(bus).connect(ctx.destination)
      noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate)
      const a=noise.getChannelData(0)
      for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
      fetch(musicFile).then(r=>r.arrayBuffer()).then(b=>ctx.decodeAudioData(b)).then(b=>{
        buffer=b
        start()
      }).catch(()=>{})
    }
    if(ctx.state!=="running")ctx.resume().catch(()=>{})
    start()
  }
  function voice(node,out,t,d,vol,attack){
    const amp=ctx.createGain()
    amp.gain.setValueAtTime(.0001,t)
    amp.gain.exponentialRampToValueAtTime(vol,t+attack)
    amp.gain.exponentialRampToValueAtTime(.0001,t+d)
    out.connect(amp).connect(bus)
    active.add(node)
    node.onended=()=>active.delete(node)
    node.start(t)
    node.stop(t+d+.01)
  }
  function slide(hz,last,d,vol=.11,delay=0,type="sine"){
    const o=ctx.createOscillator(),t=ctx.currentTime+delay
    o.type=type
    o.frequency.setValueAtTime(hz,t)
    o.frequency.exponentialRampToValueAtTime(last,t+d*.78)
    voice(o,o,t,d,vol,.009)
  }
  function air(hz,last,d,vol=.21,delay=0,attack=.018,q=.9){
    const src=ctx.createBufferSource(), filter=ctx.createBiquadFilter(),t=ctx.currentTime+delay
    src.buffer=noise
    src.playbackRate.value=.84+Math.random()*.27
    filter.type="bandpass";filter.Q.value=q
    filter.frequency.setValueAtTime(hz,t)
    filter.frequency.exponentialRampToValueAtTime(last,t+d)
    src.connect(filter)
    voice(src,filter,t,d,vol,attack)
  }
  function foley(id){
    if(!ctx||muted)return
    switch(id){
      // A flick of stiff letter paper, a spring hinge, a wet sponge and a short
      // rubber slap occupy separate frequency ranges. No music is sequenced here.
      case "paper":
        air(640,5100,.33,.285,0,.086)
        air(4500,1400,.17,.14,.093,.011,1.3)
        for(let n=0;n<3;n++)air(2600+n*730,680,.094,.134,.142+n*.031,.008)
        break
      case "desk":
        slide(226,82,.18,.21);slide(410,319,.073,.056,.019)
        air(2220,541,.102,.22,0,.006);break
      case "hinge":
        slide(540,1090,.18,.067,0,"triangle")
        air(2000,6000,.15,.096);break
      case "ink":
        air(6300,1100,.098,.28,0,.003)
        slide(1240,604,.104,.127);slide(825,455,.102,.089,.043)
        slide(2600,2480,.205,.033,.042);break
      case "squid":
        slide(380,80,.156,.2);air(1440,4480,.22,.23,.014,.027)
        for(let i=0;i<3;i++)slide(290+i*136,713+i*250,.1,.074,.03+.054*i)
        break
      case "toes":slide(740,1450,.125,.059);slide(950,1920,.11,.033,.074);break
      case "swing":air(340,2710,.204,.24,0,.061);break
      case "stamp":
        slide(237,54,.31,.349);slide(132,92,.24,.149,.007,"triangle")
        air(1530,510,.158,.36,0,.004)
        air(3500,470,.083,.21,.024,.003)
        slide(310,600,.118,.094,.063);break
      case "dry":
        air(3100,1390,.126,.167,0,.007)
        slide(482,259,.136,.14,0,"triangle");slide(461,417,.079,.069,.102)
        break
      case "lift":slide(312,952,.139,.138);air(1800,3400,.112,.127);break
      case "wipe":
        air(3760,490,.254,.25,0,.068,1.6)
        slide(745,445,.104,.051,.042);break
      case "ouch":air(1844,389,.194,.27,0,.005);slide(275,110,.186,.268);break
      case "sting":slide(414,1500,.196,.131,0,"triangle");slide(1215,533,.19,.096,.114,"triangle");break
      case "question":slide(704,338,.124,.086);slide(417,1208,.219,.108,.083);break
      case "smack":
        air(2460,408,.147,.302,0,.003);slide(519,133,.171,.265,.008)
        slide(380,291,.092,.094,.097);break
      case "pick":slide(410,805,.10,.086);air(3500,1550,.07,.07);break
      case "flip":
        air(1300,6000,.24,.24,0,.06)
        for(let i=0;i<5;i++)air(3400-i*340,480,.08,.11,.04+i*.019,.006,1.4)
        slide(215,68,.15,.115,.115);break
      case "press":case "cake":case "fish":
        slide(320,88,.18,.22);air(550,130,.22)
        slide(1520,1430,.26,.068,.05)
        slide(3300,3200,.12,.04,.05);break
      case "fan":air(220,1850,.8,.43,0,.19);air(410,130,.85,.51,.09,.12);break
      case "open":air(2400,270,.42,.43);slide(590,90,.2,.145,.02,"triangle");break
      case "cat":slide(475,835,.2,.115,0,"triangle");slide(824,398,.38,.12,.103,"triangle");break
      case "pour":case "sugar":
        air(1200,4200,.68,.23,0,.14)
        if(id==="pour")for(let i=0;i<11;i++)slide(215+i*26,345+i*42,.105,.047,i*.038)
        break
      case "ice":case "stir":case "lid":
        for(let i=0;i<4;i++){
          const f=id==="lid"?567:1270+i*150
          slide(f,f*.98,.27,.074,i*.086)
          slide(2.7*f,2.7*f,.14,.025,i*.086)
        }break
      case "ball":slide(170,590,.28,.17);slide(460,187,.2,.145,.16);slide(375,530,.12,.067,.4);break
      case "snap":air(5800,260,.13,.39);air(3800,750,.16,.44,.11);slide(760,120,.09,.11,.12,"triangle");break
      case "light":air(7100,880,.34,.34);air(400,160,.36,.14,.023);break
      case "pop":air(4850,480,.29,.52);slide(900,76,.15,.23)
        for(let i=1;i<8;i++)air(4400,980,.085,.094,i*.04);break
      case "won":slide(480,1190,.26,.12);slide(1410,1440,.43,.085,.14);slide(2820,2880,.38,.02,.14);break
      case "lost":slide(325,84,.53,.123,0,"triangle");slide(142,76,.28,.07,.36);break
      default:slide(690,385,.105,.081)
    }
  }
  function clear(){for(const node of active){node.stop();node.disconnect()}active.clear()}
  function toggle(off){
    muted=off
    if(media&&muted)media.pause()
    if(ctx)gain(bus.gain,off?0:.86,.008)
    if(!off)unlock()
    if(off)clear()
  }
  function scene(b,hush=false){
    playing=b
    const value=hush?.072:b?.27:.56
    if(score)gain(score.gain,value,.07)
    if(media)media.volume=value
  }
  document.addEventListener("visibilitychange",()=>{
    if(media){if(document.hidden)media.pause();else unlock()}
    if(!ctx)return
    if(document.hidden)ctx.suspend().catch(()=>{})
    else if(!muted)ctx.resume().catch(()=>{})
  })
  return {unlock,foley,clear,toggle,scene}
})()
