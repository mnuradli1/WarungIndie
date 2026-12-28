"use strict";
// Ratri's field copy. No live encounter, save, battery or time is spent
// rehearsing. The drill uses the same knock spacing as the habitat.
const handbook17=(()=>{
  const tabs=["Shift","Knock","Hunters","Gear"];
  let beat=null,trial=0;
  function pageText(index,inGame){
    const K=control17, pad=pad17.using, touch=mobile&&!pad;
    const move=pad?"LS":touch?"STICK":walkKeys17();
    const crouch=touch?"↓↓":K("KeyZ");
    const shift=inGame?missionReadout():null;
    const leaves=[
      [
        ["gate",K("KeyE"),inGame?shift.action:"Admit two",
          inGame?shift.sector+" / "+shift.title:"In Story, walk to the brass bell and take the last ticket. Stay close to Ratri until you reach the alarm."],
        ["run",move,"Keep your balance",pad?"Use the right stick to look. Hold LB to run. The arc around your pulse is stamina.":touch?
          "Drag to look. Push the stick past the rim to sprint. The arc around your pulse is stamina.":
          "Look with the mouse. Hold Shift to run. The arc around your pulse is stamina."],
        ["expedition",K("KeyK"),"Read the ticket","Raise your wrist for the next turn. Open the map with "+K("KeyM")+". For a permanent marker, turn on Always show route in Settings."],
        ["journal",K("KeyJ"),"Choose a trail","Track a job in your log. In Expedition, secure six pens, get the keycard at Quarantine and return to the south gate."]
      ],
      [
        ["gate",K("KeyC"),"Wait for an answer","Enter a green gate. Follow the animal’s cue before it charges. Hold "+K("KeyC")+" through the first knock. "+
          (reduce?"Keep holding. With Reduce motion on, the second knock settles it automatically.":"Let go on the second.")],
        ["journal",K("KeyE"),"Take back a name","Reach the yellow terminal while the animal is calm and solve the puzzle. Three names on the Night Roster give you another choice at the gate."]
      ],
      [
        ["run",move,"The Horned One","Step aside when it braces. In pens, cross the red edge before a rush. Dodge within 5 m to recover stamina."],
        ["ear",K("KeyC"),"The Crawler","Running draws it. Get around a corner and hold still. In a blue locker the same button holds your breath."],
        ["eye",pad?"RS":touch?"DRAG":"MOUSE","Mother Mist","She moves when you look away. Back out facing her. A bottle or a trail of false footsteps won’t fool her."],
        ["uv",K("Space"),"A close flash","Violet means you have a shot. Wait for the gold teeth inside four metres for a faster recharge and a second wind."]
      ],
      [
        ["bag",K("KeyB"),"Check your bag","Switch off the lamp to refill the battery. UV works even on empty. Look for green crosses to restock bandages and flares."],
        ["down",crouch,"Stay low","Cycle between crouching, crawling and standing. Under Tactics, throw a bottle away from your route or close it off with a barricade."],
        ["photo",K("KeyF"),"Three negatives","Photograph three different mutants within 16 m. Enter the collar digits in order on the radio in your bag."],
        ["audio",K("KeyK"),"Borrowed Footsteps","Once you have both bands, walk eight steps. Raise your wrist, then use "+K("KeyE")+" on an empty road. Your last steps play backwards for 18 stamina."]
      ]
    ];
    return leaves[index].map(([icon,key,title,words])=>
      '<section><aside>'+desk17.icon(icon)+'<kbd>'+key+'</kbd></aside><div><strong>'+title+'</strong><p>'+words+'</p></div></section>'
    ).join("");
  }
  function open(inGame=false){
    const back=inGame?pauseCard17:home;
    const links=tabs.map((s,i)=>'<button type="button" data-leaf="'+i+'">'+s+'</button>').join("");
    sheet("DIVISION 17   /   RATRI’S FIELD COPY","Keeper Handbook",
      '<article id="manual17"><div class="tabs17">'+links+'</div><div id="leaf17"></div></article>',
      [[inGame?"PAUSE MENU":"BACK",back]],back);
    trial=0;
    function leaf(index){
      beat=null;
      $("manual17").querySelectorAll("[data-leaf]").forEach((b,i)=>{
        b.onclick=()=>{leaf(i);ambience.paper("log")};
        b.setAttribute("aria-pressed",i===index);
      });
      $("leaf17").innerHTML=pageText(index,inGame);
      if(index!==1)return;
      $("leaf17").insertAdjacentHTML("beforeend",
        '<div class="training17"><button id="drill17"><i></i><i></i><span></span></button>'+
        '<output id="feedback17" aria-live="polite"></output></div>');
      const button=$("drill17");
      beat={button,phase:0,owner:null,level:inGame?run.difficulty:"normal"};
      draw(0,"Practice here. Nothing can reach you.");
      button.onpointerdown=e=>{
        if(e.button!==0||beat?.owner!=null)return;
        e.preventDefault();button.focus({preventScroll:true});
        button.setPointerCapture(e.pointerId);start(e.pointerId);
      };
      button.onpointerup=e=>finish(e.pointerId);
      button.onpointercancel=button.onlostpointercapture=e=>finish(e.pointerId,true);
      button.oncontextmenu=e=>e.preventDefault();
    }
    leaf(inGame&&enclosure&&!enclosure.done?1:0);
  }
  function active(){return !!(beat && mode==="book" && beat.button.isConnected)}
  function draw(phase,status,win=false){
    const b=beat.button;
    b.dataset.hits=phase;
    b.classList.toggle("heard",win);
    b.querySelector("span").textContent=win?"ANSWERED":phase===2?"RELEASE":
      beat.owner!=null?"KEEP HOLDING":"HOLD "+control17("KeyC");
    $("feedback17").textContent=status;
  }
  function start(owner){
    if(!active()||beat.owner!=null)return;
    beat.owner=owner;beat.phase=beat.age=0;
    beat.second=rollCall17.secondTap(trial%3);
    draw(0,"Wait for two knocks.");
  }
  function finish(owner,cancelled=false){
    if(!active()||beat.owner!==owner||owner==null)return;
    beat.owner=null;
    if(cancelled)return draw(0,"Ready when you are.");
    if(beat.phase===2){
      trial++;
      draw(2,"It remembers you. Try another rhythm.",true);
      ambience.paper("answer");
    }else draw(0,"Too soon. Wait for both lights.");
  }
  function tick(dt){
    if(!active()||beat.owner==null)return;
    const b=beat;
    b.age+=dt;
    if(!b.phase && b.age>=.25){
      b.phase=1;draw(1,"One. Keep listening.");ambience.paper("knock");
    }
    if(b.phase===1&&b.age>=b.second){
      b.phase=2;draw(2,"Two. Let go now.");ambience.paper("reply");
      if(reduce)finish(b.owner);
    }
    if(b.owner!=null&&b.age>b.second+rollCall17.releaseWindow(b.level)){
      b.owner=null;draw(0,"Too late. Let go as the second light comes on.");
    }
  }
  function key(code,down){
    if(!active() || ((config.bindings[code]||code)!=="KeyC" &&
        !($("drill17")===document.activeElement&&(code==="Enter"||code==="Space"))))return false;
    if(down)start(code);else finish(code);
    return true;
  }
  function cancel(){if(active())finish(beat.owner,true)}
  window.addEventListener("blur",cancel);
  return {open,tick,key,active,start,finish,cancel};
})();
