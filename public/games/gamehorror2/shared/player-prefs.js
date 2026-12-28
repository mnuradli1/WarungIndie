/* Loaded on demand by the title screen. The storefront can open a single
   game without loading the old anthology, including its accessibility tools. */
(()=>{
'use strict';
const desk=[
 ['Kos Melati · Kamar 07','#deb581'],['Panel listrik · Jalur 05','#bcc8ab'],
 ['Ponsel Raka','#8dcfc8'],['Pos ronda · Meja pantau','#83d8a2'],
 ['Gang Melati · RT 04','#e8c68e'],['Kamar Nenek','#e1a09e'],
 ['Bunker · Ruang gema','#88c5c4'],['Bangsal 13 · Lift darurat','#a0d2c3'],
 ['Pemulasaraan · Loker dingin','#a5d6e1'],['Ritual · Meja belakang','#e3b169'],
 ['Gerbong 06 · KA Malam','#f2c18e'],['Ruang siar · 99.6 FM','#e2be78'],
 ['Lingkaran lilin','#eeaa79'],['Kabin · Alas Roban','#e5b876'],
 ['Angkringan · Meja racik','#ebbe92'],['Rumah Ibu · Ruang tamu','#c7b5d6']
];
const css=document.createElement('style');
css.textContent=[
 '#night-prefs{--line:#45413c;box-sizing:border-box;position:fixed;inset:0;margin:auto;border:1px solid var(--line);padding:0;max-width:none;width:min(425px,96vw);max-height:none;height:fit-content;color-scheme:dark;color:#e7e1d6;background:#101213;font:14px/1.35 system-ui;letter-spacing:normal;text-align:left;text-transform:none;text-shadow:none;pointer-events:auto;box-shadow:0 10px 70px #000d}',
 '#night-prefs:not([open]){display:none}',
 '#night-prefs::backdrop{background:#010203ea}',
 '#night-prefs *{box-sizing:border-box;letter-spacing:normal;text-transform:none}',
 '#night-prefs form{margin:0;width:100%;padding:0;display:flex;flex-flow:column;max-height:94dvh}',
 '#night-prefs .np-top,#night-prefs .np-actions{position:relative;inset:auto;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-shrink:0;padding:10px 14px;width:100%;background:linear-gradient(110deg,#1d1e1e,#101213);border-bottom:1px solid var(--line)}',
 '#night-prefs .np-head{font:24px/1.2 Georgia,serif;color:#faf0df;margin:0}',
 '#night-prefs .np-scene{font:600 11px/1.4 monospace;letter-spacing:.05em;color:var(--ink)}',
 '#night-prefs .np-scroll{overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y;min-height:0;padding:2px 16px 14px;scrollbar-color:var(--line) transparent}',
 '#night-prefs label{display:flex;gap:10px;align-items:center;min-height:44px;margin:0;cursor:pointer;padding:4px 0;font:14px/1.35 system-ui;text-align:left;color:#eee3d6;touch-action:pan-y}',
 '#night-prefs input{margin:0;opacity:1;appearance:auto;-webkit-appearance:auto;accent-color:var(--ink);flex:none;width:20px;height:20px;position:static}',
 '#night-prefs .np-range{display:grid;grid-template-columns:93px minmax(70px,1fr) 36px}',
 '#night-prefs .np-range input{width:100%;max-width:100%;height:29px;touch-action:pan-y}',
 '#night-prefs output{font:14px monospace;text-align:right;color:var(--ink)}',
 '#night-prefs .np-label{margin:10px 0 4px;padding-top:10px;border-top:1px solid var(--line);font:600 13px/1.2 monospace;color:var(--ink);letter-spacing:.06em}',
 '#night-prefs .np-note{font:13px/1.42 system-ui;color:#bdb7ae;margin:0 0 6px;padding:0}',
 '#night-prefs .np-strong{font-weight:650;color:var(--ink)}',
 '#night-prefs label:has(input:disabled){color:#aaa6a2}',
 '#night-prefs button,#night-prefs select{height:auto;flex:none;width:auto;min-height:44px;min-width:44px;margin:0;padding:6px 12px;display:inline-flex;justify-content:center;align-items:center;color:#f1e4d4;background:#151613;border:1px solid var(--line);border-radius:2px;cursor:pointer;font:600 14px/1.2 system-ui;touch-action:manipulation}',
 '#night-prefs select{width:100%;display:block;font-weight:400;appearance:auto;-webkit-appearance:menulist;color:var(--ink)}',
 '#night-prefs .np-actions{border:0;border-top:1px solid var(--line);gap:8px}',
 '#night-prefs button[type=submit]{min-width:118px;background:var(--ink);color:#100e0a;margin-left:auto;border:0}',
 '#night-prefs .np-close{font:21px/1 system-ui}',
 '#night-prefs .np-action-note{font:12px/1.28 system-ui;color:#c3bdb6;margin:0}',
 '#night-prefs :focus-visible{outline:2px solid var(--ink);outline-offset:1px}',
 '#night-prefs [hidden]{display:none!important}',
 '@media(min-width:570px) and (max-height:610px){#night-prefs{width:min(96vw,745px)}#night-prefs .np-scroll{display:grid;grid-template-columns:1fr 1fr;column-gap:22px}#night-prefs .np-range{grid-template-columns:72px minmax(60px,1fr) 32px}#night-prefs .np-top,#night-prefs .np-actions{padding-block:4px}#night-prefs .np-head{font-size:20px}}',
 '@media(max-height:550px){#night-prefs .np-top,#night-prefs .np-actions{padding-block:4px}#night-prefs .np-head{display:none}}'
].join('\n');
document.head.append(css);
function read(k){try{return localStorage.getItem(k)||''}catch{return ''}}
const route=new URLSearchParams(location.search);
const initialQuality=route.get('fps')||read('malam.quality')||'auto';
const tracks={ambience:'Suasana',music:'Musik',voice:'Dialog',scare:'Kejutan'};
const dialog=document.createElement('dialog');
dialog.id='night-prefs';
dialog.setAttribute('aria-labelledby','np-title');
document.body.append(dialog);
dialog.addEventListener('keydown',e=>e.stopPropagation());
dialog.addEventListener('keyup',e=>e.stopPropagation());
dialog.addEventListener('pointerdown',e=>e.stopPropagation());
function check(name,label){
 return '<label><input type="checkbox" name="'+name+'"><span>'+label+'</span></label>';
}
function range([key,label]){
 return '<label class="np-range">'+label+'<input type="range" min="0" max="100" name="'+key+'" aria-label="'+label+'"><output></output></label>';
}
window.NightPlayerPrefs=function({trigger,options,fullscreen,save,captionsOnly}){
 if(dialog.open)return;
 const m=window.Malam,id=Number(m.id),[place,ink]=desk[id-1];
 const won=read('malam.relic.'+id)==='1'||window.Patrol?.stats(read,id)?.lastVictory?.won;
 const fixed=route.has('ronda');
 const canFull=window.parent===window&&document.fullscreenEnabled;
 dialog.style.setProperty('--ink',ink);
 dialog.innerHTML='<form>'+
  '<div class="np-top"><div><div class="np-scene">'+place+'</div><div class="np-head" id="np-title">Pengaturan</div></div>'+
    '<button type="button" class="np-close" aria-label="Tutup tanpa menyimpan" autofocus>×</button></div>'+
  '<div class="np-scroll"><div>'+
    check('gentle','<span class="np-strong">Redam kejutan</span>')+
    '<p class="np-note">Mengurangi guncangan, kilatan dan suara kejut. Getaran ikut mati. Sebagian kilatan masih terlihat.</p>'+
    '<div class="np-label">Suara</div>'+(captionsOnly?
      '<p class="np-note" id="np-captions-only">Peramban ini tidak mendukung Web Audio. Teks dialog tetap menyala selama kamu main di sini.</p>':
      Object.entries(tracks).map(range).join('')+check('subtitles','Teks dialog')+check('phone','Speaker HP · persempit stereo'))+
  '</div><div><div class="np-label">Gambar dan kontrol</div>'+
    '<label><select name="quality" aria-label="Kualitas gambar">'+
     '<option value="auto">Otomatis</option><option value="eco">Hemat · 30 fps</option>'+
     '<option value="detail">Detail 2× · adaptif</option><option value="full">Gerak penuh · target 60 fps</option></select></label>'+
    check('still','Kurangi guncangan kamera')+check('dim','Kurangi kilatan layar')+
    check('haptics','Getaran singkat saat bahaya')+check('left','Kontrol untuk tangan kiri')+check('clock','Tampilkan waktu bermain')+
    (canFull?'<button type="button" id="fill-screen">'+(document.fullscreenElement?'Keluar layar penuh':'Layar penuh')+'</button>':'')+
    (!fixed?'<div class="np-label">Main ulang</div>'+(won?
      check('plus','Main lagi +')+check('cut','Bab tambahan · Director’s Cut'):
      '<p class="np-note">Tamatkan kisah ini untuk membuka tantangan baru dan bab tambahan.</p>'):'')+
  '</div></div>'+
  '<div class="np-actions"><p class="np-action-note" role="status"></p><button type="submit">Simpan</button></div></form>';
 const form=dialog.querySelector('form'),fields=form.elements,submit=form.querySelector('[type=submit]');
 const note=dialog.querySelector('.np-action-note');
 dialog.querySelector('.np-close').onclick=()=>dialog.close();
 const screen=dialog.querySelector('#fill-screen');
 if(screen)screen.onclick=async()=>{await fullscreen.call(screen);screen.textContent=document.fullscreenElement?'Keluar layar penuh':'Layar penuh'};
 for(const [name,value] of Object.entries(options)){
   const input=fields.namedItem(name);
   if(!input)continue;
   if(input.type==='range')input.value=value;
   else input.checked=value;
 }
 fields.quality.value=initialQuality;
 if(!fields.quality.value)fields.quality.value='auto';
 if(fields.plus)fields.plus.checked=m.plus;
 if(fields.cut)fields.cut.checked=m.cut;
 function reloadRequired(){
   return fields.quality.value!==initialQuality||fields.plus&&fields.plus.checked!==m.plus||fields.cut&&fields.cut.checked!==m.cut;
 }
 function display(){
   if(!captionsOnly)for(const k of Object.keys(tracks))fields[k].nextElementSibling.value=fields[k].value;
   for(const name of ['still','dim','haptics'])fields[name].disabled=fields.gentle.checked;
   const reload=reloadRequired();
   note.textContent=reload?'Menu akan dimuat ulang.':'Berlaku di 16 kisah pada peramban ini.';
   submit.textContent=reload?'Terapkan':'Simpan';
 }
 display();form.oninput=display;form.onchange=display;
 form.onsubmit=e=>{
   e.preventDefault();
   const next={...options};
   for(const el of form.querySelectorAll('input')){
     if(Object.hasOwn(next,el.name))next[el.name]=el.type==='range'?Number(el.value):el.checked;
   }
   const stored=save(next);
   const url=new URL(location.href);
   const params=url.searchParams;
   if(next.gentle)params.set('gentle','1');else params.delete('gentle');
   if(reloadRequired()){
     const quality=fields.quality.value;
     try{localStorage.setItem('malam.quality',quality)}catch{}
     if(quality==='auto')params.delete('fps');else params.set('fps',quality);
     for(const name of ['plus','cut']){
       if(!fields[name])continue;
       if(fields[name].checked)params.set(name,'1');else params.delete(name);
     }
     if(!stored){
       note.textContent='Penyimpanan diblokir. Pengaturan suara hanya berlaku sampai menu dimuat ulang.';
       form.onsubmit=evt=>{evt.preventDefault();location.replace(url.href)};
       form.oninput=form.onchange=()=>dialog.close();
       submit.textContent='Muat ulang';
       return;
     }
     location.replace(url.href);return;
   }
   if(url.href!==location.href)try{history.replaceState(history.state,'',url.href)}catch{}
   if(!stored){
     note.textContent='Penyimpanan diblokir. Hanya berlaku selama halaman ini dibuka.';
     submit.textContent='Tutup';
     form.onsubmit=evt=>{evt.preventDefault();dialog.close()};
     return;
   }
   dialog.close();
 };
 dialog.onclose=()=>trigger.focus({preventScroll:true});
 dialog.showModal();
 dialog.querySelector('.np-scroll').scrollTop=0;
};
})();
