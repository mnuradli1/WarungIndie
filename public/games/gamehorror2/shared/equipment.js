/* Preferences live on this origin only. No sensor requests or audio on load. */
(()=>{
'use strict';
const hub=document.getElementById('equipment'), html=document.documentElement;
const options={ambience:100,music:100,voice:100,scare:100,phone:false,haptics:false,still:false,dim:false,clock:false,left:false,gentle:false,subtitles:true};
const key='malam.options.1';
try{
 const saved=JSON.parse(localStorage.getItem(key));
 for(const k in options)if(typeof saved?.[k]===typeof options[k])
   options[k]=typeof options[k]==='number'?Math.max(0,Math.min(100,saved[k])):saved[k];
}catch{}
if(!hub&&new URLSearchParams(location.search).get('gentle')==='1')options.gentle=true;
const independent={...options};
// Some embedded browsers ship without Web Audio. Keep dialogue readable in
// that session without changing the saved preference for a capable browser.
const captionsOnly=!hub&&!window.AudioContext&&!window.webkitAudioContext;
if(captionsOnly)options.subtitles=true;
// The one-touch comfort preset includes both switches in the game only.
// Do not overwrite a player's independent preferences on the home screen.
if(!hub&&options.gentle){options.still=true;options.dim=true}
window.NightOptions=options;
// One contact owns each control. Steering and braking can overlap. Resting
// a second finger on the brake must not release it, including when the OS
// cancels a touch or the pointer loses capture on a hidden button.
if(!hub){
 const touches=new Map();
 const control=e=>e.target.closest?.('button,canvas,input[type="range"],a[href]');
 function touch(e){
   if(e.pointerType!=='touch')return;
   const id=e.pointerId;
   let contact=touches.get(id);
   if(e.type==='pointerdown'){
     touches.delete(id);
     const el=control(e);
     if(!el)return;
     let duplicate=false;
     // A game can explicitly manage independent regions on a single
     // canvas. Still block a release retargeted onto a different control.
     if(!el.matches('canvas[data-multi-contact]')){
       for(const t of touches.values())if(t.held&&t.el===el){duplicate=true;break}
     }
     contact={el,duplicate,held:!duplicate};
     touches.set(id,contact);
   }
   if(!contact)return;
   if(e.type==='pointerup'||e.type==='pointercancel'){
     contact.held=false;
     // Some browsers retarget the click after an immediate action opens
     // the next screen. A tap on the lift should never press "Kembali".
     setTimeout(()=>{if(touches.get(id)===contact)touches.delete(id)},550);
   }
   if(contact.duplicate||e.type==='click'&&control(e)!==contact.el){
     if(e.cancelable)e.preventDefault();
     e.stopImmediatePropagation();
   }
 }
 for(const event of ['pointerdown','pointermove','pointerup','pointercancel','lostpointercapture','click'])
   window.addEventListener(event,touch,true);
 window.addEventListener('blur',()=>touches.clear());
 // Older WebKit sends a plain MouseEvent without pointerId.
 document.addEventListener('touchend',e=>{
   const btn=e.target.closest?.('button');
   if(!btn||!e.cancelable)return;
   const p=e.changedTouches[0];
   if(btn.closest('[hidden]')||p&&!btn.contains(document.elementFromPoint(p.clientX,p.clientY)))e.preventDefault();
 },{capture:true,passive:false});

 // Run after an element's own handlers and the parent player's shortcuts,
 // before the gameplay shortcuts on document/window. Preserve native button
 // activation, form controls, Tab order and browser/OS key combinations.
 const title=Number(document.querySelector('script[data-title]')?.dataset.title);
 const heldButtons=new Set([
   'btn-eyes','btn-bolt','btn-step','btn-crouch','btn-curtain','btn-walk','btn-hold',
   'btn-lookback','btn-finger','btn-breath','btn-sneak','btn-action','btn-sightjack',
   'btn-brace-lock','btn-ritual-hold','btn-duck','btn-advance','btn-spot',
   'btn-reveal-role','btn-hide'
 ]);
 const contacts=new Map(),reserved=new Set();
 function beginKey(button,key){
   for(const h of contacts.values())if(h.button===button)return;
   const rect=button.getBoundingClientRect();
   const point={pointerId:key===' '?9001:9002,pointerType:'mouse',button:0,buttons:1,
     clientX:rect.left+rect.width/2,clientY:rect.top+rect.height/2,bubbles:true,cancelable:true,isPrimary:true};
   const h={button,point,click:false};
   contacts.set(key,h);
   h.click=button.dispatchEvent(new PointerEvent('pointerdown',point));
 }
 function endKey(key,cancel){
   const h=contacts.get(key);
   if(!h)return;
   contacts.delete(key);
   const {button,point,click}=h;
   const live=()=>button.isConnected&&!button.disabled&&button.getClientRects().length>0&&button===document.activeElement;
   const up=!cancel&&live();
   button.dispatchEvent(new PointerEvent(up?'pointerup':'pointercancel',{...point,buttons:0}));
   if(up&&click&&live())button.click();
 }
 document.addEventListener('keydown',e=>{
   const key=e.key,node=e.target;
   if(e.altKey||e.ctrlKey||e.metaKey||e.isComposing||
      key!=='Escape'&&node.matches?.('input,select,textarea,[contenteditable="true"]')){
     e.stopImmediatePropagation();
     return;
   }
   if(e.repeat&&key!=='Tab'&&!['ArrowLeft','ArrowRight','a','d','A','D','Backspace'].includes(key)){
     if(key===' '||key==='Enter')e.preventDefault();
     e.stopImmediatePropagation();
     return;
   }
   if((key!==' '&&key!=='Enter')||!node.matches?.('button,summary,a[href]'))return;
   // These controls have their own keyboard ownership rules, e.g. moving
   // the palm leaf with an arrow while holding the flame.
   if(title===14||title===15||node.id==='btn-token-hold'||node.id==='btn-hold-flame')return;
   e.stopImmediatePropagation();
   reserved.add(key);
   if(!e.defaultPrevented&&heldButtons.has(node.id)&&!node.disabled){
     e.preventDefault();
     beginKey(node,key);
   }
 });
 document.addEventListener('keyup',e=>{
   if(!reserved.delete(e.key))return;
   e.stopImmediatePropagation();
   endKey(e.key,false);
 });
 document.addEventListener('focusout',e=>{
   for(const [key,h] of contacts)if(h.button===e.target)endKey(key,true);
 });
 window.addEventListener('blur',()=>{
   for(const key of contacts.keys())endKey(key,true);
   reserved.clear();
 });
}
// Keep opt-in tactile feedback short, including older game-specific patterns.
// Returning a boolean preserves each game's visual fallback on unsupported devices.
let nextPulse=0;
window.NightPulse=function(pattern){
 const now=performance.now();
 if(!options.haptics||options.gentle||document.hidden||now<nextPulse||
    !navigator.vibrate||navigator.userActivation&&!navigator.userActivation.hasBeenActive)return false;
 const short=(Array.isArray(pattern)?pattern:[pattern]).slice(0,5)
   .map((ms,i)=>Math.max(0,Math.min(i%2?80:45,Math.round(Number(ms)||0))));
 try{
  const ok=navigator.vibrate(short);
  if(ok)nextPulse=now+Math.max(120,short.reduce((a,b)=>a+b,0));
  return !!ok;
 }catch{return false}
};
function apply(){
 html.classList.toggle('quiet-night',options.gentle);
 html.classList.toggle('steady',options.still);html.classList.toggle('dimmed',options.dim);
 html.classList.toggle('southpaw',options.left);
 if(hub){
   document.getElementById('quiet-toggle')?.setAttribute('aria-pressed',String(options.gentle));
   document.getElementById('ambience').volume=.72*options.ambience/100;
   document.getElementById('music').volume=.42*options.music/100;
 }
}
apply();
const css=document.createElement('style');
css.textContent=`
 #equipment{border-block:1px solid #463d32;padding:6px 2px;color:#dbc9ac;margin-bottom:16px;font:14px/1.45 system-ui;text-align:left}
 #equipment summary,#equipment label{min-height:44px;cursor:pointer;align-content:center}
 #equipment label{display:flex;align-items:center;gap:10px}
 #equipment p{font-size:13px;margin:8px 0;color:#bcb3a9}
 #equipment input{accent-color:#c29c66;min-height:24px;min-width:20px}
 #equipment button{min-height:44px}
 #mix-levels label{display:grid;grid-template-columns:1fr 42% 4ch}
 #mix-levels output{text-align:right;font:13px monospace}
 #voice-check{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-block:6px}
 #voice-check select{background:#141414;border:1px solid #625039;color:#ecd9b6;min-height:44px;padding:0 10px;flex:1}
 #voice-check select{min-width:0;max-width:100%;flex-basis:160px}
 #voice-check #voice-example{flex-basis:100%}
 :is(.quiet-night,.dimmed) :is(#fx-flash,#flash-overlay,#damage-flash,.fx-flash,#glitch-overlay,.damage-flash,.flash-overlay){opacity:.06!important;animation:none!important}
 /* Impact keyframes pan the image within its fixed canvas. The shell, focus
    rings, held controls and their scroll ancestors stay at rest. */
 :is(.quiet-night,.steady) :is(.shake-light,.shake-heavy,.shake-hard,.shake-mild,.shake-soft,.shake-sm,.shake-md,.shake-lg,.shake,.shaking,.ghost-glitch),
 :is(.quiet-night,.steady) :is(#stage-wrap>canvas,#bg-stage-canvas,#cam-canvas,#scare-canvas){animation:none!important}
 @media(prefers-reduced-motion:reduce){
   :is(.shake-light,.shake-heavy,.shake-hard,.shake-mild,.shake-soft,.shake-sm,.shake-md,.shake-lg,.shake,.shaking,.ghost-glitch),
   :is(#stage-wrap>canvas,#bg-stage-canvas,#cam-canvas,#scare-canvas){animation:none!important}
 }
 .southpaw :is(.controls-deck,.action-grid,.vote-actions,.pm-actions,.call-actions,.room-actions-row,.deck-row,.inspect-row,.defense-row,.actions-row,.caller-actions,.systems-row,.deck-grid,.action-row){direction:rtl}
 .southpaw :is(.controls-deck,.action-grid,.vote-actions,.pm-actions,.call-actions,.room-actions-row,.deck-row,.inspect-row,.defense-row,.actions-row,.caller-actions,.systems-row,.deck-grid,.action-row)>*{direction:ltr}
 .pad-choice{outline:2px solid #ffd89c!important;outline-offset:-3px!important}
 /* A pause book must never scroll its only way back out of reach. */
 :is(#modal-pause,#modal-help,#guide-modal,#modal-note,#modal-notes,#modal-codex,#modal-lore) .modal-sheet {
   overscroll-behavior:contain;scroll-padding-block:66px 8px;touch-action:pan-y
 }
 :is(#modal-pause,#modal-help,#guide-modal,#modal-note,#modal-notes,#modal-codex,#modal-lore) .modal-head {
   position:sticky;top:0;z-index:3;gap:5px;flex-shrink:0;background:inherit
 }
 .modal-sheet>.modal-head::before{
   content:"";position:absolute;inset:-22px 0 100%;background:inherit;pointer-events:none
 }
 .modal-head .modal-x {
   font-size:max(12px,1em);min-width:52px;min-height:44px;flex-shrink:0;touch-action:manipulation
 }
 .modal-head .modal-x:focus-visible{outline:2px solid currentColor;outline-offset:2px}
 #night-adjust{display:grid;place-items:center;flex:0 0 42px;margin:0;padding:0;min-height:42px;min-width:42px;border:1px solid #89735a66;background:#1119;color:var(--dial-ink,#dac5aa);border-radius:4px;cursor:pointer;pointer-events:auto;touch-action:manipulation}
 #night-adjust:focus-visible{outline:2px solid currentColor;outline-offset:2px}
 #night-adjust svg{display:block;width:22px;height:22px;stroke:currentColor;fill:none;stroke-width:1.6;stroke-linecap:round}
 /* The game styles place their own instruments next to the stage. Use the
    same bounds for touch hit testing and the visible playable surface. */
 @media (min-width:500px) and (max-height:540px) and (min-aspect-ratio:4/3){
   html{--land-width:min(100vw,1050px);--land-scene:clamp(min(235px,39vw),40vw,82dvh)}
   .viewport-wrap{padding:0}
   .phone-shell,.phone-frame,.app-shell{
     width:var(--land-width);max-width:none;height:100dvh;margin-inline:auto;
     border:0;border-radius:0
   }
 }
`;
document.head.append(css);
async function fullscreen(){
 try{
   if(document.fullscreenElement)await document.exitFullscreen();
   else await html.requestFullscreen();
 }catch{this.title='Layar penuh ditolak peramban'}
}
if(hub){
 for(const [k,name] of Object.entries({ambience:'Suasana',music:'Musik',voice:'Dialog',scare:'Sengatan suara'})){
   const label=document.createElement('label');
   label.innerHTML=name+'<input type="range" name="'+k+'" min="0" max="100"><output></output>';
   hub.querySelector('#mix-levels').append(label);
 }
 const sample=hub.querySelector('#voice-example'),listen=hub.querySelector('#voice-play');
 const roles=document.createElement('select');
 roles.id='voice-role';roles.setAttribute('aria-label','Pilih suara');
 sample.after(roles);
 const titles=['Kamar 07','Meteran Mati','HP Hilang','CCTV Pos Ronda','Gang Buntu','Ketindihan','Gema Bunker','Bangsal 13','Kamar Jenazah','Meja Jelangkung','Gerbong 06','Radio 99.6','Lingkaran Lilin','Alas Roban','Angkringan','Petak Umpet'];
 sample.replaceChildren(...titles.map((title,i)=>new Option(String(i+1).padStart(2,'0')+' · '+title,i+1)));
 sample.value='8';
 function choices(){
   const n=+sample.value;
   roles.replaceChildren();
   roles.add(new Option('Dialog utama','original'));
   window.MalamSpeakers[n-1].forEach((name,i)=>roles.add(new Option(name,i)));
 }
 choices();
 const caption=hub.querySelector('#voice-caption'),preview=new Audio();
 const cache=new Map();
 let epoch=0;
 function stopPreview(){
   epoch++;preview.pause();caption.hidden=true;
   listen.textContent='Coba dialog';listen.disabled=false;
 }
 function previewVolume(){
   preview.volume=options.voice/100*.8;
   if(!options.voice)stopPreview();
   listen.disabled=!options.voice;
 }
 previewVolume();
 function fetchLine(n,role=roles.value){
   const extra=role!=='original',key=(extra?'cast':'vo')+n;
   const select=source=>extra?source[+role]:source;
   if(cache.has(key))return cache.get(key).then(select);
   const script=document.createElement('script');
   const promise=new Promise((resolve,reject)=>{
     script.onload=()=>{
       script.remove();
       if(extra&&window.NightTakes?.[n])resolve(window.NightTakes[n]);
       else if(!extra&&window.MalamOpening?.game===n)resolve(window.MalamOpening);
       else if(!extra&&window.MalamRecording?.game===n)resolve(window.MalamRecording);
       else reject();
     };
     script.onerror=()=>{script.remove();cache.delete(key);reject()};
     script.src='./shared/audio/'+key+'.js';document.head.append(script);
   });
   cache.set(key,promise);return promise.then(select);
 }
 preview.onended=stopPreview;
 sample.onchange=()=>{stopPreview();choices();previewVolume();fetchLine(+sample.value).catch(()=>{})};
 roles.onchange=()=>{stopPreview();previewVolume();fetchLine(+sample.value).catch(()=>{})};
 hub.addEventListener('toggle',()=>{
   if(!hub.open)stopPreview();
   else {previewVolume();fetchLine(+sample.value).catch(()=>{})}
 });
 window.addEventListener('pagehide',stopPreview);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopPreview()});
 listen.onclick=async()=>{
   if(!preview.paused){stopPreview();return}
   const run=++epoch;
   listen.disabled=true;
   try{
     const line=await fetchLine(+sample.value);
     if(run!==epoch)return;
     preview.src='data:audio/mpeg;base64,'+line.data;
     await preview.play();
     if(run!==epoch)return;
     caption.textContent='“'+line.text+'”';caption.hidden=!options.subtitles;
     listen.textContent='Hentikan';listen.disabled=false;
   }catch{
     if(run!==epoch)return;
     stopPreview();caption.hidden=false;caption.textContent='Contoh dialog belum bisa diputar.';
   }
 };
 for(const [k,title] of Object.entries({phone:'Speaker HP · arah suara lebih sempit',haptics:'Getaran singkat saat bahaya',still:'Redam guncangan kamera',dim:'Redam kilatan layar',clock:'Tampilkan stopwatch selama bermain'})){
  const label=document.createElement('label');label.innerHTML='<input type="checkbox" name="'+k+'">'+title;
  hub.insertBefore(label,hub.querySelector('.controller-intro'));
 }
 for(const input of hub.querySelectorAll('input')){
   const k=input.name, range=input.type==='range';
   if(range)input.nextSibling.value=input.value=options[k];
   else input.checked=options[k];
   input.oninput=()=>{
     options[k]=range?Number(input.value):input.checked;
     if(range)input.nextSibling.value=input.value;
     if(k==='voice')previewVolume();
     if(k==='subtitles'&&!preview.paused)caption.hidden=!options.subtitles;
     apply();
     if(k==='gentle')window.dispatchEvent(new Event('malam:comfort'));
     try{localStorage.setItem(key,JSON.stringify(options))}
     catch{status.textContent='Penyimpanan tidak tersedia. Perubahan berlaku di halaman ini saja.'}
   };
 }
 const quiet=document.getElementById('quiet-toggle');
 if(quiet)quiet.onclick=()=>{
   const box=hub.querySelector('[name="gentle"]');
   box.checked=!options.gentle;
   box.dispatchEvent(new Event('input',{bubbles:true}));
 };
 const full=hub.querySelector('#fullscreen'),offline=hub.querySelector('#offline'),status=hub.querySelector('#diagnosis');
 full.hidden=!document.fullscreenEnabled;full.onclick=fullscreen;
 const local=location.protocol==='file:';
 function info(msg){status.textContent=innerWidth+' × '+innerHeight+' · '+msg}
 if(local||!navigator.serviceWorker||!isSecureContext){
   offline.disabled=true;info('Untuk pemasangan luring dan progres bersama, buka lewat localhost atau HTTPS.');
 }else{
   info('Simpan saat terhubung untuk bermain tanpa jaringan.');
   const report=()=>info('16 game tersimpan di peramban ini. Buka ulang untuk memuat pembaruan.');
   navigator.serviceWorker.getRegistration('./').then(reg=>{
     if(reg?.active?.scriptURL===new URL('malam-sw.js',location.href).href)report();
   }).catch(()=>{});
   offline.onclick=async()=>{
     offline.disabled=true;
     info('Menyimpan berkas permainan…');
     try{
       const reg=await navigator.serviceWorker.register('./malam-sw.js',{updateViaCache:'none'});
       const worker=reg.installing||reg.waiting;
       if(worker)await new Promise((resolve,reject)=>{
         function check(){
           if(worker.state==='redundant')reject();
           if(['activated','installed'].includes(worker.state))resolve();
         }
         worker.addEventListener('statechange',check);check();
       });
       report();
     }catch{info('Gagal menyimpan. Periksa jaringan dan ruang kosong perangkat.')}
     finally{offline.disabled=false}
   };
 }
}else{
 const bar=document.querySelector('.start-top-row,.splash-top');
 if(bar){
   const b=document.createElement('button');b.type='button';b.id='night-adjust';
   b.setAttribute('aria-label','Atur suara, gambar dan kontrol');
   b.setAttribute('aria-haspopup','dialog');b.title='Pengaturan';
   b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 5h4m5 0h11M2 12h12m5 0h3M2 19h6m5 0h9"/><circle cx="8.5" cy="5" r="2.5"/><circle cx="16.5" cy="12" r="2.5"/><circle cx="10.5" cy="19" r="2.5"/></svg>';
   bar.append(b);
   let fetching=false;
   const open=()=>window.NightPlayerPrefs?.({
     trigger:b,options:independent,fullscreen,captionsOnly,
     save(next){
       Object.assign(independent,next);
       Object.assign(options,next);
       if(captionsOnly)options.subtitles=true;
       if(options.gentle){options.still=true;options.dim=true}
       apply();
       window.dispatchEvent(new Event('malam:comfort'));
       window.dispatchEvent(new Event('malam:room'));
       try{localStorage.setItem(key,JSON.stringify(independent));return true}catch{return false}
     }
   });
   b.onclick=()=>{
     if(window.NightPlayerPrefs){open();return}
     if(fetching||!base)return;
     const script=document.createElement('script');
     script.src=new URL('player-prefs.js',base);
     fetching=true;b.setAttribute('aria-busy','true');
     script.onload=script.onerror=()=>{
       fetching=false;script.remove();b.removeAttribute('aria-busy');
       if(window.NightPlayerPrefs){if(b.getClientRects().length&&!window.Malam?.active)open()}
       else b.title='Gagal memuat pengaturan. Ketuk untuk mencoba lagi.';
     };
     document.head.append(script);
   };
 }
}
// Defer the controller module on touch-only devices. A pad can already
// be connected when following a link from the anthology to a title.
const base=document.currentScript?.src;
let loading=false;
function padAvailable(){
 if(!base||loading||!navigator.getGamepads)return;
 try{
   if(!Array.from(navigator.getGamepads()).some(p=>p?.mapping==='standard'))return;
 }catch{return} // Embedded platforms can disable the Gamepad API.
 loading=true;
 const script=document.createElement('script');
 script.src=new URL('gamepad.js',base);
 script.onload=()=>{removeEventListener('gamepadconnected',padAvailable);script.remove()};
 script.onerror=()=>{loading=false;script.remove()};
 document.head.append(script);
}
addEventListener('gamepadconnected',padAvailable);
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',padAvailable,{once:true});
else padAvailable();
})();
