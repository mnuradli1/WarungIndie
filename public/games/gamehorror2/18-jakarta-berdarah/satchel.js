"use strict";
// Radius actions work with the camera looking straight ahead or directly down.
function caseWithin(range) {
  if(g.air || g.hiding || g.climbing || g.shock)return;
  let best;
  for(const a of loot){
    const dx=a.x-g.x, dz=a.z-g.z;
    if(Math.abs(dx)>range || Math.abs(dz)>range)continue;
    const d=Math.hypot(dx,dz);
    if(d>range || Math.abs(a.model.position.y-g.y)>.55)continue;
    if(d>.1 && wallDist(g.x,g.z,dx/d,dz/d,d,0,g.y+1.37)<d-.05)continue;
    range=d;
    best=a;
  }
  return best;
}

function caseAmmo(a,take=false,receipt=null) {
  if(a.spentAmmo)return 0;
  // Each compartment has its own physical stock. Freeze the loadout on first withdrawal.
  const left=a.rounds || supplyRounds.map((n,i)=>available(i)?Math.round(n*(g.mode===2?.63:1)):0);
  let total=0;
  for(let i=0;i<left.length;i++){
    if(!left[i]||!available(i))continue;
    const n=Math.min(left[i],Math.max(0,reserveLimit[i]-g.reserve[i]));
    if(!n)continue;
    total+=n;
    if(receipt)receipt.push([i,n]);
    if(take){g.reserve[i]+=n;left[i]-=n}
  }
  if(take && total){a.rounds=left;a.spentAmmo=!left.some(Boolean)}
  return total;
}
function clearCase(a) {
  if(!a.spentMed || !a.spentAmmo || !a.spentScrap)return;
  const i=loot.indexOf(a);
  if(i<0)return;
  loot.splice(i,1);
  retire(a);
}
function takeCase(a) {
  if(!loot.includes(a))return;
  const med=!a.spentMed && g.med<5;
  if(med){a.spentMed=true;g.med++}
  const rounds=[],ammo=caseAmmo(a,true,rounds);
  const scrap=!a.spentScrap && addSupply();
  if(scrap)a.spentScrap=true;
  clearCase(a);
  caseReceipt(med,ammo,scrap,rounds);
}

function healKey(){
  return controller.used ? "D-pad ↑" : mobile ? "Tap +" : "H";
}
function caseReceipt(med,ammo,scrap,rounds){
  if(!med&&!ammo&&!scrap)return note("Supplies full · use an item first",2);
  const list=[];
  if(med)list.push("+1 medkit");
  if(ammo)list.push(rounds?.length===1?"+"+ammo+" "+ammoKind[rounds[0][0]]:"+"+ammo+" rounds");
  if(scrap)list.push("+1 scrap");
  if(med && g.hp<100)list.push(healKey()+" to heal");
  if(g.pace)reachHand("pickup",.35);
  if(!objectSound("pack",.44))play("reload",.38,1.16);
  pulsePad(.1,.16,65);
  note(list.join(" · "),2.45);
}

function aidGain() {
  if(Math.ceil(g.hp)>=100)return 0;
  return Math.min(Math.max(0,100-g.hp),g.field.quests[1]===2 ? 75 : 52);
}

function nearbyAid(){
  const item=localAction()?.item;
  if(item?.med)return item;
  const a=caseWithin(2.4);
  return a&&!a.spentMed ? a : null;
}

function pickupText(a) {
  if(!a.model)return a.med ? (g.med<5?"Take medkit":"Medkits full") :
    (g.field.meals<2?"Take ration":"Rations full");
  const med=!a.spentMed && g.med<5, n=caseAmmo(a);
  const s=kit().stash;
  const scrap=!a.spentScrap && (s.scrap%3!==0 || packLoad(s)<8);
  if(!med && !n && !scrap)return "Supplies full";
  return "Take "+[med?"medkit":"",n?n+" rounds":"",scrap&&!n?"scrap":""].filter(Boolean).join(" + ");
}

