// Inked props in the same local frame as their collision shapes. Positive x
// always points towards Bimo. Hinges, the top seam and the fluid stay local.
import {edge} from './barang.mjs'
import {clamp} from './gang.mjs'
const {min,max,abs,sin,cos,PI,atan2}=Math
const ink='#20182d',cream='#fff7d5',sun='#ffcf25',peach='#ff5c43',mint='#49e7c9'
const tau=2*PI
const bolt=(P,x,y)=>P.oval(x,y,1.3,1.3,'#fff6c3',ink,.8)
function enamel(c,P,g,t){
 const {box,line,path,oval,text,enter,exit}=P
 const q=g.wobble*3*sin(31*t)
 for(const d of [-1,1]){
   box(-70,d*19-6,11,12,'#43384c',3,ink,1.8)
   line([-67,d*19-3,-67,d*19+3],'#f7d48a',1.2)
 }
 box(-67,-26,134,59,'#14626b',9,ink,3)
 box(-67,-29,134,56,'#207d85',8,ink,2.7)
 box(-65,-27,130,49,'#64e1c5',7)
 box(-63,-27,128,42,'#95f4cd',6)
 line([-62,18,-6,18,-1,17,61,17],'#0c9694',1.6)
 for(const [x,w] of [[-64,80],[18,46]]){
    box(x,-26+q,w,49,'#69ddc2',6,ink,1.65)
    box(x+1,-25+q,w-2,42,'#aaf4d2',6)
    box(x+4,-22+q,w-8,36,'#8ce5c7',5)
    line([x+3,-9,x+3,-20,x+8,-23,x+w-6,-23],'#fffade',2.7)
    path([x+w*.4,-22,x+w*.66,-22,x+w*.35,13,x+w*.13,13],'#fffbc45c')
    line([x+6,20+q,x+w-5,20+q],'#159b91',1.4)
 }
 for(let j=0;j<6;j++)line([-58+j*5,14,-56+j*5,8],'#158685',2.2)
 for(const [x,w] of [[-17,28],[38,25]]){
    box(x-w/2,10+q,w,6,'#74859d',3,ink,1.5)
    line([x-w/2+2,11+q,x+w/2-3,11+q],cream,1.9)
 }
 enter(-20,-9,.14+q*.05)
 box(-10,-8,20,17,'#fff4b3',1,ink,1.1)
 line([-6,-3,6,-3,-4,0,2,1],'#a74d35',1)
 text('11',0,5,7,ink)
 oval(-2,-8,3.4,3.4,peach,ink,1.2)
 exit()
 enter(40,-6,-.12+q*.06)
 oval(0,0,14,10,'#17736d',ink,1.5)
 text('ES!',0,1,16,cream);exit()
 for(const [x,y,r] of [[-45,-7,5],[1,0,4]]){
   oval(x,y,r,r,'#ff4c43',ink,1.3)
   oval(x-2,y-2,1.25,1.25,cream)
   oval(x+2,y-r,4,1.8,'#75a724',ink,1,-.6)
 }
 if(g.pulse){
    for(let j=-1;j<=1;j++)line([-74,14*j,-88-3*sin(t*20+j),14*j],cream,2)
 }
}
function mattress(c,P,g,t){
 const {box,oval,path,line,enter,exit}=P
 const squeeze=g.fold,half=69-37*squeeze,w=31+5*squeeze
 const flex=clamp(g.spring*.33+g.w*1.45+sin(t*5)*.55,-4.6,4.6)
 // A spring spine with shared endpoints. Quilting, piping, edging and
 // handholds follow the same set of moving cross-sections.
 function pt(n,k){
   const bend=(1-n*n)*(flex-7*squeeze)
   const pleat=squeeze*cos(n*PI*3)*(1-n*n)
   return [half*n+(1-n*n)*k*flex*.59,k*(w+pleat*2.7)+bend+pleat*2]
 }
 const row=(n,m,k,z=0)=>{
   const p=[]
   for(let j=0;j<=16;j++){
     const [x,y]=pt(n+(m-n)*j/16,k);p.push(x,y+z)
   }
   return p
 }
 const band=(k,l,col,z,stroke=ink,weight=1.8)=>{
   const p=row(-.91,.91,k,z)
   const [x,y]=pt(1,k+.2)
   p.push(x,y+z,...pt(1,l-.12).map((v,i)=>v+z*i),...row(.91,-.91,l,z),...pt(-1,l-.15).map((v,i)=>v+z*i),-half,pt(-1,k+.2)[1]+z)
   path(p,col,stroke,weight)
 }
 band(-.89,.92,'#b63157',5,ink,2.6)
 band(-.94,.79,'#ff7967',0,ink,2.55)
 band(-.81,.68,'#fa4961',0,'#ffe291',1.7)
 for(let j=-3;j<=3;j++){
    let n=j/4
    const [x,y]=pt(n,-.78),[bx,by]=pt(n,.63)
    line([x,y,...pt(n-.028,-.34),...pt(n+.012,.2),bx,by],'#c9304d',1.2)
    if(j%2===0){
      const [a,b]=pt(n,-.08)
      enter(a,b,n*.7+flex*.04,1-squeeze*.39)
      for(let i=0;i<6;i++)oval(7*cos(i*PI/3),7*sin(i*PI/3),5.2,3,'#fff0aa','#b5324e',.75,i*PI/3)
      oval(0,0,5,5,sun,'#8c3545',1)
      line([-3,0,2,-1],'#cc6121',1.3);exit()
    }else{
      for(let off of [-.44,.28]){
        const [a,b]=pt(n,off)
        line([a-4,b-3,a,b,a+4,b+3],'#991b47',1.3)
        oval(a,b,2.4,2.3,'#ffbd75','#811b45',.8)
      }
    }
 }
 line(row(-.9,.9,.91,1),'#ffc68b',1.45)
 line(row(-.86,.87,-.9),'#ffe098',2)
 for(const j of [-1,1]){
   const [x,y]=pt(.52*j,-.96)
   if(squeeze>.04){
     const [b,e]=pt(.52*j,.91)
     const d=1+3*squeeze
     path([x-d,y,x+d,y,b+d,e+2,b-d,e+2],'#149e9c',ink,1.3)
     box(x-d-1,-4,d*2+2,6,sun,1,ink,1.2)
   }
 }
}
function fish(c,P,x,y,size,dir,col,t){
 const {line,path,oval,enter,exit}=P
 enter(x,y,sin(t*5)*.11,size);c.scale(dir,1)
 path([-6,0,-17,-7+2*sin(t*12),-16,6+2*sin(t*12)],col,ink,1.3)
 path([-6,-3,0,-11,6,-4],'#fa6234',ink,1.1)
 oval(0,0,11,7,col,ink,1.65)
 line([-1,-5,-4,0,-1,5],cream,3.6)
 line([4,-5,3,-1,5,4],cream,2.1)
 oval(6,-2,3.2,3.2,'white',ink,.9)
 oval(7,-1.7,1.45,1.45,ink)
 line([8,2.5,10,2.5],ink,1.1)
 exit()
}
function tank(c,P,g,t,calm){
 const {box,line,oval,path,enter,exit}=P
 const level=g.water||0
 box(-62,-29,124,59,'#267e9b',4,ink,2.6)
 box(-59,-26,118,49,'#e2faff',3,ink,2)
 enter(0,0)
 c.beginPath();c.rect(-58,-25,116,48);c.clip()
 const top=[]
 for(let j=-10;j<=10;j++){
   const n=j/10
   const v=-10+g.seal*2-level*n*15+sin(t*7+n*7)*(1.5+abs(level))
   top.push(n*58,v)
 }
 path([...top,58,27,-58,27],'#119cd3')
 path([...top,58,5,-58,13],'#49def0')
 line(top,cream,2.45)
 line([-58,13,-17,19,43,9,58,15],'#158bb6',4)
 for(let x of [-52,-46,41,46,52]){
   const d=x*.09+3*sin(t*2+x)+level*4
   path([x-3,23,x+d*1.4,4+4*sin(x),x+d,13,x+2,11,x+3,22],'#9fdb49','#197566',1)
 }
 for(let j=0;j<26;j++)oval(-56+j*4.5,21+sin(3.2*j)*2,3.7,2.45,['#f9c47a','#d99769','#ffe194'][j%3],'#664b55',.6)
 const a=sin(t*1.7)
 fish(c,P,-19+12*a-6*level,4+2*cos(t*4)+5*level,1.01,cos(t*1.7)>.1?1:-1,'#ff7134',t)
 fish(c,P,19-9*a-6*level,8+1.8*cos(t*2.5)-4*level,.76,cos(t*1.7)>.12?-1:1,sun,t+2)
 for(let i=0;i<13;i++){
   const y=18-((t*19+i*11)%29),x=-41+(i%3)*37+sin(t+i*4)*5
   oval(x,y,1.5+i%2,1.6+i%2,'#fff6',cream,.9)
 }
 for(const x of [-47,-27,34]){
   path([x,-24,x+6,-24,x-7,21,x-12,21],'#ffffff4e')
 }
 exit()
 box(-63,-29,126,5,'#405175',2,ink,1.3);box(-63,23,126,7,'#253352',2,ink,1.3)
 line([-54,26,31,26],'#7284a0',1.7)
 for(let x of [-57,57]){
   box(x-3,-29,6,58,'#394b6f',2,ink,1.6);line([x-1,-26,x-1,23],'#b5f8ff',1.6)
   bolt(P,x,-22);bolt(P,x,23)
 }
 if(g.pulse){
   const f=1-g.pulse/g.cargo.active
   for(let j=0;j<3;j++){
      const x=-32+j*32
      line([x-6,-25,x-5,-14-4*cos(f*8+j),x+5,-14-4*cos(f*8+j),x+6,-25],'#fffab4',2.8)
   }
 }
 if(g.spray&&!calm){
   const p=1-g.spray/.64
   for(let j=0;j<7;j++){
     const x=(g.spraySide||1)*(46+(j+4)*5*p)
     oval(x,-23-33*sin(p*PI)+j*2.5,3.2,5.3,'#47e9fe',ink,1,(-.3+j*.275))
   }
 }
}
function wardrobe(c,P,g,t,calm){
 const {box,line,path,oval,enter,exit}=P
 box(-67,-27,134,60,'#86432b',4,ink,2.8)
 box(-67,-30,134,57,'#dc7534',4,ink,2.6)
 box(-61,-26,122,50,'#713725',2,ink,1.7)
 for(const x of [-44,-14,16,46]){
   box(x-14,-25,28,47,'#c6652d',2,ink,1.4)
   box(x-11,-21,22,38,'#ec9546',2,'#7d321d',1.3)
   line([x-10,12,x-10,-19,x+7,-19],'#ffd883',1.7)
   line([x+5,-15,x+3,-4,x+5,2,x+5,13],'#c77032',1)
   line([x-3,8,x-5,0,x-3,-7,x-1,-1,x-3,5],'#c27330',1)
 }
 for(const x of [-58,-2,58])box(x-3,-27,6,55,'#87341a',1,ink,1)
 for(const x of [-9,7]){
   box(x-2,-7,5,15,sun,2,ink,1.3);bolt(P,x,0)
 }
 box(-68,-31,136,6,'#f9a34c',2,ink,1.4)
 box(-66,23,132,8,'#8d4128',1,ink,1.6)
 const {hinge,offset,l}=g.wing
 if(g.open>.05){
   enter(hinge+48,offset,0)
   const d=sin(t*6)*g.wind*4
   path([-11,-4,11,-4,12+d,14*g.open,1+d,18*g.open,-8+d,12*g.open],peach,ink,1.4)
   line([-8,1,9,0],cream,2.3)
   exit()
 }
 enter(hinge,offset,g.open)
 box(-2,-4,2*l+4,8,'#ef9439',2,ink,2.4)
 line([4,-2,2*l-5,-2],'#ffe29a',2)
 box(2*l-12,0,8,6,sun,2,ink,1.6)
 oval(0,0,5,5,sun,ink,1.75);bolt(P,0,0)
 exit()
 if(g.pulse){
   box(31,19,11,16,'#32d9bb',1.5,ink,1.7)
   line([33,27,36,30,40,23],cream,2.2)
 }else if(g.open>.55&&!calm){
   enter(hinge,offset,g.open)
   for(let j of [1,2,3])line([24+j*9,9,27+j*10,17+j],cream,2.3)
   exit()
 }
}
export function product(c,P,g,t,calm){
 const f=calm?0:t
 if(g.kind==='kulkas')enamel(c,P,g,f)
 else if(g.kind==='kasur')mattress(c,P,g,f)
 else if(g.kind==='akuarium')tank(c,P,g,f,calm)
 else wardrobe(c,P,g,f,calm)
}
// Dress and silhouette change without moving the original hit areas.
export function costume(c,P,look,x,y,n,tilt,t,calm){
 if(!look||look==='classic')return
 const {enter,exit,line,path,box,oval}=P
 const d=n?1:-1,f=calm?0:sin(t*9+n)*3
 enter(x,y,tilt)
 c.scale(d,1)
 if(look==='senja'){
    path([7,16,17,15,28,16+f,24,21+f,30,26+f,14,23],n?'#ff8231':'#a64cc4',ink,1.45)
    oval(10,17,5,4,sun,ink,1.3)
    line([6,-14,16,-21,18,-12],ink,2)
    for(let j=0;j<5;j++)oval(16+5*cos(j*1.257),-16+5*sin(j*1.257),3.6,3.3,'#fff8db',ink,.75)
    oval(16,-16,3.1,3.1,'#ff9e15',ink,1)
 }else{
    path([-19,-10,-22,-23,-10,-16,0,-28,9,-17,21,-22,17,-9],sun,ink,1.85)
    box(-20,-13,39,6,'#ef372c',2,ink,1.4)
    line([-18,-9,17,-9],cream,2.25)
    oval(0,-17,4.7,4.5,n?mint:peach,ink,1.6)
    line([15,-12,22,-15,32,-14+f],ink,5)
    line([15,-12,22,-15,32,-14+f],peach,2.6)
 }
 exit()
}

