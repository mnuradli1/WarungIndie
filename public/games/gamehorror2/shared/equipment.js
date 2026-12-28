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
// The one-touch comfort preset includes both switches in the game only.
// Do not overwrite a player's independent preferences on the home screen.
if(!hub&&options.gentle){options.still=true;options.dim=true}
window.NightOptions=options;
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
 :is(.quiet-night,.steady) :is(.shake-light,.shake-heavy,.shake-hard,.shake-mild,.shake-soft,.shake-sm,.shake-md,.shake-lg,.shake,.shaking,.ghost-glitch){animation:none!important}
 @media(prefers-reduced-motion:reduce){
   :is(.shake-light,.shake-heavy,.shake-hard,.shake-mild,.shake-soft,.shake-sm,.shake-md,.shake-lg,.shake,.shaking,.ghost-glitch){animation:none!important}
 }
 .southpaw :is(.controls-deck,.action-grid,.vote-actions,.pm-actions,.call-actions,.room-actions-row,.deck-row,.inspect-row,.defense-row,.actions-row,.caller-actions,.systems-row,.deck-grid,.action-row){direction:rtl}
 .southpaw :is(.controls-deck,.action-grid,.vote-actions,.pm-actions,.call-actions,.room-actions-row,.deck-row,.inspect-row,.defense-row,.actions-row,.caller-actions,.systems-row,.deck-grid,.action-row)>*{direction:ltr}
 .pad-choice{outline:2px solid #ffd89c!important;outline-offset:-3px!important}
 #fill-screen{font:18px system-ui;min-height:38px;min-width:38px;border:1px solid #89735a66;background:#1119;color:#dac5aa;border-radius:5px;cursor:pointer}
 /* The game styles place their own instruments next to the stage. Use the
    same bounds for touch hit testing and the visible playable surface. */
 @media (min-width:540px) and (max-height:540px) and (min-aspect-ratio:4/3){
   html{--land-width:min(100vw,1050px);--land-scene:clamp(235px,40vw,82dvh)}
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
 const oldIds=new Set(Array.from(sample.options,o=>+o.value));
 const titles=['Kamar 07','Meteran Mati','HP Hilang','CCTV Pos Ronda','Gang Buntu','Ketindihan','Gema Bunker','Bangsal 13','Kamar Jenazah','Meja Jelangkung','Gerbong 06','Radio 99.6','Lingkaran Lilin','Alas Roban','Angkringan','Petak Umpet'];
 sample.replaceChildren(...titles.map((title,i)=>new Option(String(i+1).padStart(2,'0')+' · '+title,i+1)));
 sample.value='8';
 function choices(){
   const n=+sample.value;
   roles.replaceChildren();
   if(oldIds.has(n))roles.add(new Option('Dialog utama','original'));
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
  const label=document.createElement('label');label.innerHTML='<input type="checkbox" name="'+k+'">'+title;hub.append(label);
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
}else if(document.fullscreenEnabled){
 const bar=document.querySelector('.start-top-row');
 if(bar){
   const b=document.createElement('button');b.type='button';b.id='fill-screen';
   b.setAttribute('aria-label','Layar penuh');b.textContent='⛶';b.onclick=fullscreen;bar.append(b);
 }
}
// No polling until a pad is connected. Navigation considers visible controls only.
let selected,held,frame,previous=[];
function padRoot(){
 const open=document.querySelectorAll('dialog[open]');
 return open[open.length-1]||document;
}
function usable(b,root=padRoot(),offscreen=false){
 if(!b?.isConnected||!root.contains(b)||b.matches(':disabled,[aria-disabled="true"]')||b.closest('[inert]'))return false;
 const r=b.getBoundingClientRect();
 if(!r.width||!r.height||getComputedStyle(b).visibility==='hidden')return false;
 if(offscreen&&(r.bottom<=0||r.top>=innerHeight))return true;
 return b.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
}
function release(cancel){
 if(!held)return;
 const {b,point}=held;held=null;
 cancel=cancel||!usable(b);
 b.dispatchEvent(new PointerEvent(cancel?'pointercancel':'pointerup',{...point,buttons:0}));
 // A release can itself change screens. Do not click through to a new layer.
 if(!cancel&&usable(b))b.click();
}
function step(dir){
 const root=padRoot();
 const items=[...root.querySelectorAll('button:enabled,a[href],input:enabled,summary,select:enabled,[tabindex="0"]')].filter(b=>usable(b,root,!!hub||root!==document));
 if(!items.length)return;
 const i=items.indexOf(selected);
 selected?.classList.remove('pad-choice');
 selected=items[i<0?0:(i+dir+items.length)%items.length];
 selected.classList.add('pad-choice');selected.focus({preventScroll:true});
 selected.scrollIntoView({block:'nearest'});
}
let stick=0,repeatAt=0,repeatKey=0;
function resetPad(){
 release(true);previous=[];stick=repeatKey=0;
 selected?.classList.remove('pad-choice');selected=null;
}
function poll(now){
 frame=0;
 const pad=Array.from(navigator.getGamepads()).find(p=>p?.mapping==='standard');
 if(!pad||document.hidden){resetPad();return}
 const down=pad.buttons.map(b=>b.pressed);
 const edge=i=>down[i]&&!previous[i];
 // Latch the dominant axis through the neutral band to ignore stick drift.
 const x=pad.axes?.[0]||0,y=pad.axes?.[1]||0,magnitude=Math.max(Math.abs(x),Math.abs(y));
 if(magnitude<.36)stick=0;
 else if(magnitude>.62)stick=Math.abs(x)>Math.abs(y)?(x<0?14:15):(y<0?12:13);
 const key=[12,13,14,15].find(k=>down[k])||stick;
 const move=key&&(key!==repeatKey||now>=repeatAt);
 if(move)repeatAt=now+(key===repeatKey?135:430);
 repeatKey=key;
 if(!held){
   if(move&&key<14)step(key===12?-1:1);
   if(move&&key>=14){
     const dir=key===14?-1:1;
     if(selected?.type==='range'&&usable(selected)){
       const old=selected.value;
       if(dir>0)selected.stepUp(5);else selected.stepDown(5);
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
   if(edge(0)){
     if(!usable(selected))step(1);
     if(usable(selected)){
       const r=selected.getBoundingClientRect();
       const point={bubbles:true,pointerId:92,button:0,buttons:1,isPrimary:true,clientX:r.left+r.width/2,clientY:r.top+r.height/2};
       held={b:selected,point};
       selected.dispatchEvent(new PointerEvent('pointerdown',point));
     }
   }
   if(edge(1)){
     const dialog=padRoot()===document?null:padRoot();
     if(dialog){if(dialog.dispatchEvent(new Event('cancel',{cancelable:true})))dialog.close()}
     else document.dispatchEvent(new KeyboardEvent('keydown',{bubbles:true,key:'Escape',code:'Escape'}));
   }
 }
 if(!down[0])release(false);
 previous=down;frame=requestAnimationFrame(poll);
}
function connect(){if(!frame && navigator.getGamepads)frame=requestAnimationFrame(poll)}
addEventListener('gamepadconnected',connect);
document.addEventListener('visibilitychange',()=>{if(document.hidden)resetPad();else connect()});
})();
