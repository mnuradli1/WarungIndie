// Original character artwork. Local coordinates pivot around eye-line (head)
// and the shoulder girdle (costume). Static ink layers are rasterized once.
import {clamp,mix,ease,fault} from './pose.js'
import {storyArt} from './story-art.js'
import {crowdScene} from './crowd.js'
let wardrobe='classic'
export function useLook(look){wardrobe=look}
const ink='#1b1828',night='#302539',cream='#fff2cb',white='#fff9e4',gold='#ffc539',red='#ee5333'
const skin=['#d88651','#ffb379','#f9a161','#d27b48']
const light=['#ffad6b','#ffce8c','#ffc37b','#f49857']
const shade=['#ac4c37','#e58558','#da6745','#ab4031']
const {sin,cos,PI}=Math
let c
const paths=new Map(), cache=new Map(), lights=new Map()
function style(ctx){ctx.lineCap='round';ctx.lineJoin='round';ctx.imageSmoothingEnabled=true}
function paint(f,b,w,p){
  if(f){c.fillStyle=f;p?c.fill(p):c.fill()}
  if(w&&b){c.lineWidth=w;c.strokeStyle=b;p?c.stroke(p):c.stroke()}
}
function path(s,f=null,w=3.8,b=ink){
  let p=paths.get(s)
  if(!p)paths.set(s,p=new Path2D(s))
  paint(f,b,w,p)
}
function line(d,w=3,b=ink){path(d,null,w,b)}
function oval(x,y,a,h,f,w=0,b=ink,r=0){c.beginPath();c.ellipse(x,y,a,h,r,0,2*PI);paint(f,b,w)}
function dot(x,y,a,f,w=0,b=ink){oval(x,y,a,a,f,w,b)}
function start(x=0,y=0,r=0,z=1,v=z){c.save();c.translate(x,y);c.rotate(r);c.scale(z,v)}
function end(){c.restore()}
function clip(d){c.save();c.clip(new Path2D(d))}
function stamp(key,x,y,w,h,draw,scale=1.7){
  let bitmap=cache.get(key)
  if(!bitmap){
    const a=document.createElement('canvas')
    a.width=Math.round(w*scale);a.height=Math.round(h*scale)
    const parent=c;c=a.getContext('2d')
    style(c);c.scale(scale,scale);c.translate(-x,-y)
    draw()
    // The ink grain belongs to the painted surface. Bake it into reusable
    // layers instead of compositing a full-screen texture on every frame.
    if(!grain)grain=texture()
    c.setTransform(1,0,0,1,0,0)
    c.globalCompositeOperation='source-atop'
    c.fillStyle=c.createPattern(grain,'repeat');c.fillRect(0,0,a.width,a.height)
    c=parent;bitmap=a;cache.set(key,a)
  }
  c.drawImage(bitmap,x,y,w,h)
}
function scratch(x,y,ns,rot,col,w=1.5){
  start(x,y,rot)
  c.beginPath()
  for(let i=0;i<ns;i++){c.moveTo(i*4,0);c.lineTo(i*4,7+i%3*3)}
  paint(null,col,w);end()
}
function flower(x,y,z,a=0){
  start(x,y,a,z)
  for(let j=0;j<6;j++){
    c.rotate(PI/3)
    path('M0 0 C-24 -27 23 -29 0 0Z','#ffbd22',2.4,'#562530')
    oval(0,-15,2.2,4,cream)
  }
  dot(0,0,7,'#f87d1e',2.6);dot(-1,-2,3,cream)
  end()
}
function batik(x,y,z,i){
  start(x,y,.15,z)
  for(let j=0;j<4;j++){
    c.rotate(PI/2)
    path('M0 -3 Q-16 -12 0 -24 Q15 -11 0 -3Z',i?'#0c6b77':'#8c3822',1.5)
    oval(0,-14,2.6,5,i?'#fad366':'#ffce55');dot(12,12,2.7,i?'#fb7359':'#fff1a0')
  }
  dot(0,0,3,cream);end()
}
function trunk(i){
  const shape='M-40 97 C-86 114 -135 107 -153 164 Q-171 209 -183 304 L-142 488 H150 L183 295 Q176 123 89 112 L38 94Z'
  path(shape,[gold,'#198876','#55c5c4',cream][i],5)
  clip(shape)
  if(i===0||i===2){
    for(let y=0;y<9;y++)for(let x=-4;x<=4;x++){
      batik(x*54+(y%2)*27,140+y*43,i?.78:1,i)
    }
  }
  if(i===1){
    for(let j=0;j<6;j++)for(let k=0;k<5;k++)flower(-146+73*k,150+61*j,.7,.25*j)
  }
  path('M-188 135 L-124 137 Q-156 191 -147 253 Q-129 330 -166 374 L-177 435 L-224 435Z','#ffefa83f',0)
  path('M-135 141 Q-128 211 -94 239 L-115 220 L-84 375 L-150 415 Q-128 364 -128 215Z M96 148 Q133 195 100 283 L136 221 Q127 287 105 427 L222 427 L190 124Z','#3a103749',0)
  path('M-63 110 L0 204 L71 108 L46 107 Z','#4b102955',0)
  line('M-134 178 Q-118 226 -118 291 M134 166 Q123 193 111 287 M105 255 L119 211',3)
  line('M-125 137 Q-142 144 -147 165 L-157 217',4,'#fff0aa');end()
  if(i!==1){
    path('M-38 62 L-41 124 L0 166 L39 122 L31 60Z',skin[i])
    path('M-39 82L34 82 L37 116 Q-13 142 -39 123Z',shade[i],0)
    const col=i===2?'#175066':i===3?'#6d2730':'#913826'
    line('M0 153 L-4 418',3.6)
    for(let k=0;k<4;k++)dot(5,190+k*58,5.5,cream,2.5)
    path('M-42 96 L-68 113 L-41 177 L0 164 Q-36 132 -42 96Z M41 96 L70 113 L36 175 L0 164 Q32 135 41 96Z',col)
    line('M-62 119 L-39 171 L-7 163 M62 121 L36 168 L10 161',2.8,'#ffa84e')
    if(i===2||i===3){
      path('M-92 119 L-63 111 L-56 319 L-83 321Z M77 109 L106 121 L66 309 L39 307Z',i===2?'#374567':'#782431')
      path('M-4 160 Q-69 119 -45 198 Q-16 196 -4 177 Q43 212 44 180 Q46 131 0 162Z',red)
      path('M-5 160L-24 164L-6 171L33 162L6 173Z','#a12b31',0);dot(0,170,12,'#ff862b',3.4)
    }
    if(i===0){
      path('M51 211L110 221L97 264L68 279L46 260Z','#e17b27',3.6)
      path('M49 206L110 214L107 232L46 223Z','#ffde61',3)
      dot(76,228,5,'#7f3828',2)
    }
  }
}
function ear(side,i){
  start(side*[79,75,78,72][i],17,0,side,1)
  path('M-8 -20 C23 -47 38 -19 24 7 Q15 31 -6 23Z',skin[i],4)
  path('M-2 -8 Q12 -25 17 -12 Q6 -12 10 -1 Q13 12 1 14Z',shade[i],0)
  line('M1 -5 Q11 -19 16 -11 M4 -3 Q12 0 6 6',2.7)
  end()
}
function faceBase(i){
  if(i===1){
    path('M-75 -87 Q10 -162 85 -74 C130 -18 92 31 135 111 Q157 154 110 180 Q106 223 23 245 Q-24 232 -59 200 C-103 202 -144 156 -124 105 Q-109 69 -110 1 Q-110 -63 -75 -87Z','#bd293e',5)
    path('M-84 -78 Q-117 -29 -106 38 Q-86 89 -114 125 Q-35 93 -84 -78Z','#922641',0)
    path('M98 -30 Q94 63 127 116 Q124 151 85 177 L47 207 Q148 181 130 125Z','#921e40',0)
    path('M-86 -76 C-46 -162 93 -142 98 -35 Q78 41 103 82 Q133 145 58 160 Q59 193 24 229 Q-105 180 -106 112 Q-49 54 -86 -76Z','#e84240',4.2)
    path('M-97 131 Q-52 162 59 162 Q38 185 -60 168 Q-28 179 32 200 L26 220 Q-83 182 -97 131Z','#a3233c',0)
    line('M-94 128 Q-82 155 33 173 M92 75 Q88 124 -24 137 M-82 88 Q-64 109 7 115',3.3,'#842034')
    line('M-113 125 Q-104 153 -72 163 M82 103Q65 129 11 138',4,'#ff8958')
    path('M-92 -10 C-94 -138 24 -138 79 -67 Q115 -8 61 79 Q-11 134 -78 48Z','#81243d')
  }else{ear(-1,i);ear(1,i)}
  const shape=[
    'M-83 -52 Q-78 -109 0 -104 Q79 -108 81 -57 L81 16 Q91 49 55 80 Q56 113 2 113 Q-51 115 -62 83 Q-89 61 -79 12Z',
    'M-73 -9 Q-72 -62 -25 -80 Q15 -87 58 -54 C105 5 63 97 0 96 Q-80 95 -73 -9Z',
    'M-81 -34 Q-66 -102 14 -87 Q83 -81 79 -5 C110 85 32 88 -5 89 C-83 88 -106 49 -81 -34Z',
    'M-73 -54 Q-11 -113 71 -53 L70 21 L58 71 Q43 123 -15 112 Q-68 108 -73 -54Z'
  ][i]
  path(shape,skin[i],5)
  clip(shape)
  path('M-86 -73Q-75 -93 5 -93 L41 -73 C76 -19 63 60 21 76 Q-28 96 -86 38 L-73 114 L115 150 L143 -109Z',shade[i],0)
  path('M-79 -74 Q-38 -118 18 -84 Q-60 -61 -68 -17 Q-87 66 -29 77 Q-108 69 -105 -5Z',light[i],0)
  if(i===2)path('M-107 -31 Q-71 44 -4 63 Q71 75 102 -4 L94 85 L12 96 Q-95 76 -107 -31Z','#f6854c',0)
  line('M-70 -37 Q-81 20 -68 42',3.6,'#ffd696')
  for(let j=0;j<8;j++){
    start(32+5*j,74-4*j,.36)
    line('M0 0L2 -13',1.25,'#7e362759');end()
  }
  end();line(shape,4.3)
  if(i===0){
    path('M-85 -5 L-92 -69 Q-57 -105 86 -69 L83 -7 L70 -17 L65 -56 Q-17 -45 -70 -55 L-72 -7Z',ink)
    path('M-74 -39 Q-67 -23 -77 -13 M74 -38 Q66 -12 73 -8','#dac3a1',3)
    scratch(-28,-54,4,.2,'#b96745')
  }
  headgear(i)
  if(i&&wardrobe!=='classic'){
    start(i===1?-68:60,i===1?-68:i===2?-82:-64,i===1?-.34:.22,.92)
    cockade();end()
  }
}
function cap(){
    start(-2,-64,-.073)
    path('M-98 7 L-95 -64 C-88 -84 80 -85 90 -70 L98 13 Q46 1 -98 7Z','#25263a',5)
    path('M-82 -62 Q-37 -78 53 -69 L68 4 L-82 5Z','#363752',0)
    path('M-95 -49 Q-85 -62 -65 -57 L-70 2 L-94 6Z','#494866',0)
    line('M-89 -55 L-91 -2 M-82 -67 Q-29 -78 35 -71',3,'#907882')
    path('M-96 -6 Q0 -14 96 -3 L97 8 Q0 -3 -97 7Z','#131725',2)
    line('M-89 -1 Q-27 -10 89 2',2.7,'#d09135')
    path('M57 -36L69 -25L60 -14L49 -24Z',gold,2.2);dot(59,-25,3,'#c05222')
    if(wardrobe!=='classic'){
      line('M-97 -18 Q0 -29 96 -14',14,wardrobe==='senja'?'#ff7843':'#34dada')
      start(55,-27,.07,1.16);cockade();end()
    }
    end()
}
function cockade(){
 if(wardrobe==='senja'){
   path('M-22 12 Q-41 -7 -28 -33Q-8 -24 -9 1Q-4 -28 13 -36Q26 -17 15 8','#ff9635',3.6)
   line('M-15 2L-25 -24 M5 -2L12 -26',2,cream)
   flower(0,2,1.06,.03)
 }else{
   path('M-11 9L-15 42L-1 34L13 40L10 12Z','#e94d70',3)
   dot(0,0,25,'#1db2bd',3.7);dot(0,0,19,'#08658b',2.1)
   path('M0 -16L4 -4L17 -4L6 3L11 16L0 8L-11 16L-7 3L-17 -4L-4 -4Z',gold,1.7)
 }
}
function headgear(i){
  if(i===1){
    path('M-88 -31 C-80 -154 77 -154 95 -50 Q111 2 84 53 Q85 -48 22 -68 C-17 -38 -70 -61 -72 34 Q-97 5 -88 -31Z','#ff6240',4)
    path('M-86 11 Q-105 -95 -7 -109 Q50 -119 85 -65 Q-30 -130 -86 11Z','#ff9561',0)
    line('M-82 -22 Q-64 -96 -6 -95 M10 -94 Q65 -88 81 -51',3.3,'#ffb663')
    line('M-84 -1 Q-72 -43 -40 -51 M46 -63 Q85 -32 85 19',3,'#b22b31')
    flower(76,-65,1.05,.2);flower(89,-42,.68,.1)
    flower(29,142,1,.35);dot(29,142,6,'#41cba4',2)
  }
  if(i===2){
    path('M-84 1 L-99 -47 L-85 -39 Q-102 -77 -69 -80 Q-92 -94 -101 -118 Q-68 -100 -34 -110 Q-45 -122 -43 -137 Q-26 -119 0 -112 Q35 -106 58 -124 Q61 -106 53 -98 Q95 -106 97 -68 Q108 -34 86 -5 L71 -10 Q74 -53 46 -57 Q40 -38 1 -30 Q7 -40 3 -52 Q-19 -28 -45 -32 L-39 -46 Q-69 -45 -71 -8Z','#282133',5)
    path('M-91 -99 Q-65 -82 -15 -105 Q-20 -95 -34 -89 Q4 -95 41 -106 Q41 -101 31 -91 Q69 -98 85 -79 Q64 -88 51 -75 Q65 -75 72 -68 Q47 -75 26 -63 L37 -76 Q3 -62 -35 -66 L-25 -74 Q-61 -66 -73 -58 Q-82 -67 -55 -79 Q-84 -78 -91 -99Z','#49364b',0)
    line('M-74 -94 Q-61 -87 -36 -95 M-81 -58 Q-71 -76 -47 -79 M-20 -90 Q11 -90 29 -101 M75 -83 L82 -75',3,'#92644f')
    line('M-95 -50 Q-131 -95 -83 -97 M-35 -112Q-22 -147 8 -144 Q30 -145 15 -129',4)
  }
  if(i===3){
    path('M-73 0 L-101 -67 L-78 -61 Q-88 -133 -28 -101 Q-40 -117 -16 -126 Q35 -117 41 -96 L76 -108 L72 -81 Q98 -60 71 1 L63 -41 L-67 -37Z','#282133',5)
    path('M-76 -72 Q5 -53 80 -76 L87 -42 Q18 -21 -79 -39Z',red)
    line('M-72 -63 Q-7 -44 73 -64',4,'#ffb449')
  }
}