function nearAction() {
  const a=caseWithin(2.4);
  if(a && Math.hypot(a.x-g.x,a.z-g.z)<1.15){
    const label=pickupText(a);
    if(!label.endsWith("full"))return {label,supply:a,run:()=>takeCase(a)};
  }
  if(g.distress&&!g.hiding&&!g.climbing)return {label:"Verify 93 FM",run:checkSignal};
  if(ladderHere())return {label:"Climb to roof",run:()=>jump()};
  const b=wardrobeHere();
  if(b)return {label:"Hide",run:()=>hideInside(b)};
  const local=localAction();
  if(local)return {label:local.item?pickupText(local.item):local.label,supply:local.item,run:()=>interactShop(local)};
  const landmark=districtAction();
  if(landmark)return landmark;
  if(a)return {label:pickupText(a),supply:a,run:()=>takeCase(a)};
  return campAction()||meleePrompt();
}

function treatPrompt(a) {
  if(!a || !(a.med || (a.model && !a.spentMed)) || !aidGain())return "";
  return (mobile&&!controller.used?"":healKey()+" · ")+"Heal now +"+Math.min(100-Math.ceil(g.hp),Math.ceil(aidGain()))+" HP";
}

function pickupPin(){
  let obj=caseWithin(10);
  let d=obj?delta(obj.x,obj.z):10;
  if(g.y<.45)for(const a of stock){
    if(Math.abs(a.x-g.x)>d||Math.abs(a.z-g.z)>d||g.field.taken[a.key])continue;
    const range=delta(a.x,a.z);
    if(range<d&&visibleFromHere(a)){obj=a;d=range}
  }
  if(!obj||d<=2.48)return;
  return {obj,label:obj.model?"Supplies":obj.med?"Medkit":"Ration",d};
}
function supplyMarker(){
  const pin=$("supplyPin");
  if(g.hiding||g.shock||g.climbing||g.air||g.zoom>.28||!$("inspect").hidden){pin.hidden=true;return}
  if(!g.pinAt || g.time>=g.pinAt){
    g.pinAt=g.time+.12;
    g.pickupPin=pickupPin();
  }
  const a=g.pickupPin;
  if(!a){pin.hidden=true;return}
  const o=a.obj, p=g.pinPosition??=new V();
  p.set(o.x,o.model?o.model.position.y+1.12:o.y+.78,o.z).project(camera);
  pin.hidden=p.z>1||p.z<0||Math.abs(p.x)>.66||p.y>.45||p.y<-.58||Math.abs(p.x)<.11&&Math.abs(p.y)<.16;
  if(pin.hidden)return;
  setText("supplyPin",a.label+"  "+Math.ceil(a.d)+" m");
  pin.style.left=(50+50*p.x)+"%";
  pin.style.top=(50-50*p.y)+"%";
}

function healthStatus(hp){
  return hp<=25?"Critical":hp<=60?"Wounded":"Stable";
}
function healthHUD(){
  const hp=Math.ceil(g.hp);
  const aid=$("heal"), ready=hp<100&&(g.med>0||!$("treat").hidden);
  setText("condition",healthStatus(hp));
  setText("healHint",hp>=100?"HP":ready?(mobile&&!controller.used?"+ Heal":healKey()+" Heal"):"No kit");
  const mark=hp<=25?"danger":hp<=60?"hurt":"ok";
  const status=$("status");
  if(status.dataset.state!==mark)status.dataset.state=mark;
  status.classList.toggle("treated",g.treatedUntil>g.time);
  aid.classList.toggle("ready",ready);
  const caption=ready?"Heal +"+Math.min(100-hp,Math.ceil(aidGain()))+" HP":hp===100?"Health full":"No medkits";
  if(aid.title!==caption){aid.title=caption;aid.setAttribute("aria-label",caption)}
  if(aid.dataset.kits!==String(g.med))aid.dataset.kits=g.med;
}

function kitAction(button,playNow,found=null) {
  const gain=Math.min(100-Math.ceil(g.hp),Math.ceil(aidGain()));
  const has=g.med||found;
  return button(!gain?"Health full":!has?"No medkits":"Heal +"+gain+" HP",
    !has?"Find a green case or pharmacy":!gain?"Medkit saved":found?"Use the medkit here":"Use 1 medkit now",
    playNow(()=>heal(!found)), !gain||!has);
}

