// A trucker's distress code, read through the cemetery gate.
window.posParkir=function(finish){
 const audio=window.WarungAudio,M=window.Malam;
 const tracks=['sumur','beringin','makam'],watts=[1,2,4];
 const side=Math.floor(Math.random()*3);
 const plate=M.haunted?'417':'714';
 let scene=0,found=0,steam=false,wet=true,dial=0,signal='',faults=0;
 let line=M.haunted?'Dari radio, Mas Aji minta dijemput. Di kaca spion, dia duduk tepat di belakangmu.':'Gerobak ditinggal sebentar. Di pos parkir makam, dua suara Pak Slamet minta dibukakan palang.';
 function draw(g,t){
   const sky=g.createLinearGradient(0,0,0,184);
   sky.addColorStop(0,'#05090e');sky.addColorStop(.55,'#394648');sky.addColorStop(1,'#0c1012');
   g.fillStyle=sky;g.fillRect(0,0,320,184);
   function bar(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
   function wire(x,y,u,v,c,w=1){g.lineWidth=w;g.strokeStyle=c;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()}
   function glow(x,y,r,col){let a=g.createRadialGradient(x,y,1,x,y,r);a.addColorStop(0,col);a.addColorStop(1,'transparent');bar(x-r,y-r,2*r,2*r,a)}
   for(let i=0;i<46;i++){
     let x=i*97%320;
     bar(x,0,1+i%4,95,i%3?'#192023':'#101518');
     wire(x,51,x+25*Math.sin(i),2,'#101618',2);
     if(i%3===0){bar(x,84-i%9,7,16,'#151616');bar(x-3,82-i%9,13,3,'#141516')}
   }
   for(let i=0;i<3;i++){
     const x=53+106*i,lit=!!(dial&watts[i]);
     bar(x-38,31,76,68,'#101415');bar(x-35,37,70,59,lit?'#98734a':'#283638');
     for(let j=0;j<9;j++)bar(x-32+j*8,36,3,60,'#14191a');
     bar(x-44,28,88,5,'#0b1010');bar(x-25,16,50,12,'#15191a');
     g.font='9px monospace';g.textAlign='center';g.fillStyle='#eed2a0';g.fillText(tracks[i].toUpperCase(),x,25);
     if(lit){glow(x,53,57,'#ffb556a0');glow(x,111,24,'#fb8c3e70')}
     if((scene>0 && (i===side||faults))||M.haunted&&i===1){
       const lean=Math.sin(t*1.2+i)*4;
       bar(x-7,63,14,37,'#100f10');
       wire(x-6,64,x-14,78,'#171718',5);wire(x-14,78,x-10,51+lean,'#282123',4);
       const head=window.HorrorArtisanal?.bakePortrait('old_woman',i===side?0:2,{w:64,h:84});
       if(head)g.drawImage(head,x-12+lean,39,24,32);
       bar(x-13,48,2,13,'#111');bar(x-2,46,2,21,'#111');
     }
   }
   for(let i=0;i<95;i++){
     let y=(t*148+i*37)%135,x=(i*71+t*25)%320;
     wire(x,y,x-3,y+9,'#bdcdd426');
     bar(i*23%320,104+i*11%30,2+i%12,1,'#cddfed27');
   }
   bar(0,130,320,54,'#161111');bar(0,130,320,3,'#805339');
   if(scene===0){
     bar(8,139,86,31,'#302823');bar(12,143,78,22,'#090c0e');
     for(let j=0;j<9;j++)bar(14+j*4,145,1,18,'#6c5338');
     bar(50,148,35,5,'#815037');bar(51+t*14%31,147,2,7,'#ffdc8e');
     g.save();g.translate(150,151);g.rotate(-.15);
     bar(-34,-14,68,32,wet?'#897961':'#d9b580');g.fillStyle='#37231f';g.font='bold 13px monospace';
     g.fillText(steam?plate:'7 · ?',0,3);g.restore();
     bar(228,127,55,37,'#81796d');bar(225,126,61,4,'#b9a889');bar(236,122,40,4,'#332c25');
     wire(230,138,213,126,'#918478',8);
     for(let j=0;j<15;j++)wire(209+j%5,124,200+Math.sin(t+j)*8,88+j,'#e1e4db36',2);
   }else{
     for(let i=0;i<3;i++){
       const x=52+i*106,on=dial&watts[i];bar(x-30,138,60,36,'#372d23');
       bar(x-27,141,54,29,'#0d1012');bar(x-17,on?142:155,34,13,on?'#c89051':'#735c47');
       g.font='bold 11px monospace';g.fillStyle='#fff0cb';g.fillText(watts[i],x,on?153:165);
     }
   }
   if(faults||M.haunted){
     for(let j=0;j<10;j++){let x=250+Math.sin(j*3)*j*7;wire(257,50,x,50+Math.cos(j*3)*80,'#ebdec966');wire(x,50+Math.cos(j*3)*80,x+14,72+Math.cos(j*3)*80,'#c9cbb448')}
   }
   for(let y=0;y<184;y+=3)bar(0,y,320,1,'#07090928');
 }
 function play(page,done){
   const names=['Radio pos','Bon basah','Ceret'];
   function examine(i){
     audio?.playInspectSound?.();
     found|=1<<i;
     if(i===0)line='“Mas, di rompi saya ada nomor derek. Kirim angkanya pakai lampu pos, satu per satu. Saya di gerbang '+tracks[side]+'. Jangan percaya teriakan.”';
     if(i===1){
       if(!wet){steam=true;line='Tulisan timbul di balik bon. DEREK '+plate+'. Di bawahnya ada cap jempol bayi.'}
       else line='Tintanya larut. Di sudut kertas ada tulisan Ibu, “Kena uap, baru kelihatan.”';
     }
     if(i===2){wet=false;line='Uap keluar dari cerat. Tempelkan bon ke sana. Di pantulan ceret, tanganmu ada tiga.'}
     render();
   }
   function send(){
     if(dial===+plate[signal.length]){
       signal+=String(dial);audio?.playCashSettle?.();
       line='Satu kedip balasan dari '+tracks[side]+'. Kode masuk '+signal+'.';
       if(signal.length===3){scene=2;line='Dua palang bergerak. “Saya di '+tracks[(side+1)%3]+'!” Suara yang paling keras sama sekali tak berkedip. Pakai petunjuk radio.'}
     }else{
       faults++;audio?.playBulbFlicker?.(true);
       const count=M.habit('sakelar'+dial);
       line=count>1?'Yang di balik kaca sudah hafal angka '+dial+'. Ia mengetuk duluan. Lihat lagi angka ke-'+(signal.length+1)+' di bon.':'Kaca pos retak. Setiap salah kirim, satu keping seribuan jatuh ke got. Lampu harus berjumlah '+plate[signal.length]+'.';
     }
     dial=0;render();
   }
   function gate(i){
     if(i!==side){
       faults++;audio?.playLastOrders?.();
       line='Gerendel patah. Tangan dari luar memasukkan receh ke mulutmu. Suara radio mengulang, “Di '+tracks[side]+', Mas!”';render();return;
     }
     scene=3;line='Pak Slamet terjepit di bawah palang. Satu-satunya dongkrak menyangga atap gerobak. Kalau dicabut, lampu pecah dan pembeli lebih susah dilihat.';render();
   }
   function render(){
     if(!scene)return page('01 / POS PARKIR   ·   '+(steam?'DEREK '+plate:'HUJAN DERAS'),line,[
       ...names.map((label,i)=>['object'+i,((found>>i)&1?'✓ ':'')+label,()=>examine(i)]),
       ['board','Buka panel',()=>{scene=1;line='Jumlahkan sakelar menyala untuk mengirim satu angka. Tujuh berarti 1 + 2 + 4. Panel mati lagi sesudah tiap kiriman.';render()},!steam||!(found&1)],
       ['leave','Kembali ke gerobak…',()=>{scene=-1;line='Pak Slamet masih terjepit. Kalau kamu pergi, tak ada lagi yang akan menolongnya.';render()},false,true]
     ]);
     if(scene===-1)return page('TINGGALKAN POS?',line,[
       ['stay','Tetap cari',()=>{scene=0;line='Kamu kembali ke meja jaga. Radio berdenging.';render()}],
       ['abandon','Tinggalkan Pak Slamet',()=>done({safe:false,faults})]
     ]);
     if(scene===1)return page('02 / '+plate+'   ·   TERKIRIM '+(signal||'—')+'   ·   JUMLAH '+dial,line,[
       ...watts.map(v=>['lamp'+v,(dial&v?'Matikan ':'Nyalakan ')+v,()=>{dial^=v;audio?.playBulbFlicker?.(false);render()}]),
       ['send','Kirim '+dial,send,!dial]
     ]);
     if(scene===2)return page('03 / PALANG   ·   RADIO '+tracks[side].toUpperCase(),line,tracks.map((place,i)=>['gate'+i,place,()=>gate(i),false,i===2]));
     page('04 / TINGGAL SATU DONGKRAK',line,[
       ['rescue','Angkat palang',()=>done({safe:true,faults})],
       ['abandon','Jaga gerobak',()=>done({safe:false,faults})]
     ]);
   }
   render();
 }
 window.openInterlude({name:'POS MAKAM  /  Nomor di balik bon',tint:'#efba79',draw,play,finish});
};
