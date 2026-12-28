"use strict";
const ammoKind=["5.56 mm","12 ga","9 mm","9 mm SMG","7.62 mm","40 mm","","","","arrows","cells"];
const freight={scrap:"Scrap",serum:"Antiviral",cell:"Battery",molotov:"Molotov",trip:"Mine",lure:"Lure"};
function wheelChoose(i){
  if(!available(i))return;
  resumeGame();
  swap(i);
}
function weaponDial(){
  if(state!=="play"||g.hiding||g.climbing||g.shock)return;
  state="paused";suspend();
  const slots=weapons.map((w,i)=>i).filter(available);
  const ring=slots.map((i,n)=>{
    const a=n*2*PI/slots.length;
    return '<button data-quick="'+i+'" aria-label="'+weapons[i].name+'" class="'+(i===g.slot?'ready':'')+'" style="left:'+(50+40.4*Math.sin(a))+'%;top:'+(50-40.4*Math.cos(a))+'%">'+weaponPrint(i)+'<span>'+(isBlade(i)?weapons[i].name:g.ammo[i]+' / '+(i===2?'∞':g.reserve[i]))+'</span></button>';
  }).join("");
  dialog("dial","Loadout","Rapid access · 04",'<div class="gunDial'+(slots.length>9?' expanded':'')+'">'+ring+'<div><small>In hand</small><strong id="dialName"></strong><button id="onBench">Inspect 3D</button></div></div>',[["All weapons",()=>{state="play";armory()}]]);
  let pick=g.slot;
  function point(i){pick=i;$("dialName").textContent=weapons[i].name}
  point(g.slot);
  for(const b of $("panel").querySelectorAll("[data-quick]")){
    const i=+b.dataset.quick;
    b.onclick=()=>wheelChoose(i);
    b.onfocus=b.onpointerenter=()=>point(i);
  }
  $("onBench").onclick=()=>exhibit(false,pick,true);
}
function carryGrid(s){
  let ret="";
  for(const id of Object.keys(freight)){
    const n=id==="scrap"?3:2;
    for(let j=s[id];j>0;j-=n){
      const art=id==="scrap"?'<svg class="itemStamp" viewBox="0 0 32 32"><path d="M4 10l18-6 5 16-18 6zM6 15l16-5M9 21l15-5M9 3l15 25M23 2 7 28"/></svg>':itemStamp(id);
      ret+='<button data-carry="'+id+'">'+art+freight[id]+'<b>×'+Math.min(n,j)+'</b></button>';
    }
  }
  return '<div class="carryGrid">'+ret+'<span></span>'.repeat(Math.max(0,8-packLoad(s)))+'</div>';
}
function shiftStock(id,remove){
  const s=kit().stash,l=g.field.night.locker;
  if(!(id in freight)||!atTent())return false;
  if(remove){
    if(!l[id]||packLoad({...s,[id]:s[id]+1})>8)return false;
    l[id]--;s[id]++;
  }else{
    if(!s[id])return false;
    l[id]=(l[id]||0)+1;s[id]--;
  }
  saveProgress();
  return true;
}
function cargoMenu(id="scrap",msg="",ask=false){
  const s=kit().stash, l=g.field.night.locker, camp=atTent();
  const info={scrap:"Craft equipment or repair the generator.",cell:"Restore flashlight power.",serum:"Clear infection. Use a medkit for wounds.",trip:"Place at your feet. Move away before it detonates.",molotov:"Burn an area ahead. Aim before using.",lure:"Deploy a decoy, even on cooldown."};
  const actions=[];
  if(camp&&s[id])actions.push(["Store one",()=>cargoMenu(id,shiftStock(id,false)?"Stored at Camp 04":"No space")]);
  if(camp&&l[id])actions.push(["Withdraw one",()=>cargoMenu(id,shiftStock(id,true)?"Transferred to bag":"Bag full")]);
  if(s[id]&&id!=="scrap")actions.push(["Use "+freight[id],()=>useKit(id)]);
  if(s[id])actions.push([ask?"Confirm discard":"Discard one",()=>{
    if(!ask)return cargoMenu(id,"Discard one "+freight[id].toLowerCase()+"?",true);
    s[id]--;saveProgress();cargoMenu(id,"Discarded one");
  }]);
  actions.push(["Back to bag",()=>openBag("",g.pocket)]);
  dialog("cargo",camp?"Camp locker":"Bag contents",packLoad(s)+" of 8 slots used",carryGrid(s)+
    (camp?'<h4>Stored at Camp 04</h4>'+carryGrid(l):'')+
    '<p><b>'+freight[id]+' ×'+s[id]+'</b>　'+info[id]+'</p><p class="kitMsg">'+msg+'</p>',actions);
  for(const b of $("panel").querySelectorAll("[data-carry]")){
    b.classList.toggle("chosen",b.dataset.carry===id);
    b.onclick=()=>cargoMenu(b.dataset.carry);
  }
}
// Borrow the active WebGL context only while paused. No second context or idle animation loop.
let fitRig;
function fittingRoom(){
  if(fitRig)return fitRig;
  const r=survivor(0,true,true);
  scene.remove(r.root);
  r.shade.visible=false;
  r.arms[0].knee.rotation.x=-.36;
  r.arms[1].knee.rotation.x=-.59;
  r.legs[0].rotation.x=-.1;r.legs[1].rotation.x=.075;
  const wear=group(r.root);
  for(const s of [-1,1]){
    box(wear,0x372e23,s*.137,1.219,.14,.034,.352,.03).rotation.z=-s*.036;
    box(wear,0x998666,s*.137,1.255,.16,.043,.027,.01);
  }
  r.pack=group(r.root,.175,1.007,.102);
  box(r.pack,0x983f28,0,0,0,.123,.144,.088);
  for(let i=0;i<2;i++)box(r.pack,0xe9dfc3,0,0,.046,i?.068:.02,i?.02:.068,.005);
  r.wrap=group(r.root,-.238,1.211,.01);
  cyl(r.wrap,0xad9275,0,0,0,.138,.108,.151);
  for(let i=0;i<4;i++)box(r.wrap,0x753024,-.017+i*.009,.006,.072,.011,.034+.019*Math.sin(i),.008);
  batch(wear);batch(r.pack);batch(r.wrap);
  fitRig=r;return r;
}
function exhibit(person=false,i=g.slot,fromWheel=false){
  const title=person?"Raka":weapons[i].name;
  const stats=person?healthStatus(g.hp)+" · "+Math.ceil(g.hp)+" HP　/　"+Math.ceil(kit().infection)+"% infected　/　"+g.med+" kits":
    weaponRoles[i]+(isBlade(i)?"":"　/　"+ammoKind[i]+"　/　"+g.ammo[i]+" loaded");
  const exit=()=>{if(fromWheel){state="play";weaponDial()}else openBag("",g.pocket)};
  const actions=[["Back",exit]];
  if(!person&&i!==g.slot)actions.unshift(["Equip "+title,()=>wheelChoose(i)]);
  dialog("exhibit",title,"Equipment check　/　JKT 04",'<canvas id="showroom" aria-label="Drag to rotate"></canvas><div class="turnBtns"><button id="pivotL">↶ Turn</button><button id="closer">Zoom</button><button id="pivotR">Turn ↷</button></div><p>'+stats+'</p>',actions);
  const stage=new T.Scene(),cam=new T.PerspectiveCamera(31,1,.005,30), pivot=group(stage);
  stage.background=new T.Color(0x283737);
  const key=new T.DirectionalLight(0xffdfb7,4.35),rim=new T.DirectionalLight(0x94d8ff,2.12);
  key.position.set(-3,3,3);rim.position.set(1,1,-2);
  stage.add(new T.HemisphereLight(0xeaf9ff,0xbca48b,2.84),key,rim);
  let obj,cut;
  if(person){
    const r=fittingRoom();
    obj=r.root;r.pack.visible=g.med>0;r.wrap.visible=g.hp<80;
    r.head.rotation.y=.08;r.head.rotation.x=g.hp<40?.17:.01;
  }else{
    const k=i===6&&kit().tool?kit().tool+2:i-6;
    const base=isBlade(i)?knife.children[k]:i>8?rewardModels[i-9]:guns[i];
    obj=new T.Group();
    // Clone transforms only, sharing baked material and vertex data.
    function copyNode(node,parent){
      if(node.isSprite||node.isLight)return;
      const part=node.isMesh?new T.Mesh(node.geometry,node.material):new T.Group();
      part.position.copy(node.position);part.rotation.copy(node.rotation);part.scale.copy(node.scale);
      parent.add(part);node.children.forEach(ch=>copyNode(ch,part));
    }
    base.children.forEach(ch=>copyNode(ch,obj));
    if(base.userData.benchCut){
      cut={geometry:base.children.find(b=>b.material===weaponMetal).geometry,cut:base.userData.benchCut};
    }
    if(i<6 && i!==2){
      machined(obj,0x252f31,0,-.025,.157,.088,.09,.31);
      machined(obj,0x394141,0,-.053,.31,.112,.161,.188);
      machined(obj,0x151819,0,-.081,.395,.127,.227,.045);
      for(let j=0;j<7;j++)box(obj,0x74736b,0,-.03,.094+j*.028,.09,.009,.014);
    }
    if(i<6){
      machined(obj,0x343531,0,-.165,-.267,.076,.215,.096);
      for(let j=0;j<3;j++)box(obj,0x656257,0,-.151-j*.045,-.267,.079,.009,.098);
      box(obj,0x343537,0,-.169,-.205,.026,.014,.096);
    }
    obj.rotation.y=isBlade(i)?.18:-PI/2;
  }
  obj.position.set(0,0,0);pivot.add(obj);
  const bounds=person?new T.Box3(new V(-.43,-.02,-.32),new V(.43,1.82,.32)):new T.Box3().setFromObject(obj);
  obj.position.sub(bounds.getCenter(new V()));
  const size=bounds.getSize(new V());
  const cv=$("showroom"), pen=cv.getContext("2d"),screen=renderer.domElement;
  let yaw=person?-.32:.21, tilt=.025,zoom=false,drag;
  function draw(){
    if(!cv.isConnected)return;
    cam.aspect=cv.clientWidth/Math.max(1,cv.clientHeight);
    const w=Math.max(1,Math.min(screen.width,Math.floor(screen.height*cam.aspect))), h=Math.max(1,Math.min(screen.height,Math.floor(w/cam.aspect)));
    if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
    cam.position.z=Math.max(size.y,size.x/cam.aspect,size.z/cam.aspect)*2.12*(zoom?.59:1);
    cam.updateProjectionMatrix();
    pivot.rotation.set(tilt,yaw,0,"YXZ");pivot.position.y=zoom&&person?-.359:0;
    const viewport=renderer.getViewport(new T.Vector4()),prior=cut?.geometry.drawRange.count;
    try{
      if(cut)cut.geometry.setDrawRange(0,cut.cut);
      renderer.setViewport(0,0,w/renderer.getPixelRatio(),h/renderer.getPixelRatio());
      renderer.clear();renderer.render(stage,cam);
      pen.drawImage(screen,0,screen.height-h,w,h,0,0,w,h);
      printReticle(pen,w,h,person?"JKT / 04":"ARMORY / "+String(i+1).padStart(2,"0"),zoom);
    }finally{
      renderer.setViewport(viewport);
      if(cut)cut.geometry.setDrawRange(0,prior);
    }
  }
  cv.onpointerdown=e=>{drag=[e.clientX,e.clientY];cv.setPointerCapture(e.pointerId)};
  cv.onpointermove=e=>{if(!drag)return;yaw+=(e.clientX-drag[0])*.014;tilt=clamp(tilt+(e.clientY-drag[1])*.009,-1.15,1.15);drag=[e.clientX,e.clientY];draw()};
  cv.onlostpointercapture=()=>drag=null;
  $("closer").onclick=()=>{zoom=!zoom;draw()};
  $("pivotL").onclick=()=>{yaw-=.6;draw()};
  $("pivotR").onclick=()=>{yaw+=.6;draw()};
  draw();
}

