/* Each prop belongs to its original chapter. Baked at 2x on inspection.
   The darkroom is a canvas, never a networked asset or a game-loop effect. */
window.NightParcel=function(canvas,id){
 'use strict';
 const c=canvas.getContext('2d',{alpha:false,willReadFrequently:true}),tau=Math.PI*2;
 let seed=id*33+135;
 function rand(){return (seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296}
 const dark='#171312',silver='#d9d6bf',gold='#b48a4c',red='#79302a',ink='#372416',ivory='#ebe0c5';
 const grad=(x,y,u,v,...cols)=>{
  const g=c.createLinearGradient(x,y,u,v);
  cols.forEach((a,i)=>g.addColorStop(i/(cols.length-1),a));return g;
 };
 const metal=(a,b)=>grad(0,a,0,b,'#615d52','#efe9cf','#92978a','#555447','#2c2e29','#90927b');
 const brass=(a,b)=>grad(0,a,0,b,'#85502b','#eac27a','#fff3bb','#996430','#6a4325','#c99f5e');
 function fill(x,y,w,h,col,r=0){
  c.fillStyle=col;
  if(!r)c.fillRect(x,y,w,h);
  else{c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
 }
 function dot(x,y,w,h,col){c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fillStyle=col;c.fill()}
 function ring(x,y,r,w,col){c.beginPath();c.arc(x,y,r,0,tau);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
 function line(x,y,u,v,w,col){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=w;c.strokeStyle=col;c.stroke()}
 function path(d,col,w=0){
   if(!w){c.fillStyle=col;c.fill(new Path2D(d))}
   else{c.lineWidth=w;c.strokeStyle=col;c.stroke(new Path2D(d))}
 }
 function text(s,x,y,font,col=ink){c.fillStyle=col;c.font=font;c.textAlign='center';c.fillText(s,x,y)}
 function strip(x,y,w,h,col){
   fill(x,y,w,h,col);
   for(let i=0;i<370;i++)fill(x+rand()*w,y+rand()*h,rand()*4,.65,rand()>.5?'#64341329':'#ffffce30');
 }
 function wire(d,w,col,shine){
   path(d,'#040504ab',w+1.5);path(d,col,w);
   c.save();c.translate(0,-w*.25);path(d,shine,.64);c.restore();
 }
 function notch(x,y,w,h){
   dot(x,y,w,h,'#392c1d');dot(x,y-.6,w-1,h-1,'#090808');
 }
 c.scale(2,2);fill(0,0,260,132,'#211e18');
 const warm=[1,5,6,10,13,16].includes(id);
 c.save();c.translate(130,66);c.rotate(-.27);
 for(let i=-6;i<7;i++){
  const y=i*33;
  fill(-180,y,360,31.8,warm?'#34221a':'#252925');
  for(let j=0;j<104;j++){
    let x=rand()*390-210,t=y+rand()*32;
    line(x,t,x+28+rand()*89,t+rand()-.5,rand()*.7,rand()>.5?'#cabc8630':'#08090955');
  }
  fill(-180,y,360,1,'#96847036');fill(-180,y+31.5,360,2,'#080705');
 }
 c.restore();
 const lamp=c.createRadialGradient(101,12,1,124,40,140);
 lamp.addColorStop(0,warm?'#ffc78344':'#f4ebe53b');lamp.addColorStop(1,'#05040477');
 fill(0,0,260,132,lamp);
 c.translate(130,65);c.rotate([0,-.21,.12,-.12,.13,-.2,.19,.24,-.21,.154,-.19,.15,-.12,.22,-.145,-.1,.19][id]);
 c.lineJoin='round';c.lineCap='round';
 const shadow=(w,h)=>{c.save();c.filter='blur(5px)';dot(7,10,w,h,'#000000cb');c.restore()};
 const hole=(x,y)=>{dot(x,y,4.4,4.4,'#b69767');notch(x,y,3.1,3.1)};
 function coupon(title,from,no,fold){
   shadow(77,40);
   const paper=grad(-80,-15,80,17,'#957951','#d3b68a','#efe1b9','#ac9364','#dfcda3');
   strip(-78,-37,156,74,paper);
   for(let j=-36;j<38;j+=2.6)fill(j%2?-78:77,j,1,1+rand()*2,'#47322175');
   fill(-72,-31,143,14,fold?red:'#315048');
   text(title,-.5,-20,'bold 9px monospace',ivory);text(from,-12,-1,'bold 11px monospace');
   for(let i=-72;i<71;i+=4)fill(i,6,2,.4,ink);
   text(no,-31,24,'bold 9px monospace',red);
   for(let i=10;i<68;){let w=rand()*2+1;fill(i,14,w,12,ink);i+=w+1+rand()*2}
   line(49,-37,44,5,.6,'#5c452888');line(50,-37,45,5,1,'#fdf5d09a');
   if(fold)path('M78 23L61 37H78Z','#242018');
   if(fold)path('M78 23L61 37 60 22Z','#f1e6c1');
   else hole(62,-4);
 }
 if(id===1){
   shadow(72,23);
   ring(-58,-4,25,2,metal(-30,20));ring(-58,-4,23,1,'#181412');
   fill(-27,-6,95,15,brass(-6,10),2);fill(20,4,42,7,ink);
   path('M-41 2H68V17H58V11H53V22H43V13H33V19H26V8H-41Z',brass(0,22));
   for(let i=0;i<7;i++)line(-10+i*8,1,-5+i*8,1,.7,'#fff2bc69');
   dot(-30,0,27,24,brass(-25,25));ring(-30,0,20,1,'#5f482a');hole(-47,-4);
   text('07',-28,7,'bold 19px Georgia');line(-70,-23,-47,-4,1.6,silver);
   wire('M-42 15 Q-33 45 -3 31 T86 40',1,'#130e0a','#6c5240');
 }else if(id===2){
   shadow(69,19);
   fill(-64,-14,128,30,grad(0,-14,0,16,'#837969','#eee6c057','#1323219c','#b1dada36','#171310'),4);
   wire('M-53 3L-28 0L-19 5L-11 -2L0 2 6 -1 13 1 20 -4L46 2',1.3,red,'#eda466');
   for(const s of [-1,1]){
     const x=s>0?38:-69;
     fill(x,-19,31,39,metal(-20,20),4);
     for(let j=1;j<31;j+=2)fill(x+j,-17,.6,35,'#15141335');
     fill(x+3,-17,25,9,'#7a6b54aa');
     text(s>0?'250V':'10 A',x+15,-10,'bold 7px monospace',ink);
   }
   line(-36,-11,36,-11,1.6,'#f3f9dbb7');line(-36,-8,29,-8,.7,'#e5fbfc7a');
 }else if(id===3){
   shadow(57,38);
   path('M-49 -35H32L51 -17V37H-49Z',grad(-30,-40,22,30,'#a94733','#842c20','#3c1715'));
   path('M-49 -38H32L51 -19V34H-49Z',grad(-30,-40,32,40,'#f1d8b4','#c5a881','#906146'));
   fill(-41,-28,60,52,brass(-30,28),8);
   path('M-41 -12H-22Q-17 -12 -17 -22V-28 M-41 6H-23Q-17 6 -17 15V24M19 -12H2Q-3 -12 -3 -21V-28 M19 6H2Q-3 6 -3 14V24 M-23 -12V6M2 -12V6 M-11 -28V-17Q-3 -8 -11 15V24',ink,1.6);
   c.save();c.translate(33,2);c.rotate(-Math.PI/2);text('0899 07',0,3,'bold 9px monospace');c.restore();
 }else if(id===4){
   // The post records onto an old full-size VHS cassette. A cut in the
   // log label exposes the tiny position scale between the viewing panes.
   shadow(98,45);
   fill(-95,-47,190,100,'#09090a',3);
   fill(-95,-50,190,98,grad(-89,-48,84,40,'#403e3b','#0e100f','#292926'),3);
   for(let j=-91;j<93;j+=2)line(j,-33,j,39,1,'#94988919');
   fill(-93,-49,186,14,metal(-80,-45),2);fill(-93,-47,186,12,'#242523',2);
   line(-85,-35,83,-35,1,'#050605');line(-89,-46,87,-46,.65,'#c4bf9669');
   for(const s of [-1,1]){
     const x=68*s;
     fill(x-20,-26,40,60,'#080908',6);fill(x-18,-24,36,56,'#555851',5);
     c.save();c.beginPath();c.rect(x-18,-24,36,55);c.clip();
     const r=s>0?34:22;
     dot(x,4,r,r,'#191615');ring(x,4,r-2,1,'#58362d');
     dot(x,4,13,13,'#b7b49e');ring(x,4,9,1,'#62665e');
     for(let i=0;i<3;i++)dot(x+6*Math.cos(i*tau/3),4+6*Math.sin(i*tau/3),2,2,dark);
     for(let i=-24;i<25;i+=4)line(x+i,-22,x+i-27,33,i%3?2:6,'#eeeedd15');
     c.restore();
   }
   strip(-41,-26,82,58,grad(-40,-28,40,33,'#927b5b','#dfce9f','#b8ab81'));
   fill(-41,-26,82,10,'#264539');
   text('POS RONDA   /  04',0,-19,'bold 7px monospace',ivory);
   for(let y=-4;y<=24;y+=13)line(-39,y,37,y,.55,'#635745');
   text('Kamera  06',0,-6,'italic bold 10px Georgia');
   text('02.00 – 04.30',0,7,'italic 10px Georgia');
   c.save();c.rotate(-.085);text('JANGAN TIMPA',-3,24,'bold 9px monospace',red);c.restore();
   text('VHS',-78,43,'italic bold 8px Georgia',silver);
   dot(79,41,2,2,'#bf473a');
 }else if(id===12){
   shadow(81,43);
   fill(-78,-40,156,89,'#0d1011',7);fill(-78,-45,156,88,grad(-40,-60,21,50,'#696856','#252621','#414137','#121615'),6);
   fill(-71,-39,142,65,'#a6a084',2);fill(-71,-27,142,8,red);
   text('FM  99,6    /    PITA B',0,-29,'bold 9px monospace');
   fill(-56,-15,112,32,'#181813',15);fill(-19,-10,38,21,'#433328');
   fill(-12,-10,20,20,'#80705565');
   for(let i=-17;i<=17;i+=3)fill(i,-3,.55,6,silver);
   for(const x of [-39,39]){
     dot(x,1,12.6,12.6,silver);dot(x,1,8.6,8.6,'#080a0a');
     for(let i=0;i<6;i++)dot(x+8*Math.cos(i*tau/6),1+8*Math.sin(i*tau/6),2,2,silver);
   }
   path('M-52 43L-44 27H44L52 43Z','#141412');
   for(const x of [-67,-31,-17,17,31,67])dot(x,36,2.4,2.4,'#a49e89');
   for(const x of [-74,74])for(const y of [-40,39]){dot(x,y,2,2,metal(y-2,y+2));line(x-1,y,x+1,y,1,ink)}
   wire('M-45 46 C-92 39 -114 10 -100 -19 C-86 -50 -84 36 -97 8',1.6,'#110f0d','#a77858');
 }else if(id===5){
   shadow(51,45);
   dot(0,3,46,46,'#704124');dot(0,0,46,46,brass(-42,44));
   ring(0,0,41,2,'#69411f');ring(0,0,38,1,'#e5c799');
   for(let i=0;i<70;i++){c.rotate(tau/70);line(43,0,46,0,.8,ink)}
   text('100',0,12,'bold 36px Georgia','#70522c');text('100',-1,11,'bold 36px Georgia','#ecca83');
   text('GANG 07',0,-18,'bold 9px monospace');text('1998',0,28,'bold 10px monospace');
   for(let i=0;i<21;i++){let x=rand()*40-20,y=rand()*40-20;line(x,y,x-6,y+5,.55,'#4c361f78')}
 }else if(id===6){
   shadow(59,31);
   wire('M-42 19C-60 28 -55 49 -88 42Q-102 35 -80 11C-69 -5 -66 24 -85 27',1.7,'#872f26','#d28259');
   fill(-55,-24,111,48,brass(-20,32));
   for(const x of [-57,57]){fill(x-5,-34,10,68,brass(-34,40),4);fill(x-2,-32,2,61,'#4a2919aa')}
   for(let i=-50;i<50;i+=1.4)line(i,-29-rand()*3,i+(rand()-.5)*6,30+rand()*2,2.3,i%3>1?'#752016':'#942c21');
   fill(-51,-31,102,65,grad(0,-31,0,34,'#14070aaf','#e882645a','#5b151743','#1d0508ec'),3);
   for(let j=0;j<5;j++)line(-51,j*7-9,50,5-j*6,.7,'#e2584488');
   wire('M-28 14 C27 -4 45 47 98 11',1.7,'#962821','#ee8055');
 }else if(id===7){
   shadow(64,27);
   ring(-59,0,17,2,metal(-20,20));ring(-48,-14,9,1,silver);
   wire('M-61 -18Q-104 -66 -103 -16T-70 42',4,'#4d3e2f','#b5a280');
   fill(-33,-13,104,27,metal(-13,14),5);
   fill(13,-7,43,6,'#141715',2);line(63,-12,63,14,1,'#f7f0d6');
   dot(-23,0,30,30,metal(-32,30));ring(-23,0,24,1.4,'#313431');ring(-23,0,20,1,'#a9afa7');
   text('VII',-23,5,'bold 15px Georgia','#252724');
 }else if(id===8){
   shadow(90,31);
   path('M-86 -1Q-57 -79 66 -27L97 7Q13 -44 -73 24Z',grad(-70,0,93,0,'#c2d2be','#1d322d','#749c9b'));
   fill(-93,-16,186,41,grad(-90,0,97,0,'#315658','#98c5b8','#f4f3d7','#89b2ab','#294e4b'),7);
   for(let i=0;i<8;i++)notch(-84+i*6,4,1.7,1.9);
   text('BANGSAL  13',8,-3,'bold 8px monospace');
   for(let i=-24;i<44;){let w=rand()*2+.45;fill(i,2,w,15,'#172426');i+=w+1}
   dot(76,4,9,9,'#294542');dot(76,3,8,8,metal(-6,11));ring(76,3,4,1,'#555c4d');
 }else if(id===9){
   shadow(75,31);
   path('M-79 -34H33L60 -11V12L33 34H-79Z',grad(0,-34,0,34,'#a69878','#e8dfc1','#b6b39d'));
   fill(-76,-31,12,62,red);
   c.save();c.translate(-68,1);c.rotate(-Math.PI/2);text('MORTUARI',0,1,'bold 8px monospace',ivory);c.restore();
   ring(43,0,7,3,'#8d6d40');notch(43,0,5.4,5.4);
   text('TANPA NAMA',-15,-15,'bold 11px monospace',red);
   line(-55,-10,25,-10,.6,ink);
   text('Laci 05',-17,12,'italic 20px Georgia',dark);
   text('T  –4.2°C    02:00',-16,25,'bold 7px monospace');
   wire('M43 0Q72 -12 68 -43Q44 -45 81 -34Q113 -21 97 30M44 -1Q90 15 92 -22',2,'#9c8262','#e5d2ab');
 }else if(id===11){
   coupon('KARCIS  /  SEKALI JALAN','PERON  06','0007 / 02:00',false);
   for(let j=9;j<37;j+=4)fill(4,j,1.2,2,'#695238');
   for(let j=-21;j<18;j+=10)dot(-78,j,2.7,2.7,'#161110');
 }else if(id===14){
   coupon('GERBANG KELUAR','GOL. I    01:00','A - 0713',true);
   for(let j=0;j<100;j++){let x=rand()*22+45,y=rand()*27-11;dot(x,y,rand()*4,rand()*2,'#18150f17')}
   c.save();c.translate(54,-3);c.rotate(.28);ring(0,0,15,1.4,'#842918ac');text('LUNAS',0,3,'bold 8px monospace','#842918bd');c.restore();
 }else if(id===15){
   shadow(70,47);
   strip(-70,-45,140,90,grad(-65,0,65,0,'#a2956b','#dccca3','#efe0b9','#b39c70'));
   for(let j=-36;j<=44;j+=12)line(-69,j,69,j,.5,'#7a8a8f');
   line(-51,-43,-51,43,.6,'#a5573a');
   for(let j=-37;j<44;j+=13)notch(-65,j,2.8,2.8);
   text('Angkringan    No. 01',5,-26,'italic bold 11px Georgia');
   text('2  kopi tubruk       6.000',8,-2,'italic 11px Georgia','#283743');
   text('1  nasi kucing       3.000',8,10,'italic 11px Georgia','#283743');
   c.save();c.translate(13,29);c.rotate(-.08);text('Titip besok, Mas.',0,0,'italic bold 13px Georgia',red);c.restore();
   ring(37,-12,28,2,'#70310a62');ring(36,-12,25,1,'#9c430877');dot(26,19,4,2,'#70321468');
   fill(-39,-43,15,1.5,silver);
 }else if(id===10){
   shadow(59,19);
   for(let i=0;i<190;i++)dot(rand()*161-67,rand()*41-11,rand()*2,rand(),'#e8dac37a');
   path('M-65 -10L-12 -11 -5 4 -11 12 -65 11Z',metal(-12,13));
   path('M-64 -11L-12 -12 -6 0 -10 9 -65 11Z',grad(0,-12,0,12,'#a69378','#e9debf','#baa788','#706851'));
   c.translate(36,5);c.rotate(.23);
   fill(-31,-11,58,22,grad(0,-11,0,11,'#eadfc7','#d2c2a3','#76694e'));
   dot(27,0,4.7,11,'#837861');dot(-30,0,3.1,10,'#fff3d5');
 }else if(id===13){
   c.scale(.84,.84);
   shadow(42,27);
   for(let j=0;j<7;j++){
     wire('M-68 16Q-86 -29 -38 -22C-2 -14 47 44 69 13C99 -36 43 -30 0 0C-48 29 -78 39 -68 16',5.7,'#a7936b','#ddd1af');
     c.rotate(.12);
   }
   c.rotate(-.84);
   wire('M0 3Q33 39 73 12T84 -28',6,'#928567','#f9d9a2');
   wire('M84 -28L76 -40',5,'#1e1711','#b84a25');
   for(let j=-6;j<10;j+=3)line(j-4,-10,j,10,3,'#5d3628');
 }else{
   shadow(46,43);
   dot(1,4,46,46,'#392418');dot(0,0,45,45,grad(-30,-30,35,35,'#a6805a','#655444','#171815','#5d4638'));
   ring(0,0,41,3,'#e5b87f85');ring(0,0,34,4,'#211913');
   dot(0,0,32,32,grad(0,-32,1,32,'#34271f','#624638','#92795c'));
   for(const x of [-10,10])for(const y of [-10,10])notch(x,y,5,5);
   wire('M-10 -10L10 10M-10 10L10 -10C39 -27 73 47 97 -4',2,'#7a1917','#dd7b54');
   wire('M-9 12L10 -8M-10 -7L9 11',1.6,'#962823','#b75133');
   path('M20 6L28 9L34 18 36 14 43 21','#0c0a08',1.1);
 }
 c.resetTransform();
 const p=c.getImageData(0,0,520,264),a=p.data;
 for(let y=0;y<264;y++)for(let x=0;x<520;x++){
   const i=(y*520+x)*4,fall=(x-251)**2/98000+(y-102)**2/48000;
   const noise=(rand()-.5)*18,s=1.08-.67*Math.min(1.55,fall*fall);
   for(let k=0;k<3;k++)a[i+k]=a[i+k]*s+noise;
 }
 c.putImageData(p,0,0);
};
