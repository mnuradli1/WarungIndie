// Final chapter. The hub derives access from the 16 original save files.
(()=>{
'use strict';
const $=id=>document.getElementById(id), panel=$('origin'), access=$('origin-open');
const style=document.createElement('style');
style.textContent=`
#origin{margin:auto;width:min(94vw,470px);max-height:92dvh;padding:18px;overflow:auto;background:radial-gradient(ellipse at top,#2b211b,#0b0d0f 70%);color:#dbcbb6;text-align:left;border:1px solid #866746}
#origin::backdrop{background:#020202ed}
#origin form{float:right}#origin h2{font:23px Georgia;margin:4px 0 15px}
#origin canvas{display:block;width:100%;max-height:26vh;object-fit:contain}
#origin small{color:#c49e74;font:12px monospace}
#origin p{white-space:pre-line;line-height:1.5;font:17px/1.5 Georgia;margin:12px 0}
#origin-choices button{width:100%;background:#231d17;border:1px solid #705537;color:#eed4ad;min-height:44px;font:14px/1.4 system-ui;cursor:pointer;padding:9px;margin-bottom:6px;text-align:left}
#origin-choices button:hover,#origin-choices button:focus-visible{border-color:#deb781;background:#37291e}
#origin button{min-height:44px}#origin-listen{margin-top:6px}`;
document.head.append(style);
const cassette=new Audio();cassette.preload='none';cassette.src='./shared/audio/kaset.mp3';cassette.volume=.46;
const ctx=panel.querySelector('canvas').getContext('2d');
let raf=0,stage=0,marks=0;
function deck(){
 const c=ctx,t=cassette.currentTime;
 c.fillStyle='#0b0b0a';c.fillRect(0,0,320,144);
 c.save();c.translate(160,71);c.rotate(-.036);
 const metal=c.createLinearGradient(0,-60,0,62);
 ['#574a38','#282728','#151516'].forEach((s,i)=>metal.addColorStop(i/2,s));
 c.fillStyle=metal;c.fillRect(-112,-61,224,122);
 c.fillStyle='#b7a181';c.fillRect(-103,-52,206,84);
 c.fillStyle='#39231d';c.font='italic 14px Georgia';c.fillText('Untuk Rina    /    jangan dibalik',-93,-34);
 c.fillStyle='#572822';c.fillRect(-103,-28,206,4);
 c.fillStyle='#151418';c.fillRect(-94,-19,188,43);
 for(const side of [-1,1]){
   c.save();c.translate(59*side,2);c.rotate(matchMedia('(prefers-reduced-motion: reduce)').matches?stage*.42:t*1.7+stage*.42);
   c.fillStyle='#837864';c.beginPath();c.arc(0,0,18,0,7);c.fill();
   c.fillStyle='#100e0d';c.beginPath();c.arc(0,0,13,0,7);c.fill();
   for(let i=0;i<6;i++){c.rotate(Math.PI/3);c.fillStyle='#ab9876';c.fillRect(-2,9,4,5)}
   c.restore();
 }
 c.fillStyle='#433b33';c.fillRect(-31,-9,62,20);
 c.fillStyle='#0a0909';c.fillRect(-30,-8,12+stage*6,18);
 for(let i=0;i<3;i++){c.fillStyle=i<marks?'#ff9f63':'#663327';c.fillRect(i*14-18,43,9,3)}
 c.restore();
}
function loop(){deck();if(!cassette.paused && panel.open)raf=requestAnimationFrame(loop)}
function stop(){cassette.pause();cancelAnimationFrame(raf);$('origin-listen').textContent='Dengarkan kaset'}
$('origin-listen').onclick=()=>{
 if(!cassette.paused){stop();return}
 cassette.currentTime=0;
 cassette.play().then(()=>{if(panel.open){$('origin-listen').textContent='Hentikan kaset';loop()}else stop()})
 .catch(()=>{$('origin-listen').textContent='Kaset senyap · teks tersedia'});
};
cassette.onended=stop;
const evidence=[
 ['01:52 • Salinan CCTV','Di layar pos, Laras menyerahkan sebuah kaset ke sopir yang baru turun dari Alas Roban. Nomor mobilnya tertulis di balik bon. Ada dua cap waktu. Mana yang harus dibaca dulu?',
 ['01:58 • kaset diterima penyiar','01:54 • kopi lunas di angkringan'],1,'Ikuti perjalanan kaset dari tangan sopir, sebelum ia tiba di studio.'],
 ['01:58 • Radio Rimba','“Rin, kalau dengar tiga ketukan, jangan buka pintu. Aku masih di gerbong enam.” Di belakang suara Laras terdengar bunyi rel. Di kartu pasien Bangsal 13 tertulis bahwa Laras sedang tertidur saat itu. Dari mana asal suara di radio?',
 ['Rekaman di kereta','Telepon langsung dari bangsal'],0,'Pita itu masih menyimpan bunyi roda kereta.'],
 ['02:00 • Sisi B','Dua klik. Lalu tiga ketukan. Kabel dari bunker berakhir di bel ranjang. Di bawah TV Ibu ada salinan pesan Laras dengan kata “jangan” digunting. Kalau pesan palsu ini terus disiarkan, siapa yang pertama membuka pintu?',
 ['Sopir yang sudah pulang','Rina di kamar sebelah'],1,'Baca nama di label kaset. Laras sudah tahu siapa yang menunggu.']
];
function page(label,copy,choices){
 $('origin-label').textContent=label;$('origin-copy').textContent=copy;
 $('origin-choices').replaceChildren(...choices.map(([text,fn])=>{
   const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=fn;return b;
 }));
 panel.scrollTop=0;deck();
}
function question(hint=''){
 const [label,text,choices,correct,tip]=evidence[stage];
 page(label,text+hint,choices.map((choice,i)=>[choice,()=>{
   if(i!==correct){question('\n\nPita tersangkut. '+tip);return}
   marks++;stage++;
   if(stage<3)question();else decision();
 }]));
}
const outcomes=[
 ['Nama yang kembali','Rina mendengar kata yang hilang. Dia menggeser lemari ke depan pintu lalu tertidur. Pukul enam, ada dua gelas teh hangat di ambang. Kali ini, Laras sendiri yang membawanya.'],
 ['Siaran kosong','Kamu potong kabel pemancar. Selama tujuh tahun tak ada lagi ketukan di kos. Malam ini anakmu menyodorkan telepon mainan. “Bu, ada Tante Rina. Katanya suruh buka.”'],
 ['Penghuni ketujuh','Kamu menjawab ketukan itu. Rina mendengar suaramu dari luar, padahal kamu masih memegang mikrofon. Di buku tamu ada namamu. Tanggal masuknya kemarin.']
];
function finish(i){
 stage=4;const [title,text]=outcomes[i];
 try{localStorage.setItem('asal.akhir',String(i));localStorage.setItem('asal.'+i,'1')}catch{}
 page('AKHIR '+(i+1)+' / 3 • '+title,text,[['Putar sisi B lagi',decision]]);
}
function decision(){
 stage=3;
 page('02:01 • Lampu merah menyala','Selama ini yang memanggil dari luar meniru potongan suara yang diputar setiap malam. Di balik kaca studio, Laras menggerakkan bibir. Kali ini kamu bisa membaca satu kata.\n\n“Jangan.”',
 [['Sambung kembali kata yang hilang',()=>finish(0)],['Cabut kabel pemancar',()=>finish(1)],['Balas tiga ketukan',()=>finish(2)]]);
}
access.onclick=()=>{
 if(document.querySelectorAll('.grid a.card.cleared').length!==16)return;
 let found=0;try{for(let i=0;i<3;i++)if(localStorage.getItem('asal.'+i))found++}catch{}
 stage=marks=0;panel.showModal();
 page('PENYIAR TERAKHIR • '+found+'/3 AKHIR','Radio Rimba sudah lama tutup. Tapi di meja siaran masih ada kaset yang dititipkan Laras. Di tepinya ada bekas gunting.\n\nUrutkan tiga bukti sebelum pita terakhir habis digulung. Semua petunjuk tersedia dalam teks.',[['Periksa cap waktu',()=>question()]]);
};
panel.addEventListener('close',stop);window.addEventListener('pagehide',stop);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
})();