function features(i,p,t){
  const kid=i===2,dad=i===0,mom=i===1
  const {look,act,yaw,lift}=p,shock=p.shock||0
  const grin=p.smile??look,glance=p.gaze??yaw,anticipate=p.prep??0
  const puff=.78*grin+.26*lift+.22*act+.08*sin(5*t)
  const gSlip=dad?(p.slip||0):0
  start(yaw*24,-lift*5+act*4,-.065*yaw,1-.13*Math.abs(yaw),1)
  for(const side of [-1,1]){
    const ex=side*(kid?33:dad?34:29)
    const blink=side===1?p.lids??p.blink:p.blink
    if(i!==2){start(ex+8*side,11,side*.2);line('M-10 7Q-3 12 8 8',1.6,'#782a3488');end()}
    start(ex+side*11,25-5*puff+4*shock,side*(.04-.2*puff),.92+.13*puff,.79+.31*puff)
    oval(0,0,mom?20:16,8,mom?'#f36d5a':'#ca473774')
    scratch(-8,-6,4,.32,mom?'#d95047':'#ae3e38',1.8)
    if(kid){dot(0,3,1.9,'#8f3c2a');dot(-10,6,1.6,'#8f3c2a');dot(8,-1,1.5,'#8f3c2a')}
    end()
    start(ex,0,side*(.1-.1*look))
    const h=(kid?23:dad?17:mom?18:19)*(1-.21*act-.09*anticipate)*(1-.9*blink)*(1+shock*.37)
    if(blink<.91&&!(p.level===4&&kid&&look>.89&&side<0)){
      oval(0,0,kid?21:dad?16:17,h,white,3)
      const xx=glance*(kid?9.6:6.3)+.45*sin(t*2.5)
      const yy=(p.eyeY??(2.8*act+(kid?-2.8:2.6)*anticipate+1))*h/20
      if(!p.emptyEyes)oval(xx,yy,(kid?9:8)*(1-.44*shock),h*(.79-.48*shock),ink)
      if(!p.emptyEyes&&blink<.46&&shock<.25){
        dot(xx-2,yy-4,kid?3.6:2.9,white)
        dot(xx+3,yy+3,1.3,'#ffe487')
      }
      if(blink>.08||anticipate>.28){
        start(0,-h*.5,.06*side,kid?1.15:.95,h/18)
        line('M-16 1 Q0 -19 16 1',2.9);end()
      }
      if(mom){start(0,0,0,side,h/18);path('M-16 -5 Q-12 -24 15 -17 L23 -23 L21 -14 L27 -17 L17 -3 Q14 -16 1 -15 Q-13 -15 -16 -5Z',ink,1.5);end()}
    }else line('M-17 3 Q0 -10 17 3',5)
    start(0,-26-12*shock-6*lift-5*grin+(i===3?6:0)+4*side*act+blink*4-anticipate*(side<0?6:1),side*(.14+.14*grin-.39*act)+.13*anticipate,side,1)
    path(mom?'M-18 0 Q-3 -13 22 -4 Q0 -8 -18 4Z':'M-21 -3 Q7 -17 20 -1 Q8 -5 -17 5Z',ink,1.8)
    end()
    if(dad){
      start(0,1+gSlip*(9+side*4),.115*gSlip)
      dot(0,1,27,'#ffefb30f',4)
      line('M-19 3 Q-18 -13 -6 -18 M-15 6 L-13 0',3,white)
      line(side===1?'M28 -4L46 -10':'M-26 -3L-46 -6',4);end()
    }
    end()
  }
  if(dad){start(0,9*gSlip,.115*gSlip);line('M-8 -1 Q1 -6 7 -1',4);end()}
  start(0,kid?34:dad?51:39,0,1,1)
  const happy=grin>.37||look>.91
  if(shock>.16){
    start(0,dad?19:7,.07,1,.35+.65*shock)
    const howl='M-29 -6 Q-8 -15 27 -8 Q38 33 14 40 Q-39 44 -29 -6Z'
    path(howl,'#511e2c',4);clip(howl)
    oval(1,-9,36,13,cream,3);oval(0,40,24,12,'#ff685a',2);end();end()
  }else if(p.sing>.05){
    start(0,9,-.08,1,.32+.65*p.sing)
    oval(0,2,21,24,'#731d38',4);oval(0,15,13,8,'#ff8983')
    line('M-14 -10Q0 -19 14 -10',4,white);end()
  }else if(dad&&act>.35){
    oval(0,14,21,9+10*act,'#451f2a',3)
    oval(-1,20,13,6,'#f16956')
  }else if(mom&&act>.35){
    path('M-15 4Q-1 -9 3 -2 Q18 -7 18 4 Q2 24 -15 4Z','#cc3541',2.7)
    oval(1,6,6,4,night)
  }else if(kid&&act>.1){
    path('M-35 1 Q1 10 35 -4 Q24 29 0 26 Q-31 23 -35 1Z','#4e2025',3.6)
    start(1,14,sin(t*12)*.11,1,act)
    const frozen=p.frost>.53
    path('M-20 1 Q-6 -8 19 1 C36 48 -14 59 -20 1Z',frozen?'#22caff':'#fe6768',3.5)
    line('M0 1Q5 12 1 19',2.5,frozen?'#065bbb':'#b83c44')
    line('M-12 14Q-11 22 -6 27',3,frozen?'#e2ffff':'#ffa08c');end()
  }else if(happy||kid&&look>.25){
    start(0,2,0,kid?1.1:dad?1.12:1,(kid?1.25:dad?.88:1)*(.36+.68*grin+.15*lift))
    if(mom)path('M-41 -6 Q-29 -6 -5 -7 L0 -5 L6 -8 Q32 -3 40 -9 C25 40 -22 43 -41 -6Z','#da3546',2)
    const smileShape='M-36 -3 Q-4 5 36 -6 Q23 23 0 23 Q-25 25 -36 -3Z'
    path(smileShape,'#4e1e30',2.6);clip(smileShape)
    path('M-41 -16 L42 -17 L31 5 Q-3 13 -32 7Z',white,1.5)
    if(kid)path('M3 -2L5 10L14 10L15 -2Z',ink,0)
    oval(0,24,22,8,'#ff7977');end();line(smileShape,2.5)
    line('M-39 2L-34 -7 M34 -9L38 -4',2.6);end()
  }else{
    oval(5,6,10,7,'#512331',3)
    line('M-11 17 Q-6 20 2 18',1.7,'#8d382b')
  }
  end()
  if(dad){
    start(0,2*sin(7*t)*anticipate-6*shock+.9*sin(5*t),.036*sin(5*t)*anticipate+.105*shock)
    path('M-2 31 C-28 24 -27 54 -58 40 Q-60 61 -38 57 L-44 62 Q-12 66 0 49 Q10 65 38 59 L35 55 Q56 57 56 38 C27 56 27 23 -2 31Z',ink)
    line('M-41 51 Q-32 52 -15 39 M21 42 Q31 49 42 48',3,'#553444');end()
    path('M-9 6 Q-18 16 -14 25 C-36 41 22 48 18 29 Q21 20 10 7',skin[i],3)
    path('M-17 32 Q5 36 17 22 C24 43 -16 41 -17 32Z','#c96142',0);oval(-7,23,7,3,light[i])
  }else{
    path('M-1 4 L-8 17 Q-4 23 8 19',shade[i],2.8)
    dot(-5,12,3,light[i])
    if(mom)dot(43,39,2.3,ink)
  }
  end()
}
function hand(i){
  stamp('fist'+i,-36,-35,72,73,()=>{
    path('M-24 13 Q-35 -14 -18 -20 Q-6 -32 0 -28 Q18 -25 21 -13 Q31 -7 21 3 L12 24 L-5 30Z',skin[i],3.7)
    path('M-23 -9 Q-18 -22 -9 -17 L8 0 Q15 10 6 13 Q1 16 -12 7 L2 19 Q-1 27 -8 23 L-24 13Z',light[i],3.2)
    line('M-10 -20 L13 2 Q19 8 22 2 M-1 -25 L17 -10 M-22 0 L-11 8',2.5)
  },2.5)
}
function arm(i,x,y,ex,ey){
  // The wrist is an animated endpoint. The elbow pulls in towards the shoulder.
  const side=i===0?-1:1
  const sx=side*125,sy=184
  ex+=clamp((x-side*130)*.26,-27,27)
  ey+=clamp((y-110)*.23,-32,20)
  c.beginPath();c.moveTo(sx,sy);c.lineTo(ex,ey);c.lineTo(x,y)
  paint(null,ink,53);paint(null,skin[i],45)
  c.beginPath();c.moveTo(sx-10,sy);c.lineTo(ex-10,ey-9);c.lineTo(x-9,y+2)
  paint(null,light[i],6)
  start(sx,sy,-Math.atan2(ex-sx,ey-sy))
  stamp('cuff'+i,-45,-54,90,104,()=>{
    path('M-39 -47 L-37 30 Q0 44 34 30 L37 -39',i===0?gold:i===1?'#197d78':'#1e7775',4)
    if(i===0)batik(0,0,1,0)
    if(i===1)flower(0,0,1)
    line('M-35 22Q-7 37 31 23',3,cream)
  },2.5);end()
  // Tapered forearm in front of the cuff. Wrist angle follows the elbow.
  const len=Math.hypot(ex-x,ey-y)
  start(ex,ey,Math.atan2(x-ex,ey-y),1,len/100)
  path('M-23 -4Q-27 -33 -15 -96Q-4 -109 17 -94Q30 -38 22 7Q0 40 -23 6',skin[i],3.7)
  path('M-19 3Q-9 21 7 -2Q21 -46 9 -93L16 -94 Q31 -4 11 13Q-10 29 -19 3Z',shade[i],0)
  line('M-16 -18 Q-19 -50 -11 -80',4,light[i])
  scratch(6,-20,4,.3,'#773533',1.3)
  end()
}
function mouth(p,r,jaw){
  // Head and wrist have different parents. Work back from the moving lip into
  // shoulder space to keep the straw and final morsel in contact mid-breath.
  const tilt=-.065*p.yaw,turn=r*.74
  const x=p.yaw*24-sin(tilt)*jaw,y=-5*p.lift+p.act*4+cos(tilt)*jaw
  return [x*cos(turn)-y*sin(turn),x*sin(turn)+y*cos(turn)]
}
function sate(p,t,r){
  const a=p.act,lock=ease((a-.24)/.57)
  const angle=mix(-1.34,-.185,a)+.043*sin(t*4)+.14*p.snap-.062*p.prep
  const [mx,my]=mouth(p,r,65)
  const x=mix(mix(-139,-119,a)+p.lift*12-9*p.prep,mx-115*cos(angle),lock)
  const y=mix(mix(151,91,a)+4*sin(3*t)-p.lift*28+7*p.prep,my-115*sin(angle),lock)
  arm(0,x,y,-168+14*a,262-33*a)
  start(x,y,angle)
  stamp('sate',-34,-25,199,50,()=>{
    path('M-27 -3 L143 -2 L154 0 L141 3 L-25 3Z','#f7ca75',2.6)
    for(let k=0;k<4;k++){
      start(52+k*21,0,.2*sin(k*3))
      path('M-14 -10 Q-12 -20 -4 -15 L1 -17 Q17 -11 13 1 L12 11 Q1 17 -10 13 L-16 3Z','#ad4821',2.9)
      path('M-12 -5 L-7 -11 L5 -10 L10 -4 L1 -5 L-5 1Z','#f99d38',0)
      path('M-14 6L2 4L3 8L13 1L12 9 L0 13 L-10 11Z','#6c2c23',0)
      dot(-3,-6,2,'#ffe065');dot(6,-2,2.3,'#5b2324');end()
    }
  },2.5)
  end();start(x,y,-.48);hand(0);end()
}
function drink(p,t,r){
  const a=p.act,angle=-.018*a+.04*sin(t*3)-.14*p.snap,lock=ease((a-.29)/.52)
  const [mx,my]=mouth(p,r,45)
  const x=mix(mix(105,59,a)+10*p.lift+5*p.prep,mx+58*cos(angle)-78*sin(angle),lock)
  const y=mix(mix(175,119,a)+4*sin(3*t)-p.lift*32+7*p.prep,my+58*sin(angle)+78*cos(angle),lock)
  arm(1,x+29,y,174-50*a,263-19*a)
  start(x,y,angle)
  path('M-47 -58 L-35 50 Q-4 62 35 50 L46 -58Z','#bce9ce',4)
  path('M-39 -41 L-28 43 Q0 51 29 43L39 -41Z','#e53546',2)
  path('M-39 -45L-23 34L29 39L32 20 L-8 3 L-23 -43Z','#ff7252',0)
  path('M-20 -45L-37 -78L-59 -73 L-61 -80 L-34 -86 L-12 -46Z','#e33e37',2.7)
  oval(0,-56,46,10,'#a6e5de',3)
  oval(0,-53,39,6,'#fa6352',1.8)
  line('M-23 -52L-36 -82L-58 -78',4,'#ffa590')
  for(let k=0;k<3;k++){
    start(-22+23*k,-49+8*(k%2)+3*cos(6*t+k)-p.lift*(27+8*k),k-.3+.4*p.lift)
    path('M-8 -11L9 -8L10 10L-8 9Z','#fff4e1b3',1.8,'#5d392e');end()
  }
  dot(36,-55,20,'#9abb39',3)
  dot(36,-55,15,'#fcf392',1.8)
  for(let k=0;k<3;k++){start(36,-55,k*PI/3+.2);line('M-13 0L13 0',2,'#a1b533');end()}
  line('M-34 -33L-30 1 M-29 13L-28 25 M-25 50L-8 52',4,white)
  // The fingers squeeze around the glass a fraction before the wrist lifts.
  start(42,1,.47);hand(1);end()
  for(let i=0;i<3;i++){
    start(29+i,4+i*9,-.14*i-.1,1+.48*p.prep,1)
    path('M10 -3 Q-1 -7 -11 -4 Q-17 0 -13 4 Q-6 7 6 6',skin[1],2.3)
    line('M-10 -2 L-5 -2',1.8,light[1]);end()
  }
  end()
}
function peace(p,t){
  const z=p.act, x=135-12*z+9*sin(t*4)+p.lift*16,y=123-96*z-55*p.look+14*sin(t*4)-p.lift*60
  arm(2,x,y,161-9*z,252-15*z)
  start(x,y,.29+.22*sin(3*t)+.36*p.snap,1.24+.17*p.act+.28*p.lift)
  stamp('peace',-39,-87,80,126,()=>{
    path('M-16 20 Q-35 10 -21 -20 L-30 -65 C-32 -80 -13 -82 -12 -68 L0 -30 L11 -69 C15 -83 32 -73 26 -61 L17 -17 Q32 -11 23 4 Q18 23 8 28Z',skin[2],3.8)
    path('M16 -18C10 -26 -2 -23 -3 -14L-3 3Q1 12 9 5Q16 10 22 -4L22 -14Z',skin[2],3.4)
    path('M-22 11Q-36 -14 -17 -22 Q-2 -24 5 -9 Q6 -1 -8 -5 Q-4 1 -6 9',light[2],3.5)
    line('M11 -20 L8 -4 M-16 -38 L-12 -39 M10 -45 L15 -44',2.1)
  },2.5);end()
}
function actor(i,p,t,pt){
  const {x,y,r,z}=pt
  start(x,y,r*.26,z)
  if(pt.long){
    const height=pt.long
    c.fillStyle=['#eb912b','#137364','#429b9d','#ffe6ad'][i]
    c.fillRect(-138,460,275,height)
  }
  stamp('shirt'+i,-194,40,388,452,()=>trunk(i))
  start(0,0,r*.74)
  stamp('head'+i,-150,-160,300,420,()=>faceBase(i),2)
  if(!i){
    const q=p.blow||0
    start(0,-122*q-p.lift*11,-q*.5-.11*p.snap+.032*sin(t*4))
    stamp('hat',-113,-160,224,118,cap)
    end()
  }
  features(i,p,t)
  if(p.shock>.28||p.lift>.18){
    const s=i%2===0?-1:1
    start(86*s,-45-24*p.lift,.33*s,s,1)
    line('M4 -6L9 -35 M14 0L36 -21 M18 9L43 8',7,ink)
    line('M4 -6L9 -35 M14 0L36 -21 M18 9L43 8',3,gold)
    end()
  }
  end()
  if(i===0){if(p.level===2)sate(p,t,r);else thumbs(p,t)}
  if(i===1){if(p.level===1||p.level===3)drink(p,t,r);else fan(p,t)}
  if(i===3)plates(p,t)
  if(i===2)peace(p,t)
  end()
}
function star(x,y,r,col){
  start(x,y,0,r/10)
  path('M0 -14 Q1 -2 10 0 Q2 1 0 14 Q-2 1 -10 0 Q-2 -2 0 -14Z',col,0);end()
}
function sprinkle(t,H,W){
  // Angular confetti with fixed initial conditions; photographed in the same pass.
  for(let i=0;i<72;i++){
    const lifetime=t-1.33-(i%13)*.095
    if(lifetime<0)continue
    const s=i%2?1:-1
    const x=W*(.5+s*(.55-lifetime*(.2+.45*(i%9)/8)))+sin(7*lifetime+i)*14
    const y=H*(.53-lifetime*(1.16+.53*(i%7)/6)+1.04*lifetime*lifetime)
    if(y>H||y<0)continue
    start(x,y,i+lifetime*5,Math.max(1,H/660))
    c.fillStyle=['#ffd127','#ff6552','#f34e8b','#8affdb','#fff5ad'][i%5];c.fillRect(-7,-4,14,7*cos(lifetime*7+i))
    end()
  }
}
function points(width,height,f,home,cover){
  const t=f.t
  const tall=clamp((1.14-width/height)*1.76)
  const narrow=height<470&&width/height>1.3
  const crowd=f.level===3
  const z=cover?height/482:Math.min(width/(crowd?770:651),height/(home?762:narrow?598:634))
  const dx=(crowd?154:147)*z
  const cx=width*.5+(crowd?89*z:0)
  const y=height*(cover?.36:home?.513-.064*tall:narrow?.415:.405+.03*tall)
  const sy=Math.min(200*z+height*.042*tall, height*(cover?.315:home?narrow?.159:.182:narrow?.269:.236))
  const anchors=[[cx-dx,y-6*z,1,.073],[cx+dx,y+7*z,.986,-.075],[cx,y+sy,.815,-.054],[cx-dx-193*z,y+41*z,.894,.22]]
  if(f.level===1){
    anchors[0]=[cx-134*z,y-25*z,.83,.18]
    anchors[1]=[cx+105*z,y+45*z,1.21,-.17]
    anchors[2]=[cx-103*z,y+sy-14*z,.84,.16]
  }else if(f.level===2){
    anchors[0]=[cx-102*z,y+24*z,1.17,.11]
    anchors[1]=[cx+145*z,y-11*z,.82,-.18]
    anchors[2]=[cx+91*z,y+sy,.88,-.18]
  }else if(f.level===4){
    anchors[0]=[cx-175*z,y+23*z,.91,.16]
    anchors[1]=[cx+175*z,y+31*z,.91,-.17]
    anchors[2]=[cx,y+sy*.89,1.06,-.07]
  }
  return anchors.map(([x,y,z0,tilt],i)=>{
    const p=f.guests[i]
    const u=2.4*t+i*1.78
    const pb=i===3?1-p.peek:0
    const a=tilt+.058*sin(u*.8)+p.yaw*.178+(i===0?-.085:.12)*p.act+(i===3?.32*pb:0)+.24*p.snap+(p.tilt||0)
    const sc=z*z0*(1+.017*sin(u)+p.lift*.056+(p.bounce||0))
    const hop=i===2&&!f.still?Math.max(0,sin(t*4.5))**2*(1-p.look):0
    const walk=i===3&&f.level===4
    if(walk){x=mix(-154*z,width+154*z,f.travel);y+=.03*height+z*10*sin(t*13)}
    return {x:x+z*(11*sin(u*.7)+10*p.yaw+p.lift*8+(p.move||0))-pb*(walk?0:width*.5+120*z),
      y:y+z*(7*cos(u*1.05)-p.lift*17+6*p.act-38*hop+(p.jolt||0))+95*z*pb,r:a,z:sc}
  })
}
let grain
function buffet(l){
  // Kue lapis, klepon, bunga kertas and a scalloped tablecloth.
  path('M-13 21 H1013 L1037 248 L962 309 H0Z','#d33d34',5)
  path('M-8 21 H1010 L1058 174 H-55Z','#ff9e62',5)
  for(let n=0;n<14;n++){
    start(n*80,175)
    path('M-44 0Q0 92 44 0Z','#a82442',4)
    path('M-44 0Q0 62 44 0Z','#df343b',3)
    line('M-31 5 Q0 42 31 5',4,gold);dot(0,54,8,gold,3);end()
  }
  if(l===4){
    for(let j=0;j<26;j++){
      const y=Math.sin(j)*18
      start(j*40,y,j*.82);oval(-7,0,43,20,j%2?'#1a694b':'#263c44',3)
      line('M-43 0L12 0',3,'#4c9b6c');end()
      flower(j*40,42+y,1.5+.37*sin(j*4),j*.7)
      if(j%3===0){start(j*40,22-y,.1*j);flower(0,0,2,1);end()}
    }
    return
  }
  if(l===2||l===1){
    for(let j=0;j<4;j++){
      const x=95+j*270
      oval(x,91,107,25,'#81342d62')
      start(x,53,0,1.17)
      if(l===1){
        path('M-45 -90L-35 36Q-15 48 35 36L45 -90Z','#caf2e5',3)
        path('M-38 -62L-30 32Q-14 41 30 32L37 -62Z',j%2?'#6db450':'#fb435d',2)
        oval(0,-90,45,8,'#ddfff4',3);line('M-10 -66L9 -131L29 -125',9,ink)
        line('M-10 -66L9 -131L29 -125',5,'#ffad53')
        line('M-26 14L-32 -44',5,white);dot(30,-79,20,'#9bb944',3);dot(30,-79,14,'#ffe682')
      }else{
        oval(0,12,100,22,'#4e8861',3)
        for(let k=0;k<5;k++){
          start(-49+k*22,12,(k-2)*.22,.72)
          line('M0 25L0 -111',8,ink);line('M0 25L0 -111',5,'#ffc06d')
          for(let n=0;n<3;n++){start(0,-30-n*24,-.21);path('M-14 -9L6 -12L16 -2L10 10L-9 13L-16 1Z','#9d3e25',3);line('M-8 -4L2 -7',4,'#fa9c37');end()}
          end()
        }
      }
      end()
    }
    return
  }
  for(const [x,y] of [[147,76],[845,79],[493,114]]){
    oval(x+7,y+19,167,35,'#97342a9c')
    oval(x,y+5,158,36,'#7fbbac',5)
    oval(x,y-4,161,34,white,4);oval(x,y-7,139,26,'#edd091',2)
  }
  for(let j=0;j<5;j++){
    start(11+j*48,17+20*sin(j*.79),-.08,.92)
    path('M0 -3L22 -15L71 -11L51 1L49 43L0 38Z','#e4504d',4)
    path('M50 1L71 -11L68 32L49 43Z','#922142',3)
    for(let k=0;k<3;k++){
      start(0,k*13);path('M2 1L49 5L48 13L2 9Z',k===1?'#28a98a':cream,1.4);end()
    }
    end()
  }
  for(let j=0;j<4;j++)for(let k=j;k<7;k++){
    const x=721+k*40-j*19,y=70-29*j+5*sin(k*2)
    dot(x,y,25,'#659832',4);oval(x-3,y-7,21,16,'#cce375')
    scratch(x-14,y-19,6,.4,white,3)
    scratch(x-7,y+8,6,-.8,cream,2)
  }
  for(let i=-2;i<=2;i++){
    start(495+47*i,108+5*sin(i),i*.09)
    path('M-57 5L0 -87L51 2L1 17Z','#267453',4)
    path('M1 -86L50 1L0 18Z','#143f3c',3)
    line('M-46 -1L-8 -61',4,'#7ca740')
    path('M-39 -23 L36 -23 L40 -10L-46 -10Z',gold,3);end()
  }
  for(const a of [0,1,2,3,4])flower(270+a*21,116+12*sin(a*3),1.3+a*.065,a)
}
function ambience(f,W,H,z){
  const t=f.t
  if(f.level===2){
    for(let i=0;i<3;i++){
      const q=(t*.26+.32*i)%1
      start(W*(.076+i*.04)+sin(q*6.2+i)*8*z,H*(.7-.26*q),.17*sin(t*2+i),z*(1.65+q),z*(1+q*1.2))
      c.globalAlpha=.48*sin(q*PI)
      path('M-4 0C-69 -31 44 -79 -2 -101C64 -69 -52 -33 -4 0Z','#ffddb0',0)
      c.globalAlpha=1;end()
    }
  }
  if(f.level!==1)for(const side of [-1,1]){
    const len=H*.25
    start(W*(side===1?.969:.031),-6,.072*sin(t*1.98+side*1.21),1)
    c.beginPath();c.moveTo(0,0);c.lineTo(0,len);paint(null,ink,Math.max(2,z*3))
    start(0,len,0,z*.79)
    const flick=.79+.19*sin(t*3+side)
    c.globalAlpha=flick
    c.drawImage(lamp('#ffbc36'),-54,-49,108,108)
    path('M-9 -14L9 -14L11 -3L-9 -3Z',night,3)
    dot(0,5,14,gold,3);dot(-4,2,7,white)
    end();end()
  }
}
function texture(){
  const a=document.createElement('canvas');a.width=a.height=256
  const z=a.getContext('2d'),p=z.createImageData(256,256)
  let seed=34265
  for(let i=0;i<p.data.length;i+=4){
    seed=(seed*16807)%2147483647
    p.data[i]=p.data[i+1]=p.data[i+2]=seed%2?255:0;p.data[i+3]=seed%23
  }
  z.putImageData(p,0,0);return a
}
let curtain,sceneId
function backdrop(width,height,art,scene){
  const img=width/height<.95?art.vert:art.wide
  const cw=c.canvas.width,ch=c.canvas.height
  if(curtain&&scene===sceneId&&curtain.width===cw&&curtain.height===ch){
    c.drawImage(curtain,0,0,width,height)
    return
  }
  if(!curtain)curtain=document.createElement('canvas')
  curtain.width=cw;curtain.height=ch
  const parent=c;c=curtain.getContext('2d',{alpha:false})
  c.setTransform(cw/width,0,0,ch/height,0,0)
  const w=img.naturalWidth,h=img.naturalHeight
  const scale=Math.max(width/w,height/h)
  if(sceneId!==scene){
    // A previous table is never visible in this shot. Release its backing
    // store instead of retaining five portrait-sized layers on mobile.
    const old='catering'+sceneId,bitmap=cache.get(old)
    if(bitmap){bitmap.width=bitmap.height=1;cache.delete(old)}
  }
  sceneId=scene
  if(scene&&art.loc){
    const tile=scene-1,tw=art.loc.naturalWidth/2,th=art.loc.naturalHeight/2
    const ratio=Math.max(width/(tw-6),height/(th-6))
    const bias=[.32,.33,.48,.5][tile]
    c.drawImage(art.loc,tw*(tile%2)+3,th*Math.floor(tile/2)+3,tw-6,th-6,(width-(tw-6)*ratio)*bias,(height-(th-6)*ratio)*.35,(tw-6)*ratio,(th-6)*ratio)
    c.fillStyle='rgba(28,15,36,.13)';c.fillRect(0,0,width,height)
  }else c.drawImage(img,(width-w*scale)/2,(height-h*scale)*.32,w*scale,h*scale)
  const sh=c.createLinearGradient(0,height*.48,0,height)
  sh.addColorStop(0,'rgba(9,13,32,0)');sh.addColorStop(1,'rgba(28,12,36,.45)')
  c.fillStyle=sh;c.fillRect(0,0,width,height)
  decorations(0,0,width,height)
  c=parent;c.drawImage(curtain,0,0,width,height)
}
function decorations(x,y,w,h){
 if(wardrobe==='classic')return
 const sunset=wardrobe==='senja',s=Math.min(w,h)
 start(x,y)
 const glow=c.createLinearGradient(0,0,0,h)
 glow.addColorStop(0,sunset?'#f26a3266':'#3b136832')
 glow.addColorStop(1,sunset?'#a6232530':'#003f5d2d')
 c.fillStyle=glow;c.fillRect(0,0,w,h)
 c.lineWidth=Math.max(s*.005,2);c.strokeStyle=night
 c.beginPath();c.moveTo(-5,h*.06);c.quadraticCurveTo(.53*w,.31*h,w+5,h*.07);c.stroke()
 for(let i=0;i<13;i++){
   const u=(i+.5)/13,px=u*w,py=(.06+.5*u*(1-u)+.01*u)*h
   start(px,py,.13*sin(i*1.9),s*.0011)
   if(sunset){
     line('M0 0V23',4)
     oval(0,42,21,28,'#e94b2d',3);oval(0,41,12,28,'#ffab3b',2)
     line('M-10 15H10M-10 68H10',5);line('M0 71V92',4,gold)
   }else{
     path('M-25 0L25 0L4 61Z',['#00d6be','#ff557d','#ffd342'][i%3],3.7)
     star(0,19,10,cream)
   }
   end()
 }
 end()
}
// Temporary prints belong to the current roll of film. Keep the shared
// family plates, and discard the crowd when the player returns home.
const looseInk=new Set()
let crowdJob=-1
function temporaryStamp(key,...args){
  if(!cache.has(key)&&key!=='hat'&&!key.startsWith('head')&&!key.startsWith('shirt'))looseInk.add(key)
  stamp(key,...args)
}
function discardInk(key){
  const image=cache.get(key)
  if(image){image.width=image.height=1;cache.delete(key)}
  looseInk.delete(key)
}
export function releaseCrowd(){
  for(const key of looseInk)discardInk(key)
  crowdJob=-1
}
const crowdTools={start,end,path,oval,line,dot,stamp:temporaryStamp,star,scratch,trunk,faceBase,features,cap,hand,arm,peace,plates,kitten,flower,batik,lamp,ink,cream,gold,red,skin,light,shade,white,night}
export function portrait(canvas,i){
 const parent=c
 c=canvas.getContext('2d')
 const s=canvas.width
 c.setTransform(1,0,0,1,0,0);style(c)
 c.clearRect(0,0,s,s)
 start(s*.5,s*.55,i===1?.1:-.06,s/267)
 stamp('shirt'+i,-194,40,388,452,()=>trunk(i))
 stamp('head'+i,-150,-160,300,420,()=>faceBase(i),2)
 if(i===0)stamp('hat',-113,-160,224,118,cap)
 features(i,{look:1,act:0,yaw:0,lift:0,blink:0,smile:1},0)
 end()
 c=parent
}
export function paintScene(canvas,art,f,W,H,home=false,cover=false){
  c=canvas.getContext('2d',{alpha:false})
  c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);style(c)
  if(home&&art.hero){poster(W,H,art.hero,f.t);return []}
  if(f.hunt){
    if(f.plan.index!==crowdJob){
      for(const key of looseInk)if(key.startsWith('railing')||key.startsWith('cart')||key.startsWith('lower'))discardInk(key)
      crowdJob=f.plan.index
    }
    const zoom=f.still?1:1+.125*f.reveal+.006*sin(f.t*1.8)
    start((1-zoom)*W*.5,(1-zoom)*H*.46,0,zoom)
    backdrop(W,H,art,f.level);end()
    return crowdScene(c,f,W,H,crowdTools)
  }
  if(f.bonus){
    backdrop(W,H,art,2)
    return storyArt(c,f,W,H,{start,end,path,oval,line,dot,stamp,star,scratch,trunk,faceBase,features,cap,hand,ink,shade,cream,gold,skin,white,light,night})
  }
  if(f.still){
    // Preserve every scoring cue but remove incidental sway, hops and shake.
    f={...f,t:0,guests:f.guests.map(p=>({...p,lift:0,snap:0}))}
  }
  const pts=points(W,H,f,home,cover)
  const shot=f.close
  const intro=(1-ease(f.t/.52))*(home||cover||f.still?0:1)
  start(0,0)
  if(shot){
    const z=1+(Math.min(3.4,Math.min(H,W)/pts[0].z/310)-1)*shot.rush
    const d=pts[0]
    const subject=shot.who==='cat'?{x:d.x-32*d.z,y:d.y+72*d.z}:
      shot.who==='sky'?{x:W*.5,y:H*.37}:pts[shot.hero]
    c.translate(clamp(W*.5-subject.x*z,W*(1-z),0),clamp(H*.49-subject.y*z,H*(1-z),0))
    c.scale(z,z)
  }else if(intro>0){
    const z=1+.17*intro
    c.translate(W*(1-z)*.5,H*(1-z)*.5)
    c.scale(z,z)
  }
  backdrop(W,H,art,f.level)
  if(f.party>=0)fireworks(f.still?(f.confetti?1.22:0):f.party-.97,W,H)
  if(!f.still)ambience(f,W,H,pts[0].z)
  const tableY=Math.min(H*.84,pts[0].y+442*pts[0].z,pts[1].y+445*pts[1].z)
  if(W/H<1.24&&!cover)for(const pt of pts)pt.long=H/pt.z
  const t=f.t
  for(let j=0;j<(f.still?0:22);j++){
    const x=(.5+.47*cos(5*j+sin(t*.52+j)*.04))*W,y=(.49+.39*sin(j*2.3-t*.154))*H
    const glow=Math.pow(.5+.5*sin(t*2.4+j*5.45),4)
    star(x,y,Math.max(2,pts[0].z*7)*glow,'#fff197')
  }
  if(f.level===3&&!shot&&f.guests[3].prep>.001&&f.guests[3].peek<.8){
    const q=f.guests[3],w=q.prep*(1-ease((q.peek-.47)/.33))
    start((62*w-36)*pts[3].z,pts[3].y-45*pts[3].z,-.65+.16*sin(12*t),pts[3].z)
    path('M-115 31L-9 -8 Q14 6 17 21L-108 72Z',skin[3],4)
    hand(3);line('M8 -28L18 -42M19 -15L37 -23',3,cream);end()
  }
  if(f.level!==4&&!shot&&f.guests[3].peek>.005)actor(3,f.guests[3],t,pts[3])
  actor(0,f.guests[0],t,pts[0])
  actor(1,f.guests[1],t,pts[1])
  actor(2,f.guests[2],t,pts[2])
  if(W/H<1.24&&!cover){
    const s=W/1000
    start(0,tableY,0,s)
    c.fillStyle='#9a2934';c.fillRect(-5,178,1010,H/s)
    stamp('drape',0,166,1000,790,()=>{
      for(let j=0;j<10;j++){
        start(j*100,160)
        path('M0 0L31 708L70 769L64 0Z','#811b38',0)
        path('M53 0L84 0L97 753L76 702Z','#c73832',0)
        line('M70 0Q63 120 78 321',5,'#e95434')
        for(let i=0;i<4;i++){
          start(50+i%2*36,212+i*116,.15*(j%2))
          path('M0 -34Q13 -6 31 0Q13 7 0 34Q-11 6 -31 0Q-13 -6 0 -34Z','#771433',2,'#d24d32')
          flower(0,0,.67)
          end()
        }
        end()
      }
      path('M0 310L1000 273L1000 348L0 379Z','#621d306b',0)
    },1)
    stamp('catering'+f.level,-60,-116,1120,442,()=>buffet(f.level),1.3)
    end()
  }
  if((f.level===4||shot)&&f.guests[3].peek>.005)actor(3,f.guests[3],t,pts[3])
  if(f.level===2)pts.cat=oyen(f,pts,W,H)
  if(f.level===1&&!f.still)ice(f,pts[1])
  if(f.visit&&!shot)butterfly(f,pts,W,H)
  if(f.party>0&&!f.still)sprinkle(f.party,H,W)
  if(home||cover)sprinkle(2.42+sin(t)*.35,H,W)
  end()
  if(shot)burst(W,H,shot)
  else if(intro>0){
    for(const p of pts.cat?[...pts,pts.cat]:pts){
      p.x+=(p.x-W/2)*.17*intro;p.y+=(p.y-H/2)*.17*intro
      if(p.z)p.z*=1+.17*intro
    }
  }
  return pts
}

