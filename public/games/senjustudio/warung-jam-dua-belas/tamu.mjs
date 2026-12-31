// Titik sendi, garis rahang, dan letak fitur pada empat potongan lembar ilustrasi.
const rigs = [
  {x:0,y:0,cx:316,cy:322,jaw:'L480 236L399 267L379 298Q340 368 311 362Q286 358 244 309L215 280L156 234',
    eyes:[[269,187,28,12],[366,187,28,12]],mouth:[318,278,76],skin:['#bb6636','#8b492a']},
  {x:620,y:0,cx:310,cy:349,jaw:'L480 245L450 326Q432 379 371 391Q335 409 290 393Q211 364 171 304L147 252',
    eyes:[[262,187,28,13],[356,187,26,13]],mouth:[310,276,87],skin:['#cf7740','#b55d33']},
  {x:0,y:625,cx:317,cy:328,jaw:'L473 224L444 287L399 304L382 330Q346 374 312 370Q275 365 239 325L224 299L181 277L145 227',
    eyes:[[271,193,26,11],[368,192,25,11]],mouth:[320,299,74],skin:['#ac5b29','#85462b']},
  {x:620,y:625,cx:324,cy:333,jaw:'L478 250L460 369L439 345L430 381L414 344L406 366L387 328Q332 395 263 330L235 408L224 369L197 406L187 360L156 397L142 341L130 252',
    eyes:[[275,207,25,13],[369,205,25,13]],mouth:[323,303,78],skin:['#bc6839','#944328']}
]
const PI=Math.PI
export function layer(w,h) {
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  return c
}
const handMap=[
  // area lembar gambar, titik sentuh, sambungan lengan, skala, warna kain
  [171,20,320,585,380,43,287,561,.463,'#326541','#76a449'],
  [740,99,340,507,1041,163,872,552,.46,'#741b1e','#b74330'],
  [173,640,287,595,377,659,286,1198,.425,'#c69c68','#f8dc9d'],
  [791,680,268,556,1026,711,901,1190,.419,'#862123','#c6422a']
]
export function cutPeople(img,hands){
  return rigs.map((r,id)=>{
    const parts=[]
    const seam=new Path2D('M0 0H620V238'+r.jaw+'L0 228Z')
    for(const upper of [false,true]){
      const c=layer(620,606), g=c.getContext('2d')
      if(upper) g.clip(seam)
      g.drawImage(img,r.x,r.y,620,606,0,0,620,606)
      if (!upper){
        g.globalCompositeOperation='destination-out'
        g.fill(seam)
        g.globalCompositeOperation='destination-over'
        if(r.x===620){
          // Rambut dan kerudung menutup sambungan leher saat kepala condong.
          g.drawImage(img,r.x,r.y+279,620,170,0,279,620,170)
        }
        g.fillStyle='#25150e'
        g.beginPath()
        g.ellipse(r.cx,r.cy,r.x===620?119:70,62,0,0,PI*2)
        g.fill()
      }
      parts.push(c)
    }
    const [sx,sy,w,h]=handMap[id]
    const hand=layer(w,h)
    hand.getContext('2d').drawImage(hands,sx,sy,w,h,0,0,w,h)
    return {...r,id,body:parts[0],head:parts[1],hand}
  })
}
function lid(c,eye,f,skin) {
  if(f<.035) return
  const [x,y,w,h]=eye
  c.save();c.translate(x,y);c.scale(w/28,h/12)
  // Kelopak menyapu iris dan membentuk garis bulu mata.
  c.beginPath();c.rect(-35,-17,70,30*f);c.clip()
  let shade=c.createLinearGradient(0,-15,0,13)
  shade.addColorStop(0,'#321a14');shade.addColorStop(.5,skin);shade.addColorStop(1,skin)
  c.fillStyle=shade
  c.beginPath();c.moveTo(-29,0);c.quadraticCurveTo(-3,-30,30,1);c.quadraticCurveTo(0,24,-29,0);c.fill()
  c.strokeStyle='#120c0d';c.lineWidth=3.5
  c.beginPath();c.moveTo(-30,-2);c.quadraticCurveTo(-4,-24+44*f,29,-1);c.stroke()
  c.beginPath();c.moveTo(-21,-3);c.quadraticCurveTo(-4,-15,18,-5);c.lineWidth=1.3;c.stroke()
  c.restore()
}
function grin(c,m,f){
  if(f<.08) return
  const [x,y,w]=m
  c.save();c.translate(x,y);c.scale(.5+w/185+f*.12,1)
  const d=36+30*f
  c.fillStyle='#320e0a';c.strokeStyle='#1c0809';c.lineWidth=3
  c.beginPath();c.moveTo(-d,4-30*f)
  c.bezierCurveTo(-42,1+f*6,40,2+f*6,d,4-31*f)
  c.bezierCurveTo(40,7+f*28,-38,7+f*28,-d,4-30*f);c.fill();c.stroke()
  c.fillStyle='#ffe4ae';c.beginPath()
  c.moveTo(-d*.87,4-20*f)
  c.bezierCurveTo(-28,3+6*f,23,4+6*f,d*.87,4-20*f)
  c.bezierCurveTo(29,6+24*f,-36,6+24*f,-d*.87,4-20*f)
  c.fill();c.clip();c.strokeStyle='#592919';c.lineWidth=1.5
  for(let i=-6;i<=6;i++){c.beginPath();c.moveTo(9*i,-27);c.lineTo(12*i,29);c.stroke()}
  c.restore()
}
// Rotasi sendi leher dihitung sekali untuk gambar, jari, dan lingkaran bukti.
function onHead(r,p,x,y){
  const ca=Math.cos(p.lean),sa=Math.sin(p.lean)
  return [r.cx+(x-r.cx)*ca-(y-r.cy)*sa,r.cy+p.nod+(x-r.cx)*sa+(y-r.cy)*ca]
}
export function target(r,p){
  const f=p.press
  switch(r.id){
    case 0:return p.wrong?onHead(r,p,238,228):onHead(r,p,232+9*f,121-f*5)
    case 1:return p.wrong?onHead(r,p,207,177):[197+5*f,412-f*3]
    case 2:return p.wrong?onHead(r,p,253,100):onHead(r,p,288-23*f,297+f*2)
    default:return p.wrong?[410,465]:onHead(r,p,421,278+f*4)
  }
}
export function mark(r,p,kind,x,y,h){
  const [a,b]=kind==='blink'?onHead(r,p,r.cx,r.eyes[0][1]):kind==='smile'?onHead(r,p,r.mouth[0],r.mouth[1]):target(r,p)
  const ca=Math.cos(.16*p.lean),sa=Math.sin(.16*p.lean)
  return [x+h*((a-r.cx)*ca-(b-606)*sa)/606,y+h*((b-606)*ca+(a-r.cx)*sa)/606]
}
function sleeve(c,x,y,bx,by,w,base,light,flat){
  c.save();c.translate(x,y)
  const l=Math.hypot(by-y,bx-x)
  c.rotate(Math.atan2(x-bx,by-y))
  c.beginPath();c.moveTo(-w*.92,-6)
  c.quadraticCurveTo(-w*1.12,l*.15,-w*1.08,l*.32)
  c.lineTo(-w*1.21,l*.35);c.lineTo(-w*1.14,l*.42)
  c.lineTo(-w*1.25,l*.45);c.lineTo(-w*1.31,l*.75)
  c.lineTo(-w*1.2,l);c.lineTo(w*1.26,l)
  c.lineTo(w*1.19,l*.52);c.lineTo(w*1.29,l*.49)
  c.lineTo(w*1.11,l*.38);c.lineTo(w*1.15,l*.32)
  c.quadraticCurveTo(1.12*w,l*.15,.92*w,-6);c.closePath()
  c.fillStyle=base;c.fill()
  if(!flat){
    c.lineWidth=5;c.strokeStyle='#100c0e';c.stroke()
    c.clip();c.fillStyle=light
    c.beginPath();c.moveTo(-1.03*w,0);c.lineTo(-.32*w,0);c.lineTo(-w*.54,l*.51);c.lineTo(-w,l*.81);c.fill()
    c.fillStyle='#130e17ae'
    c.beginPath();c.moveTo(w*.71,-8);c.lineTo(w*1.65,0);c.lineTo(w*1.68,l);c.lineTo(w*.28,l*.76)
    c.lineTo(w*.67,l*.47);c.lineTo(-.73*w,l*.35);c.lineTo(.48*w,l*.38);c.fill()
    c.fillStyle='#140c11a8'
    for(const t of [.17,.31,.45,.65]){
      c.beginPath();c.moveTo(-w*1.3,l*t);c.lineTo(-w*.82,l*t+w*.24)
      c.lineTo(w*.47,l*t+w*.36);c.lineTo(-w*.67,l*t+w*.04);c.fill()
    }
    c.strokeStyle='#100d0ede'
    for(let j=0;j<13;j++){
      c.lineWidth=1.2+(j%5===0?1.3:0)
      const h=l*(.22+.25*(j%3))
      const a=w*(.23+j*.058)
      c.beginPath();c.moveTo(a,h);c.lineTo(a+w*.19,h+l*(.14+.03*(j%4)));c.stroke()
    }
    for(let i=0;i<11;i++){
      c.lineWidth=1+(i%3===0?2:0)
      c.beginPath();c.moveTo(-w*.97,45+i*6);c.lineTo(w*(-.32+i%4*.11),37+i*6);c.stroke()
    }
    c.strokeStyle='#69b5b0';c.lineWidth=3;c.beginPath();c.moveTo(w*.97,0);c.lineTo(w*1.21,l*.64);c.stroke()
  }
  c.restore()
}
function arm(c,r,p,flat){
  const a=p.salute
  if(a<.024)return
  const [sx,sy,,,tipX,tipY,cuffX,cuffY,k,base,light]=handMap[r.id]
  const [tx,ty]=target(r,p)
  const side=r.id===3?-1:1
  const start=r.cx-side*145
  const x=start+(tx-start)*a-side*60*Math.sin(PI*a),y=701+(ty-701)*a
  const angle=side*((.55+.15*Math.sin(PI*a))*(1-a)+[.14,.23,.42,.15][r.id]*a+.04*p.press)
  const ca=Math.cos(angle),sa=Math.sin(angle)
  const cuff=x+k*((cuffX-tipX)*ca*side-(cuffY-tipY)*sa)
  const joint=y+k*((cuffY-tipY)*ca+(cuffX-tipX)*side*sa)
  if(joint<641)sleeve(c,cuff,joint,r.cx-side*201,691,k*(r.id===1?107:85),base,light,flat)
  c.save()
  c.translate(x,y);c.rotate(angle);c.scale(side*k,k)
  c.drawImage(r.hand,sx-tipX,sy-tipY)
  c.restore()
}
function brooch(c,press){
  c.save();c.translate(197+press*5,412-press*3);c.rotate(-.21+press*.26)
  c.strokeStyle='#281811';c.lineWidth=3
  for(let i=0;i<6;i++){
    c.rotate(PI/3);c.fillStyle=i%2?'#ffe6a3':'#dba74d'
    c.beginPath();c.ellipse(0,14,9,14,0,0,2*PI);c.fill();c.stroke()
  }
  c.fillStyle='#20716b';c.beginPath();c.arc(0,0,9,0,PI*2);c.fill();c.stroke()
  c.fillStyle='#ceffd3';c.fillRect(-5,-5,4,4);c.restore()
}
function pin(c,p){
  if(!p.look||p.look==='klasik')return
  const gala=p.look==='festival'
  c.save();c.translate(455,476)
  c.rotate(-.15+(p.swing||0))
  c.fillStyle=gala?'#d21b19':'#de8721';c.strokeStyle='#290f0b';c.lineWidth=3
  c.beginPath();c.moveTo(-18,4);c.lineTo(-24,65);c.lineTo(-9,55);c.lineTo(-2,71);c.lineTo(3,8)
  c.lineTo(9,66);c.lineTo(16,54);c.lineTo(29,61);c.lineTo(15,4);c.fill();c.stroke()
  if(gala){c.fillStyle='#fff2c4';c.fillRect(5,6,12,46)}
  for(let i=0;i<(gala?12:7);i++){
    c.rotate(Math.PI*2/(gala?12:7));c.beginPath()
    c.ellipse(0,18,gala?7:9,15,0,0,Math.PI*2)
    c.fillStyle=gala?(i%2?'#cf1e0d':'#ffeedc'):i%2?'#ffd56f':'#f68b13'
    c.lineWidth=2;c.fill();c.stroke()
  }
  c.beginPath();c.arc(0,0,12,0,Math.PI*2);c.fillStyle=gala?'#ffcc56':'#572113';c.fill();c.stroke()
  c.restore()
}
function expression(c,r,p){
  if(p.sweat>.005){
    const [x,y]=r.eyes[1]
    c.save();c.globalAlpha*=p.sweat
    c.translate(x+36-p.slide*7,y+8+p.slide*43)
    c.rotate(-.09)
    c.fillStyle='#4a241b77';c.strokeStyle='#351910';c.lineWidth=1.4
    c.beginPath();c.moveTo(0,-10)
    c.bezierCurveTo(-2,-2,-10,9,0,11)
    c.bezierCurveTo(11,11,3,-2,0,-10)
    c.fill();c.stroke()
    c.strokeStyle='#ffd995';c.lineWidth=2
    c.beginPath();c.moveTo(-1,-2);c.quadraticCurveTo(-4,5,-2,6);c.stroke()
    c.restore()
  }
  if(p.speak>.05){
    const [x,y,w]=r.mouth
    c.save();c.translate(x,y)
    c.fillStyle='#2b0b09';c.strokeStyle='#1f100e';c.lineWidth=2
    c.beginPath();c.ellipse(0,1,w*.36,1+p.speak*5.2,0,0,2*PI);c.fill();c.stroke()
    c.strokeStyle='#df8655';c.lineWidth=1.5
    c.beginPath();c.moveTo(-9,6+p.speak*4);c.quadraticCurveTo(0,8+p.speak*4,10,6+p.speak*4);c.stroke()
    c.restore()
  }
  if(p.brow){
    c.save();c.globalAlpha*=Math.abs(p.brow)*.68
    c.strokeStyle='#210e0a';c.lineWidth=2.1
    for(let i=0;i<2;i++){
      const [x,y]=r.eyes[i],d=i?1:-1
      c.beginPath();c.moveTo(x-d*27,y-21);c.quadraticCurveTo(x-13*d,y-36-p.brow*5,x+12*d,y-34);c.stroke()
    }
    c.restore()
  }
}
export function person(c,r,p,x,base,size,reflected=false,silhouette=false){
  c.save()
  c.translate(x,base);c.scale((reflected?-1:1)*size/606,size/606)
  c.rotate(p.lean*.16);c.translate(-r.cx,-606)
  c.drawImage(r.body,0,0)
  if(!silhouette)pin(c,p)
  c.save();c.translate(r.cx,r.cy+p.nod);c.rotate(p.lean);c.translate(-r.cx,-r.cy)
  c.drawImage(r.head,0,0)
  if(!silhouette){
    lid(c,r.eyes[0],p.left,r.skin[0]);lid(c,r.eyes[1],p.right,r.skin[1])
    grin(c,r.mouth,p.smile)
    expression(c,r,p)
  }
  c.restore()
  if(!silhouette&&r.id===1)brooch(c,p.wrong?0:p.press)
  arm(c,r,p,silhouette)
  c.restore()
}
export function shadow(c,buffer,r,p,x,y,size,kind,f,base,narrow) {
  const g=buffer.getContext('2d')
  g.clearRect(0,0,740,700)
  person(g,r,p,385,698,600,false,true)
  g.fillStyle='#200f14';g.globalCompositeOperation='source-in'
  g.fillRect(0,0,740,700);g.globalCompositeOperation='source-over'
  if(kind==='horn'&&f>.005){
    g.save();g.globalAlpha=Math.min(1,f*6)
    g.translate(385+185*Math.sin(p.lean),398);g.rotate(p.lean*.65)
    g.translate(0,148*(1-f))
    g.scale(.844,.78+.22*f)
    for(const sign of [-1,1]){
      g.save();g.scale(sign,1)
      g.fill(new Path2D('M43 -164Q-5 -242 96 -266Q196 -285 208 -391Q233 -184 90 -155Z'))
      g.restore()
    }
    g.restore()
  }
  if(kind==='shadow'&&f>.005){
    g.save()
    // Pada dinding tegak, hindari kalender agar sela jari terbaca.
    if(narrow){g.translate(740,0);g.scale(-1,1)}
    g.translate(172,509+(1-f)*560);g.rotate(-.06+f*.08);g.scale(.83,1);g.translate(-133,-509)
    g.fill(new Path2D('M109 627L94 406Q46 357 47 314L36 251Q43 237 54 253L74 304L68 196Q76 179 85 198L100 287L106 174Q119 158 126 177L129 282L143 199Q155 183 161 201L155 314L193 269Q210 254 215 280L170 374L146 407L197 584Z'))
    g.restore()
  }
  c.save();c.translate(x,y);c.scale(size/600,size/600)
  c.globalAlpha*=.75;c.globalCompositeOperation='multiply'
  const k=buffer.width/740
  c.drawImage(buffer,0,0,buffer.width,640*k,-385,-698,740,640)
  c.drawImage(buffer,0,640*k,buffer.width,50*k,-385,-58,740,59+600*(base-y)/size)
  c.restore()
}
