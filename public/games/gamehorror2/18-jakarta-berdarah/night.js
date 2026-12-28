"use strict";
function atTent(){return !g.air && g.y<.5 && delta(shelter.x,shelter.z)<5.5}
function resetNight(cp){
 const old=cp?.field?.night;
 g.field.night={locker:{},grid:0,stock:0,events:{},heard:[],clues:{},trust:0,...(old?JSON.parse(JSON.stringify(old)):{})};
 g.pace={heat:0,cool:0,next:27,phase:"quiet",place:null,step:0};
}

// Shared camp improvements are durable. Treatment stock refills only on a new story leg.
let campPower,campStore,remembrance=[];
function buildWard(){
 const anchor=group(scene,shelter.x,0,shelter.z);
 campPower=group(anchor);
 for(const s of [-1,1]){
   box(campPower,"!#ffdb91",s*.86,2.87,0,.09,.086,3.98);
   for(let i=-2;i<=2;i++)ball(campPower,"!#ffefb7",s*.86,2.76,i*.81,.116,.186,.116);
 }
 const gen=group(campPower,1.57,.28,0);
 box(gen,0xad601f,0,0,0,.691,.405,.94);
 for(let i=0;i<7;i++)box(gen,0x222522,-.354,.01,.096*i-.3,.035,.253,.062);
 box(gen,"!#7af7a5",-.36,.07,.397,.032,.074,.045);
 flat(campPower,lamps.pool,0,.044,0,6.5,6.5);
 campStore=group(anchor);
 for(let j=0;j<4;j++){
   const x=1.52,z=.48+j*.122;
   cyl(campStore,0xeedfc9,x,1,z,.097,.21,.097);
   cyl(campStore,0xab3021,x,1.112,z,.084,.035,.084);
 }
 for(let i=0;i<3;i++){
   const candle=group(anchor,1.33,.883,-.36-i*.154);
   cyl(candle,0xf3d799,0,.073,0,.083,.15,.083);
   mesh(candle,coneG,"!#fda337",0,.188,0,.04,.073,.04);
   remembrance.push(candle);
 }
 for(const part of [...remembrance,campPower,campStore]){batch(part);part.visible=false}
}
function campRender(){
 const c=g.field.night;
 campPower.visible=tent.visible&&c.grid>0;
 campStore.visible=tent.visible&&c.grid>1;
 for(let j=0;j<3;j++)remembrance[j].visible=tent.visible&&!!kit().lost[j];
 if(c.grid&&atTent()){indoorLamp.position.set(4,2.68,150);indoorLamp.color.setHex(0xffcf84);indoorLamp.intensity=13}
}
function campLead(){
 const c=g.field.night;
 return '<button data-go="camp" '+(escort?'disabled':'')+'><span>Safe Camp 04　/　'+Math.round(delta(4,150))+' m</span>'+["Repair the generator","Stock the clinic","Field hospital"][c.grid]+'<small>Storage, treatment and survivor reports</small></button>';
}
function campAction(){
 if(!atTent()||g.hiding||g.climbing||escort||atTinTable()||arcadeMode())return null;
 return {label:"Camp 04 · locker & care",run:()=>openCamp()};
}
function openCamp(status=""){
 state="paused";suspend();
 const f=g.field,k=kit(),c=f.night,s=k.stash;
 const lost=neighbors.filter(n=>k.lost[n.id]).map(n=>n.name);
 const acts=[];
 function useCost(n,fn){
   if(s.scrap<n)return openCamp("Need "+(n-s.scrap)+" more scrap");
   s.scrap-=n;const msg=fn();saveProgress(shelter);openCamp(msg);
 }
 if(c.grid<2){
   const cost=c.grid?3:2;
   acts.push([(c.grid?"Stock clinic":"Repair generator")+" · "+cost+" scrap",()=>useCost(cost,()=>{
     c.grid++;if(c.grid===2)c.stock=2;
     return c.grid===1?"Power restored · free flashlight charging":"Two treatments ready";
   })]);
 }
 if(c.grid&&k.battery<100)acts.push(["Charge flashlight",()=>{k.battery=100;saveProgress(shelter);openCamp("Charged")}]);
 if(c.grid===2&&(g.hp<100||k.infection))acts.push(["Call Dr. Mira · "+(c.stock?"use clinic stock":"1 scrap"),()=>useCost(c.stock?0:1,()=>{
    if(c.stock)c.stock--;g.hp=100;k.infection=0;return "Wounds dressed · infection cleared";
 })]);
 if(f.saved[1]&&!k.mods[0]?.silencer)acts.push(["Iwan · fit SS-2 suppressor · 1 scrap",()=>useCost(1,()=>{(k.mods[0]??={}).silencer=true;return "Iwan fitted a suppressor"})]);
 if(f.saved[2]&&f.meals<2&&c.supper!==g.stage)acts.push(["Share supper · +1 ration",()=>{f.meals++;c.supper=g.stage;saveProgress(shelter);openCamp("Yati wraps the rice in a banana leaf.")}]);
 acts.push(["Storage locker",()=>{g.pocket=3;cargoMenu()}]);
 if(!arcadeMode()&&!g.hunt&&c.grid&&!c.clues.harbor)acts.push(["Trace the call · "+nextSite().name,()=>selectRoute("b"+nextSite().b.id)]);
 if(c.archive)acts.push(["Replay the flood",()=>archiveRoom("flood")]);
 acts.push(["Leave camp",resumeGame]);
 if(f.track==="camp"){f.track=null;plotRoute()}
 const story=c.clues.harbor?(c.trust<0?"Four wet life jackets hang beside the stove. A radio in one of the pockets keeps saying my name.":"Two vials on the table. The ferry crew made it out. There are still four voices on the pier."):f.saved.every(Boolean)?"Dini sets down three bowls. Iwan moves a fourth one away from the radio. Their mother fills it anyway.":f.saved[0]?"Dini circles the quays on a paper map. “The ferry office has a manifest. Check the time beside his name.”":"Someone keeps setting the table for four. A ferry ticket is tucked under the empty bowl.";
 const names=neighbors.map(n=>'<label>'+n.name+'<b>'+(k.lost[n.id]?"Missing":f.saved[n.id]?["Signal check","Workshop","Kitchen"][n.id]:"Last seen · "+n.place)+'</b></label>').join("");
 dialog("camp","Safe Camp 04",["Blackout","On generator","Clinic open"][c.grid]+"　/　"+s.scrap+" scrap",'<section class="campNote"><p>'+story+'</p>'+names+(lost.length?'<p>In memory of '+lost.join(", ")+'.</p>':'')+'</section><p class="kitMsg">'+status+'</p>',acts);
}
function rememberVoice(id,line){
 if(!g?.field?.night||!line||!id||!/^npc[1-3]-(line|reply)$|^radio-0[1-9]$|^film-02$|^side[123]-(offer|clue)$/.test(id))return;
 const mem=g.field.night.heard;
 if(mem.some(a=>a.id===id))return;
 const words=line.includes(" · ")?line.slice(line.indexOf(" · ")+3):line.includes("“")?line.split("“")[1].split("”")[0]:line;
 if(words.length<=105)mem.push({id,words});
}
function learnedVoice(f){
 const heard=f.night?.heard||[];
 const ghost=heard.find(rec=>rec.id.startsWith("npc")&&kit().lost[+rec.id[3]-1]);
 const record=ghost||heard[f.intercept%Math.max(1,heard.length)];
 return record?[record.id,record.words]:null;
}
function campEnding(){
 const c=g.field.night;if(!c)return "";
 const escaped=c.clues.harbor;
 return (escaped?(c.trust>0?" The ferry crew radioed in. They left four people on the pier. A fifth voice, using Dimas’s name, asks when we’re coming back.":" All four passengers reached camp. The ferry heads back out, empty. Someone aboard answers the radio in my voice."):"")+
 (c.grid===2?" Below us, the amber lights at Camp 04 are still on.":"");
}

