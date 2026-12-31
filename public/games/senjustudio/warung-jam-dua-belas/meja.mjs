// Koordinat lokal berpusat di tatakan. Gerak tetap terbaca pada panel diam.
const TAU=Math.PI*2
const shapes=new Map()
const shape=s=>{
  if(!shapes.has(s))shapes.set(s,new Path2D(s))
  return shapes.get(s)
}
export function path(c,form,fill,line='#100e13',size=2){
  const p=typeof form==='string'?shape(form):form
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(line){c.lineWidth=size;c.strokeStyle=line;c.stroke(p)}
}
export function ellipse(c,x,y,w,h,fill,line,size){
  const p=new Path2D();p.ellipse(x,y,w,h,0,0,TAU);path(c,p,fill,line,size)
}
export function metal(c,x1,x2,colors){
  const g=c.createLinearGradient(x1,0,x2,0)
  colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col))
  return g
}
// Hanya tinta yang bentuknya tetap disimpan. Posisi jari, sudut sendok,
// pantulan, rumbai, dan uap dihitung lagi dari fase yang sama setiap bingkai.
export function stamp(x,y,width,height,paint){
  let plate
  return c=>{
    if(!plate){
      plate=document.createElement('canvas')
      plate.width=width*3;plate.height=height*3
      const g=plate.getContext('2d')
      g.scale(3,3);g.translate(-x,-y)
      g.lineCap=g.lineJoin='round'
      paint(g)
    }
    c.drawImage(plate,x,y,width,height)
  }
}
const jarBody=shape('M-31 -73L-27 -9Q0 2 27 -9L31 -73Z')
const pole=shape('M-2.8 0L-3 -94L3 -94L2.4 0Z')
const pot=stamp(-54,-190,110,198,c=>{
  ellipse(c,5,-5,47,8,'#1f0f0bad',null)
  for(const [dx,r] of [[-11,-.14],[7,.17],[0,0],[13,.26],[-9,-.23]]){
    c.save();c.translate(dx,-59);c.rotate(r)
    path(c,pole,'#cc8a43','#20150b',2)
    c.fillStyle='#7b2216';c.fillRect(-2,-90,4,11)
    c.restore()
  }
  path(c,jarBody,metal(c,-31,31,['#5e3130','#e79453','#ad4e20','#402019']))
  ellipse(c,0,-70,31,6,'#331915','#d4a654',3)
  path(c,'M-31 -60Q0 -48 31 -60 M-27 -18Q0 -8 27 -18',null,'#351b10',4)
  for(let x=-23;x<=23;x+=6){
    c.strokeStyle='#512012cc';c.lineWidth=1.6;c.beginPath()
    c.moveTo(x,-51);c.lineTo(x*.85,-20);c.stroke()
  }
  path(c,'M-11 -70L-7 -184H-1L-3 -70Z','#e1bb70','#241307',2)
})
function tassel(c,wind,t){
  c.save();c.translate(-134,0)
  pot(c)
  c.translate(-5,-168)
  // Pangkal menempel. Ujung rumbai mengikuti arah angin dengan sedikit lengkung.
  const a=Math.abs(wind)
  if(wind<0)c.scale(-1,1)
  c.rotate(.91-a*.87)
  const end=65+a*15
  const wave=6*Math.sin(t*4.35)
  c.beginPath();c.moveTo(-4,1)
  c.bezierCurveTo(8,-22,45,3,end,-17+wave)
  c.lineTo(end-8,wave);c.lineTo(end+3,10+wave)
  c.bezierCurveTo(43,21+wave,29,1,-3,13)
  c.closePath();c.fillStyle='#d22413';c.fill();c.strokeStyle='#291013';c.lineWidth=3;c.stroke()
  c.beginPath();c.moveTo(2,-4);c.bezierCurveTo(18,-15,46,4,end-3,-13+wave)
  c.strokeStyle='#ffb245';c.lineWidth=3;c.stroke()
  c.beginPath();c.moveTo(1,6);c.bezierCurveTo(22,0,44,20,end-7,7+wave)
  c.strokeStyle='#8c1511';c.stroke()
  ellipse(c,0,0,8,10,'#ff461e','#3c1010',2)
  c.restore()
}
const utensil=shape('M-3 2L-4 -52C-9 -57 -12 -82 0 -84C12 -82 9 -57 4 -52L3 2Z')
const fingernail=shape('M3 -3Q9 -10 21 -7L19 1Q9 4 3 -3Z')
const hand=shape('M2 6Q-5 0 1 -7Q6 -12 16 -10L52 -2Q66 4 74 19L90 23Q99 24 103 37L114 40Q121 43 123 55L141 105L240 366H81L53 119C33 108 29 89 26 76L13 51Q10 40 20 39L41 52L38 23Z')
export const silver=stamp(-14,-89,28,95,c=>{
  path(c,utensil,metal(c,-6,6,['#3c4040','#fffdea','#94cad0','#4e7376']),'#090c10',3)
  path(c,'M-2 -77L-2 -64M0 -52V-2',null,'#fff5c9',2)
})
const fingers=stamp(-9,-15,255,386,c=>{
  path(c,hand,metal(c,0,120,['#ffbe79','#ca6537','#e58c50','#61342d']),'#180e12',3)
  path(c,fingernail,'#ffcc9c','#743728',1)
  path(c,'M2 -6L20 -8L54 1M78 25L88 29M28 65L36 72',null,'#ffd58a',2.7)
  path(c,'M41 52Q50 61 52 76M74 19L68 28M104 38L97 45M19 5L37 10M44 1L40 8M86 42L84 49M91 44L89 49M50 100L65 111M53 94L66 104M57 91L67 98',null,'#361817',1.9)
  path(c,'M56 115Q88 129 112 117L73 135L94 282H81Z','#722b1d80',null)
  path(c,'M60 123L73 132M61 128L70 135M19 -6L25 -4M22 -7L29 -4M33 -3L40 0M121 78L132 104M119 83L127 102M118 91L122 101M108 58L110 69M105 61L107 69M14 43L18 49M17 42L21 49M69 143L74 186M72 153L77 190',null,'#351316',1.2)
})
export const frame=stamp(-82,-89,164,190,c=>{
  ellipse(c,0,88,63,7,'#291115ad',null)
  path(c,'M-9 43L-11 80L-44 84V89H44V84L11 80L9 43Z','#b97933')
  const brass=metal(c,-78,78,['#4a2616','#e5a953','#593018','#b76731'])
  ellipse(c,0,0,76,84,brass,'#140f14',4)
  ellipse(c,0,0,71,79,'#41241a','#f9c574',1.4)
})
function spoon(c,tilt,touch){
  const a=.45-tilt*.88
  c.save();c.translate(15,-68);c.rotate(a)
  silver(c)
  c.restore()
  if(touch<.08)return
  // Dalam kaca, tangan tetap menyentuh pada saat yang sama. Hanya sendok bisa mendahului.
  c.save()
  const angle=touch<.99?.45:a
  c.translate(15+Math.sin(angle)*70+50*(1-touch),-68-Math.cos(angle)*70+200*(1-touch))
  c.rotate(.19+.22*(1-touch))
  fingers(c)
  c.restore()
}
function vapour(c,bend,t){
  const color=c.createLinearGradient(0,-68,0,-200)
  color.addColorStop(0,'#fff9d8b3');color.addColorStop(.55,'#fff7e2ef');color.addColorStop(1,'#ffeac81d')
  c.save();c.translate(-11,0)
  for(let j=0;j<3;j++){
    const line=new Path2D()
    for(let n=0;n<=18;n++){
      const f=n/18
      const x=(j-1)*8+f*f*bend*69+Math.sin(f*8-t*2.9+.4*j)*f*8
      line.lineTo(x,-71-f*125)
    }
    c.strokeStyle='#2b18143d';c.lineWidth=j===1?9:5;c.stroke(line)
    c.strokeStyle=color;c.lineWidth=j===1?6.5:2.9;c.stroke(line)
  }
  c.restore()
}
function reflection(c,cup,p,t,fade,drawAction){
  c.save();c.translate(161,-97);c.rotate(.049)
  frame(c)
  c.beginPath();c.ellipse(0,0,67,75,0,0,TAU)
  c.fillStyle='#143038';c.fill();c.clip()
  c.save();c.scale(-.883,.883);c.translate(0,79)
  if(drawAction)drawAction(c)
  else c.drawImage(cup,-49,-89,120,86)
  c.globalAlpha*=fade
  vapour(c,p.steam,t);spoon(c,p.reflection,p.touch)
  c.restore()
  c.fillStyle='#52abbd2d';c.fillRect(-80,-91,160,180)
  c.rotate(.45)
  c.fillStyle='#b5eced3d';c.fillRect(-61,-95,12,190);c.fillRect(-44,-95,3,190);c.fillRect(50,-95,9,190)
  c.restore()
}
export function tabletop(c,cup,x,y,unit,p,t,fade=1,foreground=false,drawAction=null){
  c.save();c.translate(x,y);c.scale(unit,unit);c.lineCap='round';c.lineJoin='round'
  if(!foreground){
    tassel(c,p.wind,t)
    reflection(c,cup,p,t,fade,drawAction)
  }else if(fade>0){
    c.globalAlpha*=fade
    vapour(c,p.steam,t)
    spoon(c,p.spoon,p.touch)
  }
  c.restore()
}
