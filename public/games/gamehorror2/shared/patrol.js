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
const faces=['','kuntilanak','pocong','kuntilanak','pocong','old_woman','old_woman','corpse','suster','corpse','old_woman','corpse','kuntilanak','kuntilanak','kuntilanak','kuntilanak','boneka'];
// Phase is measured in strides, not rendered frames. The stance foot remains
// on the ground until the opposite heel touches. Torso lags the planted hip.
function model(g,id,t,look,mode,duel=false,loop=false){
 const tint=tones[id-1], cloth=id===2, small=id===16;
 const still=window.NightOptions?.still||matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(still)t=.6;
 const cadence=[0,1.3,1.86,1.55,1.1,1.43,.92,1.73,1.96,1.15,1.06,1.95,1.21,1.04,1.38,1.63,2.15][id];
 const phase=loop?t*(cadence>1.5?4:2)*Math.PI/5.4:t*cadence;
 const stride=Math.sin(phase),lift=Math.cos(phase),load=stride*stride;
 // The wrapped figure lands on both feet, with a short compression before takeoff.
 const hop=Math.max(0,(Math.abs(lift)-.43)/.57);
 const sway=cloth?0:-lift*(small?2.65:2.1),bob=cloth?1.6*load-6*hop:load*2.4;
 const uniform=[4,7,8,11].includes(id);
 const reach=Math.max(0,Math.min(1,(t-1.05)/.8))*Math.max(0,Math.min(1,(4.6-t)/1.3));
 const intent=reach*reach*(3-2*reach);
 function line(x,y,a,b,w,c){g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
 function oval(x,y,w,h,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,0,0,7);g.fill()}
 const coat=['','#544e4b','#968b73','#273739','#39423c','#502e23','#584353','#565749','#8c918a','#474c50','#382720','#27303a','#2c4248','#7f4f27','#444634','#614637','#782129'][id];
 function limb(x,y,a,b,w,sleeve=false){
   const length=Math.hypot(a-x,b-y);
   g.save();g.translate(x,y);g.rotate(Math.atan2(x-a,b-y));
   const material=g.createLinearGradient(-w*.62,0,w*.48,0);
   material.addColorStop(0,'#0b0a0c');material.addColorStop(.14,sleeve?coat:'#67605b');
   material.addColorStop(.37,sleeve?'#302e30':'#453a36');material.addColorStop(1,'#0c090b');
   g.fillStyle=material;
   g.beginPath();g.moveTo(-w*.46,-1);g.quadraticCurveTo(0,-w*.8,w*.46,-1);
   g.bezierCurveTo(w*.7,length*.32,w*.33,length*.67,w*.35,length+2);
   g.lineTo(-w*.36,length+2);g.quadraticCurveTo(-w*.69,length*.36,-w*.46,-1);g.fill();
   if(sleeve)for(let j=0;j<4;j++){
     const v=length-1-j*2.1;
     line(-w*.37,v,w*.23,v+(j%2?1:-2),.67,j%2?'#06060999':'#c3b5a440');
   }
   g.restore();
 }
 g.save();g.lineCap='round';
 if(mode===1){g.translate(14,34);g.rotate(-.66)}
 if(mode===2){g.translate(0,98);g.rotate(Math.PI)}
 oval(0,137,23+hop*2,3,cloth&&hop>.25?'#01010352':'#01010385');
 // Pelvis, knees and ankles. The fifth guest's toes face backward.
 for(const d of [-1,1]){
   const swing=cloth?0:Math.max(0,lift*d),step=cloth?0:d*stride;
   const air=cloth?6*hop:swing*swing*(small?5:id===9?3:7)*(1-.35*step);
   const ankle=d*((cloth?4:7)+1.35*swing*swing),ground=137+step*2.4,y=ground-4-air;
   const hx=sway+d*6,hy=76+bob,dx=ankle-hx,dy=y-hy;
   // Project the bend toward the lens. The shin shortens most during toe-off.
   const bend=Math.sqrt(Math.max(0,30*30-(dx*dx+dy*dy)*.25));
   const knee=hx+dx*.5+d*bend*(.09+.15*swing),ky=hy+dy*.5-1.6*step-3*swing;
   oval(ankle,ground,7-air*.4,1.9,air>1?'#02020459':'#020204ce');
   limb(hx,hy,knee,ky,13,true);
   limb(knee,ky,ankle,y,uniform&&id!==8?10:7.7,uniform||id===15);
   g.save();g.translate(ankle,y);g.scale((id===5?-d:d)*(1+step*.09),1);
   g.rotate(-.52*step*swing);
   g.fillStyle=uniform?'#121113':'#302421';
   g.beginPath();g.moveTo(-3,-3);g.lineTo(2,-2);g.bezierCurveTo(3,1,9,-1,8,4);
   g.lineTo(-3,4);g.closePath();g.fill();
   line(-2,3.6,7,3.6,.85,'#080709');line(2,.4,6,1,.61,tint);
   if(uniform){line(-2,-1,2,-.4,.6,'#a5a09585');line(-2,-2.5,2,-2,.55,'#aba49c64')}
   if(id===7&&d===1)line(-2,-3,5,1,1,'#c2c1ad');
   g.restore();
 }
 g.translate(sway,bob);
 // Rotate the chest about the waist and let the hips lead the turn.
 const twist=cloth?0:Math.sin(phase-.37)*.042+look*intent*.054;
 g.transform(1-.55*twist*twist,twist*.37,-twist,1,76*twist,0);
 const shoulder=small?13:[4,7,11,15].includes(id)?21:id===9?14:17;
 const mantle=g.createLinearGradient(-shoulder,0,shoulder,0);
 mantle.addColorStop(0,'#100e11');mantle.addColorStop(.21,coat);
 mantle.addColorStop(.56,small?'#391417':'#262428');mantle.addColorStop(.9,'#09080a');mantle.addColorStop(1,'#383332');
 const hem=[0,115,126,92,80,121,107,86,99,112,102,80,105,125,96,84,94][id];
 const skirt=hem>90,flare=cloth?12:skirt?22:16;
 limb(0,22,sway,40,13);
 g.fillStyle=mantle;g.beginPath();g.moveTo(-6,31);
 g.quadraticCurveTo(-shoulder-5,33,-shoulder,48);
 g.bezierCurveTo(-13,65,-15,76,-flare-stride*3,hem);
 for(let i=-flare;i<flare;i+=3)g.lineTo(i-stride*3,hem+Math.sin(i*4+id)*(skirt?2:.45));
 g.bezierCurveTo(14,72,shoulder,54,shoulder,42);g.quadraticCurveTo(shoulder,34,6,31);g.fill();
 g.save();g.clip();
 for(let i=-15;i<=15;i+=2){
   g.beginPath();g.moveTo(i,37+Math.sin(i)*4);
   g.bezierCurveTo(i*1.34+3,54,i*.41+lift*4,64,i*flare/14-stride*3,hem+Math.cos(i)*3);
   g.strokeStyle=i%3?'#0000004f':'#d9c9b52b';g.lineWidth=.45+Math.abs(Math.sin(i));g.stroke();
 }
 for(let i=0;i<22;i++){
   const x=Math.sin(i*18+id)*15,y=42+(hem-42)*(i*13%23)/23;
   line(x,y,x-stride,y+2+i%8,.6+i%3,'#0a070828');
 }
 g.restore();
 if(id===1||id===9||id===13){
   for(let i=0;i<6;i++)line(-15,40+i*5,15,59+i*6,.8,i%2?'#1a1618':'#90836e');
 }
 if(id===3||id===14||id===7){
   line(-16,36,14,75,id===14?6:3,'#141316');line(-17,36,13,75,.55,'#676266');
   g.fillStyle='#857462';g.fillRect(10,71,6,4);g.fillStyle='#242122';g.fillRect(11,72,4,2);
 }
 if(id===12||id===15){
   line(-10,35,-6,54,1.5,tint);line(10,35,6,54,1.5,tint);
   g.fillStyle=mantle;g.fillRect(-10,53,21,31);line(-9,53,10,53,1,tint);
   line(-7,66,7,66,.8,tint);line(-7,66,-7,73,.6,'#201915');line(-7,73,7,73,.6,'#201915');
   if(id===12){line(4,64,4,54,1.5,'#807c6d');oval(4,53,2,3,'#201a16')}
 }
 if(id===16||id===5||id===10)for(let j=0;j<32;j++){
   const y=51+j*1.5;oval(Math.sin(j*4)*12,y,.7,1.4,j%2?'#201416':tint+'99');
 }
 if(uniform){
   line(-11,35,-1,48,3,'#85847b');line(11,35,-1,48,3,'#454944');
   line(-1,48,0,80,1,'#111215');line(4,50,12,50,2.3,tint);
   for(let j=0;j<4;j++)oval(-1,52+j*7,.9,.85,'#b1a584');
 }
 if(cloth){
   for(let j=0;j<12;j++)line(-13,43+j*6,13,46+j*6,.8,'#b2a68a44');
   line(-15,70,14,68,3,'#14110f');line(-15,114,14,116,2,'#171512');
 }else for(const d of [-1,1]){
   // Hand targets in shoulder space. The ticket, spool and broadcast mic
   // stay in the same hand even as the eyes follow the player across it.
   const prop=[3,6,7,11,12,15,16].includes(id)&&d===(id===6||id===12?-1:1);
   const swing=d*Math.sin(phase-.33);
   const reachSide=prop?.48+.52*intent:intent*(.55+.45*d*look);
   const liftArm=reachSide*[0,1,0,1,.78,.52,.94,.72,1,.89,.63,1,1,.92,.84,.9,1][id];
   const ex=d*(shoulder+3+liftArm*(prop?-1:5)),ey=62+3*swing-7*liftArm;
   const bend=liftArm*[0,1.42,0,2.55,1.96,1.24,2.43,1.69,2.08,2.38,2.68,1.76,2.96,2.78,1.23,1.92,2.27][id];
   const inward=prop||[4,9,10,13].includes(id);
   const wx=d*(17+4*swing*(1-liftArm)+liftArm*(inward?-10:12)),wy=ey+Math.cos(bend)*(20+2*swing);
   limb(d*shoulder*.85,40+d*stride*2,ex,ey,10.5,true);
   limb(ex,ey,wx,wy,7.4,uniform||id===3||id===6);oval(wx,wy,3.3,4.4,'#6d5c51');
   if(id===8&&d===1)line(wx-3,wy-3,wx+3,wy-2,2,'#ddd8be');
   if(prop){
     g.save();g.translate(wx,wy);g.rotate(.12*swing);
     if(id===3||id===12)g.translate(-d*3,-5);
     if(id===3){
       g.fillStyle='#111215';g.fillRect(-4,-13,8,15);g.fillStyle='#749b99';g.fillRect(-3,-12,6,10);
       line(-2,-9,1,-9,.7,'#c0e1de');line(-2,-7,2,-7,.6,'#20373b');
     }else if(id===6||id===16){
       line(0,-8,0,4,4,'#691219');line(-3,-7,3,-7,1.2,'#b59c77');
       g.strokeStyle='#a63c34';g.lineWidth=.66;g.beginPath();g.moveTo(0,-4);
       g.quadraticCurveTo(-wx,36+swing*6,d*12-wx,71-wy);g.stroke();
     }else if(id===12){
       line(0,4,0,-10,3,'#16151b');oval(0,-11,3.8,5,'#201e20');
       for(let j=-14;j<-8;j+=1.5)line(-2,j,2,j,.55,'#9ba6a4');
     }else{
       const tape=id===7,len=tape?33:id===15?19:12;
       g.rotate(-.21*swing);g.fillStyle=tape?'#b19752':'#c7b893';g.fillRect(-2,-4,tape?3:8,len);
       for(let j=0;j<len-2;j+=2)line(-2,j-3,tape?0:4-j%3,j-3,.54,'#4f382b');
       if(id===11)oval(2,4,1.3,1.3,'#18151a');
     }
     g.restore();
   }
   g.save();g.translate(wx,wy);g.rotate(d*(.16-.12*swing+bend*(prop?.55:inward?.92:-.81)));
   g.scale(d*.235,.27);window.HorrorArtisanal?.grip(g,prop?1:.85-.48*liftArm,small);g.restore();
   if(id===15)line(wx+d,wy+4,wx+d,wy+7,1,'#15110e');
 }
 // Look before the shoulders turn. Keep the eyes readable in the seal puzzle.
 g.translate(look*1.7-sway*.5-28*twist,21-bob*(cloth?.16:.6));g.rotate((id===14?.36:.07)*Math.cos(phase*(loop?1:.55))+.1*look-twist*.55);
 if(!duel)g.scale(small?.86:.68,small?.86:.68);
 const face=window.HorrorArtisanal?.bakePortrait(faces[id],0,{w:96,h:120,place:id});
 const w=small?51:cloth?44:41;
 if(face)g.drawImage(face,-w/2,-w*.53,w,w*1.25);
 if(duel){
   line(-11,0,11,0,5.8,'#170f0f');
   for(const d of [-1,1]){
     oval(d*5.5,0,5,2.8,'#0c0909');oval(d*5.5,0,4,1.8,'#ccbea1');
     oval(d*5.5+look*2,0,1.65,1.9,'#0b0908');oval(d*5.5+look*2-.4,-.45,.37,.38,'#fff');
   }
 }
 if(id===11||id===4){
   oval(0,-14,16,5,'#1e2225');line(-12,-12,13,-12,1.5,tint);oval(1,-10,14,1.9,'#09090b');
   oval(0,-14,2,1.6,'#aa9060');
 }
 if(id===7){oval(0,-13,15,7,'#413e32');line(-16,-10,16,-10,2,'#786b4d');oval(-4,-12,2,2,'#c2ae76')}
 if(id===10){g.fillStyle='#aa9069';g.fillRect(-4,9,7,6);line(-4,9,3,15,.6,'#4c3726')}
 g.restore();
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
 <button type="button" id="last-print" hidden>Buka kenang-kenangan</button>
 <div id="duel" hidden><p id="law"></p><button data-side="-1">Kiri</button> <button data-side="1">Kanan</button></div>
 <output aria-live="polite"></output><p id="hall"></p>`);
 const $=sel=>box.querySelector(sel),pick=$('select'),g=$('canvas').getContext('2d');
 chapters.forEach(([name],i)=>pick.add(new Option((i+1)+' · '+name,i+1)));
 let n=1,look=1,round=0,reversed=false,answer=0,previous=0;
 function portrait(){
   g.clearRect(0,0,240,260);g.save();
   if($('#duel').hidden){g.translate(120,13);g.scale(1.72,1.72)}
   else{g.translate(120,5);g.scale(4.7,4.7)}
   model(g,n,round*.5,look,0,!$('#duel').hidden);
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
   const print=$('#last-print'),run=r.lastVictory;
   print.hidden=!(run?.won&&run.id===n&&window.HorrorShare?.openPrint);
   if(!print.hidden){
     print.textContent='Buka kenang-kenangan · '+fmt(run.time);
     print.onclick=()=>window.HorrorShare.openPrint(run,print);
   }
   $('figcaption').textContent=(known?names[n-1]+' · '+signs[n-1]:'Temui penampakan atau selesaikan satu sesi.')+' '+(r.wins||0)+' menang, '+(r.losses||0)+' kalah.'+(r.best?' Tercepat '+fmt(r.best)+'.':'')+(r.rare?' Jejak langka.':'');
   if(r.losses){
     const tip=document.createElement('strong');tip.textContent=retryClues[n-1];
     $('figcaption').append(document.createElement('br'),tip);
   }
   if(r.wins){
     const echoes=[
       'Ibu kos mengganti seprai. Bekas badan di kasur sebelah masih hangat.',
       'Dimas sudah pindah. Tiap malam Jumat, kamar 05 masih beli token dua puluh ribu.',
       'Di grup lama, Sari sedang mengetik. Nomornya sudah setahun hangus.',
       'Pak Agus mencabut kamera ketujuh. Di monitor, tangannya masih meraih kabel.',
       '“Mbak, tadi lewat sini, kan?” Tukang tambal ban itu nunjuk ke dua arah.',
       'Ibu membongkar sarung bantal. Ada benang hitam sepanjang rambut Nisa.',
       'Catatan Pak Idris berakhir di anak tangga ke-31. Kemarin kami hitung cuma tiga puluh.',
       'Bayu menyimpan gelang pasien di saku. Jam besuk berikutnya, namanya tercetak di situ.',
       'Bu Ratih minta gembok baru. Kunci yang lama ditemukan di bawah lidah jenazah.',
       'Pagi tadi Damar menyapu kolong meja. Satu bilah bambu masih berdiri tegak.',
       'Di saku Pak Yus ada karcis pulang. Tanggalnya sama dengan hari rel itu dibongkar.',
       'Bu Retno kirim kaset kosong. Kalau diputar di mobil, ada yang membacakan pelat nomormu.',
       'Sari menghitung bekas lelehan di lantai. “Kita bawa lilin sebanyak ini, ya?”',
       'Mas Aji mencuci jok belakang dua kali. Bekas telapak itu muncul lagi waktu direm.',
       'Pak Slamet mencoret satu bon. Dari bawah gerobak, ada yang minta tambah es.',
       '“Kak, aku udah keluar.” Suara Ningsih datang dari dua lemari.'
     ];
     const line=document.createElement('em');line.textContent=echoes[n-1];
     $('figcaption').append(document.createElement('br'),line);
   }
   if(r.longest)$('figcaption').append(' Rentetan terbaik '+r.longest+' kali menang.');
   const tiers={easy:'Mudah',normal:'Normal',hard:'Sulit',nightmare:'Mimpi buruk'};
   for(const [route,time] of Object.entries(r.records||{})){
     const [tier,...modes]=route.split('.');
     if(!tiers[tier]||!Number.isFinite(time))continue;
     $('figcaption').append(document.createElement('br'),tiers[tier]+(modes.includes('cut')?' CUT':'')+(modes.includes('plus')?' NG+':'')+(modes.includes('titipan')?' · Titipan':'')+' · '+fmt(time));
   }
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
const retryClues=[
 'Saat tangan mundur, pejam sampai klik.',
 'Dengar langkah ganda? Diam di gelap.',
 'Kunci fokus dulu. Kilat jadi lebih hemat.',
 'Pantau sosok putih sebelum menyorot.',
 'Berhenti. Pancing kepala ke kanan dengan senter.',
 'Gerakkan jari sehabis mengembuskan napas.',
 'Tahan napas untuk menggulirkan batu.',
 'Tirai berdesir? Tautkan sebentar, lalu lepas.',
 'Tahan gagang saat laci membentur.',
 'Satu garam bisa membalik taruhan.',
 'Tutup kaca. Tandai sebelum embun hilang.',
 'Tahan jarum di tengah sampai gema terpisah.',
 'Jaga sumbu selagi temanmu berdoa.',
 'Lampu dekat. Balas klakson truk sekali.',
 'Angkat ceret tepat di tengah pita.',
 'Cabut ganjal, lalu tinggalkan ruangan.'
];
function opening(id,lost){
 // These titles already stage the encounter in their own live scene.
 if((id===14||id===15)&&document.body.classList.contains('night-wide'))return;
 // The portrait is optional. A short viewport needs all its space for
 // the title and the difficulty selector, including during font loading.
 if(innerHeight<512)return;
 if(matchMedia('(prefers-reduced-motion: reduce)').matches||window.NightOptions?.gentle||window.NightOptions?.still)return;
 const scene=document.createElement('aside');
 scene.setAttribute('aria-hidden','true');
 scene.style.cssText='position:fixed;top:12%;left:50%;width:min(90vw,420px);transform:translateX(-50%);z-index:80;background:#070708f5;color:#eee2cb;text-align:center;pointer-events:none;box-shadow:0 0 45px #050404e8;padding:8px 0 15px;font:italic 15px/1.4 Georgia;letter-spacing:0;text-transform:none';
 scene.innerHTML='<canvas width="384" height="98" style="display:block;width:100%;height:auto;position:static;transform:none;margin-bottom:10px"></canvas>';
 const who=document.createElement('span');
 who.textContent=String(id).padStart(2,'0')+'  /  '+names[id-1];
 who.style.cssText='position:absolute;top:4px;left:7px;text-align:left;background:#050506b8;padding:3px 6px;color:#e0d1b9;font:11px/1.25 monospace;letter-spacing:.04em';
 scene.append(who,document.createTextNode(lost?retryClues[id-1]:signs[id-1]));
 document.body.append(scene);
 // Keep the moving strip out of the title and controls on short screens.
 const headings=Array.from(document.querySelectorAll('.start-center,.splash-center,h1,.start-title,.splash-title'));
 const titleTop=()=>Math.min(innerHeight,...headings.map(node=>node.getBoundingClientRect()).filter(r=>r.width&&r.height).map(r=>r.top));
 if(!headings.length){scene.remove();return}
 const roof=document.querySelector('.start-top-row,.splash-top');
 const top=Math.max(44,Math.ceil(roof?.getBoundingClientRect().bottom||0)+4);
 const space=titleTop()-top-10;
 if(space<54){scene.remove();return}
 scene.style.top=top+'px';
 scene.style.padding='0 0 3px';
 scene.style.fontSize='13px';
 const art=scene.firstChild;
 art.style.marginBottom='3px';
 const height=Math.floor(Math.min(100,space-scene.offsetHeight+art.offsetHeight-2));
 if(height<34){scene.remove();return}
 art.style.height=height+'px';
 const w=art.width=Math.round(art.clientWidth*110/height);
 art.height=110;
 const c=scene.firstChild.getContext('2d'),start=performance.now();
 const interrupts=['pointerdown','keydown','pagehide','resize'];
 const stop=()=>{scene.remove();for(const e of interrupts)window.removeEventListener(e,stop,true)};
 for(const e of interrupts)window.addEventListener(e,stop,true);
 let last=-100;
 function draw(now){
   if(!scene.isConnected)return;
   const p=Math.max(0,(now-start)/(lost?4600:3400));
   if(p>=1||window.Malam?.active||scene.getBoundingClientRect().bottom+5>titleTop()){stop();return}
   requestAnimationFrame(draw);if(now-last<55)return;last=now;
   scene.style.opacity=Math.min(1,p*8,(1-p)*5);
   const tint=tones[id-1],dir=id%2?1:-1;
   const approach=p*p*(3-2*p),scale=1.13+approach*2.75;
   const x=w*(.73-.17*approach)+Math.sin(8*p)*8;
   const sky=c.createRadialGradient(w*.68,49,4,w*.68,49,w*.39);
   sky.addColorStop(0,tint);sky.addColorStop(.43,tint+'7a');sky.addColorStop(1,'#060709');
   c.fillStyle='#040507';c.fillRect(0,0,w,110);c.fillStyle=sky;c.fillRect(0,0,w,110);
   c.save();c.translate(x,42-scale*19);c.scale(scale,scale);
   model(c,id,p*5,dir*Math.tanh((p-.58)*12),0);c.restore();
   // The foreground belongs to the location. Hold back the full face until
   // the last moment so the first encounter still has something to reveal.
   function strip(a,b,u,v,size,color){
     c.lineWidth=size;c.strokeStyle=color;c.beginPath();c.moveTo(a,b);c.lineTo(u,v);c.stroke();
   }
   const black='#060709',drift=dir*19*Math.sin(3*p);
   c.fillStyle='#0706066b';c.fillRect(0,0,w,110);
   if([1,6,9,14].includes(id)){
     const gap=12+Math.sin(p*Math.PI)*(id===9?20:31);
     c.fillStyle=black;
     if(id===1){
       c.fillRect(0,0,x-gap,110);c.fillRect(x+gap,0,w,110);
       for(const v of [x-gap,x+gap])strip(v,0,v,110,2,tint+'88');
     }else{
       c.fillRect(0,0,w,46-gap);c.fillRect(0,46+gap,w,110);
       for(const v of [46-gap,46+gap])strip(0,v,w,v,2,tint+'88');
       if(id===14)for(let j=0;j<26;j++){
         const a=(j*91+74*p)%w,b=4+(j*97+93*p)%86;strip(a,b,a+4,b+18,1,'#efeabd4d');
       }
     }
   }else if([3,4,12].includes(id)){
     c.fillStyle='#03030488';for(let j=0;j<110;j+=3)c.fillRect(0,j,w,1);
     c.fillStyle='#bde4dc24';c.fillRect(0,Math.floor(p*234)%110,w,5);
     if(id===12){
       for(let j=0;j<w;j+=5){
         const wave=10*Math.sin(j/23+p*6)*Math.sin(j/4-p*8);
         strip(j,92-wave,j,92+wave,2,tint);
       }
     }else{
       c.fillStyle='#cc533b';c.fillRect(w-43,9,6,6);
       c.font='12px monospace';c.fillText(id===3?'01':'07',w-29,16);
       if(id===3)for(let j=0;j<6;j++)strip(w*.82,82,w*.82+152*Math.cos(j),82+152*Math.sin(j),1,'#dad3c452');
     }
   }else if([2,5,7,8,11].includes(id)){
     for(let j=-1;j<w/58+1;j++){
       const a=j*58+drift;
       if(id===7){
         strip(a,-10,a+85,120,3,black);strip(a+85,-10,a,120,3,black);
       }else if(id===11){
         strip(a+15,0,a,37,6,black);
         c.beginPath();c.arc(a,50,15,0,7);c.lineWidth=4;c.strokeStyle=black;c.stroke();
       }else if(id===8){
         const shade=c.createLinearGradient(a,0,a+58,0);
         shade.addColorStop(0,'#030b0acd');shade.addColorStop(.4,'#64918332');shade.addColorStop(1,'#0a111599');
         c.fillStyle=shade;c.fillRect(a,0,58,110);
       }else strip(a,0,a+(id===2?27:0),110,id===2?6:13,black);
     }
   }else{
     for(let j=0;j<8;j++){
       const u=j*w/8+drift;
       if(id===16)strip(u,-1,x+(j-4)*18,86,1,'#b37b6399');
       else{
         const h=83+14*Math.sin(j*75);
         strip(u,h,u,110,12,black);
         c.fillStyle='#e0a465';c.beginPath();c.ellipse(u,h-6,2,7+2*Math.sin(22*p+j),.15,0,7);c.fill();
       }
     }
   }
   const shade=c.createLinearGradient(0,0,w,0);
   shade.addColorStop(0,'#060608');shade.addColorStop(.46,'#04040666');shade.addColorStop(.68,'#04040600');shade.addColorStop(1,'#060608');
   c.fillStyle=shade;c.fillRect(0,0,w,110);
 }
 requestAnimationFrame(draw);
}
window.Patrol={hub,model,day,chosen,stamp,stats,fmt,names,signs,opening,retryClues};
})();