// Two-tone relief portrait, cropped at the shoulders like a field ID.
function portrait(){
  return `<svg class="photoID" viewBox="0 0 118 144" aria-hidden="true">
   <defs><pattern id="halftone" width="3" height="3" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r=".68" fill="#101513"/></pattern></defs>
   <path fill="#948d74" d="M0 0h118v144H0z"/>
   <path fill="#cfc2a0" d="M1 4h110v113L47 90 0 116z"/>
   <path fill="#101917" d="M0 144v-24l32-16 6-8-3-19-6-8-4-15 2-16-5 5 5-15 9-11-7 3 17-11 13-3 19 4 7 6 7 1 4 15-3-2 2 13-3-4-4 16-2 16-11 22 3 8 25 12 15 18v13Z"/>
   <path fill="#776858" d="M35 48l6 10 5-17 12-9-3 10 13-14 17 9 3 16-5 5 1 6-6 16-12 13-10-2-17-14-4-2-5-14 1-7z"/>
   <path fill="#dcc59e" d="M47 45l8-9-3 9 16-12 12 3 5 11-8 4-9 6-13-6-11 2zM69 59l4 8-7 3 2-5zM82 57l-3 13-5 4-1-4 3-6-2-3zM46 57l4 4 10 2 3-3-5 8 3 6-6-3zM61 80l9-1 2 2-5 4-5-1z"/>
   <path fill="#161916" d="M44 54l9-3 12 5-2 5-6-2-3 1-5-4zM69 56l12-5 4 2-3 3-9 4zM63 61l2 6-4 2 8 3 5-3-8 1zM55 77l8-3h8l3 2-9 1-6 1zM44 72l7 5 4 8 7 3-7-1z"/>
   <path stroke="#f2ebca" stroke-width="1.5" d="M51 56l5 1m19 0 4-2M33 60l2 5m42-24-6 5"/>
   <path fill="#454c42" d="M39 85l16 13 14 1-8 21-17-16zM0 136l26-18 8 24H0zM78 105l26 15 11 24H78l7-24z"/>
   <path fill="#978f74" d="M13 134l13-15 5 16-6-6zM39 102l16 19-25-15zM74 116l3-11 7 6zM79 122l6 3-4 18h-9z"/>
   <path fill="url(#halftone)" d="M0 0h118v144H0z"/>
   <path stroke="#a9442e" stroke-width="2" d="M51 62l6 9m-5-6 2-1m0 4 3-2"/>
   <path fill="#9f3c24" d="M86 123h17v5H86z"/><path fill="#e5dac5" d="M86 128h17v5H86z"/>
  </svg>`;
}
function playerFile(){
  const hp=Math.ceil(g.hp), infection=Math.ceil(kit().infection);
  return `<section class="patient" data-condition="${healthStatus(hp)}">${portrait()}
    <div class="patientName"><small>JKT 04–217</small><strong>Raka</strong><b>${healthStatus(hp)}</b></div>
    <div class="patientData"><div>Health <b>${hp} / 100</b></div><i style="--hp:${hp}%"></i>
    <div>Infection <b>${infection}%</b></div><div>Rescued <b>${g.field.saved.filter(Boolean).length}/3</b></div>
    <div>Eliminations <b>${g.kills}</b></div></div></section>`;
}

function ammoLedger(button,playNow){
  return '<div class="kitGrid cartridges">'+weapons.map((w,i)=>{
    if(isBlade(i)||!available(i))return "";
    const loaded=g.ammo[i], stock=i===2?"∞":g.reserve[i];
    return button(weaponPrint(i)+w.name+(i===g.slot?' <em class="inHand">In hand</em>':""),
      loaded+" loaded · "+stock+" reserve"+(w.size?"<br>"+ammoKind[i]:""),
      playNow?.(()=>{if(i!==g.slot)swap(i);else reload()}));
  }).join("")+"</div>";
}

function cargoStrip(stash){
  const labels={scrap:"Scrap",cell:"Battery",serum:"Antiviral",molotov:"Molotov",trip:"Mine",lure:"Lure"};
  let h="",n=0;
  for(const id in labels){
    const max=id==="scrap"?3:2;
    for(let j=stash[id];j>0;j-=max){
      h+='<i class="'+id+'" title="'+labels[id]+' ×'+Math.min(j,max)+'"></i>';n++;
    }
  }
  return '<div class="loadStrip" aria-label="'+n+' of 8 slots used">'+h+'<i class="free"></i>'.repeat(Math.max(0,8-n))+'</div>';
}

