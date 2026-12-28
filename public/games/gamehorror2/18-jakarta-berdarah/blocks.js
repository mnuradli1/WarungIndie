"use strict";
// Investigate the second passenger using Dimas's name. Reuse the shells and their collision footprints.
const ferryStops=[
 ["garage",60,180,"SUDIRMAN B2","STAFF PARKING","#725226","Use or shoot the red switch at the yellow bay. Check the dash camera in the opposite row.","Cut alarm","Play dash camera"],
 ["hotel",-60,60,"HOTEL SERUNI","NIGHT RECEPTION","#673344","Take the brass room key from reception. Open the service lift across the lobby.","Take key 217","Open service lift"],
 ["market",-60,-60,"PASAR SUBUH","COLD STORAGE","#21574d","Read the ice delivery docket and check the insulated parcel on the other side.","Read ice docket","Unseal parcel"],
 ["harbor",60,-180,"KALI BARU QUAY","PASSENGER SHED 04","#304e71","Match the launch time to the market ticket. Decide whether to transmit the passenger list.","Read manifest","Use ship radio"]
].map(([key,x,z,name,sub,color,hint,start,end])=>({key,x,z,name,sub,color,hint,start,end,actions:[],ferry:true}));
const cityStops=[...districtSites,...ferryStops];
for(const s of ferryStops){
 districtLabels[s.key+"A"]=s.start;districtLabels[s.key+"B"]=s.end;
 districtFinish[s.key]=s.key+"B";
 districtShort[s.key]=s.key.toUpperCase();
}
function nextSite(){return ferryStops.find(s=>!g.field.night.clues[s.key])||ferryStops[3]}
function ferryRoom(s,p,mark,signAt){
 s.b.ferry=s;
 const key=s.key,iron=0x303638,stone=0x817965,cream=0xb3a07c,wine=0x69281f;
 const bays=[-1,1];
 for(const a of bays)for(const t of bays){
    const q=group(p,a*6.72,0,t*6.4);
    q.rotation.y=t<0?0:PI;
    if(key==="garage"){
      box(q,0xd8b449,-2.19,.198,0,.064,.018,4.2);
      box(q,0xd8b449,2.19,.198,0,.064,.018,4.2);
      const car=group(q,0,.172,0);
      car.rotation.y=PI/2;
      const paint=a===t?0x803b2d:a<0?0xc18b35:0x45657a;
      machined(car,paint,0,.69,0,1.84,.646,4.19);
      machined(car,0x17242c,0,1.19,-.15,1.705,.66,2.34);
      box(car,paint,0,1.528,-.15,1.72,.084,2.32);
      for(const v of bays){
        box(car,0x1e2325,0,.463,v*2.111,1.88,.161,.089);
        box(car,0x28262b,v*.861,1.22,-.113,.056,.576,.12);
        for(const z of bays){
          box(car,paint,v*.84,1.188,z*1.14-.14,.081,.683,.13);
          cyl(car,0x141517,v*.895,.358,z*1.31,.736,.214,.736).rotation.z=PI/2;
          cyl(car,0x8c897e,v*1.009,.358,z*1.31,.45,.042,.45).rotation.z=PI/2;
          box(car,z>0?"!#ba9d67":"!#ae351d",v*.62,.803,z*2.115,.476,.147,.054);
        }
      }
      box(q,iron,1.75,2.37,-1.36,.64,4.38,.58);
      for(let i=0;i<5;i++)box(q,i%2?iron:0xdaa541,1.75,.62+i*.27,-1.36,.67,.275,.606);
      for(let j=0;j<2;j++)cyl(q,wine,j-.6,4.13,0,.122,12.6,.122).rotation.x=PI/2;
    }else if(key==="hotel"){
      box(q,0x553021,0,1.79,-1.4,4.29,3.31,.16);
      if(t!==a){
        box(q,iron,0,1.87,-1.24,2.57,3.52,.19);
        for(const h of bays){
          if(t>0)box(q,0x7d7760,h*.572,1.78,-1.115,1.109,3.184,.093);
          box(q,0xb09657,h*1.264,1.84,-1.07,.048,3.32,.08);
        }
        box(q,iron,1.623,1.55,-1.27,.179,.463,.091);
        box(q,"!#eb6642",1.623,1.6,-1.214,.096,.05,.029);
        box(q,0x422521,0,.606,.243,3.85,.881,1.924);
        box(q,cream,0,1.043,.243,3.91,.119,2.014);
        for(let i=0;i<3;i++)box(q,0x384133,i*.118-.99,1.43,.537,.093,.752,.91).rotation.z=.06*i;
      }else{
        box(q,0x462718,0,.726,.1,4.22,1.095,2.91);
        box(q,cream,0,1.323,.1,4.29,.117,3.024);
        for(let i=-6;i<=6;i++)for(let j=0;j<3;j++){
          box(q,iron,i*.287,1.87+j*.417,-1.307,.239,.358,.1);
          if((i+2*j)%3)cyl(q,0xc89c4a,i*.287,1.87+j*.417,-1.236,.049,.213,.056);
        }
        ball(q,0xd39f4f,.39,1.401,1.223,.27,.202,.27);
        cyl(q,iron,.39,1.507,1.223,.053,.082,.053);
        box(q,0xe9ddbf,-.61,1.397,.95,.656,.054,.422).rotation.y=.17;
      }
      if(a<0&&t<0)flat(p,0x5c2422,0,.198,0,3.3,23.5);
    }else if(key==="market"){
      box(q,0x866040,0,.722,0,4.17,1.08,3.13);
      for(const h of bays)cyl(q,iron,h*1.958,1.889,0,.071,3.42,.071);
      for(let i=0;i<14;i++)box(q,i%2?0x938055:t<0?0x8d3b1f:0x255954,(i-6.5)*.321,3.34,0,.323,.116,4.23).rotation.x=.104;
      for(let i=-1;i<=1;i++){
        const basket=group(q,i*1.34,1.24,.14);
        box(basket,0x432f21,0,.09,0,1.27,.198,2.45);
        for(const h of bays)box(basket,0xbd9153,0,.157,h*1.19,1.29,.224,.052);
        for(let n=0;n<16;n++){
          const veg=mesh(basket,coneG,[0x8a2718,0x659242,0xbd7927][i+1],(n%4-1.5)*.263,.258+.074*Math.sin(n*7),Math.floor(n/4)*.49-.73,.281,.37,.38);
          veg.rotation.x=1.571+.42*Math.sin(17*n);veg.rotation.z=3*n;
        }
      }
      box(q,0xd2dbd0,.92,1.59,.733,1.18,.617,1.11);
      box(q,0x7ca996,.92,1.905,.733,1.22,.094,1.14);
    }else{
      const hue=t===a?0x803c2a:0x244756;
      box(q,hue,0,1.64,0,4.21,2.85,3.176);
      for(let k=-9;k<=9;k++)box(q,hue,k*.216,1.634,1.6,.122,2.76,.086);
      for(const h of bays){
        for(const z of bays)box(q,0x465053,h*2.091,1.64,z*1.58,.11,2.94,.11);
        box(q,iron,0,1.64+h*1.39,1.634,4.23,.126,.13);
        cyl(q,stone,h*1.85,1.64,1.68,.05,2.788,.051);
      }
      box(q,0xd2c398,.996,1.53,1.652,.744,.365,.037);
      for(let j=0;j<12;j++)box(q,iron,.717+j*.05,1.53,1.682,.016+.013*(j%2),.266,.026);
      for(let i=0;i<3;i++)cyl(q,0x30312d,-1.425,.39,.83,.53,.402,.53);
      box(q,iron,0,3.818,0,.209,.333,13.07);
    }
 }
 for(const a of bays){
   const id=key+(a<0?"A":"B"),x=a*6.72,z=-a*4.04;
   mark(id,x,z);
   const spot=s.actions.at(-1);
   spot.target={x:spot.x,z:spot.z,room:s.name,bay:s};
   const label={garage:["ALARM 04","SECURITY"],hotel:["RECEPTION","LIFT 02"],market:["DELIVERIES","COLD STORE"],harbor:["BOARDING","DISPATCH"]};
   signAt(label[key][a<0?0:1],a<0?"01   /   CHECK IN":"02   /   EXIT",x,3.33,z+a*.22,3.94,a<0?PI:0,s.color);
   if(key==="harbor"||key==="garage"){
      const stand=group(p,x,.18,z-a*.68);
      box(stand,iron,0,.63,0,.55,1.26,.341);
      box(stand,"!#75c3b7",0,1.077,a*.18,.416,.227,.037);
      for(let i=-1;i<2;i++)box(stand,0x898980,i*.1,.851,a*.18,.048,.052,.018);
   }
 }
 dressPier(s,p);
}
function livedIn(site,p){
 const k=site.key;
 if(k==="mal"){
   for(let s of [-1,1]){
     const m=group(p,6.61+s*.79,1.06,-5.41);
     ball(m,0xcdbba5,0,1.71,0,.283,.359,.29);
     mesh(m,new T.CylinderGeometry(.254,.149,.629,7),0xbab1a1,0,1.146,0);
     for(const h of [-1,1]){
       cyl(m,0x898b88,h*.108,.521,0,.161,.855,.151).rotation.z=h*.062;
       cyl(m,0xc3b5a1,h*.28,1.137,0,.106,.635,.104).rotation.z=h*.151;
     }
   }
   mesh(p,planeG,districtLabel("CINEMA 4","LAST SCREENING   02.10","#793322"),6.76,3.47,-11.71,6.5,1.62);
 }else if(k==="rs"){
   for(let s of [-1,1]){
     const rig=group(p,6.16+s,3.98,-6.34);
     cyl(rig,0xb9bbb2,0,.3,0,.075,.67,.077);
     cyl(rig,0x656b68,0,-.17,0,1.21,.21,1.21);
     for(let j=0;j<7;j++)cyl(rig,"!#eafad9",.398*Math.cos(.897*j),-.287,.398*Math.sin(.897*j),.211,.034,.211);
   }
 }else if(k==="apartemen"||k==="gang"||k==="sekolah"){
   const h=group(p,-4.28,.193,-10.88);
   cyl(h,0x709caa,0,.64,0,.381,.61,.381);cyl(h,0xcecec1,0,.189,0,.469,.359,.47);
   for(let i=0;i<4;i++){
     const shoe=group(h,.62+i*.178,0,.369*Math.sin(i));
     shoe.rotation.y=.47*Math.sin(i);
     ball(shoe,i%2?0x795345:0x30352a,0,.02,0,.141,.056,.297);
     box(shoe,0xc39659,0,.071,-.032,.132,.038,.049);
   }
   box(h,0xc6b795,.61,1.725,-.741,.551,.814,.024);
   for(let j=0;j<5;j++)for(let i=0;i<7;i++)box(h,i===0?0x942218:0x4c473b,.407+i*.067,1.83-j*.089,-.726,.029,.036,.006);
   box(h,0x9c2718,.61,2.065,-.722,.546,.143,.017);
 }
 // Repeated seams, damp kickboards and old tide marks just above the floor.
 for(let a of [-1,1])for(let b of [-1,1]){
   const wall=group(p,0,0,a*11.72);
   box(wall,0x302d29,b*7.37,.298,0,8.69,.197,.061);
   for(let j=0;j<12;j++)box(wall,j%2?0x655747:0x675d4f,b*(3.52+j*.699),.578+.014*Math.sin(2*j),0,.706,.025+.034*Math.abs(Math.sin(j)),.041);
 }
}

