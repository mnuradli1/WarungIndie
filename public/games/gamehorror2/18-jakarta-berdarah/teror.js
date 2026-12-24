"use strict";
// One director per run. The save contains only compact world state, never actors or geometry.
const terrorTypes = {
  pengintai: [1, 99, 4.1],
  peniru: [0, 131, 2.4],
  pemanjat: [1, 84, 4.7],
  buta: [0, 169, 3.5],
  sarang: [2, 355, 0],
  pemburu: [2, 530, 3.1],
};
const director = { sites: [], trace: {} };
function setupTerror(){
  // Set nests on the pavement, off the campaign's interaction circles.
  for(const [x,z] of [[-4,102],[92,43],[134,-4],[164,-99],[208,-154],[4,-199],[-151,-164],[-83,-54],[-40,-15],[35,4],[4,-110],[-37,80],[76,164],[122,203],[-183,5]]){
    for(const [u,v] of [[0,0],[0,3],[3,0],[0,-3],[-3,0]]){
      if(collides(x+u,z+v,.86)||blocked[cell(x+u,z+v)]||roomAt(x+u,z+v))continue;
      director.sites.push({x:x+u,z:z+v,key:x+","+z});break;
    }
  }
}
function resetTerror(cp){
  const old=cp?.field?.terror;
  g.field.terror={
    nests:{...old?.nests},risen:old?.risen||0, windows:{...old?.windows},
    hunter:old?.hunter??null, hunterDown:!!old?.hunterDown,
    beat:old?.beat||0
  };
  Object.assign(director,{x:g.x,z:g.z,noise:g.noise,heard:0,room:null,step:0,quiet:0,
    beat:7,climb:0,shock:4,peek:4,hunterIn:old?.hunter?18:0,gateHits:new Map(),dark:0,exposed:false});
  for(let i=0;i<remains.length;i++){
    for(const m of remains[i].children)m.visible=!(g.field.terror.risen&(1<<i));
  }
}
function terrorAlter(e,kind){
  const [,hp,speed]=terrorTypes[kind];
  e.terror=kind;e.hp=e.max=hp*(.65+.35*level());
  e.speed=e.basePace=speed*(.71+.29*level());e.pursuit=999;
  e.sense=0;e.trick=kind==="sarang"?3.1:kind==="pemburu"?2.9:.6;
  return e;
}
function terrorSpawn(kind,x,z){
  const type=terrorTypes[kind][0];
  return terrorAlter(enemy(x,z,type),kind);
}
function terrorRetire(e){
  const f=g.field?.terror;
  if(!f||!e.terror)return;
  if(e.nestKey){f.nests[e.nestKey]=0;director.quiet=4.5;}
  if(e.persistentHunter){f.hunter=0;f.hunterDown=true;director.quiet=6;}
  if(e.nestKey||e.persistentHunter){
    drop(e.x,e.z,e.floor>=deckHeight?deckHeight:0);
    if(!g.message)note(e.nestKey?"Sarang hancur · ambil suplai":"Pemburu tumbang · ambil suplai",1.75);
  }
}
function terrorPan(e){
  return Math.sin(g.yaw-Math.atan2(g.x-e.x,g.z-e.z));
}
function stalkerSound(e,name,volume,pitch,length=0){
  const d=delta(e.x,e.z);
  if(d<29)play(name,volume*(1-d/34),pitch,false,0,terrorPan(e),length);
}
function terrorHint(text){
  if(!g.message && !g.shock && !g.relay && !g.boss && !g.hunt)note(text,1.7);
}
function terrorCapacity(){
  return enemies.length<(mobile?22:30);
}
function terrorClear(e,d){
  return Math.abs(g.y-e.floor)<1.5&&wallDist(e.x,e.z,(g.x-e.x)/d,(g.z-e.z)/d,d,0,e.floor+1.17)>d-.15;
}
function terrorWait(e,dt,dir){
  if(dir!=null)e.yaw+=angleDiff(dir,e.yaw)*Math.min(1,dt*6);
  e.swing=Math.max(0,e.swing-dt);e.windup=0;e.atk=Math.max(.1,e.atk-dt);
  gait(e,dt,0);return true;
}
function terrorStride(e,dt,dir,speed){
  const x=e.x,z=e.z;
  e.yaw+=angleDiff(dir,e.yaw)*Math.min(1,dt*13);
  move(e,Math.sin(dir)*speed*dt,Math.cos(dir)*speed*dt,.35);
  e.swing=Math.max(0,e.swing-dt);e.atk=Math.max(0,e.atk-dt);
  gait(e,dt,Math.hypot(e.x-x,e.z-z));return true;
}
// Use the same first solid hit as a bullet. A wall or parked car prevents remote door damage.
function batterGate(e,d,dt,dir){
  let a=e.battering;
  e.checkDoor=(e.checkDoor||0)-dt;
  if(e.checkDoor<=0){
    e.checkDoor=.16;
    const trace=director.trace;
    const dist=wallDist(e.x,e.z,(g.x-e.x)/d,(g.z-e.z)/d,Math.min(4.8,d),0,1.12,trace);
    a=e.battering=trace.wall?.gate||null;
    e.threshold=dist;
  }
  if(!a||a.open||movingGates.has(a))return false;
  const lateral=a.glass?Math.abs(e.x-a.x):Math.abs(e.z-a.z);
  if(lateral>2.32)return false;
  if(e.threshold>1.13)return terrorStride(e,dt,dir,e.basePace||e.speed);
  e.bang=(e.bang??.52)-dt;
  e.pound=clamp(1-e.bang/.49,0,1);
  if(e.bang<=0){
    e.bang=e.terror==="pemburu"?.64:1.04;
    e.hand*=-1;e.swing=.39;
    const hits=director.gateHits;
    const n=(hits.get(a)||0)+(e.type===2?2:1);
    if(a.glass){
      breakPane(a);e.stagger=.26;
    }else{
      stalkerSound(e,"clang",.67,.61);
      if(!damageBarricade(a,e.type===2?2:1)){
        hits.set(a,n);
        if(n>=3){
          hits.delete(a);toggleGate(a);
          terrorHint("Pintu jebol!");e.stagger=.55;
        }else if(n===1)terrorHint("Mereka mendobrak pintu");
      }
    }
  }
  return terrorWait(e,dt,dir);
}
// Roles keep the normal actor's rig, wounds, parry, melee and path following.
function terrorAI(e,d,dt){
  if(e.type>=3 || !g.field.terror)return false;
  const kind=e.terror;
  e.pound=0;
  if(e.nestKey)g.field.terror.nests[e.nestKey]=e.hp;
  if(e.persistentHunter)g.field.terror.hunter=e.hp;
  const dir=Math.atan2(g.x-e.x,g.z-e.z);
  if(kind==="sarang"){
    // The growth is rooted even when the rest of the crowd is distracted.
    e.pushX=e.pushZ=0;
    if(!e.stagger&&!g.sheltered&&!g.hiding&&g.y<1.5&&d<18&&(e.trick-=dt)<=0){
      e.trick=6.9;e.spitting=.48;
      if(g.runMode==="horde"){
        const p=patches.find(q=>!q.life);
        if(p&&terrorClear(e,d))spit(p,e);
      }else if(terrorCapacity()){
        for(let j=0;j<6;j++){
          const a=dir+j*1.047,x=e.x+1.17*Math.sin(a),z=e.z+1.17*Math.cos(a);
          if(collides(x,z,.49)||delta(x,z)<2)continue;
          const child=enemy(x,z,1);child.sleep=.95;child.deathClock=elapsed;
          stalkerSound(e,"acid",.8,.79);terrorHint("Hancurkan Sarang sebelum menetas lagi");break;
        }
      }
    }
    return terrorWait(e,dt,dir);
  }
  if(e.stagger||e.fuse||e.windup||e.charge)return false;
  if(g.hiding||g.sheltered||g.decoy||liveFuel.length){
    if(g.hiding||g.sheltered||(g.decoy&&lure(e,d))||(liveFuel.length&&drawToAlarm(e,d))){
      e.leap=e.tell=0;
      return false;
    }
  }
  const alert=director.heard>0&&d<director.radius;
  if(alert||e.wound>0||d<1.46)e.sense=kind==="buta"?3.7:2.25;
  else e.sense=Math.max(0,(e.sense||0)-dt);
  if(kind==="buta"&&!e.sense){
    if(!e.intro&&d<9){e.intro=true;terrorHint("Si Buta · diam atau merunduk");}
    e.listening=1;
    return terrorWait(e,dt,e.yaw+Math.sin(elapsed*1.8+e.phase)*.11);
  }
  e.listening=0;
  if(!e.sense&&g.runMode!=="horde"&&g.sneak&&d>2.2&&kind!=="pemburu"){
    const light=g.lamp&&Math.abs(angleDiff(g.yaw,dir-PI))<.62;
    if(d>(light?13:4)||!terrorClear(e,d))return terrorWait(e,dt,null);
  }
  if(e.windowTime>0&&!e.wound){
    e.windowTime-=dt;
    e.pound=.47+.18*Math.sin(elapsed*4);
    return terrorWait(e,dt,dir);
  }
  if(!e.lost&&e.floor<.4&&g.y<1.5&&d<14&&batterGate(e,d,dt,dir))return true;
  if(!kind)return false;
  e.trick=Math.max(0,e.trick-dt);
  if(kind==="pengintai"){
    const seen=Math.abs(angleDiff(g.yaw,dir-PI))<.64&&d<20&&terrorClear(e,d);
    if(seen&&d>2.17&&!e.wound){
      if(!e.frozen){e.frozen=true;stalkerSound(e,"stalker",.49,.73,.55);terrorHint("Pengintai · jangan berpaling");}
      return terrorWait(e,dt,dir);
    }
    e.frozen=false;
    e.speed=e.basePace*(seen?.87:1.49);
  }
  if(kind==="peniru"&&!e.trick&&d<15&&!g.radio&&!g.relay){
    e.trick=15;e.spitting=.48;
    stalkerSound(e,"radiofx",.81,.69,.66);
    if(!g.knocks)signal(2);
    radio("93 FM · “Mas, tunggu di sini…” [suara berulang]",2.8);
    e.call=1.55;
  }
  if(e.call){
    e.call=Math.max(0,e.call-dt);
    if(!e.call){
      if(!g.quiet)g.noise=Math.min(100,g.noise+24);
      stalkerSound(e,"scream",.62,.85,.78);
      terrorHint("Peniru memanggil kawanan!");
    }else if(d>2)return terrorWait(e,dt,dir);
  }
  if(kind==="pemanjat"&&g.y>=deckHeight-.15&&e.floor<.3){
    const lot=roofLots.find(b=>Math.abs(b.x-g.x)<12&&Math.abs(b.z-g.z)<12);
    if(lot&&delta(lot.ladder.x,lot.ladder.z,e)<1.28){
      e.ascent={l:lot.ladder,t:0};e.yaw=PI/2;
      stalkerSound(e,"clang",.6,.93);return true;
    }
    if(lot&&delta(lot.ladder.x,lot.ladder.z,e)<8){
      const l=lot.ladder,dist=Math.max(.1,delta(l.x,l.z,e));
      if(wallDist(e.x,e.z,(l.x-e.x)/dist,(l.z-e.z)/dist,dist,0,.85)>=dist-.06)
        return terrorStride(e,dt,Math.atan2(l.x-e.x,l.z-e.z),e.speed);
    }
  }
  if(kind==="pemburu"||kind==="pemanjat"){
    if(e.wound&&e.limp){e.tell=e.leap=0;}
    if(e.leap>0){
      e.leap=Math.max(0,e.leap-dt);
      if(d>1.27)return terrorStride(e,dt,e.locked,kind==="pemburu"?10.3:8.7);
      e.leap=0;
    }
    if(e.tell>0){
      e.tell=Math.max(0,e.tell-dt);
      if(!e.tell){e.leap=.55;e.atk=0;}
      return terrorWait(e,dt,e.locked);
    }
    if(!e.trick&&d>3.3&&d<8.4&&!e.limp&&terrorClear(e,d)){
      e.tell=.62;e.trick=5.6;e.locked=dir;
      stalkerSound(e,"roar",.69,kind==="pemburu"?.64:1.32,.64);
      terrorHint(kind==="pemburu"?"Pemburu · hindari terjangan":"Pemanjat · geser ke samping");
    }
  }
  return false;
}
