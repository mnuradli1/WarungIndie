/* Postcards earned in the sixteen stories. This file and the cover painter
   are requested on the first print, never along the gameplay render path. */
(()=>{
'use strict';
const directory=new URL('../',document.currentScript.src);
const folders=[
 '01-kamar-07-ketindihan','02-kosan-meteran-mati','03-hp-hilang-kamar-07','04-cctv-pos-ronda',
 '05-gang-buntu-0200','06-ketindihan-0230','07-gema-bunker-belanda','08-sightjack-bangsal-13',
 '09-shift-kamar-jenazah','10-meja-jelangkung-lilin','11-kereta-terakhir-06','12-siaran-996fm-malam',
 '13-lingkaran-lilin-coop','14-alas-roban-0100','15-angkringan-0200','16-petak-umpet-boneka'
];
function continuation(run){
 const path=window.NightPassage?.(run.id);
 if(!run.won||!path)return null;
 if(window.parent!==window){
   if(document.documentElement.dataset.wiNight!=='active')return null;
   // Only an explicit click on a won card invites the partner game.
   // A normal catalog visit must not carry the item automatically.
   return {...path,href:'/g/'+folders[path.to-1].slice(3)+'/',store:true,send(){
     try{sessionStorage.setItem('malam.transfer',JSON.stringify({
       from:run.id,to:path.to,level:run.route.split('.')[0],at:Date.now()
     }))}catch{}
   }};
 }
 const url=new URL(folders[path.to-1]+'/index.html',directory);
 // A different chapter may not have unlocked CUT or NG+. Never transfer a
 // daily attempt, a forced puzzle or unrecognised query parameters to it.
 const prefs=new URLSearchParams(location.search);
 const level=document.getElementById('challenge')?.value||run.route.split('.')[0];
 if(['nightmare','hard','easy'].includes(level))url.searchParams.set('level',level);
 if(window.NightOptions?.gentle)url.searchParams.set('gentle','1');
 const quality=document.getElementById('quality')?.value||prefs.get('fps');
 if(quality&&quality!=='auto')url.searchParams.set('fps',quality);
 if(prefs.get('journal')==='silent'||document.getElementById('silent-notes')?.checked)url.searchParams.set('journal','silent');
 url.searchParams.set('titipan',run.id);
 return {...path,href:url.href};
}
const items=[
 // Prop, line found on its reverse, ink, screen-printed seal in an 80x80 box.
 ['KUNCI CADANGAN','“Ras, ini kunci yang kamu titip kemarin.” Di ringnya ada sehelai rambut yang masih tumbuh.','#e0ad71',
  'M33 14 a14 14 0 1 0 .1 0 M33 24 a4 4 0 1 0 .1 0 M30 42v27h8v-6h7v-7h-7V42 M48 24l12 4 7 18-15 6-6-18z'],
 ['STRUK TOKEN','Nomor pelanggan di struk ini sama dengan nomor di nisan Bapak. Sisa listriknya bertambah sejak subuh.','#becf89',
  'M14 10H66V70H14Z M21 19H59V35H21Z M30 20V34M40 20V34M50 20V34 M44 41L31 54H41L36 65 51 50H40Z'],
 ['KARTU SIM','Ada satu kontak baru di kartu lama. Namanya “Aku, kalau sudah sampai”. Panggilannya masih tersambung.','#93d4c6',
  'M18 8H47L63 24V71H18Z M27 31H54V60H27Z M27 40H54M27 50H54M40 31V40M36 50V60 M29 19H39'],
 ['BUKTI SERAH TERIMA','Pak Agus, tolong cek rekaman jam tujuh. Yang gantiin saya tadi pakai baju saya. Saya belum pulang.','#80d39d',
  'M10 16H50L65 28V47H10Z M65 30L74 23V51L65 43 M21 47V57H44V47M32 57V68M15 68H49M20 26H38'],
 ['POTONGAN PETA','Di belakang papan nama gang ada gambar jalan pulang. Setiap digeser ke arah lampu, rumahku pindah satu pintu.','#e7af78',
  'M9 20L30 10 50 20 71 10V60L50 70 30 60 9 70Z M30 10V60M50 20V70M17 48L35 31 44 42 63 27 M58 23L67 31M58 31L67 23'],
 ['SARUNG BANTAL','Ibu memintaku mencuci sarung bantal dua kali. Katanya bekas kepala yang kedua belum hilang.','#cb9cb5',
  'M7 40Q40 4 73 40Q40 76 7 40Z M40 28a12 12 0 1 1-.1 0 M40 35a5 5 0 1 1-.1 0 M22 54L17 63M40 58V68M58 54L63 63'],
 ['DENAH VENTILASI','Di tembok, Pak Idris menulis “jangan balas”. Di punggung kertas timbul dua bekas ketukan dari bawah.','#97cfb2',
  'M40 7V72M7 40H73M40 14a26 26 0 1 0 .1 0M40 24a16 16 0 1 0 .1 0 M40 40L59 22M49 27L59 22 54 32'],
 ['GELANG PASIEN','Gelang ini bertuliskan namaku. Jam masuknya baru nanti malam. Nama perawatnya sudah dicoret pakai kuku.','#a7cdda',
  'M8 28H72V53H8Z M21 28Q25 5 40 5Q55 5 59 28M21 53Q25 75 40 75Q55 75 59 53 M33 40H47M40 33V47M16 35V45M63 35V45'],
 ['LABEL KAKI','Tinta spidolnya luntur kena embun. Waktu kering, tulisan di label tinggal satu kata. “Geser.”','#a8c5db',
  'M15 26L33 9H64V71H15Z M36 21a4 4 0 1 0 .1 0 M36 24Q7 17 9 7Q10 2 35 23 M24 41H55M24 50H55M24 59H40'],
 ['BILAH BAMBU','Ujung bambunya patah di meja. Tadi pagi ada yang mengembalikan potongannya lewat celah bawah pintu.','#e6ac69',
  'M39 9a9 10 0 1 0 .1 0 M39 29L42 69M11 33L69 29M26 34L19 60 62 58 52 31 M30 44H51M31 49H50'],
 ['KARCIS SEARAH','“Turunnya di mana, Bu?” Kondektur menunggu jawabanku. Sejak kemarin pagi dia berdiri di depan pagar.','#e6be81',
  'M8 17H72V33Q59 40 72 47V63H8V47Q21 40 8 33Z M50 18V24M50 30V36M50 42V48M50 54V62 M22 31H40M22 40H40M22 49H32'],
 ['PITA CADANGAN','Di ujung pita ada suara kursi digeser. Baru setelah itu kedengaran suaraku, minta tolong dari luar studio.','#e5a667',
  'M7 16H73V64H7Z M16 26H64V47H16Z M27 31a6 6 0 1 0 .1 0 M53 31a6 6 0 1 0 .1 0 M20 64L25 54H55L60 64'],
 ['SUMBU SISA','Waktu kami bagi-bagi sisa lilin, ada satu tangan yang minta bagian. Tak satu pun dari kami berani menghitung ulang.','#f5b669',
  'M11 67H69M16 67V40H28V67M34 67V28H46V67M52 67V40H64V67M22 36Q12 33 23 21Q30 33 22 36M40 23Q30 19 41 6Q50 19 40 23M58 36Q48 33 59 21Q68 33 58 36'],
 ['NOTA BENGKEL','Bengkel menagih ongkos pasang sabuk pengaman belakang. Kata montirnya, yang pesan tadi duduk di situ.','#d5b781',
  'M10 19H70L74 50H6Z M40 10V19M15 45L32 26M25 45L42 26 M43 42Q51 29 59 42M52 50V62H66M60 61L67 68'],
 ['BON WARUNG','Di balik bon ada tulisan tanganku. “Besok jangan buka. Kalau lupa, baca ini lagi sebelum menyalakan arang.”','#e7a461',
  'M12 32H56V49Q55 61 40 61H28Q13 61 12 49Z M56 37Q78 31 66 49L55 52M8 68H68 M26 26C17 20 33 14 26 8M40 26C31 20 47 14 40 8'],
 ['KANCING MATA','Ningsih menyelipkan kancing ke saku bajuku. “Kalau dia nanya, bilang aku masih merem, ya.”','#cea3a0',
  'M40 10a30 30 0 1 0 .1 0 M40 16a24 24 0 1 0 .1 0 M30 30L50 50M30 50L50 30 M50 50 Q66 45 67 59T75 72']
];
function tier(route){
 const [level,...modes]=route.split('.');
 return ({easy:'MUDAH',normal:'NORMAL',hard:'SULIT',nightmare:'MIMPI BURUK'}[level]||'NORMAL')+
     (modes.includes('plus')?' +':'')+(modes.includes('cut')?' / CUT':'')+(modes.includes('titipan')?' / TITIPAN':'');
}
function render(run){
 const {id,won,time,best,route}=run;
 const [item,after,foil,mark]=items[id-1],color=won?foil:'#d78671';
 const clue=won?after:Patrol.retryClues[id-1];
 const code=String(id).padStart(2,'0');
 const c=document.createElement('canvas');c.width=720;c.height=1280;
 const g=c.getContext('2d'),ink='#1a1614',paper='#ddd3b9';
 let seed=id*57+time;
 function random(){return (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296}
 function rect(x,y,w,h,q){g.fillStyle=q;g.fillRect(x,y,w,h)}
 function dot(x,y,r,q){g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=q;g.fill()}
 function word(s,x,y,font,q,width=608,side='left'){
   g.textAlign=side;g.fillStyle=q;g.font=font;g.fillText(s,x,y,width);
 }
 function lines(s,y,font,q,h,max,width=590){
   let line='',i=0;
   g.font=font;
   for(const w of s.split(/\s+/)){
     if(line&&g.measureText(line+' '+w).width>width&&i+1<max){
       word(line,57,y+h*i++,font,q,width);line='';
     }
     line+=(line?' ':'')+w;
   }
   word(line,57,y+h*i,font,q,width);
 }
 // The cover is its own offscreen painting. No names, chat history, webcam
 // frames or other screenshots are collected from play.
 const scene=document.createElement('canvas');scene.dataset.scene=id;
 scene.width=1440;scene.height=630;NightCovers.paint(scene);
 rect(0,0,720,1280,'#090a0b');
 g.save();g.beginPath();g.rect(0,0,720,690);g.clip();
 const focus=[.51,.55,.50,.56,.49,.56,.56,.60,.52,.5,.56,.5,.51,.52,.55,.52][id-1];
 const w=1578;
 g.drawImage(scene,360-w*focus,0,w,690);
 // The creature is drawn from the same pose rig used in the field guide.
 if(!window.NightOptions?.gentle){
   g.save();
   const left=[1,3,6,9,12,14,16].includes(id);
   g.translate(left?170:550,won?142:56);
   const k=won?3.75:6.15;g.scale(k,k);
   g.globalAlpha=won?.82:.99;
   Patrol.model(g,id,won?1.05:2.6,left?1:-1,0);
   g.restore();
 }
 const wash=g.createLinearGradient(0,0,0,692);
 wash.addColorStop(0,'#050606f5');wash.addColorStop(.24,'#04050512');
 wash.addColorStop(.55,'#04050500');wash.addColorStop(.92,'#070807ee');wash.addColorStop(1,'#080807');
 rect(0,0,720,692,wash);
 for(let i=0;i<15000;i++)rect(720*random(),690*random(),1+2*random(),1,i%2?'#fff8c017':'#01010129');
 g.restore();
 const mono='bold 22px "Courier New",monospace';
 word('ANTOLOGI MALAM   /   02:00',56,68,mono,'#ede5d3');
 word(code+' — 16',664,68,mono,color,135,'right');
 rect(56,89,608,2,'#d2c6ae77');
 word(run.title,52,564,'66px Georgia,serif','#faf2df',614);
 word((won?'SELAMAT':'GUGUR')+'   /   '+tier(route),56,626,'bold 27px "Courier New",monospace',color);
 // A torn strip, printer registration, worn stamps and carbon copy ink.
 rect(32,692,656,504,paper);
 for(let x=32;x<688;x+=3)rect(x,690-random()*7,3,14,paper);
 for(let i=0;i<20000;i++)rect(32+random()*656,695+random()*500,1+random()*3,random()*2,i%2?'#7849200e':'#fffefa1e');
 const stamp=won?'#76452f':'#8d3127';
 word(won?item:'CATATAN JAGA',57,752,mono,stamp,424);
 g.save();g.translate(605,772);g.rotate(-.12);g.strokeStyle=stamp;g.lineWidth=2.6;g.globalAlpha=.83;
 g.beginPath();g.arc(0,0,51,0,7);g.stroke();g.translate(-40,-40);g.lineJoin='round';
 g.stroke(new Path2D(mark));g.restore();
 lines(run.ending||Patrol.names[id-1],806,'bold 35px Georgia,serif',ink,41,2,472);
 lines(clue,899,'italic 28px Georgia,serif','#3c3129',35,4);
 for(let x=32;x<686;x+=16)rect(x,1048,9,1.5,'#6b6257');
 dot(32,1048,12,'#090a0b');dot(688,1048,12,'#090a0b');
 const label=run.improved?'REKOR BARU':best?'TERBAIK':'BELUM TAMAT';
 word('WAKTU AKTIF',57,1101,mono,ink);word(label,664,1101,mono,ink,280,'right');
 const digits='bold 50px "Courier New",monospace';
 word(Patrol.fmt(time),54,1160,digits,ink);word(best?Patrol.fmt(best):'—',665,1160,digits,stamp,280,'right');
 word('WARUNGINDIE.COM',56,1250,mono,'#c1b6a5');
 for(let x=420;x<660;){const w=1+random()*6;rect(x,1224,w,29,color+'ba');x+=w+1+random()*4}
 return {data:c.toDataURL('image/png'),name:won?item:'CATATAN JAGA',caption:clue,next:continuation(run),
   description:[run.title,run.ending,tier(route),Patrol.fmt(time),clue].join('. ')};
}
window.NightPrint={render};
})();
