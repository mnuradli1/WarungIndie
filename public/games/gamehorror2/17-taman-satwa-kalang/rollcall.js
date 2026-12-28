"use strict";
// Listen for the knock each keeper used before the fire. Stillness, averted
// eyes and a moving approach use the same input but different body language.
const rollCall17=(()=>{
  const moving=new Set([3,5,12,15]), timers=[.82,1.06,1.21];
  const secondTap=id=>timers[id%3];
  const releaseWindow=level=>level==="easy"?2.6:level==="normal"?1.48:.98;
  const rule=b=>b.id===6?"LOOK AWAY":moving.has(b.id)?"WALK SLOWLY":"STAND STILL";
  const calm=b=>!!b && !b.done && b.settled>b.age;
  const threat=b=>!!b&&!b.done&&!calm(b)&&!(b.freeze>0);
  const key=()=>control17("KeyC");
  function clear(b){
    if(!b)return;
    if(b.beats && b.listening)b.quietAgain=time+2.4;
    b.beats=0;
    b.hearing=0;
    b.listening=false;
    b.answer="";
  }
  function enter(b){
    clear(b);
    b.settled=0;
    b.waitRelease=false;
  }
  function tick(b,dt,dx,dz){
    if(calm(b))return true;
    const held=senses17.held;
    if(!held){
      b.waitRelease=false;
      if(!b.listening)b.answer="";
    }
    if((!held&&!b.listening) || b.waitRelease)return false;
    if(b.aim || b.freeze>0 || b.distracted || b.feint || b.quietAgain>time ||
       inRide() || hidden || death || field17.cam>=0 || b.age<b.restUntil){
      clear(b);return false;
    }
    const d=distance(p,b.mob),look=facing(b.mob);
    const pace=Math.hypot(dx,dz)/dt;
    const wrong=d>18?"GET WITHIN 18 M":d<3.5?"TOO CLOSE":
      b.id===6?(look>.15?"LOOK AWAY":""):
      moving.has(b.id)?(pace<.28||pace>3.4?"WALK SLOWLY":""):
      pace>.32?"STAND STILL":look<.36?"FACE THE ANIMAL":"";
    if(wrong&&!(b.beats===2&&!held)){
      clear(b);
      if(held)b.answer=wrong;
      return false;
    }
    if(!held){
      if(b.beats===2&&stamina>=2&&!listening17())return settle(b);
      clear(b);
      return false;
    }
    b.listening=true;
    b.hearing+=dt;
    const second=secondTap(b.id);
    if(!b.beats&&b.hearing>=.25){
      b.beats=1;b.tapAge17=b.age;
      ambience.hushCall(b);b.cryLen17=0;
      if($("note").textContent===b.title+" • "+b.tip)messageUntil=time-.01;
      ambience.strike("knock",.55,0,.84,b.mob);
      rumble17(41,.055,.2);
    }
    if(b.beats===1&&b.hearing>=second){
      b.beats=2;b.tapAge17=b.age;
      ambience.strike("knock",.64,0,1.07,b.mob);
      rumble17(68,.16,.32);
      if(reduce)return settle(b);
    }
    const window=releaseWindow(run.difficulty);
    if(b.hearing>second+window){
      b.waitRelease=true;
      clear(b);
      notify("You missed the pause. Let go, then listen again.",2.3);
    }else {
      b.answer=b.beats===2?"RELEASE "+key():b.beats?"HOLD":rule(b);
      // Once per attempt the animal listens back. Dropping the first tap
      // has a short lockout, so repeated button presses can't stall a rush.
      if(b.beats){b.running=false;return true}
    }
    return false;
  }
  function settle(b){
    clear(b);
    b.settled=b.age+(run.difficulty==="easy"?10:run.difficulty==="normal"?8:6.6);
    b.quietAgain=time+19;
    b.feint=b.aim=null;
    b.restUntil=b.phase=b.stopped=0;
    b.cycle=b.settled+1.3;
    b.running=false;
    warning.visible=false;
    ambience.strike("knock",.27,0,.73);
    rumble17(91,.2,.07);
    notify(distance(p,b)<3.2?"It knows the signal. Save its name.":
      "It knows the signal. Follow the mint lights to the terminal.",3);
    return true;
  }
  // Touch release and Use can land between consecutive updates. Accept
  // the release before the panel freezes simulation, never erase a live reply.
  function openTerminal(b){
    if(!b.listening)return true;
    if(b.beats===2 && stamina>=2 && !listening17())return settle(b);
    return false;
  }
  function cancel(b){
    if(!b)return;
    clear(b);
    if(calm(b)){b.settled=0;b.cycle=b.age+.9}
    b.waitRelease=true;
  }
  const tracked=b=>!!b && !b.done && run?.pin==="roster" && run.keeperId===b.id;
  function prompt(b){
    if(!b||b.done||b.freeze>0||b.aim||b.distracted||b.feint)return "";
    if(calm(b))return "SETTLED · "+Math.ceil(b.settled-b.age)+" s";
    if(senses17.held || b.quietAgain>time || stamina<16 || b.age<b.restUntil ||
        distance(p,b.mob)<5 || (b.age>4&&!tracked(b)))return "";
    if(distance(p,b.mob)>18)return "MOVE CLOSER · 18 M";
    return rule(b)+" · HOLD "+key();
  }
  function task(b){
    if(!tracked(b))return "UV or listen";
    if(b.freeze>0)return "Wait for it to stir";
    if(b.quietAgain>time || b.age<b.restUntil)return "Let it recover";
    return rule(b)+" · "+key();
  }
  // One clock code per habitat. Only IDs are saved; the register is still
  // readable when a save is moved between the source and portable builds.
  const roster={
    0:["Wati","I left the stove on low. Would you tell my son to put the rice out?"],
    1:["Joko","I kept a pencil above the aviary door. She brought it back every time."],
    2:["Lilis","I used to brace my shoulder against his knee so he’d know it was me."],
    3:["Asep","My daughter knows where the spare key is. I taught her to count the tiles."],
    5:["Nur","He could untie my boots faster than I could lace them."],
    6:["Rini","I looked away for a second and he slipped his nose under my hand."],
    7:["Wawan","I sewed a pocket inside my jacket. The little ones were always cold."],
    8:["Iman","That’s my lunch tin on the roof. I had to stand on the truck to get it down."],
    10:["Ida","On Sundays I’d cut the soft shoots into stars."],
    12:["Bayu","The frogs went quiet before the siren. I should’ve called upstairs."],
    13:["Ratna","When the bulbs blew I lit the path with my wedding candle."],
    14:["Surya","He waited under the east stairs until I clocked out. Every night."],
    15:["Ajeng","I still wear the watch. The water got in at a quarter to six."],
    17:["Rudi","One thread across the doorway told me she’d eaten."],
    18:["Dewi","People forget he can whistle. I used to whistle back."]
  };
  const kept=()=>run?.stats?.keepers||[];
  function collect(b){
    if(!calm(b)||kept().includes(b.id))return false;
    (run.stats.keepers??=[]).push(b.id);
    if(tracked(b))run.pin="main";
    earn("firstKnock");
    if(kept().length===3)earn("rollCall");
    if(kept().length===pens.size)earn("fullHouse17");
    return true;
  }
  function record(b){
    return "ID returned · "+roster[b.id][0]+" / "+b.title+". "+kept().length+
      (kept().length<3?" of 3 names.":" names.")+"  Log → Night Roster";
  }
  function book(selected,fromMap=false){
    const saved=kept();
    const row=pens.get(selected)||pens.get(saved.at(-1))||[...pens.values()].find(b=>!b.done)||pens.get(0);
    const known=saved.includes(row.id);
    const grid=[...pens.values()].map(b=>{
      const got=saved.includes(b.id);
      return '<button aria-pressed="'+(row===b)+'" data-kid="'+b.id+'" class="'+(got?"named":b.done?"out":"")+'"><small>'+
        String(b.id+1).padStart(2,"0")+' '+(got?"✓":b.done?"–":"")+'</small>'+
        (got?roster[b.id][0]:names[b.id])+'</button>';
    }).join("");
    const back=()=>{
      if(!fromMap)return journal();
      atlas(0);
      $("paperPlan17").querySelector('[data-pin="'+row.id+'"]')?.focus({preventScroll:true});
    },actions=[];
    if(!row.done && !bossActive() && ![-2,0].includes(campaignNight()))
      actions.push(["TRACK "+names[row.id],()=>{
        run.pin="roster";run.keeperId=row.id;
        saveShift(true);resume();
        notify(row.title+" · "+rule(row)+(reduce?". Hold "+key()+" for two knocks.":". Release "+key()+" on the second knock."),5);
      }]);
    actions.push([fromMap?"BACK TO MAP":"BACK",back]);
    const prompt=moving.has(row.id)?"Keep walking slowly.":row.id===6?"Look away from the deer.":"Stand still and face the animal.";
    const copy=known?"“"+roster[row.id][1]+"”":row.done?
      "The terminal shut down before a name came through.":
      prompt+" Hold "+key()+" at 4–18 m. "+(reduce?"Wait for both knocks.":"Release on the second knock.")+" Secure the terminal while the animal rests.";
    sheet("SERVICES  /  017   ·   "+saved.length+" OF 15", "Night Roster",
      '<section id="nameCard17"><div><button id="call17" type="button" '+(muted?'disabled>MUTED':'aria-label="Hear '+row.title+' call">▶ CALL')+'</button><svg aria-hidden="true" viewBox="0 0 100 100"><path fill-rule="evenodd" d="'+gateworks17.mark(row.id)+'"/></svg><b>'+(known?roster[row.id][0]+"  /  ":"")+row.title+
      '</b><p>'+copy+'</p>'+(row.done?'':'<aside>'+row.tip+'</aside>')+'</div><article>'+grid+'</article></section><p>'+
      (saved.length===pens.size?"Read the roster at the gate. Watch the last window.":saved.length>=3?"Roll call unlocked. Return all 15 names to see who boards the bus.":"Return three names to open a new choice at the south gate.")+'</p>',actions,back);
    const node=$("nameCard17");
    $("call17").onclick=e=>ambience.sampleCall(row.id,e.currentTarget);
    for(const btn of node.querySelectorAll("[data-kid]"))btn.onclick=()=>{
      const scroll=$("card").scrollTop;
      book(Number(btn.dataset.kid),fromMap);
      $("card").scrollTop=scroll;
      $("nameCard17").querySelector('[aria-pressed="true"]').focus({preventScroll:true});
    };
  }
  function goal(){
    const b=pens.get(run.keeperId);
    if(!b||b.done||[-2,0].includes(campaignNight()))return null;
    return b===enclosure?[b,"Terminal"]:threshold17(b);
  }
  // Saved separately so Gallery can play the last roll call without an
  // active shift. Never persist free-form text from the register.
  endings.roll17=["Clocking Out","Read the night roster",
    "The time cards drop into the tray. Someone on the other side of the bars asks for the day shift. For once the voice on the radio is out of breath."];
  cuts.roll17=["punch17","through17","wait17"];
  Object.assign(shots,{
    punch17:[2.84,1.48,62.4,2.75,1.56,63.24,2.74,1.41,64.54,""],
    through17:[1.53,1.33,57.37,.58,1.77,59.41,-.06,1.91,65,""],
    wait17:[-.74,1.34,63.19,.06,1.55,63.68,0,1.42,66.4,""]
  });
  // A service bus outside the playable map, built only for the dawn cut.
  // The sliding door and the folding step share the same progress value.
  function reliefBus(parent){
    const base=groupIn(parent,1.4,.01,74.9),worn=0x25554c,ink=0x14211e,
      tan=0xb28e5a,pale=0xdec59a,red=0xa7361e,glass=0x354245;
    base.name="Staff transport";
    base.rotation.y=pi-.095;
    gateworks17.hardware(base,(b,r)=>{
      b(0x434143,0,-.022,0,44,.055,9.4);
      for(let i=-6;i<=6;i++)b(0xd0c1a2,i*3,.017,-2.63,1.86,.012,.108);
      for(let i=-4;i<=4;i++)b(i%2?ink:tan,i,.087,3.56,.99,.164,.225);
      // Chassis, belt, window rubbers, rear stop lamp, roof rack.
      b(ink,0,.536,0,6.92,.35,2.14);
      b(worn,0,.897,0,6.82,.601,2.177);
      b(tan,0,1.17,0,6.86,.078,2.201);
      b(pale,0,1.309,0,6.82,.218,2.164);
      b(ink,0,1.923,0,6.783,1.024,2.12);
      b(pale,0,2.511,0,6.84,.191,2.203);
      b(worn,0,2.619,0,6.897,.061,2.277);
      b(tan,0,2.69,0,6.66,.081,2.13);
      for(const s of [-1,1]){
        for(const x of [-2.13,2.26]){
          r(ink,x,.467,1.041*s,.928,.33,0,true);
          r(0x85817a,x,.467,1.212*s,.543,.098,0,true);
          r(ink,x,.467,1.266*s,.361,.048,0,true);
          r(tan,x,.467,1.296*s,.252,.062,0,true);
          for(let i=0;i<7;i++)r(pale,x+.218*Math.cos(i*.898),.467+.218*Math.sin(i*.898),1.272*s,.05,.024,0,true);
        }
        for(let i=-3;i<=3;i++){
          const x=i*.957;
          b(i%2?glass:0x48545a,x,1.939,1.066*s,.852,.877,.042);
          b(0x9b9b85,x,2.187,1.095*s,.815,.028,.026);
          b(ink,x-.415,1.96,1.111*s,.049,.91,.028);
          for(let j=0;j<3;j++)b(i%2?0x9a6d43:0x7e4e28,x+.287-j*.042,1.909,1.114*s,.042,.76,.021,.012*j);
        }
        b(ink,s*3.429,.484,0,.162,.246,2.284);
        b(red,3.428,.845,s*.87,.084,.36,.22);
        b(pale,-3.431,.83,s*.76,.093,.282,.305);
        b(ink,s*2.04,2.836,0,.056,.285,1.714);
        b(ink,0,2.94,s*.86,4.207,.044,.055);
      }
      for(let i=-3;i<=3;i++)b(0x9c7551,i*.392,2.774,0,.35,.08,1.65);
      b(ink,-.957,1.426,1.115,.924,2.119,.053);
      for(const x of [-1.423,-.474])b(tan,x,1.426,1.152,.044,2.123,.074);
      for(let i=0;i<3;i++)b(0xba9d63,-.957,.39+i*.195,1.15,.814,.058,.065);
      b(pale,-.957,2.346,1.173,.814,.065,.04);
      b(ink,1.18,.873,1.103,.892,.211,.033);
    });
    const door=gateworks17.hardware(base,(b,r)=>{
      b(worn,0,1.411,0,.971,2.163,.079);
      b(pale,0,1.319,.04,.976,.21,.052);
      b(glass,0,1.916,.046,.763,.852,.046);
      b(tan,.342,1.336,.102,.044,.442,.054);
      b(ink,0,.934,.057,.589,.468,.032);
      for(let j=0;j<5;j++)b(worn,0,.781+j*.075,.091,.544,.044,.021);
    });
    const light=glow(-.923,2.264,1.45,0xffbd68,2.42,.52,base);
    const name=keepsakes17.label(base,"STAFF ONLY","KALANG  /  017",.895,1.129,.813,.239);
    name.position.x=1.18;
    shadow(0,0,9.81,3.92,base);
    // Covered stop, waiting bench, uphill barrier and reflector posts.
    gateworks17.hardware(base,(b,r)=>{
      for(let i=-3;i<5;i++){
        b(0x736556,i*3.7,.384,-3.91,.134,.757,.14);
        b(pale,i*3.7,.753,-3.91,.137,.12,.143);
      }
      b(0x635b4d,0,.51,-3.91,36,.171,.115);
      for(const x of [4.08,7.3]){
        r(ink,x,1.319,2.31,.112,2.632);
        r(tan,x,1.319,3.53,.085,2.633);
        b(ink,x,2.612,2.868,.1,.12,1.851);
      }
      b(worn,5.7,2.69,2.9,3.916,.141,1.956);
      b(tan,5.7,2.582,3.828,3.816,.201,.037);
      b(ink,5.7,.881,2.299,3.139,.508,.064);
      for(let i=0;i<4;i++)b(i%2?0xaa7044:0x77502e,5.69,.472,2.44+i*.14,3.31,.069,.12);
      for(const x of [4.362,6.977])b(ink,x,.24,2.61,.071,.474,.388);
      b(0x342118,5.7,2.17,2.31,1.919,.502,.049);
    });
    const sign=keepsakes17.label(base,"SOUTH GATE","FIRST BUS   /   06 : 00",2.169,2.356,1.81,.456);
    sign.position.x=5.7;
    return (shot,t)=>{
      base.visible=shot>0;
      if(!shot)return;
      const u=reduce?1:T.MathUtils.smoothstep(t,6.61,7.74);
      door.position.set(-.958+.984*u,0,1.245);
      light.material.opacity=.17+.33*u;
    };
  }
  let hall=null,clockBoard=null,staff,ids,plates,shuttle;
  function prepare(){
    const chosen=replayClip?readLocal("kalang.lastRoster"):kept();
    ids=[...new Set(Array.isArray(chosen)?chosen.filter(id=>pens.has(id)):[])];
    if(ids.length<3)ids=[6,2,0];
    film.registerSeconds=3.6*Math.ceil(ids.length/3);
    if(ids.length===pens.size){
      film.sequence=[...cuts.roll17,"window17"];
      if(!replayClip)earn("busReel17");
    }
    if(!replayClip)try{localStorage.setItem("kalang.lastRoster",JSON.stringify(ids))}catch{}
    if(!hall){
      hall=groupIn(scene);
      hall.name="The last shift";
      clockBoard=groupIn(hall,2.74,0,64.67);clockBoard.rotation.y=pi;
      gateworks17.hardware(clockBoard,(b,r)=>{
        for(const x of [-.509,.509]){
          b(0x35322c,x,.52,0,.096,.99,.132);
          b(0x171e1b,x,.08,0,.273,.16,.593);
        }
        b(0x502818,0,1.353,0,1.52,.965,.134);
        b(0x165047,0,1.353,.068,1.466,.88,.041);
        for(const s of [-1,1]){
          b(0xc99e5e,0,1.36+s*.414,.102,1.472,.034,.039);
          b(0xbf8d48,s*.718,1.36,.102,.034,.84,.039);
        }
        for(let i=-1;i<2;i++){
          const y=1.333+i*.177;
          b(0x242724,0,y,.119,1.126,.162,.061);
          b(0xb88248,0,y-.073,.159,1.126,.022,.023);
          for(const s of [-1,1]){
            r(0xc2975c,s*.634,y,.109,.058,.036,0,true);
            r(0x3b2b1b,s*.634,y,.133,.025,.023,0,true);
          }
        }
        b(0x352218,0,.935,.218,1.529,.041,.349);
      });
      keepsakes17.label(clockBoard,"NIGHT ROSTER","SOUTH  /  05 : 45",1.68,.118,.69,.166);
      plates=new Map();
      staff=lastStaff17(hall);
      shuttle=reliefBus(hall);
    }
    for(const m of plates.values())m.visible=false;
    ids.forEach((id,i)=>{
      if(!plates.has(id))plates.set(id,keepsakes17.label(clockBoard,roster[id][0].toUpperCase(),
        "PEN "+String(id+1).padStart(2,"0")+"  /  "+names[id],1.5,.157,1.052,.158,"#ffdf99","#5d2318"));
      const label=plates.get(id);
      label.visible=false;
      label.position.y=1.338+(1-i%3)*.177;
    });
  }
  function filmFrame(){
    if(film.id!=="roll17" || film.last>2){off();return}
    const shot=film.last,extra=film.registerSeconds-3.6;
    const batch=shot?0:Math.floor(film.t/3.6);
    const t=shot?film.t-extra:0,part=film.t-film.start17-batch*3.6;
    hall.visible=true;
    clockBoard.visible=shot===0;
    const stamp=shot*10+batch;
    if(film.subtitle!==stamp){
      film.subtitle=stamp;
      $("reel").textContent="KEEPER DIVISION     /     05 : 4"+(5+shot);
      const list=ids.slice(batch*3,batch*3+3);
      $("sub").textContent=[
        list.map(id=>roster[id][0]).join(". ")+".",
        "I wait for a knock. Instead I hear boots.",
        "One of them turns back. They’re waiting for me."
      ][shot];
      if(!shot){
        for(const [id,el] of plates)el.visible=list.includes(id);
        for(let i=0;i<list.length;i++)ambience.strike("knock",.28,.24+.69*i,.87+.075*i,null,(i-1)*.23);
      }
      if(shot===1)effect(gateFX);
      if(shot===2)ambience.strike("bell",.16,1.63,.82);
    }
    const opening=reduce?Number(shot>0):T.MathUtils.smoothstep(t,3.6,5.7);
    gateScene(opening,.24+.69*opening);
    torch.angle=1.09;
    torch.intensity=shot===0?1.46:6.4;
    torch.color.setHex(0xffd5a2);
    if(!shot)ids.forEach((id,i)=>{
      if(!plates.get(id).visible)return;
      const j=i%3;
      const slide=reduce?1:T.MathUtils.smoothstep(part,.04+j*.69,.24+j*.69);
      plates.get(id).scale.x=.001+.999*slide;
    });
    shuttle(shot,t);
    staff(shot,t,part);
  }
  function off(){if(hall)hall.visible=false}
  return {tracked,openTerminal,task,name:id=>kept().includes(id)?roster[id]?.[0]:null,secondTap,releaseWindow,tick,calm,threat,clear,enter,cancel,prompt,collect,kept,record,book,goal,prepare,off,filmFrame};
})();

