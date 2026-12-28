// Loaded only when a standard controller is present. Use the same controls as
// pointer players so a cooldown, closed shutter or disabled choice still wins.
(()=>{
'use strict';
const hub=!!document.getElementById('equipment');
const id=window.Malam?.id||Number(document.querySelector('script[data-title]')?.dataset.title)||0;
const byId=k=>document.getElementById(k);
const body=document.body;
const labels=['X','Y','LB','RB','LT','RT'];
const bindings=[
  '',
  'switch-hp Buka HP|switch-kamar Lihat kamar|take-key Ambil kunci|btn-bolt Grendel|btn-eyes Pejamkan|btn-flash Flash',
  'btn-turn Balik|btn-torch Senter|btn-meter-peek Intip|btn-context Periksa|btn-crouch Merunduk|btn-step Maju',
  'nav-back Kembali|nav-cam Kamera|btn-cam-flip Balik lensa|btn-photo-bright Terangkan|btn-call-decline Tolak|btn-cam-flash Flash',
  'btn-window Jendela|btn-power Monitor|btn-kentongan Kentongan|btn-reset Atur ulang|btn-curtain Tirai|btn-flood Lampu',
  'btn-torch Senter|btn-lookback Tengok|route-left Belok kiri|route-right Belok kanan|btn-hold Tahan napas|btn-walk Jalan',
  'btn-glance-left Lirik kiri|btn-glance-right Lirik kanan|btn-breath Atur napas||btn-eyes Pejamkan|btn-finger Gerakkan jari',
  'btn-pebble Batu|pump Pompa|btn-sonar Gema|wire-join Sambung|btn-sneak Tahan napas|btn-clap Tepuk',
  'dispatch-go Lanjut||||btn-sightjack Sight-jack|btn-action Interaksi',
  'btn-kamper Kamper|btn-seal Segel|btn-inspect-vital Periksa|slide-open Preparat|btn-brace-lock Tahan kunci|btn-toggle-drawer Laci',
  'btn-ask-doll Tanya|bargain Tawar|btn-draw-self Tarik / rebut|btn-draw-entity Untuk dia|btn-ritual-hold Ritual|salt-yield Relakan / tempo',
  'ticket-open Karcis|era-open Periksa tahun|btn-wait-station Tunggu|btn-reflect Kaca|btn-duck Merunduk|btn-advance Lanjut / rem',
  'btn-booth-light Lampu|btn-jam Lawan sinyal|btn-caller-cut Putus|btn-caller-air Siarkan|btn-spot Sorot|band-lock Kunci pita',
  'btn-pass-next Teruskan|btn-to-discuss Bahas|||btn-reveal-role Buka segel|btn-hold-flame Jaga api',
  'btn-highbeam Lampu|btn-gear Gigi|btn-cabin-light Kabin / starter|btn-horn Klakson|btn-brake Rem|btn-mirror Spion',
  'btn-check-feet Kaki|btn-check-money Uang|btn-salt Garam|btn-banish Usir|watch-fence Pagar|pour Tuang',
  'footprint Jejak||btn-grab Ambil garam|btn-salt-splash Siram|btn-hide Sembunyi|'
];
const map=(bindings[id]||'').split('|').map(s=>s?[s.slice(0,s.indexOf(' ')),s.slice(s.indexOf(' ')+1)]:null);
const open='btn-note-quick btn-notes sleep-phone btn-guide btn-codex-hud btn-pause btn-help btn-help btn-pause btn-help btn-help btn-help btn-help btn-help btn-help btn-help'.split(' ')[id-1];
const close='btn-close-note btn-close-notes wake-phone btn-close-guide btn-codex-close btn-resume btn-resume btn-resume btn-resume btn-close-help btn-resume btn-resume btn-close-help btn-resume btn-resume btn-close-help'.split(' ')[id-1];
const analog=[7,8,14].includes(id),pan=[1,3,5,6,11,12].includes(id);
const left=analog?(id===14?'Belok halus':'Berjalan pelan atau cepat'):pan?(id===12?'Putar frekuensi':'Lihat kiri / kanan'):'Pindah pilihan';
const direction={x:0,y:0};
if(analog)window.NightStick=direction;
const style=document.createElement('style');
style.textContent=`
#pad-guide{padding:clamp(12px,4vw,24px);width:min(396px,92vw);max-width:94vw;max-height:90dvh;box-sizing:border-box;overflow:auto;background:#171916;color:#e6e4d8;border:1px solid #80725e;box-shadow:0 8px 65px #000b;margin:auto;font:14px/1.4 system-ui;text-align:left}
#pad-guide::backdrop{background:#050605cf}
#pad-guide h2{font:normal 24px Georgia;margin:0 0 12px;color:#f3d8ae}
#pad-guide p{margin:9px 0;font:13px/1.4 system-ui;color:#d9d4c8}
#pad-guide .pad-deck{display:grid;grid-template-columns:1fr 1fr;gap:7px 4px;padding:10px 0;border-block:1px solid #74644885}
#pad-guide span{display:flex;gap:5px;align-items:center;font:13px system-ui}
#pad-guide kbd{padding:4px;min-width:24px;border:1px solid #a28c66;border-radius:4px;color:#efc682;text-align:center;font:bold 12px monospace}
#pad-guide button{width:100%;padding:8px;min-height:42px;background:#d7c39d;color:#1c1714;border:0;margin-top:8px;font:bold 14px system-ui}
#pad-tip{position:fixed;pointer-events:none;top:6%;left:50%;transform:translateX(-50%);padding:6px 12px;background:#151713;color:#efd39c;font:13px system-ui;z-index:2147483646;white-space:nowrap;border:1px solid #887454}
#pad-aim{position:fixed;pointer-events:none;top:0;left:0;width:18px;height:18px;margin:-9px 0 0 -9px;border-radius:50%;border:2px solid #f8ddad;box-sizing:border-box;box-shadow:0 0 0 1px #170b00,0 0 8px #000;z-index:2147483647;background:radial-gradient(#fff 1px,transparent 2px)}
#pad-aim[data-held]{border-color:#fff;background:#ffd17c66}
@media(max-height:480px){#pad-guide{width:min(560px,94vw);padding:10px 16px}#pad-guide h2{font-size:18px;margin-bottom:4px}#pad-guide .pad-deck{grid-template-columns:repeat(3,1fr);padding:6px 0}#pad-guide p{margin:5px 0}}
`;
document.head.append(style);
let selected,held,frame,previous=[],padIndex=-1,stamp=0,tip,guide,announced=false;
let stick=0,repeatAt=0,repeatKey=0,panDir=0,panAt=0,armed=false;
const quick=new Map();
function root(){
 const dialogs=document.querySelectorAll('dialog[open]');
 return dialogs[dialogs.length-1]||document;
}
function usable(b,scope=root(),offscreen=false){
 if(!b?.isConnected||!scope.contains(b)||b.matches(':disabled,[aria-disabled="true"]')||b.closest('[inert]'))return false;
 const r=b.getBoundingClientRect();
 if(!r.width||!r.height||getComputedStyle(b).visibility==='hidden')return false;
 if(offscreen&&(r.bottom<=0||r.top>=innerHeight))return true;
 return b.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
}
function unselect(){
 selected?.classList.remove('pad-choice');selected=null;
}
function step(dir){
 hideAim();
 const scope=root();
 const items=[...scope.querySelectorAll('button:enabled,a[href],input:enabled,summary,select:enabled,[tabindex="0"]')].filter(b=>usable(b,scope,hub||scope!==document));
 if(!items.length)return;
 const i=items.indexOf(selected);
 unselect();
 selected=items[i<0?0:(i+dir+items.length)%items.length];
 selected.classList.add('pad-choice');selected.focus({preventScroll:true});
 selected.scrollIntoView({block:'nearest',inline:'nearest'});
}
function moveSelection(key){
 if(key<14){step(key===12?-1:1);return}
 const dir=key===14?-1:1;
 if(selected?.type==='range'&&usable(selected)){
   const old=selected.value;
   if(dir>0)selected.stepUp();else selected.stepDown();
   if(selected.value!==old)selected.dispatchEvent(new Event('input',{bubbles:true}));
 }else if(selected?.tagName==='SELECT'&&usable(selected)){
   let i=selected.selectedIndex+dir;
   while(selected[i]?.matches(':disabled,[hidden]'))i+=dir;
   if(selected[i]){
     selected.selectedIndex=i;
     selected.dispatchEvent(new Event('change',{bubbles:true}));
   }
 }else step(dir);
}
function press(b,index,aimed=false){
 const r=b.getBoundingClientRect();
 const point={bubbles:true,cancelable:true,pointerId:920+index,pointerType:'mouse',button:0,buttons:1,isPrimary:true,clientX:aimed?px:r.left+r.width/2,clientY:aimed?py:r.top+r.height/2};
 const click=b.dispatchEvent(new PointerEvent('pointerdown',point));
 return {b,point,click,aimed};
}
function release(control,cancel=false){
 if(!control)return;
 const {b,point,click,aimed}=control;
 if(aimed)aim.removeAttribute('data-held');
 const visible=()=>aimed?b.isConnected&&root().contains(b)&&!!b.getClientRects().length:usable(b);
 cancel=cancel||!visible();
 b.dispatchEvent(new PointerEvent(cancel?'pointercancel':'pointerup',{...point,buttons:0}));
 // A game may handle pointerdown immediately or open another screen on
 // pointerup. Never activate a second time or drop through to a new layer.
 if(!cancel&&click&&visible()&&(!aimed||b.contains(document.elementFromPoint(point.clientX,point.clientY)))){
   if(aimed)b.dispatchEvent(new MouseEvent('click',{...point,buttons:0,detail:1}));
   else b.click();
 }
}
function arrow(dir,down,repeat=false){
 const k=dir<0?'ArrowLeft':'ArrowRight';
 document.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{bubbles:true,cancelable:true,key:k,code:k,repeat}));
}
function stopAxes(){
 if(panDir)arrow(panDir,false);
 direction.x=direction.y=panDir=0;armed=false;
}
function drive(x,y,now){
 const mag=Math.hypot(x,y);
 if(mag<.22)armed=true;
 if(!armed)return;
 if(analog){
   const speed=mag>.22?Math.min(1,(mag-.22)/.75)/mag:0;
   direction.x=x*speed;direction.y=y*speed;
 }else if(pan){
   const dir=Math.abs(x)>.55?Math.sign(x):Math.abs(x)<.33?0:panDir;
   if(dir!==panDir){
     if(panDir)arrow(panDir,false);
     if(dir)arrow(dir,true);
     panDir=dir;panAt=now+350;
   }else if(dir&&id!==5&&now>=panAt){arrow(dir,true,true);panAt=now+(id===12?95:230)}
 }
}
function cancelHolds(){
 stopAxes();
 release(held,true);held=null;
 for(const c of quick.values())release(c,true);
 quick.clear();
}
// The right stick can drag the original play surface and select a spot
// inside a puzzle. The directional pad always remains available for menus.
const aim=document.createElement('i');
aim.id='pad-aim';aim.hidden=true;aim.setAttribute('aria-hidden','true');
let px,py,lastMove=0;
function hideAim(){aim.hidden=true}
function pointAt(x,y,dt,now){
 if(held&&!held.aimed)return;
 const length=Math.hypot(x,y);
 if(length<.24){
   if(!held&&!aim.hidden&&now-lastMove>3800)hideAim();
   return;
 }
 const scope=root(),parent=scope===document?body:scope;
 if(aim.parentNode!==parent)parent.append(aim);
 const field=scope===document?document.querySelector('.phone-shell,.phone-frame,.app-shell'):scope;
 const box=field?.getBoundingClientRect()||{left:0,top:0,right:innerWidth,bottom:innerHeight};
 const x0=Math.max(1,box.left),x1=Math.min(innerWidth-1,box.right);
 const y0=Math.max(1,box.top),y1=Math.min(innerHeight-1,box.bottom);
 if(aim.hidden||!Number.isFinite(px)){px=(x0+x1)*.5;py=(y0+y1)*.5}
 const travel=Math.min(1,(length-.24)/.76);
 const step=(42+Math.max(x1-x0,y1-y0)*travel*travel)*dt/length;
 px=Math.max(x0,Math.min(x1,px+x*step));py=Math.max(y0,Math.min(y1,py+y*step));
 lastMove=now;
 aim.hidden=false;aim.style.transform='translate('+px+'px,'+py+'px)';
 if(selected)unselect();
 if(held){
   held.point.clientX=px;held.point.clientY=py;
   held.b.dispatchEvent(new PointerEvent('pointermove',{...held.point,button:-1}));
   if(held.b.type==='range')rangeAt(held.b);
 }
}
function rangeAt(b){
 const r=b.getBoundingClientRect(),old=b.value;
 const lo=+(b.min||0),hi=+(b.max||100);
 const f=Math.max(0,Math.min(1,(px-r.left)/r.width));
 b.value=lo+(hi-lo)*(getComputedStyle(b).direction==='rtl'?1-f:f);
 if(b.value!==old)b.dispatchEvent(new Event('input',{bubbles:true}));
}
function confirm(){
 if(!aim.hidden){
   const hit=document.elementFromPoint(px,py);
   if(!hit||!root().contains(hit))return;
   const b=hit.closest('button,a,input,summary,select,label,[role=button]')||hit;
   if(b.matches(':disabled,[aria-disabled="true"]')||b.closest('[inert]'))return;
   if(b.tagName==='SELECT'){
     hideAim();selected=b;b.classList.add('pad-choice');b.focus();return;
   }
   held=press(b,0,true);aim.setAttribute('data-held','');
   if(b.type==='range')rangeAt(b);
 }else{
   if(!usable(selected))step(1);
   if(usable(selected))held=press(selected,0);
 }
}
function reset(){
 cancelHolds();previous=[];stick=repeatKey=0;padIndex=-1;stamp=0;
 hideAim();unselect();tip?.remove();announced=false;
}
function togglePause(){
 if(!window.Malam?.active||!pauseScope())return;
 const b=byId(Malam.paused?close:open);
 if(Malam.paused&&b&&!usable(b))b.scrollIntoView({block:'nearest'});
 if(usable(b)){
   cancelHolds();hideAim();unselect();b.click();
 }
}
function pauseScope(){
 const scope=root();
 return scope===document||id===3&&scope.id==='phone-pause';
}
function showGuide(){
 if(guide?.open){guide.close();return}
 if(!pauseScope())return;
 cancelHolds();hideAim();unselect();tip?.remove();
 const addGuide=()=>{
   if(!pauseScope()||window.Malam?.active&&!Malam.paused)return;
   if(!guide){
     guide=document.createElement('dialog');guide.id='pad-guide';
     guide.setAttribute('aria-labelledby','pad-guide-title');
     const keys=map.map((m,i)=>m?'<span><kbd>'+labels[i]+'</kbd>'+m[1]+'</span>':'').join('');
     guide.innerHTML='<h2 id="pad-guide-title">Panduan stik</h2>'+
       (keys?'<div class="pad-deck">'+keys+'</div>':'')+
       '<p><b>Stik kiri</b> · '+left+'. <b>Stik kanan</b> · bidik, tahan A untuk menggeser.</p>'+
       '<p>Gunakan tombol arah untuk memilih dan mengatur nilai. A untuk tekan atau tahan. B untuk kembali.</p>'+
       (id?'<p>Start membuka jeda dan melanjutkan. Select membuka panduan. Pintasan aktif saat aksinya tersedia.</p>':'')+
       '<form method="dialog"><button>Tutup panduan</button></form>';
     guide.addEventListener('keydown',e=>e.stopPropagation());
     guide.addEventListener('close',()=>{hideAim();unselect()});
     body.append(guide);
   }
   guide.showModal();guide.querySelector('button').focus();
 };
 if(window.Malam?.active&&!Malam.paused){
   togglePause();
   // Let the game's own pause handler suspend its simulation and clock first.
   requestAnimationFrame(addGuide);
 }else addGuide();
}
function back(){
 const dialog=root();
 if(dialog.id==='phone-pause'){togglePause();return}
 if(dialog!==document){if(dialog.dispatchEvent(new Event('cancel',{cancelable:true})))dialog.close();return}
 if(window.Malam?.paused&&usable(byId(close))){togglePause();return}
 document.dispatchEvent(new KeyboardEvent('keydown',{bubbles:true,key:'Escape',code:'Escape'}));
}
function poll(now){
 frame=0;
 let pad;
 try{pad=Array.from(navigator.getGamepads()).find(p=>p?.mapping==='standard')}catch{}
 if(!pad||document.hidden){reset();return}
 if(padIndex!==-1&&padIndex!==pad.index)reset();
 padIndex=pad.index;
 if(!announced){
   announced=true;
   if(!window.Malam?.active&&(id||hub)){
     tip=document.createElement('div');tip.id='pad-tip';
     tip.textContent='Stik terhubung · Select untuk panduan';
     body.append(tip);const t=tip;setTimeout(()=>t.remove(),3100);
   }
 }
 const dt=Math.max(0,Math.min(.05,(now-stamp)*.001));stamp=now;
 const down=pad.buttons.map(b=>b.pressed);
 const edge=i=>down[i]&&!previous[i];
 const playing=window.Malam?.active&&!Malam.paused&&root()===document;
 if(playing&&tip?.isConnected)tip.remove();
 if(edge(8)||edge(9)){
   if(edge(8)||guide?.open)showGuide();
   else if(window.Malam?.active)togglePause();
   else if(id&&root()===document){
     const start=byId(id===3?'btn-power-on':'btn-start');if(usable(start))start.click();
   }
   previous=down;frame=requestAnimationFrame(poll);return;
 }
 if(held&&!down[0]){release(held);held=null}
 for(const [i,c] of quick)if(!down[i]||!playing){
   release(c,!playing);quick.delete(i);
 }
 if(playing){
   for(let i=2;i<8;i++){
     if(!edge(i)||!map[i-2])continue;
     const alternate=id===10?(i===4?'snatch-slip':i===7?'quicken':''):'';
     const b=alternate&&usable(byId(alternate))?byId(alternate):byId(map[i-2][0]);
     if(held?.b!==b&&usable(b))quick.set(i,press(b,i));
   }
 }
 const x=pad.axes?.[0]||0,y=pad.axes?.[1]||0,magnitude=Math.max(Math.abs(x),Math.abs(y));
 if(playing&&(analog||pan)){
   drive(x,y,now);stick=0;
 }else{
   if(armed||panDir)stopAxes();
   if(magnitude<.36)stick=0;
   else if(magnitude>.62)stick=Math.abs(x)>Math.abs(y)?(x<0?14:15):(y<0?12:13);
 }
 pointAt(pad.axes?.[2]||0,pad.axes?.[3]||0,dt,now);
 const key=[12,13,14,15].find(k=>down[k])||stick;
 const move=key&&(key!==repeatKey||now>=repeatAt);
 if(move)repeatAt=now+(key===repeatKey?135:430);
 repeatKey=key;
 if(!held){
   if(move)moveSelection(key);
   if(edge(0))confirm();
   else if(edge(1))back();
 }
 previous=down;frame=requestAnimationFrame(poll);
}
function connect(){if(!frame&&navigator.getGamepads&&!document.hidden)frame=requestAnimationFrame(poll)}
addEventListener('gamepadconnected',connect);
addEventListener('gamepaddisconnected',e=>{if(e.gamepad?.index===padIndex)reset()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)reset();else connect()});
addEventListener('pagehide',reset);
addEventListener('pageshow',connect);
connect();
})();
