/* Four playable tape sides. Existing wins count, even if completed out of order. */
(()=>{
'use strict';
const tapes=[
 {
  name:'Nama di balik pintu',ids:[2,4,1,12],
  lines:[
   'Bu kos menyelipkan secarik kertas di bawah pintu. “Kalau listriknya hidup, tolong lihat siapa yang dari tadi pencet bel.” Di luar, bel itu sudah dicopot.',
   'Begitu lampu menyala, nomor kamar di kertas ikut berubah. Pak ronda bilang ia punya rekaman waktu angkanya masih tujuh.',
   'Di layar pos, seseorang membawa gelas masuk kamar Laras. Di balik gelas ada nomor telepon yang ditulis pakai lipstik.',
   'Rina menjawab panggilan itu lewat radio. Di sela dua tarikan napasnya, terdengar bel yang tadi kau simpan di saku.',
   'Penyiar meminta alamat untuk mengantar Rina pulang. Bu kos menggeleng. Di papan penghuni, tulisan “Laras” masih basah.'
  ],
  endings:[['Sebut alamat kos','Bel berbunyi sekali. Di ambang pintu ada dua pasang sandal basah. Mulai malam ini, uang sewa dibagi bertiga.'],['Putus sambungan','Sejak itu, setiap ada penghuni baru, penyiar membacakan namamu sebagai alamat tujuan.']]
 },
 {
  name:'Satu peron terlalu jauh',ids:[5,11,14,15],
  lines:[
   'Bapak bilang, “Kalau kemalaman, tunggu di warung. Jangan lewat gang sendirian.” Sekarang warungnya tutup dan gang ini satu-satunya jalan.',
   'Ujung gang tembus ke peron. Ada karcis tersangkut di pagar. Tanggal berangkatnya sama dengan tanggal Bapak hilang.',
   'Kondektur menurunkanmu di tepi jalan. Mobil Bapak masih menyala. Kursi sopirnya basah dan terlalu jauh dari setir.',
   'Di kaca belakang ada cap telapak berminyak. Di dasbor ada bon angkringan untuk dua orang, ditandatangani dengan namamu.',
   'Tamu terakhir bilang Bapak sudah bayar. Di seberang jalan, sopir yang menunggu di mobil mengangkat dua jari.'
  ],
  endings:[['Bawa dua bungkus','Bapak menggeser tas di kursi depan. Di bawahnya ada puluhan bungkus nasi dingin. Semuanya bertuliskan “buat bekal anakku”.'],['Tutup gerobak','Saat terpal turun, suara mesin ikut mati. Besok pagi di tempat parkir tumbuh rumpun melati setinggi bahumu.']]
 },
 {
  name:'Berita kehilangan',ids:[3,9,7,8],
  lines:[
   'Ponsel yang ditemukan di kos menerima foto baru setiap dua menit. Di foto terakhir, tangan pemiliknya memakai gelang pasien.',
   'Nomor gelang cocok dengan nomor laci. Ada tanda terima tanpa nama yang mencatat satu benda titipan. Sebuah peluit besi.',
   'Peluit itu pernah dipakai untuk menghitung pekerja di bawah rumah sakit. Catatan mandor berhenti di halaman yang penuh sidik jari.',
   'Pipa dari bunker berakhir di bawah ranjang kosong. Perawat malam masih mencatat suhu tubuh seseorang di sana.',
   'Di buku jaga, dua kolom belum diisi. Petugas menyerahkan pulpen sambil menutup pintu dari luar.'
  ],
  endings:[['Tulis nama pasien','Di layar ponsel, fotonya berubah. Ia duduk tegak di ranjang sambil mengulurkan tangan ke arah kamera. Kau yang memegangnya.'],['Tulis namaku','Gelang itu pas sekali di pergelanganmu. Di lorong, seorang perawat memanggil keluarga yang sudah lama berhenti mencari.']]
 },
 {
  name:'Yang ikut pulang',ids:[10,13,6,16],
  lines:[
   'Kursi kecil di meja permainan dulunya milik Ningsih. Di bawah dudukan ada tulisan pensil. “Kalau aku kalah, adikku jangan diajak.”',
   'Lilin dari meja itu tidak habis terbakar. Saat dibawa ke lingkaran, bayangannya jatuh ke tempat yang tak diduduki siapa pun.',
   'Sesudah semua pulang, satu bayangan masih menempel di ujung kasur. Ibu menyuruhmu tidur menghadap tembok.',
   'Ada benang merah di lipatan selimut. Ujung satunya bergerak pelan menuju ruang jahit. Dari sana terdengar suara anak kecil menghitung mundur.',
   'Ningsih berhenti menghitung di angka dua. “Kak, kalau tinggal kita berdua, siapa yang dari tadi jaga?”'
  ],
  endings:[['Gantikan Ningsih','Kau menutup mata. Untuk pertama kalinya sejak rumah ini dibeli, ada suara pintu depan terbuka dari dalam.'],['Ajak dia keluar','Kalian berlari sampai ke jalan besar. Ketika menoleh, rumah itu sudah tak ada. Benangnya masih panjang.']]
 }
];
const $=id=>document.getElementById('thread-'+id);
const css=document.createElement('style');
css.textContent=`
#thread{color:#ddc9a9;font:14px/1.5 system-ui;text-align:left;margin:10px 0}
#thread summary{cursor:pointer;line-height:44px}
#thread-intro{color:#b8aea2;margin:0 0 12px}
#thread-tabs,#thread-choice{display:flex;gap:6px}
#thread button{flex:1;min-height:44px}
#thread-tabs [aria-pressed=true]{background:#cbab78;color:#160e09}
#thread article{border-left:2px solid #947653;padding:14px 16px;margin:14px 0;background:linear-gradient(100deg,#251d18,#100e0d)}
#thread small{font:12px monospace;color:#d9ae6e}
#thread h2{font:23px Georgia;margin:10px 0}
#thread-line{font:17px/1.5 Georgia;margin:12px 0;color:#eadfd2}
#thread-next:not([hidden]){display:inline-flex;align-items:center;min-height:44px;text-decoration:none}
#thread-next[hidden],#equipment [hidden]{display:none!important}
`;
document.head.append(css);
function get(k){try{return localStorage.getItem('malam.tape.'+k)}catch{return null}}
function set(k,v){try{localStorage.setItem('malam.tape.'+k,v)}catch{}}
let current=Number(get('side'))||0;
if(!tapes[current])current=0;
function button(root,label,fn){
 const b=document.createElement('button');b.type='button';b.className='hub-mini-btn';
 b.textContent=label;b.onclick=fn;root.append(b);return b;
}
const tabs=tapes.map((t,i)=>button($('tabs'),'0'+(i+1),()=>{current=i;set('side',i);render()}));
function render(){
 const tape=tapes[current],cards=tape.ids.map(n=>document.getElementById('card-'+String(n).padStart(2,'0')));
 const open=cards.findIndex(c=>!c.classList.contains('cleared'));
 const count=cards.filter(c=>c.classList.contains('cleared')).length;
 tabs.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===current)));
 $('title').textContent=tape.name;
 $('progress').textContent='SISI 0'+(current+1)+'  /  '+count+' DARI 4 TAMAT';
 $('choice').replaceChildren();
 $('next').hidden=open===-1;
 if(open!==-1){
   $('line').textContent=tape.lines[open];
   $('next').href=cards[open].href;
   $('next').textContent='Mainkan '+tape.ids[open]+' · '+cards[open].querySelector('h2,h3').textContent.trim();
 }else{
   $('line').textContent=tape.lines[4];
   function finish(i){$('line').textContent=tape.endings[i][1];set(current,i)}
   tape.endings.forEach(([label],i)=>button($('choice'),label,()=>finish(i)));
   const choice=get(current);
   if(choice==='0'||choice==='1')finish(+choice);
 }
}
window.addEventListener('malam:routes',render);
window.addEventListener('pageshow',render);
render();
})();