function pocketTabs(index){
  return '<div class="pocketTabs" role="group" aria-label="Inventory sections">'+
    ["First aid","Ammo","Craft","Gear"].map((name,i)=>'<button data-pocket="'+i+'" aria-pressed="'+(i===index)+'">'+name+'</button>').join("")+'</div>';
}
function selectPocket(index){
  g.pocket=index;
  const panel=$("panel");
  panel.querySelectorAll("[data-pocket]").forEach(b=>b.setAttribute("aria-pressed",+b.dataset.pocket===index));
  panel.querySelectorAll("[data-pocket-view]").forEach(b=>b.hidden=+b.dataset.pocketView!==index);
  panel.parentElement.scrollTop=0;
}

function recipeBlock(s,id,cost){
  if(s.scrap<cost)return "Need "+(cost-s.scrap)+" scrap";
  return packLoad({...s,scrap:s.scrap-cost,[id]:s[id]+1})>8?"Bag full":"";
}

function medicalPouch(){
  return `<svg class="pouchArt ${g.med?"":"empty"}" viewBox="0 0 214 152" aria-hidden="true">
    <defs>
      <linearGradient id="wax" x2=".25" y2="1"><stop stop-color="#bf5543"/><stop offset=".43" stop-color="#872e22"/><stop offset=".94" stop-color="#451a19"/></linearGradient>
      <pattern id="weave" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 0h4M0 2h2" stroke="#24170e" stroke-width="1" opacity=".24"/></pattern>
    </defs>
    <g transform="rotate(-10 107 76)">
    <path d="M77 31V13q0-4 6-4h49l4 3v19h-10V18H87v13" fill="#131b19" stroke="#8e7962"/>
    <path d="M24 42q1-10 12-11l140-2 16 10 5 73-8 11-147 5-16-6z" fill="#341716" stroke="#160e0e" stroke-width="5"/>
    <path d="M21 37l8-10 142-2 12 8 3 73-6 11-149 2-10-7z" fill="url(#wax)" stroke="#c98359" stroke-width="1.4"/>
    <path d="M24 34h155l4 72-155 4z" fill="url(#weave)"/>
    <path id="stitch" d="M32 36l141-2 2 72-142 2z" stroke="#bd8f68" stroke-dasharray="3 2" fill="none"/>
    <path d="M38 27v91m120-91v89" stroke="#211d19" stroke-width="15"/>
    <path d="M38 28v89m120-88v84" stroke="#474335" stroke-width="10"/>
    <path d="M38 29v89m120-89v84" stroke="#171813" stroke-width="10" stroke-dasharray="1 3"/>
    <path d="M28 54h20v19H28zm120-3h20v19h-20z" fill="#151818" stroke="#977f5d" stroke-width="2"/>
    <path d="M31 61h14v6H31zm120-3h14v6h-14z" fill="#4f5043"/>
    <path d="M70 42h59v57H70z" fill="#bbb39a" stroke="#4e2a20" stroke-width="3"/>
    <path d="M91 48h16v14h15v16h-15v15H91V78H76V62h15z" fill="#972f1d"/>
    <path d="M166 31l24 6 4 12 9-1-4-18-22-6z" fill="#5b5344" stroke="#201d17"/>
    <path d="M30 101l40-15-6 4m96-49-27 17 9-7m-58 59 27-15-17 14m43-22 12 8-23-7" fill="#1e110d" opacity=".48"/>
    <path d="M73 40l32 2m21 46-13 7M62 33l18-4m90 77 10-7" stroke="#f0bc80" stroke-width="2" opacity=".58"/>
    </g></svg>`;
}

function ammoHint(slot,n,reserve,size) {
  if(!size || n>Math.floor(.2*size) || g.reload || slot>=6&&slot<=8)return "";
  if(!reserve && slot!==2)return n?"":controller.used?"Y · Swap":mobile?"Swap":"Q · Swap";
  return controller.used?"X · Reload":mobile?"Reload":"R · Reload";
}

function pauseReadout(){
  return '<div class="pauseStrip"><b>'+Math.ceil(g.hp)+' HP · '+healthStatus(g.hp)+'</b><span>'+g.med+' medkit'+(g.med===1?"":"s")+'</span><span>'+weapons[g.slot].name+'</span></div>';
}