const lastFerry={
 garage:["The engine is cold. The dash camera is still recording. There’s a paper wristband in the passenger door. DIMAS. CIKINI ER. I saw Sari fasten it myself.","02.09. A courier walks backwards out of the headlights. He keeps his eyes on the passenger seat. A brass key swings from the mirror. Hotel Seruni, room 217."],
 hotel:["Room 217. The night clerk wrote ‘one adult, one child’ and crossed out the child. The lift log shows no second passenger.","The clerk left a note behind the service panel. ‘The boy was talking inside the ice box. I opened it. Just a radio and a school uniform.’ The cooler came from Pasar Subuh."],
 market:["The ice truck driver kept a delivery log. Four people stranded on the quay. A boy on the radio promised them a boat if they gave him their names.","A boarding stub in the ice. Kali Baru, 02.22. Dimas signed it with his right hand. Sari wrapped that hand before the phones went down."],
 harbor:["Four names. Four people still waiting on the pier. In the margin, someone added a fifth name in block capitals. DIMAS. The handwriting is mine.","The ferry can take four. The private code gets the crew out quietly. Reading the list aloud will bring the families out of hiding. It will also let every open radio hear my voice."]
};
function ferryLog(){
 const c=g.field.night;
 return ferryStops.filter(s=>c.clues[s.key]).map(s=>'<section><small>LAST FERRY　/　'+s.name+'</small><p>'+lastFerry[s.key][1]+'</p></section>').join("");
}
function ferryAction(site,id){
 const f=g.field.district,c=g.field.night,key=site.key;
 if(f[id])return;
 const first=id.endsWith("A");
 if(!first&&!f[key+"A"])return note(site.start+" first · southwest bay",2);
 if(!first&&key==="harbor"&&!c.clues.market){
   note("Find the ticket at Pasar Subuh first",2.5);
   if(!escort&&!g.hunt){g.field.track="b"+ferryStops[2].b.id;plotRoute()}
   return;
 }
 state="paused";suspend();
 const resolve=(trust=0)=>{
   f[id]=1;
   if(!first){
     c.clues[key]=true;g.field.parts++;addSupply(2);
     if(key==="harbor"){c.trust=trust;if(trust>0)c.locker.serum=(c.locker.serum||0)+2;else {c.events.passengers=4;c.locker.cell=(c.locker.cell||0)+2}}
     if(key==="hotel")c.archive=true;
     if(g.field.track==="b"+site.b.id)g.field.track=null;
   }
   saveProgress(site.b);plotRoute();
 };
 const choices=[];
 if(!first&&key==="harbor"){
    for(const [label,trust] of [["Send 02.22 on the private line",1],["Read the names over 93 FM",-1]]){
      choices.push([label,()=>{
        resolve(trust);
        if(trust<0){
          resumeGame();g.noise=48;districtRush(2);note("Four aboard · 2 batteries at camp · incoming",3.5)
        }
        else {resumeGame();note("Crew clear · 2 antivirals at camp",3)}
      }]);
    }
    choices.push(["Leave the radio",resumeGame]);
 }else{
   resolve();
   if(!first&&key==="garage")choices.push(["Replay dash camera",()=>archiveRoom(key)]);
   if(!first&&key==="hotel")choices.push(["Remember the flood",()=>archiveRoom("flood")]);
   if(!first&&!escort&&!g.hunt&&!arcadeMode()&&!c.clues.harbor)choices.push(["Track "+nextSite().name,()=>selectRoute("b"+nextSite().b.id)]);
   choices.push(["Continue",resumeGame]);
 }
 dialog("cache",first?site.start:site.end,"The last ferry　/　"+site.name,'<section class="campNote"><p>'+lastFerry[key][first?0:1]+'</p></section><p>'+(first?"Check the northeast bay.":key==="harbor"?"Private line · medicine for camp. Open channel · four passengers and two batteries. Expect company.":"Evidence filed in Radio Log · +1 part")+'</p>',choices);
}
// In-engine miniature. Only runs while this particular tape is on the table.
let memoryStages={};
function memorySet(water){
 const stage=new T.Scene(), shot=new T.PerspectiveCamera(51,2,.04,36);
 const groupA=group(stage),metal=0x374041;
 stage.background=new T.Color(water?0x596766:0x162329);
 stage.fog=new T.FogExp2(water?0x5e7474:0x2f3e42,.06);
 box(groupA,0x484034,0,-.17,0,40,.2,40);
 for(let i=-6;i<=6;i++){
   const side=i%2?1:-1,x=side*(2.93+.14*Math.sin(i)),z=-i*1.26;
   box(groupA,water?0x736658:0x373737,x,1.81,z,1.68,3.89,2.64);
   box(groupA,water?0x6e3628:0x30322d,x-side*.8,3,z,.65,.14,2.74).rotation.z=side*.22;
   for(const h of [-1,1])box(groupA,metal,x-side*.89,1.4,z+h*.686,.07,2.91,.095);
   box(groupA,i%3?"!#fcbc6a":0x364149,x-side*.85,1.71,z,.053,.68,1.2);
   box(groupA,metal,x-side*.9,1.71,z,.056,.789,.06);
   if(!water)box(groupA,0xaca99d,side*.81,.01,z,.081,.03,1.12);
 }
 if(water){
   box(groupA,0x594133,-.75,.49,-1.1,1.6,.11,.8);
   for(let i=0;i<5;i++)cyl(groupA,0x7f8986,-1.67+i*.044,.58,.041*i,.074,3.9,.076);
   box(groupA,0x476366,0,.22,0,14,.1,18);
 }else{
   box(groupA,0x161e1f,0,.42,2.38,4,.21,1.2);
   for(const s of [-1,1])box(groupA,0x171a1e,s*1.34,1.41,2.12,.12,2.83,.17).rotation.z=s*.3;
   box(groupA,0x181d1b,0,1.89,2.32,.69,.166,.104);
   const tag=group(groupA,.245,1.612,2.34);
   tag.rotation.z=.18;
   cyl(tag,0x9a7a49,0,.153,0,.009,.306,.008);
   box(tag,0xab7946,0,0,0,.182,.116,.018);
   box(tag,0x976947,-.049,-.146,0,.026,.202,.022);
   box(tag,0xab7946,-.023,-.219,0,.052,.044,.023);
   const number=texture(128,72,(ctx,w,h)=>{
     ctx.fillStyle="#c3a059";ctx.fillRect(0,0,w,h);
     ctx.fillStyle="#1d1814";ctx.font="bold 55px monospace";ctx.fillText("217",13,53);
   });
   mesh(tag,planeG,new T.MeshBasicMaterial({map:number}),0,0,.011,.171,.096);
 }
 batch(groupA);
 const actor=survivor(water?2:0,true);stage.add(actor.root);
 actor.model.geometry=castShape(actor.id,false).geo;
 const torch=new T.PointLight(water?0xffbd71:0xfb5532,9,8);torch.position.set(1,2,1.45);
 stage.add(torch,new T.HemisphereLight(0xffead9,0x748681,1.68));
 const spray=group(stage);
 for(let j=0;j<45;j++)box(spray,water?0x9ba99f:0x465358,1.96*Math.sin(j*6.78),water?.273:.023,3.2*Math.cos(j*5.5),.07+.14*Math.sin(j)**2,.002,.011);
 batch(spray);
 return {stage,shot,actor,spray,torch};
}
function archiveRoom(key){
 const water=key==="flood";
 dialog("cache",water?"Waterline":"Bay B2",water?"Kampung Melayu　/　2013":"Dash camera　/　02.09",'<canvas id="memoryScreen"></canvas><p>'+(water?"We lived upstairs for eleven days. My sister tapped the pipe twice whenever the water rose another step.":"The courier is backing away from the car. He never looks at the road. I rewind until I can read the number on the key.")+'</p>',[["Return",resumeGame]]);
 const cv=$("memoryScreen"),ctx=cv.getContext("2d"),now=performance.now();
 const {stage,shot,actor,spray,torch}=memoryStages[key]??=memorySet(water);
 const frame=renderer.domElement;cv.width=640;cv.height=320;
 let last=-1;
 function paint(t){
    if(!cv.isConnected||modal!=="cache"||state!=="paused")return;
    const s=clamp((t-now)/1000,0,6);
    if(s<6&&!opt.calm)requestAnimationFrame(paint);
    if(s<6 && last>=0 && s-last<1/20)return;
    last=s;
    const phase=opt.calm?2.7:s;
    const r=actor;
    r.root.position.set(water?-.97:.12,water?-.082:0,water?.07:.34-phase*.55);
    r.root.rotation.y=water?-.61:.05;
    r.head.rotation.y=water?.39*Math.sin(phase):-.36*smooth01((phase-3)/2);
    for(let n=0;n<2;n++){
      const v=(n?1:-1)*Math.sin(phase*3.9);
      r.legs[n].rotation.x=water?0:.253*v;r.legs[n].knee.rotation.x=water?0:.42*Math.max(v,0);
      r.arms[n].rotation.x=water&&n===0?-.89-.37*Math.max(0,Math.sin(phase*5)):-.19*v;
    }
    spray.position.z=.12*Math.sin(phase*2.31);
    torch.intensity=water?7:6+3*Math.sin(phase*3.5);
    shot.position.set(water?1.4-.196*phase:0,water?1.16:1.32,water?3.67-phase*.2:4);
    shot.lookAt(water?-.91:0,1.17,0);
    const vw=renderer.getViewport(new T.Vector4()),w=Math.min(frame.width,frame.height*2),h=Math.floor(w/2),d=renderer.getPixelRatio();
    try{
      renderer.setViewport(0,0,w/d,h/d);renderer.clear();renderer.render(stage,shot);
      ctx.drawImage(frame,0,frame.height-h,w,h,0,0,640,320);
    }finally{renderer.setViewport(vw)}
    ctx.fillStyle="#10171636";for(let y=0;y<320;y+=3)ctx.fillRect(0,y,640,1);
    ctx.fillStyle="#ffe4ad";ctx.font="bold 16px monospace";ctx.fillText(water?"JKT   /   FAMILY ARCHIVE":"●  CAM 04    02.09.0"+Math.floor(s),18,29);
 }
 paint(now);
 if(water){play("knock",.56,.81);setTimeout(()=>{if(cv.isConnected&&modal==="cache")play("knock",.49,.83)},430)}
}

