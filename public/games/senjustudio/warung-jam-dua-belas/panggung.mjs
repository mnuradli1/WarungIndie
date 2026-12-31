// Di meja Emak. Pencahayaan dan cuaca memakai fase yang sama dengan tamu.
import {ease,pulse,warga} from './aturan.mjs'
import {signs,stampText} from './ingatan.mjs'
import {path,ellipse,stamp,metal,frame,silver} from './meja.mjs'
const tau=Math.PI*2
export function shine(c,x,y,r,color,alpha=1){
  if(alpha<=.002)return
  const grad=c.createRadialGradient(x,y,0,x,y,r)
  grad.addColorStop(0,color);grad.addColorStop(1,'transparent')
  c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=Math.min(1,alpha)
  c.fillStyle=grad;c.fillRect(x-r,y-r,2*r,2*r);c.restore()
}
const body=stamp(-74,-206,150,220,c=>{
  const gold=metal(c,-52,52,['#2a1414','#ad5024','#ffe598','#b66d2f','#352026','#a44b19'])
  const red=metal(c,-55,56,['#49120c','#c53718','#ed7244','#a32614','#3b0d11','#9c391c'])
  ellipse(c,5,-4,66,10,'#150909c5',null)
  path(c,'M-46 -88C-52 -191 -24 -200 3 -200Q58 -196 43 -88',null,'#100d0d',6)
  path(c,'M-46 -88C-51 -191 -24 -199 3 -199Q56 -196 43 -88',null,'#d8924a',2)
  path(c,'M-43 -35Q-70 -31 -59 -76L-52 -124Q-50 -151 -24 -158M43 -35Q70 -31 59 -76L52 -124Q50 -151 24 -158',null,'#130d0f',13)
  path(c,'M-43 -35Q-70 -31 -59 -76L-52 -124Q-50 -151 -24 -158M43 -35Q70 -31 59 -76L52 -124Q50 -151 24 -158',null,'#ba4e1c',7)
  path(c,'M-59 -57L-52 -114 M52 -92L55 -67',null,'#ffc683',2)
  path(c,'M-42 -38Q-50 -63 -30 -137L30 -137Q50 -63 42 -38Z',metal(c,-40,41,['#a9ab84','#283535','#0a1420','#23313a','#945027']),'#1c0e0d',3)
  path(c,'M-39 -64L-30 -115 M-37 -78L-33 -98 M37 -76L30 -111',null,'#cde6c790',3.1)
  path(c,'M-38 -138Q-34 -151 -18 -161L-17 -174H17V-161Q40 -147 38 -138Z',gold,'#1c0c0d',3)
  ellipse(c,0,-137,44,8,red,'#150c0a',3)
  ellipse(c,0,-171,23,6,red,'#160e08',3)
  path(c,'M-26 -156L23 -156',null,'#26120c',3)
  for(let x=-19;x<=21;x+=9)ellipse(c,x,-149,2.5,3.5,'#2a1410',null)
  path(c,'M-50 -34L-32 -48H34L52 -32L56 -9Q0 9 -56 -9Z',red,'#170e0a',4)
  ellipse(c,0,-42,44,7,gold,'#120c09',3)
  ellipse(c,0,-48,20,4,'#382020','#ffb760',1.8)
  path(c,'M-6 -49V-59H6V-49Z','#170f0c')
  ellipse(c,28,-26,12,7,gold,'#27120e',2.5)
  path(c,'M-55 -15Q0 -3 55 -15M-49 -28Q8 -18 17 -26',null,'#461b13',3)
  path(c,'M-53 -13Q-33 -8 -1 -7 M-40 -140L-18 -138M-8 -175H5',null,'#ffdda0',2.6)
  for(let j=0;j<7;j++)path(c,'M'+(-41+j*4)+' -26l-4 9',null,'#4d190e',1)
})
function lantern(c,level,time){
  body(c)
  if(level>.01){
    c.save();c.globalAlpha*=level
    const tip=6*Math.sin(time*4.2)+3.7*Math.sin(time*9.45)
    c.translate(0,-57);c.scale(1,.31+.69*level)
    shine(c,0,-30,96,'#ff8c0a',.92)
    c.fillStyle='#ff9222';c.strokeStyle='#ffcc64';c.lineWidth=1.8
    c.beginPath();c.moveTo(-6,1)
    c.bezierCurveTo(-31,-9,-4,-47,tip,-70)
    c.bezierCurveTo(tip+4,-43,29,-17,8,1);c.fill();c.stroke()
    path(c,'M0 -47Q-18 -9 -5 -1H5Q18 -8 0 -47','#fff5bd',null)
    c.restore()
  }
  path(c,'M-42 -54L31 -121 M42 -54L-31 -121',null,'#2c160e',1.7)
  path(c,'M-39 -55L-22 -71M40 -54L25 -68',null,'#eaa859',1.4)
}
const strike=stamp(-63,-97,119,195,c=>{
  const d='M22 -92L-28 5L-4 0L-26 80L35 -22L8 -13Z'
  path(c,d,'#9fffff','#348ea7',5)
  path(c,d,'#f4ffff',null)
  path(c,'M-4 -34L-32 -40L-50 -19 M13 4L36 8L39 28',null,'#a0ffff',3)
})
const pane=stamp(-79,-84,157,172,c=>{
  c.fillStyle=metal(c,-70,70,['#21323d','#4795a7','#264254','#1a2539'])
  c.fillRect(-80,-84,160,170)
  path(c,'M-71 80L-75 -2L-44 -31L-15 -9V17H17V-15H26V0L50 -28L82 -2V80Z','#0b2330',null)
  path(c,'M-74 -47Q-30 -57 31 -17Q42 -22 66 -23 M-52 -65L-22 35 M-58 -55L-36 -38',null,'#0b1623',2.5)
  for(let i=-44;i<=45;i+=41)c.fillStyle='#ffba6c',c.fillRect(i,13,6,11)
  path(c,'M-43 45L-30 45 M-31 63L-13 63 M-16 43H23 M32 53H44',null,'#6aadae88',2.2)
})
const bead=stamp(-15,-60,30,77,c=>{
  path(c,'M0 -55Q-1 -20 -9 -6C-19 19 17 18 11 -3Q3 -18 0 -55Z','#287e9f','#112330',2.8)
  path(c,'M0 -45Q-1 -20 -9 -5C-14 14 13 16 9 -2Q2 -18 0 -45Z','#70ddf5','#d2ffff',1.5)
  ellipse(c,1,3,6,5,'#19577e',null)
  ellipse(c,-3,-3,3.2,4.5,'#fffbea',null)
})
function handGlass(c,e,t){
  c.save();c.translate(165,-97);c.rotate(.038)
  frame(c)
  c.beginPath();c.ellipse(0,0,67,75,0,0,tau);c.clip()
  if(e.api){
    c.fillStyle='#1a252e';c.fillRect(-80,-81,162,166)
    c.save();c.scale(-.88,.88);c.translate(0,91)
    lantern(c,e.reflected,t)
    c.restore()
  }else{
    pane(c)
    if(e.flash>.01){
      c.save();c.globalAlpha*=e.flash
      shine(c,0,-24,106,'#5cdfff',.91)
      strike(c);c.restore()
    }
    if(e.rain){
      for(const [i,d] of e.drops.entries()){
        c.save()
        c.translate([-33,0,34][i],(d.pos-.5)*144)
        if(e.up)c.scale(1,-1)
        c.globalAlpha*=d.opacity;bead(c)
        c.restore()
      }
    }
  }
  c.fillStyle='#6ddada16';c.fillRect(-82,-82,164,164)
  c.rotate(.48);c.fillStyle='#dcf5ff38';c.fillRect(-60,-85,10,170);c.fillRect(-47,-85,2,170)
  c.fillRect(48,-85,6,170)
  c.restore()
}
function shake(c,e){
  const strength=e.vibration
  c.save();c.translate(17,-68);c.rotate(e.tilt);c.scale(1.26,1.23);silver(c)
  if(strength>.06){
    c.globalAlpha*=strength
    for(const side of [1,-1]){
      c.save();c.scale(side,1)
      const d='M15 -92Q32 -76 16 -59 M24 -97Q46 -76 27 -57'
      path(c,d,null,'#200e0a',7)
      path(c,d,null,'#ffefa5',3.8)
      c.restore()
    }
  }
  c.restore()
}
function tucked(c,x,y,angle,t){
  c.save();c.translate(x,y);c.rotate(angle+.04*Math.sin(t*2.1))
  path(c,'M-24 -60L-20 -64L-18 -61L-7 -65L-3 -61L5 -65L9 -61L19 -65L25 -63V25H-24Z','#f1cd84','#4a1b12')
  for(let y=-52;y<3;y+=7){c.fillStyle='#7c453f';c.fillRect(-18,y,26,1)}
  c.strokeStyle='#a32717';c.lineWidth=3;c.beginPath();c.arc(5,-31,12,0,tau);c.stroke()
  c.restore()
}
export function weatherScene(v,t,limited){
  const signsNow=signs(v,t,limited)
  return {...signsNow,api:v.station==='api'}
}
export function alley(c,e,W,H,base){
  c.save();c.beginPath();c.rect(W*.28,H*.076,W*.497,base-H*.076);c.clip()
  if(e.flash>.002){
    c.globalAlpha*=e.flash*.74
    shine(c,.57*W,.21*H,H*.52,'#4eb5db',.8)
    c.translate(W*.593,H*.21);c.scale(H*.0021,H*.0021);strike(c)
  }
  c.restore()
}
export function tableGlow(c,e,W,H,base,x,y,unit,route,zoom){
  const warm=route==='pelita',blue=route==='bayang'
  c.save()
  if(e.light<1||blue){
    c.fillStyle='rgba(2,10,23,'+(.29*(1-e.light)+(blue?.095:0))+')'
    c.fillRect(0,0,W,H)
  }
  const on=e.light*(.7+.26*Number(zoom)+.14*Number(warm))
  const r=Math.min(H*.55,unit*435)
  shine(c,x-150*unit,y-110*unit,r,'#ff6512',on*.36)
  if(e.flash>.01)shine(c,x+130*unit,y-123*unit,r*1.52,'#70cef3',e.flash*.39)
  if(blue)shine(c,x+177*unit,y-95*unit,r,'#00aacb',.18)
  if(warm)shine(c,.31*W,.29*H,H*.46,'#fb7331',.11)
  c.globalCompositeOperation='lighter'
  c.fillStyle='#ffc073'
  c.globalAlpha=.16*on
  for(let j=0;j<6;j++)c.fillRect(x-(188-j*4)*unit,y+unit*(9+5*j),(69-j*6)*unit,unit*2.2)
  c.restore()
}
export function memoryTable(c,e,x,y,k,v,t,fade,front){
  c.save();c.translate(x,y);c.scale(k,k)
  c.lineCap='round';c.lineJoin='round'
  if(!front){
    if(v.route==='bayang')tucked(c,211,-105,.33,t)
    if(v.route==='pelita')tucked(c,-194,-100,-.31,t)
    c.save();c.translate(-149,0);lantern(c,e.light,t);c.restore()
    handGlass(c,e,t)
  }else if(fade>.005){
    c.globalAlpha*=fade
    shake(c,e)
  }
  c.restore()
}