function nearestMedicine(){
  let nearest,best=Infinity;
  for(const a of loot) {
    if(a.spentMed || a.model.position.y>1)continue;
    const d=delta(a.x,a.z);
    if(d<best){nearest=a;best=d}
  }
  return nearest;
}
function aidTarget(){
  if(g.aidRoute?.spentMed)g.aidRoute=null;
  return g.aidRoute;
}
function aidRouteButton(button,playNow,found){
  if(found){
    const label=pickupText(found);
    return '<div class="pinAid">'+button(label,"Within reach",playNow(()=>{
      if(found.model)takeCase(found);
      else takeParcel(found);
    }),label.endsWith("full"))+'</div>';
  }
  if(arcadeMode()||escort||g.hunt||g.relay||g.boss)return "";
  const current=aidTarget(),target=current||nearestMedicine();
  if(!target)return "";
  return '<div class="pinAid">'+button(current?"Stop tracking medkit":"Find a medkit",
    current?"Restore previous route":"Green case · "+Math.ceil(delta(target.x,target.z))+" m",
    playNow(()=>{
      g.aidRoute=current?null:target;
      if(g.aidRoute)g.aidRoute.name="First aid";
      plotRoute();
      note(current?"Previous route restored":"Follow teal to the green case",2);
    }))+'</div>';
}

function supplySymbol(c,a,big){
  const s=big?1.28:.93;
  c.fillStyle="#092219";c.fillRect(a.x-2.7*s,a.z-2.7*s,5.4*s,5.4*s);
  c.fillStyle=a.spentMed?"#e5b06f":"#91ffbd";
  c.fillRect(a.x-2*s,a.z-.7*s,4*s,1.4*s);
  if(!a.spentMed)c.fillRect(a.x-.7*s,a.z-2*s,1.4*s,4*s);
}

function itemStamp(id){
  // Small engravings, with transparent gutters for the grid underneath.
  const shape={
    cell:"M9 6h14v24H9zM13 3h6v3M9 11h14M9 26h14M16 14v6m-3-3h6M12 23h8",
    serum:"M10 2h12v4H10zM12 7v3l-4 4v14l2 2h12l2-2V14l-4-4V7M8 16h16M8 26h16M16 18v6m-3-3h6",
    molotov:"M12 5h8v3h-8zM13 9v5l-4 4v11h14V18l-4-4V9M16 6Q22-1 28 5l-3 4-2-4-6 3M9 24l14-4m-14 8 14-4",
    lure:"M5 11h22v18H5zM8 11 22 1M8 14h16v4H8zM8 21h8m-8 3h8M24 23a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0",
    trip:"M3 17l5-4h16l5 4v8H3zM3 20h26M10 13V9h12v4M6 13 3 6M26 13l3-7M8 21v3m5-3v3m5-3v3m5-3v3",
    meal:"M6 5q10-4 20 0v22q-10 4-20 0zM6 6q10 4 20 0M6 10q10 4 20 0M6 23q10 4 20 0M16 21l-4-6m4 6 4-6M12 18h8"
  };
  return '<svg aria-hidden="true" class="itemStamp '+id+'" viewBox="0 0 32 32"><path d="'+shape[id]+'"/></svg>';
}

// Keep unspent compartments, including supplies dropped by enemies. Infinity
// (the pistol reserve) is deliberately restored from the weapon definition.
function packInventory(){
  return {
    slot:g.slot,med:g.med,ammo:g.ammo.slice(),reserve:g.reserve.map(n=>Number.isFinite(n)?n:null),
    boxes:loot.map(a=>[a.x,a.z,a.model.position.y, (a.spentMed?1:0)|(a.spentAmmo?2:0)|(a.spentScrap?4:0),a.rounds?.slice()||null])
  };
}
function unpackInventory(bag){
  if(!bag||!Array.isArray(bag.boxes))return;
  g.med=clamp(bag.med|0,0,5);
  for(let i=0;i<weapons.length;i++){
    if(isBlade(i))continue;
    g.ammo[i]=clamp(bag.ammo[i]|0,0,weapons[i].size);
    g.reserve[i]=i===2?Infinity:clamp(bag.reserve[i]|0,0,reserveLimit[i]);
  }
  if(weapons[bag.slot]&&available(bag.slot))g.slot=bag.slot;
  for(const a of loot.splice(0))retire(a);
  for(const [x,z,y,spent,rounds] of bag.boxes){
    drop(x,z,y);
    const a=loot.at(-1);
    a.spentMed=!!(spent&1);a.spentAmmo=!!(spent&2);a.spentScrap=!!(spent&4);
    if(rounds)a.rounds=rounds.slice();
    a.model.visible=delta(x,z)<45&&y<1;
  }
}
