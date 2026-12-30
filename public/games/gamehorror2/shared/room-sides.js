/* Peripheral scenery for the anthology. Baked once per side, only if the
   game actually leaves a gutter. All artwork is generated locally. */
(()=>{
'use strict';
const room=Number(document.currentScript.dataset.room);
const shell=document.querySelector('.phone-shell,.phone-frame,.app-shell');
if(!shell)return;
const wide=matchMedia('(min-width:680px) and (min-height:541px)');
const W=456,H=760,panels=[];
function draw(c,room,left,parts){
 const W=c.width,H=c.height;
 let g=c.getContext('2d',{alpha:false,willReadFrequently:true});
 // Paint each moving piece only once, at its actual size. Store its pivot
 // in plate coordinates so it stays attached during crop and rotation.
 function piece(name,x,y,w,h,ox,oy,paint,optional=false){
   if(!parts){if(!optional)paint();return}
   const base=g,worker=typeof document==='undefined';
   const spr=worker?new OffscreenCanvas(w,h):document.createElement('canvas');
   if(!worker){spr.width=w;spr.height=h}
   g=spr.getContext('2d');g.translate(-x,-y);
   paint();g=base;
   parts.push({left,name,x,y,ox:ox-x,oy:oy-y,art:worker?spr.transferToImageBitmap():spr});
 }
 let seed=room*1213+(left?199:713);
 const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const ink='#07090b',dark='#100f11',silver='#b4ae97';
 function box(x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h)}
 function dot(x,y,w,h,color,a=0){g.fillStyle=color;g.beginPath();g.ellipse(x,y,w,h,a,0,Math.PI*2);g.fill()}
 function poly(points,color){
   g.fillStyle=color;g.beginPath();g.moveTo(points[0],points[1]);
   for(let j=2;j<points.length;j+=2)g.lineTo(points[j],points[j+1]);
   g.closePath();g.fill();
 }
 function line(x,y,u,v,w,color){
   g.strokeStyle=color;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke();
 }
 function cord(x,y,m,n,u,v,w,color){
   g.beginPath();g.strokeStyle=color;g.lineWidth=w;g.moveTo(x,y);g.quadraticCurveTo(m,n,u,v);g.stroke();
 }
 function stops(a,colors){colors.forEach((v,i)=>a.addColorStop(i/(colors.length-1),v));return a}
 function grad(x,y,u,v,...colors){return stops(g.createLinearGradient(x,y,u,v),colors)}
 function glow(x,y,r,col){
   const a=g.createRadialGradient(x,y,1,x,y,r);a.addColorStop(0,col);a.addColorStop(1,'#00000000');
   g.save();g.globalCompositeOperation='lighter';box(x-r,y-r,r*2,r*2,a);g.restore();
 }
 function lettering(x,y,msg,size,col,angle=0,face='monospace'){
   g.save();g.translate(x,y);g.rotate(angle);g.fillStyle=col;g.font='bold '+size+'px '+face;g.fillText(msg,0,0);g.restore();
 }
 function wear(x,y,w,h,count,col){
   for(let i=0;i<count;i++){
     const a=x+rnd()*w,b=y+rnd()*h;
     line(a,b,a+rnd()*5-2,b+1+rnd()*11,.25+rnd()*1.5,col);
   }
 }
 function tile(size,tint){
   for(let j=-1;j*size<H;j++)for(let i=-1;i*size<W;i++){
     const x=i*size-8,y=j*size-12;
     box(x,y,size,size,ink);box(x+1,y+1,size-2,size-3,tint);
     box(x+1,y+1,size-3,1,'#f4e9cd24');box(x+2,y+2,1,size-5,'#cbe0d21c');
     box(x+1,y+1,size-2,size-2,'rgba(0,0,0,'+rnd()*.24+')');
     if(rnd()<.09)cord(x+size*.3,y,x+size*.14,y+size*.5,x+size*.69,y+size,1,'#0b090988');
   }
 }
 function rail(x,y,w,h){
   box(x+5,y,w,h,'#0007');
   box(x,y,w,h,grad(x,y,x+w,y,ink,'#484c47','#959c88','#373c39','#17191a',ink,'#53615b'));
   box(x+2,y,w*.11,h,'#ffffff10');
 }
 function bolt(x,y,r=3){
   dot(x+1,y+2,r+1,r+1,'#000a');dot(x,y,r,r,'#716d5d');
   line(x-r*.65,y+1,x+r*.65,y-1,1.2,ink);
 }
 function rain(x,y,w,h,n){
   for(let i=0;i<n;i++){
     const a=x+rnd()*w,b=y+rnd()*h,r=.3+rnd()*1.8;
     dot(a,b,r,r*1.6,'#03091180');dot(a-.4,b+r,r*.7,r*.52,'#d2e8fa55');
     if(i%7===0)cord(a,b,a-2,b-16,a+1,b-23-rnd()*45,r*.7,'#9dc4ce19');
   }
 }
 function city(y,tint){
   box(0,0,W,H,grad(0,0,0,H,ink,tint,'#131923',ink));
   for(let k=0;k<3;k++){
     for(let x=-45;x<W;){
       const w=28+rnd()*84,b=y-k*14+rnd()*170+k*62;
       box(x,b,w,H-b,['#20343e','#101c25','#091116'][k]);
       line(x+6,b,x+6,b-23-rnd()*45,1,ink);
       for(let i=6;i<w-8;i+=12)for(let j=7;j<240;j+=16)if(rnd()<.27){
         const a=rnd();box(x+i,b+j,7,5,a<.3?'#94805b':a<.62?'#445556':'#252d32');
         if(a<.1)glow(x+i,b+j,18,'#c4975430');
       }
       x+=w+2;
     }
   }
 }
 function blinds(y,h){
   for(let i=y;i<y+h;i+=31){
     box(0,i,W,26,grad(0,i,0,i+27,'#596054','#1c2424','#111417'));box(0,i+26,W,3,'#000a');
   }
   for(const x of [42,375])line(x,y,x,y+h,3,ink);
 }
 function drape(x,y,w,h,cold){
   const rgb=cold?['#1f3534','#6a8479','#344e4b','#112325','#172123']:['#2a1c16','#675446','#3a2b26','#191413','#201412'];
   for(let i=0;i<w;i+=36){
     const a=x+i,b=a+20*Math.sin(i*.064),end=y+h-rnd()*9;
     g.beginPath();g.moveTo(a,y);g.lineTo(a+40,y);g.quadraticCurveTo(a+30,y+h*.57,b+42,end);
     g.lineTo(b,end-3);g.quadraticCurveTo(a-7,y+h*.61,a,y);
     g.fillStyle=grad(a,y,a+42,y,...rgb);g.fill();
     dot(a+16,y+12,5,6,ink);line(a+16,y+12,a+16,y-14,2,'#938775');
     cord(a+2,y+27,a+12,y+h*.5,b+3,end-3,1,'#d5dbb525');
   }
   line(x,y-10,x+w+18,y-10,8,ink);line(x,y-12,x+w+18,y-12,1,silver);
 }
 function timber(){
   for(let i=-15;i<W;i+=75){
     box(i,0,75,H,grad(i,0,i+75,0,'#16100f','#473126','#38261d','#31211c','#180e0d'));
     for(let j=0;j<22;j++){
       const x=i+5+rnd()*66;
       cord(x,0,x+16*rnd()-8,H*.5,x,H,.5+rnd()*2,j%2?'#160b0a42':'#b8845326');
     }
     dot(i+38,120+rnd()*500,5,18,'#100a0945');
   }
 }
 function lamp(x,y,cold=false){
   const light=cold?'#99c6b9':'#ffb568';
   line(x+4,0,x,y,4,ink);box(x-7,y-18,14,22,ink);dot(x,y+6,12,19,light);
   poly([x-14,y-12,x+14,y-12,x+55,y+4,x-55,y+4],ink);
   dot(x,y+4,55,3,light+'77');glow(x,y+18,190,light+'54');glow(x,y+17,53,light+'85');
 }
 function label(x,y,w,s){
   box(x+3,y+4,w,35,'#0008');box(x,y,w,35,'#918367');
   box(x+2,y+2,w-4,31,'#2b2721');box(x+3,y+3,w-6,29,'#a79979');
   lettering(x+11,y+24,s,16,'#231a16');wear(x,y,w,27,37,'#30191336');
 }
 function person(x,y,size,lit=false){
   g.save();g.translate(x,y);g.scale(size,size);
   const cold=room===8||room===9,guard=room===4;
   const col=lit?'#141010':'#07080b',edge=cold?'#799c9f':'#856552';
   // Feet and hands are slightly out of line with the shoulders. The body
   // is in silhouette, but light from the window still catches folds and hair.
   for(const d of [-1,1]){
     const foot=d*16+6,elbow=d*40+8,hand=d*45+11;
     line(d*13,148,foot,256,16,col);dot(foot+2,262,13,6.5,col,d*.31);
     line(d*25,48,elbow,92,19,col);line(elbow,92,hand,138+d*11,13,col);
     dot(hand,141+d*11,7,13,col,d*.19);
     for(let f=-1;f<3;f++)line(hand+f*2,143+d*11,hand+f*3+d*2,157+d*11-Math.abs(f)*2.5,2.3,col);
   }
   dot(2,20,11,26,col);
   g.beginPath();g.moveTo(-8,22);g.quadraticCurveTo(-42,29,-33,58);
   g.bezierCurveTo(-20,99,-22,111,-35,197);
   for(let i=0;i<=28;i++)g.lineTo(-35+i*3,204+Math.sin(i*.62)*6+rnd()*12);
   g.bezierCurveTo(34,136,28,96,37,53);g.quadraticCurveTo(42,30,9,21);
   g.fillStyle=grad(-35,0,46,0,edge+'75',col,'#0e0d11','#08080c',col);g.fill();
   for(let i=-5;i<=5;i++)cord(i*4,73,i*3+5,136,i*7+6,204,1+rnd()*3,edge+'13');
   if(room===11){line(-23,32,10,110,7,'#342f2a');box(-6,96,45,32,'#18171a');bolt(24,109,2)}
   if(room===8){line(1,31,5,149,2,'#655759');for(let j=0;j<5;j++)dot(3,60+16*j,1.8,1.8,'#80766b')}
   g.save();g.rotate(left?.31:-.28);
   dot(-1,-2,22,28,col);dot(1,7,16,19,grad(-16,0,19,5,'#38302c',col,'#0e0d10'));
   if(guard||cold){
     poly([-20,-10,-22,-27,17,-35,24,-16],guard?'#181f1e':'#5b6260');
     if(guard)dot(3,-11,27,4,col,-.04);else line(-12,-15,18,-18,2,'#2e2221');
   }
   if(!guard)for(let i=0;i<45;i++){
     const d=i%2?1:-1,r=rnd();
     cord(d*(6+13*r),cold?-12:-22,d*(18+r*15),9,d*(10+22*r)+12,26+rnd()*77,.8+rnd()*3,i%6?col:'#342d29');
   }
   if(lit){dot(-6,-1,2.6,1,'#ab9875');dot(8,-4,2,1,'#bf9d69')}
   else{dot(-6,-2,5,2,'#010305');dot(-5,-2,1.4,.91,edge)}
   g.restore();
   g.restore();
 }
 function finish(){
   const glowSide=left?W:0;
   box(0,0,W,H,grad(0,0,0,H,'#010205c9','#02010611','#0000001a','#03010835','#010103da'));
   box(0,0,W,H,grad(glowSide,0,W-glowSide,0,'#0201039d','#00000015','#0404050a','#0000006a','#010203df'));
   wear(0,0,W,H,1500,'#e8d6c909');
   // Seeded emulsion grain. Baked once instead of redoing a pass on every frame.
   const img=g.getImageData(0,0,W,H),d=img.data;
   for(let i=0;i<d.length;i+=4){
     const grain=(rnd()+rnd()-1)*10;
     d[i]+=grain;d[i+1]+=grain;d[i+2]+=grain;
   }
   g.putImageData(img,0,0);
 }
 const x=left?272:184;
 box(0,0,W,H,ink);
 // The commuter line. Rails and the carriage interior are reflected in wet glass.
 function train(){
   city(182,'#45627c');
   for(let j=0;j<170;j++){
     const a=rnd()*W,b=294+rnd()*175;
     box(a,b,5+rnd()*62,rnd()*2.5,j%3?'#b8daeb26':'#eeae754e');
   }
   if(!left){person(290,264,1.45);box(0,0,W,H,'#45576629')}
   rain(0,130,W,410,950);
   for(let i=0;i<3;i++){
     line(-20,135+i*17,490,198+i*17,8,'#c9e7ee0c');
     line(-20,134+i*17,490,197+i*17,1,'#c9e7ee37');
   }
   box(0,0,W,124,grad(0,0,0,124,'#383a39','#756f5c','#242829',ink));
   box(0,510,W,250,grad(0,510,0,H,ink,'#505957','#253131','#0d191f'));
   for(const y of [108,119,516,538,582]){
     box(0,y,W,8,ink);box(0,y+2,W,1,'#b9c8cd90');
   }
   rail(left?100:346,0,22,H);
   for(const p of [x-59,x+86]){
     const len=left?96:68;
     const angle=rnd()*.17-.09;
     piece('strap',p-61,99,122,len+77,p,100,()=>{
     g.save();g.translate(p,100);g.rotate(angle);
     box(-9,0,18,len,grad(-9,0,9,0,'#191c23','#655b4c','#483b34',ink));
     bolt(0,len-12);bolt(0,len-26);
     for(const [r,w,color] of [[34,13,'#101517'],[34,8,'#74776b'],[37,1,'#c7c4ac']]){
       g.beginPath();g.arc(0,len+30,r,0,Math.PI*2);g.strokeStyle=color;g.lineWidth=w;g.stroke();
     }
     box(-12,len-3,24,12,'#363532');line(-12,len,11,len,1,silver);
     g.restore();
     });
   }
   for(let j=-46;j<W;j+=140){
     box(j,609,136,167,grad(j,609,j+136,609,'#081119','#35434e','#21313a','#15232d',ink));
     for(let i=0;i<123;i+=4)line(j+i,624,j+i,H,.5,'#b2d0db1d');
     box(j,610,136,3,'#738187');box(j,698,136,6,'#04070b');
   }
   glow(x,216,246,'#5495bf27');
 }
 function photo(px,py,tilt,missing){
   g.save();g.translate(px,py);g.rotate(tilt);
   box(-63,-77,141,181,'#0009');box(-70,-90,140,180,grad(-70,-90,75,86,'#796a55','#dbccb3','#7e715d'));
   box(-61,-80,122,129,'#17191a');
   box(-55,-75,110,119,grad(0,-75,0,44,'#293534','#76664f','#1c1c1c'));
   for(const X of [-36,-5,22]){
     line(X,-73,X,44,5,'#0c131794');line(X+3,-73,X+3,44,1,'#a89d7844');
   }
   if(!missing)person(1,-17,.32,true);
   else for(let i=0;i<19;i++)line(-10+rnd()*30,-44+rnd()*32,-17+rnd()*28,28+rnd()*17,1.2,ink);
   wear(-55,-75,104,112,160,'#efd4bd27');
   lettering(-51,75,missing?'06 / 07':'KOS MELATI',12,'#5d4131',-.03,'Georgia');
   box(-24,-99,54,17,'#b59367a1');g.restore();
 }
 function oldKey(px,py,a){
   g.save();g.translate(px,py);g.rotate(a);
   const brass=grad(-14,0,13,0,'#382212','#bd9458','#725332','#efc882','#452b14');
   box(-4,9,8,89,brass);box(2,75,15,8,brass);box(2,87,13,11,brass);
   dot(0,0,17,22,brass);dot(0,0,11,15,'#1d1612');box(-8,22,16,5,brass);g.restore();
 }
 function apartments(){
   if(room===1){
     if(left){
       timber();glow(245,314,309,'#cd8c533e');
       box(12,243,424,51,'#090606');box(12,238,424,44,'#462c1a');
       line(12,238,436,238,3,'#79654b');
       for(let j=0;j<3;j++){
         const u=101+120*j;
         bolt(u,260,6);cord(u,260,u+10,298,u-9,286,5,'#96714d');
         if(j!==1)piece('key',u-55,277,94,130,u-7,281,()=>oldKey(u-7,300,j?.22:-.09));
         if(j===1)line(u,283,u-4,316,2,'#a88454');
         label(u-37,174,74,'0'+(6+j));
       }
       photo(237,512,-.14,true);
       wear(0,0,W,H,800,'#20080533');
     }else{
       city(260,'#5b6764');rain(0,100,W,H,1400);
       line(33,130,409,538,21,'#1d1711');line(409,130,33,538,21,'#1d1711');
       rail(166,0,15,H);rail(226,0,15,H);
       drape(275,71,197,H,false);drape(-30,71,122,H,false);
       person(196,346,.9);glow(160,188,227,'#e9cd9c35');
     }
   }
   if(room===3){
     g.save();g.translate(W,0);g.rotate(Math.PI/2);g.scale(H/W,W/H);timber();g.restore();
     if(left){
       photo(212,431,-.42,false);photo(304,347,.1,true);
       oldKey(314,584,.84);
       cord(136,0,420,282,73,315,5,ink);
       dot(77,309,21,13,ink,.5);dot(72,307,8,8,'#303232');
       line(49,298,68,311,9,'#282b2f');
     }else{
       g.save();g.translate(155,437);g.rotate(.22);
       box(-112,-120,255,314,'#000a');box(-119,-132,251,314,grad(-106,-132,51,188,'#a39677','#655136'));
       for(let y=-100;y<173;y+=20)line(-119,y,132,y,1,'#2731327d');
       line(-88,-132,-88,182,1,'#5e342b');
       lettering(-76,-69,'Raka,',22,'#33291f',0,'Georgia');
       for(const [i,t] of ['jangan kasih tahu','mereka aku di sini.','Tolong.'].entries())lettering(-77,-30+i*39,t,17,'#30231a',-.015,'Georgia');
       for(let j=0;j<3;j++)line(-81,5+j*3,76,5+j*4,1.4,'#43241f');
       g.restore();
       piece('ink',42,522,186,84,155,554,()=>{
         g.save();g.translate(155,437);g.rotate(.22);
         lettering(-74,125,'Masih dengar aku?',16,'#2c0a09',-.03,'Georgia');
         for(let k=0;k<4;k++)line(-69,134+k*2,57-k*9,133+k*2,1,'#491b18a6');
         g.restore();
       },true);
       cord(20,H,372,686,303,421,6,ink);box(297,399,13,42,'#121519');box(299,388,9,12,'#766e63');
     }
     box(0,0,W,H,'#03071257');glow(left?W:0,396,398,'#4d8c9d60');
   }
   if(room===6){
     box(0,0,W,H,'#2d1920');
     for(let j=0;j<H;j+=42)for(let i=0;i<W;i+=38){
       const a=i+(j%84?16:0);
       for(let k=0;k<4;k++){const t=k*Math.PI/2;dot(a+Math.cos(t)*7,j+Math.sin(t)*7,8,3,'#7042436e',t)}
       dot(a,j,2,2,'#b0875e6b');
     }
     if(left){
       blinds(52,350);glow(x,170,197,'#606b934e');
       for(let i=0;i<7;i++)line(0,110+i*36,W,169+i*43,4,'#bcacba57');
       cord(345,47,355,264,299,471,2,'#97816e');dot(299,471,6,16,'#937858');
     }else{
       g.save();g.translate(182,322);g.rotate(.12);
       dot(8,8,111,114,'#0009');dot(0,0,113,113,ink);dot(0,0,100,100,'#937960');dot(0,0,96,96,'#483b34');
       for(let i=0;i<60;i++){g.rotate(Math.PI/30);line(0,93,0,i%5===0?75:88,i%5===0?4:1,'#bba184')}
       line(0,0,52,-5,8,ink);line(0,0,0,76,5,ink);dot(0,0,6,6,silver);
       g.restore();glow(x,376,230,'#86364d49');
       piece('seconds',172,228,20,116,182,322,()=>{
         line(182,338,182,238,2,'#c74739');dot(182,322,4,4,'#736151');
       });
     }
     for(let j=0;j<4;j++){
       cord(-15,601+j*53,x,428+j*60,W+10,609+j*37,84,'#170e12');
       cord(-15,596+j*53,x,428+j*60,W+10,609+j*37,79,j%2?'#3f3538':'#433538');
       cord(-15,571+j*53,x,394+j*60,W+10,583+j*37,2,'#b5937948');
     }
   }
   if(room===16&&!left){
     // The treadle faces the doll. Red thread runs up to the rafters.
     timber();box(0,0,W,H,'#0b161a80');
     for(let j=0;j<12;j++)cord(0,105+j*8,102+j*4,65+j*14,350,0,1,'#b6aea01c');
     line(0,98,W,98,18,'#19130f');drape(355,94,123,666,false);
     box(0,519,W,241,'#0e0c0b');box(0,550,W,36,grad(0,550,0,586,'#764e31','#2f1f1b','#130e0c'));
     box(0,483,W,69,grad(0,483,0,552,'#2c1d18','#76553b','#38201a'));
     for(let j=0;j<201;j++)box(rnd()*W,483+rnd()*68,rnd()*76,.53,j%3?'#24181072':'#d1a98e60');
     line(0,551,W,551,2,'#b4946b');wear(0,552,W,33,320,'#2417106d');
     for(const a of [72,307]){rail(a,581,19,231);line(a+8,586,184,748,6,'#211a15')}
     for(const a of [327,347])line(a,373,a-75,H,4,'#211811');
     dot(194,509,174,17,'#090604a8');
     const black=grad(160,303,165,475,'#76756a','#262525','#0a0c10','#171919','#0c0909','#332c25');
     const brass=grad(46,276,281,436,'#40301c','#e8cc89','#836038','#c7ae76','#342419');
     const cold=grad(41,317,117,319,'#161514','#767062','#c7bfaa','#524f46','#17191a');
     box(27,481,298,27,'#161314');box(30,484,294,9,'#494136');
     box(28,492,296,2,'#b79a64');box(28,498,296,1,'#a8834f');
     box(42,478,92,11,cold);box(59,479,34,2,ink);box(72,484,25,1.5,ink);
     g.save();g.translate(322,363);g.scale(.66,1);
     for(let j=0;j<8;j++){
       g.rotate(Math.PI/4);cord(0,0,-8,47,0,75,8,'#191716');cord(-2,10,-10,47,-2,74,1.5,'#b3a687');
     }
     for(const [r,w,col] of [[74,15,ink],[80,2,'#837258'],[68,2,'#98836a'],[17,10,'#625645']]){
       g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.strokeStyle=col;g.lineWidth=w;g.stroke();
     }
     bolt(0,0,13);g.restore();line(288,360,319,362,13,'#29241c');
     // Arched cast iron throat and hand-painted vine.
     g.beginPath();g.moveTo(61,324);g.bezierCurveTo(98,290,163,328,251,298);
     g.quadraticCurveTo(299,286,293,349);g.lineTo(284,440);
     g.quadraticCurveTo(283,463,309,470);g.lineTo(309,482);
     g.lineTo(190,482);g.bezierCurveTo(225,466,235,371,188,362);
     g.bezierCurveTo(140,348,112,350,98,390);g.lineTo(62,398);
     g.closePath();g.fillStyle=black;g.fill();g.lineWidth=2;g.strokeStyle='#957a53';g.stroke();
     cord(91,323,186,333,275,303,1.6,brass);cord(95,361,154,323,225,366,2,brass);
     for(let j=0;j<7;j++){
       const a=126+14*j,b=339+Math.sin(j*.85)*3;
       dot(a,b,8,3,brass,-.37);dot(a,b+4,6,1.9,'#7a5c38',.49);
     }
     for(let j=0;j<8;j++)dot(257+Math.sin(.785*j)*13,387+Math.cos(.785*j)*32,6,14,brass,-j*.785);
     bolt(257,387,7);box(221,462,72,2,brass);box(214,471,83,3,'#9c875d');
     wear(227,339,54,111,215,'#cab18829');
     line(67,293,67,451,6,cold);box(47,312,56,93,cold);box(49,403,52,7,'#15110e');
     for(let j=0;j<6;j++)line(60+6*j,323,60+6*j,392,1.6,'#453e34');
     for(const [a,b] of [[75,330],[95,390],[108,359],[240,325]])bolt(a,b,a===108?11:4);
     line(233,233,233,310,5,'#9c957d');
     box(214,252,39,49,grad(214,0,253,0,'#210c0b','#af3321','#68140e','#370b0c'));
     for(let j=0;j<37;j++)line(214,252+rnd()*40,252,256+rnd()*44,1,'#db685448');
     for(const b of [250,301])dot(233,b,24,6,brass);
     cord(237,254,238,145,196,0,1.7,'#bb3c30');cord(211,272,147,272,68,299,1.5,'#b63b2b');
     line(68,299,106,355,1.4,'#79180f');line(106,355,77,411,1.6,'#911315');
     poly([30,474,146,472,188,510,196,573,170,617,26,587,37,529,11,501],
       grad(34,473,62,610,'#213031','#42605a','#314a43','#131d1d','#2b3f39'));
     for(let j=0;j<15;j++)cord(40+j*7,477,27+j*11,517,53+j*8,592+j,1+j%5,'#000a0f44');
     for(let j=0;j<21;j++){
       const a=32+j*7,b=583+j*1.48;
       line(a,b,a+5,b+.4,1.2,'#d39e62');line(a,b+5,a-3+rnd()*12,b+14+rnd()*31,.94,'#88917b');
     }
     cord(90,514,135,538,94,572,2,'#821f14');cord(94,572,40,612,244,689,1.7,'#ae3326');
     for(const [a,b,r] of [[259,520,15],[304,538,10],[224,543,9]]){
       dot(a+3,b+3,r*1.25,r*.71,ink);dot(a,b,r*1.15,r*.71,brass);
       dot(a,b,r*.92,r*.53,'#715236');dot(a-r*.37,b,r*.19,r*.14,ink);dot(a+r*.37,b,r*.19,r*.14,ink);
     }
     box(57,441,8,29,cold);box(50,468,24,6,'#988a6e');
     glow(88,445,179,'#dc924343');glow(230,275,213,'#744b311f');
     piece('stitch',70,410,19,67,78,414,()=>{
       line(78,410,78,453,6,'#57483c');line(76,410,76,453,2,'#beb699');
       bolt(78,451,4);line(78,455,78,472,1.65,'#f4ecdc');line(81,411,81,470,1.4,'#ba3525');
     });
   }
   if(room===16&&left){
     timber();box(0,0,W,H,'#10171990');
     const sx=250,y=261;
     glow(sx+51,y,245,'#8c67484d');
     for(let j=0;j<3;j++)cord(sx+106*(j-1),0,sx+(j-1)*81,131,sx+(j-1)*42,y+67,1.4,j===1?'#a94136':'#90755b');
     g.save();g.translate(sx,y);g.rotate(-.11);
     const angle=-.37;
     const hollow={x:sx+20*Math.cos(angle)+3*Math.sin(angle),y:y+20*Math.sin(angle)-3*Math.cos(angle)};
     piece('pupil',hollow.x-9,hollow.y-9,18,18,hollow.x,hollow.y,()=>{
       dot(hollow.x,hollow.y,6,6,'#604936');dot(hollow.x,hollow.y,4,4,ink);
       dot(hollow.x-2,hollow.y-2,1.8,1.4,'#eee3be');
     },true);
     // Tarnished brass pivots, a mismatched shin and loose thread at the heel.
     function segment(x,y,X,Y,width){
       const a=Math.atan2(Y-y,X-x),length=Math.hypot(X-x,Y-y);
       g.save();g.translate(x,y);g.rotate(a);
       const d=width/2;
       line(0,4,length,4,width+2,'#000000b3');
       line(0,0,length,0,width,grad(0,-d,0,d,'#39241c','#8e6e52','#ad8a69','#49342c','#181214'));
       for(let j=0;j<7;j++)line(0,rnd()*width-d,length,rnd()*width-d,.75,'#26191280');
       for(const end of [0,length]){
         dot(end,0,d+1,d+1,'#3a2b24');dot(end-1,-1,d-1,d-1,'#745742');bolt(end,0,3.2);
       }
       g.restore();
     }
     for(const d of [-1,1]){
       segment(d*25,105,23*d,177,23);
       segment(23*d,177,31*d+8,225+d*11,19);
       dot(35*d+8,233+d*11,19,11,'#1b1013',.25*d);
       line(20*d+8,230+d*11,43*d+8,226+d*11,2,'#815236');
       const hand=d<0?-77:83,h=d<0?124:64;
       segment(d*29,54,d*55,91,19);segment(d*55,91,hand,h,14);
       dot(hand,h+5,9,12,'#6b503e');
       for(let j=0;j<4;j++){
         const u=hand-6+j*3.5;
         line(u,h+10,u+d*4,h+22-(j-1)**2,3,'#927152');
         line(u-1,h+15,u+3,h+14,1,'#30231e');
       }
       cord(hand,h+4,hand+d*9,-63,hand+d*24,-436,1.3,'#ab9882');
     }
     // Sewn bodice and frayed hem, with one row of faded flower printing.
     poly([-35,39,31,39,43,62,27,79,59,163,-58,154,-29,81,-46,66],
       grad(-50,0,56,0,'#241216','#71332c','#291c1b','#672c2c','#170f14'));
     for(let j=-7;j<=7;j++){
       line(j*3,81,j*7,151+j*.7,j%3?2:5,'#10091161');
       cord(j*7,153+j*.7,j*8,166,j*6+5,151+rnd()*23,1,'#967967');
       for(let k=0;k<4;k++)dot(j*7+Math.sin(k*1.57)*2,141+j+Math.cos(k*1.57)*2,.9,1.5,'#bca381a5');
     }
     line(-31,86,32,88,5,'#2c1d17');line(-31,85,32,87,1,'#b59875');
     poly([-35,38,-3,66,0,43,13,62,31,41],'#ad9776');
     dot(3,65,6,5,'#2b1814');bolt(3,65,3);
     g.save();g.rotate(-.26);
     for(let j=0;j<115;j++){
       const d=j%2?-1:1;
       cord(d*rnd()*26,-57,d*(55+rnd()*44),-28,d*(34+rnd()*45),39+rnd()*88,1+rnd()*5,j%9?'#100c0e':'#46332c');
     }
     const glaze=stops(g.createRadialGradient(-16,-21,1,-8,-9,73),['#d8c6a9','#b6a084','#775c49','#37211d','#100d11']);
     dot(0,-4,53,61,'#160e0c');dot(0,-6,51,59,glaze);dot(2,17,38,39,glaze);
     for(let j=0;j<600;j++){
       const a=rnd()*6.28,r=Math.sqrt(rnd());
       dot(Math.cos(a)*47*r,Math.sin(a)*52*r-5,.3+rnd()*.9,.4+rnd(),j%3?'#412a2555':'#ffe2bf40');
     }
     for(const d of [-1,1]){
       const ex=d*20,ey=d*-3;
       cord(ex-14,ey-15,ex-2,ey-24,ex+14,ey-15,2.1,'#281b1b');
       dot(ex,ey+3,18,16,'#6e493955');dot(ex,ey,16,14,'#392821');
       dot(ex,ey,14,12,'#08080b');
       if(d===-1){
         dot(ex-1,ey+1,12,10,grad(ex-9,ey,ex+8,ey,'#726959','#d8c9b2','#4b4139'));
         dot(ex-2,ey-1,8.5,9,'#36273d');dot(ex-2,ey-1,5.5,6,ink);
         dot(ex-5,ey-4,2.5,1.7,'#d1e7df');dot(ex-1,ey+3,1.3,.9,'#dfc1a4');
       }else{
         for(let j=0;j<7;j++)line(ex+12*Math.cos(j*.47),ey+11*Math.sin(j*.47),ex+12*Math.cos(j*.47)+2,ey+17*Math.sin(j*.47),1.4,'#231418');
         cord(ex+1,ey+4,ex-7,ey+41,ex+19,91,2,'#751d19');
       }
     }
     dot(2,15,6,4,'#583c2e');dot(0,13,5,3,'#baa384');
     cord(-20,32,1,21,19,31,5,'#43181a');
     cord(-20,32,0,29,19,31,2,'#110c10');
     for(let j=-18;j<=19;j+=6)line(j,25+j*j*.012,j+3,34+j*j*.011,1.45,'#1b1214');
     for(const [start,top] of [[-10,-63],[44,-16],[-41,19]]){
       let a=start,b=top;
       for(let j=0;j<8;j++){
         const end=a-Math.sign(start)*(rnd()*5),down=b+2+rnd()*5;
         line(a,b,end,down,1.4,'#3e251f');line(a+1,b,end+1,down,.7,'#e3bf946b');
         a=end;b=down;
       }
     }
     for(let j=0;j<39;j++)cord(rnd()*55-29,-58,-48+rnd()*21,-44,-42+rnd()*16,31+rnd()*43,j%4?1.3:3,j%6?'#130e10':'#402d22');
     g.restore();
     cord(-40,210,-15,252,52,252,1.5,'#952f26');
     g.restore();
     box(0,563,W,35,'#221c14');box(0,563,W,4,'#95826a');box(0,598,W,162,ink);
     glow(x,263,219,'#b97b3c1d');
   }
 }
 function electronics(){
   // Galvanised fuse cabinet, surveillance monitors and the broadcast console.
   box(0,0,W,H,room===2?'#37372c':room===4?'#13251f':'#251c1b');
   for(let j=0;j<14;j++){
     const a=rnd()*W;
     cord(a,-30,a+310*rnd()-140,246,a*1.2,671,3+rnd()*12,j%4?ink:'#3f231d');
   }
   if(room===2){
     if(!left){
       tile(72,'#34413c');rail(318,0,32,H);
       for(let k=0;k<7;k++){
         const sx=68+k*15;
         cord(sx,-16,sx+113,277,sx+21,453,9,k%2?'#201817':'#151414');
       }
       box(53,423,215,248,'#1d1a16');box(59,430,204,215,'#525345');
       label(96,470,124,'BAHAYA');
       poly([156,515,111,594,202,594],'#ab8a43');poly([166,529,142,554,156,554,148,583,172,547,156,547],ink);
       glow(190,413,180,'#87865949');
     }else{
       const y=246;
       box(63,y-57,365,408,'#0009');
       box(49,y-68,365,408,grad(41,0,398,0,'#151612','#605e48','#3b4034','#272921'));
       for(const a of [67,395])for(const b of [y-48,y+315])bolt(a,b,7);
       label(163,y-49,120,'JALUR 05');
       box(105,y,253,118,ink);box(116,y+11,231,96,'#151d14');
       for(let j=0;j<6;j++){
         box(121+j*37,y+29,33,58,j===5?'#4f1c13':'#0b100a');
         lettering(126+j*37,y+71,'000205'[j],36,'#989468');
       }
       for(let j=0;j<4;j++){
         const m=105+j*62;
         box(m,y+155,56,114,'#83836d');box(m+6,y+172,44,80,'#282526');
         box(m+2,y+178+(j===2?48:0),52,29,j===2?'#732816':'#0c0f11');
         for(let k=0;k<4;k++)line(m+9,y+183+(j===2?48:0)+k*5,m+46,y+183+(j===2?48:0)+k*5,1,'#998d7760');
       }
       dot(330,y+301,6,6,'#d05430');glow(330,y+301,38,'#d948266b');wear(55,y-60,360,366,750,'#0605032c');
       piece('overload',257,474,146,146,330,547,()=>{
         dot(330,547,4,4,'#ffe1ba');glow(330,547,69,'#ff471fe6');
         line(289,528,337,528,2,'#d57746aa');
       },true);
     }
   }
   if(room===4){
     for(let j=-1;j<4;j++){
       const a=left?88:27,b=64+j*222;
       box(a-22,b-16,369,220,ink);box(a-15,b-11,354,212,'#26352f');
       box(a-9,b-4,342,183,'#090e0c');
       const live=left?j===1:j===0;
       g.save();g.beginPath();g.roundRect(a,b,324,171,20);g.clip();
       box(a,b,324,171,grad(a,b,a,b+171,'#0c1c15',live?'#51765a':'#203128','#12221b'));
       if(live){
         for(let k=0;k<12;k++)line(a+k*30,b+40,a+k*30,b+167,6,'#0d1a12');
         for(const v of [60,108])line(a,b+v,a+324,b+v,3,'#09110f');
         if(left)person(a+203,b+74,.54);
         else{line(a,b,a+62,b+172,14,ink);line(a+94,b+4,a+92,b+173,6,ink)}
         glow(a+129,b+55,85,'#97ce7946');
       }
       for(let k=0;k<690;k++)box(a+rnd()*324,b+rnd()*171,2+rnd()*18,rnd()*2,'#d6f3d017');
       for(let k=0;k<170;k+=4)box(a,b+k,324,1,'#03080589');
       lettering(a+17,b+25,j===2?'NO SIGNAL':'CAM 0'+(j+(left?1:4)),12,'#b7d6bd');
       g.restore();
       dot(a+303,b+191,3,3,live?'#77b156':'#8f2f1a');
       if(live)piece('retrace',a+8,b,308,20,a,b,()=>{
         for(let k=0;k<17;k++)box(a+8,b+k,308,1,'rgba(171,245,183,'+(k*k/1340)+')');
         box(a+8,b+17,308,2,'#c1e2b58b');
       },true);
     }
   }
   if(room===12){
     for(let k=0;k<25;k++){
       const u=19*k;
       box(u,0,19,498,grad(u,0,u+19,0,'#141313','#3c3026','#0c0d0e'));
     }
     box(0,482,W,278,grad(0,482,0,751,'#271f1f','#4a3d30','#0f1112'));
     for(let i=0;i<9;i++){
       const a=26+52*i,y=560+rnd()*112;
       line(a,548,a,720,7,ink);box(a-13,y,26,40,grad(0,y,0,y+40,'#5e5d51',ink,'#3d3a34'));
       line(a-13,y+19,a+13,y+19,2,silver);
       for(let j=0;j<12;j++)box(a+10,548+j*14,7,1,'#9a8d70');
       dot(a,514,5,4,i%4?'#7c4521':'#8c1f19');
     }
     if(left){
       g.save();g.translate(254,317);g.rotate(-.24);
       line(-220,310,0,100,32,ink);line(-220,300,0,90,3,'#59605c');
       cord(-126,232,187,382,5,37,7,ink);
       box(-48,-102,96,190,grad(-48,0,48,0,ink,'#6d6956','#494642',ink));
       dot(0,-102,48,32,'#46423a');
       for(let k=-117;k<69;k+=7)line(-43,k,43,k,4,'#090b0c');
       for(let k=-37;k<43;k+=5)line(k,-119,k,62,1,'#a6a19075');
       box(-49,62,98,32,'#222425');box(-49,70,98,3,'#7c6853');
       box(-18,92,36,44,ink);bolt(0,112,8);g.restore();
       glow(230,231,218,'#b2612947');
     }else{
       for(const y of [183,338]){
         box(54,y-21,288,142,ink);box(71,y,254,95,grad(74,y,74,y+94,'#73502d','#c79150','#5b391d'));
         for(let j=0;j<33;j++){
           const a=-.68+j*.0425;
           line(198+Math.sin(a)*132,y+153-Math.cos(a)*132,198+Math.sin(a)*147,y+153-Math.cos(a)*147,j%4?1:2,j>24?'#701811':ink);
         }
         piece('needle',194,y+9,8,86,198,y+93,()=>{
           line(200,y+93,200,y+12,2,'#14060055');
           line(198,y+93,198,y+11,2,ink);dot(198,y+92,3,2,ink);
         });
         lettering(182,y+76,'VU',19,'#38241a');glow(192,y+34,123,'#b76c2529');
       }
     }
   }
 }
 function forest(x1,y1,w,h,n){
   for(let j=0;j<n;j++){
     const a=x1+rnd()*w,b=y1+rnd()*h,angle=rnd()*80-40,t=4+rnd()*16;
     const col=j%4?'#0c1412':'#14221c';
     line(a,b,a+angle,b-h,t,col);
     line(a-t*.4,b,a+angle-t*.4,b-h,t*.1,'#89907424');
     for(let i=0;i<5;i++){
       const d=i%2?-1:1,r=40+rnd()*147;
       const dest=a+d*r,s=b-h+i*h*.13;
       cord(a+angle*(1-i*.13),s,dest,s-24,dest,s-120,t*.3,col);
       for(let k=0;k<23;k++)dot(dest+rnd()*99-45,s-134+rnd()*70,12+rnd()*24,2+rnd()*10,col,d*rnd());
     }
   }
 }
 function street(){
   if(room===5){
     city(320,'#31403c');
     for(let i=0;i<7;i++)cord(0,74+i*15,x+(i%3)*120,188+rnd()*180,W,170+rnd()*50,1+rnd()*4,ink);
     forest(-65,572,557,415,6);
     for(let i=0;i<W;i+=38){
       poly([i-9,301,i,273,i+9,301,i+4,304,i+4,H,i-4,H,i-4,304],ink);
       line(i-3,307,i-3,H,1,'#585952');
     }
     for(const y of [342,517]){
       box(0,y,W,18,ink);line(0,y,W,y,2,'#817d68');
     }
     if(left){
       line(270,0,265,H,45,'#22221f');line(255,0,250,H,3,'#4a4233');
       g.save();g.translate(263,358);g.rotate(-.09);
       box(-140,-37,280,74,'#a49b7e');box(-136,-33,272,66,'#16372d');
       lettering(-120,11,'GG. MELATI',35,'#c5b894');wear(-136,-33,266,55,220,'#1619164c');bolt(-128,0);bolt(128,0);g.restore();
       lamp(173,159);
       piece('moth',152,169,42,26,173,182,()=>{
         poly([172,182,155,171,160,186,169,189,179,189,191,174,174,181],'#19120c');
         line(173,179,171,192,2,'#59432b');dot(163,182,2,1,'#9e7d5a');
       },true);
     }else{
       person(207,389,1.14);glow(165,413,216,'#99571a44');
       line(41,0,69,H,37,'#1b1712');
       for(let j=0;j<10;j++)cord(67,298,63+rnd()*146,146,86+rnd()*174,57+rnd()*127,3,ink);
     }
   }
   if(room===14){
     box(0,0,W,H,grad(0,0,0,H,'#162022','#494d39','#131b15'));
     for(let j=0;j<3;j++){
       forest(-25,353+70*j,534,369+60*j,10);
       box(0,0,W,H,'#4d533322');
     }
     box(0,470,W,290,grad(0,460,0,H,'#0a1010','#292722','#050506'));
     const edge=left?W:0,sign=left?-1:1;
     poly([edge,469,edge+sign*35,469,edge+sign*390,H,edge,H],'#615b433d');
     line(edge+sign*25,469,edge+sign*400,H,10,'#a0987545');
     for(let i=0;i<5;i++){
       const d=1-i*.18,a=edge+sign*(53+331*d),b=460+d*148;
       box(a,b-126*d,24*d,126*d,'#626356');box(a,b-109*d,24*d,40*d,ink);
       box(a+2,b-104*d,20*d,13*d,'#c38a41');glow(a+13,b-99*d,55*d,'#ef9b5944');
     }
     if(left){
       rail(218,282,14,269);
       g.save();g.translate(225,278);g.rotate(.08);
       poly([0,-92,92,0,0,92,-92,0],'#9c7633');poly([0,-84,84,0,0,84,-84,0],ink);poly([0,-79,79,0,0,79,-79,0],'#bb9444');
       cord(-9,52,-20,12,15,-1,14,ink);line(15,2,15,-23,14,ink);poly([-6,-18,15,-51,36,-18],ink);
       wear(-50,-40,100,90,140,'#24150d36');g.restore();
     }else{
       person(182,357,.52);glow(244,416,107,'#ebd69b51');
       for(const a of [206,289]){dot(a,414,11,6,'#dbbb7f');glow(a,414,62,'#e9bf6f90')}
       piece('hiBeam',119,335,258,159,248,414,()=>{
         for(const a of [206,289]){
           glow(a,414,79,'#ffe0a5c1');dot(a,414,10,5,'#ffefd2');
           box(a-44,413,88,1,'#fff4d86b');
         }
       },true);
     }
     rain(0,0,W,H,740);
     poly([left?0:W,H,edge,H,edge,645,left?0:W,504],ink);
     line(left?0:W,509,edge,649,2,'#92846a66');
   }
   if(room===15){
     city(143,'#473f36');rain(0,0,W,H,1060);
     for(let j=0;j<8;j++)box(j*60,0,60,135+(j%2)*10,j%2?'#482219':'#967146');
     lamp(x,179);
     for(const a of [22,402]){box(a,0,31,H,'#251911');line(a+4,0,a+4,H,1,'#93704d')}
     box(0,495,W,265,'#2e1b11');box(0,495,W,20,'#704624');
     for(let j=0;j<6;j++){box(0,521+j*43,W,5,'#100a08');box(0,526+j*43,W,2,'#754c2c')}
     if(left){
       const steel=grad(145,350,369,350,'#28221d','#867762','#433624','#181918','#6f5840');
       cord(179,405,230,174,318,404,14,ink);
       poly([179,465,95,360,127,371,200,416],steel);dot(111,365,16,5,ink,.34);
       dot(250,461,115,69,steel);box(157,393,186,65,steel);dot(250,395,93,18,'#867962');dot(250,391,87,13,'#30251d');
       dot(250,381,21,18,ink);
       for(let k=0;k<5;k++)cord(105+k*2,357,52+rnd()*128,296,117+k*4,220,3+rnd()*10,'#edd8af0b');
       for(const a of [0,8])piece('steam',60+a,253,91,102,111,354,()=>{
         for(let k=0;k<9;k++)cord(107+a,350,78+k*5,322,122+k*2,258+k,2+k*.86,'#fee3bd16');
       },true);
     }else{
       for(const [j,msg] of ['KOPI','JAHE','TEH'].entries()){
         const a=29+j*90;
         g.save();g.translate(a,258+j*13);g.rotate((j-1)*.09);
         line(24,-153,24,8,2,ink);box(0,0,56,135,'#937649');bolt(24,7);
         Array.from(msg).forEach((ch,i)=>lettering(17,39+i*27,ch,24,'#321913',0,'Georgia'));g.restore();
         dot(a+32,499,40,8,'#655341');box(a+8,438,51,60,'#1e0f0a');box(a+8,430,50,67,'#f1c37220');
         dot(a+33,430,25,7,'#b5905859');line(a+14,433,a+14,490,3,'#efc57a55');
       }
     }
     glow(x,392,276,'#e4802938');
   }
 }
 function facility(){
   if(room===7){
     box(0,0,W,H,'#313935');
     for(let i=0;i<5100;i++){
       const a=rnd()*W,b=rnd()*H;
       dot(a,b,.4+rnd()*7,.5+rnd()*4,i%3?'#171b1728':'#a19c8a1d');
     }
     for(let j=0;j<4;j++)line(0,165*j,W,165*j,2,'#0c1012');
     for(const a of [104,138,178,392])rail(a,0,26,H);
     for(let j=0;j<5;j++){
       box(89,75+j*148,130,18,'#171815');bolt(98,84+j*148);bolt(211,84+j*148);
     }
     if(left){
       const a=267,b=365;
       g.strokeStyle='#55291e';g.lineWidth=16;g.beginPath();g.arc(a,b,95,0,Math.PI*2);g.stroke();
       for(let i=0;i<8;i++)line(a,b,a+Math.cos(i*.785)*95,b+Math.sin(i*.785)*95,9,'#51261f');
       dot(a,b,24,24,'#261913');bolt(a,b,12);glow(217,305,235,'#c9955338');
       piece('leak',256,462,22,32,267,464,()=>{
         cord(266,463,256,482,267,484,4,'#819397');
         dot(267,481,6,9,'#57636b');dot(265,482,2,4,'#ccd3c9');
       },true);
     }else{
       lettering(210,273,'IV',62,'#8a9074');
       lettering(216,330,'POMPA',25,'#919074');
       poly([331,378,244,378,244,362,213,390,244,419,244,402,331,402],'#919074');
       wear(210,226,127,174,600,'#1c261f65');
     }
     for(let k=0;k<8;k++)cord(0,k*9,x,417-k*50,W,65+k*7,2+rnd()*6,ink);
   }
   if(room===8){
     tile(79,'#45554e');
     if(left){
       drape(-22,94,263,665,true);
       person(327,295,1.22);
       box(0,0,W,H,'#35555835');
       drape(365,94,100,655,true);
     }else{
       rail(187,138,11,615);
       line(112,145,268,145,7,'#25312f');line(112,143,268,143,1,'#9ea99b');
       for(let j=0;j<2;j++){
         const a=j===0?112:265,b=j===0?184:222;
         cord(a,143,a-14,166,a,b,2,'#bcc1a7');
         poly([a,b-16,a-35,b+21,a-38,b+110,a,b+135,a+35,b+110,a+34,b+21],'#b7d3c25b');
         box(a-31,b+64,62,48,j===0?'#461519cc':'#97c0ad84');
         box(a-23,b+28,48,50,'#b2ae91');
         lettering(a-18,b+47,j===0?'O +':'NaCl',12,'#273c33');
         for(let i=0;i<5;i++)line(a-15,b+51+i*4,a+11,b+51+i*4,.8,'#454b41');
         line(a-31,b+26,a-32,b+101,2,'#edffeb7d');
         box(a-6,b+128,12,28,'#91b496');
         piece('iv',a-6,b+125,12,16,a,b+128,()=>{
           dot(a,b+133,4,6,j===0?'#6c0e14':'#9bc0b5');
           dot(a-2,b+131,1,2,'#ffffffa6');
         },true);
         cord(a,b+155,a+14,600,j===0?362:15,640,2,'#bcccb9');
       }
       glow(229,230,248,'#589b944c');
     }
     for(const y of [563,631]){box(0,y,W,15,ink);box(0,y+2,W,6,'#6a7870')}
   }
   if(room===9){
     const col=left?96:12;
     tile(65,'#263135');
     for(let j=3;j>=0;j--){
       const b=j*184+5;
       box(col,b,350,182,ink);
       box(col+4,b+5,342,165,grad(col,b,col+227,b+204,'#1b2428','#617173','#445356','#1a2225'));
       if(!left&&j===1){
         box(col,b+124,350,52,'#040507');box(col,b+173,350,20,'#3f4c4c');
         box(col,b+173,350,3,'#97a09e');
         for(let m=0;m<7;m++)cord(col+10,b+169-m,col+38,b+139,col+167,b+164-m,1.6,'#6480871e');
       }
       for(const a of [col+15,col+335]){bolt(a,b+18);bolt(a,b+101)}
       for(let i=0;i<148;i++)box(col+12+rnd()*260,b+10+rnd()*104,18+rnd()*55,.38,'#ccd5c825');
       box(col+92,b+71,172,41,'#040607');box(col+96,b+72,164,18,grad(0,b+72,0,b+90,'#859399','#404c52','#1f252a'));
       label(col+140,b+18,74,'C / '+(17+j+(left?0:4)));
       if(left&&j===2){
         cord(col+221,b+78,col+278,b+133,col+199,b+156,2,'#bebaae');
         piece('tag',242,517,132,151,col+197,b+161,()=>{
         g.save();g.translate(col+201,b+151);g.rotate(.32);
         box(-12,0,85,118,'#bbaa8e');dot(0,11,6,6,ink);lettering(0,46,'TITIP',16,'#54231c');
         for(let z=0;z<7;z++)line(-2,54+z*7,62,54+z*7,1,'#6c6455');
         g.restore();
         });
       }
     }
     // Rime and long scrapes reach past the lip, unlike the reflection
     // in a closed steel drawer. Keep the hand attached to that one edge.
     if(!left){
       const lip=363;
       for(let k=0;k<110;k++){
         const u=col+29+rnd()*294;
         line(u,lip,u+2,lip+4+rnd()*8,.5+rnd()*1.8,k%3?'#d0e4e574':'#27303a8a');
       }
       for(let j=0;j<4;j++){
         const u=col+209+j*15;
         for(let k=0;k<5;k++){
           const n=rnd()*3;
           cord(u+n,lip+6,u-5+n,401,u+17+n,411+rnd()*29,.6+rnd(),k%2?'#93a5a67d':'#17232ab7');
         }
       }
       piece('clutch',col+181,lip-40,104,91,col+229,lip+1,()=>{
         g.save();g.translate(col+234,lip);
         // The webbing stays inside the black slot when the fingers curl.
         dot(-1,-12,33,14,'#191d1d',-.11);
         for(let j=0;j<4;j++){
           const u=-24+j*15,h=[16,25,21,13][j];
           g.save();g.translate(u,0);g.rotate((1.55-j)*.081);
           dot(3,6,8,h+5,'#02050ac4');
           const skin=grad(-7,0,7,0,'#1a1719','#6c7270','#96968a','#5a635e','#171719');
           box(-6,-7,12,h+4,skin);dot(0,-8,6.7,11,skin);dot(0,h-3,5.9,9,skin);
           for(const v of [-11,-7,3,6])cord(-4,v,-1,v-2,5,v-1,1.12,'#382d2aaf');
           dot(.6,h,4.6,6.3,'#3b302d');dot(0,h,3.8,5.6,grad(0,h-6,0,h+5,'#81796b','#433d36','#161416'));
           line(-1,h-4,-2,h+3,.88,'#998775');line(1,h-4,1,h+4,.65,'#0a0c0e');
           dot(-2,-13,2.25,1.25,'#d6dbc57b');
           g.restore();
         }
         g.restore();
       });
     }else{
       // One violet admission stamp and a peeled corner of old seal tape.
       g.save();g.translate(col+65,246);g.rotate(-.21);
       for(const r of [30,26]){g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.strokeStyle='#302335a8';g.lineWidth=2.7;g.stroke()}
       lettering(-22,3,'MASUK',14,'#281f2f');lettering(-14,17,'2:00',11,'#281f2f');g.restore();
       for(let i=0;i<5;i++){
         const u=col+282+i*6;
         line(u,491,u+6,516,.84,'#cedabd64');
       }
     }
     glow(x,313,290,'#50859626');
   }
 }
 function ritual(){
   timber();
   if(room===13){
     for(let i=0;i<9;i++)for(let j=0;j<12;j++){
       const a=i*55,b=j*46;poly([a,b-22,a+26,b,a,b+22,a-26,b],ink);
       dot(a,b,4,7,'#782a13');
     }
     cord(0,146,182,252,W,93,4,ink);
     for(let j=0;j<45;j++){
       const a=j*10,b=165+Math.sin(a*.009)*32;
       dot(a,b,5,8,j%4?'#826d4b':'#662313');
     }
     if(!left){
       person(166,263,1.45,true);
       // A stitch across the mouth catches the reflected flame.
       cord(153,287,166,288,186,278,1.6,'#8a5d41');
       for(let j=0;j<5;j++)line(154+j*7,283-j*j*.52,158+j*7,290-j*j*.52,1.25,'#985741');
       for(let j=0;j<13;j++)cord(135+rnd()*14,233,119+rnd()*14,287,132+rnd()*21,334+rnd()*65,.8,'#6a40255b');
     }else{
       // A bamboo hoop and an unclaimed name stitched into a scrap of mat.
       // This never follows a player's choice or any concealed role.
       cord(168,0,175,164,212,250,2,'#7e2318');cord(349,0,330,159,312,241,2,'#8a331f');
       g.save();g.translate(265,325);g.rotate(-.17);
       dot(5,11,101,105,'#070505cb');dot(0,0,99,99,'#83502a');dot(0,0,96,96,'#23180f');
       g.save();g.beginPath();g.arc(0,0,91,0,Math.PI*2);g.clip();
       for(let j=-20;j<21;j++){
         const b=5*j;
         line(-98,b,98,b,4,j%3?'#45311e':'#302214');
         for(let k=-10;k<11;k++){
           const a=k*10+(j%2)*5;
           line(a,b-2,a,b+2,4,(k+j)%3?'#664526':'#795531');line(a-1,b-2,a-1,b+1,.8,'#b28c5359');
         }
       }
       g.restore();
       for(let j=0;j<68;j++){
         const a=j*Math.PI/34;
         line(Math.sin(a)*91,Math.cos(a)*91,Math.sin(a+.027)*99,Math.cos(a+.027)*99,2.3,j%4?'#a87137':'#4a150f');
       }
       for(const side of [-1,1])for(let j=0;j<9;j++){
         const a=side*(j*.14+.14);
         dot(67*Math.sin(a),68*Math.cos(a),3,9,j%2?'#bc9858':'#704525',-a+.42);
       }
       lettering(-49,11,'SARI',40,'#170e09',0,'Georgia');lettering(-50,9,'SARI',40,'#c29b5b',0,'Georgia');
       for(let j=0;j<5;j++)line(-66+rnd()*10,-16+j*4,66-rnd()*10,7-rnd()*17,1.64,'#731813');
       cord(-64,0,-90,99,-67,218,1.8,'#9e3923');cord(60,-6,15,139,162,245,2,'#6e221a');
       glow(0,55,127,'#ff9c3731');g.restore();
     }
   }else{
     for(let j=0;j<19;j++){
       const a=60+rnd()*342;
       line(a,0,a-53,82+rnd()*195,4,'#8f674064');
     }
     if(left){
       g.save();g.translate(212,339);g.rotate(-.11);
       for(let i=0;i<40;i++){
         const t=18*rnd()-9;
         line(t*2,-78,t*4,194,2,'#886741');line(-113,t-10,126,t+9,2,'#81653e');
       }
       dot(0,-75,43,47,'#473220');
       for(let i=0;i<48;i++)cord(-32+rnd()*64,-106,-54+rnd()*98,-80,-24+rnd()*48,-32,1.3,'#a9855a67');
       for(let j=0;j<12;j++)line(-24,-14+rnd()*53,25,13+rnd()*42,3,'#5d1410');
       g.restore();
     }else{
       for(let j=0;j<4;j++){
         const u=x+25*j,v=322+j*64;
         cord(87+j*43,0,u-77,115,u-29,v,1.65,'#8c5237');
         g.save();g.translate(u,v);g.rotate(.6-j*.34);
         box(-91,-13,168,33,grad(0,-13,0,20,'#493315','#b69a6c','#806033','#372618'));
         for(let k=0;k<6;k++)line(-88,-13+rnd()*28,75,-13+rnd()*28,.63,'#26170b46');
         dot(77,3,7,16,'#b38d58');dot(77,3,5,13,'#51371e');dot(76,3,2,9,'#21130b');
         box(-35,-13,9,33,'#481709');dot(-32,-10,6,5,'#702116');
         lettering(-14,7,['RATRI','KARTO','SARI','······'][j],11,'#342014');
         for(let k=0;k<=j;k++)line(-13+k*5,-7,1+k*6,12,1.2,'#5e1c10');g.restore();
       }
     }
   }
   box(0,557,W,203,'#22130e');box(0,554,W,3,'#705137');
   for(let i=0;i<13;i++)line(0,557+i*18,W,557+i*18,1,'#040303');
   for(let j=0;j<(room===10?2:4);j++){
     const a=(room===10?143:78)+j*81,b=551+rnd()*120,h=64+rnd()*148;
     dot(a,b,48,13,'#8a6a43');dot(a-7,b,35,9,'#ae8d5b');
     box(a-16,b-h,32,h,grad(a-16,0,a+16,0,'#543c23','#b69761','#766043','#4a3324'));
     for(let k=0;k<5;k++)dot(a+rnd()*30-15,b-h+6,2,8+rnd()*33,'#c0a268');
     dot(a,b-h,17,6,'#e4bd71');line(a,b-h,a-2,b-h-18,3,ink);
     glow(a,b-h-24,101,'#ff700448');
     piece(room===10?'wick':'vigil',a-32,b-h-56,64,63,a,b-h-10,()=>{
       dot(a-4,b-h-28,6,21,'#ee9534',-.18);dot(a-2,b-h-22,3,11,'#fff1b4',-.12);
       glow(a,b-h-25,28,'#f39a36bd');
     });
   }
 }
 if(room===11)train();
 else if([1,3,6,16].includes(room))apartments();
 else if([2,4,12].includes(room))electronics();
 else if([5,14,15].includes(room))street();
 else if([7,8,9].includes(room))facility();
 else ritual();
 finish();
}
function canvas(left){
 const c=document.createElement('canvas');c.width=W;c.height=H;
 c.setAttribute('aria-hidden','true');
 c.style.cssText='position:fixed;pointer-events:none;top:0;height:100dvh;object-fit:cover;z-index:0;opacity:.87;'+
   (left?'left:0;object-position:64% 50%':'right:0;object-position:36% 50%');
 return c;
}
const reduced=matchMedia('(prefers-reduced-motion:reduce)'),rigs=[],motions=[];
const calm=()=>reduced.matches||window.NightOptions?.still||window.NightOptions?.gentle||window.NightOptions?.dim;
// Only compositor transforms and opacity. There is no side-scene RAF loop.
function action(name,n){
 const swings=a=>a.map(deg=>({transform:'rotate('+deg+'deg)'}));
 const surge=a=>a.map(opacity=>({opacity}));
 const drift=a=>a.map(([x,y,scale,alpha])=>({transform:'translate('+x+'px,'+y+'px) scale('+scale+')',opacity:alpha}));
 switch(name){
   case 'key':return [swings([0,-1.8,.3,0,0,0,0,0,0,3,-1,0]),8850+n*360];
   case 'overload':return [surge([.03,.28,.02,.04,.01,.01,.09,.85,.03]),3750];
   case 'ink':return [surge([0,0,0,0,.13,.45,.92,.82,.05,0,0,0]),19200];
   case 'retrace':return [drift([[0,0,1,0],[0,13,1,.53],[0,126,1,.74],[0,149,1,0]]),5310+n*1160,'linear'];
   case 'moth':return [drift([[-8,0,.4,.7],[16,-10,.7,.9],[37,5,.44,1],[14,21,.85,.8],[-27,26,.38,.6],[-8,0,.4,.7]]),4400];
   case 'seconds':return [swings([218,578]),60000,'steps(60,end)'];
   case 'stitch':return [[0,0,0,0,0,0,0,0,0,0,0,13,0,12,0,0,0,0].map(y=>({transform:'translateY('+y+'px)'})),4870];
   case 'leak':return [drift([[0,0,.16,.1],[0,0,.42,.63],[0,1,.72,.7],[0,3,.92,.75],[0,102,.85,.42],[0,235,.74,0]]),2900,'cubic-bezier(.46,0,.9,.4)'];
   case 'iv':return [drift([[0,0,.51,.12],[0,0,.68,.85],[0,3,.75,.95],[0,17,.72,.12]]),1260+n*412];
   case 'tag':return [swings([0,1,0,0,0,0,-7,3,-1,0]),7400];
   case 'clutch':return [[0,0,.9,.95,.91,1,1,1,.86,0,0,0].map(p=>({transform:'translateY('+(1-p)*-8+'px) scaleY('+(.8+.2*p)+')',opacity:p})),17130];
   case 'wick':return [swings([0,-5,4,-2,9,1,0]),1420+n*219];
   case 'strap':return [swings([0,4.4,0,-4.4,0,3.3,0,-2.8,0]),4440+n*58];
   case 'needle':return [swings([-22,-12,-19,-8,5,-13,-17,14,-16,3,-10,-22]),2460+n*391];
   case 'vigil':return [[1,.92,.78,1,.88,1].map((y,i)=>({transform:'scaleY('+y+') rotate('+[0,4,8,1,-5,0][i]+'deg)',opacity:y})),1700+n*152];
   case 'hiBeam':return [surge([0,.17,.36,.07,.84,.42,.08,.19,0]),8280];
   case 'steam':return [drift([[0,0,.32,0],[2,-18,.72,.46],[-10,-43,1,.63],[3,-77,1.17,.53],[-12,-132,1.42,0]]),4560+n*750];
   case 'pupil':return [drift([[0,0,1,0],[0,0,1,0],[2,0,.71,0],[3,0,.89,.9],[-1,-1,1,.86],[-1,0,1,0],[0,0,1,0],[0,0,1,0]]),15950+n*1310];
 }
}
// The drops, needles and loose objects follow public play cues. There is no
// additional draw loop or simulation and no access to secret roles / PINs.
const accents=new Map();
let disconnect=()=>{},shaded=false,animated=false;
function clearAccents(){
 for(const a of accents.values())a.cancel();
 accents.clear();
}
function playing(){
 return !!window.Malam?.active&&!window.Malam.paused&&!document.hidden&&!calm();
}
function bindRoom(){
 const disposers=[],nodes=motions.map(a=>a.effect.target);
 const shade=on=>{
   if(on===shaded)return;
   shaded=on;
   for(const c of panels){
     if(on)for(const a of c.getAnimations())if(a.id==='incident')a.cancel();
     c.style.opacity=on?'.38':'.87';
   }
   rigs.forEach(({clip})=>{clip.style.opacity=on?'.38':'1'});
 };
 const swing=a=>[0,a,-a*.54,a*.29,-a*.15,a*.06,0].map(x=>({transform:'rotate('+x+'deg)'}));
 const pulse=levels=>levels.map(opacity=>({opacity}));
 const move=points=>points.map(([x,y,opacity])=>({transform:'translate('+x+'px,'+y+'px)',opacity}));
 function play(make,duration,add=false,stagger=0){
   if(!playing())return;
   nodes.forEach((el,i)=>{
     accents.get(el)?.cancel();
     const track=el.animate(make(i),{
       id:'room-'+room,duration,easing:'ease-in-out',delay:i*stagger,
       composite:add?'add':'replace'
     });
     accents.set(el,track);
     track.onfinish=()=>{if(accents.get(el)===track)accents.delete(el)};
   });
 }
 function watch(id,attr,read,change){
   const el=document.getElementById(id);
   if(!el)return;
   let value=read(el);
   const observer=new MutationObserver(()=>{
     const next=read(el);
     if(value===next)return;
     const old=value;value=next;
     if(playing())change(next,old);
   });
   observer.observe(el,attr?{attributeFilter:[attr]}:{childList:true});
   disposers.push(()=>observer.disconnect());
   return ()=>value;
 }
 const flag=(id,c,cb)=>watch(id,'class',e=>e.classList.contains(c),cb);
 const reveal=(id,cb)=>watch(id,'hidden',e=>!e.hidden,on=>{if(on)cb()});
 const dial=(id,cb)=>watch(id,null,e=>e.textContent,cb);
 let dark=()=>false;
 switch(room){
   case 1:{
     const ring=()=>play(i=>swing(i?-13:17),1360,true,53);
     const key=document.getElementById('take-key');
     key?.addEventListener('click',ring);
     disposers.push(()=>key?.removeEventListener('click',ring));
     flag('btn-bolt','held',on=>{if(on)ring()});
     break;
   }
   case 2:case 5:{
     const light=flag('btn-torch','active',on=>{
       shade(!on);
       if(room===2)play(()=>pulse(on?[.05,.89,.42,.21,.06]:[.51,.26,.05,0]),680);
       else play(()=>move(on?[[0,3,.4],[13,-19,1],[42,0,.6],[55,-32,0]]:[[0,0,.4],[-20,37,.25],[-29,86,0]]),710);
     });
     dark=()=>!light?.();
     break;
   }
   case 3:{
     const appear=()=>play(()=>pulse([0,.62,1,.88,.46,0]),2460);
     for(const view of ['view-home','view-camera'])flag(view,'active',on=>{if(on)appear()});
     break;
   }
   case 4:{
     const scan=()=>play(()=>move([[0,0,0],[0,22,.8],[0,137,.72],[0,149,0]]),390,false,35);
     dark=flag('btn-power','power-is-off',off=>{shade(off);if(!off)scan()});
     dial('osd-cam-id',()=>{if(!dark?.())scan()});
     break;
   }
   case 6:
     dark=flag('btn-eyes','held',closed=>{shade(closed);play(()=>swing(closed?-9:4),610,true)});
     break;
   case 7:
     flag('btn-sonar','cooldown',on=>{
       if(on)play(()=>move([[0,0,.45],[0,4,1],[0,71,.79],[0,232,0]]),655,false,110);
     });
     break;
   case 8:
     flag('stage-wrap','sj-active',on=>{
       if(on)play(()=>move([[0,0,.45],[0,5,1],[0,19,0],[0,0,0],[0,4,.85],[0,18,0]]),734,false,61);
     });
     break;
   case 9:
     dial('hud-zone',value=>play(i=>nodes[i].dataset.roomPart==='clutch'?
       move([[0,0,0],[1,2,.98],[1,-2,.98],[3,2,.9],[0,-1,.3],[0,0,0]]):
       swing(value.startsWith('MEJA')?16:-9),1340));
     break;
   case 10:
     dial('hud-deck-count',()=>play(i=>swing(i<2?-28:23),815,true,42));
     break;
   case 11:{
     const lurch=k=>play(i=>swing(k*(i%2?-.78:1)),1690,true,64);
     reveal('reflect-indicator',()=>lurch(12));
     dial('hud-carriage-label',()=>lurch(-17));
     break;
   }
   case 12:{
     let last=-Infinity;
     dial('freq-readout',(v,old)=>{
       const now=performance.now();
       if(now-last<132)return;
       last=now;
       const dir=parseFloat(v)<parseFloat(old)?-1:1;
       play(i=>swing((i%2?12:15)*dir),471,true);
     });
     break;
   }
   case 13:
     reveal('view-vote',()=>play(i=>swing(i<4?24:-24),1280,true,49));
     break;
   case 14:
     dial('hud-beam-tag',v=>{
       shade(v==='MOGOK');
       play(()=>pulse(v==='JAUH'?[.17,.99,.89,.8,.69,.46]:[.39,.21,.03,0]),v==='JAUH'?1610:640);
     });
     dark=()=>document.getElementById('hud-beam-tag')?.textContent==='MOGOK';
     break;
   case 15:{
     const steam=()=>play(i=>move([[0,0,0],[-2,-27,.79],[i*14,-60,.56],[-17,-125,0]]),1690,false,176);
     reveal('change-drawer',steam);
     dial('customer-counter',steam);
     break;
   }
   case 16:
     dial('hud-room',room=>play(i=>nodes[i].dataset.roomPart==='stitch'?
       (/JAHIT/i.test(room)?[0,13,0,12,0,14,0,12,0,13,0,0]:[0,3,11,0,0]).map(y=>({transform:'translateY('+y+'px)'})):
       move([[0,0,0],[0,0,.65],[3,1,1],[4,1,.73],[0,-1,0]]),2110,false,122));
     break;
 }
 for(const c of panels)c.style.transition='opacity 320ms ease-out';
 rigs.forEach(({clip})=>{clip.style.transition='opacity 270ms ease-out'});
 updateShade=()=>shade(!!(playing()&&dark?.()));
 disconnect=()=>{
   for(const dispose of disposers)dispose();
   updateShade=disconnect=()=>{};shaded=false;
 };
}
let updateShade=()=>{};
function mount(parts){
 if(!parts?.length)return;
 for(let n=0;n<parts.length;n++){
   const {name,left,art,x,y,ox,oy}=parts[n],i=left?0:1;
   let rig=rigs[i];
   if(!rig){
     const clip=document.createElement('div'),stage=document.createElement('div');
     clip.dataset.roomRig='';
     clip.style.cssText='pointer-events:none;position:fixed;top:0;z-index:0;height:100dvh;overflow:hidden;contain:strict;'+(left?'left:0':'right:0');
     clip.setAttribute('aria-hidden','true');
     stage.style.cssText='position:absolute;transform-origin:0 0;width:'+W+'px;height:'+H+'px;opacity:.79';
     clip.append(stage);document.body.append(clip);rig=rigs[i]={clip,stage,left};
   }
   let sprite=art;
   if(art.close){
     sprite=document.createElement('canvas');sprite.width=art.width;sprite.height=art.height;
     sprite.getContext('2d').drawImage(art,0,0);art.close();
   }
   sprite.dataset.roomPart=name;
   sprite.style.cssText='position:absolute;left:'+x+'px;top:'+y+'px;transform-origin:'+ox+'px '+oy+'px';
   rig.stage.append(sprite);
   const [steps,duration,easing='ease-in-out']=action(name,n);
   const anim=sprite.animate(steps,{duration,easing,iterations:Infinity,fill:'both',delay:-n*duration*.19});
   motions.push(anim);
 }
 bindRoom();
 sync();
}
function sync(){
 const stop=!playing();
 if(stop)clearAccents();
 updateShade();
 for(const anim of motions){
   if(stop)anim.pause();else if(anim.playState!=='running')anim.play();
 }
 if(stop)for(const c of panels)for(const a of c.getAnimations?.()||[])if(a.id==='incident')a.cancel();
}
let worker=null,baking=false,generation=0;
function stop(){
 generation++;baking=false;worker?.terminate();worker=null;
 disconnect();clearAccents();
 motions.splice(0).forEach(a=>a.cancel());
 rigs.splice(0).forEach(r=>r.clip.remove());
 panels.splice(0).forEach(el=>el.remove());
}
function bake(){
 baking=true;
 const parts=(!calm()&&Element.prototype.animate)?[]:null;
 animated=!!parts;
 const token=++generation, pair=[canvas(true),canvas(false)];
 function show(art){
   if(generation!==token)return;
   baking=false;
   pair[0].dataset.roomSide='left';pair[1].dataset.roomSide='right';
   panels.push(...pair);document.body.append(...panels);mount(art);resize();
 }
 function fallback(){
   if(generation!==token)return;
   worker?.terminate();worker=null;
   // Yield between the two halves on browsers without worker canvas.
   const defer=fn=>window.requestIdleCallback?requestIdleCallback(fn,{timeout:1200}):setTimeout(fn,60);
   defer(()=>{
     if(generation!==token)return;
     draw(pair[0],room,true,parts);
     defer(()=>{if(generation===token){draw(pair[1],room,false,parts);show(parts)}});
   });
 }
 if(!window.Worker||!window.OffscreenCanvas||!OffscreenCanvas.prototype.transferToImageBitmap)return fallback();
 let url;
 try{
   const source=draw.toString()+';onmessage=({data:[w,h,id,parts]})=>{const halves=[true,false].map(left=>{const c=new OffscreenCanvas(w,h);draw(c,id,left,parts);return c.transferToImageBitmap()});postMessage({halves,parts},halves.concat((parts||[]).map(p=>p.art)))}';
   url=URL.createObjectURL(new Blob([source],{type:'text/javascript'}));
   worker=new Worker(url);
   worker.onerror=e=>{e.preventDefault();fallback()};
   worker.onmessage=({data:{halves,parts}})=>{
     if(token!==generation){halves.forEach(img=>img.close());parts?.forEach(p=>p.art.close());return}
     worker.terminate();worker=null;
     halves.forEach((img,i)=>{pair[i].getContext('2d',{alpha:false}).drawImage(img,0,0);img.close()});
     show(parts);
   };
   worker.postMessage([W,H,room,parts]);
 }catch{fallback()}finally{if(url)URL.revokeObjectURL(url)}
}
function resize(){
 if(!wide.matches){stop();return}
 const side=Math.max(0,(innerWidth-shell.offsetWidth)/2);
 if(!panels.length&&!baking)bake();
 for(const c of panels)c.style.width=side+'px';
 const height=panels[0]?.getBoundingClientRect().height||innerHeight,s=Math.max(side/W,height/H);
 rigs.forEach(({clip,stage,left})=>{
   clip.style.width=side+'px';
   stage.style.transform='translate('+((side-W*s)*(left?.64:.36))+'px,'+((height-H*s)/2)+'px) scale('+s+')';
 });
}
function react(e){
 if(!panels.length||shaded||!playing()||!Element.prototype.animate)return;
 const first=e.detail.side<0?0:1;
 for(const [i,c] of panels.entries()){
   c.animate([{opacity:.87},{opacity:i===first?.48:.77,offset:.32},{opacity:.87}],
     {id:'incident',duration:e.detail.rare?2200:1440,delay:i===first?0:275,easing:'ease-in-out'});
 }
}
addEventListener('malam:incident',react);
addEventListener('malam:room',()=>{
 if((panels.length||baking)&&animated!==!!(!calm()&&Element.prototype.animate)){
   stop();resize();
 }else sync();
});
document.addEventListener('visibilitychange',sync);
reduced.addEventListener('change',()=>{stop();resize()});
addEventListener('resize',resize);
wide.addEventListener('change',resize);
addEventListener('pagehide',stop);
addEventListener('pageshow',resize);
resize();
})();