// Paint a viewfinder directly onto the flattened preview. No extra canvas loop.
function printReticle(c,w,h,label,zoom){
 c.save();
 const s=Math.min(w,h),font=Math.max(8,s*.037);
 const fade=c.createRadialGradient(w/2,h*.43,s*.12,w/2,h*.42,Math.max(w,h)*.643);
 fade.addColorStop(0,"#d5f7d909");fade.addColorStop(.58,"#090f1414");fade.addColorStop(1,"#0000009a");
 c.fillStyle=fade;c.fillRect(0,0,w,h);
 c.lineWidth=Math.max(.8,s/270);
 c.strokeStyle="#abcab183";c.beginPath();
 for(const y of [.058,.942]){
   for(const x of [.046,.954]){
     c.moveTo(x*w,y*h+(y<.5?1:-1)*.047*s);c.lineTo(x*w,y*h);c.lineTo(x*w+(x<.5?1:-1)*.047*s,y*h);
   }
 }
 for(let k=-8;k<=8;k++){
   const y=h*(.5+.042*k);
   for(const x of [.045,.955]){
     c.moveTo(x*w,y);c.lineTo(x*w+(x<.5?1:-1)*(k%4?.011:.031)*s,y);
   }
 }
 c.stroke();c.fillStyle="#cee1ca";c.font="bold "+font+"px monospace";
 c.fillText(label,w*.093,.065*h+font*.55);c.textAlign="right";
 c.fillText(zoom?"1.7×":"1.0×",w*.912,.938*h);
 c.restore();
}
