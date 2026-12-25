/* Optional local challenges and field guide. All calendar keys use local civil days. */
(()=>{
'use strict';
const names=['Penghuni lipatan','Pencuri arus','Pengirim kedua','Penjaga ketujuh','Pemilik gang','Penjahit mata','Juru ukur','Perawat malam','Penghuni laci','Saksi bisu','Kondektur pucat','Penyiar basah','Tamu tanpa sumbu','Penumpang pundak','Penagih bon','Anak kain'];
const signs=['Seprai naik sebelum dadamu.','Kabel yang ia gigit tak pernah panas.','Bayangannya tertinggal di layar mati.','Seragamnya terbalik di semua kamera.','Kakinya menghadap jalan pulang.','Jahitan terakhir bergerak sendiri.','Selalu ada satu sepatu yang kering.','Gelangnya milik pasien besok.','Kulitnya berembun di luar laci.','Di mulutnya ada kertas terlipat.','Tiketmu sudah dilubangi dari dalam.','Ia menarik napas saat mikrofon mati.','Bibirnya mengikuti doa orang lain.','Kepalanya miring setiap kali kau mengerem.','Jari telunjuknya menghitam kena kopi.','Bekas gunting membelah pipi kainnya.'];
const tones=['#b29276','#9aaa84','#91aaa7','#86a895','#c19678','#a68a98','#849990','#a0b9be','#adb7c2','#b18a62','#938f7a','#82abba','#da995f','#98a584','#cf9b6a','#b19aa9'];
const date=new Date(),day=Math.floor(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000);
const chosen=1+(day*7)%16,rule=Math.floor(day/16)%3;
const challenge=['Tanpa catatan jurnal','Mode sulit','Mimpi buruk'][rule];
const stamp='ronda.day.'+day;
const fmt=n=>Math.floor(n/60)+':'+String(n%60).padStart(2,'0');
function model(g,id,t,look,mode){
 const tint=tones[id-1],s=Math.sin(t),tilt=Math.cos(t*.7),cloth=mode===2?16:0;
 function line(x,y,a,b,w,c){g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
 function oval(x,y,w,h,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,7);g.fill()}
 g.save();g.lineCap='round';
 if(mode===1){g.translate(14,34);g.rotate(-.66)}
 if(mode===2){g.translate(0,98);g.rotate(Math.PI)}
 const bend=6*s;
 for(let i=0;i<9;i++)oval(bend*Math.sin(i*.48),96-i*7,13+Math.abs(i-4)*1.6,12,'#0b0b0d');
 for(let i=-12;i<=12;i+=3)line(i,49,i*1.6+5*tilt,103+Math.sin(i)*9,1,'#262325');
 for(const d of [-1,1]){
   const ex=d*(29+5*tilt),ey=60+d*12*s,wx=ex+d*(8+10*s),wy=ey+(mode===2?-29:27)*tilt;
   for(const [w,c] of [[8,'#111112'],[3,'#534943'],[1,tint]]){
     line(d*14,41,ex,ey,w,c);line(ex,ey,wx,wy,w*.74,c)
   }
   for(let j=-2;j<=2;j++){
     const x=wx+j*2,y=wy+6+Math.cos(t+j);
     line(wx,wy,x,y,1.65,tint);line(x,y,x-2*s,y+6-Math.abs(j),1,tint)
   }
 }
 g.translate(bend*.7,22+2*s);g.rotate(.12*tilt+(id%3-1)*.12);
 oval(0,1,18,24,'#08080a');
 const skin=g.createRadialGradient(5,-4,2,0,0,22);
 skin.addColorStop(0,tint);skin.addColorStop(.61,'#514841');skin.addColorStop(1,'#09090c');
 oval(1,2,14,20,skin);
 for(const d of [-1,1]){
   oval(d*6,-1,5.8,5,'#251e1eb0');
   oval(d*6,-1,5.3,3.4,'#0b0a0b');
   oval(d*6+look*2.7,-1,1.75,1.8,'#f7f3d4');
   oval(d*6+look*2.95,-.95,.69,.91,'#191412');
   line(d*6,2,d*7,6+d*s,.75,'#282021');
   line(d*2,-5,d*10,-7+d,1.1,'#241e1c');
   line(d*10,3,d*5,7,.6,'#3a302b');
   line(d*7,7,d*9,13,.45,'#33241f');
   line(d,4,d*1.8,5,.9,'#1c1514')
 }
 g.beginPath();g.moveTo(-9,7);
 g.quadraticCurveTo(-1,12,9,6+s);g.quadraticCurveTo(0,22+6*s,-9,7);
 g.fillStyle='#140e0c';g.fill();
 for(let i=-5;i<=5;i+=1.5)line(i,9.7-i*i*.043,i,11+Math.sin(i)-i*i*.04,.94,'#897564');
 for(let j=-15;j<15;j+=2){
   const x=(j<0?-1:1)*(13+Math.abs(j)*.64);
   g.beginPath();g.moveTo(j*.52,-18);g.bezierCurveTo(x,-17,x-2*s,-5,x+4*s,Math.abs(j)*2+cloth+6*Math.sin(j));g.strokeStyle=j%3?'#090809':'#262222';g.lineWidth=1.8;g.stroke()
 }
 if([4,7,8,11].includes(id)){line(-16,-11,16,-11,7,tint);line(-10,-17,10,-17,7,'#343333')}
 if([6,10,16].includes(id))for(let j=-5;j<=5;j+=2)line(j,9,j+1,14,.9,tint);
 g.restore()
}
function stats(read,n){try{return JSON.parse(read('ronda.'+n))||{}}catch{return {}}}
function hub({read,write,chapters,record}){
 const box=document.querySelector('#patrol');
 if(!box)return;
 box.insertAdjacentHTML('beforeend',`<style>
 #patrol{margin:12px 0;border-block:1px solid #614833;color:#dac4aa;text-align:left;font:14px/1.5 system-ui}
 #patrol summary{padding:14px 0;cursor:pointer}#patrol p{margin:8px 0}
 #patrol :is(a,button,select){display:inline-block;color:#ffe2b9;background:#201914;border:1px solid #795d44;padding:11px;min-height:44px;max-width:100%;font:14px system-ui;cursor:pointer;text-decoration:none}
 #patrol figure{margin:10px 0;display:flex;align-items:center;gap:15px}
 #patrol canvas{width:min(32vw,142px);background:radial-gradient(ellipse,#43352b,#090807 70%);border:1px solid #453d36}
 #patrol [hidden]{display:none}#patrol output{display:block;color:#f3ce99;margin:10px 0}
 </style><p id="day-info"></p><a id="day-go"></a>
 <p>Satu nyawa sehari. Kesempatan terpakai begitu permainan dimulai, termasuk kalau kamu keluar. Mode biasa tetap tersedia.</p>
 <a id="last-run" hidden></a>
 <select id="file-no" aria-label="Pilih penampakan"></select>
 <figure><canvas width="240" height="260" aria-label="Potret penampakan"></canvas><figcaption></figcaption></figure>
 <div id="duel" hidden><p id="law"></p><button data-side="-1">Kiri</button> <button data-side="1">Kanan</button></div>
 <output aria-live="polite"></output><p id="hall"></p>`);
 const $=sel=>box.querySelector(sel),pick=$('select'),g=$('canvas').getContext('2d');
 chapters.forEach(([name],i)=>pick.add(new Option((i+1)+' · '+name,i+1)));
 let n=1,look=1,round=0,reversed=false,answer=0,previous=0;
 function portrait(){
   g.clearRect(0,0,240,260);g.save();
   if($('#duel').hidden){g.translate(120,66);g.scale(1.85,1.85)}
   else{g.translate(120,5);g.scale(4.7,4.7)}
   model(g,n,round*.5,look,0);
   g.save();g.resetTransform();
   for(let y=0;y<260;y+=3){g.fillStyle='rgba(0,0,0,.16)';g.fillRect(0,y,240,1)}
   for(let j=1;j<1300;j++){g.fillStyle=j%2?'#ad977722':'#06060944';g.fillRect((j*379)%239,(j*j*53)%257,1.5,1)}
   g.restore();
   $('canvas').setAttribute('aria-label','Mata mengarah ke '+(look>0?'kanan':'kiri')+(reversed?', ada segitiga':''));
   if(reversed){g.strokeStyle='#edaa77';g.lineWidth=1;g.beginPath();g.moveTo(-7,51);g.lineTo(0,43);g.lineTo(7,51);g.closePath();g.stroke()}
   g.restore()
 }
 function draw(){
   if(!box.open)return;
   const token=read(stamp),a=$('#day-go'),url=new URL(document.getElementById('card-'+String(chosen).padStart(2,'0')).href);
   url.search='?ronda='+day+(rule?'&level='+(rule===1?'hard':'nightmare'):'&journal=silent');
   a.href=url.href;a.hidden=!!token;a.textContent='Mulai ronda hari ini';
   $('#day-info').textContent=chapters[chosen-1][0]+' · '+challenge+(token?' · '+token:'');
   const last=+read('ronda.resume'),resume=$('#last-run');
   resume.hidden=!Number.isInteger(last)||last<1||last>16;
   if(!resume.hidden){
     const route=new URL(document.getElementById('card-'+String(last).padStart(2,'0')).href);
     route.search=read('ronda.mode');route.searchParams.delete('ronda');
     resume.href=route.href;resume.textContent='Buka lagi · '+chapters[last-1][0];
   }
   n=+pick.value;const r=stats(read,n),known=r.seen||r.wins||r.losses;
   $('figcaption').textContent=(known?names[n-1]+' · '+signs[n-1]:'Temui penampakan atau selesaikan satu sesi.')+' '+(r.wins||0)+' menang, '+(r.losses||0)+' kalah.'+(r.best?' Tercepat '+fmt(r.best)+'.':'')+(r.rare?' Jejak langka.':'');
   $('canvas').hidden=!known;$('#duel').hidden=!known||!!r.seal;
   $('#law').textContent=[
    'Lawan arah mata. Jika muncul segitiga, ikuti tatapannya.',
    'Ikuti mata pertama. Setelah itu, ulangi arah tatapan sebelumnya.',
    'Ikuti mata di awal dan di akhir. Di tengah, pilih arah kebalikan.',
    'Lawan arah mata pertama. Lalu pilih arah berlawanan dari tatapan sebelumnya.'
   ][(n-1)%4]+' Tiga jawaban benar membuka segel.';
   $('output').textContent=r.seal?'Segel diperoleh · '+names[n-1]:'';
   const all=chapters.map((_,i)=>stats(read,i+1)),count=all.filter(x=>x.seal).length;
   const lost=all.filter((_,i)=>record(i+1)?.safe===false).length;
   $('#hall').textContent=count+'/16 segel · '+all.filter(x=>x.rare).length+' jejak langka · '+all.filter(x=>x.clean).length+' lolos tanpa tertangkap.'+(count===16?(lost?' Di foto ronda ada '+lost+' bayangan di luar pagar. Kau mengenali bajumu pada semuanya.':' Di belakang foto tertulis “Petugas sudah pulang.” Lalu siapa yang sedang memotret?'):'');
   round=0;previous=0;turn()
 }
 function turn(){
   previous=look;look=Math.random()<.5?-1:1;
   const pattern=(n-1)%4;
   reversed=pattern===0&&round>0&&Math.random()<.5;
   answer=[reversed?look:-look,round?previous:look,round===1?-look:look,round?-previous:-look][pattern];
   if(!$('canvas').hidden)portrait()
 }
 box.querySelectorAll('[data-side]').forEach(b=>b.onclick=()=>{
   if(+b.dataset.side===answer)round++;else round=0;
   if(round===3){
     write('ronda.'+n,JSON.stringify({...stats(read,n),seal:true}));draw();return
   }
   turn();$('output').textContent=(round?round+'/3 · ':'Mulai lagi. ')+(reversed?'Tanda segitiga muncul. Ikuti matanya.':(n-1)%4===0?'Pilih arah sebaliknya.':'Ingat aturan '+names[n-1]+'.')
 });
 pick.onchange=draw;box.ontoggle=draw;window.addEventListener('pageshow',draw);window.addEventListener('storage',draw)
}
// The first gesture skips the prologue and reaches the underlying controls.
function opening(id,lost){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches||window.NightOptions?.gentle||window.NightOptions?.still)return;
 const scene=document.createElement('aside');
 scene.setAttribute('aria-hidden','true');
 scene.style.cssText='position:fixed;top:12%;left:50%;width:min(90vw,420px);transform:translateX(-50%);z-index:80;background:#070708f5;color:#eee2cb;text-align:center;pointer-events:none;box-shadow:0 0 45px #050404e8;padding:8px 0 15px;font:italic 15px/1.4 Georgia;letter-spacing:0;text-transform:none';
 scene.innerHTML='<canvas width="384" height="98" style="display:block;width:100%;height:auto;position:static;transform:none;margin-bottom:10px"></canvas>';
 scene.append(document.createTextNode(lost?'“Kok balik lagi? Aku masih di sini.”':signs[id-1]));
 document.body.append(scene);
 // Keep the moving strip out of the title and controls on short screens.
 const heading=document.querySelector('.start-center,.splash-center,h1');
 const roof=document.querySelector('.start-top-row,.splash-top');
 const top=Math.max(44,Math.ceil(roof?.getBoundingClientRect().bottom||0)+4);
 const space=(heading?.getBoundingClientRect().top||0)-top-6;
 if(space<54){scene.remove();return}
 scene.style.top=top+'px';
 scene.style.padding='0 0 3px';
 scene.style.fontSize='13px';
 const art=scene.firstChild;
 art.style.marginBottom='3px';
 art.style.height=Math.min(100,Math.max(0,space-scene.offsetHeight+art.offsetHeight))+'px';
 art.style.objectFit='cover';
 const c=scene.firstChild.getContext('2d'),start=performance.now();
 const stop=()=>{scene.remove();for(const e of ['pointerdown','keydown','pagehide'])window.removeEventListener(e,stop,true)};
 for(const e of ['pointerdown','keydown','pagehide'])window.addEventListener(e,stop,true);
 let last=-100;
 function draw(now){
   if(!scene.isConnected)return;
   const p=(now-start)/2800;
   if(p>=1||window.Malam?.active){stop();return}
   requestAnimationFrame(draw);if(now-last<55)return;last=now;
   scene.style.opacity=Math.min(1,p*8,(1-p)*5);
   const tint=tones[id-1],dir=id%2?1:-1;
   const sky=c.createRadialGradient(190,52,0,190,52,178);
   sky.addColorStop(0,tint);sky.addColorStop(1,'#050506');
   c.fillStyle=sky;c.fillRect(0,0,384,98);
   c.save();c.translate(192+dir*(80-100*p),26-85*p);c.scale(1.8+p*2,1.8+p*2);
   model(c,id,p*3,dir*(p>.58?-1:1),0);c.restore();
   c.fillStyle='#060607';
   for(let j=-1;j<=7;j++)c.fillRect(j*70+dir*52*p,0,14+Math.sin(id*j)*12,98);
   for(let j=0;j<98;j+=3){c.fillStyle='#04050558';c.fillRect(0,j,384,1)}
   c.fillStyle=tint;c.font='12px monospace';c.fillText(String(id).padStart(2,'0')+' / '+names[id-1].toUpperCase(),12,88);
 }
 requestAnimationFrame(draw);
}
window.Patrol={hub,model,day,chosen,stamp,stats,fmt,names,signs,opening};
})();