const lampion=stamp(-64,-9,128,179,c=>{
  path(c,'M0 -6V34',null,'#160f0a',5)
  ellipse(c,0,66,52,52,metal(c,-56,56,['#751324','#ef3e1d','#ff9f51','#ff4f1d','#710d1a']),'#1b0e14',3.5)
  for(let i=-2;i<=2;i++){
    c.beginPath();c.moveTo(i*7,19);c.bezierCurveTo(i*29,39,i*29,93,i*7,114)
    c.lineWidth=1.8;c.strokeStyle='#8e1a16';c.stroke()
  }
  for(const y of [15,109]){
    c.fillStyle='#efb951';c.fillRect(-21,y,42,10)
    c.strokeStyle='#250e12';c.strokeRect(-21,y,42,10)
  }
  path(c,'M-20 65L0 43L20 65L0 88Z','#fff3a1','#a82510',3)
  petalMark(c,0,65,false,9)
  path(c,'M0 119V137',null,'#f6b046',3)
  for(let j=-4;j<=4;j++)path(c,'M0 127l'+(j*1.66)+' 29',null,j%2?'#d53618':'#fd8530',2.2)
})
function petalMark(c,x,y,amber,r){
  c.save();c.translate(x,y)
  for(let j=0;j<6;j++){
    c.rotate(tau/6)
    ellipse(c,r*.6,0,r*.53,r*.27,amber?'#ffa836':'#c21617','#401108',r*.08)
  }
  ellipse(c,0,0,r*.33,r*.33,'#ffe286','#36170e',r*.08)
  c.restore()
}
const bell=stamp(-58,-5,115,198,c=>{
  path(c,'M0 0V160',null,'#48251a',3)
  path(c,'M-49 92Q-30 89 -30 63Q-30 21 0 20Q30 21 30 63Q32 88 49 92Z',
    metal(c,-39,40,['#6d3410','#ffe090','#ca6f16','#522f23','#b86221']),'#341d0a',3.4)
  ellipse(c,0,93,47,8,'#3f180b','#ffd776',3)
  ellipse(c,0,95,10,12,'#914526','#31130b',2.7)
  ellipse(c,0,21,7,6,'#d8983a','#1d120c',2)
  petalMark(c,-7,57,true,15)
  path(c,'M-13 118L11 118L15 170L-15 185Z','#e78624','#39190c',3)
  path(c,'M-2 127L1 162 M5 128L6 158',null,'#92311f',2)
})
export function ornament(c,look,w,h,t,cover=false){
  if(!look||look==='klasik')return
  const gala=look==='festival'
  const short=Math.min(w,h)
  const a=cover?(w/h>.99?.577:.216):.284
  c.save();c.translate(w*a,(cover?-.004:.046)*h)
  const size=short*(cover?.00152:.00112)
  c.scale(size,size)
  if(gala){
    for(let i=-1;i<=3;i++){
      c.save();c.translate(i*49,9+12*Math.sin((i+1)*.82))
      c.rotate(-.12*Math.cos(t*1.3+i))
      path(c,'M-24 -3H24L0 46Z',i%2?'#ef4227':'#ffedc2','#270e10',2)
      c.restore()
    }
  }
  c.rotate(.085*Math.sin(t*1.36))
  if(gala){
    c.translate(14,23)
    shine(c,0,73,108,'#fa8a35',.39)
    lampion(c)
  }else{
    bell(c)
    for(let j=0;j<4;j++){
      c.save();c.translate(20-j*11,5+j*3);c.rotate(j*.72-.9)
      path(c,'M0 0Q-45 26 2 62Q38 34 0 0Z',j%2?'#902b11':'#e26e1a','#321d0a',3)
      path(c,'M1 1L1 52',null,'#fed77c',2);c.restore()
    }
    shine(c,0,74,135,'#ff8520',.21)
  }
  c.restore()
}
export function acting(p,v,t,result,elapsed,limited,review=false){
  // Tamu bereaksi sesuai bon aslinya. Raut muka tidak membocorkan jawabannya.
  const first=v.previous==='serve'
  if(v.returning){
    const reaction=pulse(t,.05,.43,.55,1.25)
    p.lean+=(first?.065:-.074)*reaction*v.dir
    p.nod+=(first?17:-11)*reaction
    p.brow=first?-.3:1
    p.speak=(limited?0:pulse(t,0,.32,.95,1.53)*(.53+.44*Math.cos(17*t)))
  }else p.speak=limited?0:pulse(t,.09,.36,.65,.91)*(.5+.33*Math.cos(17*t))
  p.swing=limited?0:Math.sin(t*4.4)*.06-p.lean*.9
  if(review&&v.kind==='ucapan'){
    // Setelah cerita terbantah, tangannya urung terangkat.
    const catchBreath=pulse(t,.34,.97,1.65,2.8)
    p.salute*=1-.68*catchBreath
    p.lean-=v.dir*.106*catchBreath
    p.nod-=18*catchBreath
    p.speak=0;p.brow=.98*catchBreath
    p.sweat=pulse(t,.42,.74,2.47,2.8)
    p.slide=ease((t-.65)/1.82)
  }
  if(result){
    const recoil=limited?1:pulse(elapsed,0,.25,.43,.94)
    const nod=limited?0:pulse(elapsed,.12,.45,.54,.95)
    const flip=result.action==='flip'
    p.lean+=v.dir*(flip?-.124:.045)*recoil
    p.nod+=flip?-17*recoil+9*nod:27*nod
    p.salute*=1-recoil;p.speak=0
    p.left=p.right=Math.max(p.left,limited?0:pulse(elapsed,.03,.16,.21,.45))
  }
}
export function chapter(c,w,h,receipts,t,limited){
  c.save()
  const wide=w/h>1.12
  const k=Math.min(w/535,h/382)
  c.fillStyle='#09131e62';c.fillRect(0,0,w,h)
  c.translate(w*.5,h*(wide?.44:.424));c.scale(k,k)
  for(let i=0;i<receipts.length;i++){
    const entry=receipts[i]
    const visible=limited?1:ease((t-i*.14)/.47)
    if(visible===0)continue
    c.save();c.globalAlpha=visible
    c.translate((i-1)*(145*visible),Math.abs(i-1)*18+(1-visible)*134)
    c.rotate((i-1)*.136+(limited?0:Math.sin(t*1.5+i)*.014))
    receiptCard(c,entry)
    c.restore()
  }
  c.restore()
}

