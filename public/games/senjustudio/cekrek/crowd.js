// Three parallax planes of hajatan guests. Each face has a static ink plate
// and moving eyes, mouth, shoulders and hands. Front subjects share the
// family rig and clothing from the five original assignments.
import {clamp,mix,ease} from './pose.js'
import {seats} from './hunt.js'
const {PI,sin,cos,abs}=Math
const palette=[
 ['#594785','#db7691','#ffb769'],['#168678','#094f59','#9bd45c'],
 ['#f1903d','#c24a33','#ffe058'],['#286899','#212d55','#e9f3b9'],
 ['#cd4248','#802536','#ffca5b'],['#00839c','#12496c','#91ebd5'],
 ['#a95843','#632b30','#ffca64'],['#e86568','#9a2744','#ffe564'],
 ['#755da1','#432b62','#80e3c0'],['#1f9081','#1d495e','#ffd361'],
 ['#ee9a29','#8b3230','#134d53'],['#ae4482','#6d254b','#ffe3ab']
]
const complexions=['#f79f56','#c57347','#ffc188','#d78251','#dc864d','#f7a56a']
const mod=(x,n)=>(x%n+n)%n
const ramp=(x,a,b,w)=>ease((x-a)/w)*(1-ease((x-b+w)/w))

export function crowdScene(c,f,W,H,g){
 const {start,end,path,oval,line,dot,stamp,star,scratch,trunk,faceBase,features,cap,hand,arm,plates,flower,batik,lamp,ink,cream,gold,red,skin,light,shade,white,night}=g
 const {plan,found,area,success,cut=0}=f
 const t=f.still?0:f.t+.49*cut
 const focus=f.still?+found:f.reveal
 const job=plan.index
 const pts=seats(cut?{...f,t}:f,W,H,area)
 const unit=Math.min((area.right-area.left)*.315*.00339,(area.bottom-area.top)*.339*.00334)
 const gap=area.bottom-area.top,center=(area.left+area.right)*.5
 const shot=pts[found?plan.target:f.locked<0?plan.target:f.locked]
 const sec=plan.phase+t
 const push=1-(1-clamp(cut*1.84))**3
 const punch=sin(PI*cut)
 if(cut>0&&!found&&f.locked>=0){
   shot.pull=Math.max(shot.pull,punch)
   shot.r+=punch*.12
 }
 const zoom=1+push*(found?.28:1.12)+.054*punch
 start(clamp((W*.5-shot.x)*push-(zoom-1)*shot.x,W*(1-zoom),0),clamp((H*.41-shot.y)*push-(zoom-1)*shot.y,H*(1-zoom),0),0,zoom)
 street()
 // A selected subject steps into the aisle. The crop and hit target follow
 // the same path. The other guests lean aside and follow the action.
 const featured=found?plan.target:f.locked
 for(let row=0;row<3;row++){
   if((area.right-area.left)/gap>1.25){
     for(let k=0;k<2;k++){
       const a=pts[row*3+k],b=pts[row*3+k+1]
       const x=(a.x+b.x)*.5
       const y=area.top+gap*(.161+.339*row)-unit*(13+7*cos(sec*2.1+row))
       if(found&&focus>.999&&Math.abs(x-shot.x)<shot.z*62)continue
       const id=plan.extras[row*2+k]
       extra(id,x,y,unit*.736,.045*sin(sec+row),row+.22+k+sec*.83,focus*(x<center?1:-1),0)
     }
   }
   for(let j=row*3;j<row*3+3;j++){
     if(j===featured&&found&&focus>0)continue
     const p=pts[j]
     if(p.x<-180*p.z||p.x>W+180*p.z)continue
     guest(p)
   }
   bench(row)
 }
 if(found&&focus>0){
   if(focus>.01){
     start()
     c.globalAlpha=focus*.36
     c.fillStyle='#151333';c.fillRect(0,0,W,H)
     end()
     const z=shot.z
     c.drawImage(lamp(job===0?'#7eeffd':job===3?'#f192ff':'#ffc046'),shot.x-353*z,shot.y-305*z,706*z,689*z)
     if(!f.still)rim(shot)
   }
   if(focus<.8){
     const floor=area.top+gap*(.161+.339*shot.row)+unit*(shot.row===0?192:222)
     c.save();c.beginPath()
     c.rect(-W,-H,3*W,H+mix(floor,H,ease(focus/.8)));c.clip()
     lead(shot)
     c.restore()
   }else lead(shot)
 }
 foreground()
 end()
 if(cut>0)comicCut()
 return {seats:pts,shot:featured>=0?pts[featured]:null}
 function guest(p){
   const {id,x,y,z,r,wave,pull,chosen}=p
   const watch=focus*(p.x<center?1:-1)
   if(id>=4){extra(id,x,y,z,r+.1*pull,wave,watch,pull);return}
   const talk=chosen?1-ease((f.age-.32)/.56):0
   const gaze=mix(.8*sin(wave*1.56),watch,focus)
   const lid=ramp(mod(t+p.phase,3.12+.06*id),.12,.348,.081)
   start(x,y,r*.3,z)
   stamp('rowShirt'+id,-194,40,388,287,()=>trunk(id),.89)
   start(4*gaze,-2*pull,r*.7+.07*pull-.027*gaze)
   // Keep the distant faces inked. Only lids, eyelines, cheeks and gaze
   // change at this distance. The fully articulated close-up uses features().
   const startled=talk>.4
   stamp('rowHead'+id+'-'+Number(startled),-150,-160,300,420,()=>{
     faceBase(id)
     if(!id)cap()
     features(id,{act:0,look:1,yaw:0,blink:0,lids:0,smile:.79,
       gaze:0,lift:+startled,shock:startled?.48:0,emptyEyes:true},0)
   },1.04)
   const eyes=[34,29,33,29][id],size=[17,18,23,19][id]
   const blink=lid*(1-pull)
   if(blink>.12){
     for(const k of [-1,1]){
       start(k*eyes,0)
       const radius=id===2?21:16
       oval(0,0,radius+2,size+2,skin[id])
       if(blink>.86)line('M-15 3Q0 -11 16 3',4)
       else oval(0,0,radius,size*(1-blink),white,3)
       end()
     }
   }
   if(blink<=.86){
     start(gaze*(id===2?9:6),1-5*pull,0,1,(1-blink)*size/19)
     stamp('rowPupils'+id,-53,-19,106,39,()=>{
       for(const side of [-1,1]){
         oval(eyes*side,0,id===2?9:8,14,ink)
         dot(eyes*side-2,-5,id===2?3.6:2.9,white)
       }
     },1.2)
     end()
   }
   end()
   const side=id===0?-1:1
   const gesture=(1+sin(wave*2.6+p.gesture*2.3))*.5
   const wx=side*(115+11*cos(wave*2)-15*gesture),wy=119+19*sin(wave*2.2)-39*pull-gesture*13
   if(id===3){
     const plateY=98+19*cos(wave*3)-23*pull
     start(0,0,0,-1,1);arm(3,102,plateY+30,158,226)
     start(102,plateY+30,.2);hand(3);end();end()
     start(-102,plateY,.11*sin(wave*1.7),.72);dish(0);end()
   }else{
     arm(id,wx,wy,side*168,251)
     start(wx,wy,side*.23+.25*sin(wave*3),side,1)
     if(id===1)fan(.85)
     else if(id===2)popsicle(.77)
     else pepper(.84)
     hand(id);end()
   }
   end()
 }
 function street(){
   // Lantern bulbs, the line of dancers behind the tent and coloured buntings.
   const s=Math.min(W,H)
   const y0=area.top+gap*.023
   const fringe=Math.min(W*.00115,H*.00122)
   for(const side of [-1,1]){
     start(side<0?0:W,0,.02*sin(sec*2.4)*side,-side*fringe,fringe)
     stamp('jasmine'+job,-21,-28,314,249,()=>{
       // Banana leaves and hanging strings of jasmine behind the ticket.
       path('M-15 -18Q160 5 284 -3Q196 72 119 54L169 87L122 80Q94 134 32 173L36 144L-11 206Z','#154a4f',6)
       path('M0 7Q78 27 253 4Q119 61 67 29L73 63L35 71L15 147Z','#29886c',3)
       path('M-3 6Q74 4 119 54L96 53L109 72L83 56L74 68L25 51L56 134L33 101L26 122L12 100Z','#64a753',4)
       line('M-2 2Q69 23 207 20M-1 2L75 89',6,'#b2c458')
       const strip=['#168a87','#ae2b40','#623976','#6744a1'][job]
       path('M-18 -17H281Q231 69 177 42Q102 101-5 38Z',strip,5)
       line('M-10 24Q95 86 177 25Q232 60 251 15',6,gold)
       for(let i=0;i<8;i++)flower(15+i*22,47+15*sin(i*.57),.75+.28*cos(i*.62))
       for(let i=0;i<4;i++){
         start(22+i*36,84-5*i)
         line('M0 -19V16',3)
         for(let j=0;j<7-i;j++){
           const x=4*sin(j+i)
           oval(x,17*j,9,11,cream,2.9)
           oval(x+3,17*j-1,3,6,'#ffa552')
         }
         flower(0,(7-i)*17,.96)
         end()
       }
     },1.2)
     end()
   }
   const n=Math.min(20,Math.max(6,Math.ceil(W/(unit*185))))
   for(let i=-1;i<n+1;i++){
     const x=(i+.5+.17*sin(.86*t+i*1.11+plan.phase))*W/n
     const y=y0+unit*(20*cos(i*2.71+t*2)+18*i%29)
     start(x,y,.082*sin(sec+i*3),unit*(.626+.089*sin(i)))
     stamp('chorus'+(i+10)%5,-139,-147,278,348,()=>{
       const k=(i+10)%5,colors=palette[k]
       path('M-131 261L-111 147Q-107 69 0 71Q94 78 107 146L132 280Z',colors[1],6)
       path('M-66 101L-38 73L-2 115L34 74L62 101L35 137L0 121L-32 150Z',colors[2],4)
       line('M0 115V232',4)
       flower(-71,170,1.08)
       flower(65,170,1.09)
       oval(0,0,79,96,complexions[k],5)
       if(k===2||k===4){
         path('M-112 193Q-81 90-91 -21Q-90 -130 4 -114Q112 -116 92 58L132 143L44 189L1 91Q89 68 45 -29Q-48 -38-55 16Q-69 85 1 91L-18 213Z',colors[0],5)
       }else{
         path('M-78 10Q-110 -74-67 -78L-78 -112Q-47 -105-25 -119Q-9 -135 18 -106Q53 -113 58 -80Q100 -74 69 6L43 -32L-54 -24Z',night,4)
         if(k===1)path('M-104 -48L-76 -112L75 -106L91 -52Z',cream)
       }
       for(const side of [-1,1]){
         start(31*side,0)
         oval(0,0,14,20,cream,4);dot(3,4,8,night);end()
       }
       path('M-44 -27Q-30 -47-9 -30Q-27 -35-41 -20Z M14 -32Q32 -42 51 -21Q36 -29 18 -24Z',ink,2)
       path('M-5 13L-9 30L6 28','#dc5746',3)
       path('M-30 44Q3 53 30 38 Q4 88 -30 44Z','#76213b',4)
       line('M-22 47 Q1 53 19 46',6,cream)
     },.69)
     if(i%3===1)openPalm(80,30-66*Math.max(0,sin(i+2*t)),.4*sin(5*t+i),1,complexions[0])
     end()
   }
   // The back choir stands behind a wood rail, not free in the sky.
   bench(-1)
   start();c.fillStyle='#43203f56';c.fillRect(0,0,W,H);end()
   const rope=y0-102*unit
   const swing=.016*sin(sec*2.23)
   start(0,rope,0,1)
   c.beginPath();c.moveTo(-10,-s*.113)
   c.quadraticCurveTo(W*.5,s*.126,W+18,-s*.12)
   c.lineWidth=Math.max(2,s*.004);c.strokeStyle=ink;c.stroke()
   for(let i=0;i<11;i++){
     const a=(i+.5)/11,xx=W*a,yy=-((a-.5)**2)*s*.467+s*.007
     const size=s*.001
     start(xx,yy,.07*sin(t*2+i)+swing,size)
     line('M0 0V22',5)
     c.drawImage(lamp(i%2?'#f1cc46':'#fe845d'),-43,-20,86,86)
     dot(0,20,11,i%3?gold:'#ff7b55',3);dot(-3,17,5,cream);end()
   }
   end()
   if(!f.still)for(let j=0;j<16;j++){
     const v=mod(t*.114+plan.phase+j*.612,1)
     start((.5+.49*sin(5.1*j+v*.36))*W,H*v,t*2.2+j,s*.0013)
     if(j%3)star(0,0,6+.78*sin(t+j),white)
     else path('M-5 -13L8 -10L4 15L-7 11Z',j%2?red:gold,1.6)
     end()
   }
 }
 function bench(row){
   // A strip of carved teak and gathered cloth at the foot of each row.
   // The next row breaks this line, giving the stands a readable depth.
   const back=row<0
   const y=back?area.top+unit*112:
     area.top+gap*(.161+.339*row)+unit*(row===0?192:222)
   const fabric=[
     ['#0e3943','#196468','#115458','#297777','#b7334b','#fc6144'],
     ['#3f2137','#763647','#70263a','#a63743','#b93f22','#d85d26'],
     ['#352849','#50335f','#52295a','#704166','#8e2941','#c63551'],
     ['#1c244a','#314067','#2a2751','#503b77','#643579','#9e4c88']
   ][job]
   const rowColor=back?'#293246':fabric[2*row]
   const cloth=back?'#394a57':fabric[2*row+1]
   const n=Math.max(3,Math.ceil(W/(unit*(back?270:479))))
   const stride=W/n,unitX=stride/384
   const swing=sin(sec*.7+row*2)*unit*16+unit*31*focus*(row%2?-1:1)
   const tilt=back?.004:.007*(row===1?1:-1)
   start(-5,y-W*.5*tilt,tilt)
   c.fillStyle=rowColor
   const depth=row===2?Math.max(0,H-y+22*unit):back?gap*.18+unit*91:gap*.352+unit*68
   c.fillRect(0,18*unit,W+10,depth)
   // Distant rail is in shade. Its subtle movement follows the pan.
   for(let j=-1;j<=n;j++){
     const x=(j+.5)*stride+swing
     start(x,0,0,unitX,unit*(back?.55:.85))
     stamp('railing'+job+'-'+row,-196,-31,392,405,()=>{
       path('M-195 24H195V603H-195Z',rowColor,0)
       path('M-195 0H195V26H-195Z','#653837',4)
       line('M-195 3H195',6,'#d69055')
       line('M-195 19H195',3,'#312130')
       path('M-194 11Q-99 0 1 20Q97 2 194 11L194 372Q44 340-15 359Q-118 381-194 340Z',cloth,0)
       path('M-192 12Q-18 94 184 11L170 88Q13 144 -174 89Z',rowColor,2.8)
       path('M-181 5Q-21 59 188 6Q69 125-181 5Z',back?'#735559':job===0?'#108679':job===1?'#dc482f':job===2?'#a74460':'#695194',3)
       line('M-174 14Q-4 99 168 13',5,back?'#c49061':'#ffc45e')
       line('M-151 86L-171 310 M-127 96L-152 335 M109 107L138 347 M137 103L166 307',4,rowColor)
       for(let i=0;i<4;i++){
         start((i%2?85:-85),167+Math.floor(i*.5)*126,.07)
         batik(0,0,.86,row===2?0:2);end()
       }
     },.72)
     end()
     if(!back){
       start(x+stride*.5,18*unit,.075*sin(2*t+j*1.81),unit*.88)
       stamp('pincloth',-59,-44,118,169,()=>{
         path('M-28 14L-46 98L-19 78L2 109L9 27L33 99L40 70L56 85L25 16Z','#ee9c36',3)
         flower(0,0,1.85)
         flower(-24,16,1);flower(20,16,1)
       },1)
       end()
     }
   }
   end()
 }
 function rim(p){
   start(p.x,p.y,0,p.z)
   for(let j=0;j<10;j++){
     const a=j*PI*.2+.029*sin(2.32*t)
     start(195*cos(a),184*sin(a),a,1)
     c.globalAlpha=focus*(.41+.32*sin(j+3*t))
     path('M-12 0L156 -5L170 2Z',j%2?cream:gold,0);end()
   }
   end()
 }
 function openPalm(x,y,r,s,color){
   start(x,y,r,s,abs(s))
   stamp('palm'+color,-45,-70,90,116,()=>{
     path('M-22 32Q-24 19-32 10L-42 -14Q-44 -24-35 -22L-19 -7L-29 -46Q-28 -59-18 -52L-7 -20L-9 -58Q-5 -70 4 -60L6 -21L13 -54Q20 -64 25 -53L20 -17L31 -37Q41 -44 43 -33Q37 -7 32 1L18 36Z',color,4.3)
     path('M21 1Q11 22-16 19L-20 29L16 35Z','#9e3b3244',0)
     line('M-19 -6Q2 -3 4 13M-7 -10L10 -6 M-11 3L-5 9',2.7,'#802f32')
     line('M-4 -56L-3 -39M19 -49L17 -37M-35 -16L-32 -12',3.7,'#ffcd8d')
   },1.28)
   end()
 }
 function extra(id,x,y,z,r,wave,watch,pull){
   const k=id-4,[coat,dark,trim]=palette[k],color=complexions[k%6]
   const scarf=k===0||k===5||k===9,curly=k===1||k===3||k===11,lady=scarf||[2,7,11].includes(k)
   const scale=.95+.09*cos(k*2.9)
   const lean=.069*sin(wave*1.83)+.18*watch-.14*pull
   const cheer=clamp(.54*sin(wave*2.63+k)+.33+.46*focus+.8*pull)
   start(x,y,r,z*scale,z)
   stamp('coat'+k,-176,42,352,368,()=>{
     path('M-169 396L-148 186Q-142 121 -50 101L-34 63L40 63L55 108Q146 117 146 188L167 396Z',coat,6)
     path('M-154 263L-117 144L-90 335L-66 400L-167 396ZM100 182L157 263L167 396L101 396Z',dark,3)
     path('M-78 110L-34 88L3 130L46 82L85 122L48 175L0 153L-57 175Z',trim,5)
     line('M0 158V364',4,dark)
     for(let j=0;j<3;j++)for(const s of [-1,1]){
       start(s*54,j*71+201,.21,.72)
       if(lady)flower(0,0,.89)
       else batik(0,0,.86,j%2)
       end()
     }
   },.78)
   start(0,-8*pull+2*sin(wave*2.9),lean)
   stamp('face-crowd'+k,-146,-162,292,373,()=>{
     if(lady&&!scarf)path('M-103 -44C-142 -42-114 12 -117 56L-140 124Q0 189 127 116Q110 88 119 12Q146 -75 71 -98L-68 -106Z',night,6)
     oval(0,1,91,110,color,6)
     for(const s of [-1,1]){
       start(90*s,19,-.18,s,1);oval(0,0,18,26,color,4)
       line('M-5 3 Q2 -15 9 -3',3,dark)
       if(lady)dot(4,25,9,gold,3);end()
     }
     path('M-72 47Q-23 120 82 40Q56 109-2 109Q-55 99-72 47Z','#a6423548',0)
     if(scarf){
       path('M-106 197Q-66 121-108 30C-141 -49-78 -139-11 -132Q110 -139 112 -18Q101 86 137 133L38 173L-13 99C-85 88 -89 -19-30 -53Q9 -64 58 -20Q91 48 -13 99L-9 142Z',coat,6)
       path('M-14 100L36 170L133 132Q81 88 83 45Q57 87-14 100ZM-102 189L-23 147L-14 100Q-55 88-85 52L-65 114Z',dark,3)
       line('M-82 -6Q-67 -60 -37 -68Q24 -76 65 -35',6,trim)
       path('M-9 95Q-69 69-66 -6Q-42 -74 0 -59Q77 -36 64 31Q38 91 -9 95Z',color,4)
       path('M-50 -28Q-33 -64 1 -55Q33 -44 45 -27Q-6 -42-50 -5Z','#ffe1a546',0)
       flower(75,-57,1.17)
       dot(-4,107,12,gold,4)
     }else if(curly){
       path('M-87 10Q-143 1-105 -38C-148 -82-101 -105 -86 -86Q-73 -150-31 -122Q-8 -165 33 -133Q68 -155 82 -103Q129 -102 101 -47Q138 -42 89 4L64 -41Q48 -26 30 -55Q11 -32-27 -53Q-43 -24-59 -41Z',night,6)
       line('M-78 -68Q-64 -121 -37 -91Q-13 -131 8 -99Q21 -118 35 -101',7,'#775264')
     }else{
       path('M-83 8Q-126 -45 -69 -89Q-12 -151 60 -94Q118 -76 82 4L70 -47L43 -66Q-3 -32-77 -28Z',night,5)
       line('M-72 -54Q-10 -60 16 -84 M-48 -73Q-10 -83 3 -95',5,'#835565')
       if(k===4||k===10){
         path('M-91 -43L-75 -126Q1 -151 78 -124L92 -48Z',cream,5)
         path('M-90 -70L-82 -114L83 -106L94 -61Z',coat,4)
         line('M-63 -82L-48 -100L-34 -84L-20 -96L5 -80L30 -98L55 -81',5,trim)
       }else if(lady)flower(-77,-51,1.26)
       else if(k===6)path('M-99 -27Q-67 -144 64 -79L126 -29L60 -30Q12 -57-99 -27Z',coat,5)
     }
     if(!lady&&(k===8||k===4))path('M0 40Q-37 22-59 50Q-39 70-2 53Q38 71 55 46Q25 22 0 40Z',k===8?'#e4be9d':night,4)
     start(0,0,0,scarf?.81:1)
     for(const side of [-1,1]){
       start(side*35,0,0,side,1)
       oval(8,26,17,7,'#b2263e77')
       if(k%4===1||k===8){
         dot(0,3,28,'#6edef81a',5)
         line('M-25 3L-35 1M26 -1L41 -10',4)
         line('M6 -16Q21 -10 18 2',4,white)
       }
       start(0,-36,-.08)
       path('M-21 -1Q5 -16 23 1Q0 -5 -21 4Z',ink,2)
       end();end()
     }
     path('M-3 7L-10 26Q-5 33 7 28','#cc654a',3.3)
     end()
   },.92)
   const glide=mix(.74*sin(1.7*wave),watch,focus)*(1-pull)
   const blink=ramp(mod(t+.113*k,2.25+k*.09),.06,.29,.092)
   start(0,0,0,scarf?.81:1)
   start(0,-pull*3,0,1,(1-.91*blink)*(.85+.37*pull+.18*cheer))
   stamp('spectator-white',-60,-25,120,56,()=>{
     oval(-35,2,19,23,white,4)
     oval(35,2,19,23,white,4)
   },1)
   start(glide*8,0)
   stamp('spectator-eyes',-47,-12,94,32,()=>{
     for(const x of [-35,35]){
       dot(x,2,10,ink)
       dot(x-3,-3,3,cream)
     }
   },1.2)
   end();end()
   start(0,k===8||k===4?60:44,lean*.4,1,.36+.81*cheer)
   if(pull>.27)oval(0,15,18,20,'#652232',4)
   else stamp('spectator-grin',-34,-9,69,45,()=>{
     path('M-31 0Q-5 9 29 -4Q21 28 0 30Q-23 28-31 0Z','#6d2030',3.5)
     line('M-23 7Q-2 14 22 3',7,white)
     oval(0,22,12,5,'#f47173')
   },1.24)
   end();end();end()
   const side=k%2?-1:1
   const handY=147-92*cheer+17*cos(3.6*wave)
   const elbow=166+8*cos(wave*2),wrist=136+11*sin(wave*3.5)
   start(112*side,164,.08*sin(3*wave),side,1)
   stamp('sleeve'+k,-28,-31,115,128,()=>{
     path('M-12 16L24 47L39 78Q64 106 78 71L58 21L25 5Z',color,4.1)
     path('M-21 0Q-21 -33 16 -28Q32 -19 47 4L0 40Z',dark,4)
     line('M-1 30L41 -3',5,trim)
   },.89)
   end()
   const dy=231-handY
   start(elbow*side,231,Math.atan2(side*(wrist-elbow),dy),1,Math.hypot(dy,wrist-elbow)/144)
   stamp('lowerArm'+color,-26,-154,52,181,()=>{
     path('M-19 0L-14 -143Q1 -158 14 -143L19 3Q-4 40-19 0Z',color,4)
     line('M-11 -21L-8 -126',5,'#ffdc9055')
   },.83)
   end()
   start(wrist*side,handY,(.29*sin(wave*4)-.14)*side,side,1)
   if([0,2,7].includes(k))fan(.71)
   if(k===6||k===10)popsicle(.72)
   if([0,2,6,7,10].includes(k))hand(k%4)
   else openPalm(0,0,-.19+.14*cos(wave*6),1,color)
   end();end()
 }
 function popsicle(s){
   start(0,0,0,s)
   stamp('icepop',-37,-136,74,172,()=>{
     path('M-8 26L-9 -66L9 -65L8 27Q-1 37-8 26Z','#efb974',3.5)
     path('M-26 -36L-27 -99Q-27 -131 1 -131Q30 -129 28 -102L28 -35Q25 -23 18 -27L14 -20Q9 -17 4 -30L-12 -29Q-19 -16-26 -36Z','#00bced',4)
     path('M-24 -76Q-3 -92 25 -83L25 -105Q20 -131-5 -127Q-30 -121-24 -76Z','#67fcfc',0)
     path('M14 -114Q25 -108 24 -88L24 -37Q21 -28 15 -36L9 -40Z','#007dcf',0)
     line('M-16 -99 Q-16 -120 3 -120 M-16 -88L-15 -72',6,white)
     line('M0 -108V-55M7 -102L8 -60',3,'#027396')
     star(-16,-43,9,white)
   },1.8);end()
 }
 function pepper(s){
   start(0,0,0,s)
   stamp('hot',-39,-115,75,146,()=>{
     path('M-7 6Q-24 -28-12 -48L8 -39L0 -19L5 13Z','#6db835',4)
     path('M-20 -34C-44 -57 1 -85 11 -110Q33 -86 20 -52C17 -24-8 -18-20 -34Z',red,4)
     path('M-14 -35Q2 -57 16 -92Q29 -57 7 -36Z','#bd2240',0)
     line('M-13 -50Q-11 -67 8 -82',5,'#ffca73')
     path('M-26 -24Q-18 -39-5 -38L21 -33Q22 -23 1 -23L-2 -13L-12 -26Z','#83bb40',3.6)
   },1.8);end()
 }
 function fan(s){
   start(0,0,0,s)
   stamp('fanPap',-95,-134,190,158,()=>{
     path('M-5 9L-90 -74Q-22 -173 87 -79L7 8Z','#ff8752',4)
     for(let n=-3;n<=3;n++){
       start(0,0,n*.22)
       path('M-2 10L-9 -110L-1 -116L11 -114L4 10Z',n%2?'#ba2945':'#ffd754',3)
       line('M-1 -90V-4',2.4,cream)
       if(n%2)flower(0,-84,.42)
       end()
     }
     path('M-12 18L-21 -18L17 -19L10 18Z','#94382d',3)
   },1.2);end()
 }
 function dish(spin){
   stamp('spinplate',-104,-29,208,56,()=>{
     path('M-96 -9Q-72 21 -27 21L29 21Q72 20 96 -9Z','#92bdbd',4)
     oval(0,-9,96,17,white,4);oval(0,-9,79,11,cream,2.5,'#137570')
     line('M-68 6Q-11 20 59 9',3,'#187b79')
   },2.25)
   if(spin>.01){
     const a=t*18
     for(let j=0;j<5;j++){
       const q=a+PI*.4*j
       start(88*sin(q),-9+13*cos(q),.11*sin(q),.32,.16)
       flower(0,0,1.2);end()
     }
     if(success)for(const v of [-1,1]){
       start(0,-6,v*.045*spin,v*(1+.12*spin),1)
       line('M-26 -31C-133 -34-121 7-73 11M-112 -6Q-120 13-55 21',3,ink)
       line('M-49 -37Q-145 -27-116 1M-94 19Q-80 25-39 27',3,white)
       end()
     }
   }
 }
 function mic(s){
   start(0,0,0,s)
   stamp('songmic',-32,-111,64,163,()=>{
     path('M-17 -63L-12 47L12 47L15 -71Z','#1e3648',4)
     line('M-8 -41L-7 39',4,'#548899')
     path('M-17 -32L16 -31L14 -49L-15 -52Z',gold,2.5)
     oval(0,-79,26,29,'#8db6b5',4)
     path('M-20 -62Q4 -75 12 -103Q40 -76 9 -54L-11 -54Z','#446779',0)
     for(let i=-1;i<=1;i++){
       start(i*9,-81,.6);line('M0 -18V19M-15 -1H17',2,'#294055');end()
     }
     line('M-19 -85Q-16 -98-6 -100',4,white)
     line('M-26 -71 Q7 -65 26 -75',5)
   },1.8);end()
 }
 function sweat(x,y,a,s){
   start(x,y,a,s)
   path('M0 -24Q-3 -12-10 -5C-28 18 19 30 13 -2Q12 -13 0 -24Z','#70eaff',3.7)
   line('M-6 -2L-5 9',4,white);end()
 }
 function lead(p){
   const {id,x,y,z,r,wave}=p
   const {before:b,pose:h,reach:v,age,phase}=f
   const gas=success?1:0
   const follow=f.still?0:sin(clamp((age-.25)/.52)*PI)
   const beat=cos(t*9.4),shake=sin(t*30)*h
   const breathe=sin(t*3.5)*2*focus
   const dy=b*12-h*(id===0?21:id===1?8:12)+breathe+follow*9+2*shake-13*punch
   const yaw=focus*(id===3?.7*v+.43*b:id===1?.36*v:id===0?-.31*b:.35*b)
   const smile=clamp(.85-.66*b+.19*gas)
   const tilt=[-.19,.2,-.11,.17][id]
   const eye=clamp([-.98,.9,.86,1][id]*(.25*focus+b+v*.87))
   const blink=ramp(mod(t+p.phase,3.12+.06*id),.12,.348,.081)*(1-v)
   const lids=clamp(blink+.85*b*(1-h)*(id===0?1:.55)+.96*ramp(cut,.22,.44,.1))
   start(x,y,r*.3,z)
   // Continue the lower costume through the bottom of a tall print.
   stamp('lower'+id,-166,410,332,582,()=>{
     path('M-154 416L149 416L136 970L-151 970Z',id===1?'#116662':'#3c3046',5)
     for(let i=0;i<6;i++){
       start(0,452+i*95)
       if(id===1){
         line('M-143 9H137 M-138 17H127',3,'#fab867')
         for(let j=-2;j<3;j++)flower(j*51,55,.6)
       }else{
         line('M-126 -5L-103 62M0 -12L-2 84M123 -8L116 41',5)
         if(!i)path('M-142 52H139V93H-144Z','#6b422c',4)
       }
       end()
     }
   },1.1)
   start(0,dy*.37,.033*sin(3.7*t)*focus-.044*b,1+.022*b,1-.063*b+.04*v)
   stamp('shirt'+id,-194,40,388,452,()=>trunk(id));end()
   start((shake*2+b*6)*tilt*5,dy,r*.7+tilt*(b*.85-h*.55)+h*.044*beat,1-.022*h,1-.035*b+.03*h)
   stamp('head'+id,-150,-160,300,420,()=>faceBase(id),2)
   if(id===0){
     const lift=ease((phase+.09)/.21)*(1-ease((phase-plan.hold+.09)/.26))
     const up=lift*(96+11*sin(4*t))+.89*b*sin(29*t)*6
     start(-19*lift,-up,.036*sin(wave*2)+.21*lift*sin(5*t)-.13*lift)
     stamp('hat',-113,-160,224,118,cap);end()
     if(v>.05)for(const side of [-1,1]){
       start(74*side,-70,.2*side,side*lift,lift)
       line('M8 3 Q28 -18 14 -49M29 -5Q43 -18 33 -35',3,ink)
       line('M14 5 Q34 -25 20 -44',3,cream)
       end()
       start(58*side,14,0,side*v,v)
       oval(0,19,23,10,'#ed421c75')
       end()
     }
   }
   features(id,{act:id===2?.38*b+.76*v:id===0?.48*b:0,look:1,yaw,
     gaze:mix(.73*sin(wave*1.56),eye,focus),eyeY:id===3?-6*v:id===0?-4*v+4*b:3*b,
     blink:lids,lids:lids*.93,smile,prep:b,lift:.65*h,slip:.95*h,shock:!success&&punch>.18?punch:id===0?h:id===3?.15*v:0,
     frost:id===2?gas:0,sing:id===1?h*(.87+.26*sin(13*t)):0},t)
   if(id===0&&v>.01){
     for(let j=0;j<6;j++){
       const d=j%2?-1:1,u=mod(t*1.9+j*.157,1)
       start((108+u*83)*d,-15-95*u+24*cos(14*u),-.65*d,(1-u)*v*1.2)
       path('M-6 18Q-16 16-16 6Q-31 -4-17 -12Q-18 -27 2 -25Q21 -30 22 -4Q37 10 17 16L21 31Z',white,3.5)
       end()
     }
     sweat(81,4+18*sin(t*4),-.1,v*.78)
   }
   if(id===2&&success){
     for(const d of [-1,1]){
       start(110*d,44+2*beat,.07,d,1)
       line('M-11 -69L8 -43L1 -37L18 -9 M10 -78L28 -52',5,ink)
       line('M-11 -69L8 -43L1 -37L18 -9 M10 -78L28 -52',2.3,white);end()
     }
     for(let i=0;i<5;i++){
       const u=mod(t*1.6+i*.25,1)
       start(-23-u*102,66+u*(8+13*sin(8*u+i)),u*3,1-u*.83)
       star(0,0,9,'#c0ffff')
       end()
     }
   }
   end()
   if(id===2){
     const wx=mix(124+17*cos(wave*2),123-68*b+9*v,focus)
     const wy=mix(141+32*sin(wave*2.2),147+9*cos(t*4)-12*b+49*v,focus)
     arm(2,wx,wy,160-12*b,253-8*v)
     start(wx,wy,mix(.23+.25*sin(wave*3),-.1-.63*b+.21*v,focus))
     popsicle(.77+.23*focus);hand(2);end()
     start(0,0,0,-1,1)
     const a=132+15*beat*h,d=211-108*v+5*shake
     arm(2,a,d,181,256-24*v);openPalm(a,d,.24*sin(14*t)*v-.18,1,skin[2]);end()
   }else if(id===0){
     const wx=mix(-124-17*cos(wave*2),-131+71*b-19*v,focus)
     const wy=mix(141+32*sin(wave*2.2),160-26*b+36*v+9*beat,focus)
     arm(0,wx,wy,-166,249)
     start(wx,wy,mix(-.23+.25*sin(wave*3),.13+.6*b-.2*v,focus),-1,1)
     pepper(.84-.3*h);hand(0);end()
     start(0,0,0,-1,1)
     const palmX=-134-11*h*beat,palmY=189-v*(102-17*beat)
     arm(0,palmX,palmY,-181,251-42*v)
     openPalm(palmX,palmY,-.24+h*(.54*sin(11*t)),1.17,skin[0])
     end()
   }else if(id===3){
     plateTrick(p)
   }else{
     song(p)
   }
   end()
 }
 function plateTrick(p){
   const {reach:v,before:b,pose:h}=f
   const wobble=sin(t*12)
   const y=mix(98+19*cos(p.wave*3),148-41*b+7*cos(t*6),focus)
   const x=mix(-102,-126+22*b,focus)
   start(0,0,0,-1,1)
   arm(3,-x,y+34,156,245)
   start(-x,y+29,.2);hand(3);end()
   end()
   start(x,y,.08*sin(p.wave*1.7)-.1*b,.82)
   for(let j=0;j<4;j++){
     start(-sin(3*t+j*.42)*2*j*focus,-j*13*focus)
     dish(0);end()
   }
   end()
   const wx=147+v*12+wobble*6*h
   const wy=219-79*focus+32*b-v*174+6*wobble*v
   arm(3,wx,wy,206,235-119*v)
   start(wx,wy,.04*wobble*h)
   path('M-8 -12L-10 -56Q-1 -73 9 -58L10 -18Z',skin[3],3)
   line('M-4 -52V-27',3,light[3])
   hand(3)
   start(0,-82,.12*wobble*v+.33*b,.77+.29*v)
   dish(v);end()
   if(v>.04){
     start(0,-57,0,v)
     line('M-28 9L-46 -4M22 4L40 17M34 1L50 7',3,cream)
     end()
   }
   end()
   if(h>.01)sweat(-73,29+26*sin(5*t),.18,h*.8)
 }
 function note(x,y,a,s){
   start(x,y,a,s)
   path('M-16 20L-14 -19L22 -30L22 12Q26 23 13 26Q-6 29 1 17Q5 12 15 13L15 -13L-7 -6L-7 24Q-11 35-25 34Q-39 33-32 25Q-26 19-16 20Z',gold,3.7)
   line('M-10 -14L15 -22',3,cream);end()
 }
 function song(p){
   const {reach:v,before:b,pose:h}=f
   const breath=sin(t*9)
   const wx=mix(124+17*cos(p.wave*2),119-35*b-38*h,focus)
   const wy=mix(141+32*sin(p.wave*2.2),162-24*b-37*h+5*breath,focus)
   const mx=-128-19*h,my=201-107*v-13*b+6*cos(t*6)
   start(0,0,0,-1,1)
   arm(1,-mx,my,184,231)
   start(-mx,my,.34+.18*cos(t*5))
   fan(.93*focus);hand(1);end()
   end()
   const yen=clamp(.04+.59*b+.96*v)
   if(focus>.03){
     const l=166+11*cos(t*4),u=338-316*yen+11*v*breath
     // Oyen balances on a monitor at the edge of the bandstand.
     start(176,174+(1-yen)*186,.014*breath,.85)
     stamp('oyenBox',-107,-16,216,466,()=>{
       path('M-95 2L71 -9L103 25L94 446H-89Z','#522d43',5)
       path('M-91 1L72 -7L70 422H-92Z','#30253c',6)
       path('M-86 4L65 -3L46 18L-100 24Z','#ffa739',4)
       for(const v of [107,283]){
         dot(-8,v,71,'#e88532',5)
         dot(-8,v,61,'#7c354d',4)
         dot(-8,v,46,'#312345',4)
         dot(-8,v,25,'#693354',4)
         line('M-91 0L71 -9',4,gold)
       }
       line('M77 47L94 62M76 55L92 70M76 63L92 78',3,gold)
     },1.05);end()
     start(l,u,-.14+.055*sin(7*t),1.17)
     start(65,103,.38*sin(t*6))
     path('M-4 -3Q16 -29 14 -60C9 -88 33 -91 37 -61Q52 6 4 36Z','#f89631',4)
     line('M16 -43L32 -41M15 -24L31 -20',5,'#913428')
     end()
     path('M-40 20Q-60 61-42 119Q-2 150 75 117Q81 64 26 15Z','#ff8830',4)
     oval(2,80,36,45,cream,2)
     start(0,0,.16*breath*h,1,1+.06*breath*h)
     g.kitten()
     if(success){
       for(const side of [-1,1]){
         start(20*side,-3,.02,side,1)
         oval(0,0,16.5,20.5,'#fe962e')
         line('M-11 0Q0 -19 13 3',4.4);end()
       }
       start(1,30,0,1,.94+.18*breath)
       oval(0,0,15,14,'#722033',3)
       oval(1,7,10,5,'#ff756f');end()
     }
     end()
     for(const d of [-1,1]){
       start(d*45,83-18*v+d*breath*5,d*.35)
       oval(0,0,17,28,'#ffab40',4);oval(0,-19,16,14,cream,3)
       line('M-8 -22L-5 -15M3 -24L4 -17',2.1)
       end()
     }
     end()
   }
   arm(1,wx,wy,164,248-22*h)
   start(wx,wy,mix(.23+.25*sin(p.wave*3),-.23-.35*h+.07*breath,focus))
   if(focus<.54)fan(.85*(1-ease(focus/.63)))
   if(focus>.38){
     const reveal=ease((focus-.38)/.56)
     line('M0 39Q44 127 0 213T-20 523',6)
     mic(reveal)
   }
   hand(1);end()
   if(success)for(let j=0;j<4;j++){
     const a=mod(t*.71+.25*j,1)
     const x=j%2?138+67*a:-116-23*a
     note(x,-28-125*a,.34*sin(5*t+j),.86+.27*cos(a*PI))
   }
 }
 function catering(z,y){
   // Two party tables, just outside the camera's active field. Change the
   // silhouettes as well as the light and the crowd with each commission.
   const wide=W>H*1.24
   const s=Math.min(W*(wide?.00085:.00098),H*.00152)
   const base=H-(wide?88:76)*s
   for(const side of [-1,1]){
     const near=side<0?-1:1
     const x=side<0?22*s:W-22*s
     const rock=.019*sin(sec*2+side)+.037*focus
     start(x,base,rock*near,-near*s,s)
     stamp('cart'+job,-104,-24,265,312,()=>{
       path('M-93 7L136 0L145 268H-99Z',job===3?'#213646':'#c3383b',5)
       for(let j=0;j<6;j++)flower(-51+j*37,79+24*(j%2),.62)
       path('M-97 -9L135 -11L157 20L-99 23Z','#ffc159',5)
       line('M-71 6H129',4,'#ffffa3')
       path('M-97 23L133 19Q125 67 100 45Q82 70 55 47Q31 74 9 52Q-35 62-97 50Z',cream,3.7)
       line('M-80 42L119 36',3,red)
     },1.03)
     if(job===0){
       stamp('punch'+near,-78,-225,202,244,()=>{
         const color=near<0?'#d72f4c':'#68ae54'
         path('M-61 -4Q-74 -21-67 -129Q-73 -151-23 -163V-176H70V-163Q106 -161 108 -128Q121 -19 105 0Z','#91e0da',5.1)
         path('M-61 -110Q16 -99 102 -112L102 -28Q65 17 -57 -10Z',color,3.5)
         for(let j=0;j<9;j++){
           start(-38+50*(j%3),-24-31*Math.floor(j/3),.67*j,.76)
           dot(0,0,19,cream,2)
           dot(0,0,15,near>0?'#94b737':'#fa6447',2)
           line('M-11 -7L10 10M-10 8L9 -10',2,cream);end()
         }
         line('M-47 -145Q-61 -139-53 -40 M-51 -34L-48 -20 M-37 -144L-34 -133',7,white)
         path('M-56 -162Q-62 -194 15 -194Q95 -197 99 -164Z','#b2d3cb',5)
         path('M-50 -171L64 -178L72 -166L-51 -165Z','#3d5369',2)
         dot(17,-201,13,night,3);dot(12,-207,4,white)
         path('M69 -42L82 -43Q105 -41 110 -32L109 -14H94L96 -24L69 -23Z',cream,4)
         line('M92 -51V-72M85 -73H102',7)
       },1.25)
       star(76,-129+3*sin(4*t),9+3*sin(5*t),white)
     }else if(job===1){
       start(6,-62,0,.86)
       stamp('charcoal',-122,-137,264,216,()=>{
         path('M-103 -20L131 -27L121 64L-107 67Z','#405768',5)
         path('M-100 -5L127 -7L135 18L-111 26Z','#a2b6ac',4)
         for(let i=0;i<7;i++){
           const x=i*32-93
           dot(x,42,9,night,2);dot(x-2,42,5,'#ff9c35')
           start(x,-10,.32)
           line('M0 -114V14',7,ink);line('M0 -113V14',3.2,'#ffd177')
           for(let n=0;n<3;n++){
             start(0,-16-21*n,.66*(i+n))
             path('M-14 -4L-8 -14L14 -10L17 7L-4 12L-13 7Z',n%2?'#e77c32':'#ac4425',3.1)
             line('M-10 -4L2 -9',3,'#ffb949');end()
           }
           end()
         }
       },1.3)
       for(let i=0;i<3;i++){
         const u=mod(t*.68+i*.31,1)
         start(51*i-23,-118-u*100,.29*cos(sec+i),.63+u)
         c.globalAlpha=.87*(1-u)
         line('M-6 -2Q19 -21-3 -43Q-26 -62 3 -75',7,cream)
         end()
       }
       end()
     }else if(job===2){
       start(23,-28,.024*sin(2*t),.94)
       for(let n=0;n<(side<0?10:6);n++){
         start(n*sin(1.82*t-n*.26),-15*n,0,1)
         dish(0);end()
       }
       end()
     }else{
       stamp('speaker-cabinet',-88,-207,218,220,()=>{
         path('M-75 0L-73 -199L97 -199L120 -161L119 6Z','#343048',5)
         path('M-70 -197L97 -199L101 -15L-75 -8Z',night,4)
         for(const [k,r] of [[-127,50],[-48,27]]){
           dot(16,k,r,'#754850',5);dot(16,k,r*.84,'#302940',5)
           dot(16,k,r*.7,'#754252',3)
           dot(16,k,r*.34,night,3)
         }
         line('M-60 -187V-32M84 -183L86 -22',3,'#ebaa84')
       },1.2)
       const q=.5+.5*sin(t*9+side)
       dot(16,-127,33+5*q,'#733451',4);dot(16,-127,16+4*q,ink,3)
       if(!f.still)note(103,-228-q*20,.26,.69)
     }
     end()
   }
 }
 function foreground(){
   // Out-of-focus shoulders, a bouquet and a little flag flank the action.
   // Keep the space between frame guides entirely open for the faces.
   const z=Math.min(W*.00143,H*.00113)
   const y=Math.max(area.bottom+80*z,H*.94)
   catering(z,y)
   for(const side of [-1,1]){
     start(side>0?W:0,y,side*.033*sin(t*2.8),-side*z,z)
     stamp('flank'+side,-150,-187,465,518,()=>{
       path('M-121 229Q-101 -48 68 -92Q208 -38 272 293L-115 320Z',side>0?'#39263d':'#18404a',5)
       path('M-126 -175L49 -119Q62 -80 132 -39L72 0L52 -32L15 -19L-69 -16Z',side>0?'#784058':'#157882',5)
       for(let j=0;j<7;j++)flower(22+j*13,31+j*22,1.09)
       line('M58 -67Q143 -37 178 69M181 87L199 133',6,'#ffa656')
     },.9)
     start(24,-51,.05*sin(sec*3)-.09)
     if(side===-1){
       path('M-8 18L-7 -91L79 -144L8 -166L5 18Z',red,3)
       path('M-5 -120L79 -144L88 -113L-5 -84Z',cream,3)
       line('M-7 10L-10 -171',7,ink)
       dot(-10,-170,10,gold,3.6)
     }else{
       for(let j=0;j<4;j++){
         start(43*j-64,-11*j,.31*j-.5)
         path('M17 72Q-24 22 11 -46Q48 1 17 72Z','#158877',4)
         flower(5,-31,1.54);end()
       }
     }
     end();end()
   }
 }
 function comicCut(){
   const p=Math.min(H,W)
   const v=ease(cut*3)
   const a=push*(.86+.14*sin(PI*cut))
   start(W*.5,H*.5)
   for(let j=0;j<31;j++){
     start(0,0,2*PI*j/31)
     const r=Math.min(W*.54/(abs(cos(2*PI*j/31))+.001),H*.54/(abs(sin(2*PI*j/31))+.001))
     start(r,0,0,v*p*.003,v*p*.0017)
     path(j%2?'M-51 0L31 -7L49 4Z':'M-27 -3L28 -6V5Z',j%3?cream:gold,1.6);end();end()
   }
   end()
   start(W*.5,H*.803,-.09+.07*punch,a)
   c.lineJoin='round';c.textAlign='center';c.textBaseline='middle'
   c.font='400 '+(p*.117)+'px Lilita, sans-serif'
   const label=success?plan.job.cut:f.found?'DUH!':'HAH?!'
   c.strokeStyle=ink;c.lineWidth=p*.033;c.strokeText(label,2,3)
   c.strokeStyle=cream;c.lineWidth=p*.02;c.strokeText(label,0,0)
   c.strokeStyle=ink;c.lineWidth=p*.011;c.strokeText(label,0,0)
   c.fillStyle=success?gold:'#ff7244';c.fillText(label,0,0);end()
 }
}
