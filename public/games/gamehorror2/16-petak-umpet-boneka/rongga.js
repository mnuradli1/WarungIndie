// Move a needle through the wall lining. Scissors step only when the player does.
window.ronggaLemari=function(held,finish){
 const M=window.Malam,audio=window.BonekaAudio;
 const icons=['Bulan','Mata','Bunga'],knots=[3,15,12];
 const order=M.haunted?[2,0,1]:M.plus?[0,2,1]:[1,0,2];
 let pos=0,step=0,found=0,rips=held?0:1,path=[0],stage=0,shift=0;
 let message=held?'“Kak, makasih tadi nggak ninggalin aku. Sini. Di belakang lemari ada rumah yang Ibu jahit buat kita.”':'“Tadi Kakak kelihatan. Sekarang dia ikut masuk.” Lapisan kain robek. Di dalamnya ada rumah kecil.';
 const x=i=>54+45*(i%4),y=i=>29+42*Math.floor(i/4);
 const blade=k=>4+(Math.floor((k+shift)/3)%2)*4+[0,1,2,3,2,1][(k+shift)%6];
 function draw(g,t){
   const col=g.createLinearGradient(0,0,300,120);
   col.addColorStop(0,'#15181b');col.addColorStop(.54,'#443238');col.addColorStop(1,'#090a0e');
   g.fillStyle=col;g.fillRect(0,0,320,184);
   function stroke(ax,ay,bx,by,hue,w=1){
     g.lineWidth=w;g.strokeStyle=hue;g.beginPath();g.moveTo(ax,ay);g.lineTo(bx,by);g.stroke();
   }
   function oval(ax,ay,r,s,hue){
     g.fillStyle=hue;g.beginPath();g.ellipse(ax,ay,r,s,0,0,Math.PI*2);g.fill()
   }
   for(let i=0;i<320;i+=3)stroke(i,0,i-4,184,i%2?'#160c1033':'#bf9f8922');
   for(let i=0;i<184;i+=4)stroke(0,i,320,i+1,'#00000024');
   for(let i=0;i<12;i++)stroke(13+i%3,0,9+i%4,184,'#171517');
   for(let i=0;i<16;i++){
     const a=x(i),b=y(i);
     g.setLineDash([4,3]);
     if(i%4!==3)stroke(a,b,a+45,b,'#97877f');
     if(i<12)stroke(a,b,a,b+42,'#97877f');
     g.setLineDash([]);
     oval(a,b,5,5,'#100f13');oval(a,b,2,2,'#998379');
   }
   for(let i=0;i<knots.length;i++){
     const cell=knots[i],a=x(cell),b=y(cell);
     const thread=order.indexOf(i)<found?'#635554':order[found]===i?'#ffda86':'#d899a4';
     oval(a,b,18,17,'#1c161b');
     if(!i){oval(a,b,11,12,thread);oval(a+5,b-4,10,11,'#1c161b')}
     if(i===1){oval(a,b,15,8,thread);oval(a+2*Math.sin(t),b,5,7,'#110e12')}
     if(i===2)for(let j=0;j<6;j++)oval(a+8*Math.cos(j*1.047),b+8*Math.sin(j*1.047),4,4,thread);
   }
   for(let i=1;i<path.length;i++)stroke(x(path[i-1]),y(path[i-1]),x(path[i]),y(path[i]),'#ef463c',2);
   const next=blade(step+1);
   g.lineWidth=2;g.strokeStyle='#ff7d66';g.strokeRect(x(next)-16,y(next)-16,32,32);
   g.save();g.translate(x(blade(step)),y(blade(step)));g.rotate(.6);
   for(let side of [-1,1]){
     oval(-12,side*5,6,5,'#cab38a');oval(-12,side*5,4,3,'#34272c');
     stroke(-8,side*4,16,-side*(5+3*Math.sin(t*4)),'#d6d2c7',2);
   }g.restore();
   oval(x(pos),y(pos),8,8,'#c43f37');oval(x(pos),y(pos),4,4,'#fff1d1');
   stroke(x(pos),y(pos),x(pos)-6,y(pos)-15,'#f9efcf',2);
   const lean=Math.sin(t*.9)*4,face=window.HorrorArtisanal?.bakePortrait('boneka',stage===2?2:1,{w:96,h:124});
   if(face)g.drawImage(face,226+lean,29,90,116);
   for(let i=0;i<14;i++){
     const u=236+i*5;
     stroke(u,0,u+lean,50+Math.sin(i)*25,'#0a090c',5);
     stroke(u,184,u+lean,120+Math.cos(i*8)*19,'#0e090f',5);
   }
   for(let i=0;i<Math.min(rips,6);i++){
     const a=229+i*12;stroke(a,10,a-11,80,'#090711',6);stroke(a-11,80,a+1,153,'#090711',6);
     stroke(a+3,10,a-8,80,'#be9185');
   }
   if(M.haunted){
     g.fillStyle='#e7cabc';g.font='10px monospace';g.fillText('N I S A',241,167);
   }
 }
 function play(page,done){
   function move(delta){
     const old=pos;
     pos+=delta;step++;
     if(pos===blade(step)||(old===blade(step)&&pos===blade(step-1))){
       rips++;audio?.playCeiling?.();
       if(M.habit('gunting-'+pos)>=2)shift=(shift+1)%6;
       message='Krek. Gunting memotong benang. Simpul yang sudah diikat tetap aman. Tunggu untuk mengubah langkahnya.';
       if(shift)message+=' Gunting itu hafal jalurmu.';
       pos=0;path=[0];
     }else{
       if(delta){path.push(pos);if(path.length>32)path.shift()}
       audio?.playHideRustle?.(!!delta);
       if(pos===knots[order[found]]){
         found++;message=['','“Itu sulaman tangan Ibu. Lihat, ada bekas tusuk di jempolnya.”','Di lubang kedua ada sehelai rambutmu. Suara dari balik kain mulai menirukan napasmu.','Nama Ningsih terlepas dari kain. Ikat namanya di tanganmu agar dia bisa keluar. Dia akan selalu tahu jalan ke tempatmu bersembunyi.'][found];
         if(found===3)stage=2;
       }else if(knots.includes(pos))message='“Bukan yang itu, Kak.” Tepi simpul yang benar berwarna emas.';
       else message=delta?'Jangan injak kotak merah atau berpapasan dengan gunting.':'Kamu diam. Gunting tetap bergerak.';
     }
     redraw();
   }
   function redraw(){
     if(!stage)return page('DI BALIK LEMARI  /  LAPIS PERTAMA',message,[
       ['seam','Buka jahitan',()=>{stage=1;message='Bawa jarum putih ke tanda emas. Kotak merah menunjukkan langkah gunting berikutnya. Jangan berpapasan dengannya.';redraw()}]
     ]);
     if(stage===2)return page('3 / 3   ·   NAMA DI PERGELANGAN',message,[
       ['rescue','Ikat di tanganku',()=>done({safe:true,rips})],
       ['abandon','Jahit kembali',()=>done({safe:false,rips})]
     ]);
     const heading=order.map((i,j)=>j<found?'✓':icons[i]).join(' → ');
     page(heading+'   ·   ROBEK '+rips,message,[
       ['up','↑ Atas',()=>move(-4),pos<4],
       ['wait','Diam',()=>move(0)],
       ['left','← Kiri',()=>move(-1),pos%4===0],
       ['right','Kanan →',()=>move(1),pos%4===3],
       ['down','↓ Bawah',()=>move(4),pos>11,true]
     ]);
   }
   redraw();
 }
 window.openInterlude({name:'RONGGA LEMARI  /  Rumah kedua',tint:'#e5adb2',draw,play,finish});
};