// The lamp haze, its pool of light and the soft occlusion under each bay are
// baked in world space. No screen-space passes or extra dynamic lights.
let coneLight, aisleLight;
const blockColors={
 garage:0x89c4d7,hotel:0xffbb6a,market:0xa5ffcc,harbor:0x91b4ff,rs:0xaffff2,
 apartemen:0xffb37a,mal:0xe69cb7,gang:0xffbd7e,masjid:0xffdb89,sekolah:0xf5dd9e
};
function blockTrim(site,p){
  if(!coneLight){
    const haze=texture(64,128,(c,w,h)=>{
      const ramp=c.createLinearGradient(0,0,0,h);
      for(const [s,v] of [[0,0],[.032,.82],[.28,.34],[.74,.13],[1,0]])ramp.addColorStop(s,"rgba(255,255,255,"+v+")");
      c.fillStyle=ramp;c.fillRect(0,0,w,h);
      c.globalCompositeOperation="destination-out";
      for(let i=0;i<54;i++){
        c.fillStyle="rgba(0,0,0,"+(.012+.031*Math.cos(14*i)**2)+")";
        c.fillRect(32*(1+Math.sin(i*2)),0,1,h);
      }
    });
    coneLight=new T.MeshBasicMaterial({map:haze,color:0xcdffff,transparent:true,depthWrite:false,opacity:.098,blending:T.AdditiveBlending});
    aisleLight=radial(0xc6ffff,.24,true);
  }
  const warm=site.key==="hotel"||site.key==="apartemen";
  const hull=new T.CylinderGeometry(.288,1.27,4.12,mobile?8:14,1,true);
  for(const s of [-1,1]){
    for(const a of [-1,1]){
      const x=a*6.72,z=s*6.4;
      const light=mesh(p,hull,coneLight,x,2.382,z,2.93,1,1.82);
      light.rotation.z=s*.04;
      flat(p,aisleLight,x,.222,z,10,7.67);
      const side=group(p,x,0,s*11.65);
      side.rotation.y=s>0?PI:0;
      for(let i=0;i<3;i++){
        box(side,warm?0x523327:0x273538,-3.03+i*3.032,2.44,0,.12,4.46,.149);
        box(side,warm?0xa88049:0x59605f,-3.03+i*3.032,2.44,.079,.019,4.458,.027);
      }
      box(side,warm?0x846744:0x475251,0,3.743,.015,8.91,.081,.087);
      box(side,site.color,0,1.541,.02,8.92,.21,.09);
      box(side,0xa7a193,0,1.396,.021,8.92,.033,.09);
      if(!warm){
        for(let j=0;j<3;j++)cyl(side,j===0?0x69342f:0x454b4a,0,4.1+j*.16,.13,.114,9.24,.114).rotation.z=PI/2;
        for(let j=0;j<8;j++)box(side,0x222e31,j*1.21-4.21,4.251,.161,.047,.59,.064);
      }
      const placard=group(side,-1.09,2.363,.105);
      placard.rotation.z=a*s*.086;
      box(placard,0x5e5e52,0,0,0,.798,1.11,.044);
      box(placard,0xbdb69a,0,0,.027,.726,1.04,.022);
      box(placard,site.color,0,.425,.042,.644,.107,.014);
      for(let j=0;j<9;j++)box(placard,0x494341,0,.281-j*.076,.047,.42+.13*Math.sin(j),.017,.012);
      for(let k=0;k<3;k++){
        const paper=group(p,x+a*(2.56+.521*Math.sin(k*3)),.208+k*.003,z-s*(2.4+.72*Math.cos(6*k+a)));
        paper.rotation.y=.768*k+s;
        flat(paper,k===0?0x978e75:0x746e65,0,0,0,.23,.34);
        flat(paper,0x403d34,0,.002,-.086,.181,.026);
      }
    }
    // Long ceiling spine and louvered return vents above each entrance.
    box(p,0x2c3434,s*2.67,4.551,0,.251,.314,23.34);
    box(p,0x555755,s*2.67,4.376,0,.321,.062,23.34);
    const grille=group(p,0,3.91,s*11.56);
    grille.rotation.y=s===1?PI:0;
    box(grille,0x152024,0,0,0,4.021,.58,.127);
    for(let j=0;j<6;j++)box(grille,0x444d4e,0,-.22+j*.086,.064,4.051,.036,.082);
  }
}
function localLight(t){
 const k=g.room?.district;
 if(!coneLight)return;
 const c=blockColors[k]||0xa9dfd7;
 const powered=!(g.blackout||k==="mrt"&&!g.field.district?.daya);
 const low=mobile&&autoResolution<.78;
 coneLight.visible=!!k&&powered&&!low;
 aisleLight.visible=!!k&&powered;
 if(!k||!powered)return;
 const warm=k==="hotel"||k==="masjid";
 const buzz=opt.calm?0:Math.sin(t*7)*.029+Math.sin(t*2.7)*.04;
 indoorLamp.color.setHex(c);
 indoorLamp.position.set(g.room.x+clamp((g.x-g.room.x)*.68,-5.6,5.6),3.65,g.room.z+clamp((g.z-g.room.z)*.68,-5.6,5.6));
 indoorLamp.intensity=(warm?49:43)*(1+buzz);
 coneLight.color.setHex(c);aisleLight.color.setHex(c);
 coneLight.opacity=.114*(1+buzz);aisleLight.opacity=(warm?.31:.22)*(1+buzz);
}

