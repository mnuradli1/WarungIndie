// Penutup digambar di atas ilustrasi persegi. Koordinat pena dalam ruang gambar asli.
import {pulse,ease} from './aturan.mjs'
import {ellipse,path} from './meja.mjs'
import {shine} from './panggung.mjs'
const tau=2*Math.PI
const cinders=Array.from({length:44},(_,i)=>({x:(.173*i+.452)%1,y:(i*.673+.079)%1,s:1+i%5}))
function blink(c,x,y,a,k){
  if(k<.07)return
  c.save();c.translate(x,y);c.rotate(a);c.scale(1,k)
  path(c,'M-30 0Q0 -19 31 2Q-2 14 -30 0','#492017','#150e0b',3)
  path(c,'M-29 -2Q1 10 31 1M-23 -9Q0 -16 25 -3',null,'#120e10',3.2)
  path(c,'M-24 -4Q1 -10 22 1',null,'#b76839',2)
  c.restore()
}
function lantern(c,t,still){
  const blinkAt=still?0:pulse(t%5.5,1.84,2,2.09,2.25)
  blink(c,598,417,.19,blinkAt);blink(c,686,457,.47,blinkAt)
  for(const [i,x] of [820,875,925,974].entries()){
    const amount=still?1:pulse(t%9,.17+i*.36,.76+i*.36,6.8+i*.42,7.56+i*.42)
    shine(c,x,447,29,'#fa8920',amount)
    for(let k=0;k<7;k++){
      const a=(.22*t+i*.131+k*.153)%1
      const len=5+10*Math.sin(Math.PI*a)
      c.fillStyle='rgba(255,173,79,'+amount*.62*Math.sin(Math.PI*a)+')'
      c.fillRect(x-5+Math.cos(a*37)*3,485+106*a,len,2)
    }
  }
  c.save();c.translate(861,955)
  c.rotate(.07*Math.sin(t*3.4))
  const h=100+12*Math.sin(t*4)+7*Math.sin(t*7.13)
  c.beginPath();c.moveTo(-12,0)
  c.bezierCurveTo(-37,-38,12,-65,7,-h);c.bezierCurveTo(6,-74,48,-39,15,1);c.closePath()
  c.fillStyle='#fff7a4bb';c.fill()
  shine(c,0,-43,296,'#ffc751',.35+.085*Math.sin(5*t))
  c.restore()
  for(const v of cinders){
    const y=(v.y+t*.074)%1
    const x=580+v.x*583+Math.sin(t*1.1+v.y*44)*43
    ellipse(c,x,1107-885*y,v.s*.69,v.s,'rgba(255,204,94,'+.78*Math.sin(y*Math.PI)+')',null)
  }
  shine(c,584,581,322,'#ff7528',.105+.035*Math.sin(t*3))
}
function cracked(c,t,still){
  // Uap napas menutupi wajah secara bertahap kemudian surut.
  const k=still?.35:pulse(t%5.4,.27,1.96,2.5,4.94)
  c.save()
  c.beginPath();c.ellipse(627,583,326,463,0,0,tau);c.clip()
  shine(c,705,626,67+164*k,'#abefeb',.33*k)
  for(let i=0;i<11;i++){
    const x=352+(57*i)%406
    const f=(i*.274+t*(.087+i%4*.013))%1
    const y=274+f*849
    c.save();c.translate(x,y)
    c.globalAlpha=.93*pulse(f,0,.09,.84,1)
    c.fillStyle='#91ebed38';c.fillRect(-1,-137,2.5,146)
    ellipse(c,0,0,3.6+i%3,7+i%6,'#40797f83','#b3d3c9b3',1.4)
    ellipse(c,-2,-3,1.4,3,'#e3fcf2',null);c.restore()
  }
  const dim=still?1:1-pulse(t%6,3.36,3.82,4.27,5.13)
  for(const [x,y] of [[668,402],[813,391]]){
    ellipse(c,x,y,9,7,'rgba(9,8,10,'+(1-dim)+')',null)
    shine(c,x,y,37,'#f07828',dim*.66)
  }
  const trace=[[486,242],[526,217],[546,231],[578,202],[641,170],[635,194],[702,169],[749,130]]
  const n=still?trace.length:1+ease((t-1.3)/2)*(trace.length-1)
  c.beginPath();c.moveTo(460,273)
  for(let i=0;i<Math.ceil(n);i++){
    const [x,y]=trace[i],p=trace[i-1]||trace[0],a=Math.min(1,n-i)
    c.lineTo(p[0]+(x-p[0])*a,p[1]+(y-p[1])*a)
  }
  c.strokeStyle='#081118';c.lineWidth=6;c.stroke();c.strokeStyle='#abc8c8';c.lineWidth=2;c.stroke()
  c.restore()
  shine(c,131,147,236,'#ffb645',.31+.074*Math.sin(t*2.45))
  for(let i=0;i<3;i++){
    c.beginPath()
    for(let j=0;j<=19;j++){
      const u=j/19;c.lineTo(174+i*22+Math.sin(t*1.85-5.6*u+i)*24*u,988-196*u)
    }
    c.lineWidth=7-i*1.8
    const vapor=c.createLinearGradient(0,996,0,776)
    vapor.addColorStop(0,'#ffeec78a');vapor.addColorStop(1,'#ffeec700')
    c.strokeStyle=vapor;c.stroke()
  }
}
function ink(c,str,y,font,elapsed,delay,color='#35211b'){
  c.save()
  const span=ease((elapsed-delay)/.57)
  c.beginPath();c.rect(444,y-64,358*span,87);c.clip()
  c.textAlign='center';c.font=font;c.fillStyle=color;c.fillText(str,615,y,306)
  c.restore()
}
function receipt(c,t,still){
  const at=still?10:t
  ink(c,'BON   RT 11',632,'54px Cond',at,.17)
  ink(c,'Pak Tagih',709,'53px Brush',at,.64)
  ink(c,'3 teh   ·   lunas',798,'33px Type',at,1.05)
  ink(c,'Sisa utang',896,'45px Brush',at,1.49)
  const a=ease((at-2.3)/.23)
  if(a>0){
    c.save();c.translate(618,992);c.rotate(-.092)
    c.globalAlpha=a;c.scale(1+(.74*(1-a)),1+(.74*(1-a)))
    c.strokeStyle='#9b1d12';c.lineWidth=7;c.strokeRect(-149,-61,298,116)
    c.lineWidth=2;c.strokeRect(-138,-50,276,92)
    c.fillStyle='#8b1614';c.font='69px Cond';c.textAlign='center'
    c.fillText('1 NYAWA',0,21,257)
    c.restore()
  }
  shine(c,971,249,191,'#ef4318',.28+.086*Math.sin(t*2.1))
  shine(c,625,162,22,'#ff9b54',.29+.19*Math.cos(t*3))
  for(let j=0;j<5;j++){
    const f=(t*.13+.25+j*.337)%1
    const dir=j%2?1:-1
    c.save();c.translate(629+dir*(382+j*42+65*Math.sin(f*7)),1300-1450*f)
    c.rotate(f*7+j);c.scale(.75+.32*Math.sin(f*13),.56+j*.13)
    c.globalAlpha=pulse(f,0,.16,.7,1)*.84
    path(c,'M-41 -63L39 -67L43 72L-43 62Z','#c48a54','#251414',2)
    c.fillStyle='#62231c'
    for(let i=0;i<4;i++)c.fillRect(-28,i*16-43,53,2)
    c.restore()
  }
}
export function drawEnding(c,W,H,img,id,time,limited){
  const tall=W<=H
  const w=tall?W:W*.58,h=tall?H*.566:H
  const cx=tall?W*.5:W*.731,cy=tall?h*.5:H*.5
  const t=limited?0:time
  const k=limited?1:1+.073*(1-ease(t/3.4))
  c.save()
  c.fillStyle='#060a0d';c.fillRect(0,0,W,H)
  const bg=Math.max(w,h)*1.28
  c.globalAlpha=.42;c.drawImage(img,cx-bg*.5,cy-bg*.5,bg,bg);c.globalAlpha=1
  c.save()
  const side=Math.min(Math.max(w,h),Math.min(w,h)*1.18)*k
  c.translate(cx,cy);c.scale(side/1254,side/1254);c.translate(-627,-627)
  c.drawImage(img,0,0,1254,1254)
  c.beginPath();c.rect(0,0,1254,1254);c.clip()
  if(id==='pelita')lantern(c,t,limited)
  if(id==='bayang')cracked(c,t,limited)
  if(id==='hutang')receipt(c,t,limited)
  const edge=c.createLinearGradient(0,0,1254,0)
  edge.addColorStop(0,'#05080bdb');edge.addColorStop(.1,'transparent')
  edge.addColorStop(.924,'transparent');edge.addColorStop(1,'#07090fcc')
  c.fillStyle=edge;c.fillRect(0,0,1254,1254)
  c.restore()
  const veil=tall?c.createLinearGradient(0,H*.39,0,H*.586):c.createLinearGradient(W*.37,0,W*.58,0)
  veil.addColorStop(0,tall?'transparent':'#050a0dfd')
  veil.addColorStop(1,tall?'#050a0d':'transparent')
  c.fillStyle=veil;c.fillRect(0,0,W,H)
  c.restore()
}