function keeperLight17(b){
  if(b.done)return 5;
  return rollCall17.calm(b)?3:b.freeze>0?4:b.listening?b.beats:0;
}

// A close shot of the same green staff bus. No geometry or textures are
// allocated unless a complete register is read at the gate.
const windowSeat17=(()=>{
  const z=73.64;
  cuts.window17=["window17"];
  shots.window17=[0,1.82,z-1,0,1.82,z-1,0,1.82,z,""];
  let cab, pose, pane, marks, rings;
  function build(){
    cab=groupIn(scene,0,0,z);
    cab.rotation.y=pi;
    cab.name="The window seat";
    const paint=0x25554c, rubber=0x112023, trim=0xceb17a, shell=0xdecead;
    gateworks17.hardware(cab,(b,r)=>{
      b(rubber,0,1.81,-.989,5.8,2.26,.12);
      b(0x734229,0,1.591,-.744,1.68,.53,.186);
      b(0x966141,0,1.865,-.744,1.68,.041,.202);
      b(0x4d3931,0,2.39,-.42,4,.16,1);
      for(const s of [-1,1]){
        b(shell,0,1.87+s*.55,.003,6,.24,.047);
        b(paint,0,1.87+s*.91,.002,6,.478,.052);
        b(trim,0,1.87+s*.672,.023,6,.035,.027);
        b(rubber,0,1.87+s*.436,.012,6,.033,.057);
        b(trim,0,1.87+s*.468,.025,6,.014,.036);
        b(shell,s*.489,1.87,0,.101,.926,.06);
        for(const x of [.433,.548])b(rubber,s*x,1.87,.026,.023,.883,.025);
        b(0x2b3b3b,s*1.19,1.87,0,1.257,.84,.017);
        for(let i=0;i<6;i++)b(i%2?0x77492d:0x956342,s*(.407-.021*i),1.867,-.055,.028,.872,.044);
        for(let i=-4;i<=4;i++)r(0xad8e61,s*.49,1.87+i*.098,.033,.011,.012,0,true);
        r(0x84542c,s*.303,1.717,-.71,.043,1.24);
        b(0xd3ad69,s*.314,1.851,-.702,.014,.946,.019);
        b(rubber,s*.438,1.48,.049,.119,.04,.052);
      }
      b(0x825438,0,1.422,.002,1.04,.025,.094);
      b(0x948770,0,2.16,0,6,.03,.037);
      b(0xd6af77,0,2.176,.017,6,.007,.022);
      for(let i=-1;i<=1;i++){
        b(0x5e3926,i*.315,2.282,-.36,.03,.016,.23);
        b(0xfbcd8c,i*.315,2.273,-.27,.12,.025,.075);
      }
    });
    const dew=texture(256,256,c=>{
      let seed=33;
      const rnd=()=>((seed=Math.imul(48271,seed)>>>0)/4294967296);
      const g=c.createLinearGradient(0,0,0,256);
      g.addColorStop(0,"#ffd5a05a");g.addColorStop(.43,"#d8f4f511");g.addColorStop(1,"#89afb86b");
      c.fillStyle=g;c.fillRect(0,0,256,256);
      for(let j=0;j<9;j++){
        const x=20+rnd()*292;
        c.fillStyle=j===2?"#fed8b41b":"#ebf2e60e";
        c.beginPath();c.moveTo(x,0);c.lineTo(x-129,256);c.lineTo(x-125+j*2,256);c.lineTo(x+4+j*2,0);c.fill();
      }
      for(let j=0;j<680;j++){
        const x=256*rnd(),y=256*rnd(),r=.34+.98*rnd()**6;
        if(Math.hypot(x-135,y-119)<61&&rnd()>.1)continue;
        c.fillStyle="#0d383847";c.fillRect(x,y,r,r*1.94);
        c.fillStyle="#fff3cb99";c.fillRect(x,y+r,r,r*.72);
        if(r>1.03){c.fillStyle="#afcecd1e";c.fillRect(x,y,r,22*rnd())}
      }
    });
    const paneGeo=new T.PlaneGeometry(.86,.866);
    pane=piece(cab,new T.MeshBasicMaterial({map:dew,transparent:true,depthWrite:false}),paneGeo);
    pane.position.set(0,1.87,0);
    pane.castShadow=false;
    const chalk=texture(32,96,c=>{
      c.fillStyle="#ffebbb";c.beginPath();c.moveTo(6,4);c.quadraticCurveTo(20,-6,22,17);
      c.lineTo(24,81);c.lineTo(20,89);c.lineTo(14,72);c.lineTo(10,50);c.fill();
    });
    const tally=new T.MeshBasicMaterial({map:chalk,transparent:true,depthWrite:false});
    marks=[0,1].map(i=>{
      const line=piece(cab,tally,paneGeo);
      line.name="Reply "+(i+1);
      line.position.set(-.272+i*.042,1.808,.005);
      line.rotation.z=-.069-i*.049;
      line.scale.set(.034,.14,1);
      line.renderOrder=3;line.castShadow=line.visible=false;
      return line;
    });
    const print=texture(64,64,c=>{
      const g=c.createRadialGradient(32,32,0,32,32,31);
      g.addColorStop(0,"#fff9ca63");g.addColorStop(.48,"#ffe5a208");
      g.addColorStop(.7,"#ffe29305");g.addColorStop(.77,"#ffe8b3e0");
      g.addColorStop(.82,"#ffeaaa28");g.addColorStop(1,"#ffce8200");
      c.fillStyle=g;c.fillRect(0,0,64,64);
    });
    rings=[0,1,2].map(i=>{
      const mat=new T.MeshBasicMaterial({map:print,transparent:true,depthWrite:false});
      const o=piece(cab,mat,paneGeo);
      o.name="Condensation "+i;
      o.position.set(-.147,1.882,.006);o.renderOrder=2;
      o.castShadow=o.visible=false;
      return o;
    });
    pose=boardBima17(cab);
  }
  function active(){
    return mode==="film" && film?.atWindow17;
  }
  function buttonText(){
    if(!active())return;
    const key=mobile&&!pad17.using?"":control17("KeyE")+"  ·  ";
    const b=$("tapGlass17");
    if (b) showText17(b,key+(film.second17?"ANSWERED":film.first17?"KNOCK AGAIN":"KNOCK"));
  }
  // Project a tap onto the window in world space. The two reply marks
  // stay grouped at the edge, even if both taps landed in the same spot.
  $("film").addEventListener("click",event=>{
    if(!active() || event.target.closest("button,#decide"))return;
    const rect=$("film").getBoundingClientRect();
    const point=new T.Vector3(2*(event.clientX-rect.left)/rect.width-1,
      1-2*(event.clientY-rect.top)/rect.height,0);
    point.applyMatrix4(cam.projectionMatrixInverse).applyMatrix4(cam.matrixWorld).sub(cam.position);
    if(point.z<=0)return;
    point.multiplyScalar((z-cam.position.z)/point.z).add(cam.position);
    cab.worldToLocal(point);
    if(Math.abs(point.x)<.416 && point.y>1.455 && point.y<2.28)knock(point);
  });
  function knock(point){
    if(!active())return false;
    const t=film.t-film.start17;
    if(t<1.09||film.second17||t>=film.windowEnd-.25)return true;
    const mark=rings[film.first17?2:1];
    mark.position.set(point?.x??(film.first17?-.23:-.272),point?.y??1.765,.006);
    const pan=T.MathUtils.clamp(mark.position.x*1.46,-.58,.58);
    if(film.first17){
      film.second17=Math.max(t,film.first17+.31);
      film.windowEnd=film.second17+3.75;
      ambience.strike("knock",.51,film.second17-t,1.07,null,pan);
      $("tapGlass17").disabled=true;
      $("sub").textContent="He slides over to make room.";
    } else {
      film.first17=t;
      film.windowEnd=Math.max(film.windowEnd,t+5.2);
      ambience.strike("knock",.42,0,.87,null,pan);
    }
    buttonText();
    return true;
  }
  function focus(elapsed) {
    const projection=cam.projectionMatrix.elements;
    const d=Math.max(.518*projection[5],.39*projection[0]);
    const shift=reduce?0:1-T.MathUtils.smoothstep(elapsed,0,2.6);
    cam.position.set(-.012-.064*shift,1.872-.048*shift,z-d-.107*shift);
    cam.lookAt(-.014,1.847,z);
  }
  function frame(t){
    if(!cab)build();
    if(!film.atWindow17){
      film.atWindow17=true;
      film.windowEnd=10.1;
      const b=document.createElement("button");
      b.id="tapGlass17";b.disabled=true;
      b.onclick=()=>knock();
      $("decide").prepend(b);
      $("film").classList.add("atWindow17");
      $("reel").textContent="SOUTH GATE    /    06 : 00";
      $("sub").textContent="A little red cap in the last window.";
      buttonText();
    }
    if(t>=1.09&&!film.invite17){
      film.invite17=true;
      $("tapGlass17").disabled=false;
      ambience.strike("knock",.37,0,.79,null,-.2);
      $("sub").textContent="Bima taps once on the glass.";
    }
    const first=film.first17,second=film.second17;
    if(second&&t>=second+.16&&!film.nod17){
      film.nod17=true;
      ambience.strike("bell",.14,.36,1.06,null,.37);
    }else if(first&&!second){
      showText17($("sub"),"He waits for the second knock.");
    }
    buttonText();
    cab.visible=true;
    gateScene(1,.91);
    torch.angle=1.22;
    torch.color.setHex(0xffddb2);
    torch.intensity=1.8*(z-cam.position.z+.24)**1.3;
    pose(t,first||0,second||0);
    for(let i=0;i<3;i++){
      const when=i===0?1.09:i===1?first:second,r=rings[i];
      const age=when?(t-when)/.47:-1;
      r.visible=!reduce&&age>=0&&age<1;
      if(r.visible){
        r.scale.setScalar(.072+.177*Math.sqrt(age));
        r.material.opacity=.94*(1-age)**2;
      }
    }
    marks.forEach((m,i)=>{
      const when=i?second:first;
      m.visible=!!when&&t>=when;
      if(m.visible){
        const a=reduce?1:T.MathUtils.smoothstep(t,when,when+.146);
        m.scale.y=.002+.092*a;
        m.position.y=1.794-.044*a;
      }
    });
  }
  function off(){
    if(cab)cab.visible=false;
    $("film").classList.remove("atWindow17");
    $("tapGlass17")?.remove();
    if(film)film.atWindow17=false;
  }
  return { off, frame, focus, active, knock };
})();