function receiptCard(c,entry){
  c.fillStyle='#100b0a90';c.fillRect(-66,-70,144,162)
  path(c,'M-70 -79L-40 -81L-37 -78L-12 -80L45 -79L51 -82L71 -78L69 78L37 80L30 76L24 79L8 78L3 81L-22 76L-72 80Z',
    metal(c,-70,70,['#e2b277','#ffebbb','#efc98e']),'#452420',2.2)
  c.textAlign='center';c.font='16px Cond';c.fillStyle='#813920';c.fillText('BON    0'+(entry.index+1)+'    /    0'+entry.index+'.00',0,-53)
  c.fillStyle='#231a15';c.font='25px Brush';c.fillText(warga[entry.id].name,0,-24)
  c.fillStyle='#ac825c';c.fillRect(-58,-13,116,1)
  const served=entry.action==='serve'
  c.save();c.translate(0,13);c.rotate(served?0:Math.PI)
  path(c,'M-17 -10H17Q17 13 0 13Q-17 13 -17 -10Z','#fff5d7','#2c150f',2)
  path(c,'M16 -6C32 -10 28 6 14 6',null,'#2c150f',2)
  petalMark(c,0,0,false,6)
  c.restore()
  c.rotate(-.045);c.font='18px Cond';c.fillStyle=served?'#195142':'#9d2112'
  c.strokeStyle=c.fillStyle;c.lineWidth=2.2;c.strokeRect(-61,36,122,31)
  c.fillText(stampText(entry.action),0,58,115)
}
export function lostClaim(c,w,h,entry,elapsed,still){
  if(!entry)return
  const amount=still?1:ease((elapsed-.83)/.36)
  if(amount<.001)return
  const wide=w/h>1.12
  const scale=wide?Math.min(w*.00179,h*.00303):Math.min(w*.00213,h*.00249)
  c.save()
  c.translate(w*(wide?.785:.795)+(1-amount)*w*.175,h*(wide?.478:.603))
  c.rotate(.075+(1-amount)*.23)
  c.scale(scale,scale)
  c.globalAlpha=amount
  receiptCard(c,entry)
  c.restore()
}
