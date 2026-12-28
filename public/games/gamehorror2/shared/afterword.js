/* Location studies for the closing pages. No video, remote textures or
   render loop. Each plate is painted once, after a result is recorded. */
(()=>{
'use strict';
const light=['','#ffc388','#f5d398','#f2bba5','#fcecaa','#fdb37c','#ffc49b','#ecc996','#ffe9b4','#d5e1d2','#efb278','#ffcf96','#ffe5a1','#feca8b','#feb576','#ffba70','#ffd5b2'];
const wash=['','#464052','#345053','#395875','#155453','#593e4e','#634251','#385253','#355772','#506579','#582e2c','#305073','#41446b','#753b30','#324f57','#653544','#343650'];
const paper=['','#201813','#171d19','#141b20','#101d1b','#211914','#20151b','#131f1d','#111b21','#121c23','#241a13','#171d23','#1a1920','#251811','#211b17','#251813','#1d1920'];
function paint(c,id,won){
 const W=480,H=138;
 c.width=W*2;c.height=H*2;
 const g=c.getContext('2d',{alpha:false,willReadFrequently:true});
 g.scale(2,2);
 let seed=id*86527+41;
 function r(){return (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296}
 const fall=['','#b35a5c','#8aa2ab','#b25468','#e37957','#bd553b','#b08485','#a19061','#83aca9','#cea683','#e0643e','#dc7849','#bd5472','#e77b5c','#b48964','#d46a36','#ac9eb8'];
 const gold=won?light[id]:fall[id],sky=won?wash[id]:'#26182a';
 const black='#090d11',ink=won?'#12191e':'#160e16',slate=won?'#29333a':'#35202a',pale=won?'#efe3cc':'#f6ab83';
 const border=won?'#bd985a':'#ba5445';
 function rect(x,y,w,h,f){g.fillStyle=f;g.fillRect(x,y,w,h)}
 function oval(x,y,a,b,f,t=0){g.beginPath();g.ellipse(x,y,a,b,t,0,Math.PI*2);g.fillStyle=f;g.fill()}
 function dot(x,y,a,f){oval(x,y,a,a,f)}
 function poly(f,...xy){g.fillStyle=f;g.beginPath();g.moveTo(xy[0],xy[1]);for(let i=2;i<xy.length;i+=2)g.lineTo(xy[i],xy[i+1]);g.closePath();g.fill()}
 function line(f,w,...xy){g.strokeStyle=f;g.lineWidth=w;g.beginPath();g.moveTo(xy[0],xy[1]);for(let i=2;i<xy.length;i+=2)g.lineTo(xy[i],xy[i+1]);g.stroke()}
 function curve(f,w,x,y,...pts){g.strokeStyle=f;g.lineWidth=w;g.beginPath();g.moveTo(x,y);for(let i=0;i<pts.length;i+=4)g.quadraticCurveTo(...pts.slice(i,i+4));g.stroke()}
 function shade(top,bot,...colors){
   const gradient=g.createLinearGradient(0,top,0,bot);
   colors.forEach((v,i)=>gradient.addColorStop(i/(colors.length-1),v));return gradient;
 }
 function glow(x,y,a,f,alpha=.6){
   const q=g.createRadialGradient(x,y,0,x,y,a);
   q.addColorStop(0,f);q.addColorStop(.35,f+'65');q.addColorStop(1,f+'00');
   g.save();g.globalAlpha*=alpha;rect(x-a,y-a,a*2,a*2,q);g.restore();
 }
 function label(s,x,y,size,f,max=300){
   g.font='bold '+size+'px monospace';g.fillStyle=f;g.textAlign='center';g.fillText(s,x,y,max);
 }
 function place(x,y,s,fn,angle=0){g.save();g.translate(x,y);g.rotate(angle);g.scale(s,s);fn();g.restore()}
 function person(x,y,h,f=black,skirt=false){
   place(x,y,h/50,()=>{
     oval(0,-45,3.8,5.3,f,-.15);
     rect(-2,-42,4,6,f);oval(0,-32,7,7,f);
     poly(f,-6,-33,6,-33,skirt?10:5,-10,-6,-12);
     line(f,3,-3,-14,-4,0);line(f,3,3,-13,4,0);
     line(f,2.3,-6,-34,-8,-24,-6,-14);line(f,2.2,6,-34,8,-22,9,-17);
     if(skirt)poly(f,-4,-46,3,-47,7,-25,-7,-29);
   });
 }
 function bamboo(x,y,s,f){
   place(x,y,s,()=>{
     const tilt=(r()-.5)*.48;g.rotate(tilt);
     curve(f,2.6,0,4,4,-37,-4,-119);
     for(let n=0;n<18;n++){
       const side=n%2?1:-1,a=-40-r()*71,ex=side*(5+r()*26)-1;
       curve(f,.9,a<-80?-2:1,a,ex*.7,a-18,ex,a-8);
       for(let j=0;j<5;j++){
         const u=ex+side*(r()*10-3),v=a-6+r()*6;
         poly(f,u-2,v-4,u+side*2,v+2,u+side*(2+r()*10),v+3+r()*14);
       }
     }
   });
 }
 function skyline(y){
   // Backlit roofs, steel water tanks, aerials and an occasional kitchen window.
   for(let k=0;k<2;k++){
     g.save();g.globalAlpha=k?.66:.34;
     for(let x=-7;x<490;){
       const w=9+r()*34,t=y-17*r()+k*7;
       rect(x,t,w,68,ink);
       if(r()<.47)poly(ink,x-2,t,x+w*.4,t-6,x+w+2,t);
       else if(r()<.4){rect(x+4,t-8,7,8,ink);rect(x+3,t-8,9,1,ink)}
       if(r()<.43){rect(x+w-7,t-13,.8,13,ink);rect(x+w-12,t-12,11,.7,ink)}
       if(r()<.6)rect(x+4,t+3,4,3,gold);
       x+=w-.5;
     }
     g.restore();
   }
 }
 function tileRoof(x,y,w,h){
   poly(black,x-4,y+4,x+w*.28,y-h,x+w*.75,y-h,x+w+5,y+4);
   poly(slate,x-2,y,x+w*.28,y-h,x+w*.74,y-h,x+w*.91,y);
   for(let i=0;i<20;i++)line(ink,1.6,x+w*.05+i*w*.042,y,x+w*.3+i*w*.021,y-h);
   rect(x-5,y,w+10,3,black);rect(x+w*.28-3,y-h-2,w*.47+4,3,ink);
 }
 function lamp(x,y,size){
   place(x,y,size,()=>{
     line(black,3,0,76,0,0,6,-7,26,-7);
     poly(black,19,-8,33,-8,37,-4,17,-4);
     rect(20,-4,13,2,pale);glow(27,-1,24,gold);
     poly(shade(-2,66,gold+'55',gold+'00'),19,-2,34,-2,59,69,-4,69);
   });
 }
 const moon=[0,309,287,181,135,231,335,258,324,160,303,153,261,372,223,116,313][id];
 const rain=[2,4,8,12,14,15].includes(id);
 const moonY=[0,58,70,48,68,58,42,60,61,30,49,41,60,54,72,73,40][id];
 const haze=won?(rain?'#6b7477':'#a78379'):(rain?'#443947':'#773442');
 rect(0,0,W,H,shade(0,111,sky,haze,gold,ink));
 glow(moon,moonY,106,gold);
 if(!rain&&![7,10,16].includes(id)){
   dot(moon,moonY,id===11?11:18,pale);
   if(!won&&[1,5,13].includes(id))dot(moon-2,moonY-1,15,'#8b261f');
 }
 for(let i=0;i<72;i++){
   const x=r()*490,y=12+r()*68;
   oval(x,y,3+r()*58,.3+r()*1.6,r()<.5?'#fff4e416':'#29233715',-.02);
 }
 for(let k=0;k<3;k++){
   g.beginPath();g.moveTo(0,138);
   for(let x=0;x<=486;x+=6)g.lineTo(x,71+k*10+7*Math.sin(x*.019+id+k*4)+4*Math.sin(x*.045+k*4)+r()*1.5);
   g.lineTo(486,138);g.fillStyle=['#25213644','#24192866','#0e1520a3'][k];g.fill();
 }
 switch(id){
 case 1:{
   skyline(91);
   rect(0,99,480,40,shade(99,138,slate,ink));rect(0,0,158,99,ink);
   rect(22,12,84,90,black);rect(30,16,68,85,shade(16,101,sky,gold));
   poly(gold+'6a',30,101,98,101,148,138,7,138);
   poly('#35261f',94,15,50,22,50,104,94,101);rect(87,17,2,82,border);
   for(let j=0;j<5;j++)rect(53+j*7,25,1,74,'#190f0e66');
   rect(108,30,37,19,'#e2c698');label('07',126,45,17,black);
   dot(58,64,2,gold);line(black,5,145,99,480,99);
   for(let n=0;n<16;n++)rect(166+n*22,66,2,36,ink);
   rect(149,64,331,4,black);
   curve(black,1.3,148,19,282,38,490,4);
   for(const [x,y,f] of [[183,23,slate],[248,25,'#947358'],[382,17,'#e2cda9']]){
     poly(f,x,y,x+25,y-1,x+38,y+9,x+32,y+18,x+26,y+15,x+33,y+43,x+3,y+46,x+4,y+16,x-2,y+19,x-9,y+10);
     rect(x+3,y-3,2,7,ink);rect(x+21,y-3,2,7,ink);
   }
   person(336,101,won?62:78,black,true);
   if(!won)person(311,101,58,ink,true);
   for(const d of [0,14])oval(100+d,109,9,3,black,-.2);
   rect(450,0,30,102,ink);break;
 }
 case 2:{
   skyline(82);
   for(let n=0;n<4;n++){
     curve(black,n?1.2:2,-4,10+n*6,224,83+n*7,366,18+n*6,427,44+n*6,490,40+n*5);
   }
   rect(357,0,11,138,ink);rect(334,18,62,4,ink);rect(340,36,53,3,ink);
   for(let j=0;j<4;j++){
     for(let k=0;k<3;k++)rect(337+j*17,13-3*k,6,2,black);
     rect(338+j*17,8,3,11,ink);
   }
   rect(327,47,62,37,slate);for(let i=0;i<11;i++)rect(328+5*i,50,3,31,ink);
   rect(326,44,64,6,ink);curve(black,2,383,44,406,28,391,16);
   rect(34,2,99,134,black);rect(39,10,88,94,slate);
   rect(44,14,78,83,ink);rect(51,20,64,27,black);
   const charge=c.ownerDocument?.getElementById('hud-kwh-val')?.textContent?.trim();
   label(/^(?:100|\d{1,2})%$/.test(charge)?charge:'PLN',83,39,14,won?gold:'#ff6843');
   for(let i=0;i<3;i++){rect(53+i*21,58,14,25,'#7b7264');rect(55+i*21,won?59:70,10,10,black)}
   glow(108,88,13,won?'#b6ff98':'#ea2919');dot(108,88,1.5,pale);
   if(!won){
     glow(225,22,61,'#8ad7f0');
     line('#e5eef5',1,223,0,214,15,230,12,211,37,226,34,199,71);
     line('#dbebff',.7,216,29,206,28,185,50,168,57);
     person(224,98,58,ink,true);
   }
   break;
 }
 case 3:{
   skyline(83);
   rect(0,100,480,38,black);
   for(const k of [0,1,2])curve('#241e25',.9,0,21+10*k,155,72+7*k,293,33+6*k);
   place(327,72,1,()=>{
     rect(-35,-65,70,130,ink);rect(-32,-61,64,115,'#303740');
     rect(-30,-58,60,110,shade(-58,54,sky,gold));rect(-10,-58,20,4,black);
     person(-6,37,57,ink,true);if(!won)person(9,38,61,'#281a25',true);
     line('#ffedd9bb',.8,31,-36,5,-24,11,-12,-9,0,-26,42);
     line('#ffedd986',.9,5,-24,-7,-43,-24,-48);
     line('#ffedd997',.7,-9,0,10,8,30,34);
     dot(-14,34,6,'#af3137');dot(14,34,6,'#419268');glow(0,19,30,gold,.32);
   },.16);
   rect(79,18,4,105,ink);line(ink,2,56,25,112,18);
   for(let i=0;i<6;i++)line(ink,.8,60+i*8,13-i,68+i*8,34-i);
   if(won)person(228,104,53,ink,true);break;
 }
 case 4:{
   skyline(82);bamboo(444,94,1.14,ink);bamboo(402,107,.95,slate);
   rect(262,47,116,60,slate);rect(275,50,89,36,shade(50,86,sky,gold));
   for(let i=0;i<5;i++)rect(273+i*22,49,2,39,ink);
   tileRoof(244,39,150,23);
   rect(288,36,64,16,'#d4c099');label('POS 04',320,48,12,ink);
   person(326,89,37,ink);if(!won)person(304,89,42,ink);
   rect(28,25,9,115,black);rect(30,38,46,6,black);
   place(78,28,1,()=>{rect(-26,-8,46,18,slate);rect(12,-6,16,12,ink);rect(-30,-12,60,6,black);rect(26,-4,3,9,'#050608');dot(1,5,1.6,'#ff3929')},.3);
   rect(0,101,480,37,ink);
   for(let i=0;i<13;i++)rect(53+i*19,75,19,7,i%2?'#ad4842':'#ccbc9d');
   rect(48,73,12,36,ink);lamp(210,36,.95);break;
 }
 case 5:{
   rect(0,85,480,53,shade(85,138,border,ink,ink));
   poly(gold+'4f',221,85,254,85,300,138,161,138);
   for(let i=0;i<75;i++)rect(213+(r()-.5)*103,84+r()*39,2+r()*39,.7,r()<.5?gold+'75':ink+'b9');
   for(const flip of [0,1]){
     g.save();if(flip){g.translate(480,0);g.scale(-1,1)}
     for(let i=0;i<5;i++){
       let x=211-i*i*10.7,w=23+i*21,y=59-i*13;
       poly(i%2?ink:slate,x-w,y-19,x,y,x,87+i*8,x-w,96+i*11);
       poly(black,x-w-6,y-27,x+6,y-5,x+7,y+2,x-w-6,y-18);
       poly(i%2?black:ink,x-w*.8,y+2,x-10,y+9,x-10,87+i*8,x-w*.8,92+i*11);
       if(i===2||i===4)rect(x-16,y+12,3,28,gold);
     }
     for(let i=0;i<3;i++)curve(ink,1,-2,7+i*14,189,48+i*9,322,33+5*i);
     g.restore();
   }
   lamp(168,39,.79);rect(75,40,63,21,'#254037');label('MELATI',106,55,12,'#e6cca2');
   person(248,93,36,black,true);if(!won){person(218,94,49,ink);person(159,112,74,black)}
   break;
 }
 case 6:{
   skyline(91);rect(0,0,216,138,ink);rect(384,0,96,138,slate);
   for(const x of [192,263,340,389])rect(x,0,6,132,ink);
   for(let i=0;i<9;i++)rect(175,3+i*10,221,3.4,ink);
   for(let x=180;x<223;x+=8){
     curve(x%3?black:slate,9,x,0,x+16,46,x-17,114);
     curve(x%3?slate:ink,7,x+205,0,x+191,56,x+218,122);
   }
   // The false awakening ends at the second time printed on its card.
   const kicker=c.closest?.('[data-closing]')?.querySelector(won?'#vic-kicker':'#go-time');
   const clock=kicker?.textContent.match(/\b(?:[01]\d|2[0-3]):[0-5]\d\b/g)?.pop()||'--:--';
   rect(53,61,103,42,black);rect(57,65,95,30,'#291b1a');label(clock,105,89,24,won?'#c46047':'#ff4e35');
   poly(black,0,84,122,97,213,85,248,93,285,77,325,81,351,96,480,88,480,138,0,138);
   oval(327,92,59,14,'#16171a',-.03);
   if(!won){oval(287,55,15,20,black,.32);poly(black,275,41,300,47,317,95,260,97);line(black,5,290,68,260,80,219,87)}
   for(let i=0;i<7;i++)curve(slate,.8,114+i*28,105,186+i*22,91,235+i*26,111);
   break;
 }
 case 7:{
   for(let i=0;i<18;i++)bamboo(i*32,109,.4+r()*.59,slate);
   poly(ink,42,113,153,30,336,34,449,128);
   rect(154,34,177,81,slate);
   for(let n=0;n<12;n++){
     line(ink,.9,152,36+n*6,334,36+n*6);
     for(let j=0;j<8;j++)rect(159+(n%2)*10+21*j,36+n*6,.8,6,ink);
   }
   rect(142,27,201,8,ink);rect(137,24,210,3,slate);
   g.fillStyle=black;g.beginPath();g.arc(245,78,38,Math.PI,Math.PI*2);g.fill();
   rect(207,77,76,46,black);
   if(won){glow(246,84,34,gold,.45);rect(238,75,17,24,gold);person(245,99,20,black)}
   else{person(245,108,54,'#7c4038',true);dot(243,59,1,pale);dot(247,59,1,pale)}
   for(let i=0;i<6;i++)rect(202-i*6,99+5*i,85+i*12,2,'#46413b');
   rect(171,45,24,16,'#877f63');label('IV',183,58,13,ink);
   for(let n=0;n<144;n++){const x=n%2?193*r():284+202*r(),y=107+r()*19;line(black,.6+r(),x,y,x+r()*22-11,y-7-r()*24)}
   bamboo(66,116,1.15,black);bamboo(400,131,1.04,black);break;
 }
 case 8:{
   skyline(85);rect(34,23,206,98,slate);rect(140,13,89,12,ink);
   for(let k=0;k<4;k++){
     rect(30,24+k*21,219,4,ink);
     for(let j=0;j<9;j++){
       const x=42+22*j,y=30+21*k;
       rect(x,y,16,13,r()>.73?gold:ink);rect(x+7,y,1,13,slate);
     }
   }
   rect(195,40,75,78,ink);
   rect(225,48,10,29,pale);rect(216,57,29,10,pale);glow(230,62,32,gold,.7);
   rect(200,83,67,29,'#776248');rect(192,79,82,5,black);
   rect(0,111,480,30,black);
   person(276,112,50,black,true);
   rect(332,84,120,7,black);
   oval(357,77,13,8,ink);poly(ink,365,78,384,65,397,71,420,74,438,85,360,84);
   for(const x of [340,440]){rect(x,90,4,18,black);dot(x+2,107,4,black)}
   rect(331,23,2,64,black);rect(320,22,24,2,ink);
   rect(317,25,12,21,won?'#d3bfa5':'#964637');curve(black,.8,323,46,311,76,364,82);
   if(!won)person(421,114,80,black,true);
   break;
 }
 case 9:{
   // The body can change drawers during the shift. Use the signed report,
   // never the initial position or the last drawer touched by the player.
   const report=won&&c.closest?.('[data-closing]')?.querySelector('#victory-report');
   const locker=report?.textContent?.match(/\bLOKER\s+(0[1-6])\b/i)?.[1];
   rect(0,0,W,H,slate);
   for(let i=0;i<6;i++){
     const x=(i%3)*160,y=Math.floor(i/3)*67;
     rect(x,y,157,63,shade(y,y+63,ink,sky,ink));
     rect(x+3,y+3,150,57,'#2633377a');
     rect(x+10,y+12,31,16,'#afa997');
     rect(x+13,y+15,6,9,ink);
     for(let j=0;j<3;j++)rect(x+21,y+15+j*3,16-j*2,1,ink);
     line(black,6,x+54,y+33,x+54,y+27,x+105,y+27,x+105,y+33);
     line('#c2b696',2,x+54,y+32,x+54,y+25,x+105,y+25,x+105,y+32);
   }
   rect(167,7,144,102,black);glow(236,55,68,gold,.45);
   poly('#756e62',210,55,275,55,332,98,133,98);poly('#bba991',218,56,244,43,267,55,303,80,289,90,156,90);
   for(let i=0;i<2;i++){
     const x=201+64*i;
     oval(x,72,12,24,'#524337',i?.35:-.35);
     for(let j=0;j<5;j++)dot(x+(i?3:-3)+(i?1:-1)*(j-2)*4,50+j*2,5-j*.55,'#776357');
   }
   rect(129,92,208,25,slate);rect(129,92,208,3,border);
   curve(pale,.9,264,50,282,35,307,67);
   place(317,75,1,()=>{
     rect(-18,-25,36,58,pale);dot(0,-19,2.7,ink);
     if(locker)label(locker,0,1,19,ink);
     else{rect(-3,-14,6,17,ink);rect(-9,-9,18,6,ink)}
     for(let i=0;i<4;i++)rect(-13,7+i*4,17+r()*10,1,ink);
   },-.45);
   break;
 }
 case 10:{
   for(let n=0;n<21;n++)bamboo(11+n*27,115,.32+r()*.69,n%2?ink:slate);
   rect(0,103,480,37,black);
   for(let n=0;n<5;n++){
     const x=147+n*49,y=72+(n%2)*15;
     rect(x,y,7,105-y,'#b79269');
     if(won||n===2){glow(x+3,y-3,21,gold);oval(x+3,y-6,2,7,pale,.17)}
     curve('#efe6d97b',.8,x+3,y-12,x-15,y-31,x+4,y-38,x+16,y-45,x+4,y-66);
   }
   place(246,49,1,()=>{
     oval(0,-22,17,17,ink);
     line(black,6,0,-7,0,56);
     poly('#302628',-30,-5,23,-8,32,37,-24,43);
     for(let i=-4;i<5;i++)line(black,1,i*6,-5,i*6+3,38);
     line(black,7,-55,-4,59,-4);
     for(let n=0;n<6;n++)line('#997451',1,-6,-8+n*2,6,-6+n*2);
     if(!won){dot(-6,-25,1.6,gold);dot(6,-25,1.6,gold)}
   },won?-.18:.17);break;
 }
 case 11:{
   skyline(87);
   rect(0,109,W,29,black);
   for(let i=0;i<4;i++){
     const span=13*Math.pow(2,i);
     poly('#3d3734',119+span,93+span*.1,126+1.4*span,138,118+1.4*span,138);
   }
   poly(ink,155,84,456,4,499,11,492,138,155,91);
   poly(slate,156,85,479,9,479,17);
   for(let i=0;i<10;i++){
     const s=Math.pow(1.32,i),x=155+21*s;
     poly((i===8&&!won)?'#41181a':gold,x,85-3.5*s,x+5*s,85-4.5*s,x+5*s,85+.33*s,x,85+.25*s);
     if(i===5||i===9)person(x+2.6*s,85+.5*s,3*s,ink,true);
     if(i===7||i===6){
       const a=x+1.9*s;
       oval(a,85-1.15*s,.47*s,.57*s,ink,.32);
       oval(a+.14*s,85+.06*s,.87*s,.96*s,ink,.42);
     }
     line(black,.17*s,x+.25*s,85-2.6*s,x+4.95*s,85-3.4*s);
     if(i===8&&won)label('06',x+2.6*s,85-1.15*s,1.6*s,ink);
     line(black,.68*s,x-1,85+.91*s,x+5*s,85+1.15*s);
     line(border,.29*s,x,85+1.8*s,x+7*s,85+2.3*s);
     dot(x,87+3.7*s,1.1*s,black);
   }
   for(let k=0;k<4;k++){
     const x=34+k*30,y=11+k*19;
     line(black,3,x,112,x,y,x+101-19*k,y);line(black,1,x,y+26-k*5,x+37-k*8,y);
   }
   curve(ink,.7,-5,19,90,23,155,84);
   person(104,113,54,black,true);
   break;
 }
 case 12:{
   skyline(104);
   for(let j=0;j<3;j++){
     const x=112+130*j,y=j===1?7:37,s=j===1?1:.72;
     place(x,y,s,()=>{
       for(const d of [-1,1]){
         line(ink,2,0,0,16*d,110);
         line(black,.8,0,21,100*d,120);
         line(black,.6,0,11,76*d,106);
       }
       for(let i=1;i<=10;i++){
         const d=i%2?-1:1;line(ink,1,1.5*i*d,i*10,-1.5*(i+1)*d,i*10+10);
         if(!(i%3))rect(-12,i*10,24,2,ink);
       }
       dot(0,0,2,'#ff6848');glow(0,0,12,'#f84116',.8);
     });
   }
   poly(black,0,56,150,78,150,130,0,130);
   rect(21,71,85,38,slate);rect(26,76,75,28,black);
   label('99.6',64,99,24,'#ff9469');glow(62,89,33,'#ff7040',.36);
   place(367,73,1,()=>{
     oval(0,0,39,14,ink,.58);line(ink,2,-29,-21,14,-34,28,20);
     rect(-2,4,8,47,black);rect(9,-37,8,6,ink);
   },-.2);
   if(!won)person(292,111,58,black,true);
   break;
 }
 case 13:{
   skyline(104);
   rect(25,107,430,29,ink);
   for(const x of [53,146,333,421]){rect(x-4,36,8,80,ink);rect(x-8,40,16,9,black);rect(x-8,94,16,16,slate)}
   tileRoof(29,35,417,21);tileRoof(142,13,190,25);
   for(let j=0;j<7;j++)curve(ink,1.5,38+j*57,38,66+j*57,64,95+j*57,38);
   oval(240,104,96,20,'#40302a');oval(240,101,90,16,ink);
   for(let i=0;i<6;i++){
     const x=240+69*Math.cos(i*Math.PI/3),y=102+13*Math.sin(i*Math.PI/3);
     rect(x-3,y-17,6,18,border);
     if(won||i===2){glow(x,y-18,29,gold);oval(x,y-22,2,5,pale,-.12)}
   }
   person(108,108,64,black,true);if(!won)person(376,108,51,black);
   break;
 }
 case 14:{
   for(let j=0;j<34;j++){
     const x=j%2?r()*198:278+r()*207, y=5+r()*52, f=j<18?slate:ink;
     const tx=x+10-r()*20;
     line(f,2+r()*3,x,108,tx,y);
     for(let k=0;k<6;k++){
       const ex=tx+31-r()*62,ey=y-15+r()*26;
       line(f,1.3,tx,y+14,ex,ey);
       for(let n=0;n<14;n++)oval(ex+r()*14-7,ey+r()*13-6,2+r()*4,1+r()*1.7,f,r()*3.14);
     }
   }
   rect(0,51,480,36,shade(51,87,'#c8d5dc00','#92a8b74a'));
   rect(0,83,480,55,ink);
   const road=new Path2D('M239 82Q333 86 277 95Q226 100 311 138H46Q89 107 220 95Q314 86 225 82Z');
   g.fillStyle=shade(82,138,border,slate,ink);g.fill(road);
   curve(pale,1,239,82,333,86,277,95,226,100,311,138);
   curve(border,1.4,225,82,314,86,220,95,89,107,46,138);
   g.setLineDash([7,8]);curve('#f8d483',1.1,230,82,325,86,249,95,168,108,185,139);g.setLineDash([]);
   place(256,90,.77,()=>{
     rect(-23,-17,46,19,black);poly(black,-21,-15,-14,-31,14,-31,21,-15);
     poly(slate,-14,-18,-11,-28,10,-28,14,-18);
     for(const x of [-17,17]){rect(x-2,-3,5,9,black);rect(x-4,-13,8,5,'#ff3225');glow(x,-11,15,'#fe5426');oval(x,8,4,9,'#ff492838')}
     rect(-6,-10,12,5,'#a7a091');
   });
   rect(91,48,4,65,black);
   place(93,41,1,()=>{rect(-20,-20,40,40,black);rect(-18,-18,36,36,border)},.78);
   line(ink,3,92,55,92,44,101,37,94,30);poly(ink,88,25,100,28,90,37);
   if(!won)person(171,114,77,black,true);
   break;
 }
 case 15:{
   skyline(83);lamp(73,31,1.08);rect(0,107,W,31,ink);
   for(let i=0;i<3;i++)rect(215+i*91,28,4,81,black);
   poly(ink,173,41,197,16,405,9,443,32);
   for(let i=0;i<15;i++)poly(i%2?slate:'#883c24',174+i*18,41-i*.6,191+i*18,40-i*.6,211+i*14,14-i*.28,198+i*14,15-i*.28);
   rect(190,75,234,12,black);rect(228,86,169,28,'#402d23');
   label('NASI KUCING',303,100,10,border);
   for(let j=0;j<3;j++){
     const x=345+j*21;
     oval(x,69,10,9,ink);rect(x-7,59,14,4,black);
     curve(black,2,x-7,66,x-1,43,x+7,67);
     curve('#ead8b878',1,x+8,58,x+19,49,x+8,39);
   }
   rect(262,42,16,14,pale);rect(269,36,2,9,black);glow(270,47,49,gold);
   person(295,91,42,ink);if(!won)person(208,113,66,black,true);
   for(let i=0;i<3;i++){
     const x=239+i*59;rect(x-17,88,34,5,black);
     for(const d of [-1,1])line(black,4,x+10*d,91,x+14*d,120);
   }
   break;
 }
 case 16:{
   skyline(82);
   for(const x of [0,223,408])rect(x,0,x?93:131,H,ink);
   for(let x=155;x<=381;x+=30)rect(x,0,3,106,black);
   rect(0,80,480,6,ink);rect(0,107,480,31,black);
   rect(67,25,142,84,black);rect(72,30,108,72,slate);
   rect(77,34,97,58,'#97b1b1');
   for(let i=0;i<700;i++)rect(77+r()*86,35+r()*56,r()*10+.6,1,r()<.5?ink+'6f':'#d5ddde66');
   for(let y=35;y<94;y+=3)rect(77,y,97,1,'#2b455750');
   for(let y=46;y<96;y+=14)dot(193,y,4,'#625949');
   glow(120,60,76,'#7cbacf',.5);
   line(black,2,103,2,135,28,167,2);
   place(338,63,.97,()=>{
     line(black,1,-46,-96,-25,22);line(black,1,15,-88,30,20);line(black,1,0,-83,0,-17);
     poly(black,-18,-20,-16,-28,1,-35,15,-30,19,-18,26,18,13,10,-24,29);
     oval(0,-9,19,23,black);oval(0,-9,15,20,won?'#806556':'#a0796a');
     for(let i=0;i<12;i++)line(black,.8,-15+2*i,-24,-18+i,-16,-18+i,6+r()*18);
     line('#442d27',.7,5,-27,1,-19,4,-16,-3,-6,0,-4);
     for(let d of [-1,1]){
       oval(6*d,-11,5,6,'#422c27',d*.34);dot(6*d,-10,3.9,black);dot(6*d,-11,.7,pale);
       line(ink,6,d*10,16,d*25,24,d*35,14);
       line(black,7,d*10,33,d*16,49,d*24,50);
     }
     oval(2,1,3.5,4,black,-.3);line('#241911',1,-9,-1,1,3,11,1);
     for(let x=-6;x<9;x+=3)rect(x,-1,1,5,black);
     poly('#4a2428',-9,7,9,7,22,35,-25,35);
     line('#a9775d',1.1,-22,29,19,29);
   },won?.53:-.29);
   if(!won)person(127,91,45,'#111e23',true);
   break;
 }
 }
 if(rain){
   for(let i=0;i<265;i++){
     const x=r()*500,y=r()*136,h=1+r()*(id===14?10:6);
     line('#cad1d939',r()*.72+.1,x,y,x-h*.35,y+h);
   }
 }
 // A few lit motes and a film grain pass are deterministic for each place.
 for(let j=0;j<98;j++)dot(r()*480,r()*130,r()*.56,gold+'a0');
 rect(0,0,W,H,shade(0,H,'#080b1140','#0f0b1000','#10141800',black));
 const img=g.getImageData(0,0,c.width,c.height),p=img.data;
 for(let i=0;i<p.length;i+=4){
   const v=11*(r()-.5);
   p[i]+=v;p[i+1]+=v;p[i+2]+=v;
 }
 g.putImageData(img,0,0);
}
window.NightAfterword={paint,paper,light};
})();