export function marketBase(c,P,g,floor,bricks){
 const {box,oval,line,awning,sign,plant,text,path,visible}=P
 const {route,cargo}=g
 const top=-route.finish-131,bottom=137,length=bottom-top
 for(const [n,material] of [[22,ink],[18,bricks],[8,ink],[5,'#ffd99d'],[0,'#795263'],[-3,floor]]){
   box(-edge-n,top-n,2*(edge+n),length+2*n,material,n+9>0?n+9:0)
 }
 for(let d of [-1,1]){
   const x=edge*d
   box(d>0?x-16:x,top+6,16,length-12,'#58333d31')
   for(let y=89;y>top;y-=83){
     line([x-d*10,y,x-d*10,y-38],'#fff9e487',3.4)
     if(!visible(x,y,160))continue
     const which=Math.floor((89-y)/83)+(d===1?1:0)
     if(which%5===0){
       awning(x+d*17,y,-d*PI*.5,which%2?cargo.base:'#e44a30')
     }else if(which%5>1){
       plant(x+d*22,y,1.23);plant(x+d*38,y+24,.76)
       if(which%3===1)plant(x+d*23,y-27,.83)
     }
   }
 }
 for(const [j,k] of route.gates.entries()){
   const x=(edge+48)*-k.side
   if(visible(x,k.y,211)){
     sign(x,k.y+65,[cargo.place,'PASAR APES','KOS 11'][j].toUpperCase(),k.side*.11,j===1?cream:cargo.tint)
   }
 }
 if(visible(0,bottom,220))sign(0,bottom-8,'RT 11',-.046,cargo.tint)
 if(visible(0,top,240)){
    awning(0,top-21,0,cargo.base);sign(0,top-4,'KOS NO. 11',-.024,sun)
    box(-175,top+19,350,155,'#1fb89360',13,'#34866a',2)
    c.setLineDash([12,8]);box(-169,top+25,338,143,null,11,cream,3.5);c.setLineDash([])
    for(let i=0;i<20;i++)for(let j=0;j<2;j++)box(-160+i*16,-route.finish+21+j*9,16,9,(i+j)%2?cream:ink)
    text('TARUH SINI!',0,top+77,38,cream,'#13443e',5)
    for(let d of [-1,1])for(let n=0;n<3;n++){
       const x=d*(105+15*n),y=top+77
       path([x-7*d,y-10,x,y,x-7*d,y+10,x+2*d,y+10,x+11*d,y,x+2*d,y-10],cream)
    }
 }
}
function fan(c,P,x,y,t,calm,active){
 const {enter,exit,box,oval,path,line}=P
 enter(x,y)
 oval(2,4,22,22,'#0005')
 oval(0,0,21,21,'#24536e',ink,2)
 enter(0,0,calm?0:t*9)
 for(let j=0;j<4;j++){
    c.rotate(PI*.5)
    path([0,0,-8,-9,-7,-15,3,-18,9,-15,5,-3],active?'#b4fcff':'#7bd1f1',ink,1.3)
 }
 exit()
 for(let n=0;n<6;n++){
   c.rotate(PI/3);line([0,0,0,19],'#282036ae',1.25)
 }
 oval(0,0,13.8,13.8,null,ink,.9)
 oval(0,0,5.8,5.8,sun,ink,1.2)
 exit()
}
function vendor(c,P,g,gate,dir,t,calm,hit){
 const {enter,exit,box,oval,path,line,text}=P
 const x=gate.x+gate.width*.5*dir,w=edge-x*dir
 const {tint,base}=g.cargo
 const shake=calm?0:hit*3*sin(t*33)
 enter(x,gate.y);c.scale(dir,1)
 box(3,-19,w,49,'#37243e56',6)
 box(0,-23,w,46,base,5,ink,2.8)
 box(1,-21,w-2,35,tint,4,ink,1.1)
 line([4,-18,w-5,-18],cream,2.3)
 box(0,15,w,9,base,2,ink,1.4)
 for(let j=6;j<w-4;j+=16)line([j,17,j+6,21],cream,1.75)
 c.save();c.beginPath();c.rect(1,-26,w-2,45);c.clip()
 if(g.kind==='kulkas'){
   for(let j=11;j<w+8;j+=32){
     enter(j,shake*.65)
     box(-10,-16,27,30,'#387584',2,ink,1.25)
     for(let i=0;i<5;i++){
       enter(i%2*10-4,-11+(i%3)*8,i*2)
       box(-5,-5,11,11,i%2?'#99effc':'#d4f8ff',2,'#10648d',1.1)
       line([-3,1,-3,-3,2,-3],cream,2)
       exit()
     }
     exit()
   }
 }else if(g.kind==='kasur'){
   for(let j=11;j<w+8;j+=25){
     enter(j,shake*.55,-.18)
     const col=['#8f54b8','#f9b427','#36c196','#df3037'][Math.round(j/25)%4]
     box(-9,-14,19,29,col,3,ink,1.7)
     for(let m=-7;m<12;m+=3.2)line([-7,m,7,m-2],'#fff7d475',1.1)
     for(let s of [-1,1])box(-11,s*13-2,22,5,'#f9e4a2',2,ink,1.25)
     line([1,-9,0,7],'#fff9',1.9)
     exit()
   }
 }else if(g.kind==='akuarium'){
   for(let j=23;j<w+16;j+=42){
     oval(j,0,19,17,'#93edff',ink,1.6);oval(j,0,15,13,'#0d83b4',ink,1.05)
     fish(c,P,j,shake*.45,.73,1,(j%3)?sun:'#ff6d31',t+j)
     line([j-12,0,j-8,-7,j-2,-9],cream,1.8)
   }
 }else{
   for(let i=6;i<w;i+=12)line([i,-19,i,12],'#915036',1)
   for(let j=22;j<w;j+=48)fan(c,P,j,-1,t,calm,abs(g.s-gate.s)<180)
 }
 c.restore()
 box(-3,-22,6,44,'#ffe876',1,ink,1.6)
 for(let n=-16;n<=17;n+=9)line([-1,n,1,n-3],ink,2.4)
 if(g.kind==='lemari'&&!calm&&abs(gate.s-g.s)<198){
   enter(0,0)
   for(let k=0;k<5;k++){
      let p=(t*1.65+k*.2)%1
      c.globalAlpha=.9*sin(p*PI)
      const x=-4-p*50,y=(k-2)*8+4*sin(t*4+k)
      line([x,y,x-12,y-2,x-25,y+1],cream,2.35)
   }
   exit()
 }
 exit()
}

