/* The board uses only local evidence from the 16 stories. */
window.Casebook=function({links,people,chapters,read,write,entries,record}){
 const board=document.getElementById('cases'),open=document.getElementById('cases-open');
 const $=id=>board.querySelector('#case-'+id);
 const css=document.createElement('style');
 css.textContent=`
 #cases{margin:auto;width:min(720px,96vw);max-height:94dvh;border:1px solid #86694e;background:linear-gradient(135deg,#201a17,#101315 65%);color:#eadbc6;padding:clamp(12px,3vw,24px);text-align:left;overflow:auto;overscroll-behavior:contain;font:14px/1.5 system-ui}
 #cases::backdrop{background:#050709e8}
 #cases h2{font:26px Georgia;margin:4px 0 12px}
 #cases button,#cases select,#cases textarea{min-height:44px;padding:8px;color:#f0dcc3;background:#171413;border:1px solid #786048;font:13px/1.4 system-ui;cursor:pointer;max-width:100%;border-radius:3px}
 #cases summary{cursor:pointer;min-height:44px;padding:10px 0;color:#dfb684}
 #cases form{float:right}
 #cases p{margin:8px 0}
 #case-tickets{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px}
 #case-tickets button{text-align:left;overflow-wrap:anywhere;background:linear-gradient(120deg,#30261b,#211e1c)}
 #case-tickets button:disabled{color:#ada298;background:#121314;border-color:#413832;cursor:default}
 #case-tickets button[aria-pressed=true]{outline:2px solid #ebb769;color:#ffdfa6}
 #case-tickets b{display:block;font:11px monospace;letter-spacing:.5px;color:#c49166;margin-bottom:4px}
 #case-result{border-left:2px solid #9f6748;padding:8px 12px;background:#151211;color:#ead1a6;min-height:52px}
 @media(min-height:540px){
 #case-result{position:sticky;top:0;z-index:1;box-shadow:0 4px 12px #0008}
 #case-tickets button{scroll-margin-top:110px}
 }
 #cases article{padding:10px 0;border-top:1px solid #413830}
 #cases article span{display:block;color:#c8b69f}
 #cases textarea{width:100%;min-height:90px;resize:vertical;cursor:text}
 #case-pages{color:#d5c9bb}
 #case-progress{font:12px monospace;color:#e2b577}
 #case-witness{padding:10px;background:#32221d}
 #cases a{color:#ffcc89;text-decoration:underline}
 #cases [hidden]{display:none!important}
 `;
 document.head.append(css);
 board.innerHTML=`<form method="dialog"><button>Tutup</button></form><small id="case-progress"></small>
 <h2 id="cases-title">Buku investigasi</h2>
 <p>Pilih dua bukti yang menceritakan kejadian yang sama. Buka bukti dengan menamatkan kisah, menemukan dua catatan, atau menentukan nasib saksi.</p>
 <p id="case-result" role="status"></p><div id="case-tickets"></div>
 <div id="case-final" hidden><h3>Lembar terakhir</h3><p>Di kertas karbon muncul satu baris baru. “Beri tahu mereka siapa yang masih di dalam.”</p>
 <button data-end="0">Kirim ke pos ronda</button> <button data-end="1">Simpan sendiri</button><p id="case-verdict" role="status"></p></div>
 <details><summary>Hubungan yang terbukti</summary><div id="case-pages"></div></details>
 <details open><summary>Saksi dan catatan pribadiku</summary>
 <select id="case-title" aria-label="Berkas kisah"></select><p id="case-witness"></p>
 <textarea id="case-notes" maxlength="800" placeholder="Tulis dugaan atau petunjuk di sini…" aria-label="Catatan pribadi"></textarea><small id="case-saved" role="status"></small>
 </details>`;
 const clues=['Telepon Laras menunjukkan panggilan keluar pukul 02.07.','Di kotak MCB, kabel kuning keluar lewat lubang bertanda VII.','Foto terakhir Raka memantulkan angka 05 pada baja berembun.','Kamera tambahan menyala hanya saat listrik kos padam. Kabelnya kuning.','Nama Gang Melati hilang dari papan tepat di ujung jalan.','Sesudah bangun ada benang merah melilit jari, simpulnya tiga.','Kabel lapangan bertanda XIII masih berdenging di bawah tanah.','Bel perawat nomor 13 tersambung ke kabel lapangan tua.','Di laci kelima, ponsel dingin terus menerima pesan untuk Raka.','Sumbu di meja terbuat dari rambut. Bau melati saat menyala.','Peron tujuan dicoret tinta. Tersisa dua kata, Gang Melati.','Rekaman suara Laras masuk pukul 02.06, semenit sebelum telepon.','Di dalam lilin beraroma melati ada helaian rambut yang diikat.','Kertas derek bernomor 714 terkena noda kopi di sisi belakang.','Di bon kopi tertulis nomor derek 714. Tak ada sopir yang pesan.','Tiga simpul merah menahan tangan boneka di balik kain.'];
 const order=[7,1,15,3,10,6,4,11,2,13,8,14,5,9,16,12];
 const pairKey=([a,b])=>'malam.proof.'+a+'.'+b;
 const solved=link=>read(pairKey(link))==='1';
 const number=n=>String(n).padStart(2,'0');
 const card=n=>document.getElementById('card-'+number(n));
 const name=n=>number(n)+' · '+chapters[n-1][0];
 function available(n){return !!record(n)||entries(n).size>=2||card(n)?.classList.contains('cleared')}
 for(let n=1;n<=16;n++)$('title').add(new Option(name(n),n));
 function witness(){
   const n=Number($('title').value),status=record(n);
   const link=links.find(([a,b])=>a===n||b===n),target=link[0]===n?link[1]:link[0];
   const text=status?(status.safe?'Selamat. '+(status.lost?'Pernah hilang. Gangguannya kini reda.':''):'Hilang. Jejaknya terbawa ke '+name(target)+'.'):'Belum ada keputusan.';
   $('witness').textContent=people[n-1]+' · '+text+(status?.cut?' · Bab tambahan dimainkan.':'');
   $('notes').value=read('malam.notes.'+n);
   $('saved').textContent='Tersimpan di peramban ini selama data situs tersedia.';
 }
 $('title').onchange=witness;
 $('notes').oninput=()=>{
   const k='malam.notes.'+$('title').value,v=$('notes').value;
   write(k,v);$('saved').textContent=read(k)===v?'Catatan tersimpan.':'Penyimpanan lokal tidak tersedia.';
 };
 let first=null;
 function finish(){
   const choice=read('malam.case.end'),lost=people.filter((_,i)=>record(i+1)?.safe===false);
   const names=lost.length?lost.join(', '):'tak ada nama yang tertinggal';
   $('verdict').textContent=choice==='0'?'Pagi hari Pak RT mengembalikan buku itu. Dalam kolom orang hilang tertulis “'+names+'”. Kolom pelapor berisi alamat rumahmu.':
     choice==='1'?'Kamu mengunci laci. Dari dalam, seseorang membaca pelan, “'+names+'”. Sesudahnya ia mulai mengeja namamu.':'';
 }
 board.querySelectorAll('[data-end]').forEach(b=>b.onclick=()=>{write('malam.case.end',b.dataset.end);finish()});
 function refresh(){
   const done=links.filter(solved);
   open.textContent='Buku investigasi · '+done.length+'/8';
   if(!board.open)return;
   $('progress').textContent='BERKAS 02.00  /  '+done.length+' DARI 8';
   $('pages').replaceChildren();
   for(const [a,b,line] of done){
     const row=document.createElement('article');row.textContent=name(a)+' ↔ '+name(b);
     const story=document.createElement('span');story.textContent=line;row.append(story);$('pages').append(row);
   }
   $('final').hidden=done.length!==8;
   if(done.length===8)finish();
   $('tickets').replaceChildren();
   for(const n of order){
     if(done.some(([a,b])=>n===a||n===b))continue;
     const b=document.createElement('button'),title=document.createElement('b');
     b.dataset.evidence=n;b.disabled=!available(n);b.setAttribute('aria-pressed',String(n===first));
     title.textContent=name(n);b.append(title,document.createTextNode(b.disabled?'Belum ditemukan':clues[n-1]));
     b.onclick=()=>{
       const other=first;
       if(!other||other===n){
         first=other?null:n;
         $('result').textContent=first?name(n)+' dipilih. Cari pasangannya.':'Pilihan dilepas.';
         b.setAttribute('aria-pressed',String(!!first));
       }else{
         const link=links.find(([a,b])=>a===other&&b===n||b===other&&a===n);
         first=null;
         if(link){
           write(pairKey(link),'1');
           $('result').textContent=solved(link)?link[2]:'Bukti cocok, tetapi progres tidak dapat disimpan.';
           refresh();
         }else{
           $('tickets').querySelector('[aria-pressed=true]')?.setAttribute('aria-pressed','false');
           $('result').textContent='Belum cocok. Periksa lagi waktu, nomor atau benda yang berulang.';
         }
       }
       $('title').value=String(n);witness();
     };
     $('tickets').append(b);
   }
 }
 open.onclick=()=>{
   first=null;
   $('result').textContent=order.filter(available).length+' dari 16 bukti ditemukan. Pilih judul di bagian saksi untuk menyimpan dugaanmu.';
   board.showModal();refresh();witness();board.scrollTop=0;
 };
 window.addEventListener('malam:routes',refresh);refresh();
};