function quietStreet(){
 return g.runMode==="story" && !defending() && !g.hunt && !g.relay && !g.boss && !g.generator;
}
// Player pressure drives incidental events. Mission triggers, escorts and scripted bosses keep their own clock.
function pressureTick(dt){
 const p=g.pace;
 if(!p)return;
 if(!quietStreet()){releaseCaller();p.phase="mission";return}
 const signal=g.distress;
 if(signal&&(signal.actor?.dead||signal.actor?.wound||g.time>signal.until||delta(signal.x,signal.z)>28))releaseCaller();
 p.cool=Math.max(0,p.cool-dt);
 p.heat=Math.max(0,p.heat-dt*1.4);
 if((p.step-=dt)>0)return;
 p.step=.22;
 const near=enemies.filter(e=>!e.dead&&!e.sleep&&Math.abs(g.y-e.floor)<2&&delta(e.x,e.z)<10);
 if((g.hiding||g.hp<31||g.stamina<23)&&g.time>(p.breath||0)&&!talking){
   const wind=g.stamina<23;
   foley("breath",g.hiding?.26:.38,0,wind?1.2:.92);
   p.breath=g.time+(wind?1.6:g.hiding?3.6:2.52);
 }
 const depleted=g.hp<34||(!g.med&&g.hp<56)||(!isBlade(g.slot)&&!g.reserve[g.slot]&&g.ammo[g.slot]<4);
 if(p.heat>35||depleted&&near.length>1||near.length>=4){
   p.cool=Math.max(p.cool,depleted?23:13);p.heat*=.38;
 }
 p.phase=p.cool?"recover":near.length>1?"danger":(!g.coldOpen&&!atTent()&&!near.length&&p.next-g.time<4&&p.next>g.time)?"listen":"quiet";
 if(p.cool>0||atTent()||g.distress){
   director.quiet=Math.max(director.quiet,.7);
   g.spawn=Math.max(g.spawn,.7);
 }
 const c=g.field.night;
 if(c.grid===2&&c.lastShift!==g.stage){c.lastShift=g.stage;c.stock=Math.max(c.stock,1)}
 if(g.coldOpen||talking||g.radio||g.shock||g.climbing||g.broadcasts.length)return;
 if(escort){
    if(g.time>(escort.saidAt||0)&&escort.motion>.16&&!near.length&&delta(escort.x,escort.z)<5){
      const n=escort; n.saidAt=g.time+39;
      const id="wound"+n.id;
      if((n.fear||n.peril>.2)&&soundBank[id]){speak(id);note(n.name+" · Please. I can’t run anymore.",2)}
      else note([ "Dini · When I stop walking, listen for one extra step.","Iwan · On the next corner, stay away from the glass.","Mrs. Yati · Dini counts her steps when she’s scared."][n.id],3);
    }
    return;
 }
 if(atTent()&&!c.events.welcome&&g.time>6){
   note("Camp 04 · inspect the table to restore power",3);c.events.welcome=true;
 }
 if(atTent()&&g.field.saved.some(Boolean)&&g.time>(p.tentAt||0)){
   const who=neighbors.filter(n=>g.field.saved[n.id]);
   p.speaker=who[(p.turn||0)%who.length];p.turn=(p.turn||0)+1;
   p.tentAt=g.time+17;
   const n=p.speaker;
   if(!c.events["met"+n.id]&&who.length<3){
     c.events["met"+n.id]=true;
     radio(n.name.toUpperCase()+" · "+n.reply,5.7);
   }else note(n.name+" · "+(who.length===3?["Is the radio on, Mom?","I pulled the plug ten minutes ago.","Eat before it learns to say grace."][n.id]:["I marked the ferry shed on your map.","Let me see the rifle. I can make it quieter.","I kept a bowl warm for you."][n.id]),3.7);
 }
 if(g.hiding){
   if(g.hiding.t>2.15&&!p.lastCloset&&opt.scares&&near.length){
     p.lastCloset=g.time;play("knock",.45,.66,false,0,-.5);
     radio("OUTSIDE · Please. I can’t run anymore.",2.8);
     if(soundBank.wound0)speak("wound0");
   }
   return;
 }
 if(p.lastCloset&&g.time-p.lastCloset>54)p.lastCloset=0;
 if(g.distress)return;
 if(p.cool||g.y>.3||g.air||atTent()||g.sheltered||near.length||g.time<p.next||insideBase())return;
 if(delta(p.lastX??0,p.lastZ??142)<16)return;
 if(g.stage===2&&delta(120,0)<25)return;
 const step=p.count||0;
 p.lastX=g.x;p.lastZ=g.z;p.next=g.time+31+Math.random()*21;
 p.count=step+1;
 if(step%3===0&&opt.scares&&openDistress())return;
 if(step%3===1&&streetTableau())return;
 const side=Math.sin(7*step)>0?-.7:.7;
 if(g.room){foley("floor",.48,side,.8,0,true);foley("floor",.3,side*.6,.64,.49,true)}
 else{foley("breath",.26,side,.61,0,true);foley("catch",.26,side,.86,.89,true)}
}
function openDistress(){
 if(g.voiceActor||g.distress||!terrorCapacity()||g.zoom>.25||g.climbing||g.hiding)return false;
 // Only an optional transmission. Never move the active story objective or manufacture a rescue.
 const c=g.field.night;
 const copied=c.events.calls===undefined?Math.random()<.68:!c.events.lastFake||Math.random()<.45;
 const a=gates.find(o=>!o.open&&!o.glass&&delta(o.x,o.z)<11&&delta(o.x,o.z)>2.4&&Math.abs(o.z-g.z)<8);
 let x=a?a.x+Math.sign(a.x-g.x)*1.06:g.x-8*Math.sin(g.yaw),z=a?a.z:g.z-8*Math.cos(g.yaw);
 if(collides(x,z,.4)||flow[cell(x,z)]>35)return false;
 c.events.calls=(c.events.calls||0)+1;
 c.events.lastFake=copied;
 const actor=copied?terrorSpawn("peniru",x,z):null;
 g.mimicAt=g.time+18;
 const caller=g.distress={actor,x,z,until:g.time+17,gate:a};
 if(actor){
   actor.beg=true;actor.trick=19;actor.lookAtYaw=actor.yaw;
   const old=learnedVoice(g.field)||["wound0","Please. I can’t run anymore."];
   if(old){
     caller.clip=old[0];caller.quote=old[1];
     speak(old[0],"93 FM · "+old[1],null,null,0,actor);
   }
 }
 const pan=Math.sin(g.yaw-Math.atan2(g.x-x,g.z-z));
 foley("floor",.53,pan,.97);foley("floor",.47,pan,.94,.34);
 if(copied)foley("floor",.31,pan,.89,.7);
 setText("radio","UNVERIFIED · "+(caller.quote||(a?"Open the shutter. I’m hurt.":"Bring the medicine here. I can hear you.")));
 g.radio=Math.max(4.25,(soundBank[caller.clip]?.[1]||0)*1.1+.25);
 return true;
}
function releaseCaller(){
 const a=g.distress;
 if(!a)return;
 if(talking?.actor===a.actor&&a.actor)stopDialogue();
 if($("radio").textContent.startsWith("UNVERIFIED"))g.radio=0;
 if(a.actor){a.actor.beg=false;a.actor.atk=.94;a.actor.trick=2.6;a.actor.trail=2.6}
 g.distress=null;
}
function checkSignal(){
 const d=g.distress;
 if(!d||state!=="play")return;
 state="paused";suspend();
 const fake=!!d.actor;
 const proof=signalTrace(fake);
 const tag=g.field.saved[0]?(fake?"Dini recognizes a copied signal.":"Dini confirms the camp frequency."):"The ambulance sends two knocks. I answer with three. If I hear my own reply first, I cut the line.";
 const answer=trust=>{
   releaseCaller();
   resumeGame();
   g.radio=0;
   if(trust===fake){
     if(fake){d.actor.trick=0;d.actor.stagger=.6;note("Copied call · behind the voice",2);g.noise=Math.max(17,g.noise)}
     else note("The supply runner moved on.",2);
   }else if(fake){
     d.actor.stagger=3.25;d.actor.trick=10;g.decoyCD=0;
     note("Line cut · Mimic stunned · lure ready",3);
   }else{
     drop(d.x,d.z);g.aidRoute=loot.at(-1);g.aidRoute.name="First aid";plotRoute();
     note("Camp runner · dropped a case at the source",3);
   }
   g.pace.cool=10;
 };
 dialog("signal","Who answered?","93 FM　/　unverified request",
   '<div class="campNote"><p>'+ (d.gate?"They want you to open the shutter.":"Someone is calling for help.")+'</p>'+proof+'<p>'+tag+'</p></div>',
   [["Reject the call",()=>answer(false)],["Confirm pickup",()=>answer(true)],["Keep listening",resumeGame]]);
 $("repeatKnock").onclick=()=>{
   for(let i=0;i<(fake?3:2);i++)foley("floor",.58,0,1-i*.055,i*.34);
 };
}
function streetTableau(){
 if(!terrorCapacity()||g.room||g.y>.4||g.runMode!=="story")return false;
 const options=[];
 for(let i=0;i<remains.length;i++){
   const v=remains[i].position,d=delta(v.x,v.z);
   if(d>28||d<7||v.y>.4||g.field.terror.risen&(1<<i))continue;
   const x=v.x+.71,z=v.z;
   if(!collides(x,z,.42))options.push({x,z,mode:"feed",i});
 }
 for(const f of fuelSites){
   if(f.spent||f.drum||delta(f.x,f.z)<8||delta(f.x,f.z)>29)continue;
   const w=f.wall;
   const x=f.turn?f.x:(g.x>f.x?w.r+.45:w.l-.45), z=f.turn?(g.z>f.z?w.b+.45:w.t-.45):f.z;
   if(!collides(x,z,.38))options.push({x,z,mode:"crawl",i:-1,yaw:f.turn?(g.z>f.z?0:PI):(g.x>f.x?PI/2:-PI/2)});
 }
 if(!options.length)return false;
 const spot=options[Math.floor(Math.random()*options.length)];
 const e=enemy(spot.x,spot.z,0);
 if(spot.i>=0)e.meal=spot.i;
 e.tableau=spot.mode;e.lowPose=1;e.yaw=spot.i>=0?-PI/2:spot.yaw;e.atk=1.37;
 return true;
}
function stageAction(e,dt,d){
 if(e.beg){
    if(d<2.55||e.wound||!g.distress){e.beg=false;if(g.distress?.actor===e)releaseCaller()}
    else{e.lowPose=clamp((e.lowPose||0)+dt*2.1,0,1);return terrorWait(e,dt,Math.atan2(g.x-e.x,g.z-e.z))}
 }
 if(e.tableau){
   if(d<4.85||e.wound||g.noise>19||g.decoy||g.echoSource)e.awake=true;
   if(e.awake){
      e.lowPose=Math.max(0,e.lowPose-dt*.96);
      if(e.tableau==="crawl"&&!e.stagger)move(e,Math.sin(e.yaw)*.57*dt,Math.cos(e.yaw)*.57*dt,.35);
      if(!e.lowPose)e.tableau=null;
   }
   return terrorWait(e,dt,null);
 }
 if(e.lowPose)e.lowPose=Math.max(0,e.lowPose-dt*2.55);
 return false;
}

function signalTrace(copied){
 let trace="M0 31";
 const count=copied?3:2;
 for(let x=0;x<=292;x++){
   const age=x-31-78*Math.floor((x-31)/78);
   const v=x>=31&&x<31+count*78?Math.exp(-age/10):0;
   const y=31+1.2*Math.sin(14*x)+26*v*Math.cos(x*2.61);
   trace+="L"+x+" "+Math.round(y);
 }
 return '<div class="receiverPrint"><div><span>RX　/　93.0 MHz</span><span>'+count+' KNOCKS</span></div>'+
 '<svg viewBox="0 0 292 62" aria-hidden="true"><path d="'+trace+'"/></svg>'+
 '<button id="repeatKnock">▶　Replay signal</button></div>';
}
