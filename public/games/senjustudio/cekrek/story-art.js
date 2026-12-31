// The comic is drawn at the instant the shutter closes. Positions for inputs
// and the review marker are derived from these same skeletal landmarks.
import {clamp,mix,ease} from './pose.js'
const {sin,cos,PI}=Math
export function storyArt(c,f,W,H,g){
 const {start,end,path,oval,line,dot,stamp,star,scratch,trunk,faceBase,features,cap,hand,ink,cream,gold,skin,white,light,night}=g
 const {motion:t,reach,pull,shock,warn,lureMotion,phase}=f
 const s=f.still?0:1
 const squint=(value,at)=>ease((value-at)/.064)*(1-ease((value-at-.089)/.089))
 const dadBlink=squint(phase,-.72)
 const kittyBlink=ease(f.t/.18)*squint(phase,-.96)
 const z=Math.min(W/646,H/628)
 const cx=W*.5,cy=H*(W/H<1?.43:.481)
 const recoil=f.panel?sin(PI*clamp((phase-.18)/.46))*s:0
 const tension=sin(PI*clamp((phase-.33)/1.6))
 const breath=s*3.8*sin(t*3.5)
 const hx=-142+breath-19*shock-8*recoil,hy=10+breath-21*shock-10*recoil
 const hr=.055+.035*sin(t*3.5)*s-.21*shock+.02*warn
 const catX=186-12*reach+16*pull+3*breath*.4
 const catY=91-60*reach-3*pull+11*warn+breath
 const wristX=-117+65*pull+2*breath,wristY=176+12*pull+6*warn-19*lureMotion+breath
 const angle=-.4+.39*pull+.032*sin(t*3.8)*s+.063*recoil-.125*lureMotion
 const tipX=wristX+214*cos(angle),tipY=wristY+214*sin(angle)
 const pawX=mix(catX-70,tipX+22-55*pull,reach)
 const pawY=mix(catY+157,tipY+42-44*pull,reach)
 const toScreen=(x,y,d)=>({x:cx+z*x,y:cy+z*y,z,d:d*z})
 start(cx,cy,0,z)
 const halfW=W/(2*z),base=(H-cy)/z
 // The backdrop is the same sate stall as the third family assignment.
 const glow=c.createLinearGradient(0,-210,0,260)
 glow.addColorStop(0,'#ffb54e14');glow.addColorStop(1,'#3e11267c')
 c.fillStyle=glow;c.fillRect(-halfW,-cy/z,halfW*2,H/z)
 drawStall()
 start(hx,hy,hr*.31,1.2)
 c.fillStyle=gold;c.fillRect(-127,407,255,base)
 stamp('shirt0',-194,40,388,452,()=>trunk(0))
 start(0,0,hr*.69)
 stamp('head0',-150,-160,300,420,()=>faceBase(0),2)
 const capHop=recoil*35+shock*12
 start(-capHop*.35,-capHop,-.005-.43*recoil-.16*shock)
 stamp('hat',-113,-160,224,118,cap);end()
 features(0,{look:1,act:0,blink:dadBlink,lids:squint(phase,-.71),
  gaze:.3+.42*warn+.48*pull,eyeY:3.2+1.33*pull,yaw:.36+.07*warn,smile:1,
  lift:0,shock,slip:.5*shock+1.3*recoil,prep:0},t)
 if(shock>.16){
   start(-79,-26,.21,shock)
   line('M-28 0L-61 -13M-18 -17L-37 -46M-2 -25L-7 -61',10)
   line('M-28 0L-61 -13M-18 -17L-37 -46M-2 -25L-7 -61',5,gold)
   path('M-7 63Q-31 81 -21 91Q-3 103 -7 63Z','#a2ffff',2.4);end()
 }
 end();end()
 catBody()
 dadArm()
 skewer()
 paw()
 catHead()
 table()
 if(shock>.05)lines()
 end()
 return {
   dad:toScreen(hx,hy,240),paw:toScreen(pawX,pawY,75),
   bait:toScreen(wristX+135*cos(angle),wristY+135*sin(angle),145),
   cat:toScreen(catX,catY,180)
 }

 function dadArm(){
   // Two moving links keep the radial end of the forearm against the bamboo.
   const sx=hx-108,sy=hy+201,ex=-227+34*pull,ey=305-12*shock
   c.beginPath();c.moveTo(sx,sy);c.lineTo(ex,ey);c.lineTo(wristX,wristY)
   c.lineJoin='round';c.lineCap='round'
   for(const [col,w] of [[ink,72],[skin[0],62]]){
     c.lineWidth=w;c.strokeStyle=col;c.stroke()
   }
   start(sx,sy,-Math.atan2(ex-sx,ey-sy))
   path('M-29 -39Q-61 -14 -49 53Q2 84 48 52L29 -33',gold,5)
   path('M-46 20L1 46L45 21L49 37L0 61L-45 39Z','#963d23',2)
   line('M-39 -3Q-46 20 -36 44',5,cream);end()
   start(ex,ey,Math.atan2(wristX-ex,ey-wristY),1,Math.hypot(ex-wristX,ey-wristY)/130)
   path('M-29 -6 Q-37 -70 -21 -128L22 -130 Q32 -78 30 1 Q27 27 2 32',skin[0],4.2)
   path('M9 -110L19 -121 Q40 -4 15 16L-6 21 Q18 7 9 -110Z','#a64031',0)
   line('M-21 -15Q-25 -59 -14 -100',4,light[0])
   scratch(10,-14,4,.29,'#8b3825');end()
 }
 function skewer(){
   start(wristX,wristY,angle)
   stamp('bamboo',-62,-36,298,75,()=>{
     path('M-52 -5 L207 -4L230 0 L205 4L-52 5Z','#ffa837',3.7)
     line('M-49 -2L202 -1',2.8,cream)
     for(let i=0;i<4;i++){
       start(69+i*37,0,.13*cos(i*6.7),1+i%2*.12)
       path('M-22 -9L-17 -19L-4 -22L6 -18Q19 -20 20 -7L17 1L23 10Q24 22 7 22L-1 19L-11 23L-19 16L-17 3Z','#b54420',4)
       path('M-16 -12L-5 -18L11 -15L14 -6L5 -8L-6 1L-17 -3Z','#ff9137',0)
       path('M-17 4L-3 11L7 8L17 0L20 11L14 17L-8 17Z','#6f2927',0)
       line('M-13 -10L-4 -13L3 -12',3.6,'#ffeb83')
       line('M-8 3L-3 7M12 -6L8 5M-10 11L-4 14',3.1,'#311823');dot(1,2,2.5,cream);end()
     }
   },2)
   end()
   start(wristX,wristY,-.44+.45*pull,1.69)
   hand(0);end()
   if(s)for(let i=0;i<3;i++){
     const u=(t*.58+i*.34)%1
     start(wristX+85+i*32,wristY+sin(angle)*125-u*90,-.18*sin(t*4+i),1,u+.15)
     c.globalAlpha=.47*sin(PI*u)*(1-shock)
     line('M-8 0C13 -24 -12 -32 5 -51',4,cream);end()
   }
   if(lureMotion>0)star(tipX-34,tipY-34,24*lureMotion,cream)
 }
 function catBody(){
   start(catX,catY)
   const sway=s*.21*sin(t*4)+.47*warn+.2*pull
   start(50,159,.18+sway)
   path('M-11 28 C61 22 48 -42 39 -74 C22 -121 71 -132 84 -78 C116 44 65 83 -21 58Z','#ff9227',6)
   path('M42 -59L88 -68L91 -46L46 -43ZM48 -25L91 -22L91 -5L46 -6Z','#b44b21',2)
   path('M41 -73C15 -118 72 -138 84 -79L73 -68L66 -79L56 -69Z',cream,4);end()
   path('M-60 45Q-131 182 -63 280L75 290Q93 139 45 56Z','#fc9023',6)
   oval(0,177,54,116,cream,3)
   start(62,94,.05-.4*pull)
   path('M-19 -2 Q-33 29 -19 104L17 104Q33 30 19 -1','#fc9023',5)
   path('M-23 22L-3 32L-24 38ZM-22 49L-5 57L-22 63Z','#ae4327',2);end()
   end()
 }
 function paw(){
   const x=catX-40,y=catY+112
   start(x,y,Math.atan2(pawX-x,y-pawY),1,Math.hypot(pawY-y,pawX-x)/108)
   path('M-21 9Q-28 -27 -17 -106L17 -106Q29 0 18 13','#fe962e',5.5)
   path('M-20 -32L7 -40L-19 -52ZM-19 -60L12 -65L-17 -78Z','#9d4026',2.6);end()
   start(pawX,pawY,-.5*reach+.35*pull,1+.13*reach)
   path('M-21 14Q-34 7 -23 -13Q-21 -29 -4 -24Q5 -36 17 -20 Q32 -18 25 -3 Q38 16 17 24Q-13 33 -21 14Z',cream,4.4)
   line('M-6 -22L-6 -14 M16 -19L14 -10',2.8)
   if(reach>.26&&pull<.25){
     dot(-2,6,9,'#ef7970',2)
     for(let j=0;j<3;j++)dot(j*11-13,-7-j%2*4,3.8,'#ef7970',1.6)
   }
   end()
 }
 function catHead(){
   start(catX,catY,-.28+.23*pull+.06*sin(t*3.6)*s,1.34)
   for(const side of [-1,1]){
     start(42*side,-23,side*(warn*.27+.04*sin(t*5+side)*s),side,1)
     path('M-27 -14 Q10 -66 21 -46L17 8Z','#ffac38',4.2)
     path('M-13 -13 L13 -39L9 -4Z','#ec6164',2.5);end()
   }
   path('M-57 -9Q-53 -45 -7 -46Q50 -51 58 -10L69 -1L61 1L73 21L59 17Q47 54 2 55Q-50 55 -64 17L-74 21L-66 -1L-74 -6Z','#fe982e',4.8)
   path('M-62 -4L-39 4L-62 8ZM-30 -42L-19 -22L-17 -44ZM-9 -45L0 -21L12 -43ZM21 -42L22 -24L34 -38ZM64 -4L39 2L64 11Z','#9b4022',1.8)
   oval(-5,30,41,23,cream)
   for(const side of [-1,1]){
     start(side*24-5,-2,.1*side,1,(1-.13*warn)*(1-.92*kittyBlink))
     oval(0,0,17,20,white,3.4)
     const px=-6.5-1.4*reach-1.3*pull,py=1+3*reach+5*warn+3*pull
     oval(px,py,7.1,10,ink);dot(px+1,py-3,3,white)
     line('M-11 -24 Q1 -32 9 -26',3.4);end()
     start(side*33,22,0,side,1)
     line('M3 -1L49 -13 M3 4L50 5 M5 10L42 20',2.1);end()
   }
   start(-7,22,0,1,.45+.64*pull)
   path('M-18 -3Q-4 1 16 -5Q17 24 1 25Q-14 25 -18 -3Z','#702634',3)
   oval(-1,17,10,5,'#ff7775')
   path('M-14 0L-11 9L-7 0M8 1L11 9L15 -2',white,1.6);end()
   path('M-16 13Q-6 9 3 13L-6 22Z','#f06362',2.9)
   line('M-21 20Q-16 28 -6 20Q2 26 10 19',2.8)
   end()
 }
 function table(){
   const y=Math.min(265,base-29)
   start(0,y)
   c.fillStyle='#962a26';c.fillRect(-halfW,0,halfW*2,base)
   c.fillStyle='#ffb652';c.fillRect(-halfW,0,halfW*2,42)
   c.fillStyle=ink;c.fillRect(-halfW,-2,halfW*2,6);c.fillRect(-halfW,42,halfW*2,7)
   for(let i=-5;i<=5;i++){
     start(i*124,48)
     path('M-64 0Q0 136 64 0Z','#e95135',4)
     line('M-41 12Q0 77 41 12',4,gold)
     dot(0,72,6,gold,3);end()
   }
   // Foreground grill and woven palm-leaf rice parcels frame tall exposures.
   if(base-y>105){
     const grY=clamp((base-y)*.41,105,185)
     start(0,grY)
     stamp('grill',-424,-158,864,580,()=>{
       path('M-395 -57L143 -57L322 126L268 392L-398 402Z','#253448',6)
       path('M-371 -43L131 -43L248 92L-391 105Z','#150e21',4)
       for(let j=0;j<4;j++)for(let i=0;i<12;i++){
         start(-362+i*44+j*13, -29+j*34, .3*cos(i*11+j*6))
         path('M-21 5L-12 -15L6 -18L20 -3L13 16L-10 19Z','#9d3020',3)
         path('M-15 4L-8 -11L7 -8L14 -3L5 8Z',j%2?'#ff5333':'#f9942e',1.7)
         line('M-13 5L4 9L12 5',2.6,'#ffbd42');end()
       }
       for(let i=0;i<4;i++){
         start(-342,i*31-28)
         line('M-59 0L489 1',9);line('M-59 -2L488 0',2,'#cab27f');end()
       }
       path('M-388 99L261 91L279 116L-400 133Z','#798092',6)
       line('M-381 103L247 98',5,'#c9a579')
       for(let i=0;i<6;i++) {
         start(-245+72*i,174+i*4,.3-.115*i)
         path('M-7 69L-6 -202L0 -224L6 -202L6 68Z','#efa754',4)
         line('M1 59L1 -102',2.6,cream)
         for(let j=0;j<4;j++){
           start(0,-55-j*40,.25*sin(j*3+i))
           path('M-26 -12Q-23 -25 0 -18L26 -20L33 -7L25 6L28 19L-8 23L-24 15L-20 7Z','#a9361f',4)
           path('M-22 -6L-5 -14L18 -15L24 1L12 -5L-7 1L-20 0Z','#ff8136',0)
           path('M-19 4L-1 11L22 4L21 13L-5 17Z','#682229',0)
           line('M-16 -8L-5 -11M0 -10L5 -10',4,'#ffc250')
           scratch(3,0,4,.24,'#39192a',2);end()
         }
         end()
       }
       start(296,58,-.18,1.4)
       path('M-96 8Q-132 215 -54 256L99 229L114 -4Z','#41624d',5)
       for(let j=0;j<4;j++){
         start((j%2-.5)*86,58*j-28,j%2?.21:-.2)
         path('M-48 -26L25 -49L51 -25L46 43L-22 48L-57 16Z','#578344',4)
         for(let i=0;i<3;i++){
           start(0,-20+i*21)
           path('M-39 -7L33 -16L43 3L-32 13Z',i%2?'#749745':'#b1b54e',2);end()
         }
         line('M-23 -24L-16 39 M3 -33L9 36M25 -35L30 33',6,'#344833')
         line('M-23 -24L-16 39 M3 -33L9 36M25 -35L30 33',2,'#ced767');end()
       }
       end()
     },1.22)
     if(s)for(let j=0;j<7;j++){
       const u=(t*.45+j*.22)%1
       start(-322+96*j+15*sin(t*3+j),15-132*u,.24*sin(t*2+j),.7+u,.94+u*.35)
       c.globalAlpha=.39*sin(PI*u)
       path('M-10 0Q25 -18 0 -40Q-18 -71 7 -98Q-9 -70 9 -46Q36 -14 -10 0Z',white,0)
       dot(-12,-56,3.2,gold)
       end()
     }
     end()
   }
   start(catX+70+23*pull,0,-.12)
   path('M-30 8Q-30 -21 -7 -16Q11 -26 19 -11Q37 -9 29 11Q16 33 -15 21Z',cream,4)
   line('M-7 6L-7 20M9 4L10 21',3.5);end()
   end()
 }
 function drawStall(){
   // Festival bulbs are on the far side of the grill.
   for(let j=-4;j<=4;j++){
     const curve=19
     start(j*132,-176-curve*j*j)
     // Tangents meet at each lamp.
     start(0,0,-Math.atan2((2*j+1)*curve,132),Math.hypot(132,(2*j+1)*curve)/132,1)
     line('M0 0Q68 -4 132 0',5)
     end();start(0,0,.09*s*sin(t*3+j))
     path('M-7 -6L9 -5L10 10L-10 10Z','#98582d',3)
     dot(0,19,15,'#ffcd56',2);dot(-4,17,8,white);end();end()
   }
 }
 function lines(){
   for(let j=0;j<9;j++){
     const k=phase-.34-.02*j
     if(k<0||k>1.04)continue
     const x=tipX-78+k*(70*sin(j*17)-164),y=tipY-k*(205+114*cos(j*14))+k*k*530
     start(x,y,k*6+j,1-.52*k)
     oval(0,0,5,11,j%2?'#ad4020':'#e97721',2.8);dot(-1,-3,1.8,cream);end()
   }
   for(let j=0;j<4;j++){
     start(wristX+40,wristY-57+j*12,-.08,.45+.38*tension)
     c.globalAlpha=shock
     path('M-93 0L-5 -3L0 1Z',cream,1.6);end()
   }
 }
}