// Extra gestures and props pivot at the hand, with their own delayed rotation.
function thumbs(p,t){
  const y=159-37*p.look+16*cos(3*t)-31*p.lift+(p.level===3?45:0),x=-127+11*sin(t*2.5)
  arm(0,x,y,-157,257)
  start(x,y,.23+.16*cos(t*3)+p.snap*.8,1.15)
  stamp('thumb',-40,-81,80,116,()=>{
    path('M-14 18Q-32 9 -27 -14L-25 -29Q-17 -34 -6 -34 L-8 -61Q-6 -76 5 -66L13 -38Q28 -33 25 -14L18 14Q13 26 -14 18Z',skin[0])
    path('M-21 -30L-4 -31L-4 -52L-9 -61L-9 -36L-22 -33Z',light[0],0)
    line('M-24 -20L-6 -18M-26 -7L-7 -6M-24 6L-10 6M-1 -31Q19 -36 19 -21L0 -12L-6 -17Q-7 -22 9 -27',3)
    scratch(2,3,4,.3,shade[0])
  },2.5);end()
}
function fan(p,t){
  const y=157-30*p.act+12*sin(t*4)-22*p.lift,x=127-56*p.act+4*cos(t*3)
  arm(1,x,y,163-12*p.act,252)
  start(x,y,.43+.24*sin(t*5)-.77*p.act-.24*p.snap)
  stamp('fan',-92,-124,187,160,()=>{
    for(let j=0;j<12;j++){
      start(0,0,-.82+.149*j)
      path('M0 0L-10 -104Q1 -118 10 -104Z',j%2?'#e4423a':'#f66c4d',2)
      line('M0 0L0 -60',3,'#752535')
      line('M-9 -99L8 -99M-7 -69L7 -69',2.3,gold)
      if(j%2)flower(0,-83,.36)
      end()
    }
  })
  hand(1);end()
}
function plates(p,t){
  const s=p.blow||0
  const y=216+16*sin(t*5)-p.lift*8
  start(-22,y,.06*sin(t*4)+.1*p.snap)
  path('M-99 44L1 43L66 2L52 -9L-21 10L-103 -14Z',cream)
  hand(3)
  for(let n=0;n<5;n++){
    const off=Math.sin(4*t-n*.31)*(n*3+4)
    start(off-s*(n%2?66:-45),-n*17-12-(31+10*n)*s,.019*off+(n%2?.28:-.26)*s)
    stamp('dish',-94,-24,188,52,()=>{
      path('M-84 -8Q-69 17 -35 18L44 18Q66 15 83 -8Z','#b9d4cd',4)
      oval(0,-7,84,12,white,3);oval(0,-7,68,8,cream,1.7,'#176973')
      line('M-66 5 Q0 20 66 5',2.6,'#27767a')
  },2.5)
    end()
  }
  end()
}
function kitten(){
  path('M-53 -11L-64 -64Q-61 -72 -25 -44Q-5 -51 20 -43Q55 -65 58 -53L50 -9Q75 41 5 54Q-70 50 -53 -11Z','#fe962e',5)
  path('M-50 -23L-55 -52L-31 -38ZM33 -32L49 -48L43 -17Z','#ef6464',2.5)
  path('M-37 -32L-22 -38L-21 -19Z M-14 -44L0 -47L-4 -24Z M8 -44L21 -42L11 -24Z M-52 3L-36 8L-52 13Z M55 9L35 13L51 20Z','#923720',1.3)
  oval(2,30,38,21,cream)
  for(const s of [-1,1]){
    oval(s*20,-3,14,18,white,3);dot(s*20+6,-10,6.4,ink);dot(s*20+7,-12,2.5,white)
    start(s*26,23,0,s,1);line('M0 -2L44 -13M2 3L49 3M1 7L33 17',2);end()
  }
  path('M-5 20Q3 17 10 19Q8 36 -2 33Z','#dd4454',2.5)
  path('M-7 13Q1 9 9 13L2 20Z','#eb6a63',2.5)
  line('M-14 18Q-8 26 2 20Q11 26 17 18',2.5)
}
function oyen(f,pts,W,H){
  const t=f.t,d=pts[0],a=f.cat
  const z=d.z*1.14
  const x=Math.max(W*.186,d.x-99*z)+17*z*sin(t*4)-W*.36*(1-a)
  const y=d.y+z*(143+17*cos(t*6)-42*Math.max(0,sin(t*4.6)))+(1-a)*H*.51
  const w=f.since<1?clamp(5*f.since):0
  if(a>.001){
    start(x,y,-.27+.18*sin(4*t)-.8*w,z)
    path('M-48 103C-122 96 -133 12 -108 13C-79 13 -124 65 -45 73','#fd9225',4)
    path('M-52 128Q-61 72 -26 31L28 22Q52 83 41 133Z','#fd9225',4)
    oval(0,91,31,44,cream)
    for(const s of [-1,1]){
      start(32*s,62,s*(1.15+.35*sin(t*7+s)),s,1)
      path('M-10 10L-11 -59Q8 -78 14 -60L14 4','#fb8c30',3)
      dot(2,-62,17,cream,3);line('M-5 -76L-5 -68M4 -77L4 -71',2)
      end()
    }
    stamp('cat',-74,-79,154,147,kitten,2)
    end()
  }
  return {x,y,d:Math.max(58,136*z)}
}
function lamp(color){
  if(lights.has(color))return lights.get(color)
  const a=document.createElement('canvas')
  a.width=a.height=132
  const z=a.getContext('2d')
  const glow=z.createRadialGradient(66,66,0,66,66,65)
  glow.addColorStop(0,color+'83');glow.addColorStop(1,color+'00')
  z.fillStyle=glow;z.fillRect(0,0,132,132)
  lights.set(color,a)
  return a
}
function fireworks(t,W,H){
  const size=Math.min(H,W)
  for(const [i,X,Y,col] of [[0,.28,.31,'#ffd743'],[1,.72,.27,'#fe718a'],[2,.51,.39,'#70f7ff'],[3,.17,.41,'#ff8e36'],[4,.86,.39,'#d1a3ff']]){
    const a=t-.51-i*.29
    if(a<-.51||a>1.29)continue
    if(a<0){
      const y=H*(Y-.99*a)
      start(X*W,y,-.055);line('M0 0L0 43',3,col);star(0,0,7,white);end();continue
    }
    start(X*W,Y*H)
    const rad=(1-Math.exp(-3.8*a))*size*.27
    c.globalAlpha=1-ease((a-.41)/.76)
    const span=size*.38
    c.drawImage(lamp(col),-span,-span,span*2,span*2)
    // One stroke and one fill for the whole burst, instead of 84 draw calls.
    const beads=new Path2D(),dy=size*a*a
    c.beginPath()
    for(let j=0;j<42;j++){
      const angle=j*PI/21+.21*i,ds=rad*(.78+.22*sin(j*4))
      const x=cos(angle)*ds,y=sin(angle)*ds,r=j%2?2:3
      c.moveTo(x,y+dy*.13)
      c.lineTo(x*.78,y*.78+dy*.09)
      beads.moveTo(x+r,y+dy*.13);beads.arc(x,y+dy*.13,r,0,2*PI)
    }
    paint(null,col,2.4);paint(white,null,0,beads)
    end()
  }
}

