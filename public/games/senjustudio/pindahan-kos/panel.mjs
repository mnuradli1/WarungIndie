// A reverse angle on the doorstep. The carrying pair face the reader,
// take the weight in their knees, set the item down and react to Oyen.
import {product,costume} from './angkut.mjs'
import {clamp} from './gang.mjs'
const {sin,cos,PI,exp,min,max,abs}=Math
const ink='#191327',cream='#fff8d7',red='#ff4930',sun='#ffcb24',mint='#47efd3'
const ease=n=>{const a=clamp(n,0,1);return a*a*(3-2*a)}
const limb=(line,p,w,col,shine)=>{
 line(p,ink,w+4);line(p,col,w)
 if(shine)line(p.map((v,i)=>i%2?v-2:v-.9),shine,2.4)
}
function guest(c,P,x,y,p,flight,g,t,calm){
 const {enter,exit,box,path,oval,line,face}=P
 const weight=clamp((p-.84)/.16,0,1),squish=weight*exp(-max(t-.85,0)*8)
 enter(x,y)
 oval(2,3+flight*42,20,5,'#29162b52')
 for(let n of [0,1]){
    c.beginPath();c.moveTo(2,-9)
    c.bezierCurveTo(34,-6,39,-31,31,-35+sin(t*9)*4)
    c.strokeStyle=n?'#ff902b':ink;c.lineWidth=n?6:10;c.stroke()
 }
 line([32,-32+sin(t*9)*4,31,-35+sin(t*9)*4],cream,4)
 oval(0,-10,16+squish*4,12-squish*2,'#ef7924',ink,2.1)
 oval(0,-8,11,9,cream)
 for(let d of [-1,1]){
   const y=flight*8+squish*2
   limb(line,[d*8,-13,d*(12+flight*6),-1-y],6,'#fa892e')
   oval(d*(12+flight*6),-y,7.6,4.6,'#fffcee',ink,1.85)
 }
 face(2,flight>.57,0,-25+4*squish,47,flight*-.17+cos(t*6)*.078)
 exit()
}
function corner(c,P,x,y,n,bob,sag,tilt,reach,grip,alarm,g,t,calm){
 const {enter,exit,box,line,path,oval,face}=P
 const dir=n?1:-1
 const shirt=n?mint:sun,shade=n?'#118d95':'#dd6b19'
 const shX=x-dir*(4+sag*3),shY=y-12+bob-sag
 const hipX=x+dir*4,hipY=y+7+bob
 const step=clamp(1-sag,0,1)*sin(t*9)
 oval(x,y+38,31,7,'#2b173f69')
 for(let q of [-1,1]){
    const footX=hipX+q*(13+sag*4),fy=y+33-max(0,q*step)*5
    const kneeX=footX+q*6-dir*sag*6,ky=(hipY+fy)/2
    limb(line,[hipX+q*6,hipY,kneeX,ky,footX,fy],11,'#dc7945','#ffb34c')
    oval(footX,fy+1,13,7,'#164877',ink,2)
    oval(footX,fy-2,11.5,5.2,'#f59d59',ink,1)
    line([footX-9,fy,footX,fy-4,footX+6,fy+1],ink,3)
 }
 box(hipX-19,hipY-10,38,21,n?'#8d3c28':'#35507f',6,ink,2.4)
 path([shX-20,shY,shX-14,shY-13,shX+15,shY-14,shX+21,shY,hipX+16,hipY-1,hipX+19,hipY+6,hipX-19,hipY+7,hipX-15,hipY],shirt,ink,2.5)
 line([hipX-14,hipY+2,hipX-5,hipY,hipX+14,hipY+1],shade,3)
 const arms=[]
 for(let q of [-1,1]){
    const ax=shX+q*13,ay=shY+4
    const hx=reach*dir+q*1.5,hy=grip+q*14
    const ex=(hx+ax)*.5+q*10+dir*3,ey=(hy+ay)*.5+8+sag*6
    limb(line,[ax,ay,ex,ey],13,shade)
    limb(line,[ax,ay-1,ax*.26+ex*.74,ay*.29+ey*.71-2],13,shirt,n?'#affae8':'#fff191')
    arms.push({ex,ey,hx,hy,q})
 }
 return ()=>{
   for(const {ex,ey,hx,hy,q} of arms){
     limb(line,[ex,ey,hx,hy],10,'#ec8545','#ffb866')
     enter(hx,hy,q*.22)
     oval(0,1,7.5,6.8,'#ffaf62',ink,1.9);oval(4*dir,-3,3,4,'#ffba77',ink,1.2)
     line([-4*dir,0,-4*dir,3],'#98522b',1.1);exit()
   }
   const headY=shY-19+tilt*dir*10-alarm*4
   const headX=shX-dir*4+alarm*dir*4
   face(n,alarm>.37,headX,headY,70,tilt+dir*(.03+alarm*.11))
   enter(headX,headY,0,1.34)
   costume(c,P,g.look,0,0,n,tilt,t,calm)
   exit()
   if(alarm>0){
     for(let i=0;i<3;i++){
        const dx=headX+(31+i*3)*dir,dy=headY-21+i*10
        line([dx,dy,dx+dir*9,dy-7],ink,5)
        line([dx,dy,dx+dir*9,dy-7],cream,2.5)
     }
   }
 }
}
export function scene(c,P,g,t,calm,finale=false){
 const {enter,exit,box,line,oval,text,path}=P
 const time=calm?(finale?1.16:0):t
 const lower=finale?ease((time-.17)/.47):0
 const spring=finale?max(0,time-.64):0
 const air=finale?clamp((time-.28)/.57,0,1):0
 const flight=air*(1-air)*4
 const surprise=finale?ease((time-.4)/.21):0
 const wiggle=sin(time*5),folk=finale?sin(spring*23)*exp(-spring*9):0
 const load=7+lower*15+folk*6+wiggle*(finale?.47:2.4)
 const angle=(finale?.09*(1-lower):-.06)+.053*wiggle*(1-lower)+folk*.046
 // This display pose uses its own hinge, water and fold. Never mutate g.
 const m={kind:g.kind,wing:g.wing,seal:g.seal,water:(finale?.74:.5)*sin(time*5+.78),
          open:finale?.21*(1-lower)+.022:.22+.19*sin(time*4),pulse:0,wind:.6,
          fold:finale?.21-.18*lower:.18+.18*sin(time*4.1),spring:folk*4,w:.7,wobble:folk,spray:0}
 const half=g.kind==='kasur'?65-m.fold*37:g.kind==='akuarium'?58:62
 oval(0,51,113,10,'#10162f65')
 const paint=[]
 for(let n=0;n<2;n++){
    const d=n*2-1
    paint.push(corner(c,P,d*(half+32),14,n,wiggle*(1-lower)*d*3+lower*9+folk*3,lower,angle-d*.055,
       half-2,load+d*angle*half,surprise,g,time,calm))
 }
 enter(0,load,angle)
 product(c,P,m,time,calm)
 exit()
 for(let draw of paint)draw()
 if(finale){
   const guestX=43+135*(1-air)-21*air
   const guestY=load-27-flight*47+folk*6-(1-air)*22
   if(air>.02)guest(c,P,guestX,guestY,air,flight,g,time,calm)
   if(air===1){
      enter(-27,-44-1.5*wiggle,-.12)
      text(g.kind==='akuarium'?'NYAM?':'MIAU!',0,0,21,cream,ink,4);exit()
   }
 }
}
export function finishPanel(c,P,g,age,w,h,calm){
 if(age<.28)return false
 const {enter,exit,path,line,box,oval,text}=P
 const p=calm?1:ease((age-.28)/.19)
 const z=min(w/324,h/238)*(calm?1:1+ease((age-.72)/.98)*.071)
 const wide=w/z*.5+70
 // Ink matte between the moving aerial shot and the new low angle.
 enter(0,0);c.globalAlpha=p
 box(0,0,w,h,'#11142bf0')
 for(let i=-12;i<=12;i++){
    const x=w/2+(i+1)*w*.086
    path([x-w*.07,0,x,0,w/2,h*.5,x+w*.04,h,x-w*.02,h,w/2,h*.5],'#27506365')
 }
 exit()
 enter(w*.5,h*.5-(1-p)*h,calm?0:-.038,z)
 box(-wide+2,-99,wide*2,206,ink)
 box(-wide,-104,wide*2,204,cream,0,ink,5)
 box(-wide,-97,wide*2,191,g.cargo.base)
 c.save();c.beginPath();c.rect(-wide,-97,wide*2,191);c.clip()
 for(let k=0;k<44;k++){
   const a=k*PI/22+(calm?0:age*.045)
   path([12*cos(a),12*sin(a),wide*2*cos(a+.07),wide*2*sin(a+.07),wide*2*cos(a),wide*2*sin(a)],g.cargo.tint+'55')
 }
 for(let d of [-1,1]){
   const start=calm?0:age*4
   for(let j=-6;j<7;j++){
     const x=d*(128+8*sin(j*42+start))
     path([x,j*12,wide*d,j*17+2,wide*d,j*17+5+abs(j)],cream)
   }
 }
 scene(c,P,g,age-.39,calm,true)
 text('KOS 11',0,-81,20,cream,ink,3.7)
 enter(0,72,.052)
 box(-107,-13,214,26,sun,4,ink,2.7)
 text(['ESNYA MASIH BEKU!','KASUR SIAPA, YEN?','IKANNYA JANGAN!','KAMAR BARU OYEN!'][g.route.index],0,1,18.5)
 exit();c.restore();exit()
 return true
}