function ferryTarget(site){
 const f=g.field.district||{};
 return f[site.key+"B"]?site.b:site.actions[f[site.key+"A"]?1:0].target;
}
function dressPier(s,p){
 const k=s.key;
 // Moving props stay outside the static batch. World positions match the action markers.
 const rig=s.rig=group(scene,s.x,0,s.z);
 rig.visible=false;
 const iron=0x363839;
 if(k==="garage"){
    const panel=s.switch=group(rig,-6.72,1.258,4.516);
    box(panel,0x7b2514,0,0,0,.542,.498,.13);
    box(panel,"!#ff4631",0,0,-.102,.385,.372,.081);
    for(const v of [-1,1])box(panel,0xc2bc8f,v*.234,0,-.091,.034,.425,.059);
    batch(panel);
    for(const a of [-1,1]){
      for(let i=-4;i<=4;i++)flat(p,i%2?0xbda050:0x403c33,a*3.434,.21,i*2,.124,2.003);
      for(let t=0;t<3;t++){
        const span=group(p,0,4.012,(t-1)*6.72);
        if(a<0)box(span,0x484a48,0,0,0,23.46,.694,.721);
        for(let i=-5;i<=5;i++)box(span,i%2?0xae872f:0x292c2c,a*(2.79+i*.293),-.221,.364,.184,.26,.033).rotation.z=a*.48;
      }
    }
    s.warningGlow=group(rig,-6.72,.225,6.4);
    flat(s.warningGlow,lamps.pool,0,0,0,11,9);
    for(const h of [-1,1])box(s.warningGlow,"!#ffad2e",h*2.112,.785,-.622,.068,.136,.342);
 }else if(k==="hotel"){
    s.doors=[];
    for(const v of [-1,1]){
      // Recess behind reception. A photograph remains after the doors slide apart.
      const slab=group(rig,6.72+v*.572,1.78,-7.515);
      box(slab,0x887556,0,0,0,1.11,3.184,.093);
      for(const t of [-1,1])box(slab,0xc9ab75,t*.49,0,.054,.021,3.116,.024);
      batch(slab);s.doors.push(slab);
      box(p,0x9e8249,v*1.553,.205,0,.046,.008,23.388);
      box(p,0x8b7042,0,.202,v*1.33,23.32,.009,.041);
      for(let j=-7;j<=7;j++){
        flat(p,0xa57843,v*1.44,.211,j*1.45,.109,.109).rotation.z=PI/4;
      }
    }
    const film=group(p,6.72,2,-7.589);
    film.rotation.z=-.17;
    box(film,0xbca077,0,0,0,.335,.47,.025);
    box(film,0x32251e,0,.026,.016,.287,.324,.011);
    for(let n=-1;n<=1;n++)ball(film,n?0x977559:0x614835,n*.077,.051,.026,.064,.094,.014);
    for(const x of [-6,0,6]){
      const lamp=group(p,x,3.73,0);
      cyl(lamp,0xa78c52,0,.448,0,.074,.963,.074);
      for(let j=0;j<12;j++){
        const a=2*PI*j/12;
        const tip=group(lamp,Math.sin(a)*.89,0,Math.cos(a)*.89);
        tip.rotation.y=a;
        box(tip,0xb2985c,0,0,-.42,.034,.033,.894);
        cyl(tip,0x927950,0,.02,0,.18,.087,.18);
        ball(tip,"!#ffdda3",0,.153,0,.158,.26,.158);
        ball(tip,0xc0a573,0,-.19,0,.055,.307,.055);
      }
    }
 }else if(k==="market"){
    for(let a=-1;a<=1;a++){
      const wire=group(p,a*6,3.77,0);
      wire.rotation.z=.067*a;
      for(let j=-12;j<=12;j++){
        const v=j/12,y=.37*v*v;
        box(wire,iron,j*.85,y,0,.86,.024,.022).rotation.z=v*.074;
        if(j%2===0)continue;
        const flag=group(wire,j*.85,y-.22,0);
        flag.rotation.x=.16*Math.cos(j);flag.rotation.z=.061*j;
        mesh(flag,coneG,[0xda842e,0x337b6b,0xac3937][Math.abs(j)%3],0,0,0,.65,.445,.021).rotation.z=PI;
      }
    }
    for(const t of [-1,1])for(let i=0;i<9;i++){
       const bag=group(p,6.72+t*1.37-.462+i*.121,2.86,-5.09);
       cyl(bag,0x9c9787,0,.244,0,.013,.59,.014);
       ball(bag,i%2?0x996f45:0x785133,0,-.118,0,.154,.31,.165);
       ball(bag,0x829144,.006,.021,.003,.053,.133,.055);
    }
 }else if(k==="harbor"){
    for(const a of [-1,1]){
       const frame=group(p,0,3.79,5.82*a);
       box(frame,0x583424,0,.284,0,23.418,.411,.338);
       for(let j=-8;j<=8;j++)box(frame,0x866846,1.32*j,0,0,.096,.665,.391).rotation.z=j%2?-.6:.6;
       box(frame,iron,0,-.31,0,23.381,.111,.429);
       const ring=group(p,6.01*a,1.79,-4.654*a);
       mesh(ring,new T.TorusGeometry(.42,.103,6,20),0xc55a27,0,0,0);
       for(let j=0;j<4;j++)box(ring,0xeae2ca,.42*Math.cos(j*PI/2),.42*Math.sin(j*PI/2),0,.215,.145,.202).rotation.z=j*PI/2;
       for(let j=0;j<6;j++)cyl(p,0x614d3c,7.86*a,.241+j*.087,-4.47*a,.722,.093,.722);
    }
 }
}
function dockProps(t){
 for(const s of ferryStops){
   s.rig.visible=s.inner.visible;
   if(!s.rig.visible)continue;
   if(s.switch){
      s.switch.visible=!g.field.district.garageA;
      s.warningGlow.visible=s.switch.visible&&(opt.calm||Math.sin(t*4.6)>.19);
   }
   if(s.doors){
     const amount=smooth01(s.slide);
     for(let i=0;i<2;i++)s.doors[i].position.x=6.72+(i?1:-1)*(.572+.806*amount);
   }
 }
}
function cutAlarm(dx,dz,slope,limit){
 const s=ferryStops[0];
 if(g.field.district.garageA||Math.abs(dz)<.001)return false;
 const q=s.switch.position;
 const d=(s.z+q.z-g.z)/dz;
 if(d<=0||d>limit||Math.abs(g.x+d*dx-s.x-q.x)>.317||Math.abs(eyeLevel()+d*slope-q.y)>.288)return false;
 g.field.district.garageA=1;
 g.hit=.14;
 foley("chip",.57,0,.96);
 note("Alarm disabled · check the dash camera",2.7);
 saveProgress(s.b);plotRoute();
 return true;
}