function butterfly(f,pts,W,H){
  const v=f.visit
  if(v.land<.001||f.still&&!v.rest)return
  const index=[2,1,0,3,2][f.level],d=pts[index]
  if(index===3&&f.guests[3].peek<.66)return
  // Anchor in head space. Never draw a free-floating stamp over a face.
  const dx=[-43,72,50,-26,15][f.level],dy=[-113,-77,-148,-112,-118][f.level]
  const bx=d.x+d.z*(dx*cos(d.r)-dy*sin(d.r)),by=d.y+d.z*(dy*cos(d.r)+dx*sin(d.r))
  const side=f.level===1||f.level===4?1:-1
  const away=1-v.land
  const x=mix(bx,side*(v.depart?-1:1)>0?W+75:-75,away)
  const y=by-away*H*.15+away*d.z*46*sin(19*f.t)
  const open=f.still?1:v.rest?.75+.21*cos(7*f.t):.58+.41*sin(33*f.t)
  const hue=['#33efe3','#ffd131','#57d9ff','#ff9452','#ff82d9'][f.level]
  start(x,y,-.18*side+.42*away*sin(11*f.t),d.z*1.1)
  for(const s of [-1,1]){
    start(0,-6,0,s*open,1)
    path('M0 -3Q22 -43 34 -31Q43 -12 22 -5Q30 2 22 9Q10 17 0 2Z',hue,3.5)
    path('M5 -3L23 -18L14 -5L25 -7L8 0ZM4 1L19 5L11 2Z',night,1)
    dot(29,-24,4,white,1.8)
    line('M0 -4Q4 -22 10 -21',2);end()
  }
  oval(0,-5,3,10,ink);dot(0,-13,4,ink)
  if(v.rest)star(38,-15,6,gold)
  end()
}

