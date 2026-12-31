const Sound=(()=>{
  let ctx,bus,score,buffer,noise,playing=false,muted=false,source,media
  let fx,dialog,voiceBus=false,held=false,gestured=false,level=.56,pace=1,stilled=false
  const portal={music:1,fx:1,voice:1,muted:false}
  const quiet=()=>muted||portal.muted||held
  function levels(instant=false){
    const set=(param,target,d)=>instant?param.value=target:gain(param,target,d)
    if(bus){
      set(bus.gain,quiet()?0:.86,.006)
      set(score.gain,level*portal.music,.028)
      set(fx.gain,portal.fx,.008)
      set(dialog.gain,portal.voice,.008)
      if(source){
        if(held!==stilled){
          // Freeze the actual loop position on pause without a second source.
          const rate=source.playbackRate
          rate.cancelScheduledValues(ctx.currentTime)
          rate.setValueAtTime(held?0:pace,ctx.currentTime)
          stilled=held
        }else if(!held)set(source.playbackRate,pace,.18)
      }
    }
    if(media){
      media.volume=level*portal.music
      media.muted=quiet()
      media.playbackRate=pace
      if(quiet()||document.hidden)media.pause()
      else if(gestured&&media.paused)media.play().catch(()=>{})
    }
  }
  function mix(data){
    for(const key of ["music","fx","voice"])if(Number.isFinite(data[key])&&data[key]>=0&&data[key]<=1)portal[key]=data[key]
    if(typeof data.muted==="boolean")portal.muted=data.muted
    if(quiet())clear()
    levels()
    if(!quiet()&&gestured&&ctx){start();if(!document.hidden&&ctx.state==="suspended")ctx.resume().catch(()=>{})}
  }
  function pause(on){
    held=!!on
    if(held)clear()
    levels()
  }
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
    stilled=held
    source.playbackRate.value=held?0:pace
    source.connect(score)
    source.start()
  }
  function unlock(){
    gestured=true
    if(muted)return
    const AC=window.AudioContext||window.webkitAudioContext
    if(!AC){
      if(!media){
        media=new Audio(musicFile)
        media.loop=true
      }
      levels()
      return
    }
    if(!ctx){
      ctx=new AC()
      bus=ctx.createGain()
      score=ctx.createGain()
      fx=ctx.createGain()
      dialog=ctx.createGain()
      score.connect(bus);fx.connect(bus);dialog.connect(bus)
      bus.connect(ctx.destination)
      levels(true)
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
    out.connect(amp).connect(voiceBus?dialog:fx)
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
  function chatter(who){
    if(!ctx||quiet()||portal.voice===0)return
    // Short non-verbal gestures. The collection supplies the spoken lines.
    voiceBus=true
    try{
      if(who===1){
        slide(502,835,.145,.054,0,"triangle")
        slide(823,430,.25,.04,.105,"triangle")
      }else{
        slide(173,270,.108,.063,0,"triangle")
        slide(351,376,.07,.011,.018)
        slide(232,151,.114,.048,.107,"triangle")
      }
    }finally{voiceBus=false}
  }
  function foley(id){
    if(!ctx||quiet()||portal.fx===0)return
    switch(id){
      case "spring":
        for(let i=0;i<6;i++){
          const pitch=177+i*i*9
          slide(pitch,pitch*1.3,.122,.061,i*.067,"triangle")
          air(620+i*150,370,.071,.11,i*.067,.009)
        }
        break
      case "catch":
        slide(1200,285,.114,.106);air(3140,570,.115,.2,0,.003)
        slide(555,503,.216,.054,.046);break
      case "ribbon":
        air(670,6800,.267,.34,0,.092)
        air(4810,800,.17,.163,.186,.033);break
      case "knot":
        air(2600,338,.094,.278,0,.005)
        slide(387,165,.11,.153);slide(727,570,.076,.059,.053);break
      case "brake":
        slide(1911,273,.326,.044,0,"triangle")
        air(5300,370,.297,.29,0,.054)
        slide(660,374,.166,.045,.144);break
      case "zip":
        air(448,3890,.64,.366,0,.197)
        air(2547,241,.5,.33,.414,.056)
        for(let i=0;i<11;i++)slide(489+26*i,418+18*i,.05,.041,.036*i+.004*i*i,"triangle")
        break
      case "boink":
        slide(286,68,.24,.235);air(1612,382,.14,.26,0,.004)
        slide(137,361,.146,.125,.077);slide(358,237,.195,.064,.201);break
      case "flit":
        air(657,3740,.235,.22,0,.063)
        air(3801,410,.12,.15,.107,.027);break
      case "arrive":
        slide(237,123,.112,.17)
        slide(1375,1368,.51,.094,.016);slide(2787,2707,.319,.05,.018)
        air(2290,294,.149,.2,0,.011);break
      // A flick of stiff letter paper, a spring hinge, a wet sponge and a short
      // rubber slap occupy separate frequency ranges. No music is sequenced here.
      case "paper":
        air(640,5100,.33,.285,0,.086)
        air(4500,1400,.17,.14,.093,.011,1.3)
        for(let n=0;n<3;n++)air(2600+n*730,680,.094,.134,.142+n*.031,.008)
        // The loose edge skims the counter as the sheet settles.
        air(3450,750,.44,.079,.253,.085,1.32)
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
    if(!off)unlock()
    if(off)clear()
    levels()
  }
  function scene(b,hush=false,beat=""){
    playing=b
    level=hush?.072:b?.27:.56
    pace=1
    if(beat==="send"){level=.135;pace=.959}
    if(beat==="tension"){level=.224;pace=1.026}
    if(beat==="won"){level=.54;pace=1.043}
    if(beat==="oops"){level=.295;pace=.95}
    if(beat==="workshop"){level=.394;pace=.986}
    if(!b)held=false
    levels()
  }
  document.addEventListener("visibilitychange",()=>{
    if(media){if(document.hidden)media.pause();else unlock()}
    if(!ctx)return
    if(document.hidden)ctx.suspend().catch(()=>{})
    else if(!muted)ctx.resume().catch(()=>{})
  })
  return {unlock,foley,clear,toggle,scene,mix,pause,chatter}
})()