export function market(c,P,g,t,calm,hit,power){
 const {box,line,oval,path,text,enter,exit,visible}=P
 const kind=g.kind,route=g.route
 const clock=calm?0:t
 for(const [j,k] of route.gates.entries()){
   if(!visible(0,k.y,429))continue
   const half=k.width/2,past=g.passed>j
   const active=j===g.passed
   const prev=route.gates[j-1]
   const from=prev?.x||0
   const step=prev?prev.s:0
   if(!past){
     for(let at=step+(j===0?64:96);at<k.s-24;at+=53){
       if(at<g.s-26)continue
       const f=clamp((at-step-74)/(k.s-step-202),0,1)
       const x=from+(k.x-from)*f
       if(!visible(x,-at,32))continue
       const angle=atan2((k.x-from)*(f<1?1:0),k.s-step-202)
       const close=at-g.s<213&&active
       enter(x,-at,angle)
       c.globalAlpha=close?.88:.44
       for(const n of [-4,4])path([-13,n+6,0,n-4,13,n+6,13,n,0,n-11,-13,n],close?'#0a8472':'#8f6841',cream,1.4)
       exit()
     }
   }
   // The distant chevrons may already be in view while the moving fans,
   // fish and market counter are still a full street offscreen.
   if(!visible(0,k.y,76))continue
   enter(k.x,k.y)
   if(kind==='kulkas'){
     box(-half,-17,k.width,34,'#674f49',2)
     box(-half,-16,k.width,28,'#302536',2,ink,1.6)
     for(let i=-half+5;i<half-14;i+=21){
       path([i,10,i+9,-14,i+19,-14,i+10,10],'#ffd137')
       line([i+7,-7,i+14,-7],cream,1.8)
     }
     line([-half,15,half,15],'#a75833',2)
   }else if(kind==='akuarium'){
     box(-half,-17,k.width,35,'#173259',0,ink,2)
     for(let i=-half+3;i<half-9;i+=12){
       box(i,-13,9,27,'#1488b6',1)
       line([i+1,-8,i+3,-2+4*sin(clock*5+i),i+7,-4],mint,1.7)
       line([i+8,-14,i+8,12],'#b6d2d6',1.1)
     }
     line([-half,-14,half,-14],'#95efff',2.4)
   }else{
     box(-half,-19,k.width,38,g.cargo.base+'28')
     c.setLineDash([6,5])
     line([-half,-19,half,-19],cream,2.3);line([-half,19,half,19],cream,2.3)
     c.setLineDash([])
     if(kind==='kasur'){
       for(let d of [-1,1]){
         enter(d*(half-15+sin(clock*5)*2.8),0);c.scale(-d,1)
         path([-10,-4,0,-4,0,-10,12,0,0,10,0,4,-10,4],sun,ink,2)
         exit()
       }
     }
   }
   if(!past){
     const high=active&&g.gap<195
     const col=high?(g.pulse?mint:sun):cream
     const x=k.side===1?-half+12:half-12
     enter(x,46,k.side*.08,high?1.1:1)
     box(-29,-13,58,26,col,6,ink,2)
     text(g.pulse&&active?'SIAP':g.cargo.action.toUpperCase(),0,1,17,ink)
     exit()
     oval(0,-47,15,15,high?sun:cream,ink,2.3)
     text(''+(j+1),0,-46,18,ink,null,0,'Tebal')
   }
   exit()
   for(let d of [-1,1])vendor(c,P,g,k,d,clock,calm,hit?.gate===k&&hit.dir===d?power:0)
 }
 // A regular little spectator who squints and ducks when the carts rattle.
 for(let [j,k] of route.gates.entries()){
   const x=-k.side*(edge+22),y=k.y-56
   if(!visible(x,y,36))continue
   enter(x,y)
   box(-24,8,48,7,'#412138',2,ink,1.7)
   const bob=calm?0:sin(t*3+j)*2
   P.face(2,g.bump>.2||g.warning>1,0,-1+bob,39,.15*k.side)
   for(let d of [-1,1])oval(d*12,9,6,3.6,cream,ink,1.3)
   exit()
 }
}
export function festoon(c,P,g,t,calm,x0,x1,y0,y1){
 const {enter,exit,box,oval,path,line}=P
 const festival=g.look==='festival'
 if(!festival&&g.look!=='senja')return
 const width=x1-x0,height=y1-y0
 box(x0-1,y0-1,width+2,height+2,festival?'#ffd4670c':'#e0452c23')
 const left=g.cargo?-edge-18:g.door?-166:g.x-width*.43
 const right=g.cargo?edge+18:g.door?169:g.x+width*.43
 // Lights and bunting are behind both carriers, on the outer edges.
 for(let d of [-1,1]){
    const x=d>0?right:left
    if(x<x0-32||x>x1+32)continue
    if(!g.cargo&&!g.door)continue
    const start=Math.floor(y0/164)*164
    line([x,start,x,y1+65],ink,1.8)
    for(let y=start;y<y1+73;y+=164){
      enter(x,y,calm?0:sin(t*3+y)*.13)
      if(festival){
        box(-13,-18,26,36,'#e93533',6,ink,2)
        for(let n of [-12,3])box(-13,n,26,9,cream,1)
        path([-12,17,12,17,6,30,0,20,-6,30],peach,ink,1)
      }else{
        oval(0,0,25,25,'#ffe47e36')
        oval(0,0,16,19,'#ff6739',ink,2)
        oval(0,0,9,17,'#ffda5a',ink,1)
        for(const n of [-1,1])box(-8,17*n-3,16,6,'#46334c',1)
        line([0,19,0,30],peach,4)
      }
      exit()
    }
 }
 if(calm)return
 const offset=festival?42:9
 for(let j=0;j<20;j++){
   const f=(t*(festival?.115:.055)+j*.374)%1
   const x=x0+((j*.2377+.16*sin(f*2+j)+1)%1)*width,y=y0+f*height
   if(abs(g.x-x)<136&&abs(g.y-y)<134)continue
   enter(x,y,t*2+j)
   if(festival)box(-2,-4,4,8,j%2?cream:'#f13727',1,ink,.54)
   else oval(0,0,2+sin(t+j)*.8,2,'#ffed70dd','#ff6b45',.8)
   exit()
 }
}
