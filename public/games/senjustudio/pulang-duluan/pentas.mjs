// Tata panggung untuk Operasi Kabur. Seluruh adegan berada di kanvas yang sama
// supaya rekaman layar dan mode tanpa jaringan tetap bisa membaca tiap lapisan.
import {helper,hero,token} from './cast.mjs'
import {radius} from './operasi.mjs'
const ink='#211428',paper='#fff4d7',gold='#ffdb4d',mint='#52ffe6',pink='#ff8ba2'
const cloth=p=>p.id==='danu'?gold:'#8fe9ff'
const sin=Math.sin,pi=Math.PI,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const limit=(v,a,b)=>Math.max(a,Math.min(v,b))
export function objective(g){
 const op=g.op
 if(!op)return g.exit
 if(!g.hero.tray&&!g.hero.press)return op.guests[0]
 return op.key.got?g.exit:op.key
}
export function opMap(m,g){
 const {gates,guests,key,shot}=g.op
 for(const p of guests){
   m.fillStyle=p.got?'#827576':cloth(p)
   m.beginPath();m.arc(p.x,p.y,34,0,2*pi);m.fill()
 }
 for(const p of gates){
   m.fillStyle=p.open?'#baff61':cloth(p)
   m.fillRect(p.x-31,p.y-48,62,96)
   if(!p.open){m.fillStyle=ink;m.fillRect(p.x-19,p.y-24,38,48)}
 }
 if(!key.got){
   m.save();m.translate(key.x,key.y);m.rotate(pi/4);m.fillStyle='#fffde2'
   m.fillRect(-31,-31,62,62);m.restore()
 }
 if(shot){
   m.beginPath();m.arc(shot.x,shot.y,31,0,pi*2);m.fillStyle='#ffb933';m.fill()
 }
}
export function makeStage(c,type,ellipse,star,artAt){
 function shape(points,fill,line=ink,w=3){
   c.beginPath();c.moveTo(points[0],points[1])
   for(let i=2;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
   c.closePath();c.fillStyle=fill;c.fill()
   if(line){c.strokeStyle=line;c.lineWidth=w;c.stroke()}
 }
 function segment(x,y,a,b,color=ink,w=2){
   c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.strokeStyle=color;c.lineWidth=w;c.stroke()
 }
 function bunting(g,t,x,width){
   const senja=g.look==='senja',festival=g.look==='festival'
   if(!g.op&&!senja&&!festival)return
   c.save()
   const top=i=>8+24*Math.abs(sin(i*pi/6))
   for(let i=-1;i<=18;i++){
     const a=i*56-4,b=top(i)
     if(a<x-60||a>x+width+60)continue
     segment(a,b,a+56,top(i+1),'#432033',3)
     c.save();c.translate(a,b);c.rotate(.13*sin(t*2.1+i))
     if(festival){
       shape([-21,0,20,0,15,14,-17,14],'#ff334d')
       shape([-17,14,15,14,0,31],paper)
     }else if(senja||!(i%3)){
       segment(0,0,0,43,'#942437',3)
       shape([0,0,14,19,0,38,-14,19],senja?'#ff6e38':mint)
       shape([0,7,8,19,0,31,-8,19],gold,'#8d3f22',1.5)
       ellipse(0,43,3,5,'#fff3a3',ink,1.3)
     }else{
       shape([-16,0,17,0,1,23],i%2?'#e93455':gold,ink,2)
       ellipse(1,7,3,3,paper)
     }
     c.restore()
   }
   c.restore()
 }
 function floor(g,t,u){
   const o=g.op
   for(const gate of o.gates){
     const x=gate.x,y=gate.y,col=gate.open?'#baff73':cloth(gate)
     ellipse(x,y,48,18,gate.open?'#207e68':'#462030',ink,3)
     ellipse(x,y,43,14,null,col,2)
     artAt({...gate,type:'door'})
     if(gate.open){
       const k=y-30+3*sin(t*6)
       shape([x-17,k,x,k+6,x+17,k,x,k+17],col)
     }else{
       c.save();c.translate(x,y-27);c.scale(1.1,1.1)
       ellipse(0,-4,7,8,null,ink,6);ellipse(0,-4,7,8,null,col,3)
       shape([-11,-4,11,-4,11,10,-11,10],col)
       ellipse(0,2,2.2,3,ink);c.restore()
     }
     type(gate.name,x-3,y-65,22*u,col,ink,-.05)
   }
   for(const p of o.guests){
     ellipse(p.x,p.y,34,12,p.got?'#06586799':'#392032',ink,2)
     ellipse(p.x,p.y,31,10,null,p.got?mint:cloth(p),3)
   }
   if(!o.key.got){
     const k=o.key
     ellipse(k.x,k.y,24,9,'#652034ba',ink,2)
     c.save();c.translate(k.x,k.y-26+sin(t*4)*3);c.rotate(-.85+.14*sin(t*4))
     c.lineJoin='round'
     shape([-18,-5,13,-5,13,1,0,1,0,7,-6,7,-6,3,-9,3,-9,8,-18,8],gold)
     ellipse(13,-2,12,12,gold,ink,3)
     ellipse(13,-2,5,5,'#702639',ink,1.8)
     segment(-16,-2,5,-2,paper,2)
     ellipse(30,-3,7,8,'#f63354',ink,2.5)
     c.restore()
     star(k.x-20,k.y-36,5+sin(t*7)*2,paper)
   }
 }
 function glint(x,y,t,z){
   c.save();c.translate(x,y);c.rotate(.15*sin(t*15));c.scale(z,z)
   const a=5+Math.abs(Math.cos(t*20))*7
   ellipse(0,0,a,12,'#f19524',ink,2.7);ellipse(-1,-1,a*.84,10,gold,'#fff7aa',1.5)
   segment(-1,-6,0,4,'#ac5120',2.4)
   star(0,-10,4,paper);c.restore()
 }
 function lure(g,t,u,still){
   const s=g.op.shot
   if(s){
     const a=limit(s.age/s.flight,0,1)
     if(!s.landed&&!still){
       const x=s.start.x+(s.x-s.start.x)*a,y=s.start.y+(s.y-s.start.y)*a
       ellipse(x,y+9,8,4,'#27192666')
       for(let j=2;j>=0;j--){
         const p=Math.max(0,a-j*.07)
         const v=s.start.x+(s.x-s.start.x)*p,b=s.start.y+(s.y-s.start.y)*p-sin(p*pi)*94
         if(!j)glint(v,b,t,1.23)
         else star(v,b,8-j*2,'#ffee96')
       }
     }else{
       const elapsed=still?.35:s.age-s.flight
       for(let j=0;j<2;j++){
         const p=limit((elapsed-j*.13)/.68,0,1)
         if(!p||p===1)continue
         c.globalAlpha=1-p
         ellipse(s.x,s.y,radius*p,radius*p,null,j?paper:gold,5)
       }
       c.globalAlpha=1
       glint(s.x,s.y-8-21*Math.abs(sin(elapsed*14))*Math.exp(-elapsed*4),t,1.08)
       if(!s.count||elapsed<.26)type(s.count?'KRINCING!':'SEPI…',limit(s.x,65*u,1000-65*u),s.y-48,20*u,gold,ink,-.1)
     }
   }
   for(const q of g.guards){
     const v=q.glance
     if(v){
       const time=g.t-v.at
       const p=limit(1+time/.36,0,1)
       if(!still&&time<.36&&p>0){
         c.save();c.globalAlpha=limit(1-time/.36,0,1)
         c.setLineDash([8,9])
         const x=v.from.x,y=v.from.y-(v.hop?58:8)
         segment(x,y,x+(q.x-x)*p,y+(q.y-56-y)*p,'#fff49e',3)
         c.restore()
       }
       if(v.active&&!q.alert){
         const calling=g.op.reaction===q&&time<1.3&&(!s||s.age>s.flight+.24)
         const sign=q.x<500?-1:1,x=q.x+sign*32*u,y=q.y-102
         const clear=Math.abs(g.hero.x-x)>66*u||g.hero.y<y-24||g.hero.y>y+130
         if(calling&&clear)type(v.hop?'SAWER!':'DUIT?!',x,y,18*u,gold,ink,-.07)
         else star(q.x-23,q.y-84,7+sin(t*7),gold)
       }
     }else if(q.wave>0&&!q.alert){
       type(['ES DUA!','NASI LAGI!','SAMBAL!','KOPI, MAS!','TEH MANIS!'][q.i],q.x,q.y-103,18*u,mint,ink,-.06)
     }
   }
 }
 function captions(g,t,u,still){
   const o=g.op
   for(const p of o.guests){
     if(p.got&&!g.planning)continue
     const y=p.y<300?p.y+(g.planning?47:30):p.y-110
     type(p.name,p.x,y,22*u,p.got?mint:cloth(p),ink,-.05)
     if(!p.got&&!g.started&&!g.planning)star(p.x+37,p.y-58+sin(t*5)*4,9,cloth(p))
   }
   if(!o.key.got&&dist(g.hero,o.key)>63){
     const marked=(g.preview||g.path).some(s=>s.waypoint&&dist(s,o.key)<2)
     if(!marked)type('KUNCI',o.key.x-18,o.key.y+25,19*u,paper,ink,.035)
   }
   lure(g,t,u,still)
 }
 function reticle(g,t,u){
   const p=g.cursor
   if(!p)return
   c.save()
   ellipse(p.x,p.y,radius,radius,'#ffe85029',ink,5)
   c.setLineDash([15,9]);ellipse(p.x,p.y,radius,radius,null,gold,4);c.restore()
   for(const q of g.guards)if(dist(q,p)<=radius){
     ellipse(q.x,q.y-39,36,53,null,paper,5)
     star(q.x+26,q.y-78,11,gold)
   }
   glint(p.x,p.y,t,1.25*u)
 }
 function exchange(g,t,width,still){
   const v=g.op.meet
   if(!v||g.planning)return
   const p=v.p,a=v.age/v.duration,b=still?.5:a
   const show=still?1:Math.min(1,Math.min(a,1-a)*9)
   const k=limit((b-.18)/.56,0,1),reach=sin(pi*k)
   const col=cloth(p),danu=p.id==='danu',z=Math.min(1.34,width/592)
   const heroPose={...g.hero,x:446,y:133,vx:0,vy:0,face:-1,tray:(!danu||k>.68)&&g.hero.tray,press:(danu||k>.68)&&g.hero.press,hand:reach,closeup:true}
   c.save();c.translate(width/2,310);c.scale(z,z);c.translate(-296,-10)
   c.globalAlpha=show
   c.save()
   shape([-300,-117,940,-164,940,112,-300,171],ink)
   shape([-300,-108,940,-154,940,100,-300,160],col)
   c.clip()
   for(let j=0;j<35;j++){
     const x=-120+j*27
     shape([260,4,x,-180,x+9,-180],'#fffbcc66',null)
     shape([315,7,x,174,x+13,174],'#8e1f381a',null)
   }
   for(let i=0;i<26;i++){
     const y=(i*27)%245-110
     segment(i%2?18:512,y,i%2?51:569,y-2,'#41142a73',2)
   }
   const zoom=2.05+.22*b
   c.save();c.translate(125+reach*12,143);c.scale(zoom,zoom)
   helper(c,{...p,x:0,y:0},t,reach,1,true);c.restore()
   c.save();c.translate(468-reach*15,153);c.scale(zoom,zoom);c.translate(-446,-133)
   hero(c,heroPose,t,false,false,0);c.restore()
   const x=214+k*162,y=68-reach*60
   if(k<.84){star(x,y-11,51,ink);star(x,y-12,46,'#fff9b5');token(c,p.id,x,y+5,t,2,reach*.11)}
   c.restore()
   shape([169,-103,415,-113,399,-49,220,-39,188,-16,191,-38,156,-39],paper,ink,4)
   type(danu?'Bawa es, ya!':'Jadi pers, yuk!',286,-72,30,ink,paper,-.04)
   type(danu?'BAKI  /  DAPUR':'PERS  /  STUDIO',292,114,30,paper,ink,-.045)
   c.restore()
 }
 return {bunting,floor,captions,exchange,reticle}
}