function ice(f,d){
  const t=f.close?f.close.v:clamp(f.guests[1].lift)
  if(t<=0)return
  start(d.x+99*d.z,d.y+77*d.z,0,d.z)
  for(let i=0;i<15;i++){
    const h=sin(PI*t),a=(i*5.3)%5-2.7
    start(t*54*a,-h*(125+45*sin(i*7))+44*t*t,i+3*t,.68*h+.05)
    if(i%4===0)path('M-12 -12L13 -11L11 12L-10 12Z','#d5f6ff',3)
    else oval(0,0,6,14,'#ff5850',2)
    line('M-1 -5L-1 -1',2,white);end()
  }
  end()
}
function burst(W,H,shot){
  const s=Math.min(W,H)
  start(W*.5,H*.48)
  c.globalAlpha=.74*ease(shot.v/.25)
  for(let j=0;j<59;j++){
    const a=j*PI*2/59
    const r=.66+.28*(.5+.5*sin(j*2.6+shot.v*9))
    c.beginPath();c.moveTo(cos(a)*W,sin(a)*H)
    c.lineTo(cos(a)*W*r*.5,sin(a)*H*r*.5)
    c.lineTo(cos(a+.015)*W,sin(a+.015)*H)
    paint(j%3===0?ink:cream)
  }
  end()
  start(W*.5,H*.755,-.092,1+.13*sin(PI*clamp(shot.v*3)))
  c.font='400 '+s*.13+'px Lilita'
  c.textAlign='center';c.textBaseline='middle'
  c.lineWidth=s*.031;c.strokeStyle=ink;c.strokeText(shot.word,0,0)
  c.fillStyle='#eb482b';c.fillText(shot.word,0,s*.01)
  c.fillStyle=gold;c.fillText(shot.word,0,0)
  end()
}
export function punchline(canvas,art,original,W,H,v){
  const win=original.success,l=original.level
  const who=fault(original)?.who
  const hero=win?[2,1,0,3,2][l]:typeof who==='number'?who:who==='cat'?0:2
  const reason=who==='cat'?'MEONG!':who===3?'KLONTANG!':who==='sky'?'SEPI…':
    Math.max(original.guests[hero].blink,original.guests[hero].lids)>.44?'MEREM!':l===1&&who===1?'BYUR!':'YAAH!'
  const bang=1-(1-clamp(v*1.95))**3
  const jump=Math.sin(PI*clamp((v-.04)*1.15))
  const f={...original,t:original.t+v,close:{hero,who,v,rush:bang+.055*sin(13*v),word:win?['ASYIIK!','SLURP!','HAP!','KOMPAK!','DUARRR!'][l]:reason}}
  f.guests=original.guests.map((p,i)=>{
    const shock=win?0:bang
    return {...p,blink:p.blink*(1-bang),lids:p.lids*(1-bang),
      gaze:win?mix(p.gaze,0,bang):p.gaze,smile:win?mix(p.smile,1,bang):p.smile,shock,
      yaw:win?mix(p.yaw,0,bang):p.yaw,look:win?mix(p.look,1,bang):p.look,
      peek:who===3&&i===3?mix(p.peek,1,bang):p.peek,
      tilt:jump*(i%2?-.17:.18),lift:jump*.84,snap:sin(12*v)*.24,
      blow:jump*(win?.59:1.16),bounce:jump*(i===2?.26:.05),jolt:-27*jump,
      move:jump*(i===0?-13:11),act:win&&i===2&&l===0?mix(p.act,1,bang):p.act}
  })
  if(who==='cat'){f.cat=mix(f.cat,1,bang);f.since=Infinity}
  if(who===3&&l===4)f.travel=mix(f.travel,.51,bang)
  if(win&&l===4)f.party=1.68+v
  paintScene(canvas,art,f,W,H)
}
function poster(W,H,img,t){
  const tall=W/H<1.06
  const left=tall?0:W*.31,top=tall?H*.205:0,w=W-left,h=tall?H*.54:H
  c.fillStyle='#093844';c.fillRect(0,0,W,H)
  const z=Math.max(w/img.naturalWidth,h/img.naturalHeight)
  const dw=img.naturalWidth*z,dh=img.naturalHeight*z
  c.drawImage(img,left+(w-dw)*.514,top+(h-dh)*.46,dw,dh)
  decorations(left,top,w,h)
  const scale=Math.min(W,H)
  for(let i=0;i<28;i++){
    const u=(t*(.12+.056*(i%4))+i*.613)%1
    const x=left+w*(.5+.52*cos(4.73*i))+.04*scale*sin(5*u+i)
    const y=top+u*h
    start(x,y,t*3.8+i,scale*.0017)
    c.fillStyle=[gold,'#ff5146','#fffccc','#7ae2d9'][i%4]
    c.fillRect(-5,-4,11,6*sin(t*7+i))
    end()
  }
  star(left+w*.438,top+h*.36,scale*.024*(.55+.45*cos(4.2*t)),white)
}
